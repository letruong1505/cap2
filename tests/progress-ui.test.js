const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* DOM tối giản: đủ cho hàm h() của progress-ui.js (createElement, setAttribute, append, textContent). */
function fakeDocument() {
  class Node {
    constructor(tag) { this.tagName = tag.toUpperCase(); this.attrs = {}; this.childNodes = []; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    append(...xs) { xs.forEach((x) => this.childNodes.push(x instanceof Node ? x : { text: String(x) })); }
    get textContent() { return this.childNodes.map((c) => (c instanceof Node ? c.textContent : c.text)).join(''); }
    get children() { return this.childNodes.filter((c) => c instanceof Node); }
  }
  return { createElement: (t) => new Node(t), getElementById: () => null };
}

function loadUI() {
  const window = { VungProgress: {}, localStorage: null };
  const ctx = { window, document: fakeDocument(), console };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'renderer', 'progress-ui.js'), 'utf8'), ctx);
  return window.VungProgressUI;
}

test('báo cáo: mục "Môn chưa đạt" liệt kê tên môn, không hiện [object HTMLLIElement]', () => {
  const ui = loadUI();
  const box = ui.failBox({ subjects: [
    { subject: 'anh', grade: 8, total: 41, pct: 78, need: 80, passed: false },
    { subject: 'lich-su', grade: 8, total: 28, pct: 100, need: 80, passed: true },
    { subject: 'toan', grade: 8, total: 10, pct: 50, need: 80, passed: false },
  ] });
  const ul = box.children.find((c) => c.tagName === 'UL');
  assert.ok(ul, 'có danh sách môn');
  assert.deepStrictEqual(ul.children.map((li) => li.textContent), [
    'Tiếng Anh lớp 8: 78% đúng, ngưỡng 80%',
    'Toán lớp 8: 50% đúng, ngưỡng 80%',
  ]);
  assert.ok(!/\[object /.test(box.textContent), box.textContent);
});

test('báo cáo: không có môn chưa đạt thì không hiện mục', () => {
  const ui = loadUI();
  assert.strictEqual(ui.failBox({ subjects: [{ subject: 'anh', grade: 8, total: 5, pct: 90, need: 80, passed: true }] }), null);
});
