import catalog from '../../renderer/catalog.js';
import { HttpError, createOrder, createOrderAuto, createTrial, trialOffer, orderStatus, applyPayment, listOrders, listUnmatched, approveOrder, cancelOrder, reissueOrder, attachTransaction, pinReset, claimDevice, revokeOrder, restoreOrder, revokeItem, restoreItem, ping, listPartnerCodes, createPartnerCode, setPartnerActive } from './orders.js';
import { createFamily, syncFamily } from './family.js';
import { childrenAction } from './children.js';
import { adminPage } from './admin.js';
import { importLegacy } from './legacy.js';
import { registerLegacy } from './register.js';
import { progressSettings, progressPush, progressView } from './progress.js';
import { receiptPage } from './receipt.js';
import { registerSeller, sellerSummary, sellerPage, adminSellers, markPayout } from './seller.js';
import { partnerLinks, partnerByToken, partnerSummary, partnerPage } from './partner-portal.js';
import { packKeys, packIndex, packFile } from './pack.js';
import { createWebOrder, webOrderStatus, webCatalog, ipHash } from './web.js';
import { appStorePurchase, appStoreNotify } from './appstore.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// So sánh chuỗi bí mật theo thời gian không đổi.
function safeEqual(a, b) {
  const x = new TextEncoder().encode(String(a)); const y = new TextEncoder().encode(String(b));
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}

const bearer = (req) => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
const sepayKey = (req) => (req.headers.get('authorization') || '').replace(/^Apikey\s+/i, '');

async function body(req) {
  try { return await req.json(); } catch { throw new HttpError(400, 'Dữ liệu gửi lên không hợp lệ.'); }
}

const OTA_MAX_BYTES = 12 * 1024 * 1024;

function updatesBase(env) {
  const b = String(env.UPDATES_BASE || '').trim().replace(/\/+$/, '');
  if (!/^https:\/\//i.test(b)) throw new HttpError(503, 'Chưa cấu hình nơi lưu bản cập nhật.');
  return b;
}

// Thông tin bản mới nhất của ứng dụng Android (latest.json do workflow build đẩy lên R2).
async function androidLatest(env) {
  const base = updatesBase(env);
  const r = await fetch(base + '/educenter-android/latest.json', { cf: { cacheTtl: 60 } }).catch(() => null);
  if (!r || !r.ok) throw new HttpError(502, 'Chưa đọc được thông tin bản mới.');
  let j;
  try { j = await r.json(); } catch { throw new HttpError(502, 'Thông tin bản mới không hợp lệ.'); }
  const n = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
  const apk = /^[A-Za-z0-9._-]{1,80}$/.test(String(j.apk || '')) ? String(j.apk) : 'nam-linh-educenter.apk';
  return json({
    version: String(j.version || '').slice(0, 20), versionCode: n(j.versionCode), otaBuild: n(j.otaBuild), minNative: n(j.minNative),
    notes: String(j.notes || '').slice(0, 1500), apkUrl: base + '/educenter-android/' + apk,
  });
}

// Gói cập nhật nội dung (OTA) của một bản build. Gói đã được ký; ứng dụng tự kiểm tra chữ ký trước khi dùng.
// Bản mới nhất của app Phụ huynh (latest.json do workflow build-android-parent đẩy lên R2).
async function parentLatest(env) {
  const base = updatesBase(env);
  const r = await fetch(base + '/phuhuynh-android/latest.json', { cf: { cacheTtl: 60 } }).catch(() => null);
  if (!r || !r.ok) throw new HttpError(502, 'Chưa đọc được thông tin bản mới.');
  let j;
  try { j = await r.json(); } catch { throw new HttpError(502, 'Thông tin bản mới không hợp lệ.'); }
  const apk = /^[A-Za-z0-9._-]{1,80}$/.test(String(j.apk || '')) ? String(j.apk) : 'nam-linh-phu-huynh.apk';
  const n = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
  return json({ version: String(j.version || '').slice(0, 20), versionCode: n(j.versionCode), notes: String(j.notes || '').slice(0, 1500), apkUrl: base + '/phuhuynh-android/' + apk });
}
async function androidOta(env, build) {
  const base = updatesBase(env);
  const r = await fetch(base + '/educenter-android/ota/' + build + '.nlo', { cf: { cacheTtl: 3600 } }).catch(() => null);
  if (!r || !r.ok) throw new HttpError(404, 'Không có gói cập nhật cho bản này.');
  const text = await r.text();
  if (text.length > OTA_MAX_BYTES) throw new HttpError(502, 'Gói cập nhật quá lớn.');
  return new Response(text, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

async function route(req, env, now) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const db = env.DB;
  try {
    // --- Phần mềm khách ---
    if (req.method === 'POST' && path === '/api/orders') {
      return json(await createOrderAuto(db, env, catalog, await body(req), now), 201);
    }
    let m = /^\/api\/orders\/([A-Za-z0-9]{6})\/status$/.exec(path);
    if (req.method === 'GET' && m) {
      return json(await orderStatus(db, env, catalog, m[1], url.searchParams.get('machine'), now));
    }

    // --- Trang mua trên website namlinh.com.vn/mua ---
    if (req.method === 'GET' && path === '/api/web/catalog') return json(webCatalog(catalog));
    if (req.method === 'POST' && path === '/api/web/orders') {
      return json(await createWebOrder(db, env, catalog, await body(req), await ipHash(req), now), 201);
    }
    m = /^\/api\/web\/orders\/([A-Za-z0-9]{6})$/.exec(path);
    if (req.method === 'GET' && m) return json(await webOrderStatus(db, env, catalog, m[1].toUpperCase(), url.searchParams.get('phone')));

    // Trang xem lại phiếu xác nhận thanh toán (khách nhập mã đơn và số điện thoại).
    if (req.method === 'GET' && path === '/hoa-don') {
      return receiptPage(db, catalog, url);
    }

    if (req.method === 'POST' && path === '/api/pin-reset') {
      return json(await pinReset(db, await body(req), now));
    }

    // Cập nhật bản Android: chuyển tiếp tệp công khai trên R2 để ứng dụng không cần cấu hình CORS cho R2.
    if (req.method === 'GET' && path === '/api/app/android/latest') return await androidLatest(env);
    if (req.method === 'GET' && path === '/api/app/parent/latest') return await parentLatest(env);
    m = /^\/api\/app\/android\/ota\/(\d{1,9})$/.exec(path);
    if (req.method === 'GET' && m) return await androidOta(env, m[1]);

    // Bản iPhone/iPad: nhận khóa từ giao dịch App Store; Apple gửi thông báo hoàn tiền về /api/appstore/notify.
    if (req.method === 'POST' && path === '/api/appstore/purchase') return json(await appStorePurchase(db, env, catalog, await body(req), now));
    if (req.method === 'POST' && path === '/api/appstore/notify') return json(await appStoreNotify(db, env, await body(req), now));
    if (req.method === 'POST' && path === '/api/claim-device') {
      return json(await claimDevice(db, env, catalog, await body(req), now));
    }

    if (req.method === 'POST' && path === '/api/family/create') return json(await createFamily(db, await body(req), now), 201);
    if (req.method === 'POST' && path === '/api/family/sync') return json(await syncFamily(db, env, catalog, await body(req), now));
    if (req.method === 'POST' && path === '/api/children') return json(await childrenAction(db, catalog, await body(req), now));

    if (req.method === 'GET' && path === '/api/trial-offer') {
      const o = await trialOffer(db, url.searchParams.get('machine'), now);
      return json(o ? { eligible: true, percent: o.percent, until: o.until, hoursLeft: o.hoursLeft } : { eligible: false });
    }
    if (req.method === 'POST' && path === '/api/trial') return json(await createTrial(db, env, catalog, await body(req), now), 201);
    if (req.method === 'POST' && path === '/api/seller/register') return json(await registerSeller(db, await body(req), now), 201);
    if (req.method === 'GET' && path === '/ban-hang') return sellerPage();
    if (req.method === 'POST' && path === '/api/seller/summary') {
      const b = await body(req);
      const out = await sellerSummary(db, catalog, b, now);
      return json({ ...out, link: `${url.origin}/ban-hang#${out.code}.${String(b.token)}` });
    }
    if (req.method === 'POST' && path === '/api/register-legacy') return json(await registerLegacy(db, env, catalog, await body(req), now), 201);
    if (req.method === 'POST' && path === '/api/progress/settings') return json(await progressSettings(db, await body(req), now));
    if (req.method === 'POST' && path === '/api/progress/push') return json(await progressPush(db, await body(req), now));
    if (req.method === 'POST' && path === '/api/progress/view') return json(await progressView(db, catalog, await body(req), now));

    if (req.method === 'GET' && path === '/api/pack/index') return await packIndex(env);
    if (req.method === 'GET' && path.startsWith('/api/pack/file/')) return await packFile(env, path.slice('/api/pack/file/'.length));
    if (req.method === 'POST' && path === '/api/pack/keys') return json(await packKeys(db, env, catalog, await body(req), now));

    if (req.method === 'POST' && path === '/api/ping') {
      return json(await ping(db, await body(req), now, catalog));
    }

    // --- SePay gọi vào khi có tiền về ---
    if (req.method === 'POST' && path === '/api/sepay') {
      if (!env.SEPAY_API_KEY || !safeEqual(sepayKey(req), env.SEPAY_API_KEY)) return json({ success: false }, 401);
      const raw = await req.text();
      let d; try { d = JSON.parse(raw); } catch { return json({ success: false }, 400); }
      if (d.transferType !== 'in' || !Number.isInteger(d.id) || !(d.transferAmount > 0)) return json({ success: true, ignored: true });
      const result = await applyPayment(db, env, catalog, { id: d.id, reference: d.referenceCode, amount: Math.round(d.transferAmount), content: d.content, code: d.code, raw: raw.slice(0, 2000) }, now);
      return json({ success: true, result });
    }

    // --- Cổng đối tác (chỉ xem) ---
    if (req.method === 'GET' && path === '/doi-tac') return partnerPage();
    if (req.method === 'POST' && path === '/api/partner/summary') {
      const b = await body(req);
      const who = await partnerByToken(db, env, b.token);
      if (!who) return json({ error: 'Liên kết đối tác không đúng hoặc đã hết hiệu lực.' }, 401);
      const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
      return json(await partnerSummary(db, catalog, who, { from: day(b.from), to: day(b.to) }, now));
    }

    // --- Quản trị ---
    if (req.method === 'GET' && path === '/admin') return adminPage();
    if (path.startsWith('/api/admin/')) {
      if (!env.ADMIN_TOKEN || !safeEqual(bearer(req), env.ADMIN_TOKEN)) return json({ error: 'Sai mật khẩu quản trị.' }, 401);
      if (req.method === 'GET' && path === '/api/admin/orders') return json({ orders: await listOrders(db, { status: url.searchParams.get('status') || '', q: url.searchParams.get('q') || '', partner: url.searchParams.get('partner') || '', from: url.searchParams.get('from') || '', to: url.searchParams.get('to') || '' }, now), catalog: catalog.byId });
      if (req.method === 'POST' && path === '/api/admin/import-legacy') return json(await importLegacy(db, catalog, await body(req), now), 201);
      if (req.method === 'GET' && path === '/api/admin/transactions') return json({ transactions: await listUnmatched(db) });
      if (req.method === 'GET' && path === '/api/admin/sellers') return json(await adminSellers(db, now, url.searchParams.get('month'), url.origin));
      m = /^\/api\/admin\/sellers\/([A-Za-z0-9-]{3,20})\/payout$/.exec(path);
      if (req.method === 'POST' && m) return json(await markPayout(db, m[1], await body(req), now));
      if (req.method === 'GET' && path === '/api/admin/partner-links') return json({ links: await partnerLinks(db, env) });
      if (req.method === 'GET' && path === '/api/admin/partner-codes') return json({ partners: await listPartnerCodes(db), catalog: catalog.byId });
      if (req.method === 'POST' && path === '/api/admin/partner-codes') return json(await createPartnerCode(db, await body(req), now, catalog), 201);
      m = /^\/api\/admin\/partner-codes\/([A-Za-z0-9-]{3,20})\/active$/.exec(path);
      if (req.method === 'POST' && m) { const b = await body(req); await setPartnerActive(db, m[1], !!b.active); return json({ ok: true }); }
      m = /^\/api\/admin\/transactions\/(\d+)\/attach$/.exec(path);
      if (req.method === 'POST' && m) { const b = await body(req); return json(await attachTransaction(db, env, catalog, Number(m[1]), b.code, now)); }
      m = /^\/api\/admin\/orders\/([A-Za-z0-9]{6})\/(approve|cancel|reissue|revoke|restore)$/.exec(path);
      if (req.method === 'POST' && m) {
        const b = await body(req);
        if (m[2] === 'approve') return json({ key: await approveOrder(db, env, catalog, m[1], b.note, now) });
        if (m[2] === 'revoke' && b.item) { await revokeItem(db, m[1], String(b.item), b.reason, now); return json({ ok: true }); }
        if (m[2] === 'restore' && b.item) { await restoreItem(db, m[1], String(b.item), now); return json({ ok: true }); }
        if (m[2] === 'revoke') { await revokeOrder(db, m[1], b.reason, now); return json({ ok: true }); }
        if (m[2] === 'restore') { await restoreOrder(db, m[1], now); return json({ ok: true }); }
        if (m[2] === 'cancel') { await cancelOrder(db, m[1], b.note); return json({ ok: true }); }
        return json({ key: await reissueOrder(db, env, catalog, m[1], b.machine, now, b.platform) });
      }
    }
    // Cho biết máy chủ đang chạy bản nào (mở trên trình duyệt để kiểm tra đã deploy chưa).
    if (req.method === 'GET' && path === '/api/version') return json({ ok: true, features: ['timetable-pm', 'partner-portal', 'seller'] });
    if (path === '/') return new Response('Nam Linh Educenter orders API', { status: 200 });
    return json({ error: 'Không tìm thấy.' }, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error('lỗi', e && e.stack || e);
    return json({ error: 'Lỗi máy chủ.' }, 500);
  }
}

// Ứng dụng Android chạy trong WebView ở địa chỉ https://localhost nên trình duyệt đòi CORS khi gọi sang máy chủ này.
// Chỉ mở cho các địa chỉ của chính ứng dụng và chỉ cho các đường dẫn của phần mềm khách; trang quản trị và SePay không mở.
export const APP_ORIGINS = ['https://localhost', 'http://localhost', 'capacitor://localhost'];
const CLIENT_PATH = /^\/api\/(orders(\/[A-Za-z0-9]{6}\/status)?|trial(-offer)?|seller\/(register|summary)|pin-reset|claim-device|appstore\/purchase|family\/(create|sync)|children|register-legacy|ping|pack\/(keys|index|file\/(lop\d{1,2}|course-[a-z0-9-]{1,60})-[0-9a-f]{10}\.nlp)|progress\/(settings|push|view)|app\/(android\/(latest|ota\/\d{1,9})|parent\/latest))$/;

// Trang mua trên website công ty chỉ gọi được 3 đường dẫn /api/web/... (danh mục, tạo đơn, xem trạng thái đơn bằng mã đơn + số điện thoại).
// http://localhost:8000 để anh xem thử trang trên máy trước khi tải lên hosting.
export const WEB_ORIGINS = ['https://namlinh.com.vn', 'https://www.namlinh.com.vn', 'http://localhost:8000'];
const WEB_PATH = /^\/api\/web\/(catalog|orders(\/[A-Za-z0-9]{6})?)$/;

export async function handle(req, env, now = new Date()) {
  const origin = req.headers.get('origin');
  const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
  const allowed = origin && ((APP_ORIGINS.includes(origin) && CLIENT_PATH.test(path)) || (WEB_ORIGINS.includes(origin) && WEB_PATH.test(path)));
  const cors = allowed ? { 'access-control-allow-origin': origin, vary: 'Origin' } : null;
  if (req.method === 'OPTIONS') {
    if (!cors) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
  }
  const res = await route(req, env, now);
  if (!cors) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(cors)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
}

export default { fetch: (req, env) => handle(req, env) };
