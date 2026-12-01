const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../renderer/badges.js');
const P = require('../renderer/progress.js');

const DAY = 86400000;
const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
const MON = at(2026, 11, 23); // thứ hai 23/11/2026
const att = (t, lessonId, correct, total, extra = {}) => Object.assign({ t, subject: 'toan', grade: 9, lessonId, lesson: lessonId, chapter: 'C', correct, total }, extra);
const fresh = () => ({ attempts: [], notebook: [], reviews: [] });
const tt = (days, pm = {}) => ({ grades: { 9: { week: '2026-11-23', days, pm } } });

test('chỉ tính lần làm đầu của mỗi bài: làm lại không tính', () => {
  const a = [att(MON, 'l1', 6, 10), att(MON + 1000, 'l1', 10, 10), att(MON + 2000, 'l2', 9, 10)];
  assert.deepEqual(B.firstFlags(a), [true, false, true]);
  // lần đầu 6/10, bài khác 9/10 → 15/20 = 75% → đạt. Nếu tính cả lần làm lại (25/30) cũng đạt, nên dùng ca khác để phân biệt:
  const b = [att(MON, 'l1', 5, 10), att(MON + 1000, 'l1', 10, 10), att(MON + 2000, 'l1', 10, 10)];
  assert.deepEqual(B.achievedFrom(b), {}, 'lần đầu 50% không đạt dù làm lại 100%');
});

test('ngày đạt: từ 10 câu lần đầu và đúng từ 75%', () => {
  const day = (c, t) => B.achievedFrom([att(MON, 'a', c, t)]);
  assert.deepEqual(Object.keys(day(8, 10)), ['2026-11-23']);       // 80%
  assert.deepEqual(Object.keys(day(15, 20)), ['2026-11-23']);      // đúng 75%
  assert.deepEqual(day(14, 20), {});                               // 70%
  assert.deepEqual(day(5, 5), {});                                 // 100% nhưng chưa đủ 10 câu
  assert.deepEqual(Object.keys(B.achievedFrom([att(MON, 'a', 5, 5), att(MON, 'b', 5, 5)])), ['2026-11-23']); // hai bài cộng lại đủ 10
});

test('ngày cần học: mặc định T2–T6; có thời khóa biểu thì theo các ngày có môn', () => {
  assert.deepEqual(B.requiredDays(null), [1, 2, 3, 4, 5]);
  assert.deepEqual(B.requiredDays(tt({ 1: ['toan'], 3: ['ly'], 6: [] }, { 6: ['anh'] })), [1, 3, 6]);
  assert.deepEqual(B.requiredDays({ grades: {} }), [1, 2, 3, 4, 5]);
});

test('chuỗi: bỏ qua ngày không cần học, hôm nay chưa đạt thì chưa đứt, ngày cần học bỏ lỡ thì đứt', () => {
  const d = (...offs) => { const o = {}; offs.forEach((k) => { o[`2026-11-${23 + k}`] = 1; }); return o; };
  const req = [1, 2, 3, 4, 5];
  // T2–T6 (0..4) rồi T2 tuần sau (7): cuối tuần không làm không đứt chuỗi → 6 ngày
  assert.deepEqual(B.streaks(d(0, 1, 2, 3, 4, 7), req, at(2026, 11, 30, 20)), { best: 6, current: 6 });
  // Thứ tư (2) bỏ lỡ: chuỗi đứt
  assert.deepEqual(B.streaks(d(0, 1, 3, 4), req, at(2026, 11, 27, 20)), { best: 2, current: 2 });
  // Hôm nay (T6) chưa đạt: chuỗi T2–T5 vẫn còn
  assert.deepEqual(B.streaks(d(0, 1, 2, 3), req, at(2026, 11, 27, 9)), { best: 4, current: 4 });
  // Làm cả cuối tuần không làm tăng chuỗi
  assert.deepEqual(B.streaks(d(0, 1, 2, 3, 4, 5, 6), req, at(2026, 11, 29, 20)), { best: 5, current: 5 });
});

test('cấp huy hiệu: Đồng 1 ngày, Bạc 1 tuần, Vàng 4 tuần, Kim cương 12 tuần theo số ngày cần học mỗi tuần', () => {
  assert.deepEqual(B.thresholds(5), [1, 5, 20, 60]);
  assert.deepEqual(B.thresholds(3), [1, 3, 12, 36]);
  const mk = (n) => { const data = fresh(); for (let i = 0; i < n; i++) { const t = at(2026, 12, 1) - (n - 1 - i) * DAY; data.attempts.push(att(t, 'x' + i, 9, 10)); } return data; };
  const run = (n) => B.update(mk(n), { now: at(2026, 12, 1, 20), timetable: tt({ 1: ['a'], 2: ['a'], 3: ['a'], 4: ['a'], 5: ['a'], 6: ['a'] }) }).state.items[0];
  // Mọi ngày trong tuần đều làm, nhưng chỉ các ngày T2–T6 (+T7 do thời khóa biểu) được tính: 6 ngày cần học/tuần
  const r = run(1);
  assert.equal(r.tier, 0); assert.equal(r.w, 6);
});

test('cập nhật: chuỗi 5 ngày T2–T6 mặc định → Bạc; nhận cấp mới được báo một lần; cấp đã nhận không mất khi đứt chuỗi', () => {
  const data = fresh();
  for (let i = 0; i < 5; i++) data.attempts.push(att(MON + i * DAY, 'b' + i, 9, 10));
  let r = B.update(data, { now: at(2026, 11, 27, 20) });
  assert.deepEqual([r.state.items[0].tier, r.state.items[0].best, r.state.items[0].current, r.state.items[0].w], [1, 5, 5, 5]);
  assert.deepEqual(r.gained, [0, 1]);
  r = B.update(data, { now: at(2026, 11, 27, 21) });
  assert.deepEqual(r.gained, [], 'không báo lại');
  // Tuần sau bỏ lỡ cả tuần: chuỗi hiện tại về 0 nhưng huy hiệu và chuỗi dài nhất vẫn giữ
  r = B.update(data, { now: at(2026, 12, 4, 20) });
  assert.deepEqual([r.state.items[0].tier, r.state.items[0].best, r.state.items[0].current], [1, 5, 0]);
});

test('cấp ngược cho dữ liệu cũ: lần làm không có cờ first được xác định theo thứ tự; ngày đạt giữ lại dù nhật ký bị cắt bớt', () => {
  const data = fresh();
  data.attempts = [att(MON, 'a', 9, 10), att(MON + 1000, 'a', 10, 10)];   // dữ liệu cũ, không có cờ first
  B.update(data, { now: at(2026, 11, 23, 22) });
  assert.deepEqual(Object.keys(data.badgeDays), ['2026-11-23']);
  data.attempts = [];                                                      // nhật ký bị cắt hết
  const r = B.update(data, { now: at(2026, 11, 24, 8) });
  assert.equal(r.state.items[0].best, 1);
  assert.equal(r.state.items[0].tier, 0);
});

test('recordAttempt đánh dấu lần làm đầu và nhớ bài đã làm kể cả khi nhật ký bị cắt', () => {
  const data = { attempts: [], notebook: [] };
  const meta = { subject: 'toan', grade: 9, lessonId: 'l1', lesson: 'Bài 1', chapter: 'C', correct: 5, total: 10, seconds: 30 };
  P.recordAttempt(data, meta, [], [], MON);
  P.recordAttempt(data, meta, [], [], MON + 1000);
  assert.deepEqual(data.attempts.map((a) => a.first), [true, false]);
  data.attempts = [];                                                      // giả lập nhật ký đã bị cắt
  P.recordAttempt(data, meta, [], [], MON + 2000);
  assert.equal(data.attempts[0].first, false);
});

test('rút gọn để gửi máy chủ và mô tả tiến độ cấp kế tiếp', () => {
  const s = B.slim({ items: [{ id: 'hoc-deu', tier: 9, best: 99999, current: 3, w: 9, at: '2026-11-27', extra: 'x' }] });
  assert.deepEqual(s, { v: 1, items: [{ id: 'hoc-deu', tier: 3, best: 10000, current: 3, w: 6, at: '2026-11-27' }] });
  const d = B.describe({ id: 'hoc-deu', tier: 0, best: 3, current: 3, w: 5 });
  assert.deepEqual([d.tierName, d.next.name, d.next.unit, d.next.days], ['Đồng', 'Bạc', 'tuần', 5]);
  assert.equal(B.describe({ id: 'hoc-deu', tier: 3, best: 70, current: 70, w: 5 }).next, null);
  assert.equal(B.describe({ id: 'hoc-deu', tier: -1, best: 0, current: 0, w: 5 }).tierName, 'Chưa có');
});
