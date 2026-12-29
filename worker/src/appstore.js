// Bản iPhone/iPad: khách mua khóa học qua Apple (In-App Purchase). App gửi mã giao dịch lên đây; máy chủ hỏi thẳng
// App Store Server API (qua HTTPS tới máy chủ Apple, nên tin được nội dung trả về), kiểm tra đúng app, đúng khóa học, chưa bị hoàn tiền,
// rồi tạo một đơn đã thanh toán cho khóa đó và cấp khóa NL1 cho chỗ "điện thoại" của đơn. Chỗ máy tính của đơn vẫn trống:
// khách nhận khóa trên máy tính bằng mã đơn + số điện thoại (nếu đã nhập số điện thoại khi mua) như đơn thường.
//
// Secrets cần đặt (npx wrangler secret put ...): ASC_IAP_KEY_ID, ASC_IAP_ISSUER_ID, ASC_IAP_KEY_P8 (nội dung tệp SubscriptionKey_/AuthKey_ .p8).
// Biến: IOS_BUNDLE_ID (mặc định vn.namlinh.educenter), IOS_SANDBOX ("off" để từ chối giao dịch thử nghiệm Sandbox/TestFlight sau khi đã lên App Store).
import { HttpError, MACHINE_RE, PHONE_RE, newCode, getOrder, issueSlotKey } from './orders.js';
import { ensureKids } from './kids-db.js';

export const IAP_PREFIX = 'vn.namlinh.educenter.';
export const productIdFor = (id) => IAP_PREFIX + String(id).replace(/-/g, '_');
export const itemFor = (pid) => (String(pid || '').startsWith(IAP_PREFIX) ? String(pid).slice(IAP_PREFIX.length).replace(/_/g, '-') : null);
// Đổi máy (cài lại app, đổi iPhone cùng Apple ID) tối đa 1 lần mỗi 30 ngày cho mỗi giao dịch gốc.
export const REBIND_DAYS = 30;
const PROD = 'https://api.storekit.itunes.apple.com';
const SANDBOX = 'https://api.storekit-sandbox.itunes.apple.com';
const nowIso = (now) => now.toISOString();

const DDL = [
  'CREATE TABLE IF NOT EXISTS appstore_tx (original_id TEXT PRIMARY KEY, last_tx TEXT NOT NULL, product_id TEXT NOT NULL, code TEXT NOT NULL, machine TEXT NOT NULL, env TEXT NOT NULL, bound_at TEXT NOT NULL, created_at TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS idx_appstore_tx_code ON appstore_tx (code)',
];
const ready = new WeakMap();
export function ensureAppStore(db) {
  if (!ready.has(db)) ready.set(db, (async () => { for (const q of DDL) await db.prepare(q).run(); })().catch((e) => { ready.delete(db); throw e; }));
  return ready.get(db);
}

const b64u = (bytes) => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64uJson = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
export function decodeJws(jws) {
  const part = String(jws || '').split('.')[1];
  if (!part) throw new HttpError(502, 'Apple trả dữ liệu giao dịch không hợp lệ.');
  const bin = atob(part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

// UUID gắn giao dịch với mã máy (khớp tokenFor trong mobile/bridge/iap.js).
export async function tokenFor(machine) {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-512', new TextEncoder().encode('nl-appstore-v1|' + machine))).slice(0, 16);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => ('0' + x.toString(16)).slice(-2)).join('');
  return (h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20)).toUpperCase();
}

// JWT ES256 cho App Store Server API (khóa In-App Purchase tạo trong App Store Connect > Users and Access > Integrations).
async function apiToken(env, now) {
  const pem = String(env.ASC_IAP_KEY_P8 || '');
  if (!env.ASC_IAP_KEY_ID || !env.ASC_IAP_ISSUER_ID || !pem) throw new HttpError(503, 'Máy chủ chưa cấu hình kết nối App Store. Vui lòng liên hệ Nam Linh Educenter.');
  const der = Uint8Array.from(atob(pem.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const iat = Math.floor(now.getTime() / 1000);
  const head = b64uJson({ alg: 'ES256', kid: env.ASC_IAP_KEY_ID, typ: 'JWT' });
  const body = b64uJson({ iss: env.ASC_IAP_ISSUER_ID, iat, exp: iat + 1200, aud: 'appstoreconnect-v1', bid: bundleId(env) });
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head + '.' + body)));
  return head + '.' + body + '.' + b64u(sig);
}
const bundleId = (env) => String(env.IOS_BUNDLE_ID || 'vn.namlinh.educenter');

// Hỏi Apple một giao dịch: thử máy chủ thật trước, không thấy thì thử Sandbox (TestFlight, người duyệt của Apple) như Apple khuyên.
export async function fetchTransaction(env, txId, now = new Date(), fetchFn = fetch) {
  const token = await apiToken(env, now);
  const hosts = String(env.IOS_SANDBOX || '').toLowerCase() === 'off' ? [PROD] : [PROD, SANDBOX];
  for (const host of hosts) {
    const r = await fetchFn(host + '/inApps/v1/transactions/' + encodeURIComponent(txId), { headers: { authorization: 'Bearer ' + token } }).catch(() => null);
    if (!r) throw new HttpError(503, 'Chưa kết nối được App Store, vui lòng thử lại sau.');
    if (r.status === 404) continue;
    if (r.status === 401) throw new HttpError(503, 'Máy chủ chưa kết nối đúng App Store. Vui lòng liên hệ Nam Linh Educenter.');
    if (!r.ok) throw new HttpError(503, 'App Store đang bận, vui lòng thử lại sau.');
    const j = await r.json().catch(() => ({}));
    return decodeJws(j.signedTransactionInfo);
  }
  throw new HttpError(404, 'Không tìm thấy giao dịch trên App Store.');
}

// App gửi mã giao dịch sau khi khách mua (hoặc khôi phục). Trả khóa cho máy này.
export async function appStorePurchase(db, env, catalog, input, now = new Date(), fetchFn = fetch, rand) {
  await ensureAppStore(db);
  const txId = String(input && input.transactionId || '').trim();
  const machine = String(input && input.machineId || '').trim().toUpperCase();
  const name = String(input && input.name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  const phone = String(input && input.phone || '').replace(/[\s.\-]/g, '');
  if (!/^\d{1,30}$/.test(txId)) throw new HttpError(400, 'Mã giao dịch không hợp lệ.');
  if (!MACHINE_RE.test(machine)) throw new HttpError(400, 'Không đọc được mã máy.');
  if (phone && !PHONE_RE.test(phone)) throw new HttpError(400, 'Số điện thoại không hợp lệ.');

  const t = await fetchTransaction(env, txId, now, fetchFn);
  if (t.bundleId !== bundleId(env)) throw new HttpError(400, 'Giao dịch không thuộc ứng dụng Nam Linh Educenter.');
  if (t.revocationDate) throw new HttpError(403, 'Giao dịch này đã được Apple hoàn tiền.');
  const item = itemFor(t.productId);
  if (!item || !catalog.byId[item] || catalog.byId[item].legacy) throw new HttpError(400, 'Khóa học trong giao dịch không còn bán.');
  const originalId = String(t.originalTransactionId || t.transactionId);
  const envName = t.environment === 'Sandbox' ? 'Sandbox' : 'Production';

  const known = await db.prepare('SELECT * FROM appstore_tx WHERE original_id = ?1').bind(originalId).first();
  if (known) {
    const o = await getOrder(db, known.code);
    if (!o) throw new HttpError(404, 'Không tìm thấy đơn của giao dịch.');
    if (await db.prepare('SELECT 1 AS x FROM revocations WHERE code = ?1 AND restored_at IS NULL').bind(o.code).first()) throw new HttpError(403, 'Đơn này đã bị thu hồi bản quyền.');
    if (known.machine !== machine) {
      // Khôi phục trên iPhone khác (hoặc máy đã khôi phục cài đặt gốc): đổi chỗ điện thoại, tối đa 1 lần mỗi 30 ngày.
      if (now.getTime() - new Date(known.bound_at).getTime() < REBIND_DAYS * 86400e3) throw new HttpError(409, 'Khóa học này đang dùng trên một điện thoại khác. Mỗi 30 ngày chỉ chuyển sang máy khác được 1 lần; liên hệ Nam Linh Educenter nếu cần hỗ trợ.');
      await db.prepare('UPDATE appstore_tx SET machine = ?1, bound_at = ?2, last_tx = ?3 WHERE original_id = ?4').bind(machine, nowIso(now), String(t.transactionId), originalId).run();
      // Máy cũ coi như đã gỡ khỏi đơn: lần ping sau khóa trên máy cũ bị thu hồi (giống phụ huynh gỡ máy).
      await ensureKids(db);
      await db.prepare('INSERT OR IGNORE INTO slot_releases (code, platform, machine, at) VALUES (?1, \'android\', ?2, ?3)').bind(o.code, known.machine, nowIso(now)).run();
    }
    const key = await issueSlotKey(db, env, catalog, o, 'android', machine, now);
    return { key, code: o.code, item, restored: true };
  }

  // Giao dịch mới: phải được mua từ chính máy này (appAccountToken do app tính từ mã máy).
  if (t.appAccountToken && String(t.appAccountToken).toUpperCase() !== (await tokenFor(machine))) throw new HttpError(403, 'Giao dịch này được mua trên thiết bị khác.');
  const price = catalog.byId[item].price;
  const paid = t.currency === 'VND' && Number.isFinite(Number(t.price)) ? Math.round(Number(t.price) / 1000) : price;
  const note = 'APPSTORE ' + envName + ' ' + originalId;
  for (let i = 0; i < 5; i++) {
    const code = newCode(rand);
    try {
      await db.batch([
        db.prepare('INSERT INTO orders (code, name, phone, machine, items, amount, status, paid_amount, terms_version, terms_at, created_at, paid_at, note) VALUES (?1,?2,?3,?4,?5,?6,\'paid\',?6,\'appstore\',?7,?7,?7,?8)')
          .bind(code, name || 'Khách App Store', phone, machine, JSON.stringify([item]), paid, nowIso(now), note),
        db.prepare('INSERT INTO order_devices (code, platform, machine, key, issued_at) VALUES (?1,\'android\',?2,NULL,NULL)').bind(code, machine),
        db.prepare('INSERT INTO order_prices (code, item, list_price, paid_price, partner_code, percent) VALUES (?1,?2,?3,?4,NULL,NULL)').bind(code, item, price, paid),
        db.prepare('INSERT INTO appstore_tx (original_id, last_tx, product_id, code, machine, env, bound_at, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?7)')
          .bind(originalId, String(t.transactionId), t.productId, code, machine, envName, nowIso(now)),
      ]);
      const o = await getOrder(db, code);
      const key = await issueSlotKey(db, env, catalog, o, 'android', machine, now);
      return { key, code, item, restored: false };
    } catch (e) {
      if (/UNIQUE|constraint/i.test(String(e.message)) && await db.prepare('SELECT 1 AS x FROM appstore_tx WHERE original_id = ?1').bind(originalId).first()) {
        // Hai lần gửi cùng lúc (app gửi lại khi mạng chập chờn): lần sau dùng đơn của lần trước.
        return appStorePurchase(db, env, catalog, input, now, fetchFn, rand);
      }
      if (!/UNIQUE|constraint/i.test(String(e.message))) throw e;
    }
  }
  throw new HttpError(500, 'Không tạo được đơn, vui lòng thử lại.');
}

// Thông báo từ Apple (App Store Server Notifications V2). Chỉ lấy mã giao dịch từ thông báo, rồi hỏi lại Apple qua API
// (không tin nội dung thông báo); giao dịch đã bị Apple hoàn tiền thì thu hồi đơn, kể cả quá 7 ngày.
export async function appStoreNotify(db, env, input, now = new Date(), fetchFn = fetch) {
  await ensureAppStore(db);
  let txId = '';
  try {
    const n = decodeJws(input && input.signedPayload);
    txId = String(decodeJws(n.data && n.data.signedTransactionInfo).transactionId || '');
  } catch { return { ok: true, ignored: 'payload' }; }
  if (!/^\d{1,30}$/.test(txId)) return { ok: true, ignored: 'transaction' };
  const t = await fetchTransaction(env, txId, now, fetchFn);
  if (t.bundleId !== bundleId(env)) return { ok: true, ignored: 'bundle' };
  const row = await db.prepare('SELECT code FROM appstore_tx WHERE original_id = ?1').bind(String(t.originalTransactionId || t.transactionId)).first();
  if (!row) return { ok: true, ignored: 'unknown' };
  if (t.revocationDate) {
    await db.prepare('INSERT INTO revocations (code, reason, revoked_at, restored_at) VALUES (?1, ?2, ?3, NULL) ON CONFLICT(code) DO UPDATE SET reason = ?2, revoked_at = ?3, restored_at = NULL')
      .bind(row.code, 'Apple đã hoàn tiền giao dịch App Store', nowIso(now)).run();
    return { ok: true, revoked: row.code };
  }
  return { ok: true };
}
