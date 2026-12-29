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

test('giao diện: bản app-store ẩn nút mua, giá, bán hàng và không mở màn hình Mua khóa học', () => {
  const css = fs.readFileSync(path.join(ROOT, 'renderer', 'styles.css'), 'utf8');
  for (const sel of ['.app-store .buy-open', '.app-store .grade-price', '.app-store #open-seller', '.app-store .site-link']) assert.ok(css.includes(sel), sel);
  const app = fs.readFileSync(path.join(ROOT, 'renderer', 'app.js'), 'utf8');
  assert.match(app, /function showPurchase\(preselect\) \{\n  if \(isAppStore\(\)\)/);
  assert.match(app, /VungSeller && !isAppStore\(\)/);
});
