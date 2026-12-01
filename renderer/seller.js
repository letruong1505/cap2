// Người bán lẻ: học sinh (được phụ huynh xác nhận) đăng ký bán hàng, nhận mã giảm giá riêng và xem doanh số, hoa hồng.
// Dùng chung cho app học sinh (Windows, Android) và app Phụ huynh (Windows, Android).
// Cần window.vungBai.sellerRegister / sellerSummary; guardian() trả về Promise<boolean> xác nhận người thao tác là phụ huynh.
(function () {
  'use strict';
  const KEY = 'nl-seller';
  const ZALO = '0968 646 853';
  const store = () => { try { return window.localStorage; } catch (e) { return null; } };
  const money = (n) => Number(n || 0).toLocaleString('vi-VN') + ' đ';

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v; else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const load = () => { try { const v = JSON.parse(store().getItem(KEY) || 'null'); return v && v.code && v.token ? v : null; } catch (e) { return null; } };
  const save = (v) => { try { store().setItem(KEY, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const monthLabel = (m) => { const [y, mo] = String(m).split('-'); return `${mo}/${y}`; };

  function termsBox() {
    const T = window.NL_SELLER_TERMS || { version: '', sections: [] };
    return h('details', { class: 'seller-terms' }, h('summary', {}, `Điều khoản bán hàng (${T.version})`),
      ...T.sections.map((s) => h('div', {}, h('h3', {}, s[0]), ...s[1].map((p) => h('p', {}, p)))));
  }

  function form(box, opts) {
    const f = (id, label, attrs) => { const i = h('input', Object.assign({ type: 'text', id: 'sl-' + id, autocomplete: 'off', maxlength: '60' }, attrs)); return [h('label', { for: 'sl-' + id }, label), i]; };
    const [l1, name] = f('name', 'Họ tên học sinh', { placeholder: 'Nguyễn Văn An' });
    const [l2, guardian] = f('guardian', 'Họ tên phụ huynh', { placeholder: 'Nguyễn Thị Hoa' });
    const [l3, phone] = f('phone', 'Số điện thoại phụ huynh', { type: 'tel', inputmode: 'tel', maxlength: '15', placeholder: '09xx xxx xxx' });
    const [l4, bank] = f('bank', 'Ngân hàng nhận hoa hồng', { maxlength: '40', placeholder: 'Ví dụ: Vietcombank' });
    const [l5, acc] = f('acc', 'Số tài khoản', { inputmode: 'numeric', maxlength: '24', placeholder: 'Chỉ gồm chữ số' });
    const [l6, holder] = f('holder', 'Tên chủ tài khoản (phụ huynh)', { placeholder: 'NGUYEN THI HOA' });
    const c1 = h('input', { type: 'checkbox', id: 'sl-c1' });
    const c2 = h('input', { type: 'checkbox', id: 'sl-c2' });
    const msg = h('div', { class: 'muted', role: 'status' });
    const go = h('button', { type: 'button', class: 'primary' }, 'Đăng ký bán hàng');
    go.addEventListener('click', async () => {
      msg.textContent = '';
      if (!c1.checked || !c2.checked) { msg.textContent = 'Cần phụ huynh xác nhận và đồng ý điều khoản bán hàng.'; return; }
      if (opts.guardian && !(await opts.guardian())) { msg.textContent = 'Cần phụ huynh xác nhận (nhập mã PIN phụ huynh) để đăng ký.'; return; }
      go.disabled = true;
      try {
        const T = window.NL_SELLER_TERMS || {};
        const r = await window.vungBai.sellerRegister({ name: name.value, guardian: guardian.value, phone: phone.value, bankName: bank.value, bankAccount: acc.value, bankHolder: holder.value, guardianConfirmed: true, consent: true, terms: { version: T.version, at: new Date().toISOString() } });
        if (r.ok && r.data && r.data.code) { save({ code: r.data.code, token: r.data.token }); render(box, opts); return; }
        msg.textContent = r.offline ? 'Cần kết nối mạng để đăng ký. Hãy kiểm tra mạng rồi thử lại.' : (r.error || 'Không đăng ký được.');
      } catch (e) { msg.textContent = 'Không đăng ký được. Hãy thử lại.'; } finally { go.disabled = false; }
    });
    box.replaceChildren(
      h('h1', {}, 'Bán hàng cùng Nam Linh'),
      h('p', { class: 'meta' }, 'Mỗi học sinh có một mã giảm giá riêng. Bạn bè, người quen mua khóa học bằng mã này được giảm 15%, và bạn nhận hoa hồng 20% trên số tiền khách thực trả. Hoa hồng chốt vào cuối tháng và chuyển cho phụ huynh theo tài khoản dưới đây.'),
      h('div', { class: 'seller-form' }, l1, name, l2, guardian, l3, phone, l4, bank, l5, acc, l6, holder),
      termsBox(),
      h('label', { class: 'seller-check', for: 'sl-c1' }, c1, ' Tôi là phụ huynh (người giám hộ) của học sinh, đồng ý cho con bán hàng và nhận hoa hồng vào tài khoản trên.'),
      h('label', { class: 'seller-check', for: 'sl-c2' }, c2, ' Tôi đã đọc và đồng ý Điều khoản bán hàng.'),
      go, msg,
      h('p', { class: 'meta' }, `Cần hỗ trợ: Zalo ${ZALO}.`));
  }

  function linkBtns(link) {
    const cp = h('button', { type: 'button' }, 'Sao chép liên kết');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(link); cp.textContent = 'Đã sao chép'; } catch (e) { cp.textContent = 'Không sao chép được'; }
      setTimeout(() => { cp.textContent = 'Sao chép liên kết'; }, 2500);
    });
    return h('div', { class: 'trial-actions' }, cp);
  }

  async function dashboard(box, opts, reg) {
    const body = h('div', {}, h('p', { class: 'muted' }, 'Đang tải…'));
    box.replaceChildren(h('h1', {}, 'Bán hàng cùng Nam Linh'), body);
    let r;
    try { r = await window.vungBai.sellerSummary({ code: reg.code, token: reg.token }); } catch (e) { r = { ok: false, offline: true }; }
    if (!r.ok) {
      body.replaceChildren(h('p', { class: 'muted' }, r.offline ? 'Cần kết nối mạng để xem doanh số.' : (r.error || 'Không tải được.')),
        h('div', { class: 'seller-code' }, h('b', {}, reg.code)), h('button', { type: 'button', onclick: () => dashboard(box, opts, reg) }, 'Thử lại'));
      return;
    }
    const d = r.data;
    const text = `Mua khóa học Nam Linh Educenter giảm ${d.discountPercent}% với mã ${d.code}. Nhập mã này ở mục "Mã đối tác" khi mua khóa học trong app. Hỗ trợ: Zalo ${ZALO}.`;
    const copy = h('button', { type: 'button', class: 'primary' }, 'Sao chép lời mời gửi Zalo');
    // Nút đối soát luôn hiện cạnh nút gửi Zalo; liên kết do máy chủ trả về, máy chủ cũ chưa có thì báo cần cập nhật.
    const auditMsg = h('div', { class: 'muted', role: 'status' });
    const audit = h('button', { type: 'button', class: 'primary' }, 'Đối soát chi tiết');
    audit.addEventListener('click', () => {
      if (!d.link) { auditMsg.textContent = 'Máy chủ chưa cập nhật trang đối soát. Vui lòng thử lại sau hoặc liên hệ Zalo ' + ZALO + '.'; return; }
      try { window.open(d.link, '_blank'); } catch (e) { auditMsg.textContent = 'Không mở được trang, hãy sao chép liên kết bên dưới.'; }
    });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Đã sao chép'; } catch (e) { copy.textContent = 'Không sao chép được, hãy chép tay mã ' + d.code; }
      setTimeout(() => { copy.textContent = 'Sao chép lời mời gửi Zalo'; }, 2500);
    });
    const cur = d.months.find((m) => m.month === d.currentMonth);
    const tbl = h('table', { class: 'report-table' }, h('tr', {}, h('th', {}, 'Tháng'), h('th', {}, 'Khóa bán'), h('th', {}, 'Khách trả'), h('th', {}, 'Hoa hồng'), h('th', {}, 'Tình trạng')));
    d.months.forEach((m) => tbl.append(h('tr', {}, h('td', {}, monthLabel(m.month)), h('td', {}, String(m.items)), h('td', {}, money(m.paid)), h('td', {}, money(m.commission)),
      h('td', {}, m.payout ? `Đã chi ${String(m.payout.paidAt).slice(0, 10).split('-').reverse().join('/')}` : (m.closed ? 'Chờ chi' : 'Chưa chốt')))));
    body.replaceChildren(...[
      d.active ? null : h('p', { class: 'trial-offer trial-ended' }, 'Mã này đang tạm ngưng. Liên hệ Zalo ' + ZALO + '.'),
      h('div', { class: 'seller-code' }, h('span', {}, 'Mã giảm giá của bạn'), h('b', {}, d.code), h('span', {}, `Khách giảm ${d.discountPercent}% · bạn nhận ${d.commissionPercent}% giá khách trả`)),
      h('div', { class: 'seller-actions' }, copy, audit),
      auditMsg,
      d.link ? h('div', { class: 'seller-link' }, h('div', { class: 'meta' }, 'Liên kết đối soát chi tiết (giữ kín, gửi cho phụ huynh nếu cần):'), h('code', {}, d.link), linkBtns(d.link)) : null,
      h('div', { class: 'goal-box' }, h('h2', {}, 'Hoa hồng'),
        h('div', {}, `Tháng này (tạm tính): `, h('b', {}, money(cur ? cur.commission : 0))),
        h('div', {}, 'Đã chốt, chờ chi: ', h('b', {}, money(d.pendingPayout))),
        h('div', { class: 'meta' }, d.note)),
      d.months.length ? h('div', { class: 'goal-box' }, h('h2', {}, 'Theo tháng'), tbl) : h('p', { class: 'meta' }, 'Chưa có khóa nào bán bằng mã này.'),
      d.recent.length ? h('div', { class: 'goal-box' }, h('h2', {}, 'Các khóa đã bán gần đây'), h('ul', { class: 'seller-recent' }, d.recent.map((x) => h('li', {}, `${String(x.date).split('-').reverse().join('/')} · ${x.item} · khách ${x.phone} · ${money(x.paid)} (hoa hồng ${money(x.commission)})`)))) : null,
      termsBox(),
      h('p', { class: 'meta' }, 'Mã dùng được cho mọi khóa học. Không dùng mã cho chính mình hoặc gia đình mình (hệ thống tự từ chối). Khóa hoàn tiền thì không tính hoa hồng.')].filter(Boolean));
  }

  function render(box, opts) {
    opts = opts || {};
    const reg = load();
    if (reg) return dashboard(box, opts, reg);
    return form(box, opts);
  }

  window.VungSeller = { render, load, KEY };
})();
