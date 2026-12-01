import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../renderer/catalog.js';
import { fakeD1, testEnv } from './helpers.js';
import { createOrder, applyPayment, revokeOrder, revokeItem } from '../src/orders.js';
import { registerSeller, sellerSummary, adminSellers, markPayout, codeStem, monthOf } from '../src/seller.js';
import { handle } from '../src/index.js';
import { partnerLinks } from '../src/partner-portal.js';

const NOW = new Date('2026-12-05T10:00:00Z');
const rnd = (n) => () => Uint8Array.from([n, 1, 2, 3, 4, 5]);
const reg = (o = {}) => ({ name: 'Nguyễn Văn An', guardian: 'Nguyễn Thị Hoa', phone: '0912345678', machineId: 'AAAA-AAAA-AAAA', bankName: 'Vietcombank', bankAccount: '0123456789', bankHolder: 'Nguyen Thi Hoa', guardianConfirmed: true, consent: true, terms: { version: '1.0', at: '2026-12-05T10:00:00Z' }, ...o });
const mk = (phone, machine, ids, partnerCode) => ({ name: 'Khách', phone, machineId: machine, ids, partnerCode, terms: { version: '1.1', at: 'x' } });
async function setup() {
  const { env } = testEnv(); const db = fakeD1(); const e = { ...env, DB: db };
  const pay = (o, at) => applyPayment(db, e, catalog, { id: Math.floor(Math.random() * 1e9), reference: 'r', amount: o.amount, content: 'NL' + o.code, code: o.code, raw: '' }, at || NOW);
  return { db, e, pay };
}

test('mã bán hàng từ tên riêng, bỏ dấu; tên quá ngắn dùng HS', () => {
  assert.equal(codeStem('Nguyễn Văn An'), 'AN');
  assert.equal(codeStem('Trần Đức Thắng'), 'THANG');
  assert.equal(codeStem('Lê Hoàng Phương Anh'), 'ANH');
  assert.equal(codeStem('Lê X'), 'HS');
  assert.equal(monthOf('2026-11-30T17:30:00Z'), '2026-12'); // 00:30 ngày 1/12 giờ Việt Nam
});

test('đăng ký: cần phụ huynh xác nhận, đồng ý điều khoản, thông tin hợp lệ; tạo mã giảm 15% và hoa hồng 20%', async () => {
  const { db } = await setup();
  for (const bad of [{ guardianConfirmed: false }, { consent: false }, { terms: {} }, { bankAccount: '12ab' }, { phone: '123' }, { name: 'A' }, { machineId: 'x' }]) {
    await assert.rejects(registerSeller(db, reg(bad), NOW), (e) => e.status === 400, JSON.stringify(bad));
  }
  const r = await registerSeller(db, reg(), NOW, rnd(0));
  assert.match(r.code, /^AN-[A-Z]{3}$/);
  assert.equal(r.discountPercent, 15); assert.equal(r.commissionPercent, 20); assert.ok(r.token.length >= 32);
  const p = await db.prepare('SELECT partner, percent, active FROM partner_codes WHERE code = ?1').bind(r.code).first();
  assert.deepEqual({ ...p }, { partner: 'Người bán lẻ', percent: 15, active: 1 });
  await assert.rejects(registerSeller(db, reg(), NOW), (e) => e.status === 409, 'trùng học sinh');
  // giới hạn theo số điện thoại và thiết bị
  for (let i = 0; i < 4; i++) await registerSeller(db, reg({ name: 'Bé ' + 'ABCDE'[i], machineId: `B00${i}-AAAA-AAAA` }), NOW);
  await assert.rejects(registerSeller(db, reg({ name: 'Bé Z', machineId: 'C000-AAAA-AAAA' }), NOW), (e) => e.status === 409);
});

test('khách mua bằng mã: giảm 15%, người bán hưởng 20% giá sau giảm; tự mua bằng mã của mình bị chặn', async () => {
  const { db, pay } = await setup();
  const s = await registerSeller(db, reg(), NOW, rnd(0));
  const a = await createOrder(db, catalog, mk('0988000111', 'BBBB-BBBB-BBBB', ['gia-su-ai'], s.code), NOW, rnd(10));
  const list = catalog.byId['gia-su-ai'].price;
  assert.equal(a.amount, Math.round(list * 0.85));
  await pay(a);
  const sum = await sellerSummary(db, catalog, { code: s.code, token: s.token }, NOW);
  const m = sum.months[0];
  assert.deepEqual([m.month, m.orders, m.items, m.paid, m.commission, m.closed], ['2026-12', 1, 1, Math.round(list * 0.85), Math.round(Math.round(list * 0.85) * 0.2), false]);
  assert.equal(sum.pendingPayout, 0, 'tháng chưa chốt thì chưa chi');
  assert.equal(sum.recent[0].phone, '•••••••111');
  // người bán tự mua: cùng số điện thoại phụ huynh hoặc cùng thiết bị
  await assert.rejects(createOrder(db, catalog, mk('0912345678', 'DDDD-DDDD-DDDD', ['gia-su-ai'], s.code), NOW, rnd(20)), (e) => e.status === 400 && /chính mình/.test(e.message));
  await assert.rejects(createOrder(db, catalog, mk('0977000222', 'AAAA-AAAA-AAAA', ['gia-su-ai'], s.code), NOW, rnd(30)), (e) => e.status === 400);
});

test('hoàn tiền: thu hồi đơn hoặc từng khóa thì không tính hoa hồng', async () => {
  const { db, pay } = await setup();
  const s = await registerSeller(db, reg(), NOW, rnd(0));
  const a = await createOrder(db, catalog, mk('0988000111', 'BBBB-BBBB-BBBB', ['gia-su-ai', 'van-hoa-8'], s.code), NOW, rnd(10)); await pay(a);
  const b = await createOrder(db, catalog, mk('0977000222', 'CCCC-CCCC-CCCC', ['gia-su-ai'], s.code), NOW, rnd(20)); await pay(b);
  let m = (await sellerSummary(db, catalog, s, NOW)).months[0];
  assert.equal(m.items, 3);
  await revokeItem(db, a.code, 'van-hoa-8', 'hoàn', NOW);
  m = (await sellerSummary(db, catalog, s, NOW)).months[0]; assert.equal(m.items, 2);
  await revokeOrder(db, b.code, 'hoàn', NOW);
  m = (await sellerSummary(db, catalog, s, NOW)).months[0]; assert.equal(m.items, 1);
});

test('chốt cuối tháng: chỉ chi tháng đã kết thúc, mỗi tháng một lần; mã truy cập sai bị từ chối', async () => {
  const { db, pay } = await setup();
  const s = await registerSeller(db, reg(), NOW, rnd(0));
  const a = await createOrder(db, catalog, mk('0988000111', 'BBBB-BBBB-BBBB', ['gia-su-ai'], s.code), NOW, rnd(10)); await pay(a);
  const jan = new Date('2027-01-03T10:00:00Z');
  const sum = await sellerSummary(db, catalog, s, jan);
  assert.equal(sum.months[0].closed, true);
  assert.equal(sum.pendingPayout, sum.months[0].commission);
  await assert.rejects(markPayout(db, s.code, { month: '2027-01' }, jan), (e) => e.status === 409, 'tháng hiện tại chưa chốt');
  const r = await markPayout(db, s.code, { month: '2026-12', note: 'CK 3/1' }, jan);
  assert.equal(r.amount, sum.months[0].commission);
  await assert.rejects(markPayout(db, s.code, { month: '2026-12' }, jan), (e) => e.status === 409, 'đã chi');
  const after = await sellerSummary(db, catalog, s, jan);
  assert.equal(after.pendingPayout, 0); assert.equal(after.months[0].payout.note, 'CK 3/1');
  await assert.rejects(sellerSummary(db, catalog, { code: s.code, token: 'x'.repeat(32) }, jan), (e) => e.status === 401);
  await assert.rejects(sellerSummary(db, catalog, { code: 'NOPE-AAA', token: s.token }, jan), (e) => e.status === 401);
  const adm = await adminSellers(db, jan, '2026-12');
  assert.equal(adm.sellers[0].link, `/ban-hang#${s.code}.${s.token}`);
  assert.equal(adm.sellers[0].bank.account, '0123456789'); assert.equal(adm.sellers[0].month.commission, sum.months[0].commission); assert.equal(adm.sellers[0].owed, 0);
});

test('đường dẫn HTTP: đăng ký và xem doanh số qua CORS của app, cổng đối tác không lộ nhóm người bán lẻ', async () => {
  const { env } = testEnv(); const db = fakeD1(); const e = { ...env, DB: db };
  const call = (path, body, origin = 'https://localhost') => handle(new Request('https://x.test' + path, { method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify(body) }), e, NOW);
  const r = await call('/api/seller/register', reg());
  assert.equal(r.status, 201); assert.equal(r.headers.get('access-control-allow-origin'), 'https://localhost');
  const { code, token } = await r.json();
  const s = await call('/api/seller/summary', { code, token });
  assert.equal(s.status, 200); assert.equal((await s.json()).code, code);
  assert.equal((await call('/api/seller/summary', { code, token: 'y'.repeat(30) })).status, 401);
  const pre = await handle(new Request('https://x.test/api/seller/register', { method: 'OPTIONS', headers: { origin: 'https://localhost' } }), e, NOW);
  assert.equal(pre.status, 204);
  assert.deepEqual(await partnerLinks(db, e), []);
});

test('trang web xem doanh số: /ban-hang trả HTML có CSP; summary trả kèm liên kết đầy đủ', async () => {
  const { env } = testEnv(); const db = fakeD1(); const e = { ...env, DB: db };
  const page = await handle(new Request('https://x.test/ban-hang'), e, NOW);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(await page.text(), /\/api\/seller\/summary/);
  const reg1 = await (await handle(new Request('https://x.test/api/seller/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(reg()) }), e, NOW)).json();
  const sum = await (await handle(new Request('https://x.test/api/seller/summary', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: reg1.code, token: reg1.token }) }), e, NOW)).json();
  assert.equal(sum.link, `https://x.test/ban-hang#${reg1.code}.${reg1.token}`);
});

test('đối soát: summary trả từng khóa với giá niêm yết, khách trả, hoa hồng và tình trạng chi theo tháng', async () => {
  const { db, pay } = await setup();
  const s = await registerSeller(db, reg(), NOW, rnd(0));
  const a = await createOrder(db, catalog, mk('0988000111', 'BBBB-BBBB-BBBB', ['gia-su-ai', 'van-hoa-8'], s.code), NOW, rnd(10)); await pay(a);
  const jan = new Date('2027-01-03T10:00:00Z');
  let sum = await sellerSummary(db, catalog, s, jan);
  assert.equal(sum.lines.length, 2);
  const l = sum.lines.find((x) => x.item === catalog.byId['gia-su-ai'].name);
  assert.deepEqual([l.month, l.order, l.list, l.paid, l.commission, l.status], ['2026-12', 'NL-' + a.code, catalog.byId['gia-su-ai'].price, Math.round(catalog.byId['gia-su-ai'].price * 0.85), Math.round(Math.round(catalog.byId['gia-su-ai'].price * 0.85) * 0.2), 'closed']);
  await markPayout(db, s.code, { month: '2026-12' }, jan);
  sum = await sellerSummary(db, catalog, s, jan);
  assert.ok(sum.lines.every((x) => x.status === 'paid'));
  await revokeItem(db, a.code, 'van-hoa-8', 'hoàn', new Date('2026-12-08T10:00:00Z'));
  assert.equal((await sellerSummary(db, catalog, s, jan)).lines.length, 1);
});
