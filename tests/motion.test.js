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

const splash = require('../renderer/splash-start.js');

test('màn hình chào: lần đầu trong ngày chạy đủ, các lần sau chạy ngắn', () => {
  assert.equal(splash.durationFor('', '2026-12-27'), splash.FULL);
  assert.equal(splash.durationFor('2026-12-26', '2026-12-27'), splash.FULL);
  assert.equal(splash.durationFor('2026-12-27', '2026-12-27'), splash.SHORT);
  assert.ok(splash.SHORT < splash.FULL && splash.FULL <= 12 && splash.SHORT >= 5);
});

test('màn hình chào: tên sản phẩm in đậm phần sau "Nam Linh" và thoát ký tự HTML', () => {
  assert.equal(splash.titleHtml('Nam Linh Educenter'), 'Nam Linh <b>Educenter</b>');
  assert.equal(splash.titleHtml('Giáo trình <THCS>'), 'Giáo trình &lt;THCS&gt;');
  assert.equal(splash.titleHtml(''), 'Nam Linh <b>Educenter</b>');
});

test('màn hình chào: nạp splash3d.js rồi splash-start.js trước app.js; có nguồn và giấy phép three.js', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const a = html.indexOf('src="splash3d.js"'), b = html.indexOf('src="splash-start.js"'), c = html.indexOf('src="app.js"');
  assert.ok(a > 0 && a < b && b < c);
  const bundle = fs.readFileSync(path.join(R, 'splash3d.js'), 'utf8');
  assert.match(bundle, /NLSplash3D/);
  assert.match(bundle, /SPDX-License-Identifier: MIT/);
  const src = fs.readFileSync(path.join(__dirname, '..', 'tools', 'splash3d', 'splash3d.src.js'), 'utf8');
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /Bỏ qua/);
  // Đồng hồ theo khung hình, không theo giờ thật: app nạp nặng không làm cảnh tắt sớm.
  assert.match(src, /t \+= dt > 0\.1 \? 1 \/ 30 : dt;/);
  // Máy rất yếu: cảnh tự tắt sau tối đa 14 giây giờ thật.
  assert.match(src, /const MAX_WALL = 14;/);
  assert.match(src, /\(now - start\) \/ 1000 >= MAX_WALL/);
  const start = fs.readFileSync(path.join(R, 'splash-start.js'), 'utf8');
  assert.match(start, /getElementById\('brand'\)/);
  // Câu nói của Bác lấy từ màn hình chính và đưa vào cảnh chào.
  assert.match(start, /#launch \.quote p/);
  assert.match(src, /nl-sp-quote/);
  // Chữ cuối câu nói không xuống hàng một mình: chia dòng đều và ba từ cuối đi liền.
  assert.match(src, /text-wrap:balance/);
  assert.match(src, /const tail = words\.length > 4 \? 3 : 1;/);
});

test('địa chỉ website namlinh.com.vn hiện trên cảnh chào, thanh trên cùng và cuối trang chính', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.equal((html.match(/href="https:\/\/namlinh\.com\.vn" target="_blank" rel="noopener"/g) || []).length, 2);
  const src = fs.readFileSync(path.join(__dirname, '..', 'tools', 'splash3d', 'splash3d.src.js'), 'utf8');
  assert.match(src, /site: 'https:\/\/namlinh\.com\.vn'/);
  assert.match(fs.readFileSync(path.join(R, 'splash3d.js'), 'utf8'), /namlinh\.com\.vn/);
});
