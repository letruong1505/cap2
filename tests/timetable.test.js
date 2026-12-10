const test = require('node:test');
const assert = require('node:assert');
const T = require('../renderer/timetable.js');

const d = (s, h = 12) => { const [y, m, x] = s.split('-').map(Number); return new Date(y, m - 1, x, h, 0, 0); };
const mk = (week, days) => ({ v: 1, remindOn: true, remindHour: 19, grades: { 12: { week, days: Object.assign({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, days) } } });

test('khóa tuần: Chủ nhật tính vào tuần tới', () => {
  assert.strictEqual(T.weekKey(d('2026-11-23')), '2026-11-23'); // thứ hai
  assert.strictEqual(T.weekKey(d('2026-11-28')), '2026-11-23'); // thứ bảy
  assert.strictEqual(T.weekKey(d('2026-11-29')), '2026-11-30'); // chủ nhật
});

test('lưu thay hẳn bản cũ và loại trùng', () => {
  const data = T.normalize(null);
  T.setTimetable(data, 12, { 1: ['toan', 'toan', 'ly'] }, d('2026-11-22'));
  T.setTimetable(data, 12, { 2: ['hoa'] }, d('2026-11-23'));
  assert.deepStrictEqual(data.grades[12].days[1], []);
  assert.deepStrictEqual(data.grades[12].days[2], ['hoa']);
  assert.strictEqual(data.grades[12].week, '2026-11-23');
});

test('nhắc tối hôm trước: chỉ từ giờ nhắc và chỉ ngày có môn', () => {
  const data = mk('2026-11-23', { 1: ['toan', 'x:Ngữ văn'], 3: ['ly'] });
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-22', 18)), null); // chưa đến 19:00
  const r = T.reminderFor(data, 12, d('2026-11-22', 19)); // chủ nhật tối, mai thứ hai
  assert.deepStrictEqual(r.items, ['toan', 'x:Ngữ văn']); assert.strictEqual(r.dayName, 'Thứ hai');
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-23', 20)), null); // mai thứ ba không có môn
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-27', 20)), null); // mai thứ bảy trống
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-28', 20)), null); // mai chủ nhật
  data.remindOn = false;
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-22', 19)), null);
});

test('cờ cũ khi chưa nhập cho tuần mới', () => {
  const data = mk('2026-11-23', { 1: ['toan'] });
  assert.strictEqual(T.isStale(data, 12, d('2026-11-25')), false);
  assert.strictEqual(T.isStale(data, 12, d('2026-11-29')), true); // chủ nhật: sang tuần mới
  assert.strictEqual(T.reminderFor(data, 12, d('2026-11-29', 19)).stale, true);
  assert.strictEqual(T.isStale(data, 11, d('2026-11-25')), true);
});

test('kế hoạch thông báo: đúng giờ, bỏ giờ đã qua, id không trùng', () => {
  const data = mk('2026-11-23', { 1: ['toan', 'ly'], 2: ['hoa'] });
  const p = T.plan(data, d('2026-11-22', 12), { toan: 'Toán', ly: 'Vật lí', hoa: 'Hoá học' });
  assert.ok(p.length > 0);
  assert.ok(p.every((x) => x.at > d('2026-11-22', 12).getTime()));
  assert.strictEqual(T.plan(data, d('2026-11-22', 20), {})[0].body.includes('Thứ ba'), true); // 19:00 chủ nhật đã qua
  assert.strictEqual(new Set(p.map((x) => x.id)).size, p.length);
  const first = p[0]; assert.strictEqual(new Date(first.at).getHours(), 19);
  assert.match(first.body, /Toán, Vật lí/);
  assert.ok(p.every((x) => x.id < 2147483647));
  assert.deepStrictEqual(T.plan(Object.assign(data, { remindOn: false }), d('2026-11-22', 20), {}), []);
});

test('nhắc chủ nhật dặn cập nhật thời khóa biểu tuần mới', () => {
  const data = mk('2026-11-23', { 1: ['toan'] });
  const p = T.plan(data, d('2026-11-28', 8), { toan: 'Toán' }); // thông báo tối chủ nhật 29/11 cho thứ hai 30/11
  assert.match(p[0].body, /cập nhật thời khóa biểu/);
});

test('thời khóa biểu sáng/chiều: buổi không có môn được báo nghỉ trong nhắc và thông báo', () => {
  const data = mk('2026-11-23', { 2: ['toan', 'ly'] });
  data.grades[12].pm = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  const r = T.reminderFor(data, 12, d('2026-11-23', 20)); // tối thứ hai, nhắc ngày thứ ba
  assert.deepStrictEqual(r.sang, ['toan', 'ly']);
  assert.deepStrictEqual(r.chieu, []);
  const p = T.plan(data, d('2026-11-23', 8), { toan: 'Toán', ly: 'Vật lí' });
  const tue = p.find((x) => x.body.includes('Thứ ba'));
  assert.ok(tue.body.includes('Sáng: Toán, Vật lí.'));
  assert.ok(tue.body.includes('Chiều nghỉ.'));
});

test('thời khóa biểu sáng/chiều: lưu cả hai buổi, chỉ có chiều thì sáng báo nghỉ, dữ liệu cũ vẫn đọc được', () => {
  const data = T.normalize(null);
  T.setTimetable(data, 12, { 3: ['toan'] }, d('2026-11-24'), { 3: ['anh'], 4: ['hoa'] });
  const t = data.grades[12];
  assert.deepStrictEqual(T.sessionsOf(t, 3), { s: ['toan'], c: ['anh'] });
  assert.strictEqual(T.sessionText(T.sessionsOf(t, 4), {}), 'Sáng nghỉ. Chiều: hoa.');
  assert.strictEqual(T.sessionText(T.sessionsOf(t, 5), {}), 'Sáng nghỉ. Chiều nghỉ.');
  assert.strictEqual(T.isEmptyTT(t), false);
  const old = T.normalize({ grades: { 12: { week: '2026-11-23', days: { 1: ['toan'] } } } });
  assert.deepStrictEqual(old.grades[12].pm[1], []);
  assert.strictEqual(T.isEmptyTT({ days: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, pm: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] } }), true);
});

test('ngày học kế tiếp: tối Chủ nhật là các môn thứ hai, thứ bảy bỏ qua Chủ nhật', () => {
  const data = mk('2026-11-23', { 1: ['toan', 'x:Ngữ văn'], 3: ['ly'] });
  const sun = T.nextStudyDay(data, 12, d('2026-11-29', 20));
  assert.strictEqual(sun.dayName, 'Thứ hai'); assert.strictEqual(sun.tomorrow, true);
  assert.deepStrictEqual(sun.items, ['toan', 'x:Ngữ văn']);
  assert.strictEqual(sun.stale, true); // Chủ nhật: bảng tuần trước, cần nhập tuần mới
  const sat = T.nextStudyDay(data, 12, d('2026-11-28', 10));
  assert.strictEqual(sat.dayName, 'Thứ hai'); assert.strictEqual(sat.tomorrow, false); assert.strictEqual(sat.stale, false);
  const tue = T.nextStudyDay(data, 12, d('2026-11-24', 10)); // mai thứ tư có Lý
  assert.strictEqual(tue.dayName, 'Thứ tư'); assert.strictEqual(tue.tomorrow, true);
  const wed = T.nextStudyDay(data, 12, d('2026-11-25', 10)); // thứ năm trống, các ngày sau trống, sang thứ hai tuần sau
  assert.strictEqual(wed.dayName, 'Thứ hai'); assert.strictEqual(wed.tomorrow, false);
  assert.strictEqual(T.nextStudyDay(data, 11, d('2026-11-24', 10)), null); // lớp chưa nhập
  assert.strictEqual(T.nextStudyDay(mk('2026-11-23', {}), 12, d('2026-11-24', 10)), null); // bảng rỗng
});

test('môn đã làm bài hôm nay và tiến độ học theo thời khóa biểu', () => {
  const day = d('2026-11-29', 21).getTime();
  const at = [
    { grade: 12, subject: 'toan', t: day - 3600000 },          // hôm nay, đúng lớp
    { grade: 12, subject: 'ly', t: day - 2 * 86400000 },        // hôm kia
    { grade: 11, subject: 'hoa', t: day - 3600000 },            // lớp khác
    { grade: 12, subject: 'toan8', t: day - 1800000 },          // mã có số lớp vẫn quy về toan
  ];
  const st = T.studiedToday(at, 12, new Date(day));
  assert.deepStrictEqual(Array.from(st).sort(), ['toan']);
  const data = mk('2026-11-23', { 1: ['toan', 'ly', 'x:Ngữ văn'] });
  const next = T.nextStudyDay(data, 12, new Date(day));
  assert.deepStrictEqual(T.studyProgress(next, st), { done: 1, total: 2 }); // môn tự gõ không tính
  assert.deepStrictEqual(T.studyProgress(null, st), { done: 0, total: 0 });
});

test('đáp ứng: tối Chủ nhật phải làm bài đủ 4 môn của thứ hai', () => {
  const data = mk('2026-11-30', { 1: ['toan', 'ly', 'hoa', 'sinh'], 2: ['van'] });
  const sun = d('2026-11-29');
  const at = (subject, h) => ({ grade: 12, subject, t: d('2026-11-29', h).getTime() });
  // mới làm 2 môn: còn thiếu hóa, sinh
  let st = T.eveningStatus(data, [at('toan', 18), at('ly', 18)], 12, sun, sun);
  assert.strictEqual(st.ok, false); assert.strictEqual(st.state, 'pending');
  assert.deepStrictEqual(st.missing, ['hoa', 'sinh']); assert.strictEqual(st.need.length, 4);
  // đủ 4 môn (đề có thể đánh số lớp: toan12)
  st = T.eveningStatus(data, [at('toan12', 18), at('ly', 18), at('hoa', 19), at('sinh', 20)], 12, sun, sun);
  assert.strictEqual(st.ok, true); assert.strictEqual(st.state, 'ok');
  // bài làm từ hôm khác không tính cho tối nay
  const old = { grade: 12, subject: 'hoa', t: d('2026-11-28', 18).getTime() };
  assert.deepStrictEqual(T.eveningStatus(data, [old], 12, sun, sun).missing, ['toan', 'ly', 'hoa', 'sinh']);
  // ngày đã qua mà còn thiếu thì bị tính là chưa đáp ứng
  assert.strictEqual(T.eveningStatus(data, [], 12, sun, d('2026-11-30')).state, 'missed');
});

test('đáp ứng: không tính các ngày trước khi nhập bảng; tổng kết 7 buổi tối', () => {
  const data = mk('2026-11-30', { 1: ['toan', 'ly'], 2: ['toan'], 3: ['ly'] });
  data.grades[12].since = '2026-11-30';
  const now = d('2026-12-02', 20); // tối thứ tư, mai thứ năm không có môn
  assert.strictEqual(T.eveningStatus(data, [], 12, d('2026-11-29'), now), null); // trước ngày nhập
  const a = (subject, day) => ({ grade: 12, subject, t: d(day, 19).getTime() });
  const strip = T.weekStrip(data, [a('toan', '2026-11-30'), a('toan', '2026-12-01')], 12, d('2026-12-01', 21));
  // tối 30/11: cần toán (thứ ba) → đủ; tối 01/12: cần lý (thứ tư) → thiếu nhưng còn là hôm nay
  assert.strictEqual(strip.days.length, 7);
  const last = strip.days[6].st; assert.strictEqual(last.state, 'pending'); assert.deepStrictEqual(last.missing, ['ly']);
  assert.strictEqual(strip.days[5].st.ok, true);
  assert.strictEqual(strip.ok, 1); assert.strictEqual(strip.total, 1);
});

test('lưu bảng ghi ngày nhập (since) và thông báo nhắc nói rõ quy tắc đáp ứng', () => {
  const data = T.normalize(null);
  T.setTimetable(data, 12, { 2: ['toan', 'ly'] }, d('2026-11-22'));
  assert.strictEqual(data.grades[12].since, '2026-11-22');
  assert.strictEqual(T.normalize(JSON.parse(JSON.stringify(data))).grades[12].since, '2026-11-22');
  const p = T.plan(data, d('2026-11-22', 8), { toan: 'Toán', ly: 'Vật lí' });
  assert.match(p[0].body, /mới được tính là đáp ứng/);
});
