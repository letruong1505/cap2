// Kiểm thử "Ôn thi vào lớp 10": nội dung cách ôn, đề thi thử (điểm cộng đủ 10, đáp án hợp lệ), chấm điểm, luyện theo dạng.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../renderer/vao10-content.js');
const D = require('../renderer/vao10-de.js');

const r2 = (v) => Math.round(v * 100) / 100;

test('có đủ 3 môn Toán, Ngữ văn, Tiếng Anh, nội dung dùng chung không gắn riêng một tỉnh', () => {
  assert.deepEqual(C.SUBJECTS.map((s) => s.id), ['toan', 'van', 'anh']);
  const text = JSON.stringify({ e: C.EXAM, p: C.PLAN, s: C.SUBJECTS });
  assert.doesNotMatch(text, /Nghệ An/);
});

test('mỗi dạng câu có đủ phần đề hỏi gì, cách ôn, lỗi hay gặp, kĩ năng', () => {
  for (const s of C.SUBJECTS) {
    assert.ok(s.examDay.length >= 3 && s.structure.length >= 3, s.id);
    for (const t of s.topics) {
      assert.ok(t.what && t.where, `${s.id}.${t.id}`);
      assert.ok(t.how.length >= 2 && t.traps.length >= 1 && t.skills.length >= 2, `${s.id}.${t.id}`);
    }
  }
});

test('mã kĩ năng không trùng; tiến độ 0% khi chưa đánh dấu, 100% khi đánh dấu hết', () => {
  const all = C.SUBJECTS.flatMap((s) => C.skillIds(s));
  assert.equal(new Set(all).size, all.length);
  const s = C.SUBJECTS[0];
  assert.equal(C.progress(s, {}), 0);
  assert.equal(C.progress(s, null), 0);
  assert.equal(C.progress(s, Object.fromEntries(C.skillIds(s).map((id) => [id, 1]))), 100);
  assert.equal(C.progress(s, { 'khac.x.0': 1 }), 0);
});

test('mỗi môn có ít nhất 2 đề thi thử, mỗi đề đúng thang điểm 10', () => {
  for (const id of ['toan', 'van', 'anh']) {
    assert.ok(D.EXAMS[id].length >= 2, id);
    for (const e of D.EXAMS[id]) assert.equal(r2(D.maxPoints(e)), 10, e.id);
  }
});

test('Toán, Ngữ văn: tổng điểm các ý chấm bằng điểm của phần, mã không trùng, dạng có trong nội dung', () => {
  const ids = new Set();
  for (const id of ['toan', 'van']) {
    const topics = C.SUBJECTS.find((s) => s.id === id).topics.map((t) => t.id);
    for (const e of D.EXAMS[id]) {
      for (const p of D.essayParts(e)) {
        assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
        assert.ok(topics.includes(p.topic), `${p.id}: dạng ${p.topic}`);
        assert.ok(p.text && p.answer && p.criteria.length, p.id);
        assert.equal(r2(p.criteria.reduce((a, c) => a + c[1], 0)), p.points, p.id);
      }
    }
  }
});

test('Tiếng Anh: mỗi đề 40 câu, 4 phương án không trùng, đáp án hợp lệ, có giải thích, dạng có trong nội dung', () => {
  const topics = C.SUBJECTS.find((s) => s.id === 'anh').topics.map((t) => t.id);
  const ids = new Set();
  for (const e of D.EXAMS.anh) {
    const items = D.mcqItems(e);
    assert.equal(items.length, 40, e.id);
    for (const it of items) {
      assert.ok(!ids.has(it.id), it.id); ids.add(it.id);
      assert.equal(it.choices.length, 4, it.id);
      assert.equal(new Set(it.choices).size, 4, it.id);
      assert.ok(Number.isInteger(it.answer) && it.answer >= 0 && it.answer < 4, it.id);
      assert.ok(it.explain && it.stem, it.id);
      assert.ok(topics.includes(it.type), `${it.id}: dạng ${it.type}`);
    }
  }
});

test('chấm Tiếng Anh: đúng hết 10 điểm, bỏ trống 0 điểm, mỗi câu 0,25', () => {
  const e = D.EXAMS.anh[0];
  const all = Object.fromEntries(D.mcqItems(e).map((it) => [it.id, it.answer]));
  assert.deepEqual(D.scoreMcq(e, all), { right: 40, total: 40, score: 10 });
  assert.equal(D.scoreMcq(e, {}).score, 0);
  const one = D.mcqItems(e)[0];
  assert.equal(D.scoreMcq(e, { [one.id]: one.answer }).score, 0.25);
});

test('tự chấm Toán, Ngữ văn: tích hết ra 10, không tích ra 0', () => {
  for (const e of [...D.EXAMS.toan, ...D.EXAMS.van]) {
    const ticks = {};
    D.essayParts(e).forEach((p) => p.criteria.forEach((_, i) => { ticks[`${p.id}:${i}`] = true; }));
    assert.equal(D.scoreSelf(e, ticks), 10, e.id);
    assert.equal(D.scoreSelf(e, {}), 0, e.id);
  }
});

test('mỗi dạng câu của 3 môn đều có bài luyện', () => {
  for (const s of C.SUBJECTS) for (const t of s.topics) assert.ok(D.practice(s.id, t.id).length >= 2, `${s.id}.${t.id}`);
});

test('lộ trình có 4 giai đoạn và lịch tuần', () => {
  assert.equal(C.PLAN.length, 4);
  assert.ok(C.WEEK.length >= 5);
});

test('trang nạp nội dung và đề trước màn hình, màn hình trước app.js; không dùng innerHTML', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'renderer/index.html'), 'utf8');
  assert.match(html, /vao10-content\.js[\s\S]*vao10-de\.js[\s\S]*vao10\.js[\s\S]*app\.js/);
  const ui = fs.readFileSync(path.join(root, 'renderer/vao10.js'), 'utf8');
  assert.doesNotMatch(ui, /innerHTML/);
  const app = fs.readFileSync(path.join(root, 'renderer/app.js'), 'utf8');
  assert.match(app, /window\.Vao10\.open\(/);
});

test('mỗi môn có 3 đề; đề trộn Toán, Tiếng Anh giữ đúng cấu trúc và thang điểm, Ngữ văn không trộn', () => {
  const TT = require('../renderer/thi-thu.js');
  for (const id of ['toan', 'van', 'anh']) assert.ok(D.EXAMS[id].length >= 3, id);
  let seed = 3;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let r = 0; r < 6; r++) {
    const a = D.mixed('anh', TT, rng);
    assert.equal(a.id, 'anh-tron');
    assert.deepEqual(a.sections.map((s) => s.title), D.EXAMS.anh[0].sections.map((s) => s.title));
    assert.equal(D.mcqItems(a).length, 40);
    assert.equal(new Set(D.mcqItems(a).map((it) => it.id)).size, 40);
    assert.equal(r2(D.maxPoints(a)), 10);
    const t = D.mixed('toan', TT, rng);
    assert.deepEqual(t.questions.map((q) => q.label), D.EXAMS.toan[0].questions.map((q) => q.label));
    assert.equal(r2(D.maxPoints(t)), 10);
  }
  assert.equal(D.mixed('van', TT, rng), null);
});
