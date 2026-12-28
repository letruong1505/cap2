// Kiểm thử bộ đề thi thử riêng của khóa Ôn thi THPT (renderer/thpt-de-bank.js) và phần logic đề (renderer/thpt-de.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const DE = require('../renderer/thpt-de.js');
const D = require('../renderer/thpt-exam-data.js');
const { scoreExam } = require('../renderer/exam.js');

const R = path.join(__dirname, '..', 'renderer');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'thpt-de-bank.js'), 'utf8'), { window: win });
const BANK = win.THPT_DE_BANK;
const MC = Object.entries(BANK).filter(([, e]) => e.kind === 'mc');
const num = (v) => Number(String(v).replace(',', '.'));

test('bộ đề: mỗi môn thi có đề (trừ Tin học, Công nghệ), mã đề khớp môn, đề Toán số 1 và Ngữ văn số 1 làm thử', () => {
  for (const sub of ['TO', 'VA', 'EN', 'PH', 'CH', 'BI', 'LI', 'DI', 'GDKT']) assert.ok(DE.examsOf(BANK, sub).length >= 2, sub);
  for (const [k, e] of Object.entries(BANK)) {
    assert.ok(D.SUBJECTS[e.sub], k);
    assert.match(e.title, new RegExp(`^${D.SUBJECTS[e.sub].name} · Đề số ${DE.noOf(k)}$`), k);
  }
  assert.deepEqual(DE.examsOf(BANK, 'TO').map((x) => x[0]), ['toan-1', 'toan-2']);
  const src = fs.readFileSync(path.join(R, 'thpt-exam.js'), 'utf8');
  assert.match(src, /const FREE = \['toan-1', 'van-1'\];/);
  assert.ok(src.includes("const COURSE_ID = 'on-thi-thpt';"));
});

test('đề trắc nghiệm đúng số câu, thời gian và thang điểm của môn; làm đúng hết được 10 điểm', () => {
  for (const [k, e] of MC) {
    const s = D.SUBJECTS[e.sub];
    assert.equal(e.minutes, s.minutes, k);
    const n = [1, 2, 3].map((p) => e.items.filter((it) => it.part === p).length);
    assert.deepEqual(n, s.parts.map((p) => p[0]), k);
    assert.equal(e.structure.p1.each, s.parts[0][1], k);
    if (s.parts[2][0]) assert.equal(e.structure.p3.each, s.parts[2][1], k);
    assert.equal(new Set(e.items.map((it) => it.id)).size, e.items.length, k);
    const answers = {};
    for (const it of e.items) {
      if (it.type === 'mcq') answers[it.id] = it.choices[it.answer];
      else if (it.type === 'fill') answers[it.id] = it.answer;
      else answers[it.id] = Object.fromEntries(it.statements.map((st, i) => [i, st.truth]));
    }
    const eq = (it, v) => (it.type === 'fill' ? num(v) === num(it.answer) : v === it.choices[it.answer]);
    assert.equal(scoreExam(e.items, answers, eq, e.structure).total, 10, k);
  }
});

test('câu hỏi hợp lệ: 4 phương án khác nhau, câu đúng–sai 4 ý có cả đúng lẫn sai trong đề, câu trả lời ngắn là số', () => {
  for (const [k, e] of MC) {
    for (const it of e.items) {
      assert.ok(it.stem && it.stem.trim(), `${k} ${it.id}`);
      if (it.type === 'mcq') {
        assert.equal(it.choices.length, 4, `${k} ${it.id}`);
        assert.equal(new Set(it.choices).size, 4, `${k} ${it.id}`);
        assert.ok(it.answer >= 0 && it.answer < 4);
      } else if (it.type === 'tf') {
        assert.equal(it.statements.length, 4, `${k} ${it.id}`);
        it.statements.forEach((st) => assert.equal(typeof st.truth, 'boolean'));
      } else {
        assert.match(String(it.answer), /^-?\d+(\.\d+)?$/, `${k} ${it.id}`);
        assert.ok(String(it.answer).length <= 4, `${k} ${it.id}: đáp án trả lời ngắn tối đa 4 kí tự`);
      }
    }
    const truths = e.items.filter((it) => it.type === 'tf').flatMap((it) => it.statements.map((st) => st.truth));
    if (truths.length) assert.ok(truths.includes(true) && truths.includes(false), k);
  }
});

test('Tiếng Anh: mỗi bài đọc gắn ở câu đầu nhóm, mọi câu đều nằm sau một bài đọc', () => {
  for (const k of ['anh-1', 'anh-2']) {
    const items = BANK[k].items;
    assert.ok(items[0].lead, k);
    assert.equal(items.filter((it) => it.lead).length, 6, k);
  }
});

test('đề không lấy câu từ các bài Lớp 12 trong app', () => {
  const stems = new Set();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.json') && e.name !== 'manifest.json') {
        const j = JSON.parse(fs.readFileSync(p, 'utf8'));
        (j.items || []).forEach((it) => { if (it.stem) stems.add(it.stem.trim()); });
      }
    }
  };
  const C = path.join(__dirname, '..', 'content');
  for (const d of fs.readdirSync(C)) if (/12$/.test(d)) walk(path.join(C, d));
  assert.ok(stems.size > 500);
  for (const [k, e] of MC) for (const it of e.items) assert.ok(!stems.has(it.stem.trim()), `${k} ${it.id}: ${it.stem}`);
});

test('chuyển đề thành bài thi: đúng thời gian, cấu trúc; đề đã tách gói (chỉ còn tiêu đề) thì chưa sẵn sàng', () => {
  const l = DE.toLesson('ly-1', BANK['ly-1']);
  assert.equal(l.durationMin, 50);
  assert.equal(l.items.length, 28);
  assert.deepEqual(l.structure, BANK['ly-1'].structure);
  assert.equal(l.kind, 'exam');
  assert.ok(DE.ready(BANK['ly-1']) && DE.ready(BANK['van-2']));
  assert.ok(!DE.ready({ title: 'Vật lý · Đề số 2', sub: 'PH' }));
  assert.ok(!DE.ready(undefined));
});

test('đề Ngữ văn: 2 đề, 120 phút, mỗi đề 10 điểm, điểm tiêu chí khớp điểm câu', () => {
  const van = DE.examsOf(BANK, 'VA').map((x) => x[1]);
  assert.equal(van.length, 2);
  for (const e of van) {
    assert.equal(e.kind, 'essay');
    assert.equal(DE.maxPoints(e), 10, e.title);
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
