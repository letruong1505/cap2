const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../renderer/mathtext.js');

const show = (s) => M.split(s).map((p) => (p.t === 'frac' ? `[${p.num}|${p.den}]` : p.v)).join('');

test('phân số thường và phân số có ngoặc', () => {
  assert.equal(show('Tính 1/2, 2/3 và 3/4.'), 'Tính [1|2], [2|3] và [3|4].');
  assert.equal(show('(x + 2)/(x − 2) − 1/x = 2/(x(x − 2))'), '[x + 2|x − 2] − [1|x] = [2|x(x − 2)]');
  assert.equal(show('−1/2 + (3/2)²'), '−[1|2] + ([3|2])²');
  assert.equal(show('(x + 1)³/3'), '[(x + 1)³|3]');
  assert.equal(show('√2/2 và π/6'), '[√2|2] và [π|6]');
  assert.equal(show('1/√(x + 1)'), '[1|√(x + 1)]');
  assert.equal(show('sin(x)/cos(x)'), '[sin(x)|cos(x)]');
  assert.equal(show('AM/AB = 1/3'), '[AM|AB] = [1|3]');
  assert.equal(show('v = s/t'), 'v = [s|t]');
  assert.equal(show('C = 0,5/2'), 'C = [0,5|2]');
});

test('phân số lồng nhau lấy phân số ngoài cùng', () => {
  assert.equal(show('(1/2 + x)/3'), '[1/2 + x|3]');
});

test('không đổi đơn vị, ngày tháng, chữ và công thức hóa học', () => {
  for (const s of ['60 km/h', '5 m/s²', 'M = 98 g/mol', 'J/(kg·K)', 'ngày 2/9/1945', 'tháng 12/2026', 'giá 50.000đ/kg',
    'Đúng/Sai', 'và/hoặc', 'AgNO₃/NH₃', 'Fe²⁺/Fe', 'Input/Output', 'figures/bt1.svg', 'http://a.b/c', 'a / b']) {
    assert.ok(!M.hasFrac(s), s);
  }
});

test('chữ không có dấu gạch chéo giữ nguyên', () => {
  assert.deepEqual(M.split('x + 1'), [{ t: 'text', v: 'x + 1' }]);
  assert.deepEqual(M.split(''), [{ t: 'text', v: '' }]);
});
