const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../renderer/trial-offer');

const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
const lic = (status = 'ok', exp = '2026-11-30') => ({ status, trial: true, expiresOn: exp });
// Đăng ký 27/11 → hạn 30/11
const att = (t, subject, correct, total) => ({ t, subject, grade: 9, correct, total });

test('giai đoạn: còn 3 ngày, 1 ngày, ngày cuối, hết hạn; khóa mua hoặc không phải dùng thử thì không nhắc', () => {
  assert.deepEqual(T.stage(lic(), at(2026, 11, 27, 22)), { stage: 'active', left: 3 });
  assert.deepEqual(T.stage(lic(), at(2026, 11, 29)), { stage: 'active', left: 1 });
  assert.deepEqual(T.stage(lic(), at(2026, 11, 30, 23)), { stage: 'last', left: 0 });
  assert.equal(T.stage(lic('expired'), at(2026, 12, 1)).stage, 'ended');
  assert.equal(T.stage({ status: 'ok', expiresOn: 'never' }, at(2026, 11, 28)).stage, 'none');
  assert.equal(T.stage({ status: 'ok', trial: undefined, expiresOn: '2026-11-30' }, at(2026, 11, 28)).stage, 'none');
  assert.equal(T.stage({ status: 'missing' }).stage, 'none');
  assert.equal(T.stage({ status: 'revoked', trial: true, expiresOn: '2026-11-30' }).stage, 'none');
});

test('tổng kết: chỉ tính bài làm từ ngày đăng ký, đếm số ngày học và tìm môn yếu', () => {
  const a = [
    att(at(2026, 11, 26), 'toan', 0, 50),               // trước dùng thử: bỏ
    att(at(2026, 11, 27), 'toan', 9, 10), att(at(2026, 11, 27, 15), 'toan', 8, 10),
    att(at(2026, 11, 28), 'ly', 4, 10), att(at(2026, 11, 28), 'anh', 5, 5),
    att(at(2026, 11, 29), 'ly', 5, 10), att(at(2026, 11, 29), 'sinh', 2, 3),
  ];
  const s = T.summary(a, lic(), at(2026, 12, 1));
  assert.deepEqual([s.questions, s.correct, s.pct, s.days], [48, 33, 69, 3]);
  assert.deepEqual(s.weak, { subject: 'ly', name: 'Vật lí', pct: 45 });
  assert.equal(T.summary([att(at(2026, 11, 27), 'toan', 9, 10)], lic()).weak, null); // đúng cao: không nêu môn yếu
  assert.equal(T.summary([], lic()).questions, 0);
});

test('nội dung nhắc theo giai đoạn', () => {
  const a = [att(at(2026, 11, 28), 'toan', 7, 10), att(at(2026, 11, 28), 'ly', 3, 10)];
  let m = T.message(lic(), a, at(2026, 11, 28));
  assert.equal(m.stage, 'active'); assert.match(m.title, /còn 2 ngày/); assert.match(m.lines[0], /20 câu.*1 ngày.*50%/); assert.match(m.lines[1], /Vật lí/);
  m = T.message(lic(), a, at(2026, 11, 30));
  assert.equal(m.stage, 'last'); assert.match(m.title, /cuối cùng/);
  m = T.message(lic('expired'), a, at(2026, 12, 1));
  assert.equal(m.stage, 'ended'); assert.match(m.lines.join(' '), /Zalo 0968 646 853/); assert.match(m.buy, /Mua/);
  assert.match(T.message(lic(), [], at(2026, 11, 28)).lines[0], /chưa làm câu nào/);
  assert.equal(T.message({ status: 'ok', expiresOn: 'never' }, a), null);
});

test('ẩn nhắc: mỗi giai đoạn một lần mỗi ngày', () => {
  assert.equal(T.dismissKey('active', at(2026, 11, 28)), T.dismissKey('active', at(2026, 11, 28, 20)));
  assert.notEqual(T.dismissKey('active', at(2026, 11, 28)), T.dismissKey('active', at(2026, 11, 29)));
  assert.notEqual(T.dismissKey('active', at(2026, 11, 28)), T.dismissKey('last', at(2026, 11, 28)));
});

test('dòng ưu đãi: hiện % giảm và hạn; hết hạn hoặc không đủ điều kiện thì không hiện', () => {
  const now = at(2026, 12, 1, 1);
  const offer = { eligible: true, percent: 25, until: new Date(at(2026, 12, 3, 0)).toISOString() };
  const t = T.offerLine(offer, now);
  assert.match(t, /giảm 25%.*00:00 ngày 03\/12.*còn 47 giờ/);
  assert.equal(T.offerLine(offer, at(2026, 12, 3, 1)), null);
  assert.equal(T.offerLine({ eligible: false }, now), null);
  assert.equal(T.offerLine(null, now), null);
});
