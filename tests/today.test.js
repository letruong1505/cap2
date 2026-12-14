const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../renderer/today.js');

const man = (locked = []) => ({ books: [{ title: 'Tập 1', chapters: [{ title: 'C1', lessons: [
  { title: 'Bài 1. A', file: 'a.json' },
  { title: 'Bài 2. B', file: 'b.json', locked: locked.includes('b') },
  { title: 'Ôn tập', file: 'r.json', mode: 'review' },
  { title: 'Bài 3. C', file: 'c.json', locked: locked.includes('c') },
  { title: 'Bài 4. D (đang soạn)' },
] }] }] });
const at = (lessonId, correct, total, t, extra) => Object.assign({ lessonId, subject: 'toan', grade: 8, correct, total, t }, extra);
const pass = () => 80;

test('tên con: làm sạch, lưu, xóa', () => {
  const m = new Map(); const st = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  assert.equal(T.cleanName('  Trúc   Linh <b> '), 'Trúc Linh b');
  assert.equal(T.cleanName('x'.repeat(40)).length, 24);
  assert.equal(T.saveName(st, ' An '), 'An');
  assert.equal(T.loadName(st), 'An');
  T.saveName(st, '   ');
  assert.equal(m.has(T.NAME_KEY), false);
  assert.equal(T.loadName(null), '');
});

test('bài học tiếp: làm lại nếu chưa đạt, bài kế nếu đã đạt, bỏ bài ôn tập và lượt làm lại câu sai', () => {
  const ms = { toan8: man() };
  assert.equal(T.continueTarget([], ms, pass), null);
  let r = T.continueTarget([at('toan8/a.json', 6, 10, 1)], ms, pass);
  assert.deepEqual([r.kind, r.relPath, r.title, r.grade], ['redo', 'toan8/a.json', 'Bài 1. A', 8]);
  r = T.continueTarget([at('toan8/a.json', 6, 10, 1), at('toan8/a.json', 4, 4, 2, { part: true })], ms, pass);
  assert.equal(r.kind, 'redo');                                  // lượt chỉ làm lại câu sai không tính
  r = T.continueTarget([at('toan8/a.json', 9, 10, 1)], ms, pass);
  assert.deepEqual([r.kind, r.relPath], ['next', 'toan8/b.json']);
  r = T.continueTarget([at('toan8/a.json', 9, 10, 1), at('toan8/b.json', 10, 10, 2)], ms, pass);
  assert.equal(r.relPath, 'toan8/c.json');                       // bỏ qua bài ôn tập (không phải luyện tập)
  assert.equal(T.continueTarget([at('toan8/c.json', 10, 10, 3)], ms, pass), null); // hết bài có nội dung
  assert.equal(T.continueTarget([at('toan8/a.json', 9, 10, 1)], { toan8: man(['b']) }, pass), null); // bài kế cần bản quyền
  assert.equal(T.continueTarget([at('toan8/a.json', 6, 10, 1)], ms, () => 60).kind, 'next'); // ngưỡng riêng của môn
  assert.equal(T.continueTarget([at('ly8/x.json', 9, 10, 1)], ms, pass), null);   // không có mục lục
});

test('lời chào theo tên và dòng tiến độ hôm nay', () => {
  assert.equal(T.hello(''), 'Chào bạn, Vất vả hôm nay cho Ngày mai tươi sáng!');
  assert.equal(T.hello('An'), 'Chào An, Vất vả hôm nay cho Ngày mai tươi sáng!');
  assert.equal(T.todayLine({ done: 0, goal: 50 }), 'Mục tiêu hôm nay là 50 câu. Bắt đầu thôi!');
  assert.equal(T.todayLine({ done: 20, goal: 50 }), 'Hôm nay đã làm 20/50 câu, còn 30 câu nữa là đạt mục tiêu.');
  assert.match(T.todayLine({ done: 60, goal: 50 }), /đạt mục tiêu rồi/);
  assert.equal(T.todayLine(null), 'Chọn bài để bắt đầu nhé.');
});
