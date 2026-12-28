// Mua khóa học trên trang namlinh.com.vn/mua.
// Đơn website không gắn với máy nào: khách chuyển khoản theo mã QR, SePay xác nhận như đơn trong phần mềm,
// rồi khách mở phần mềm, vào "Đã mua ở thiết bị khác?" nhập mã đơn + số điện thoại để nhận khóa (claimDevice).
import { HttpError, PHONE_RE, WEB_MACHINE, newCode, getOrder, linePrices } from './orders.js';

const nowIso = (now) => now.toISOString();
// Một số điện thoại tối đa 5 đơn website mỗi giờ; một địa chỉ mạng tối đa 20 đơn mỗi giờ.
export const WEB_PHONE_LIMIT = 5;
export const WEB_IP_LIMIT = 20;

async function sha256hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function ipHash(req) {
  return sha256hex('web|' + (req.headers.get('CF-Connecting-IP') || ''));
}

// Thông tin chuyển khoản lấy từ biến môi trường của Worker (anh điền trong wrangler.toml), không ghi cứng trong trang web.
export function payInfo(env, amount, code) {
  const acc = String(env.BANK_ACC || '').trim();
  if (!acc) return null;
  const content = 'NL ' + code;
  const q = new URLSearchParams({ acc, bank: env.BANK_QR || 'MBBank', amount: String(amount), des: content, template: 'compact' });
  return { qr: 'https://qr.sepay.vn/img?' + q, acc, name: env.BANK_NAME || '', bank: env.BANK_LABEL || '', content, amount };
}

// Danh mục khóa đang bán (bỏ khóa cũ đã ngừng bán), theo đúng nhóm và giá trong renderer/catalog.js.
export function webCatalog(catalog) {
  return {
    groups: catalog.GROUPS.map((g) => ({
      group: g.group, fee: g.fee || '',
      items: g.items.map((x) => ({ id: x.id, name: x.name, note: x.note || '', price: x.price })),
    })),
  };
}

export async function createWebOrder(db, env, catalog, input, ip, now = new Date(), rand) {
  input = input || {};
  const name = String(input.name || '').trim().replace(/\s+/g, ' ');
  const phone = String(input.phone || '').replace(/[\s.\-]/g, '');
  const ids = Array.isArray(input.ids) ? [...new Set(input.ids.map(String))] : [];
  if (name.length < 2 || name.length > 80) throw new HttpError(400, 'Họ và tên không hợp lệ.');
  if (!PHONE_RE.test(phone)) throw new HttpError(400, 'Số điện thoại không hợp lệ.');
  if (!ids.length || ids.length > 30 || ids.some((id) => !catalog.byId[id] || catalog.byId[id].legacy)) throw new HttpError(400, 'Danh sách khóa học không hợp lệ.');
  if (input.agree !== true) throw new HttpError(400, 'Cần đồng ý Chính sách bán hàng để tiếp tục.');

  const since = nowIso(new Date(now.getTime() - 3600_000));
  const byPhone = await db.prepare('SELECT COUNT(*) AS n FROM orders o JOIN web_orders w ON w.code = o.code WHERE o.phone = ?1 AND w.created_at > ?2').bind(phone, since).first();
  if (byPhone.n >= WEB_PHONE_LIMIT) throw new HttpError(429, 'Số điện thoại này đã tạo nhiều đơn trong một giờ. Vui lòng thử lại sau.');
  const byIp = await db.prepare('SELECT COUNT(*) AS n FROM web_orders WHERE ip_hash = ?1 AND created_at > ?2').bind(ip, since).first();
  if (byIp.n >= WEB_IP_LIMIT) throw new HttpError(429, 'Tạo quá nhiều đơn trong một giờ. Vui lòng thử lại sau.');

  const lines = ids.map((id) => ({ id, name: catalog.byId[id].name, price: catalog.byId[id].price }));
  const amount = lines.reduce((s, l) => s + l.price, 0);
  const terms = 'web ' + String(input.termsVersion || '').slice(0, 30);
  for (let i = 0; i < 5; i++) {
    const code = newCode(rand);
    try {
      await db.batch([
        db.prepare('INSERT INTO orders (code, name, phone, machine, items, amount, status, terms_version, terms_at, created_at) VALUES (?1,?2,?3,?4,?5,?6,\'pending\',?7,?8,?8)')
          .bind(code, name, phone, WEB_MACHINE, JSON.stringify(ids), amount, terms, nowIso(now)),
        db.prepare('INSERT INTO web_orders (code, ip_hash, created_at) VALUES (?1,?2,?3)').bind(code, ip, nowIso(now)),
        ...lines.map((l) => db.prepare('INSERT INTO order_prices (code, item, list_price, paid_price, partner_code, percent) VALUES (?1,?2,?3,?3,NULL,NULL)').bind(code, l.id, l.price)),
      ]);
      return { code, amount, status: 'pending', items: lines, pay: payInfo(env, amount, code) };
    } catch (e) {
      if (!/UNIQUE|constraint/i.test(String(e.message))) throw e;
    }
  }
  throw new HttpError(500, 'Không tạo được mã đơn, vui lòng thử lại.');
}

// Trang web hỏi trạng thái đơn bằng mã đơn + số điện thoại. Không bao giờ trả khóa: khóa chỉ cấp trong phần mềm.
export async function webOrderStatus(db, env, catalog, code, phone) {
  const o = await getOrder(db, code);
  const p = String(phone || '').replace(/[\s.\-]/g, '');
  const web = o && (await db.prepare('SELECT 1 AS x FROM web_orders WHERE code = ?1').bind(o.code).first());
  if (!o || !web || o.phone !== p) throw new HttpError(404, 'Không tìm thấy đơn.');
  const items = JSON.parse(o.items);
  const out = {
    code: o.code, status: o.status, amount: o.amount, paidAmount: o.paid_amount || 0,
    items: (await linePrices(db, o.code, catalog, items)).map((l) => ({ id: l.id, name: l.name, price: l.paid })),
  };
  if (o.status === 'pending' || o.status === 'underpaid') out.pay = payInfo(env, o.amount - (o.paid_amount || 0), o.code);
  return out;
}
