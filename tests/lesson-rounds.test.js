// Bài dài chia thành các lượt khoảng 10 câu; nút "Gợi ý" dẫn về thẻ lý thuyết hoặc ví dụ gần nhất.
const test = require('node:test');
const assert = require('node:assert/strict');
const LR = require('../renderer/lesson-result.js');
const P = require('../renderer/progress.js');

const LEVELS = ['Biết', 'Hiểu', 'Vận dụng', 'Nâng cao'];
const items = (n) => Array.from({ length: n }, (_, i) => ({ id: 'q' + i, level: LEVELS[Math.min(3, Math.floor((4 * i) / n))] }));

test('bài ngắn (dưới 16 câu) giữ một lượt gồm mọi câu', () => {
  assert.deepEqual(LR.splitRounds(items(15), LEVELS), [Array.from({ length: 15 }, (_, i) => i)]);
  assert.deepEqual(LR.splitRounds([], LEVELS), [[]]);
});

test('bài dài chia thành các lượt khoảng 10 câu, lượt nào cũng có đủ mức, mở lại ra đúng các lượt cũ', () => {
  for (const n of [16, 20, 21, 30, 95]) {
    const list = items(n);
    const r = LR.splitRounds(list, LEVELS);
    assert.equal(r.length, Math.ceil(n / 10), 'số lượt ' + n);
    const sizes = r.map((x) => x.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, 'các lượt gần bằng nhau ' + sizes);
    assert.ok(Math.max(...sizes) <= 10, 'không quá 10 câu');
    assert.deepEqual(r.flat().sort((a, b) => a - b), list.map((_, i) => i), 'đủ mọi câu, không trùng');
    r.forEach((x) => assert.ok(x.some((i) => list[i].level === 'Biết'), 'lượt nào cũng có câu dễ'));
    assert.deepEqual(LR.splitRounds(list, LEVELS), r);
  }
});

test('lượt nên làm khi mở bài', () => {
  assert.equal(LR.pickRound([null, null]), 0);
  assert.equal(LR.pickRound([{ passed: true }, null, null]), 1);
  assert.equal(LR.pickRound([{ passed: true }, { passed: false }, { passed: true }]), 1);
  assert.equal(LR.pickRound([{ passed: true }, { passed: true }]), 0);
});

test('bài chia lượt: đủ các lượt mới tính là làm cả bài; điểm cả bài là tổng lần gần nhất của từng lượt', () => {
  const data = P.load(null);
  const meta = (round, correct, total) => ({ subject: 'toan', grade: 7, lessonId: 'toan7/a.json', lesson: 'Bài A', round, rounds: 3, correct, total });
  P.recordAttempt(data, meta(0, 9, 10), [], [], 1000);
  assert.deepEqual(P.lessonStatus(data), {}, 'mới làm 1 lượt thì chưa có điểm cả bài');
  assert.deepEqual(P.roundProgress(data)['toan7/a.json'], { rounds: 3, done: 1 });
  P.recordAttempt(data, meta(1, 5, 10), [], [], 2000);
  P.recordAttempt(data, meta(2, 10, 10), [], [], 3000);
  let st = P.lessonStatus(data)['toan7/a.json'];
  assert.equal(st.bestCorrect, 24); assert.equal(st.bestTotal, 30); assert.equal(st.done, true);
  assert.equal(P.redoList(data, 0).length, 0);
  // Làm lại lượt 2 tốt hơn: điểm cả bài tăng
  P.recordAttempt(data, meta(1, 10, 10), [], [], 4000);
  st = P.lessonStatus(data)['toan7/a.json'];
  assert.equal(st.bestCorrect, 29);
  const rs = P.roundStatus(data, 'toan7/a.json', 3);
  assert.deepEqual(rs.map((x) => x.correct), [9, 10, 10]);
  assert.ok(rs.every((x) => x.passed));
  // Lượt chỉ làm lại câu sai không đổi kết quả lượt
  P.recordAttempt(data, Object.assign(meta(0, 1, 1), { part: true }), [], [], 5000);
  assert.deepEqual(P.roundStatus(data, 'toan7/a.json', 3).map((x) => x.correct), [9, 10, 10]);
});

test('bài chia lượt: lần làm đầu (tính huy hiệu) theo từng lượt', () => {
  const data = P.load(null);
  const meta = (round) => ({ subject: 'toan', grade: 7, lessonId: 'toan7/b.json', lesson: 'Bài B', round, rounds: 2, correct: 8, total: 10 });
  P.recordAttempt(data, meta(0), [], [], 1000);
  P.recordAttempt(data, meta(1), [], [], 2000);
  P.recordAttempt(data, meta(0), [], [], 3000);
  assert.deepEqual(data.attempts.map((a) => a.first), [true, true, false]);
  assert.deepEqual(data.attempts.map((a) => a.round), [0, 1, 0]);
});

test('Gợi ý: dẫn về thẻ lý thuyết gần với câu, câu tính toán có thể dẫn về ví dụ; không có gì gần thì không gợi ý', () => {
  const lesson = {
    theory: [
      { type: 'summary', content: 'Tóm tắt' },
      { type: 'card', n: 1, title: 'Chuyển động ném ngang', points: ['Theo phương ngang Ox là chuyển động thẳng đều với vận tốc v₀; theo phương thẳng đứng là rơi tự do.'] },
      { type: 'card', n: 2, title: 'Chuyển động ném xiên', points: ['Vật ném xiên lên với góc α so với phương ngang, quỹ đạo là parabol, độ cao cực đại H.'],
        try: { q: 'Theo phương ngang, vật ném ngang chuyển động thẳng đều?' } },
    ],
    examples: [{ problem: 'Một viên bi lăn khỏi mép bàn cao 1,25 m với tốc độ 2 m/s. Tính tầm xa của viên bi khi chạm sàn.', steps: ['t = √(2h/g) = 0,5 s', 'L = v₀·t = 1 m'] }],
  };
  assert.deepEqual(LR.hintTarget({ stem: 'Theo phương ngang, vật ném ngang chuyển động:', explain: 'Thẳng đều với vận tốc v₀.', concept: true }, lesson), { kind: 'theory', index: 1 });
  assert.deepEqual(LR.hintTarget({ stem: 'Ném xiên với góc α, độ cao cực đại H bằng bao nhiêu?', explain: '' }, lesson), { kind: 'theory', index: 2 });
  assert.deepEqual(LR.hintTarget({ stem: 'Viên bi lăn khỏi mép bàn cao 0,8 m với tốc độ 3 m/s. Tầm xa của viên bi là', explain: 'L = v₀·t' }, lesson), { kind: 'example', index: 0 });
  assert.equal(LR.hintTarget({ stem: 'Thủ đô của Pháp là gì?', explain: 'Paris' }, lesson), null);
  assert.equal(LR.hintTarget({ stem: 'Theo phương ngang', explain: '' }, { theory: [], examples: [] }), null);
});
