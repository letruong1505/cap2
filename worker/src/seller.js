// Người bán lẻ: mỗi học sinh (được phụ huynh xác nhận) đăng ký bán hàng, nhận một mã giảm giá riêng và hưởng hoa hồng khi có khách mua bằng mã đó.
// Mã giảm giá lưu như mã đối tác (partner_codes) nên đi qua đúng luồng tạo đơn, giới hạn máy, hoàn tiền và thu hồi đã có.
import { HttpError, PARTNER_RE, PHONE_RE, MACHINE_RE } from './orders.js';

export const SELLER_GROUP = 'Người bán lẻ';
export const SELLER_DISCOUNT_PERCENT = 15;     // khách mua bằng mã được giảm
export const SELLER_COMMISSION_PERCENT = 20;   // người bán hưởng trên giá khách thực trả (sau giảm)
const MAX_PER_PHONE = 5;
const MAX_PER_MACHINE = 3;
const MAX_MACHINES_PER_CODE = 200;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const clean = (v, max) => String(v == null ? '' : v).trim().replace(/\s+/g, ' ').slice(0, max);
const ascii = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toUpperCase().replace(/[^A-Z]/g, '');
const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));

// Tên gọi trong mã: tên riêng (từ cuối của họ tên) bỏ dấu, tối đa 6 chữ, ví dụ "Nguyễn Văn An" thành AN-XXX.
export function codeStem(name) {
  const last = String(name || '').trim().split(/\s+/).pop();
  const s = ascii(last).slice(0, 6);
  return s.length >= 2 ? s : 'HS';
}
function newSellerCode(name, rand = rnd) {
  const r = rand(3); let tail = '';
  for (let i = 0; i < 3; i++) tail += LETTERS[r[i] % LETTERS.length];
  return `${codeStem(name)}-${tail}`;
}
const newToken = () => Array.from(rnd(18), (b) => b.toString(16).padStart(2, '0')).join('');

export const monthOf = (iso) => new Date(Date.parse(iso) + 7 * 3600e3).toISOString().slice(0, 7); // theo giờ Việt Nam
export const currentMonth = (now) => monthOf(now.toISOString());

export async function registerSeller(db, input, now = new Date(), rand) {
  const name = clean(input.name, 60); const guardian = clean(input.guardian, 60);
  const phone = String(input.phone || '').replace(/[\s.\-]/g, '');
  const machine = String(input.machineId || '').trim().toUpperCase();
  const bankName = clean(input.bankName, 40); const bankHolder = clean(input.bankHolder, 60).toUpperCase();
  const bankAccount = String(input.bankAccount || '').replace(/[\s.\-]/g, '');
  const terms = input.terms && typeof input.terms === 'object' ? input.terms : {};
  if (name.length < 2) throw new HttpError(400, 'Vui lòng nhập họ tên học sinh.');
  if (guardian.length < 2) throw new HttpError(400, 'Vui lòng nhập họ tên phụ huynh.');
  if (!PHONE_RE.test(phone)) throw new HttpError(400, 'Số điện thoại phụ huynh không hợp lệ.');
  if (!MACHINE_RE.test(machine)) throw new HttpError(400, 'Không đọc được mã máy.');
  if (bankName.length < 2) throw new HttpError(400, 'Vui lòng nhập tên ngân hàng.');
  if (!/^\d{6,20}$/.test(bankAccount)) throw new HttpError(400, 'Số tài khoản chỉ gồm 6 đến 20 chữ số.');
  if (bankHolder.length < 2) throw new HttpError(400, 'Vui lòng nhập tên chủ tài khoản.');
  if (input.guardianConfirmed !== true) throw new HttpError(400, 'Cần phụ huynh xác nhận cho con bán hàng.');
  if (!terms.version || input.consent !== true) throw new HttpError(400, 'Cần đồng ý điều khoản bán hàng.');
  const byPhone = await db.prepare('SELECT COUNT(*) AS n FROM sellers WHERE phone = ?1').bind(phone).first();
  if (byPhone.n >= MAX_PER_PHONE) throw new HttpError(409, 'Số điện thoại này đã đăng ký đủ số người bán cho phép.');
  const byMachine = await db.prepare('SELECT COUNT(*) AS n FROM sellers WHERE machine = ?1').bind(machine).first();
  if (byMachine.n >= MAX_PER_MACHINE) throw new HttpError(409, 'Thiết bị này đã đăng ký đủ số người bán cho phép.');
  const same = await db.prepare('SELECT 1 AS x FROM sellers WHERE phone = ?1 AND name = ?2 COLLATE NOCASE').bind(phone, name).first();
  if (same) throw new HttpError(409, 'Học sinh này đã đăng ký bán hàng. Nếu mất mã, liên hệ Zalo 0968 646 853.');
  const token = newToken(); const at = now.toISOString();
  for (let i = 0; i < 12; i++) {
    const code = newSellerCode(name, rand);
    if (!PARTNER_RE.test(code)) continue;
    if (await db.prepare('SELECT 1 AS x FROM partner_codes WHERE code = ?1').bind(code).first()) continue;
    await db.batch([
      db.prepare('INSERT INTO partner_codes (code, partner, percent, active, created_at) VALUES (?1, ?2, ?3, 1, ?4)').bind(code, SELLER_GROUP, SELLER_DISCOUNT_PERCENT, at),
      db.prepare('INSERT INTO partner_limits (code, max_machines) VALUES (?1, ?2)').bind(code, MAX_MACHINES_PER_CODE),
      db.prepare('INSERT INTO partner_commission (code, percent) VALUES (?1, ?2)').bind(code, SELLER_COMMISSION_PERCENT),
      db.prepare('INSERT INTO sellers (code, token, name, guardian, phone, machine, bank_name, bank_account, bank_holder, terms_version, terms_at, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)')
        .bind(code, token, name, guardian, phone, machine, bankName, bankAccount, bankHolder, String(terms.version).slice(0, 20), String(terms.at || at).slice(0, 40), at),
    ]);
    return { code, token, discountPercent: SELLER_DISCOUNT_PERCENT, commissionPercent: SELLER_COMMISSION_PERCENT };
  }
  throw new HttpError(500, 'Không tạo được mã, vui lòng thử lại.');
}

const maskPhone = (p) => { const s = String(p || '').replace(/\D/g, ''); return s.length >= 4 ? '•'.repeat(s.length - 3) + s.slice(-3) : ''; };

// Các khóa đã bán bằng mã này: đơn đã thanh toán, chưa thu hồi, khóa chưa bị thu hồi riêng (hoàn tiền thì không tính hoa hồng).
async function soldLines(db, code) {
  return (await db.prepare(`SELECT o.code AS ocode, o.phone, o.paid_at, o.created_at, op.item, op.paid_price
    FROM order_prices op JOIN orders o ON o.code = op.code
    WHERE op.partner_code = ?1 AND o.status = 'paid'
      AND NOT EXISTS (SELECT 1 FROM revocations r WHERE r.code = o.code AND r.restored_at IS NULL)
      AND NOT EXISTS (SELECT 1 FROM item_revocations ir WHERE ir.code = op.code AND ir.item = op.item AND ir.restored_at IS NULL)
    ORDER BY COALESCE(o.paid_at, o.created_at) DESC`).bind(code).all()).results;
}
const commissionPercentOf = async (db, code) => ((await db.prepare('SELECT percent FROM partner_commission WHERE code = ?1').bind(code).first()) || {}).percent || SELLER_COMMISSION_PERCENT;

// Doanh số theo tháng (giờ Việt Nam). Tháng đã kết thúc là tháng đã chốt; hoa hồng chỉ chi cho tháng đã chốt.
export async function monthsOf(db, code, now = new Date()) {
  const pct = await commissionPercentOf(db, code);
  const cur = currentMonth(now);
  const paidOut = new Map((await db.prepare('SELECT month, amount, paid_at, note FROM seller_payouts WHERE code = ?1').bind(code).all()).results.map((r) => [r.month, r]));
  const by = new Map();
  for (const l of await soldLines(db, code)) {
    const m = monthOf(l.paid_at || l.created_at);
    const e = by.get(m) || { month: m, orders: new Set(), items: 0, paid: 0, commission: 0 };
    e.orders.add(l.ocode); e.items++; e.paid += l.paid_price; e.commission += Math.round(l.paid_price * pct / 100);
    by.set(m, e);
  }
  for (const m of paidOut.keys()) if (!by.has(m)) by.set(m, { month: m, orders: new Set(), items: 0, paid: 0, commission: 0 });
  return [...by.values()].sort((a, b) => (a.month < b.month ? 1 : -1)).map((e) => ({
    month: e.month, orders: e.orders.size, items: e.items, paid: e.paid, commission: e.commission, closed: e.month < cur,
    payout: paidOut.get(e.month) ? { amount: paidOut.get(e.month).amount, paidAt: paidOut.get(e.month).paid_at, note: paidOut.get(e.month).note || '' } : null,
  }));
}

export async function sellerByToken(db, code, token) {
  const c = String(code || '').trim().toUpperCase();
  const t = String(token || '');
  if (!PARTNER_RE.test(c) || t.length < 20 || t.length > 64) return null;
  const s = await db.prepare('SELECT * FROM sellers WHERE code = ?1').bind(c).first();
  if (!s) return null;
  let d = s.token.length ^ t.length; for (let i = 0; i < Math.max(t.length, s.token.length); i++) d |= (s.token.charCodeAt(i) || 0) ^ (t.charCodeAt(i) || 0);
  return d === 0 ? s : null;
}

export async function sellerSummary(db, catalog, input, now = new Date()) {
  const s = await sellerByToken(db, input && input.code, input && input.token);
  if (!s) throw new HttpError(401, 'Không đúng mã bán hàng hoặc mã truy cập.');
  const active = !!(await db.prepare('SELECT active FROM partner_codes WHERE code = ?1').bind(s.code).first() || {}).active;
  const pct = await commissionPercentOf(db, s.code);
  const months = (await monthsOf(db, s.code, now)).slice(0, 12);
  const recent = (await soldLines(db, s.code)).slice(0, 30).map((l) => ({ date: String(l.paid_at || l.created_at).slice(0, 10), phone: maskPhone(l.phone), item: catalog.byId[l.item] ? catalog.byId[l.item].name : l.item, paid: l.paid_price, commission: Math.round(l.paid_price * pct / 100) }));
  const cur = currentMonth(now);
  const pending = months.filter((m) => m.closed && !m.payout).reduce((a, m) => a + m.commission, 0);
  return { code: s.code, name: s.name, active, discountPercent: SELLER_DISCOUNT_PERCENT, commissionPercent: pct, currentMonth: cur, months, pendingPayout: pending, recent, note: 'Hoa hồng chốt vào cuối tháng, chưa trừ thuế (nếu có) theo quy định.' };
}

// --- Quản trị ---
export async function adminSellers(db, now = new Date(), month) {
  const rows = (await db.prepare('SELECT s.*, p.active AS active FROM sellers s LEFT JOIN partner_codes p ON p.code = s.code ORDER BY s.created_at DESC LIMIT 1000').all()).results;
  const want = /^\d{4}-\d{2}$/.test(String(month || '')) ? month : '';
  const out = [];
  for (const s of rows) {
    const months = await monthsOf(db, s.code, now);
    const m = want ? months.find((x) => x.month === want) || null : null;
    const owed = months.filter((x) => x.closed && !x.payout).reduce((a, x) => a + x.commission, 0);
    out.push({ code: s.code, name: s.name, guardian: s.guardian, phone: s.phone, bank: { name: s.bank_name, account: s.bank_account, holder: s.bank_holder }, active: !!s.active, createdAt: s.created_at, termsVersion: s.terms_version, month: m, owed });
  }
  return { month: want, sellers: out };
}

export async function markPayout(db, code, input, now = new Date()) {
  const c = String(code || '').toUpperCase();
  const month = String(input && input.month || '');
  if (!/^\d{4}-\d{2}$/.test(month)) throw new HttpError(400, 'Tháng không hợp lệ (yyyy-mm).');
  if (!(await db.prepare('SELECT 1 AS x FROM sellers WHERE code = ?1').bind(c).first())) throw new HttpError(404, 'Không tìm thấy người bán.');
  if (month >= currentMonth(now)) throw new HttpError(409, 'Tháng này chưa chốt, chỉ chi hoa hồng sau khi hết tháng.');
  const m = (await monthsOf(db, c, now)).find((x) => x.month === month);
  if (m && m.payout) throw new HttpError(409, 'Tháng này đã chi rồi.');
  const amount = input && input.amount !== undefined && input.amount !== '' ? Number(input.amount) : (m ? m.commission : 0);
  if (!Number.isInteger(amount) || amount < 0) throw new HttpError(400, 'Số tiền không hợp lệ.');
  await db.prepare('INSERT INTO seller_payouts (code, month, amount, paid_at, note) VALUES (?1,?2,?3,?4,?5)').bind(c, month, amount, now.toISOString(), clean(input && input.note, 200)).run();
  return { ok: true, code: c, month, amount };
}
