// Kiểm thử đề thi thử Ôn thi THPT: dựng đề tự động từ ngân hàng câu hỏi, chấm theo cấu trúc từng môn, đề Ngữ văn.
const test = require('node:test');
const assert = require('node:assert/strict');
const DE = require('../renderer/thpt-de.js');
const D = require('../renderer/thpt-exam-data.js');
const { scoreExam } = require('../renderer/exam.js');

// Ngân hàng giả: 6 chương, mỗi chương 12 câu nhiều lựa chọn và 4 câu điền số.
function lessons() {
  const out = [];
  for (let c = 1; c <= 6; c += 1) {
    const items = [];
    for (let i = 1; i <= 12; i += 1) items.push({ id: `m${i}`, type: 'mcq', level: 'Hiểu', stem: `C${c} câu ${i}?`, choices: ['1', '2', '3', '4'], answer: i % 4, explain: 'Vì vậy.', wrong_explain: { 0: 'Sai 0', 1: 'Sai 1', 2: 'Sai 2', 3: 'Sai 3' } });
    for (let i = 1; i <= 4; i += 1) items.push({ id: `f${i}`, type: 'fill', level: 'Vận dụng', stem: `Tính ${i}`, answer: String(i * 1.5), explain: '' });
    items.push({ id: 'fig', type: 'mcq', stem: 'Có hình', choices: ['a', 'b'], answer: 0, figure: 'x.svg' });
    items.push({ id: 'chu', type: 'fill', stem: 'Điền chữ', answer: 'abc' });
    out.push({ chapter: `Chương ${c}`, file: `ly12/c${c}.json`, items });
  }
  return out;
}

test('collect bỏ câu có hình chưa nạp và câu điền chữ', () => {
  const p = DE.collect(lessons());
  assert.equal(p.mcq.length, 72);
  assert.equal(p.fill.length, 24);
  assert.ok(p.mcq.every((x) => x.key && x.chapter));
});

test('đề Vật lý đúng 18 + 4 + 6 câu, không trùng câu, câu đúng–sai 4 ý cùng chương', () => {
  const pool = DE.collect(lessons());
  const b = DE.build(D.SUBJECTS.PH.parts, pool, { seed: 7 });
  const n = (p) => b.items.filter((i) => i.part === p).length;
  assert.deepEqual([n(1), n(2), n(3)], [18, 4, 6]);
  assert.deepEqual(b.short, { p1: 0, p2: 0, p3: 0 });
  const keys = b.items.flatMap((i) => (i.statements ? i.statements.map((s) => s.key) : [i.key]));
  assert.equal(new Set(keys).size, keys.length);
  for (const t of b.items.filter((i) => i.type === 'tf')) {
    assert.equal(t.statements.length, 4);
    assert.equal(new Set(t.statements.map((s) => s.key.split('#')[0])).size, 1);
    for (const s of t.statements) assert.equal(typeof s.truth, 'boolean');
  }
  // Phần I rải đều: 18 câu từ 6 chương thì mỗi chương có câu.
  assert.equal(new Set(b.items.filter((i) => i.part === 1).map((i) => i.topic)).size, 6);
});

test('cùng hạt giống ra cùng đề; ưu tiên câu chưa gặp', () => {
  const pool = DE.collect(lessons());
  const a = DE.build(D.SUBJECTS.LI.parts, pool, { seed: 3 });
  const b = DE.build(D.SUBJECTS.LI.parts, pool, { seed: 3 });
  assert.deepEqual(a.keys, b.keys);
  const c = DE.build(D.SUBJECTS.LI.parts, pool, { seed: 4, seen: a.keys });
  const overlap = c.keys.filter((k) => a.keys.includes(k)).length;
  assert.ok(overlap <= 72 - a.keys.length, `trùng ${overlap} câu`);
});

test('ý đúng–sai: câu trả lời đúng thì ý đúng, câu trả lời sai có giải thích và đáp án đúng', () => {
  const pool = DE.collect(lessons());
  const b = DE.build([[0, 0.25], [4, 1], [0, 0]], pool, { seed: 11 });
  const sts = b.items.flatMap((i) => i.statements);
  assert.equal(sts.length, 16);
  assert.ok(sts.some((s) => s.truth) && sts.some((s) => !s.truth));
  for (const s of sts) {
    assert.match(s.text, / → /);
    if (!s.truth) assert.match(s.explain, /Đáp án đúng: /);
  }
});

test('thiếu câu thì báo short; Phần III lấy thêm câu nhiều lựa chọn có đáp án số', () => {
  const few = DE.collect([{ chapter: 'C', file: 'a.json', items: [{ id: 'm', type: 'mcq', stem: '?', choices: ['5', '6'], answer: 1 }] }]);
  const b = DE.build(D.SUBJECTS.PH.parts, few, { seed: 1 });
  assert.equal(b.short.p1, 18);
  assert.equal(b.short.p2, 4);
  assert.equal(b.short.p3, 5);
  const p3 = b.items.find((i) => i.part === 3);
  assert.equal(p3.type, 'fill');
  assert.equal(p3.answer, '6');
});

test('chấm theo cấu trúc môn: Lý Phần III 0,25 điểm/câu, Tiếng Anh 40 câu x 0,25', () => {
  const eq = (it, v) => v === 'ok';
  const items = [{ id: 'a', part: 1, type: 'mcq' }, { id: 'b', part: 3, type: 'fill' }];
  assert.equal(scoreExam(items, { a: 'ok', b: 'ok' }, eq, { p1: { each: 0.25 }, p3: { each: 0.25 } }).total, 0.5);
  assert.equal(scoreExam(items, { a: 'ok', b: 'ok' }, eq).total, 0.75); // mặc định đề Toán
  const en = Array.from({ length: 40 }, (_, i) => ({ id: `e${i}`, part: 1, type: 'mcq' }));
  const all = Object.fromEntries(en.map((x) => [x.id, 'ok']));
  assert.equal(scoreExam(en, all, eq, { p1: { each: 0.25 } }).total, 10);
});

test('đề Ngữ văn: 2 đề, mỗi đề 10 điểm, điểm tiêu chí khớp điểm câu', () => {
  assert.equal(DE.VAN.length, 2);
  for (const e of DE.VAN) {
    assert.equal(DE.maxPoints(e), 10, e.id);
    assert.equal(e.minutes, 120);
    for (const q of e.questions) for (const p of q.parts) {
      const sum = Math.round(p.criteria.reduce((a, c) => a + c[1], 0) * 100) / 100;
      assert.equal(sum, p.points, p.id);
    }
    const all = {};
    e.questions.forEach((q) => q.parts.forEach((p) => p.criteria.forEach((_, i) => { all[`${p.id}:${i}`] = true; })));
    assert.equal(DE.scoreSelf(e, all), 10);
  }
});
