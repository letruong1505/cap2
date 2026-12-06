const test = require('node:test');
const assert = require('node:assert');
const C = require('../renderer/covers.js');
const cat = require('../renderer/catalog.js');

test('ảnh nền: tra theo mã khóa, kể cả hậu tố, Giáo trình Văn hóa thì không có', () => {
  assert.strictEqual(C.baseOf('gia-su-ai'), 'gia-su-ai');
  assert.strictEqual(C.baseOf('ai-nguoi-di-lam-claude'), 'ai-nguoi-di-lam');
  assert.strictEqual(C.baseOf('tu-duy-lap-trinh-python'), 'tu-duy-lap-trinh');
  assert.strictEqual(C.baseOf('van-hoa-9'), '');
  assert.strictEqual(C.coverFor('van-hoa-9'), '');
  assert.match(C.coverFor('ranh-gioi-so'), /^data:image\/svg\+xml;charset=utf-8,/);
});

test('ảnh nền: mọi khóa Kỹ năng trong danh mục đều có ảnh, ảnh là SVG hợp lệ', () => {
  const skill = cat.GROUPS.filter((g) => g.group !== 'Giáo trình Văn hóa').flatMap((g) => g.items);
  skill.forEach((x) => assert.ok(C.coverFor(x.id), 'thiếu ảnh cho ' + x.id));
  C.ids.forEach((id) => {
    const svg = decodeURIComponent(C.coverFor(id).split(',').slice(1).join(','));
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1280 720">/);
    assert.ok(svg.endsWith('</svg>') && !/<script|onload|href=/i.test(svg), id);
  });
  assert.ok(C.ids.includes('hoc-tieng-anh-ai')); // sẵn cho khóa mới
});
