'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const R = path.join(__dirname, '../renderer');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'he-mien-dich-so-content.js'), 'utf8'), { window: win });
const C = win.HE_MIEN_DICH_SO;
const KEYS = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'thuthach', 'phuhuynh'];

test('Hệ miễn dịch số: đủ mở đầu, 7 bài, thử thách và phần bố mẹ; có tiêu đề và nội dung', () => {
  assert.deepEqual(Object.keys(C), KEYS);
  for (const k of KEYS) assert.ok(C[k].title && C[k].sub && C[k].html.length > 3000, k);
});

test('Hệ miễn dịch số: mỗi bài học của trẻ có hình minh họa, câu thần chú và nhiệm vụ cùng bố mẹ', () => {
  for (const k of ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'thuthach']) {
    const h = C[k].html;
    assert.ok(h.includes('<figure class="aiw-fig hmds-fig"><svg'), k + ': thiếu hình');
    assert.equal((h.match(/<svg/g) || []).length, (h.match(/role="img" aria-label="/g) || []).length, k + ': hình thiếu mô tả');
  }
  for (const k of ['bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7']) {
    const h = C[k].html;
    assert.ok(h.includes('hmds-chant') && h.includes('Nhiệm vụ cùng bố mẹ') && h.includes('<details>'), k);
  }
  assert.ok(C.bai7.html.includes('111') && C.phuhuynh.html.includes('111'));
});

test('Hệ miễn dịch số: không có script, không còn giọng giáo án lớp học', () => {
  const all = JSON.stringify(C);
  assert.ok(!/<script|on[a-z]+=|javascript:/i.test(all));
  const t = Object.values(C).map((v) => v.html.replace(/<[^>]+>/g, ' ')).join(' ');
  for (const bad of ['Giáo viên', 'giáo viên', 'Chia nhóm', 'phiếu']) assert.ok(!t.includes(bad), bad);
});

test('Hệ miễn dịch số: màn hình khóa, nút mở ở màn chính và gói nội dung', () => {
  const idx = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  for (const s of ['he-mien-dich-so-content.js', 'he-mien-dich-so.js', 'id="hmds-body"', 'id="open-hmds"']) assert.ok(idx.includes(s), s);
  const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8');
  assert.ok(app.includes("'hmds'") && app.includes('showHeMienDichSo'));
  const mod = fs.readFileSync(path.join(R, 'he-mien-dich-so.js'), 'utf8');
  for (const k of KEYS) assert.ok(mod.includes("'" + k + "'"), 'mục lục thiếu ' + k);
  assert.ok(fs.readFileSync(path.join(R, 'course-loader.js'), 'utf8').includes("'he-mien-dich-so'"));
  assert.ok(fs.readFileSync(path.join(__dirname, '../worker/src/pack.js'), 'utf8').includes("'he-mien-dich-so'"));
  const cat = require('../renderer/catalog.js');
  assert.equal(cat.byId['he-mien-dich-so'].price, 990000);
});
