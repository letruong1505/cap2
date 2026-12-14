// Huy hiệu mới (mục 11): Xong chương, Điểm 10, Sổ sạch, Đua 60 giây; âm thanh (mục 12); thẻ tuần (mục 14).
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../renderer/badges.js');
const P = require('../renderer/progress.js');
const S = require('../renderer/sound.js');
const T = require('../renderer/today.js');

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();

test('huy hiệu đếm số lần: lên cấp theo mốc, báo một lần, không mất', () => {
  const data = P.load(mem());
  const perfect = {}; for (let i = 0; i < 10; i++) perfect['toan8/b' + i + '.json'] = 1;
  data.feats = { chapters: { 'toan8|C1': 1 }, perfect, clears: {}, race: 13 };
  const r = B.update(data, { now: at(2026, 12, 14) });
  assert.deepEqual(r.earned.map((x) => x.id + ':' + x.tier), ['xong-chuong:0', 'diem-10:0', 'dua-60:0', 'dua-60:1']);
  assert.deepEqual(r.gained, [], 'Học đều chưa có cấp nào');
  assert.deepEqual(B.update(data, { now: at(2026, 12, 15) }).earned, [], 'không báo lại');
  data.feats = P.cleanFeats({});
  const items = B.update(data, { now: at(2026, 12, 16) }).state.items;
  assert.equal(items.find((x) => x.id === 'dua-60').tier, 1, 'xóa dữ liệu thành tích không làm mất huy hiệu');
  const d = B.describe(items.find((x) => x.id === 'diem-10'));
  assert.equal(d.kind, 'count'); assert.equal(d.name, 'Điểm 10'); assert.equal(d.tierName, 'Đồng'); assert.equal(d.next.days, 25);
});

test('chỉ gửi huy hiệu Học đều lên máy chủ (app phụ huynh bản cũ chỉ hiểu loại này)', () => {
  const data = P.load(mem());
  data.feats = { chapters: { a: 1, b: 1, c: 1 }, perfect: {}, clears: { '2026-12-14': 1 }, race: 20 };
  B.update(data, { now: at(2026, 12, 14) });
  assert.equal(data.badges.items.length, 5);
  const s = B.slim(data.badges);
  assert.deepEqual(s.items.map((x) => x.id), ['hoc-deu']);
});

test('thành tích: lưu, đọc lại, làm sạch, kỷ lục Đua 60 giây chỉ tăng', () => {
  const st = mem(); const data = P.load(st);
  P.noteFeat(data, 'race', 14); P.noteFeat(data, 'race', 9);
  P.noteFeat(data, 'chapters', 'toan8|Chương 1'); P.noteFeat(data, 'clears', '2026-12-14'); P.noteFeat(data, 'oops', 'x');
  P.save(st, data);
  const back = P.load(st).feats;
  assert.equal(back.race, 14);
  assert.deepEqual(Object.keys(back.chapters), ['toan8|Chương 1']);
  assert.deepEqual(Object.keys(back.clears), ['2026-12-14']);
  assert.equal(P.cleanFeats({ race: 'abc', perfect: [1, 2] }).race, 0);
  assert.deepEqual(P.cleanFeats({ perfect: [1, 2] }).perfect, {});
});

test('âm thanh: mặc định bật trên điện thoại, tắt trên máy tính; nhớ lựa chọn', () => {
  const st = mem();
  assert.equal(S.isOn(st, 'android'), true);
  assert.equal(S.isOn(st, 'win32'), false);
  assert.equal(S.isOn(st, ''), false);
  S.setOn(true, st); assert.equal(S.isOn(st, 'win32'), true);
  S.setOn(false, st); assert.equal(S.isOn(st, 'android'), false);
});

test('thẻ tuần: chỉ tối thứ Bảy và Chủ nhật', () => {
  assert.equal(T.weekWindow(at(2026, 12, 19, 16)), null, 'thứ Bảy 16 giờ chưa hiện');
  assert.deepEqual(T.weekWindow(at(2026, 12, 19, 17)), { offset: 0 });
  assert.deepEqual(T.weekWindow(at(2026, 12, 20, 9)), { offset: -7 });
  assert.equal(T.weekWindow(at(2026, 12, 21, 20)), null, 'thứ Hai không hiện');
});

test('thẻ tuần: số ngày học, số bài, bài đạt, huy hiệu mới và phần thưởng tuần', () => {
  const data = P.load(mem());
  const a = (t, id, c, n) => ({ t, subject: 'toan', grade: 8, lessonId: id, lesson: id, chapter: 'C', correct: c, total: n, first: true });
  data.attempts = [
    a(at(2026, 12, 12), 'toan8/old.json', 10, 10),             // tuần trước, không tính
    a(at(2026, 12, 14), 'toan8/a.json', 9, 10),
    a(at(2026, 12, 15), 'toan8/b.json', 5, 10),
    a(at(2026, 12, 17), 'toan8/b.json', 10, 10),
  ];
  data.reward = P.cleanReward({ on: true, days: 3, pct: 80, text: 'đi ăn kem', from: '2026-12-13', hist: [] });
  data.badges = { v: 1, items: [{ id: 'diem-10', tier: 0, best: 10, current: 10, w: 1, at: '2026-12-17' }, { id: 'hoc-deu', tier: 0, best: 1, current: 1, w: 5, at: '2026-12-01' }] };
  const sum = T.weekSummary(data, P, at(2026, 12, 19, 19));
  assert.equal(sum.week, '2026-12-13');
  assert.equal(sum.days, 3); assert.equal(sum.lessons, 2); assert.equal(sum.passed, 2);
  assert.equal(sum.correct, 24); assert.equal(sum.total, 30);
  assert.deepEqual(sum.badges.map((b) => b.id), ['diem-10']);
  assert.deepEqual(sum.reward, { days: 3, pct: 80, count: 2, ok: false, text: 'đi ăn kem' });
  const lines = T.weekLines(sum, B.describe);
  assert.match(lines[0], /Học 3\/7 ngày, làm 2 bài, đúng 24\/30 câu \(80%\)/);
  assert.ok(lines.some((l) => l.includes('Điểm 10 – Đồng')));
  assert.ok(lines.some((l) => l.includes('2/3 ngày') && l.includes('còn hôm nay')));
  // Chủ nhật: tóm tắt tuần vừa qua.
  const sun = T.weekSummary(data, P, at(2026, 12, 20, 9));
  assert.equal(sun.week, '2026-12-13'); assert.equal(sun.last, true);
  const st = mem(); T.markWeekSeen(st, sun.week);
  assert.equal(T.weekSeen(st, '2026-12-13'), true); assert.equal(T.weekSeen(st, '2026-12-20'), false);
});

test('thẻ tuần: tuần chưa học bài nào thì động viên bắt đầu lại', () => {
  const data = P.load(mem());
  const sum = T.weekSummary(data, P, at(2026, 12, 19, 18));
  assert.match(T.weekLines(sum, B.describe)[0], /chưa làm bài nào/);
});
