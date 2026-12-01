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
  return (await db.prepare(`SELECT o.code AS ocode, o.phone, o.paid_at, o.created_at, op.item, op.list_price, op.paid_price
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
  // Chi tiết từng khóa để đối soát (tối đa 500 dòng gần nhất): mã đơn, ngày, khóa, giá niêm yết, khách trả, hoa hồng, tháng và tình trạng chi.
  const paidMonths = new Set(months.filter((m) => m.payout).map((m) => m.month));
  const closedNow = currentMonth(now);
  const lines = (await soldLines(db, s.code)).slice(0, 500).map((l) => { const mo = monthOf(l.paid_at || l.created_at); return { month: mo, date: String(l.paid_at || l.created_at).slice(0, 10), order: 'NL-' + l.ocode, phone: maskPhone(l.phone), item: catalog.byId[l.item] ? catalog.byId[l.item].name : l.item, list: l.list_price, paid: l.paid_price, commission: Math.round(l.paid_price * pct / 100), status: paidMonths.has(mo) ? 'paid' : (mo < closedNow ? 'closed' : 'open') }; });
  const cur = currentMonth(now);
  const pending = months.filter((m) => m.closed && !m.payout).reduce((a, m) => a + m.commission, 0);
  return { code: s.code, name: s.name, active, discountPercent: SELLER_DISCOUNT_PERCENT, commissionPercent: pct, currentMonth: cur, months, pendingPayout: pending, recent, lines, note: 'Hoa hồng chốt vào cuối tháng, chưa trừ thuế (nếu có) theo quy định.' };
}

// --- Quản trị ---
export async function adminSellers(db, now = new Date(), month, origin = '') {
  const rows = (await db.prepare('SELECT s.*, p.active AS active FROM sellers s LEFT JOIN partner_codes p ON p.code = s.code ORDER BY s.created_at DESC LIMIT 1000').all()).results;
  const want = /^\d{4}-\d{2}$/.test(String(month || '')) ? month : '';
  const out = [];
  for (const s of rows) {
    const months = await monthsOf(db, s.code, now);
    const m = want ? months.find((x) => x.month === want) || null : null;
    const owed = months.filter((x) => x.closed && !x.payout).reduce((a, x) => a + x.commission, 0);
    out.push({ code: s.code, name: s.name, guardian: s.guardian, phone: s.phone, bank: { name: s.bank_name, account: s.bank_account, holder: s.bank_holder }, active: !!s.active, createdAt: s.created_at, termsVersion: s.terms_version, month: m, owed, link: `${origin}/ban-hang#${s.code}.${s.token}` });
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

// Trang web xem doanh số của người bán: liên kết /ban-hang#MÃ.MÃ-TRUY-CẬP (mã truy cập nằm sau dấu #, không gửi lên máy chủ khi mở trang).
const PAGE = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bán hàng cùng Nam Linh Educenter</title>
<style nonce="__N__">
:root{--ink:#1c2733;--mut:#64748b;--line:#e2e8f0;--navy:#14304f;--bg:#f1f5f9}
*{box-sizing:border-box}body{font:15px/1.55 "Segoe UI",system-ui,sans-serif;margin:0;background:var(--bg);color:var(--ink)}
header{background:linear-gradient(135deg,#0f2a47,#1d4a7a);color:#fff;padding:14px 22px}header h1{margin:0;font-size:18px}header small{opacity:.8}
main{max-width:860px;margin:0 auto;padding:18px 18px 48px}
.code{margin:14px 0;padding:16px;border:2px dashed #e0b13a;border-radius:14px;background:#fffaf0;text-align:center}.code b{display:block;font-size:32px;letter-spacing:2px;color:var(--navy)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:12px 0}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}.card b{display:block;font-size:24px;color:var(--navy)}.card span{color:var(--mut);font-size:13px}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:10px 0}
th,td{padding:9px 12px;border-bottom:1px solid var(--line);text-align:left;font-size:14px}th{background:#f8fafc;color:var(--mut);font-size:12px;text-transform:uppercase}
h2{font-size:16px;margin:24px 0 4px}.muted{color:var(--mut);font-size:13px}#msg{color:#b42318;font-weight:600;min-height:22px}
</style></head><body>
<header><h1>Bán hàng cùng Nam Linh Educenter</h1><small id="who"></small></header>
<main><div id="msg"></div><div id="body"></div>
<p class="muted">Trang chỉ để xem. Giữ kín liên kết này. Hoa hồng chốt vào cuối tháng, chưa trừ thuế (nếu có). Hỗ trợ: Zalo 0968 646 853.</p></main>
<script nonce="__N__">
(function(){
var h=decodeURIComponent((location.hash||'').replace(/^#/,'')),i=h.indexOf('.'),msg=document.getElementById('msg'),body=document.getElementById('body');
function el(t,a){var e=document.createElement(t);for(var k in(a||{}))e.setAttribute(k,a[k]);for(var j=2;j<arguments.length;j++){var c=arguments[j];if(c==null)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}return e}
function money(n){return new Intl.NumberFormat('vi-VN').format(n)+' đ'}
function table(head,rows){var t=el('table',{});t.append(el('tr',{},...head.map(function(x){return el('th',{},x)})));rows.forEach(function(r){t.append(el('tr',{},...r.map(function(c){return el('td',{},c)})))});return t}
if(i<1){msg.textContent='Thiếu mã truy cập. Hãy mở đúng liên kết trong phần mềm Nam Linh Educenter.'}
else fetch('/api/seller/summary',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:h.slice(0,i),token:h.slice(i+1)})})
.then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||'Lỗi');return d})}).then(function(d){
  document.getElementById('who').textContent='Người bán: '+d.name;
  var cur=d.months.filter(function(m){return m.month===d.currentMonth})[0];
  body.append(el('div',{class:'code'},'Mã giảm giá của bạn',el('b',{},d.code),'Khách giảm '+d.discountPercent+'% · bạn nhận '+d.commissionPercent+'% giá khách trả'));
  var g=el('div',{class:'grid'});
  [['Hoa hồng tháng này (tạm tính)',money(cur?cur.commission:0)],['Đã chốt, chờ chi',money(d.pendingPayout)]].forEach(function(x){g.append(el('div',{class:'card'},el('b',{},x[1]),el('span',{},x[0])))});
  body.append(g,el('h2',{},'Theo tháng'));
  body.append(d.months.length?table(['Tháng','Khóa bán','Khách trả','Hoa hồng','Tình trạng'],d.months.map(function(m){var p=m.month.split('-');return [p[1]+'/'+p[0],m.items,money(m.paid),money(m.commission),m.payout?'Đã chi '+String(m.payout.paidAt).slice(0,10).split('-').reverse().join('/'):(m.closed?'Chờ chi':'Chưa chốt')]})):el('p',{class:'muted'},'Chưa có khóa nào bán bằng mã này.'));
  var ST={paid:'Đã chi',closed:'Chờ chi',open:'Chưa chốt'};
  var sel=el('select',{id:'mo'},el('option',{value:''},'Tất cả các tháng'));
  d.months.forEach(function(m){var p=m.month.split('-');sel.append(el('option',{value:m.month},'Tháng '+p[1]+'/'+p[0]))});
  var det=el('div',{});
  function draw(){var mo=sel.value,rows=d.lines.filter(function(x){return !mo||x.month===mo});
    var tp=0,tc=0;rows.forEach(function(x){tp+=x.paid;tc+=x.commission});
    det.replaceChildren(rows.length?table(['Ngày','Mã đơn','Khóa học','Khách','Giá niêm yết','Khách trả','Hoa hồng','Tình trạng'],rows.map(function(x){return [String(x.date).split('-').reverse().join('/'),x.order,x.item,x.phone,money(x.list),money(x.paid),money(x.commission),ST[x.status]||x.status]}).concat([['Tổng','','','','',money(tp),money(tc),'']])):el('p',{class:'muted'},'Không có khóa nào trong lựa chọn này.'))}
  sel.onchange=draw;
  body.append(el('h2',{},'Chi tiết đối soát'),el('div',{class:'muted'},'Mỗi dòng là một khóa khách đã mua bằng mã của bạn. Khóa đã hoàn tiền hoặc bị thu hồi không hiện và không tính hoa hồng. Hoa hồng = '+d.commissionPercent+'% số tiền khách trả. Đối chiếu với tin nhắn Zalo hoặc sao kê nếu cần.'),el('div',{style:'margin:8px 0'},sel),det);draw();
}).catch(function(e){msg.textContent=e.message==='Failed to fetch'?'Không kết nối được máy chủ.':e.message});
})();
</script></body></html>`;

export function sellerPage() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  return new Response(PAGE.replaceAll('__N__', nonce), { headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store',
    'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
}
