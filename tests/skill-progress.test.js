// Khóa Kỹ năng: em tự chấm tình huống, bấm "Em đã học xong bài này", tổng hợp cho báo cáo phụ huynh.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../renderer/progress.js');
const I = require('../renderer/icons.js');

test('tự chấm và học xong bài: lưu điểm số tình huống nghĩ đúng', () => {
  const data = P.load(null);
  P.rateSkill(data, 'he-mien-dich-so', 'bai1', 0, 1, 3);
  P.rateSkill(data, 'he-mien-dich-so', 'bai1', 2, 0, 3);
  let x = data.skills['he-mien-dich-so'].bai1;
  assert.equal(x.done, false);
  assert.deepEqual(x.r, [1, -1, 0]);
  P.finishSkill(data, 'he-mien-dich-so', 'bai1', 3, '<b>Bài 1</b> · Hàng rào', 1000);
  x = data.skills['he-mien-dich-so'].bai1;
  assert.equal(x.done, true); assert.equal(x.c, 1); assert.equal(x.n, 3); assert.equal(x.at, 1000);
  assert.equal(x.title, 'Bài 1 · Hàng rào');
  // Sửa lựa chọn sau khi học xong: điểm cập nhật
  P.rateSkill(data, 'he-mien-dich-so', 'bai1', 1, 1, 3);
  assert.equal(data.skills['he-mien-dich-so'].bai1.c, 2);
  // Bài không có tình huống vẫn đánh dấu học xong được
  P.finishSkill(data, 'tu-duy-lap-trinh-scratch', 'c1b1', 0, 'Chương 1', 2000);
  assert.deepEqual([data.skills['tu-duy-lap-trinh-scratch'].c1b1.done, data.skills['tu-duy-lap-trinh-scratch'].c1b1.n], [true, 0]);
});

test('tổng hợp cho báo cáo: khóa học gần nhất trước, chỉ tính bài đã học xong', () => {
  const data = P.load(null);
  P.finishSkill(data, 'ranh-gioi-so', 'bai1', 4, 'Bài 1', 1000);
  P.rateSkill(data, 'ranh-gioi-so', 'bai1', 0, 1, 4);
  P.rateSkill(data, 'ranh-gioi-so', 'bai2', 0, 1, 5); // chưa bấm học xong
  P.finishSkill(data, 'gia-su-ai', 'bai1', 3, 'Bài 1', 5000);
  const s = P.skillSummary(data);
  assert.deepEqual(s.map((c) => c.course), ['gia-su-ai', 'ranh-gioi-so']);
  const rg = s[1];
  assert.equal(rg.done, 1); assert.equal(rg.correct, 1); assert.equal(rg.total, 4);
});

test('dữ liệu Kỹ năng được giữ khi đọc lại và được làm sạch', () => {
  const mem = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
  const data = P.load(mem);
  P.finishSkill(data, 'cong-dan-so', 'bai3', 4, 'Bài 3', 1000);
  P.save(mem, data);
  assert.equal(P.load(mem).skills['cong-dan-so'].bai3.done, true);
  const dirty = P.cleanSkills({ 'BAD ID': { a: {} }, ok: { 'x y': { done: true }, bai1: { done: true, c: 99, n: 3, r: [1, 'x', 0], at: 'z' } }, arr: [] });
  assert.deepEqual(Object.keys(dirty), ['ok']);
  assert.deepEqual(dirty.ok.bai1, { done: true, c: 3, n: 3, r: [1, -1, 0], at: 0, title: '' });
});

test('màu và biểu tượng riêng cho từng môn, kể cả tên môn có gạch nối', () => {
  const keys = ['toan7', 'anh6', 'ly10', 'hoa9', 'sinh8', 'gdktpl11', 'lichsu8', 'diali12'];
  const inks = keys.map((k) => I.subjectColor(k).ink);
  assert.equal(new Set(inks).size, keys.length, 'mỗi môn một màu');
  keys.forEach((k) => assert.ok(I.P[I.SUBJECT[I.subjectKey(k)][0]], 'có biểu tượng ' + k));
  assert.deepEqual(I.subjectColor('lich-su'), I.subjectColor('lichsu8'));
  assert.equal(I.subjectColor('abc'), null);
});
