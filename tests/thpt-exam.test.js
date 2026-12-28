// Kiểm thử dữ liệu Ôn thi THPT: môn thi, cấu trúc đề, tổ hợp thi → khối, nội dung ôn từng môn.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../renderer/thpt-exam-data.js');
const C = require('../renderer/thpt-content.js');

const IDS = D.ELECTIVES.map((e) => e.id);

test('có 10 môn tự chọn, mã không trùng, Công nghệ hai định hướng không chọn cùng nhau', () => {
  assert.equal(D.ELECTIVES.length, 10);
  assert.equal(new Set(IDS).size, 10);
  assert.equal(D.validPair(['TECH', 'AGRI']), false);
  assert.equal(D.validPair(['PH', 'PH']), false);
  assert.equal(D.validPair(['PH', 'CH']), true);
});

test('đề trắc nghiệm mỗi môn đủ 10 điểm, đúng số câu theo định dạng từ 2025', () => {
  for (const [id, s] of Object.entries(D.SUBJECTS)) {
    if (s.essay) { assert.equal(id, 'VA'); assert.equal(s.minutes, 120); continue; }
    const total = D.partMax(id).reduce((a, b) => a + b, 0);
    assert.equal(Math.round(total * 100) / 100, 10, id);
  }
  assert.deepEqual(D.SUBJECTS.TO.parts.map((p) => p[0]), [12, 4, 6]);
  assert.equal(D.SUBJECTS.TO.minutes, 90);
  for (const id of ['PH', 'CH', 'BI', 'DI']) assert.deepEqual(D.SUBJECTS[id].parts.map((p) => p[0]), [18, 4, 6], id);
  for (const id of ['LI', 'GDKT', 'IT', 'TECH', 'AGRI']) assert.deepEqual(D.SUBJECTS[id].parts.map((p) => p[0]), [24, 4, 0], id);
  assert.deepEqual(D.SUBJECTS.EN.parts.map((p) => p[0]), [40, 0, 0]);
});

test('mỗi khối gồm 3 môn khác nhau có trong kỳ thi, mã dạng chữ + 2 số', () => {
  for (const [k, ms] of Object.entries(D.KHOI)) {
    assert.match(k, /^[A-DXY]\d{2}$/, k);
    assert.equal(ms.length, 3, k);
    assert.equal(new Set(ms).size, 3, k);
    for (const m of ms) assert.ok(m === 'TO' || m === 'VA' || IDS.includes(m), `${k}: ${m}`);
  }
});

test('44 tổ hợp thi hợp lệ, mỗi bộ 3 trong 4 môn thi đều có ít nhất một mã khối', () => {
  const all = D.allCombos();
  assert.equal(all.length, 44);
  for (const c of all) {
    const four = ['TO', 'VA', ...c.ids];
    for (let skip = 0; skip < 4; skip += 1) {
      const three = four.filter((_, i) => i !== skip).sort().join('|');
      assert.ok(c.khoi.some((k) => [...D.KHOI[k]].sort().join('|') === three), `${c.ids.join('+')}: thiếu khối cho ${three}`);
    }
  }
});

test('khoiFor không phụ thuộc thứ tự chọn, trả null khi chưa đủ hoặc không hợp lệ', () => {
  assert.deepEqual(D.khoiFor(['PH', 'CH']), D.khoiFor(['CH', 'PH']));
  assert.deepEqual(D.khoiFor(['CH', 'PH']).sort(), ['A00', 'C01', 'C02', 'C05']);
  assert.deepEqual(D.khoiFor(['EN', 'IT']).sort(), ['D01', 'X02', 'X26', 'X79']);
  assert.equal(D.khoiFor(['PH']), null);
  assert.equal(D.khoiFor(['TECH', 'AGRI']), null);
});

test('mốc kỳ thi có năm 2027', () => {
  assert.ok(D.YEARS.some((y) => y.years === '2027'));
});

test('nội dung ôn: đủ 12 môn, mỗi môn có chủ đề, dạng câu, lỗi hay gặp, kĩ năng tự đánh giá', () => {
  for (const id of Object.keys(D.SUBJECTS)) {
    const g = C.GUIDES[id];
    assert.ok(g, id);
    assert.ok(g.goal && g.scope, id);
    assert.ok(g.topics.length >= 2 && g.topics.every((t) => t.name && t.points.length), id);
    assert.ok(g.dang.length >= 2 && g.dang.every((d) => d.length === 2), id);
    assert.ok(g.mistakes.length >= 2 && g.skills.length >= 3, id);
    assert.ok(C.timingFor(id).length >= 3, id);
  }
  assert.equal(C.ROADMAP.length, 4);
  assert.equal(C.WEEK.length, 7);
});

test('nội dung dùng chung cả nước: không gắn riêng tỉnh nào', () => {
  const text = JSON.stringify([C, D.YEARS]);
  for (const w of ['Nghệ An', 'Hà Nội', 'TP.HCM']) assert.ok(!text.includes(w), w);
});

test('khóa Ôn thi THPT bán riêng 555.000 đ, có gói nội dung riêng, app nạp bộ đề trước phần đề thi', () => {
  const fs = require('fs');
  const path = require('path');
  const cat = require('../renderer/catalog.js');
  const c = cat.byId['on-thi-thpt'];
  assert.equal(c.price, 555000);
  assert.equal(c.grade, undefined); // là khóa, không phải lớp: không mở bài Lớp 12
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.ok(read('renderer/course-loader.js').includes("'on-thi-thpt'"));
  assert.ok(read('worker/src/pack.js').includes("'on-thi-thpt'"));
  assert.ok(read('tools/build-ota.js').includes("'thpt-de-bank.js'"));
  assert.ok(require('../tools/build-packs.js').COURSES.some((x) => x.id === 'on-thi-thpt' && x.file === 'thpt-de-bank.js'));
  const idx = read('renderer/index.html');
  assert.ok(idx.indexOf('thpt-de-bank.js') > 0 && idx.indexOf('thpt-de-bank.js') < idx.indexOf('thpt-exam.js'));
  assert.ok(require('../renderer/covers.js').coverFor('on-thi-thpt'));
});
