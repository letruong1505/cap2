'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const R = path.join(__dirname, '../renderer');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'lam-chu-the-gioi-so-content.js'), 'utf8'), { window: win });
const C = win.LAM_CHU_THE_GIOI_SO;
const KEYS = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'tongket', 'phuhuynh'];

test('Làm chủ thế giới số: đủ mở đầu, 11 bài, tổng kết và phần bố mẹ', () => {
  assert.deepEqual(Object.keys(C), KEYS);
  for (const k of KEYS) assert.ok(C[k].title && C[k].sub && C[k].html.length > 3000, k);
});

test('Làm chủ thế giới số: bài nào của học sinh cũng có hình minh họa, tình huống và luật của em', () => {
  for (const k of KEYS.filter((k) => k !== 'phuhuynh')) {
    const h = C[k].html;
    assert.ok(h.includes('<figure class="aiw-fig hmds-fig"><svg'), k + ': thiếu hình');
    assert.equal((h.match(/<svg/g) || []).length, (h.match(/role="img" aria-label="/g) || []).length, k + ': hình thiếu mô tả');
    if (k !== 'tongquan') assert.ok(h.includes('<details>'), k);
  }
  for (let i = 1; i <= 11; i++) assert.ok(C['bai' + i].html.includes('Luật của em') && C['bai' + i].html.includes('Nói chuyện với bố mẹ'), 'bai' + i);
  assert.ok(C.bai6.html.includes('111') && C.phuhuynh.html.includes('111'));
});

test('Làm chủ thế giới số: không có script, không giọng giáo án lớp học', () => {
  assert.ok(!/<script|on[a-z]+=|javascript:/i.test(JSON.stringify(C)));
  const t = Object.values(C).map((v) => v.html.replace(/<[^>]+>/g, ' ')).join(' ');
  for (const bad of ['Giáo viên', 'giáo viên', 'Chia nhóm', 'phiếu']) assert.ok(!t.includes(bad), bad);
});

test('Làm chủ thế giới số: màn hình khóa, nút mở và gói nội dung', () => {
  const idx = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  for (const s of ['lam-chu-the-gioi-so-content.js', 'lam-chu-the-gioi-so.js', 'id="lctgs-body"', 'id="open-lctgs"']) assert.ok(idx.includes(s), s);
  const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8');
  assert.ok(app.includes("'lctgs'") && app.includes('showLamChuTheGioiSo'));
  const mod = fs.readFileSync(path.join(R, 'lam-chu-the-gioi-so.js'), 'utf8');
  for (const k of KEYS) assert.ok(mod.includes("'" + k + "'"), 'mục lục thiếu ' + k);
  assert.ok(fs.readFileSync(path.join(R, 'course-loader.js'), 'utf8').includes("'lam-chu-the-gioi-so'"));
  assert.ok(fs.readFileSync(path.join(__dirname, '../worker/src/pack.js'), 'utf8').includes("'lam-chu-the-gioi-so'"));
  assert.equal(require('../renderer/catalog.js').byId['lam-chu-the-gioi-so'].price, 1490000);
});
