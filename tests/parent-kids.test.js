const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* DOM tối giản cho parent/children.js: phần tử, sự kiện click/change, replaceChildren, textContent. */
function fakeDocument() {
  class Node {
    constructor(tag) { this.nodeType = 1; this.tagName = tag.toUpperCase(); this.attrs = {}; this.childNodes = []; this.handlers = {}; this.value = ''; }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'value') this.value = String(v); }
    addEventListener(t, f) { (this.handlers[t] = this.handlers[t] || []).push(f); }
    fire(t) { return Promise.all((this.handlers[t] || []).map((f) => f({ target: this }))); }
    append(...xs) { xs.forEach((x) => this.childNodes.push(x instanceof Node ? x : { text: String(x) })); }
    replaceChildren(...xs) { this.childNodes = []; this.append(...xs); }
    set textContent(v) { this.childNodes = [{ text: String(v) }]; }
    get textContent() { return this.childNodes.map((c) => (c instanceof Node ? c.textContent : c.text)).join(''); }
    get children() { return this.childNodes.filter((c) => c instanceof Node); }
    all() { return this.children.flatMap((c) => [c, ...c.all()]); }
  }
  return { createElement: (t) => new Node(t), createTextNode: (t) => { const n = new Node('#text'); n.childNodes = [{ text: String(t) }]; return n; }, getElementById: () => null };
}
function store() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
const tick = () => new Promise((r) => setTimeout(r, 0));

function load(server) {
  const calls = [];
  const window = { localStorage: store(), vungBai: { children: async (x) => { calls.push(x); return server(x); } } };
  const document = fakeDocument();
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'parent', 'children.js'), 'utf8'), { window, document, console, navigator: {} });
  return { K: window.ParentKids, window, document, calls };
}
const DATA = {
  releaseDays: 30,
  children: [{ cid: 'C1', name: 'Bé An', ccode: 'ANAN2345' }, { cid: 'C2', name: 'Bé Bình', ccode: 'BINH2345' }],
  orders: [
    { code: 'AAA111', items: ['Văn hóa lớp 6'], cid: 'C1', family: true, slots: { win: { machine: 'B6F5-AB86-A5A1', lastSeen: '2026-12-26T10:00:00Z', nextRelease: null }, android: null } },
    { code: 'BBB222', items: ['Văn hóa lớp 9'], cid: null, family: false, slots: { win: { machine: 'C6F5-AB86-0000', lastSeen: null, nextRelease: '2027-01-20T00:00:00Z' }, android: null } },
  ],
};

test('Các con và máy: chưa có mã đơn thì hỏi mã đơn + số điện thoại, nhập xong thì tải danh sách', async () => {
  const { K, document, calls, window } = load(async () => ({ ok: true, data: DATA }));
  const body = document.createElement('div');
  await K.open(body);
  assert.match(body.textContent, /Nhập mã của một đơn đã mua/);
  const [code, phone] = body.all().filter((n) => n.tagName === 'INPUT');
  code.value = 'nl-aaa111'; phone.value = '0912 345 678';
  await body.all().find((n) => n.tagName === 'BUTTON' && n.textContent === 'Tiếp tục').fire('click'); await tick();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(calls[0])), { code: 'AAA111', phone: '0912345678', action: 'list' });
  assert.match(body.textContent, /Mã của con: ANAN2345/);
  assert.match(body.textContent, /Đơn chưa gán cho con nào/);
  assert.match(body.textContent, /gỡ tiếp được từ/);
  // Danh sách con được lưu để màn mua và màn xem dùng ngay.
  assert.deepStrictEqual(JSON.parse(window.localStorage.getItem('nl-parent-kids')).children.map((k) => k.ccode), ['ANAN2345', 'BINH2345']);
});

test('Các con và máy: gỡ máy phải bấm xác nhận lần hai rồi mới gửi lệnh', async () => {
  const { K, document, calls, window } = load(async () => ({ ok: true, data: DATA }));
  window.localStorage.setItem('vungbai.parentview.v1', JSON.stringify({ code: 'AAA111', phone: '0912345678' }));
  const body = document.createElement('div');
  await K.open(body);
  const btn = body.all().find((n) => n.tagName === 'BUTTON' && n.textContent === 'Gỡ máy này');
  assert.ok(btn);
  await btn.fire('click');
  assert.strictEqual(calls.length, 1, 'chưa gửi gì khi mới bấm lần đầu');
  await body.all().find((n) => n.tagName === 'BUTTON' && n.textContent === 'Xác nhận').fire('click'); await tick();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(calls[1])), { code: 'AAA111', phone: '0912345678', action: 'release', order: 'AAA111', platform: 'win', machine: 'B6F5-AB86-A5A1' });
});

test('chọn con: ô chọn có "Tất cả các con", đổi con thì lưu lựa chọn; con đã xóa thì về tất cả', () => {
  const { K, window } = load(async () => ({ ok: true, data: DATA }));
  K.remember('0912345678', DATA.children);
  let changed = null;
  const box = K.chooser(null, (v) => { changed = v; });
  const sel = box.all().find((n) => n.tagName === 'SELECT');
  assert.deepStrictEqual(sel.children.map((o) => o.textContent), ['Tất cả các con', 'Bé An', 'Bé Bình']);
  sel.value = 'C2'; sel.fire('change');
  assert.strictEqual(changed, 'C2'); assert.strictEqual(K.selected(), 'C2');
  K.remember('0912345678', [DATA.children[0]]);
  assert.strictEqual(K.selected(), '');
  // Danh sách từ màn xem không có mã của con: giữ mã đã lưu.
  K.remember('0912345678', [{ cid: 'C1', name: 'An' }]);
  assert.strictEqual(K.cached().children[0].ccode, 'ANAN2345');
  assert.strictEqual(K.chooser([], null), null);
  assert.ok(window);
});

test('Thêm đơn khác: nhập mã đơn + số điện thoại khác thì gửi lệnh gắn; số đã gắn có nút bỏ gắn', async () => {
  const data = Object.assign({}, DATA, { linked: [{ id: '0987654321', tail: '…321' }] });
  const { K, document, calls, window } = load(async () => ({ ok: true, data }));
  window.localStorage.setItem('vungbai.parentview.v1', JSON.stringify({ code: 'AAA111', phone: '0912345678' }));
  const body = document.createElement('div');
  await K.open(body);
  assert.match(body.textContent, /Đã gắn số …321/);
  const ins = body.all().filter((n) => n.tagName === 'INPUT' && /Mã đơn mua bằng số khác|Số điện thoại của đơn đó/.test(n.attrs['aria-label'] || ''));
  ins[0].value = 'nl-ccc333'; ins[1].value = '0987.654.321';
  await body.all().find((n) => n.tagName === 'BUTTON' && n.textContent === 'Thêm đơn').fire('click'); await tick();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(calls[1])), { code: 'AAA111', phone: '0912345678', action: 'link', linkCode: 'CCC333', linkPhone: '0987654321' });
});
