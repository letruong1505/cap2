// Phụ huynh nhiều con, nhiều máy: hồ sơ từng con (theo số điện thoại đã mua), gán đơn cho con, mã riêng của từng con
// để máy của con nhận đúng khóa của mình, và gỡ máy cũ khi con đổi máy.
// Phụ huynh xác minh bằng mã đơn + số điện thoại đã mua (giống màn hình "Xem con học").
import { HttpError, MACHINE_RE, PLATFORM_NAME, getOrder, getSlots, ensureSlotRows } from './orders.js';
import { ensureKids, phonesOf } from './kids-db.js';

const PHONE_RE = /^(0|\+84)\d{9}$/;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAX_CHILDREN = 10;
const MAX_LINKED = 5; // số điện thoại khác gắn thêm tối đa
export const RELEASE_DAYS = 30; // mỗi chỗ (máy tính / điện thoại) của một đơn: gỡ máy tối đa 1 lần trong 30 ngày
const DAY_MS = 86400000;
const nowIso = (now) => now.toISOString();
const cleanCode = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^NL(?=[A-Z0-9]{6}$)/, '');
const cleanName = (v) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
const cleanCid = (v) => String(v || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 16);
const isTrial = (o) => /^TRIAL /.test(String(o.note || ''));
const tail = (p) => '…' + String(p).slice(-3); // chỉ hiện 3 số cuối của số điện thoại gắn thêm
const randStr = (n, abc, rand) => Array.from(rand(n), (x) => abc[x % abc.length]).join('');
const defRand = (n) => crypto.getRandomValues(new Uint8Array(n));

async function revoked(db, code) {
  return !!(await db.prepare('SELECT 1 AS x FROM revocations WHERE code = ?1 AND restored_at IS NULL').bind(code).first());
}

// Xác minh phụ huynh: mã đơn + số điện thoại của một đơn đã thanh toán. Sai quá 5 lần/giờ trên một máy thì khóa 1 giờ.
export async function parentAuth(db, input, now) {
  const machine = String(input.machineId || '').trim().toUpperCase();
  const phone = String(input.phone || '').replace(/[\s.\-]/g, '');
  const code = cleanCode(input.code);
  if (!MACHINE_RE.test(machine)) throw new HttpError(400, 'Không đọc được mã máy.');
  const since = nowIso(new Date(now.getTime() - 3600_000));
  const recent = await db.prepare('SELECT COUNT(*) AS n FROM pin_attempts WHERE machine = ?1 AND ok = 0 AND at > ?2').bind(machine, since).first();
  if (recent.n >= 5) throw new HttpError(429, 'Thử quá nhiều lần. Vui lòng thử lại sau 1 giờ hoặc liên hệ hỗ trợ.');
  const o = /^[A-Z0-9]{6}$/.test(code) && PHONE_RE.test(phone) ? await getOrder(db, code) : null;
  const ok = !!o && o.status === 'paid' && o.phone === phone;
  if (!ok) {
    await db.prepare('INSERT INTO pin_attempts (machine, at, ok) VALUES (?1, ?2, 0)').bind(machine, nowIso(now)).run();
    throw new HttpError(404, 'Thông tin không khớp với đơn đã mua.');
  }
  if (await revoked(db, o.code)) throw new HttpError(403, 'Đơn này đã bị thu hồi bản quyền.');
  await ensureKids(db);
  return { phone, machine };
}

async function childrenOf(db, phone) {
  return (await db.prepare('SELECT cid, name, ccode, created_at FROM parent_children WHERE phone = ?1 ORDER BY created_at, cid').bind(phone).all()).results;
}
async function ownChild(db, phone, cid) {
  const c = cid ? await db.prepare('SELECT cid, name, ccode FROM parent_children WHERE cid = ?1 AND phone = ?2').bind(cid, phone).first() : null;
  if (!c) throw new HttpError(404, 'Không tìm thấy hồ sơ của con.');
  return c;
}
async function ownOrder(db, phone, code) {
  const o = await getOrder(db, cleanCode(code));
  if (!o || o.status !== 'paid' || !(await phonesOf(db, phone)).includes(o.phone) || isTrial(o)) throw new HttpError(404, 'Không tìm thấy đơn này trong các đơn đã mua.');
  return o;
}
// Lần gỡ máy gần nhất của một chỗ; còn trong 30 ngày thì trả về ngày được gỡ tiếp.
async function nextRelease(db, code, platform, now) {
  const r = await db.prepare('SELECT MAX(at) AS at FROM slot_releases WHERE code = ?1 AND platform = ?2').bind(code, platform).first();
  if (!r || !r.at) return null;
  const t = Date.parse(r.at) + RELEASE_DAYS * DAY_MS;
  return t > now.getTime() ? new Date(t).toISOString() : null;
}

// Danh sách con và các đơn của phụ huynh, kèm máy đang giữ từng chỗ và lần cuối máy đó mở app có mạng.
export async function listChildren(db, catalog, phone, now) {
  const kids = await childrenOf(db, phone);
  const phones = await phonesOf(db, phone);
  const ph = phones.map((_, i) => `?${i + 1}`).join(',');
  const rows = (await db.prepare(`SELECT * FROM orders WHERE phone IN (${ph}) AND status = 'paid' ORDER BY created_at`).bind(...phones).all()).results.filter((o) => !isTrial(o));
  const orders = [];
  for (const o of rows) {
    if (await revoked(db, o.code)) continue;
    const items = JSON.parse(o.items);
    const slots = await getSlots(db, o);
    const out = {};
    for (const p of ['win', 'android']) {
      const s = slots[p];
      const seen = s ? await db.prepare('SELECT last_seen FROM devices WHERE code = ?1 AND machine = ?2').bind(o.code, s.machine).first() : null;
      out[p] = s ? { machine: s.machine, issuedAt: s.issued_at || null, lastSeen: (seen && seen.last_seen) || null, nextRelease: await nextRelease(db, o.code, p, now) } : null;
    }
    const link = await db.prepare('SELECT cid FROM child_orders WHERE code = ?1').bind(o.code).first();
    const family = !!(await db.prepare('SELECT 1 AS x FROM family_orders WHERE code = ?1').bind(o.code).first());
    orders.push({ code: o.code, createdAt: o.created_at, other: o.phone !== phone ? tail(o.phone) : null, items: items.map((id) => (catalog.byId[id] && catalog.byId[id].name) || id), cid: link ? link.cid : null, family, slots: out });
  }
  return { children: kids.map((k) => ({ cid: k.cid, name: k.name, ccode: k.ccode })), orders, linked: phones.slice(1).map((p) => ({ id: p, tail: tail(p) })), releaseDays: RELEASE_DAYS };
}

async function newChildCode(db, rand) {
  for (let i = 0; i < 8; i++) {
    const c = randStr(8, ABC, rand);
    const clash = (await db.prepare('SELECT 1 AS x FROM parent_children WHERE ccode = ?1').bind(c).first()) || (await db.prepare('SELECT 1 AS x FROM families WHERE fcode = ?1').bind(c).first());
    if (!clash) return c;
  }
  throw new HttpError(500, 'Không tạo được mã của con, vui lòng thử lại.');
}

// Một điểm vào cho mọi thao tác của phụ huynh: list | add | rename | remove | assign | release.
export async function childrenAction(db, catalog, input, now = new Date(), rand = defRand) {
  const { phone, machine } = await parentAuth(db, input, now);
  const action = String(input.action || 'list');
  if (action === 'add') {
    const name = cleanName(input.name);
    if (name.length < 1) throw new HttpError(400, 'Nhập tên hoặc tên gọi ở nhà của con.');
    const kids = await childrenOf(db, phone);
    if (kids.length >= MAX_CHILDREN) throw new HttpError(400, 'Mỗi phụ huynh thêm được tối đa ' + MAX_CHILDREN + ' con.');
    if (kids.some((k) => k.name.toLowerCase() === name.toLowerCase())) throw new HttpError(409, 'Đã có con tên này.');
    const cid = randStr(10, ABC, rand);
    await db.prepare('INSERT INTO parent_children (cid, phone, name, ccode, created_at) VALUES (?1,?2,?3,?4,?5)').bind(cid, phone, name, await newChildCode(db, rand), nowIso(now)).run();
  } else if (action === 'rename') {
    const c = await ownChild(db, phone, cleanCid(input.cid));
    const name = cleanName(input.name);
    if (!name) throw new HttpError(400, 'Nhập tên của con.');
    await db.prepare('UPDATE parent_children SET name = ?1 WHERE cid = ?2').bind(name, c.cid).run();
  } else if (action === 'remove') {
    // Xóa hồ sơ: các đơn của con trở về "chưa gán", máy của con vẫn giữ khóa đã nhận.
    const c = await ownChild(db, phone, cleanCid(input.cid));
    await db.prepare('DELETE FROM child_orders WHERE cid = ?1').bind(c.cid).run();
    await db.prepare('DELETE FROM parent_children WHERE cid = ?1').bind(c.cid).run();
  } else if (action === 'assign') {
    const o = await ownOrder(db, phone, input.order);
    const cid = cleanCid(input.cid);
    if (cid) {
      await ownChild(db, phone, cid);
      await db.prepare('INSERT INTO child_orders (code, cid, assigned_at) VALUES (?1,?2,?3) ON CONFLICT(code) DO UPDATE SET cid = ?2, assigned_at = ?3').bind(o.code, cid, nowIso(now)).run();
    } else await db.prepare('DELETE FROM child_orders WHERE code = ?1').bind(o.code).run();
  } else if (action === 'release') {
    // Gỡ máy: chỗ máy tính / điện thoại của đơn trở nên trống để máy mới của con nhận khóa;
    // máy cũ coi như bị thu hồi đơn này ở lần mở app có mạng tiếp theo.
    const o = await ownOrder(db, phone, input.order);
    const platform = String(input.platform) === 'android' ? 'android' : 'win';
    const cur = (await getSlots(db, o))[platform];
    if (!cur) throw new HttpError(409, 'Chỗ ' + PLATFORM_NAME[platform] + ' của đơn này đang trống.');
    if (input.machine && String(input.machine).toUpperCase() !== cur.machine) throw new HttpError(409, 'Máy này đã thay đổi. Hãy tải lại danh sách.');
    const next = await nextRelease(db, o.code, platform, now);
    if (next) throw new HttpError(429, 'Chỗ ' + PLATFORM_NAME[platform] + ' của đơn này vừa gỡ máy. Gỡ tiếp được từ ngày ' + new Date(Date.parse(next) + 7 * 3600e3).toISOString().slice(0, 10).split('-').reverse().join('/') + '. Cần gấp, liên hệ Nam Linh Educenter.');
    await ensureSlotRows(db, o);
    await db.batch([
      db.prepare('INSERT INTO order_devices (code, platform, machine, key, issued_at) VALUES (?1,?2,\'\',NULL,NULL) ON CONFLICT(code, platform) DO UPDATE SET machine = \'\', key = NULL, issued_at = NULL').bind(o.code, platform),
      db.prepare('INSERT INTO slot_releases (code, platform, machine, at) VALUES (?1,?2,?3,?4) ON CONFLICT(code, platform, machine) DO UPDATE SET at = ?4').bind(o.code, platform, cur.machine, nowIso(now)),
    ]);
  } else if (action === 'link') {
    // Gắn đơn mua bằng số điện thoại khác (ví dụ số của bố hoặc mẹ): phải nhập đúng mã một đơn đã thanh toán và số điện thoại của đơn đó.
    // Gắn theo số điện thoại: mọi đơn của số đó hiện chung danh sách để gán cho con.
    const other = String(input.linkPhone || '').replace(/[\s.\-]/g, '');
    const code = cleanCode(input.linkCode);
    const o = /^[A-Z0-9]{6}$/.test(code) && PHONE_RE.test(other) ? await getOrder(db, code) : null;
    if (!o || o.status !== 'paid' || o.phone !== other || isTrial(o)) {
      await db.prepare('INSERT INTO pin_attempts (machine, at, ok) VALUES (?1, ?2, 0)').bind(machine, nowIso(now)).run();
      throw new HttpError(404, 'Mã đơn và số điện thoại không khớp với đơn đã thanh toán.');
    }
    if (await revoked(db, o.code)) throw new HttpError(403, 'Đơn này đã bị thu hồi bản quyền.');
    if (other === phone) throw new HttpError(409, 'Đơn này đã ở trong danh sách.');
    const linked = await phonesOf(db, phone);
    if (!linked.includes(other)) {
      if (linked.length - 1 >= MAX_LINKED) throw new HttpError(400, 'Gắn thêm được tối đa ' + MAX_LINKED + ' số điện thoại khác.');
      await db.prepare('INSERT INTO parent_phone_links (phone, other, linked_at) VALUES (?1,?2,?3)').bind(phone, other, nowIso(now)).run();
    }
  } else if (action === 'unlink') {
    // Bỏ gắn: đơn của số đó rời danh sách và không còn gán cho con nào ở đây.
    const other = String(input.other || '').replace(/[\s.\-]/g, '');
    if (!(await db.prepare('SELECT 1 AS x FROM parent_phone_links WHERE phone = ?1 AND other = ?2').bind(phone, other).first())) throw new HttpError(404, 'Không tìm thấy số điện thoại đã gắn.');
    await db.prepare("DELETE FROM child_orders WHERE code IN (SELECT code FROM orders WHERE phone = ?1) AND cid IN (SELECT cid FROM parent_children WHERE phone = ?2)").bind(other, phone).run();
    await db.prepare('DELETE FROM parent_phone_links WHERE phone = ?1 AND other = ?2').bind(phone, other).run();
  } else if (action !== 'list') throw new HttpError(400, 'Thao tác không hợp lệ.');
  return listChildren(db, catalog, phone, now);
}

// Mã của con (nhập ở ô "mã gia đình" trên máy của con): trả về hồ sơ con và các đơn của con.
export async function childByCode(db, ccode) {
  await ensureKids(db);
  if (!/^[A-Z0-9]{8}$/.test(ccode)) return null;
  const c = await db.prepare('SELECT cid, name, phone FROM parent_children WHERE ccode = ?1').bind(ccode).first();
  if (!c) return null;
  const codes = (await db.prepare('SELECT code FROM child_orders WHERE cid = ?1 ORDER BY assigned_at').bind(c.cid).all()).results.map((r) => r.code);
  return { ...c, codes };
}
