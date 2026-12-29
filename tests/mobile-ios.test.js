// Bản iPhone/iPad (App Store): www dựng với --os ios phải đánh dấu iOS để tắt tự cập nhật và ẩn phần mua trong app (Apple quy định 3.1.1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { build } = require('../tools/build-mobile-www.js');

const ROOT = path.join(__dirname, '..');
const make = (extra) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nl-ios-'));
  build({ out, pubkey: path.join(ROOT, 'main', 'license', 'public-key.pem'), version: '1.0.3', commit: 'abc', api: 'https://api.test', versionCode: 3, otaPublicKey: 'AAAA', ...extra });
  return out;
};
const nativeOf = (dir) => { const w = {}; new Function('window', fs.readFileSync(path.join(dir, 'mobile', 'native.js'), 'utf8'))(w); return w.NL_NATIVE; };

test('www cho iOS: native.js ghi os ios; bản Android giữ nguyên như cũ (không có os)', () => {
  assert.strictEqual(nativeOf(make({ os: 'ios' })).os, 'ios');
  assert.strictEqual(nativeOf(make({})).os, undefined);
  assert.throws(() => make({ os: 'web' }), /--os/);
});

test('boot.js: iOS tắt cập nhật trong app, gắn lớp app-store, vẫn dùng chỗ điện thoại của đơn', () => {
  const src = fs.readFileSync(path.join(ROOT, 'mobile', 'bridge', 'boot.js'), 'utf8');
  assert.match(src, /NL_NATIVE\.os === 'ios'/);
  assert.match(src, /if \(!IOS && window\.NL_NATIVE && window\.NLOtaStore/);
  assert.match(src, /classList\.add\('app-store'\)/);
  assert.match(src, /platform: 'android', os: IOS \? 'ios' : 'android', appStore: IOS/);
});

test('giao diện: bản app-store ẩn giá niêm yết, bán hàng; chỉ mở màn hình Mua khi có mua qua Apple', () => {
  const css = fs.readFileSync(path.join(ROOT, 'renderer', 'styles.css'), 'utf8');
  for (const sel of ['.app-store:not(.iap) .buy-open', '.app-store .grade-price', '.app-store #open-seller', '.app-store .site-link']) assert.ok(css.includes(sel), sel);
  const app = fs.readFileSync(path.join(ROOT, 'renderer', 'app.js'), 'utf8');
  assert.match(app, /function showPurchase\(preselect\) \{\n  if \(isAppStore\(\) && !iapReady\(\)\)/);
  assert.match(app, /VungSeller && !isAppStore\(\)/);
});

// Mua qua Apple: chỉ báo Apple "finish" sau khi máy chủ đã cấp khóa và app đã kích hoạt.
const Iap = require('../mobile/bridge/iap.js');
const nacl = require('../mobile/vendor/nacl-fast.min.js');
function fakeStore(over = {}) {
  const log = { finished: [], purchased: [], listeners: {} };
  const plugin = {
    products: async ({ ids }) => ({ products: ids.filter((i) => !i.endsWith('van_hoa_12')).map((id) => ({ id, title: id, price: '399.000 ₫' })) }),
    purchase: async ({ productId, token }) => { log.purchased.push({ productId, token }); return over.purchase || { status: 'purchased', transactionId: '55', originalTransactionId: '55', productId }; },
    sync: async () => {}, owned: async () => ({ transactions: [{ transactionId: '1', productId: 'vn.namlinh.educenter.van_hoa_6' }, { transactionId: '2', productId: 'vn.namlinh.educenter.gia_su_ai', revoked: true }] }),
    unfinished: async () => ({ transactions: [{ transactionId: '9', productId: 'vn.namlinh.educenter.van_hoa_7' }] }),
    finish: async ({ transactionId }) => { log.finished.push(transactionId); return { finished: true }; },
    addListener: (ev, cb) => { log.listeners[ev] = cb; },
  };
  return { plugin, log };
}
const makeIap = (plugin, client, activated) => Iap.create({ plugin, client, machineId: 'ABCD-1234-5678', nacl, activate: (k) => { activated.push(k); return { status: 'ok' }; } });

test('iap: mua → gửi mã giao dịch lên máy chủ → kích hoạt khóa → finish; giá theo App Store', async () => {
  const { plugin, log } = fakeStore(); const sent = []; const activated = [];
  const client = { appStorePurchase: async (x) => { sent.push(x); return { ok: true, data: { key: 'NL1-x', code: 'ABCDEF' } }; } };
  const iap = makeIap(plugin, client, activated);
  const list = await iap.products(['van-hoa-6', 'van-hoa-12']);
  assert.deepStrictEqual(list.map((p) => p.id), ['van-hoa-6']);
  const r = await iap.buy('van-hoa-9', { name: 'A', phone: '0912345678' });
  assert.strictEqual(r.ok, true); assert.strictEqual(r.code, 'ABCDEF'); assert.strictEqual(r.item, 'van-hoa-9');
  assert.strictEqual(log.purchased[0].productId, 'vn.namlinh.educenter.van_hoa_9');
  assert.match(log.purchased[0].token, /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/);
  assert.deepStrictEqual(sent[0], { transactionId: '55', name: 'A', phone: '0912345678' });
  assert.deepStrictEqual(activated, ['NL1-x']); assert.deepStrictEqual(log.finished, ['55']);
});

test('iap: mất mạng thì không finish (lần sau gửi lại); hủy hoặc chờ duyệt thì không gửi gì', async () => {
  const off = fakeStore(); const activated = [];
  const r = await makeIap(off.plugin, { appStorePurchase: async () => ({ ok: false, offline: true }) }, activated).buy('van-hoa-9');
  assert.strictEqual(r.ok, false); assert.strictEqual(r.offline, true); assert.deepStrictEqual(off.log.finished, []);
  for (const status of ['cancelled', 'pending']) {
    const s = fakeStore({ purchase: { status } }); let called = 0;
    const x = await makeIap(s.plugin, { appStorePurchase: async () => { called++; return { ok: true, data: { key: 'k' } }; } }, []).buy('van-hoa-9');
    assert.strictEqual(x.ok, false); assert.strictEqual(called, 0);
  }
});

test('iap: khôi phục bỏ giao dịch đã hoàn tiền; mở app gửi lại giao dịch chưa xong', async () => {
  const { plugin, log } = fakeStore(); const sent = [];
  const iap = makeIap(plugin, { appStorePurchase: async (x) => { sent.push(x.transactionId); return { ok: true, data: { key: 'k' + x.transactionId, code: 'C' } }; } }, []);
  const r = await iap.restore({});
  assert.deepStrictEqual([r.total, r.restored], [1, 1]);
  assert.strictEqual(await iap.resume(), 1);
  assert.deepStrictEqual(sent, ['1', '9']); assert.deepStrictEqual(log.finished, ['1', '9']);
  assert.strictEqual(typeof log.listeners.transaction, 'function');
});
