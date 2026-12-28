import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../renderer/catalog.js';
import { fakeD1, testEnv } from './helpers.js';
import { createOrder, applyPayment, getSlots, getOrder, ping } from '../src/orders.js';
import { createFamily, syncFamily } from '../src/family.js';
import { childrenAction } from '../src/children.js';
import { progressSettings, progressPush, progressView } from '../src/progress.js';

const PARENT = 'AAAA-1111-2222';
const PC_A = 'B6F5-AB86-A5A1';
const PC_A2 = 'B6F5-AB86-A5A2';
const PC_B = 'C6F5-AB86-0000';
const PHONE_B = 'ABCD-1234-5678';
const NOW = new Date('2026-12-27T10:00:00Z');
const T = { version: '1.2', at: 'x' };
let seed = 0;
const rand = (n) => Uint8Array.from({ length: n }, () => (seed = (seed * 37 + 11) % 251));
let txn = 500;
const machineOf = (key) => JSON.parse(Buffer.from(key.slice(4).split('.')[0], 'base64url').toString()).machine;
const later = (days) => new Date(NOW.getTime() + days * 86400000);

async function setup() {
  const db = fakeD1();
  const env = { ...testEnv().env, DB: db };
  const { fcode } = await createFamily(db, { machineId: PARENT, phone: '0912345678' }, NOW);
  return { db, env, fcode };
}
async function pay(db, env, o) { await applyPayment(db, env, catalog, { id: ++txn, amount: o.amount, content: 'NL ' + o.code }, NOW); return o.code; }
async function buy(db, env, fcode, ids, child) {
  return pay(db, env, await createOrder(db, catalog, { name: 'Phụ huynh', phone: '0912345678', ids, terms: T, machineId: PARENT, family: fcode, child }, NOW, rand));
}
const auth = (code) => ({ code, phone: '0912345678', machineId: PARENT });

test('hai con hai máy: mỗi máy chỉ nhận khóa của con mình qua mã của con', async () => {
  const { db, env, fcode } = await setup();
  const c1 = await buy(db, env, fcode, ['van-hoa-6']);
  let r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'Bé An' }, NOW, rand);
  r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'Bé Bình' }, NOW, rand);
  assert.equal(r.children.length, 2);
  const [an, binh] = r.children;
  assert.match(an.ccode, /^[A-Z0-9]{8}$/); assert.notEqual(an.ccode, binh.ccode);
  await childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: c1, cid: an.cid }, NOW);
  const c2 = await buy(db, env, fcode, ['van-hoa-9'], binh.cid); // mua sẵn cho Bình
  r = await childrenAction(db, catalog, { ...auth(c1) }, NOW);
  assert.deepEqual(r.orders.map((o) => o.cid), [an.cid, binh.cid]);

  // Máy của Bình nhập mã của Bình trước: chỉ nhận đơn của Bình, không chiếm chỗ đơn của An.
  const b = await syncFamily(db, env, catalog, { fcode: binh.ccode, machineId: PC_B, platform: 'win' }, NOW);
  assert.deepEqual(b.keys.map((k) => k.code), [c2]); assert.equal(b.child, 'Bé Bình');
  const a = await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A, platform: 'win' }, NOW);
  assert.deepEqual(a.keys.map((k) => k.code), [c1]); assert.equal(machineOf(a.keys[0].key), PC_A);
  // Mã gia đình cũ không cấp đơn đã gán cho con khác.
  const other = await syncFamily(db, env, catalog, { fcode, machineId: 'DDDD-0000-1111', platform: 'android' }, NOW);
  assert.equal(other.keys.length, 0);
});

test('đơn mua trên máy của con được gán cho con: điện thoại của con nhận chỗ điện thoại qua mã của con', async () => {
  const { db, env, fcode } = await setup();
  const own = await pay(db, env, await createOrder(db, catalog, { name: 'Phụ huynh', phone: '0912345678', ids: ['van-hoa-7'], terms: T, machineId: PC_A, platform: 'win' }, NOW, rand));
  const r = await childrenAction(db, catalog, { ...auth(own), action: 'add', name: 'An' }, NOW, rand);
  await childrenAction(db, catalog, { ...auth(own), action: 'assign', order: own, cid: r.children[0].cid }, NOW);
  const ph = await syncFamily(db, env, catalog, { fcode: r.children[0].ccode, machineId: PHONE_B, platform: 'android' }, NOW);
  assert.equal(ph.keys.length, 1);
  const slots = await getSlots(db, await getOrder(db, own));
  assert.equal(slots.win.machine, PC_A); assert.equal(slots.android.machine, PHONE_B);
  assert.ok(fcode);
});

test('gỡ máy: máy cũ bị thu hồi khi ping, máy mới nhận khóa, 30 ngày mới gỡ tiếp được', async () => {
  const { db, env, fcode } = await setup();
  const c1 = await buy(db, env, fcode, ['van-hoa-6']);
  let r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'An' }, NOW, rand);
  const an = r.children[0];
  await childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: c1, cid: an.cid }, NOW);
  await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A, platform: 'win' }, NOW);
  assert.deepEqual((await ping(db, { machineId: PC_A, ids: [c1] }, NOW, catalog)).revoked, []);
  // Máy mới chưa nhận được vì chỗ máy tính đã có máy.
  assert.equal((await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A2, platform: 'win' }, NOW)).full, 1);
  r = await childrenAction(db, catalog, { ...auth(c1), action: 'release', order: c1, platform: 'win', machine: PC_A }, NOW);
  assert.equal(r.orders[0].slots.win, null);
  assert.deepEqual((await ping(db, { machineId: PC_A, ids: [c1] }, NOW, catalog)).revoked, [c1]);
  const n = await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A2, platform: 'win' }, NOW);
  assert.equal(machineOf(n.keys[0].key), PC_A2);
  r = await childrenAction(db, catalog, { ...auth(c1) }, NOW);
  assert.ok(r.orders[0].slots.win.nextRelease);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'release', order: c1, platform: 'win' }, later(5)), (e) => e.status === 429);
  await childrenAction(db, catalog, { ...auth(c1), action: 'release', order: c1, platform: 'win' }, later(31));
  // Máy cũ được gán lại (đổi về máy cũ) thì không còn bị coi là thu hồi.
  await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A, platform: 'win' }, later(31));
  assert.deepEqual((await ping(db, { machineId: PC_A, ids: [c1] }, later(31), catalog)).revoked, []);
});

test('gỡ máy đơn cũ (mua trên máy của con, chưa có dòng chỗ máy)', async () => {
  const { db, env } = await setup();
  const own = await pay(db, env, await createOrder(db, catalog, { name: 'Phụ huynh', phone: '0912345678', ids: ['van-hoa-7'], terms: T, machineId: PC_A, platform: 'win' }, NOW, rand));
  await db.prepare('DELETE FROM order_devices WHERE code = ?1').bind(own).run(); // giống đơn cũ trước khi có bảng chỗ máy
  assert.equal((await getSlots(db, await getOrder(db, own))).win.machine, PC_A);
  await childrenAction(db, catalog, { ...auth(own), action: 'release', order: own, platform: 'win' }, NOW);
  assert.equal((await getSlots(db, await getOrder(db, own))).win, null);
  assert.deepEqual((await ping(db, { machineId: PC_A, ids: [own] }, NOW, catalog)).revoked, [own]);
});

test('phụ huynh chỉ quản lý đơn và con của mình; sai thông tin bị từ chối', async () => {
  const { db, env, fcode } = await setup();
  const c1 = await buy(db, env, fcode, ['van-hoa-6']);
  const strange = await pay(db, env, await createOrder(db, catalog, { name: 'Người khác', phone: '0987654321', ids: ['van-hoa-8'], terms: T, machineId: PC_B, platform: 'win' }, NOW, rand));
  const r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'An' }, NOW, rand);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: strange, cid: r.children[0].cid }, NOW), (e) => e.status === 404);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'release', order: strange, platform: 'win' }, NOW), (e) => e.status === 404);
  await assert.rejects(childrenAction(db, catalog, { code: c1, phone: '0987654321', machineId: PARENT }, NOW), (e) => e.status === 404);
  const other = await childrenAction(db, catalog, { code: strange, phone: '0987654321', machineId: PC_B, action: 'list' }, NOW);
  assert.equal(other.children.length, 0);
  await assert.rejects(createOrder(db, catalog, { name: 'Phụ huynh', phone: '0912345678', ids: ['van-hoa-9'], terms: T, machineId: PARENT, family: fcode, child: 'KHONGCO' }, NOW, rand), (e) => e.status === 404);
});

test('xem con học: chọn từng con thì chỉ thấy số liệu và tên của con đó', async () => {
  const { db, env, fcode } = await setup();
  const r0 = await (async () => { const c = await buy(db, env, fcode, ['van-hoa-6']); return { c, r: await childrenAction(db, catalog, { ...auth(c), action: 'add', name: 'An' }, NOW, rand) }; })();
  const c1 = r0.c; const an = r0.r.children[0];
  const binh = (await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'Bình' }, NOW, rand)).children[1];
  await childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: c1, cid: an.cid }, NOW);
  const c2 = await buy(db, env, fcode, ['van-hoa-9'], binh.cid);
  await syncFamily(db, env, catalog, { fcode: an.ccode, machineId: PC_A, platform: 'win' }, NOW);
  await syncFamily(db, env, catalog, { fcode: binh.ccode, machineId: PC_B, platform: 'win' }, NOW);
  for (const [code, m, grade, total] of [[c1, PC_A, 6, 10], [c2, PC_B, 9, 30]]) {
    await progressSettings(db, { code, machineId: m, enabled: true }, NOW);
    await progressPush(db, { code, machineId: m, days: [{ day: '2026-12-26', subject: 'toan', grade, chapter: 'C1', correct: total / 2, total, lessons: 1, seconds: 60 }] }, NOW);
  }
  const all = await progressView(db, catalog, { ...auth(c1), from: '2026-12-20', to: '2026-12-27' }, NOW);
  assert.equal(all.rows.reduce((s, x) => s + x.total, 0), 40);
  assert.deepEqual(all.children.map((k) => k.name), ['An', 'Bình']);
  const onlyBinh = await progressView(db, catalog, { ...auth(c1), child: binh.cid, from: '2026-12-20', to: '2026-12-27' }, NOW);
  assert.equal(onlyBinh.child, binh.cid);
  assert.equal(onlyBinh.rows.reduce((s, x) => s + x.total, 0), 30);
  assert.deepEqual(onlyBinh.courses.map((x) => x.grade), [9]);
  const noOrders = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'Chi' }, NOW, rand);
  const chi = await progressView(db, catalog, { ...auth(c1), child: noOrders.children[2].cid }, NOW);
  assert.deepEqual(chi.rows, []); assert.equal(chi.enabled, false);
});

test('xóa hồ sơ con: đơn trở về chưa gán, tên trùng bị từ chối', async () => {
  const { db, env, fcode } = await setup();
  const c1 = await buy(db, env, fcode, ['van-hoa-6']);
  const r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'An' }, NOW, rand);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'an' }, NOW, rand), (e) => e.status === 409);
  await childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: c1, cid: r.children[0].cid }, NOW);
  await childrenAction(db, catalog, { ...auth(c1), action: 'rename', cid: r.children[0].cid, name: 'Bé An' }, NOW);
  const after = await childrenAction(db, catalog, { ...auth(c1), action: 'remove', cid: r.children[0].cid }, NOW);
  assert.equal(after.children.length, 0); assert.equal(after.orders[0].cid, null);
});

test('thêm đơn khác: gắn đơn mua bằng số điện thoại khác vào cùng danh sách, gán cho con, xem báo cáo; bỏ gắn thì đơn rời đi', async () => {
  const { db, env, fcode } = await setup();
  const c1 = await buy(db, env, fcode, ['van-hoa-6']);
  const mom = await pay(db, env, await createOrder(db, catalog, { name: 'Mẹ', phone: '0987654321', ids: ['van-hoa-9'], terms: T, machineId: PC_B, platform: 'win' }, NOW, rand));
  // Sai số điện thoại: từ chối, tính một lần thử sai.
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'link', linkCode: mom, linkPhone: '0911111111' }, NOW), (e) => e.status === 404);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'link', linkCode: c1, linkPhone: '0912345678' }, NOW), (e) => e.status === 409);
  let r = await childrenAction(db, catalog, { ...auth(c1), action: 'link', linkCode: 'NL-' + mom, linkPhone: '0987 654 321' }, NOW);
  assert.deepEqual(r.linked.map((x) => x.tail), ['…321']);
  assert.deepEqual(r.orders.map((o) => [o.code, o.other]), [[c1, null], [mom, '…321']]);
  r = await childrenAction(db, catalog, { ...auth(c1), action: 'add', name: 'Bình' }, NOW, rand);
  const binh = r.children[0];
  await childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: mom, cid: binh.cid }, NOW);
  // Máy của Bình đang giữ chỗ máy tính của đơn mẹ mua; điện thoại của Bình nhận chỗ điện thoại qua mã của Bình.
  const ph = await syncFamily(db, env, catalog, { fcode: binh.ccode, machineId: PHONE_B, platform: 'android' }, NOW);
  assert.deepEqual(ph.keys.map((k) => k.code), [mom]);
  await progressSettings(db, { code: mom, machineId: PC_B, enabled: true }, NOW);
  await progressPush(db, { code: mom, machineId: PC_B, days: [{ day: '2026-12-26', subject: 'toan', grade: 9, chapter: 'C1', correct: 5, total: 7, lessons: 1, seconds: 60 }] }, NOW);
  const v = await progressView(db, catalog, { ...auth(c1), child: binh.cid, from: '2026-12-20', to: '2026-12-27' }, NOW);
  assert.equal(v.rows.reduce((s, x) => s + x.total, 0), 7);
  r = await childrenAction(db, catalog, { ...auth(c1), action: 'unlink', other: '0987654321' }, NOW);
  assert.deepEqual(r.orders.map((o) => o.code), [c1]); assert.deepEqual(r.linked, []);
  await assert.rejects(childrenAction(db, catalog, { ...auth(c1), action: 'assign', order: mom, cid: binh.cid }, NOW), (e) => e.status === 404);
});
