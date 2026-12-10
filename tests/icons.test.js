const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const I = require('../renderer/icons.js');

test('biểu tượng: đủ cho lớp 6-12, Ôn thi THPT và mọi khóa Kỹ năng ở màn chính', () => {
  for (const g of [6, 7, 8, 9, 10, 11, 12]) assert.ok(I.GRADE[g] && I.P[I.GRADE[g][0]], 'lớp ' + g);
  assert.ok(I.OTHER.thpt && I.P[I.OTHER.thpt[0]]);
  const html = fs.readFileSync(__dirname + '/../renderer/index.html', 'utf8');
  const used = [...html.matchAll(/data-ico="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(new Set(used).size, 11);   // 11 biểu tượng riêng: 8 khóa Kỹ năng (kể cả Định hướng quốc gia), Tư duy tách Scratch/Python, AI đi làm tách 3 thẻ
  assert.ok(used.length >= 8);         // lộ trình theo độ tuổi: Gia sư AI, Tư duy, AI đi làm hiện ở nhiều thẻ
  used.forEach((k) => assert.ok(I.SKILL[k] && I.P[I.SKILL[k][0]], k));
  assert.match(I.svg('cap'), /^<svg[^>]*>.*<\/svg>$/);
  assert.strictEqual(I.badge('grade', 99, null), null);
});

test('màn hình chính mẫu C: 5 cột độ tuổi, 3 thẻ AI đi làm mở đúng AI, 2 thẻ Tư duy mở đúng lộ trình', () => {
  const html = fs.readFileSync(__dirname + '/../renderer/index.html', 'utf8');
  for (const c of ['age-811', 'age-1215', 'age-1618', 'age-sv', 'age-work']) assert.ok(html.includes('age-col ' + c), c);
  for (const ai of ['chatgpt', 'claude', 'gemini']) assert.ok(html.includes('data-open="aiwork" data-ai="' + ai + '"'), ai);
  for (const t of ['k811', 'k1218']) assert.ok(html.includes('data-open="tuduy" data-track="' + t + '"'), t);
  assert.strictEqual((html.match(/data-open="giasu"/g) || []).length, 2);
  const aw = fs.readFileSync(__dirname + '/../renderer/ai-work.js', 'utf8');
  assert.match(aw, /c\.ai && COURSES\.find/);
  const td = fs.readFileSync(__dirname + '/../renderer/tu-duy.js', 'utf8');
  assert.match(td, /c\.track && TRACKS\[c\.track\]/);
});
