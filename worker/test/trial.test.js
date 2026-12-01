import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import catalog from '../../renderer/catalog.js';
import { fakeD1, testEnv } from './helpers.js';
import { createTrial, createOrder, trialOffer, setPartnerActive, getOrder, approveOrder, issueKey, ping, revokeOrder, orderStatus } from '../src/orders.js';
import { packKeys } from '../src/pack.js';

const NOW = new Date('2026-11-27T15:00:00Z'); // 22:00 giờ Việt Nam ngày 27/11
const M = 'B6F5-AB86-A5A1';
const { env, publicKey } = testEnv();
const body = (key) => JSON.parse(Buffer.from(key.slice(4).split('.')[0], 'base64url').toString());
const verify = (key) => { const [b, s] = key.slice(4).split('.'); return crypto.verify(null, Buffer.from(b, 'base64url'), publicKey, Buffer.from(s, 'base64url')); };
const trial = (db, o = {}, now = NOW) => createTrial(db, env, catalog, { machineId: M, name: 'Nguyễn Văn A', phone: '0968 646 853', ...o }, now);

test('dùng thử: khóa gắn máy, toàn bộ nội dung, hết hạn sau 3 ngày theo giờ Việt Nam (28, 29, 30/11)', async () => {
  const db = fakeD1();
  const r = await trial(db);
  assert.equal(r.expires, '2026-11-30');
  assert.ok(verify(r.key));
  const p = body(r.key);
  assert.deepEqual([p.machine, p.expires, p.trial, p.id], [M, '2026-11-30', true, 'NL-' + r.code]);
  assert.deepEqual(p.grades, [6, 7, 8, 9, 10, 11, 12]);
  assert.ok(p.courses.includes('gia-su-ai') && p.courses.includes('ai-nguoi-di-lam-claude'));
  const o = await getOrder(db, r.code);
  assert.deepEqual([o.status, o.amount, o.phone, o.name], ['paid', 0, '0968646853', 'Nguyễn Văn A']);
  assert.match(o.note, /^TRIAL 2026-11-30/);
});

test('mỗi máy và mỗi số điện thoại chỉ dùng thử một lần', async () => {
  const db = fakeD1();
  await trial(db);
  await assert.rejects(trial(db), (e) => e.status === 409);
  await assert.rejects(trial(db, { machineId: 'AAAA-BBBB-CCCC' }), (e) => e.status === 409); // cùng số điện thoại
  await assert.rejects(trial(db, { phone: '0912345678' }), (e) => e.status === 409);          // cùng máy
  await trial(db, { machineId: 'AAAA-BBBB-CCCC', phone: '0912345678' });
});

test('dùng thử: kiểm tra tên, số điện thoại, mã máy', async () => {
  const db = fakeD1();
  await assert.rejects(trial(db, { name: '' }), (e) => e.status === 400);
  await assert.rejects(trial(db, { phone: '123' }), (e) => e.status === 400);
  await assert.rejects(trial(db, { machineId: 'xyz' }), (e) => e.status === 400);
});

test('đổi máy cho đơn dùng thử vẫn giữ hạn, không thành khóa vĩnh viễn; duyệt tay bị chặn', async () => {
  const db = fakeD1();
  const r = await trial(db);
  const o = await getOrder(db, r.code);
  const k2 = await issueKey(db, env, catalog, o, new Date('2026-11-28T03:00:00Z'), 'AAAA-BBBB-CCCC');
  assert.deepEqual([body(k2).expires, body(k2).trial, body(k2).machine], ['2026-11-30', true, 'AAAA-BBBB-CCCC']);
  await assert.rejects(approveOrder(db, env, catalog, r.code, 'Duyệt tay', NOW), (e) => e.status === 409);
});

test('máy chủ ngừng cấp khóa giải mã nội dung khi hết hạn hoặc bị thu hồi', async () => {
  const db = fakeD1();
  const e2 = { ...env, PACK_MASTER: 'master-secret', UPDATES_BASE: 'https://cdn.example.com' };
  const r = await trial(db);
  const got = (now) => packKeys(db, e2, catalog, { machineId: M, keys: [r.key] }, now);
  const d1 = await got(new Date('2026-11-30T10:00:00Z'));
  assert.deepEqual(Object.keys(d1.keys), ['6', '7', '8', '9', '10', '11', '12']);
  assert.deepEqual(Object.keys((await got(new Date('2026-12-01T00:30:00Z'))).keys), []);
  await revokeOrder(db, r.code, 'thu hồi sớm', NOW);
  assert.deepEqual(Object.keys((await got(new Date('2026-11-28T00:00:00Z'))).keys), []);
  assert.deepEqual((await ping(db, { machineId: M, ids: ['NL-' + r.code], version: '1' }, NOW, catalog)).revoked, [r.code]);
});

test('máy gửi tín hiệu (ping) thì admin thấy máy dùng thử; trạng thái đơn trả đúng khóa', async () => {
  const db = fakeD1();
  const r = await trial(db);
  await ping(db, { machineId: M, ids: [r.code], version: '1.2.0' }, NOW, catalog);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM devices WHERE code = ?1').bind(r.code).first()).n, 1);
  const st = await orderStatus(db, env, catalog, r.code, M, NOW);
  assert.equal(st.key, r.key);
  assert.ok(st.lines.every((l) => l.paid === 0));
});

// --- Ưu đãi mua sau dùng thử: giảm 25% trong 48 giờ sau khi hết hạn ---
// Dùng thử đăng ký 27/11 (hạn 30/11): ưu đãi mở từ 0h ngày 1/12 (giờ VN) đến 0h ngày 3/12.
const AFTER = new Date('2026-11-30T18:00:00Z');   // 01:00 ngày 1/12 giờ VN
const order = (db, o = {}, now = AFTER) => createOrder(db, catalog, { name: 'Nguyễn Văn A', phone: '0968646853', machineId: M, ids: ['van-hoa-9'], terms: { version: 'v1', at: now.toISOString() }, ...o }, now);

test('ưu đãi dùng thử: chỉ có trong 48 giờ sau khi hết hạn, đúng máy đã dùng thử', async () => {
  const db = fakeD1();
  await trial(db);
  assert.equal(await trialOffer(db, M, new Date('2026-11-30T16:00:00Z')), null);          // 23:00 ngày cuối: chưa hết hạn
  const o = await trialOffer(db, M, AFTER);
  assert.deepEqual([o.percent, o.until, o.hoursLeft], [25, '2026-12-02T17:00:00.000Z', 47]);
  assert.equal(await trialOffer(db, M, new Date('2026-12-02T17:00:00Z')), null);          // đủ 48 giờ: hết
  assert.equal(await trialOffer(db, 'AAAA-BBBB-CCCC', AFTER), null);                     // máy khác không có
  assert.equal(await trialOffer(fakeD1(), M, AFTER), null);                              // chưa từng dùng thử
});

test('ưu đãi dùng thử: đơn tạo trong hạn được giảm 25% trên mọi khóa, máy chủ tự áp, ghi nhận như mã DUNGTHU', async () => {
  const db = fakeD1();
  await trial(db);
  const r = await order(db, { ids: ['van-hoa-9', 'gia-su-ai'] });
  assert.deepEqual(r.partner, { code: 'DUNGTHU', percent: 25 });
  assert.deepEqual(r.items.map((l) => [l.id, l.list, l.paid]), [['van-hoa-9', 399000, 299250], ['gia-su-ai', 999000, 749250]]);
  assert.equal(r.amount, 299250 + 749250);
  const late = await order(db, { ids: ['van-hoa-9'] }, new Date('2026-12-02T17:30:00Z'));
  assert.equal(late.partner, null); assert.equal(late.amount, 399000);                    // quá 48 giờ: giá niêm yết
  const other = await order(fakeD1(), { ids: ['van-hoa-9'] });
  assert.equal(other.partner, null);                                                     // chưa dùng thử: không giảm
});

test('ưu đãi dùng thử: dùng một lần (đơn đã thanh toán), đơn chờ cũ bị hủy, mã đối tác được ưu tiên', async () => {
  const db = fakeD1();
  await trial(db);
  const a = await order(db);
  const b = await order(db);                                                             // tạo lại đơn: đơn a bị hủy
  assert.equal((await getOrder(db, a.code)).status, 'cancelled');
  assert.equal((await getOrder(db, b.code)).status, 'pending');
  await db.prepare('UPDATE orders SET status = \'paid\' WHERE code = ?1').bind(b.code).run();
  assert.equal(await trialOffer(db, M, AFTER), null);                                    // đã dùng ưu đãi
  assert.equal((await order(db)).partner, null);
  // khách khác (SĐT khác) trên cùng máy cũng không dùng lại được
  assert.equal((await order(db, { phone: '0912345678' })).partner, null);
  // có mã đối tác thì dùng mã đó, không cộng dồn
  const db2 = fakeD1();
  await trial(db2);
  await db2.prepare('INSERT INTO partner_codes (code, partner, percent, active, created_at) VALUES (\'DT10\', \'Đối tác\', 10, 1, \'2026-11-01T00:00:00Z\')').run();
  const r = await order(db2, { partnerCode: 'dt10' });
  assert.deepEqual(r.partner, { code: 'DT10', percent: 10 });
});

test('ưu đãi dùng thử: admin tắt mã DUNGTHU thì ngừng ưu đãi, bật lại thì có lại', async () => {
  const db = fakeD1();
  await trial(db);
  assert.ok(await trialOffer(db, M, AFTER));
  await setPartnerActive(db, 'DUNGTHU', false);
  assert.equal(await trialOffer(db, M, AFTER), null);
  assert.equal((await order(db)).partner, null);
  await setPartnerActive(db, 'DUNGTHU', true);
  assert.equal((await order(db)).partner.percent, 25);
});

test('dùng thử từ điện thoại ghi thiết bị là android; mặc định là win', async () => {
  const db = fakeD1();
  const a = await trial(db, { platform: 'android' });
  const rows = await db.prepare('SELECT platform FROM order_devices WHERE code = ?1').bind(a.code).all();
  assert.deepEqual((rows.results || rows).map((x) => x.platform), ['android']);
  const db2 = fakeD1();
  const w = await trial(db2);
  const rows2 = await db2.prepare('SELECT platform FROM order_devices WHERE code = ?1').bind(w.code).all();
  assert.deepEqual((rows2.results || rows2).map((x) => x.platform), ['win']);
});
