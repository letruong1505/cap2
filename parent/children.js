// Phụ huynh nhiều con, nhiều máy: mỗi con một hồ sơ và một "mã của con". Máy tính, điện thoại của con nhập mã này
// (cùng ô "mã gia đình" trên app học) để chỉ nhận khóa của chính con đó. Ở đây phụ huynh thêm con, gán đơn cho con,
// xem máy nào đang giữ chỗ của từng đơn và gỡ máy cũ khi con đổi máy. Chọn con ở đây thì báo cáo chỉ tính riêng con đó.
(function () {
  'use strict';
  const PV_KEY = 'vungbai.parentview.v1'; // mã đơn + số điện thoại (dùng chung với "Xem con học")
  const KIDS_KEY = 'nl-parent-kids'; // { phone, children: [{ cid, name, ccode }] } bản lưu gần nhất để hiện ngay khi chưa có mạng
  const SEL_KEY = 'nl-parent-child'; // con đang chọn ('' = tất cả các con)
  const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
  const load = (k) => { try { return JSON.parse(ls().getItem(k) || 'null'); } catch (e) { return null; } };
  const save = (k, v) => { try { v == null ? ls().removeItem(k) : ls().setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const creds = () => { const v = load(PV_KEY); return v && v.code && v.phone ? v : null; };
  const cached = () => load(KIDS_KEY) || { phone: '', children: [] };
  const remember = (phone, children) => {
    const old = cached(); const codeOf = (cid) => ((old.phone === phone && old.children.find((k) => k.cid === cid)) || {}).ccode || '';
    save(KIDS_KEY, { phone, children: (children || []).map((c) => ({ cid: c.cid, name: c.name, ccode: c.ccode || codeOf(c.cid) })) });
    const s = selected(); if (s && !(children || []).some((c) => c.cid === s)) select('');
  };
  function selected() { try { return ls().getItem(SEL_KEY) || ''; } catch (e) { return ''; } }
  function select(cid) { try { cid ? ls().setItem(SEL_KEY, cid) : ls().removeItem(SEL_KEY); } catch (e) { /* bỏ qua */ } }
  const dmy = (t) => { if (!t) return ''; const d = new Date(t); return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
  const PLAT = { win: 'Máy tính', android: 'Điện thoại' };

  /* Ô chọn con dùng ở các màn xem (báo cáo, môn cần ôn lại, định hướng). Không có hồ sơ con thì không hiện gì. */
  function chooser(list, onChange) {
    const kids = list || cached().children;
    if (!kids || !kids.length) return null;
    const cur = selected();
    const sel = h('select', { 'aria-label': 'Chọn con' }, h('option', { value: '' }, 'Tất cả các con'), ...kids.map((k) => h('option', { value: k.cid, selected: k.cid === cur }, k.name)));
    sel.addEventListener('change', () => { select(sel.value); if (onChange) onChange(sel.value); });
    return h('div', { class: 'rep-ctl kid-pick' }, h('label', {}, 'Con ', sel));
  }

  function credsForm(body, notice, onDone) {
    const code = h('input', { type: 'text', maxlength: '14', placeholder: 'Mã đơn, ví dụ 3KAHFK', autocomplete: 'off', 'aria-label': 'Mã đơn' });
    const phone = h('input', { type: 'tel', maxlength: '14', placeholder: 'Số điện thoại đã mua', autocomplete: 'off', 'aria-label': 'Số điện thoại đã mua' });
    const msg = h('p', { class: 'meta', role: 'status' }, notice || '');
    const go = h('button', { type: 'button', class: 'primary' }, 'Tiếp tục');
    go.addEventListener('click', () => {
      const c = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^NL(?=[A-Z0-9]{6}$)/, '');
      const p = phone.value.replace(/[\s.\-]/g, '');
      if (!/^[A-Z0-9]{6}$/.test(c) || !/^(0|\+84)\d{9}$/.test(p)) { msg.textContent = 'Kiểm tra lại mã đơn (6 ký tự) và số điện thoại.'; return; }
      save(PV_KEY, { code: c, phone: p }); onDone();
    });
    body.append(h('p', { class: 'meta' }, 'Nhập mã của một đơn đã mua và số điện thoại đã dùng khi mua. Các đơn khác cùng số điện thoại sẽ tự hiện ra.'),
      h('div', { class: 'license-form' }, code, phone, go), msg);
  }

  async function call(x) {
    const c = creds();
    const r = await window.vungBai.children(Object.assign({ code: c.code, phone: c.phone }, x));
    if (r.ok) remember(c.phone, r.data.children);
    return r;
  }

  function copyBtn(text) {
    const msg = h('span', { class: 'meta', 'aria-live': 'polite' });
    const b = h('button', { type: 'button', class: 'ghost', onclick: async () => {
      try { await navigator.clipboard.writeText(text); msg.textContent = ' Đã sao chép.'; } catch (e) { msg.textContent = ' Không sao chép được, hãy chép tay.'; }
    } }, 'Sao chép mã');
    return h('span', {}, b, msg);
  }

  // Nút cần xác nhận lần hai (không dùng hộp thoại của hệ thống): bấm lần đầu hiện hàng "Xác nhận / Thôi".
  function confirmBtn(label, question, run, cls) {
    const box = h('span', {});
    const first = h('button', { type: 'button', class: cls || 'ghost' }, label);
    first.addEventListener('click', () => {
      box.replaceChildren(h('span', { class: 'meta' }, question + ' '),
        h('button', { type: 'button', class: 'primary', onclick: run }, 'Xác nhận'), ' ',
        h('button', { type: 'button', class: 'ghost', onclick: () => box.replaceChildren(first) }, 'Thôi'));
    });
    box.append(first);
    return box;
  }

  function render(body, data, msgText) {
    body.replaceChildren(h('h1', {}, 'Các con và máy'));
    const msg = h('p', { class: 'meta', role: 'status' }, msgText || '');
    const act = async (x, okText) => {
      msg.textContent = 'Đang lưu...';
      const r = await call(x);
      if (!r.ok) { msg.textContent = r.offline ? 'Không có mạng. Thử lại sau.' : (r.error || 'Không lưu được.'); return; }
      render(body, r.data, okText);
    };
    body.append(h('p', { class: 'meta' }, 'Mỗi con có một mã riêng. Trên máy tính và điện thoại của con, mở app Nam Linh Educenter, vào phần bản quyền, ô "Phụ huynh mua cho con?", nhập mã của con đó một lần. Máy của con chỉ nhận các khóa đã gán cho con. Mỗi đơn dùng cho 1 máy tính và 1 điện thoại.'));

    const byKid = (cid) => data.orders.filter((o) => o.cid === cid);
    const slotLine = (o, p) => {
      const s = o.slots[p];
      if (!s) return h('li', {}, PLAT[p] + ': chưa có máy nào nhận.');
      const seen = s.lastSeen ? ' · mở app có mạng lần cuối ' + dmy(s.lastSeen) : '';
      const li = h('li', {}, PLAT[p] + ': ' + s.machine + seen + ' ');
      if (s.nextRelease) li.append(h('span', { class: 'meta' }, '(vừa gỡ máy, gỡ tiếp được từ ' + dmy(s.nextRelease) + ')'));
      else li.append(confirmBtn('Gỡ máy này', 'Máy ' + s.machine + ' sẽ mất khóa của đơn này khi mở app có mạng; sau đó máy mới của con nhập mã của con để nhận. Mỗi chỗ gỡ được 1 lần trong ' + data.releaseDays + ' ngày.',
        () => act({ action: 'release', order: o.code, platform: p, machine: s.machine }, 'Đã gỡ máy ' + s.machine + '. Máy mới của con nhập mã của con để nhận khóa.')));
      return li;
    };
    const orderBox = (o, kids) => {
      const pick = h('select', { 'aria-label': 'Gán đơn cho con' }, h('option', { value: '' }, 'Chưa gán'), ...kids.map((k) => h('option', { value: k.cid, selected: k.cid === o.cid }, k.name)));
      pick.addEventListener('change', () => act({ action: 'assign', order: o.code, cid: pick.value }, 'Đã gán đơn NL-' + o.code + '.'));
      return h('div', { class: 'kid-order' },
        h('p', {}, h('b', {}, 'Đơn NL-' + o.code), ' · ' + o.items.join(', '), o.other ? h('span', { class: 'meta' }, ' (mua bằng số ' + o.other + ')') : null),
        h('ul', { class: 'report-list' }, slotLine(o, 'win'), slotLine(o, 'android')),
        kids.length ? h('label', { class: 'meta' }, 'Của con: ', pick) : null);
    };

    data.children.forEach((k) => {
      const mine = byKid(k.cid);
      const nameIn = h('input', { type: 'text', maxlength: '40', value: k.name, 'aria-label': 'Tên của con' });
      const rename = h('span', {});
      const showRename = () => rename.replaceChildren(nameIn, ' ', h('button', { type: 'button', class: 'primary', onclick: () => act({ action: 'rename', cid: k.cid, name: nameIn.value }, 'Đã đổi tên.') }, 'Lưu'));
      body.append(h('div', { class: 'goal-box kid-box' },
        h('h2', {}, k.name),
        h('p', {}, 'Mã của con: ', h('b', { class: 'family-code' }, k.ccode), ' ', copyBtn(k.ccode)),
        mine.length ? h('div', {}, ...mine.map((o) => orderBox(o, data.children))) : h('p', { class: 'meta' }, 'Chưa có đơn nào của con. Gán đơn ở mục "Đơn chưa gán cho con nào" bên dưới, hoặc chọn con khi mua khóa học.'),
        h('p', {}, h('button', { type: 'button', class: 'ghost', onclick: showRename }, 'Đổi tên'), ' ',
          confirmBtn('Xóa hồ sơ', 'Các đơn của con sẽ trở về "chưa gán"; máy của con vẫn giữ khóa đã nhận.', () => act({ action: 'remove', cid: k.cid }, 'Đã xóa hồ sơ ' + k.name + '.')), rename)));
    });

    const loose = byKid(null);
    if (loose.length) {
      body.append(h('div', { class: 'goal-box' }, h('h2', {}, 'Đơn chưa gán cho con nào'),
        data.children.length ? h('p', { class: 'meta' }, 'Chọn con cho từng đơn để báo cáo tính riêng từng con và máy mới của con nhận đúng khóa.') : h('p', { class: 'meta' }, 'Thêm hồ sơ cho từng con ở dưới rồi gán đơn cho con.'),
        ...loose.map((o) => orderBox(o, data.children))));
    }
    if (!data.orders.length) body.append(h('p', { class: 'meta' }, 'Chưa thấy đơn đã thanh toán nào với số điện thoại này.'));

    // Đơn mua bằng số điện thoại khác (ví dụ số của bố hoặc mẹ): nhập mã một đơn và số điện thoại của đơn đó để gắn vào danh sách này.
    const lCode = h('input', { type: 'text', maxlength: '14', placeholder: 'Mã đơn, ví dụ 3KAHFK', autocomplete: 'off', 'aria-label': 'Mã đơn mua bằng số khác' });
    const lPhone = h('input', { type: 'tel', maxlength: '14', placeholder: 'Số điện thoại của đơn đó', autocomplete: 'off', 'aria-label': 'Số điện thoại của đơn đó' });
    const linkBox = h('div', { class: 'goal-box' }, h('h2', {}, 'Thêm đơn khác'),
      h('p', { class: 'meta' }, 'Đơn mua bằng số điện thoại khác (ví dụ số của bố hoặc mẹ): nhập mã một đơn và số điện thoại đã dùng khi mua đơn đó. Mọi đơn của số đó sẽ hiện chung danh sách này để gán cho con.'),
      h('div', { class: 'license-form' }, lCode, lPhone, h('button', { type: 'button', class: 'primary', onclick: () => {
        const c = lCode.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^NL(?=[A-Z0-9]{6}$)/, '');
        const p = lPhone.value.replace(/[\s.\-]/g, '');
        if (!/^[A-Z0-9]{6}$/.test(c) || !/^(0|\+84)\d{9}$/.test(p)) { msg.textContent = 'Kiểm tra lại mã đơn (6 ký tự) và số điện thoại.'; return; }
        act({ action: 'link', linkCode: c, linkPhone: p }, 'Đã thêm các đơn của số ' + '…' + p.slice(-3) + '. Chọn con cho từng đơn.');
      } }, 'Thêm đơn')));
    (data.linked || []).forEach((l) => linkBox.append(h('p', {}, 'Đã gắn số ' + l.tail + ' ',
      confirmBtn('Bỏ gắn', 'Các đơn của số ' + l.tail + ' sẽ rời danh sách này và không còn gán cho con ở đây.', () => act({ action: 'unlink', other: l.id }, 'Đã bỏ gắn số ' + l.tail + '.')))));
    body.append(linkBox);

    const newName = h('input', { type: 'text', maxlength: '40', placeholder: 'Tên hoặc tên ở nhà, ví dụ Bé An', 'aria-label': 'Tên của con' });
    body.append(h('div', { class: 'goal-box' }, h('h2', {}, 'Thêm con'),
      h('div', { class: 'license-form' }, newName, h('button', { type: 'button', class: 'primary', onclick: () => {
        const n = newName.value.trim(); if (!n) { msg.textContent = 'Nhập tên của con.'; return; }
        act({ action: 'add', name: n }, 'Đã thêm ' + n + '. Gán đơn cho con rồi nhập mã của con trên máy của con.');
      } }, 'Thêm con'))));
    body.append(msg);
    const out = h('button', { type: 'button' }, 'Đổi số điện thoại / Thoát');
    out.addEventListener('click', () => { save(PV_KEY, null); save(KIDS_KEY, null); select(''); open(body); });
    body.append(out);
  }

  async function open(body, notice) {
    body.replaceChildren(h('h1', {}, 'Các con và máy'));
    if (!creds()) { credsForm(body, notice, () => open(body)); return; }
    const msg = h('p', { class: 'meta', role: 'status' }, 'Đang tải...');
    body.append(msg);
    const r = await call({ action: 'list' });
    if (!r.ok) {
      if (r.offline) { msg.textContent = 'Không có mạng. Thử lại sau.'; body.append(h('button', { type: 'button', onclick: () => open(body) }, 'Thử lại')); return; }
      save(PV_KEY, null); open(body, r.error || 'Không xem được.'); return;
    }
    render(body, r.data);
  }

  window.ParentKids = { open, chooser, selected, select, cached, remember };
})();
