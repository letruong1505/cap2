'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const R = path.join(__dirname, '../renderer');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'ranh-gioi-so-content.js'), 'utf8'), { window: win });
const C = win.RANH_GIOI_SO;
const KEYS = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'bai12', 'tongket', 'phuhuynh'];

test('Ranh giới số: đủ mở đầu, 12 bài, tổng kết và phần phụ huynh', () => {
  assert.deepEqual(Object.keys(C), KEYS);
  for (const k of KEYS) assert.ok(C[k].title && C[k].sub && C[k].html.length > 3000, k);
});

test('Ranh giới số: bài nào cũng có hình minh họa; bài học có ranh giới pháp lý, tình huống và ranh giới của bạn', () => {
  for (const k of KEYS) {
    const h = C[k].html;
    assert.ok(h.includes('<figure class="aiw-fig hmds-fig"><svg'), k + ': thiếu hình');
    assert.equal((h.match(/<svg/g) || []).length, (h.match(/role="img" aria-label="/g) || []).length, k + ': hình thiếu mô tả');
  }
  for (let i = 1; i <= 12; i++) {
    const h = C['bai' + i].html;
    for (const s of ['Ranh giới của bạn', '<details>']) assert.ok(h.includes(s), 'bai' + i + ': thiếu ' + s);
    if (i !== 6) assert.ok(h.includes('Ranh giới pháp lý'), 'bai' + i + ': thiếu phần pháp lý');
  }
  assert.ok((C.bai9.html.match(/<svg/g) || []).length >= 5, 'Bài 9 cần đủ hình phễu chi phí, gốc lãi, kỳ hạn, tất toán, nhóm nợ');
  for (const s of ['81.504.000đ', '53.750.000đ', '901.151đ', 'CIC']) assert.ok(C.bai9.html.includes(s), s);
});

test('Ranh giới số: không có script, không lộ thông tin hợp đồng thật', () => {
  const all = JSON.stringify(C);
  assert.ok(!/<script|on[a-z]+=|javascript:/i.test(all));
  for (const bad of ['SHB', 'S+Cash', 'LE VAN TRUONG', '14240923']) assert.ok(!all.includes(bad), bad);
});

test('Ranh giới số: màn hình khóa, nút mở và gói nội dung', () => {
  const idx = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  for (const s of ['ranh-gioi-so-content.js', 'ranh-gioi-so.js', 'id="rgs-body"', 'id="open-rgs"']) assert.ok(idx.includes(s), s);
  const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8');
  assert.ok(app.includes("'rgs'") && app.includes('showRanhGioiSo'));
  const mod = fs.readFileSync(path.join(R, 'ranh-gioi-so.js'), 'utf8');
  for (const k of KEYS) assert.ok(mod.includes("'" + k + "'"), 'mục lục thiếu ' + k);
  assert.ok(fs.readFileSync(path.join(R, 'course-loader.js'), 'utf8').includes("'ranh-gioi-so'"));
  assert.ok(fs.readFileSync(path.join(__dirname, '../worker/src/pack.js'), 'utf8').includes("'ranh-gioi-so'"));
  assert.equal(require('../renderer/catalog.js').byId['ranh-gioi-so'].price, 1490000);
  assert.ok(fs.readFileSync(path.join(__dirname, '../parent/courses.js'), 'utf8').includes('Bài 9: Tín dụng, tín chấp'));
});
