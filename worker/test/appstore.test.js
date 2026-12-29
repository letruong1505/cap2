import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import catalog from '../../renderer/catalog.js';
import { fakeD1, testEnv } from './helpers.js';
import { appStorePurchase, appStoreNotify, productIdFor, itemFor, tokenFor } from '../src/appstore.js';
import { claimDevice, getOrder } from '../src/orders.js';
import Iap from '../../mobile/bridge/iap.js';
import nacl from '../../mobile/vendor/nacl-fast.min.js';

const PHONE = 'ABCD-1234-5678';
const PHONE2 = 'ABCD-1234-9999';
const PC = 'B6F5-AB86-A5A1';
const NOW = new Date('2026-12-29T03:00:00Z');
const rand = () => Uint8Array.from([0, 1, 2, 3, 4, 5]);
const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jws = (o) => b64u({ alg: 'ES256' }) + '.' + b64u(o) + '.sig';
const machineOf = (key) => JSON.parse(Buffer.from(key.slice(4).split('.')[0], 'base64url').toString()).machine;

// Giả lập App Store Server API: txs[id] = giao dịch; sandbox = các id chỉ có ở Sandbox.
function apple(txs, { sandbox = [], calls = [] } = {}) {
  return async (url, init) => {
    calls.push({ url, auth: init.headers.authorization });
    const id = decodeURIComponent(url.split('/').pop());
    const isSandbox = url.includes('sandbox');
    const t = txs[id];
    if (!t || sandbox.includes(id) !== isSandbox) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify({ signedTransactionInfo: jws(t) }), { status: 200 });
  };
}
async function setup() {
  const db = fakeD1();
  const env = { ...testEnv().env, DB: db, ASC_IAP_KEY_ID: 'KEY123', ASC_IAP_ISSUER_ID: 'issuer-1', ASC_IAP_KEY_P8: ec.privateKey.export({ type: 'pkcs8', format: 'pem' }) };
  return { db, env };
}
const tx = async (id, extra = {}) => ({ transactionId: id, originalTransactionId: id, bundleId: 'vn.namlinh.educenter', productId: productIdFor('van-hoa-9'), environment: 'Production', price: 399000000, currency: 'VND', appAccountToken: (await tokenFor(PHONE)).toLowerCase(), ...extra });

test('mã sản phẩm App Store: đổi gạch ngang thành gạch dưới và đổi ngược lại; token máy giống bên app', async () => {
  assert.equal(productIdFor('van-hoa-9'), 'vn.namlinh.educenter.van_hoa_9');
  assert.equal(itemFor('vn.namlinh.educenter.tu_duy_lap_trinh_python'), 'tu-duy-lap-trinh-python');
  assert.equal(itemFor('com.khac.van_hoa_9'), null);
  for (const id of Object.keys(catalog.byId)) assert.match(productIdFor(id), /^[A-Za-z0-9._]+$/);
  assert.equal(await tokenFor(PHONE), Iap.tokenFor(PHONE, nacl));
});

test('mua mới: tạo đơn đã thanh toán, khóa cho iPhone, gọi lại trả đúng đơn; JWT ký đúng khóa Apple', async () => {
  const { db, env } = await setup();
  const calls = [];
  const fetchFn = apple({ 1001: await tx('1001') }, { calls });
  const r = await appStorePurchase(db, env, catalog, { transactionId: '1001', machineId: PHONE, name: 'Lê Văn A', phone: '0912345678' }, NOW, fetchFn, rand);
  assert.equal(r.item, 'van-hoa-9');
  assert.equal(machineOf(r.key), PHONE);
  const o = await getOrder(db, r.code);
  assert.equal(o.status, 'paid'); assert.equal(o.amount, 399000); assert.match(o.note, /^APPSTORE Production 1001/);
  const again = await appStorePurchase(db, env, catalog, { transactionId: '1001', machineId: PHONE }, NOW, fetchFn, rand);
  assert.equal(again.code, r.code); assert.equal(again.restored, true);
  const [h, p, s] = calls[0].auth.slice(7).split('.');
  assert.equal(JSON.parse(Buffer.from(h, 'base64url')).kid, 'KEY123');
  assert.equal(JSON.parse(Buffer.from(p, 'base64url')).bid, 'vn.namlinh.educenter');
  assert.ok(crypto.verify('sha256', Buffer.from(h + '.' + p), { key: ec.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')));
  // Có số điện thoại: nhận thêm khóa cho máy tính bằng mã đơn + số điện thoại; điện thoại thứ hai (Android) bị từ chối.
  const pc = await claimDevice(db, env, catalog, { code: r.code, phone: '0912345678', machineId: PC, platform: 'win' }, NOW);
  assert.equal(machineOf(pc.key), PC);
  await assert.rejects(claimDevice(db, env, catalog, { code: r.code, phone: '0912345678', machineId: PHONE2, platform: 'android' }, NOW), (e) => e.status === 409);
});

test('từ chối: giao dịch mua từ máy khác, app khác, đã hoàn tiền, khóa không bán; Sandbox dùng được trừ khi tắt', async () => {
  const { db, env } = await setup();
  const txs = { 1: await tx('1', { appAccountToken: await tokenFor(PHONE2) }), 2: await tx('2', { bundleId: 'com.khac' }), 3: await tx('3', { revocationDate: 1 }),
    4: await tx('4', { productId: productIdFor('tu-duy-lap-trinh') }), 5: await tx('5', { environment: 'Sandbox' }) };
  const fetchFn = apple(txs, { sandbox: ['5'] });
  const go = (id) => appStorePurchase(db, env, catalog, { transactionId: id, machineId: PHONE }, NOW, fetchFn, rand);
  await assert.rejects(go('1'), (e) => e.status === 403);
  await assert.rejects(go('2'), (e) => e.status === 400);
  await assert.rejects(go('3'), (e) => e.status === 403);
  await assert.rejects(go('4'), (e) => e.status === 400);
  await assert.rejects(go('999'), (e) => e.status === 404);
  await assert.rejects(appStorePurchase(db, env, catalog, { transactionId: 'abc', machineId: PHONE }, NOW, fetchFn, rand), (e) => e.status === 400);
  assert.match((await getOrder(db, (await go('5')).code)).note, /Sandbox/);
  await assert.rejects(appStorePurchase(db, { ...env, IOS_SANDBOX: 'off' }, catalog, { transactionId: '5', machineId: PHONE2 }, NOW, fetchFn, rand), (e) => e.status === 404);
  await assert.rejects(appStorePurchase(db, { ...env, ASC_IAP_KEY_P8: '' }, catalog, { transactionId: '5', machineId: PHONE }, NOW, fetchFn, rand), (e) => e.status === 503);
});

test('khôi phục trên iPhone khác: chặn trong 30 ngày, sau đó chuyển được và máy cũ bị gỡ', async () => {
  const { db, env } = await setup();
  const fetchFn = apple({ 7: await tx('7') });
  const r = await appStorePurchase(db, env, catalog, { transactionId: '7', machineId: PHONE }, NOW, fetchFn, rand);
  await assert.rejects(appStorePurchase(db, env, catalog, { transactionId: '7', machineId: PHONE2 }, new Date(NOW.getTime() + 5 * 86400e3), fetchFn, rand), (e) => e.status === 409);
  const later = new Date(NOW.getTime() + 31 * 86400e3);
  const r2 = await appStorePurchase(db, env, catalog, { transactionId: '7', machineId: PHONE2 }, later, fetchFn, rand);
  assert.equal(r2.code, r.code); assert.equal(machineOf(r2.key), PHONE2);
  assert.ok(await db.prepare('SELECT 1 AS x FROM slot_releases WHERE code = ?1 AND machine = ?2').bind(r.code, PHONE).first());
});

test('thông báo hoàn tiền của Apple: hỏi lại Apple rồi thu hồi đơn; thông báo hỏng thì bỏ qua', async () => {
  const { db, env } = await setup();
  const txs = { 8: await tx('8') };
  const fetchFn = apple(txs);
  const r = await appStorePurchase(db, env, catalog, { transactionId: '8', machineId: PHONE }, NOW, fetchFn, rand);
  const note = { signedPayload: jws({ notificationType: 'REFUND', data: { signedTransactionInfo: jws({ transactionId: '8' }) } }) };
  assert.deepEqual(await appStoreNotify(db, env, note, NOW, fetchFn), { ok: true }); // Apple chưa ghi hoàn tiền: không thu hồi
  txs[8] = { ...txs[8], revocationDate: 123 };
  assert.equal((await appStoreNotify(db, env, note, NOW, fetchFn)).revoked, r.code);
  assert.ok(await db.prepare('SELECT 1 AS x FROM revocations WHERE code = ?1 AND restored_at IS NULL').bind(r.code).first());
  assert.equal((await appStoreNotify(db, env, { signedPayload: 'rác' }, NOW, fetchFn)).ignored, 'payload');
});
