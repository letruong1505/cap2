/* Hộp thoại trong app thay cho window.alert / window.confirm (hộp xám của Windows):
   cùng màu với app, nút bấm to, phím Esc để đóng. Mọi hàm trả về Promise.
   VungDialog.alert(text, opts)   → Promise<void>
   VungDialog.confirm(text, opts) → Promise<boolean>
   VungDialog.choose(text, opts)  → Promise<value của nút đã bấm, hoặc opts.cancelValue khi bấm Esc>
   opts: { title, ok, cancel, danger, buttons: [{ label, value, primary }] } */
(function (root) {
  const queue = [];
  let open = false;

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== false && v != null) n.setAttribute(k, v); });
    kids.forEach((k) => { if (k != null) n.append(k); });
    return n;
  }

  /* Tách đoạn theo dòng trống hoặc xuống dòng để mỗi ý một đoạn. */
  function paras(text) {
    return String(text || '').split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => h('p', {}, s));
  }

  function show(spec) {
    return new Promise((resolve) => { queue.push({ spec, resolve }); pump(); });
  }

  function pump() {
    if (open || !queue.length || !root.document || !document.body) return;
    open = true;
    const { spec, resolve } = queue.shift();
    const before = document.activeElement;
    const back = h('div', { class: 'nl-dlg-back' });
    const box = h('div', { class: 'nl-dlg' + (spec.danger ? ' danger' : ''), role: spec.buttons.length > 1 ? 'alertdialog' : 'dialog', 'aria-modal': 'true' });
    const titleId = 'nl-dlg-t' + Date.now();
    if (spec.title) { box.append(h('h2', { id: titleId }, spec.title)); box.setAttribute('aria-labelledby', titleId); }
    box.append(h('div', { class: 'nl-dlg-text' }, ...paras(spec.text)));
    const row = h('div', { class: 'nl-dlg-actions' });
    let done = false;
    const close = (v) => {
      if (done) return; done = true;
      document.removeEventListener('keydown', onKey, true);
      back.remove(); open = false;
      try { if (before && before.focus && before.isConnected) before.focus(); } catch (e) { /* bỏ qua */ }
      resolve(v);
      pump();
    };
    let primary = null;
    spec.buttons.forEach((b) => {
      const btn = h('button', { type: 'button', class: b.primary ? 'primary' : '' }, b.label);
      btn.addEventListener('click', () => close(b.value));
      row.append(btn);
      if (b.primary || !primary) primary = btn;
    });
    box.append(row);
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(spec.cancelValue); }
      else if (e.key === 'Tab') {
        const bs = Array.from(row.querySelectorAll('button'));
        const i = bs.indexOf(document.activeElement);
        e.preventDefault();
        bs[(i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    back.append(box);
    document.body.append(back);
    if (primary) primary.focus();
  }

  function alert(text, opts) {
    const o = opts || {};
    return show({ text, title: o.title, danger: o.danger, buttons: [{ label: o.ok || 'Đã hiểu', value: undefined, primary: true }], cancelValue: undefined });
  }

  function confirm(text, opts) {
    const o = opts || {};
    return show({
      text, title: o.title, danger: o.danger, cancelValue: false,
      buttons: [{ label: o.cancel || 'Để sau', value: false }, { label: o.ok || 'Đồng ý', value: true, primary: true }],
    });
  }

  function choose(text, opts) {
    const o = opts || {};
    return show({ text, title: o.title, danger: o.danger, buttons: o.buttons || [], cancelValue: o.cancelValue });
  }

  const api = { alert, confirm, choose };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VungDialog = api;
})(typeof window !== 'undefined' ? window : globalThis);
