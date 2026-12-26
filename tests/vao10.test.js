// Kiểm thử nội dung "Ôn thi vào lớp 10": cấu trúc đề cộng đủ thang điểm, mã kĩ năng không trùng, tiến độ tính đúng.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../renderer/vao10-content.js');

const num = (s) => Number(String(s).replace(',', '.'));

test('có đủ 3 môn Toán, Ngữ văn, Tiếng Anh', () => {
  assert.deepEqual(C.SUBJECTS.map((s) => s.id), ['toan', 'van', 'anh']);
});

test('điểm trong bảng cấu trúc đề mỗi môn cộng đúng 10', () => {
  for (const s of C.SUBJECTS) {
    const sum = s.structure.reduce((a, r) => a + num(r[1]), 0);
    assert.equal(Math.round(sum * 100) / 100, 10, s.id);
  }
});

test('đề Tiếng Anh có 40 câu theo bảng cấu trúc', () => {
  const anh = C.SUBJECTS.find((s) => s.id === 'anh');
  const total = anh.structure.reduce((a, r) => a + Number(r[2].match(/^(\d+) câu/)[1]), 0);
  assert.equal(total, 40);
});

test('mỗi dạng câu có đủ phần đề hỏi gì, cách ôn, lỗi hay gặp, kĩ năng', () => {
  for (const s of C.SUBJECTS) {
    assert.ok(s.examDay.length >= 3, s.id);
    for (const t of s.topics) {
      assert.ok(t.what && t.where, `${s.id}.${t.id}`);
      assert.ok(t.how.length >= 2 && t.traps.length >= 1 && t.skills.length >= 2, `${s.id}.${t.id}`);
    }
  }
});

test('mã kĩ năng không trùng giữa các môn', () => {
  const all = C.SUBJECTS.flatMap((s) => C.skillIds(s));
  assert.equal(new Set(all).size, all.length);
});

test('tiến độ: 0% khi chưa đánh dấu, 100% khi đánh dấu hết, bỏ qua mã lạ', () => {
  const s = C.SUBJECTS[0];
  assert.equal(C.progress(s, {}), 0);
  assert.equal(C.progress(s, null), 0);
  const all = Object.fromEntries(C.skillIds(s).map((id) => [id, 1]));
  assert.equal(C.progress(s, all), 100);
  assert.equal(C.progress(s, { 'khac.x.0': 1 }), 0);
});

test('lộ trình có 4 giai đoạn và lịch tuần', () => {
  assert.equal(C.PLAN.length, 4);
  assert.ok(C.WEEK.length >= 5);
});

test('trang nạp nội dung trước màn hình, màn hình trước app.js; không dùng innerHTML', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'renderer/index.html'), 'utf8');
  assert.match(html, /vao10-content\.js[\s\S]*vao10\.js[\s\S]*app\.js/);
  const ui = fs.readFileSync(path.join(root, 'renderer/vao10.js'), 'utf8');
  assert.doesNotMatch(ui, /innerHTML/);
  const app = fs.readFileSync(path.join(root, 'renderer/app.js'), 'utf8');
  assert.match(app, /window\.Vao10\.open\(/);
});
