const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../renderer/progress-sync.js');
const P = require('../renderer/progress.js');

const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
const NOW = at(2026, 11, 18, 12);
const att = (t, o = {}) => Object.assign({ t, subject: 'toan', grade: 9, lessonId: 'l1', lesson: 'Bài 1', chapter: 'Chương 1', correct: 4, total: 5, pts: 40, seconds: 120 }, o);

test('mã đơn lấy từ id khóa NL-xxxxxx', () => {
  assert.equal(S.codeFromLicense({ id: 'NL-3KAHFK' }), '3KAHFK');
  assert.equal(S.codeFromLicense({ id: 'NL-3KAHFK, NL-BBBBBB' }), '3KAHFK');
  assert.equal(S.codeFromLicense({ id: '' }), '');
  assert.equal(S.codeFromLicense(null), '');
});

test('aggregate gom theo ngày × môn × lớp × chương, không có câu trả lời riêng lẻ', () => {
  const rows = S.aggregate([
    att(at(2026, 11, 17, 9)), att(at(2026, 11, 17, 20), { correct: 3, total: 5, seconds: 60 }),
    att(at(2026, 11, 17, 21), { chapter: 'Chương 2' }), att(at(2026, 11, 18), { subject: 'ly', grade: 12 }),
    att(at(2025, 1, 1)), // quá 120 ngày
    { t: at(2026, 11, 18), subject: '', grade: 9, chapter: 'x', correct: 1, total: 1 }, // thiếu môn
    att(at(2026, 11, 18), { chapter: '', lesson: '' }), // thiếu tên chương
  ], NOW);
  assert.equal(rowsKeys(rows).length, 3);
  const c1 = rows.find((r) => r.day === '2026-11-17' && r.chapter === 'Chương 1');
  assert.deepEqual([c1.correct, c1.total, c1.lessons, c1.seconds], [7, 10, 2, 180]);
  assert.equal(rows[0].day, '2026-11-18'); // ngày mới nhất trước
  rows.forEach((r) => assert.deepEqual(Object.keys(r).sort(), ['chapter', 'correct', 'day', 'grade', 'lessons', 'seconds', 'subject', 'total']));
});
function rowsKeys(rows) { return rows.map((r) => [r.day, r.subject, r.grade, r.chapter].join('|')); }

test('aggregate dùng tên bài khi nhật ký không có chương, và giới hạn số dòng', () => {
  const r = S.aggregate([att(at(2026, 11, 17), { chapter: undefined, lesson: 'Bài X' })], NOW);
  assert.equal(r[0].chapter, 'Bài X');
  const many = []; for (let i = 0; i < 2000; i++) many.push(att(at(2026, 11, 17), { chapter: 'C' + i }));
  assert.equal(S.aggregate(many, NOW).length, 1500);
});

test('buildReport cho kết quả giống báo cáo trên máy tính từ cùng dữ liệu', () => {
  const attempts = [
    att(at(2026, 11, 16)), att(at(2026, 11, 17), { correct: 1, total: 5 }), att(at(2026, 11, 17, 15), { correct: 1, total: 5 }),
    att(at(2026, 11, 18), { subject: 'ly', grade: 12, chapter: 'Điện', correct: 5, total: 5 }),
  ];
  const data = { attempts, notebook: [], reviews: [], goals: { daily: 5, weekly: 3 } };
  const range = { from: at(2026, 11, 12), to: at(2026, 11, 18) };
  const local = P.report(data, range, NOW);
  const remote = S.buildReport(S.aggregate(attempts, NOW), range, data.goals);
  for (const k of ['correct', 'wrong', 'total', 'pct', 'minutes', 'attempts', 'activeDays']) assert.equal(remote[k], local[k], k);
  assert.deepEqual(remote.days.map((d) => [d.t, d.correct, d.total, d.reached]), local.days.map((d) => [d.t, d.correct, d.total, d.reached]));
  assert.deepEqual(remote.subjects.map((s) => [s.subject, s.grade, s.correct, s.total]), local.subjects.map((s) => [s.subject, s.grade, s.correct, s.total]));
  assert.deepEqual(remote.weak.map((w) => [w.name, w.pct]), local.weak.map((w) => [w.name, w.pct]));
  const g12 = S.buildReport(S.aggregate(attempts, NOW), { ...range, grade: 12 }, data.goals);
  assert.deepEqual([g12.total, g12.subjects.length], [5, 1]);
  const ly = S.buildReport(S.aggregate(attempts, NOW), { ...range, subject: 'ly' }, data.goals);
  assert.equal(ly.total, 5);
});

test('buildReport với dữ liệu rỗng không lỗi', () => {
  const r = S.buildReport([], { from: at(2026, 11, 12), to: at(2026, 11, 18) }, null);
  assert.deepEqual([r.total, r.days.length, r.activeDays, r.pct], [0, 7, 0, 0]);
});

test('buildReport (điện thoại): đạt/không đạt theo ngưỡng chung và riêng từng môn', () => {
  const rows = [
    { day: '2026-11-17', subject: 'toan', grade: 7, chapter: 'C1', correct: 7, total: 10, lessons: 1, seconds: 60 },
    { day: '2026-11-17', subject: 'anh', grade: 7, chapter: 'U1', correct: 7, total: 10, lessons: 1, seconds: 60 },
  ];
  const range = { from: new Date(2026, 10, 17).getTime(), to: new Date(2026, 10, 17).getTime() };
  const r = S.buildReport(rows, range, { daily: 50, weekend: 80, weekly: 5, pass: 80, passBy: { anh: 70 } });
  const by = Object.fromEntries(r.subjects.map((s) => [s.subject, s]));
  assert.deepEqual([by.toan.passed, by.toan.need, by.anh.passed, by.anh.need], [false, 80, true, 70]);
  assert.ok(r.weak.some((c) => c.subject === 'toan') && !r.weak.some((c) => c.subject === 'anh'));
});

test('buildReport (điện thoại): mỗi ngày có chi tiết theo môn', () => {
  const rows = [
    { day: '2026-11-17', subject: 'toan', grade: 7, chapter: 'C1', correct: 9, total: 10, lessons: 1, seconds: 60 },
    { day: '2026-11-17', subject: 'anh', grade: 7, chapter: 'U1', correct: 5, total: 10, lessons: 2, seconds: 60 },
  ];
  const t = new Date(2026, 10, 17).getTime();
  const day = S.buildReport(rows, { from: t, to: t }, { pass: 80, passBy: {} }).days[0];
  assert.deepEqual(day.subjects.map((s) => [s.subject, s.passed]), [['toan', true], ['anh', false]]);
  assert.equal(day.lessons, 3);
});

// --- Tóm tắt tuần cho phụ huynh ---
const DAYMS = 86400000;
const SUNDAY = new Date(2026, 10, 22).getTime(); // CN 22/11/2026 (tuần 22–28/11)
const row = (offset, subject, correct, total, chapter = 'Chương 1', grade = 9) => ({ day: S.isoOf(SUNDAY + offset * DAYMS), subject, grade, chapter, correct, total, lessons: 1, seconds: 60 });
const nameOf = (k) => ({ toan: 'Toán', ly: 'Vật lí', anh: 'Tiếng Anh' }[k] || k);

test('buildReport chỉ tính các dòng nằm trong khoảng ngày được hỏi (để so sánh tuần trước không lẫn số liệu)', () => {
  const rows = [row(-7, 'toan', 5, 10), row(0, 'toan', 9, 10), row(3, 'ly', 4, 10)];
  const cur = S.buildReport(rows, { from: SUNDAY, to: SUNDAY + 6 * DAYMS });
  const prev = S.buildReport(rows, { from: SUNDAY - 7 * DAYMS, to: SUNDAY - DAYMS });
  assert.deepEqual([cur.total, cur.correct, cur.activeDays], [20, 13, 2]);
  assert.deepEqual([prev.total, prev.correct, prev.activeDays], [10, 5, 1]);
});

test('tóm tắt tuần: số ngày, % đúng so với tuần trước, môn tốt nhất/cần củng cố, bài nên làm lại, thưởng', () => {
  const rows = [
    row(-6, 'toan', 5, 10), row(-5, 'ly', 5, 10),                                  // tuần trước: 10/20 = 50%
    row(0, 'toan', 18, 20, 'Hàm số'), row(1, 'toan', 17, 20, 'Hàm số'), row(2, 'ly', 5, 10, 'Dao động'), row(4, 'anh', 3, 4), // tuần này: 43/54 ≈ 80%
  ];
  const cur = S.buildReport(rows, { from: SUNDAY, to: SUNDAY + 6 * DAYMS });
  const prev = S.buildReport(rows, { from: SUNDAY - 7 * DAYMS, to: SUNDAY - DAYMS });
  const d = S.weekDigest(cur, prev, nameOf, { reward: { count: 3, need: 5, text: 'Game 30 phút', pending: 0 } });
  assert.equal(d.title, 'Tuần 22/11 – 28/11');
  assert.equal(d.lines[0], 'Học 4/7 ngày.');
  assert.match(d.lines[1], /Làm 54 câu, đúng 80% \(tăng 30% so với tuần trước\)/);
  assert.deepEqual([d.best.name, d.best.pct, d.worst.name, d.worst.pct], ['Toán', 88, 'Vật lí', 50]);
  assert.match(d.lines.join('\n'), /Nên làm lại: Dao động/);
  assert.match(d.lines.join('\n'), /Thưởng tuần: 3\/5 ngày đạt\./);
  assert.match(d.text, /^Báo cáo học tập · Tuần 22\/11 – 28\/11\n- Học 4\/7 ngày\./);
  assert.ok(d.text.endsWith('(Nam Linh Educenter)'));
});

test('tóm tắt tuần: tuần chưa làm bài, tuần trước trống, thưởng chờ trao, tuần đang diễn ra', () => {
  const empty = S.buildReport([], { from: SUNDAY, to: SUNDAY + 6 * DAYMS });
  const d0 = S.weekDigest(empty, empty, nameOf, {});
  assert.deepEqual(d0.lines, ['Học 0/7 ngày.', 'Tuần này con chưa làm câu nào.']);
  const cur = S.buildReport([row(0, 'toan', 9, 10)], { from: SUNDAY, to: SUNDAY + 6 * DAYMS });
  const d1 = S.weekDigest(cur, empty, nameOf, { ongoing: true, child: 'Bin', reward: { count: 5, need: 5, text: 'Đi chơi', pending: 1 } });
  assert.match(d1.lines[0], /tuần đang diễn ra/);
  assert.match(d1.lines[1], /đúng 90% \(tuần trước chưa làm bài\)/);
  assert.match(d1.lines.join('\n'), /Con đạt thưởng \(Đi chơi\), chờ bố mẹ trao/);
  assert.match(d1.text, /của Bin/);
  assert.equal(d1.worst, null);                                                   // chỉ 10 câu một môn: không nêu môn yếu
  const same = S.weekDigest(cur, cur, nameOf, {});
  assert.match(same.lines[1], /bằng tuần trước/);
});

test('báo cáo tuần mở rộng: bảng từng môn kèm chênh so với tuần trước và xu hướng nhiều tuần', () => {
  const rows = [row(-6, 'toan', 5, 10), row(0, 'toan', 9, 10), row(1, 'ly', 2, 10), row(2, 'anh', 2, 3)];
  const cur = S.buildReport(rows, { from: SUNDAY, to: SUNDAY + 6 * DAYMS });
  const prev = S.buildReport(rows, { from: SUNDAY - 7 * DAYMS, to: SUNDAY - DAYMS });
  const t = S.subjectRows(cur, prev, nameOf);
  assert.deepEqual(t.map((x) => [x.name, x.total, x.pct, x.delta, x.note]), [['Toán', 10, 90, 40, 'Tốt'], ['Vật lí', 10, 20, null, 'Cần ôn lại']]); // Tiếng Anh 3 câu: bỏ
  const tr = S.weekTrend([S.buildReport(rows, { from: SUNDAY - 14 * DAYMS, to: SUNDAY - 8 * DAYMS }), prev, cur]);
  assert.deepEqual(tr.map((x) => x.pct), [null, 50, 57]);
  assert.match(S.weekDigest(cur, prev, nameOf, {}).text, /Theo môn: Toán 90% \(\+40\); Vật lí 20%\n/);
});

test('thông báo báo cáo tuần: mỗi tối thứ Bảy trong 4 tuần tới, đúng giờ chọn, bỏ giờ đã qua, tắt thì rỗng', () => {
  const at2 = (y, m, d, h, mi = 0) => new Date(y, m - 1, d, h, mi).getTime();
  const sat = (p) => p.map((x) => { const d = new Date(x.at); return [d.getDay(), d.getHours(), S.isoOf(x.at)]; });
  // Thứ Tư 25/11/2026 → các thứ Bảy 28/11, 5/12, 12/12, 19/12 lúc 20:00
  const p = S.weeklyPlan(new Date(at2(2026, 11, 25, 9)), {});
  assert.deepEqual(sat(p), [[6, 20, '2026-11-28'], [6, 20, '2026-12-05'], [6, 20, '2026-12-12'], [6, 20, '2026-12-19']]);
  assert.deepEqual(p.map((x) => x.id), [20261128, 20261205, 20261212, 20261219]);
  assert.ok(p.every((x) => x.id < 100000000 && /báo cáo/i.test(x.body) && x.weekly));
  // Đúng tối thứ Bảy nhưng đã quá giờ nhắc → bắt đầu từ thứ Bảy sau
  assert.equal(S.isoOf(S.weeklyPlan(new Date(at2(2026, 11, 28, 20, 30)), {})[0].at), '2026-12-05');
  // Còn trước giờ nhắc trong cùng ngày thì vẫn nhắc hôm nay, giờ tùy chọn 18h
  const q = S.weeklyPlan(new Date(at2(2026, 11, 28, 10)), { hour: 18 });
  assert.deepEqual([S.isoOf(q[0].at), new Date(q[0].at).getHours()], ['2026-11-28', 18]);
  assert.deepEqual(S.weeklyPlan(new Date(at2(2026, 11, 25, 9)), { on: false }), []);
  assert.equal(S.weeklyPlan(new Date(at2(2026, 11, 25, 9)), { hour: 99 })[0].at, p[0].at); // giờ sai → mặc định 20h
  assert.equal(S.weeklyPlan(new Date(at2(2026, 11, 25, 9)), { weeks: 2 }).length, 2);
});
