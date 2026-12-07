'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const R = path.join(__dirname, '../renderer');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'cong-dan-so-content.js'), 'utf8'), { window: win });
const C = win.CONG_DAN_SO;
const KEYS = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'bai12', 'tongket', 'phuhuynh'];

test('Công dân số: đủ mở đầu, 12 bài, tổng kết và phần phụ huynh', () => {
  assert.deepEqual(Object.keys(C), KEYS);
  for (const k of KEYS) assert.ok(C[k].title && C[k].sub && C[k].html.length > 3000, k);
});

test('Công dân số: bài nào cũng có hình minh họa; bài học có ranh giới pháp lý, tình huống và ranh giới của bạn', () => {
  for (const k of KEYS) {
    const h = C[k].html;
    assert.ok(h.includes('<figure class="aiw-fig hmds-fig"><svg'), k + ': thiếu hình');
    assert.equal((h.match(/<svg/g) || []).length, (h.match(/role="img" aria-label="/g) || []).length, k + ': hình thiếu mô tả');
  }
  for (let i = 1; i <= 12; i++) {
    const h = C['bai' + i].html;
    for (const s of ['Việc làm của công dân số', '<details>']) assert.ok(h.includes(s), 'bai' + i + ': thiếu ' + s);
    if (i !== 12) assert.ok(h.includes('Pháp luật liên quan'), 'bai' + i + ': thiếu phần pháp luật');
  }
  for (const s of ['116/2025/QH15', '134/2025/QH15', '122/2025/QH15', '874/QĐ-BTTTT']) assert.ok(JSON.stringify(C).includes(s), s);
});

test('Công dân số: không có script', () => {
  assert.ok(!/<script|on[a-z]+=|javascript:/i.test(JSON.stringify(C)));
});

test('Công dân số: màn hình khóa, nút mở và gói nội dung', () => {
  const idx = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  for (const s of ['cong-dan-so-content.js', 'cong-dan-so.js', 'id="cds-body"', 'id="open-cds"']) assert.ok(idx.includes(s), s);
  const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8');
  assert.ok(app.includes("'cds'") && app.includes('showCongDanSo'));
  const mod = fs.readFileSync(path.join(R, 'cong-dan-so.js'), 'utf8');
  for (const k of KEYS) assert.ok(mod.includes("'" + k + "'"), 'mục lục thiếu ' + k);
  assert.ok(fs.readFileSync(path.join(R, 'course-loader.js'), 'utf8').includes("'cong-dan-so'"));
  assert.ok(fs.readFileSync(path.join(__dirname, '../worker/src/pack.js'), 'utf8').includes("'cong-dan-so'"));
  assert.equal(require('../renderer/catalog.js').byId['cong-dan-so'].price, 1990000);
  assert.ok(fs.readFileSync(path.join(__dirname, '../parent/courses.js'), 'utf8').includes('Bài 9: AI và xã hội'));
});
