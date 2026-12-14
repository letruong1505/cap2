const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// App học không dùng hộp xám của Windows (window.alert / confirm / prompt): dùng VungDialog trong dialog.js.
test('renderer không gọi alert/confirm/prompt của trình duyệt', () => {
  const dir = path.join(__dirname, '..', 'renderer');
  const bad = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.js') || f === 'dialog.js') continue;
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    src.split('\n').forEach((line, i) => {
      if (/(^|[^.\w])(window\.)?(alert|confirm|prompt)\s*\(/.test(line) && !/VungDialog\.(alert|confirm)/.test(line)) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('index.html nạp dialog.js trước các màn hình dùng nó', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'index.html'), 'utf8');
  const i = html.indexOf('src="dialog.js"');
  assert.ok(i > 0);
  for (const f of ['progress-ui.js', 'he-mien-dich-so.js', 'exam.js', 'app.js']) assert.ok(html.indexOf(`src="${f}"`) > i, f);
});
