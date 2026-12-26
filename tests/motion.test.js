const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const R = path.join(__dirname, '..', 'renderer');
const { tiltAngles } = require('../renderer/motion.js');

test('thẻ nghiêng theo chuột: giữa thẻ thì phẳng, góc thẻ nghiêng tối đa 7 độ', () => {
  assert.deepEqual(tiltAngles(0.5, 0.5), { rx: 0, ry: 0, gx: 50, gy: 50 });
  assert.deepEqual(tiltAngles(1, 0), { rx: 7, ry: 7, gx: 100, gy: 0 });
  assert.deepEqual(tiltAngles(0, 1), { rx: -7, ry: -7, gx: 0, gy: 100 });
  // Con trỏ ra ngoài mép thì vẫn giữ trong giới hạn.
  assert.deepEqual(tiltAngles(2, -1), { rx: 7, ry: 7, gx: 100, gy: 0 });
  assert.equal(tiltAngles(0.75, 0.5, 10).ry, 5);
});

test('index.html nạp motion.css sau styles.css và motion.js trước app.js', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.ok(html.indexOf('href="motion.css"') > html.indexOf('href="styles.css"'));
  const m = html.indexOf('src="motion.js"');
  assert.ok(m > 0 && m < html.indexOf('src="app.js"'));
});

test('hiệu ứng tắt khi máy bật giảm chuyển động', () => {
  const css = fs.readFileSync(path.join(R, 'motion.css'), 'utf8');
  const js = fs.readFileSync(path.join(R, 'motion.js'), 'utf8');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  for (const c of ['.nl-tilt', '.nl-screen-in', '.nl-rise', '.nl-pop', '.nl-shake', '.nl-check']) assert.ok(css.includes(c), c);
  assert.match(js, /prefers-reduced-motion: reduce/);
  // Nghiêng 3D chỉ chạy trên máy có chuột.
  assert.match(js, /\(hover: hover\) and \(pointer: fine\)/);
});

test('giữ ghi chú nguồn Transitions.dev trong motion.css', () => {
  assert.match(fs.readFileSync(path.join(R, 'motion.css'), 'utf8'), /Transitions\.dev/);
});
