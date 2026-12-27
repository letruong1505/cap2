import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../renderer/catalog.js';
import { fakeD1, testEnv } from './helpers.js';
import { applyPayment, claimDevice, getOrder, getSlots, listOrders, reissueOrder, orderStatus } from '../src/orders.js';
import { createWebOrder, webOrderStatus, webCatalog, WEB_PHONE_LIMIT } from '../src/web.js';
import { handle } from '../src/index.js';

const PC = 'B6F5-AB86-A5A1';
const PHONE = 'ABCD-1234-5678';
const NOW = new Date('2026-12-26T10:00:00Z');
const rand = () => Uint8Array.from([0, 1, 2, 3, 4, 5]);
const base = { name: 'Nguyễn Văn An', phone: '0912345678', ids: ['gia-su-ai', 'van-hoa-8'], agree: true, termsVersion: '2026-12' };
const setup = (extra = {}) => { const db = fakeD1(); return { db, env: { ...testEnv().env, DB: db, BANK_ACC: '0000111122', BANK_NAME: 'CTY TEST', ...extra } }; };
const machineOf = (key) => JSON.parse(Buffer.from(key.slice(4).split('.')[0], 'base64url').toString()).machine;

test('tạo đơn website: đúng tổng tiền, có QR với nội dung NL + mã đơn, chưa gắn máy nào', async () => {
  const { db, env } = setup();
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  assert.equal(o.amount, 999000 + 399000);
  assert.equal(o.pay.content, 'NL ' + o.code);
  assert.match(o.pay.qr, /^https:\/\/qr\.sepay\.vn\/img\?/);
  assert.match(o.pay.qr, /amount=1398000/);
  const slots = await getSlots(db, await getOrder(db, o.code));
  assert.deepEqual(slots, { win: null, android: null });
});

test('chưa điền số tài khoản thì không có QR (trang báo liên hệ)', async () => {
  const { db, env } = setup({ BANK_ACC: '' });
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  assert.equal(o.pay, null);
});

test('kiểm tra dữ liệu: chưa đồng ý chính sách, khóa cũ đã ngừng bán, số điện thoại sai đều bị từ chối', async () => {
  const { db, env } = setup();
  await assert.rejects(createWebOrder(db, env, catalog, { ...base, agree: false }, 'ip', NOW), (e) => e.status === 400);
  await assert.rejects(createWebOrder(db, env, catalog, { ...base, ids: ['tu-duy-lap-trinh'] }, 'ip', NOW), (e) => e.status === 400);
  await assert.rejects(createWebOrder(db, env, catalog, { ...base, ids: ['khong-co'] }, 'ip', NOW), (e) => e.status === 400);
  await assert.rejects(createWebOrder(db, env, catalog, { ...base, phone: '123' }, 'ip', NOW), (e) => e.status === 400);
});

test('giới hạn số đơn mỗi giờ theo số điện thoại', async () => {
  const { db, env } = setup();
  for (let i = 0; i < WEB_PHONE_LIMIT; i++) await createWebOrder(db, env, catalog, base, 'ip' + i, NOW);
  await assert.rejects(createWebOrder(db, env, catalog, base, 'ip-x', NOW), (e) => e.status === 429);
  // số điện thoại khác vẫn tạo được
  await createWebOrder(db, env, catalog, { ...base, phone: '0987654321' }, 'ip-x', NOW);
});

test('thanh toán qua SePay: đơn website thành đã trả, không cấp khóa cho máy nào; trang web chỉ thấy trạng thái, không thấy khóa', async () => {
  const { db, env } = setup();
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  assert.equal((await webOrderStatus(db, env, catalog, o.code, '0912 345 678')).status, 'pending');
  assert.equal(await applyPayment(db, env, catalog, { id: 7, amount: o.amount, content: 'NL ' + o.code + ' chuyen tien' }, NOW), 'paid');
  const s = await webOrderStatus(db, env, catalog, o.code, '0912345678');
  assert.equal(s.status, 'paid');
  assert.equal(s.key, undefined);
  assert.equal(s.pay, undefined);
  assert.equal((await getOrder(db, o.code)).key, null);
  await assert.rejects(webOrderStatus(db, env, catalog, o.code, '0999999999'), (e) => e.status === 404);
});

test('sau khi trả tiền, phần mềm nhận khóa cho máy tính và điện thoại bằng mã đơn + số điện thoại', async () => {
  const { db, env } = setup();
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  await applyPayment(db, env, catalog, { id: 7, amount: o.amount, content: 'NL ' + o.code }, NOW);
  const w = await claimDevice(db, env, catalog, { code: o.code, phone: '0912345678', machineId: PC, platform: 'win' }, NOW);
  assert.equal(machineOf(w.key), PC);
  const a = await claimDevice(db, env, catalog, { code: o.code, phone: '0912345678', machineId: PHONE, platform: 'android' }, NOW);
  assert.equal(machineOf(a.key), PHONE);
  // máy tính thứ hai bị từ chối
  await assert.rejects(claimDevice(db, env, catalog, { code: o.code, phone: '0912345678', machineId: 'AAAA-BBBB-CCCC', platform: 'win' }, NOW), (e) => e.status === 409);
  const slots = await getSlots(db, await getOrder(db, o.code));
  assert.equal(slots.win.machine, PC);
  assert.equal(slots.android.machine, PHONE);
  // phần mềm trên máy đã nhận vẫn không đọc được đơn bằng đường của đơn trong phần mềm (đơn đó không phải của máy)
  await assert.rejects(orderStatus(db, env, catalog, o.code, PC, NOW), (e) => e.status === 404);
});

test('chưa trả tiền thì không nhận được khóa', async () => {
  const { db, env } = setup();
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  await assert.rejects(claimDevice(db, env, catalog, { code: o.code, phone: '0912345678', machineId: PC, platform: 'win' }, NOW), (e) => e.status === 404);
});

test('quản trị: cấp lại khóa cho đơn website không tạo chỗ máy tính giả "WEB"; danh sách đơn không hiện máy WEB', async () => {
  const { db, env } = setup();
  const o = await createWebOrder(db, env, catalog, base, 'ip1', NOW, rand);
  await applyPayment(db, env, catalog, { id: 7, amount: o.amount, content: 'NL ' + o.code }, NOW);
  const list = await listOrders(db, {}, NOW);
  assert.deepEqual(list.find((x) => x.code === o.code).slots, {});
  const key = await reissueOrder(db, env, catalog, o.code, PC, NOW, 'win');
  assert.equal(machineOf(key), PC);
  const rows = (await db.prepare('SELECT machine FROM order_devices WHERE code = ?1').bind(o.code).all()).results.map((r) => r.machine);
  assert.deepEqual(rows, [PC]);
});

test('danh mục cho website không có khóa cũ đã ngừng bán', () => {
  const ids = webCatalog(catalog).groups.flatMap((g) => g.items.map((x) => x.id));
  assert.ok(ids.includes('gia-su-ai'));
  assert.ok(!ids.includes('tu-duy-lap-trinh'));
});

const req = (method, path, origin, body) => new Request('https://w.test' + path, { method, headers: { ...(origin ? { origin } : {}), 'content-type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' }, body });

test('API: namlinh.com.vn gọi được 3 đường dẫn web, có CORS; không gọi được đường dẫn khác', async () => {
  const { env } = setup();
  for (const path of ['/api/web/catalog', '/api/web/orders', '/api/web/orders/ABCDEF']) {
    const pre = await handle(req('OPTIONS', path, 'https://namlinh.com.vn'), env);
    assert.equal(pre.status, 204, path);
    assert.equal(pre.headers.get('access-control-allow-origin'), 'https://namlinh.com.vn');
  }
  const cat = await handle(req('GET', '/api/web/catalog', 'https://www.namlinh.com.vn'), env);
  assert.equal(cat.status, 200);
  assert.equal(cat.headers.get('access-control-allow-origin'), 'https://www.namlinh.com.vn');
  const created = await handle(req('POST', '/api/web/orders', 'https://namlinh.com.vn', JSON.stringify(base)), env);
  assert.equal(created.status, 201);
  const o = await created.json();
  const st = await handle(req('GET', '/api/web/orders/' + o.code + '?phone=0912345678', 'https://namlinh.com.vn'), env);
  assert.equal((await st.json()).status, 'pending');
  // website không gọi được đường dẫn của phần mềm hay quản trị
  for (const path of ['/api/orders', '/api/claim-device', '/api/admin/orders']) {
    assert.equal((await handle(req('OPTIONS', path, 'https://namlinh.com.vn'), env)).status, 403, path);
  }
  // trang lạ không gọi được đường dẫn web
  assert.equal((await handle(req('OPTIONS', '/api/web/orders', 'https://evil.test'), env)).status, 403);
});
