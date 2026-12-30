// Cơ chế thi thử dùng chung (renderer/thi-thu.js): đồng hồ theo hạn nộp, lưu bài đang làm, đề trộn, thống kê điểm.
const test = require('node:test');
const assert = require('node:assert/strict');
const TT = require('../renderer/thi-thu.js');

const mem = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };

test('giờ còn lại tính theo hạn nộp, không âm; định dạng mm:ss', () => {
  assert.equal(TT.leftSec(100000, 40000), 60);
  assert.equal(TT.leftSec(100000, 99001), 1);
  assert.equal(TT.leftSec(100000, 200000), 0);
  assert.equal(TT.clockText(3599), '59:59');
  assert.equal(TT.clockText(65), '01:05');
});

test('lưu, đọc, xóa bài đang làm; bài quá hạn hơn 3 ngày bị bỏ', () => {
  const st = mem();
  TT.saveRun('de-1', { started: 1, deadline: 1000, answers: { a: 1 } }, st);
  assert.deepEqual(TT.loadRun('de-1', st, 2000).answers, { a: 1 });
  assert.equal(TT.loadRun('khac', st, 2000), null);
  TT.clearRun('de-1', st);
  assert.equal(TT.loadRun('de-1', st, 2000), null);
  TT.saveRun('cu', { started: 1, deadline: 1000 }, st);
  assert.equal(TT.loadRun('cu', st, 1000 + 4 * 86400000), null);
  assert.deepEqual(TT.readRuns(st), {});
});

test('chia ô: nhóm câu dùng chung bài đọc là một ô; trộn đề giữ nhóm và đánh lại mã câu', () => {
  const q = (id, part, extra) => Object.assign({ id, part, type: 'mcq' }, extra);
  const e1 = [q('a', 1, { lead: 'Bài đọc 1' }), q('b', 1), q('c', 1, { lead: 'Bài đọc 2' }), q('d', 1), q('e', 2)];
  const e2 = [q('A', 1, { lead: 'Bài đọc X' }), q('B', 1), q('C', 1, { lead: 'Bài đọc Y' }), q('D', 1), q('E', 2)];
  assert.deepEqual(TT.slots(e1).map((s) => s.items.length), [2, 2, 1]);
  const pick2 = () => 0.9;
  const m = TT.mixItems([e1, e2], pick2, ['Đề 1', 'Đề 2']);
  assert.deepEqual(m.map((it) => it.id), ['p1q01', 'p1q02', 'p1q03', 'p1q04', 'p2q01']);
  assert.equal(m[0].lead, 'Bài đọc X');
  assert.equal(m[0].src, 'Đề 2');
  assert.equal(e2[0].id, 'A');
  // Ô không cùng dạng với đề đầu thì không lấy từ đề đó.
  const e3 = [q('x', 1), q('y', 1), q('z', 1), q('w', 1), q('v', 2)];
  const m2 = TT.mixItems([e1, e3], pick2);
  assert.equal(m2[0].lead, 'Bài đọc 1');
});

test('thống kê điểm: gần nhất, cao nhất, trung bình 3 lần gần nhất, xu hướng, quy về thang 10', () => {
  assert.equal(TT.stats([]), null);
  const s = TT.stats([{ score: 6 }, { score: 7 }, { score: 5 }, { score: 8 }]);
  assert.deepEqual([s.n, s.last, s.best, s.avg3, s.trend], [4, 8, 8, 6.67, 3]);
  assert.equal(TT.stats([{ score: 5, max: 5 }]).last, 10);
});
