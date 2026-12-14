const test = require('node:test');
const assert = require('node:assert/strict');
const LR = require('../renderer/lesson-result.js');

test('số sao theo tỉ lệ đúng và ngưỡng đạt', () => {
  assert.equal(LR.stars(10, 10, 80), 3);
  assert.equal(LR.stars(9, 10, 80), 3);
  assert.equal(LR.stars(8, 10, 80), 2);
  assert.equal(LR.stars(7, 10, 80), 1);
  assert.equal(LR.stars(5, 10, 80), 1);
  assert.equal(LR.stars(4, 10, 80), 0);
  assert.equal(LR.stars(0, 0, 80), 0);
  // ngưỡng 95%: 3 sao cần từ 95%, 90% chưa đạt nên chỉ 1 sao
  assert.equal(LR.stars(19, 20, 95), 3);
  assert.equal(LR.stars(18, 20, 95), 1);
  // ngưỡng 60%: 6/10 là đạt (2 sao)
  assert.equal(LR.stars(6, 10, 60), 2);
  // không có ngưỡng thì dùng 80%
  assert.equal(LR.stars(8, 10), 2);
});

test('lời nhắn theo kết quả', () => {
  assert.match(LR.message(10, 10, 80).title, /Xuất sắc/);
  assert.match(LR.message(9, 10, 80).text, /1 câu sai/);
  assert.match(LR.message(8, 10, 80).text, /2 câu sai/);
  assert.match(LR.message(6, 10, 80).text, /80%/);
  assert.match(LR.message(2, 10, 80).text, /lý thuyết/);
});

test('bài tiếp theo trong mục lục, bỏ qua bài chưa có nội dung', () => {
  const m = { books: [
    { title: 'Tập 1', chapters: [
      { title: 'C1', lessons: [{ title: 'Bài 1. A', file: 'tap1/a.json' }, { title: 'Bài 2. B' }, { title: 'Bài 3. C', file: 'tap1/c.json', locked: true }] },
      { title: 'C2', lessons: [] },
    ] },
    { title: 'Tập 2', chapters: [{ title: 'C3', lessons: [{ title: 'Ôn tập', file: 'tap2/on.json', mode: 'review' }] }] },
  ] };
  const n1 = LR.nextLesson(m, 'toan8', 'toan8/tap1/a.json');
  assert.deepEqual(n1, { file: 'tap1/c.json', title: 'Bài 3. C', mode: 'practice', locked: true, relPath: 'toan8/tap1/c.json' });
  const n2 = LR.nextLesson(m, 'toan8', 'toan8/tap1/c.json');
  assert.equal(n2.relPath, 'toan8/tap2/on.json');
  assert.equal(n2.mode, 'review');
  assert.equal(LR.nextLesson(m, 'toan8', 'toan8/tap2/on.json'), null);
  assert.equal(LR.nextLesson(m, 'toan8', 'toan8/khong-co.json'), null);
  assert.equal(LR.nextLesson(null, 'toan8', 'x'), null);
});

test('nút Kiểm tra từng câu: đúng, thử lại một lần, rồi hiện đáp án', () => {
  assert.equal(LR.checkStep(0, true), 'right');
  assert.equal(LR.checkStep(0, false), 'retry');
  assert.equal(LR.checkStep(1, true), 'right');
  assert.equal(LR.checkStep(1, false), 'reveal');
  assert.equal(LR.checkStep(undefined, false), 'retry');
});
