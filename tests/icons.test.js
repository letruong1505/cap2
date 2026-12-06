const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const I = require('../renderer/icons.js');

test('biểu tượng: đủ cho lớp 6-12, Ôn thi THPT và mọi khóa Kỹ năng ở màn chính', () => {
  for (const g of [6, 7, 8, 9, 10, 11, 12]) assert.ok(I.GRADE[g] && I.P[I.GRADE[g][0]], 'lớp ' + g);
  assert.ok(I.OTHER.thpt && I.P[I.OTHER.thpt[0]]);
  const html = fs.readFileSync(__dirname + '/../renderer/index.html', 'utf8');
  const used = [...html.matchAll(/data-ico="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(used.length, 8);
  used.forEach((k) => assert.ok(I.SKILL[k] && I.P[I.SKILL[k][0]], k));
  assert.match(I.svg('cap'), /^<svg[^>]*>.*<\/svg>$/);
  assert.strictEqual(I.badge('grade', 99, null), null);
});
