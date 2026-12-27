// Điều hướng app Phụ huynh: màn hình chính, xem con học, thời khóa biểu (đồng bộ từ máy của con), liên hệ, khóa học và giá.
(function () {
  'use strict';
  const SECTIONS = ['home', 'kids', 'parent-view', 'timetable', 'orient', 'redo', 'advice', 'purchase', 'buy', 'digest', 'seller'];
  const NAMES = { toan: 'Toán', van: 'Ngữ văn', anh: 'Tiếng Anh', ly: 'Vật lí', hoa: 'Hoá học', sinh: 'Sinh học', lichsu: 'Lịch sử', diali: 'Địa lí', gdktpl: 'Giáo dục KT&PL', tin: 'Tin học' };
  const T = window.VungTimetable;
  const $ = (id) => document.getElementById(id);
  const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
  const PV_KEY = 'vungbai.parentview.v1'; // mã đơn + số điện thoại do màn hình "Xem con học" lưu
  const REMIND_KEY = 'nl-parent-remind';
  const WEEKLY_KEY = 'nl-parent-weekly'; // nhắc báo cáo tuần tối thứ Bảy: mặc định bật
  const WEEKLY_HOUR_KEY = 'nl-parent-weekly-hour';

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (k === 'class') e.className = v; else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const creds = () => { try { const v = JSON.parse(ls().getItem(PV_KEY) || '{}'); return v && v.code && v.phone ? v : null; } catch (e) { return null; } };
  const remindOn = () => { try { return ls().getItem(REMIND_KEY) !== '0'; } catch (e) { return true; } };
  const weeklyOn = () => { try { return ls().getItem(WEEKLY_KEY) !== '0'; } catch (e) { return true; } };
  const weeklyHour = () => { try { const n = Number(ls().getItem(WEEKLY_HOUR_KEY)); return Number.isInteger(n) && n >= 18 && n <= 21 ? n : 20; } catch (e) { return 20; } };

  function show(id) { SECTIONS.forEach((s) => { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }
  function gradesOf() { return T ? Object.keys(T.load(ls()).grades).map(Number).sort((a, b) => a - b) : []; }
  function home() { T.banner($('tt-banner-home'), { grades: gradesOf(), names: NAMES, warn: true }); show('home'); syncTimetable().then(() => applyReminders()); }

  /* Lấy thời khóa biểu con đã đồng bộ lên máy chủ, gộp các lớp lại và lưu để app nhắc học. Trả về { ok, list, error }. */
  async function syncTimetable() {
    const c = creds();
    if (!c) return { ok: false, error: 'Hãy vào "Xem con học" và nhập mã đơn, số điện thoại trước.' };
    const r = await window.vungBai.progressView({ code: c.code, phone: c.phone, from: '', to: '', grade: 0 });
    if (!r.ok) return { ok: false, error: r.offline ? 'Không có mạng. Thử lại sau.' : (r.error || 'Không đọc được thời khóa biểu.') };
    const list = (r.data && r.data.timetables) || [];
    const merged = T.normalize({ remindOn: remindOn(), remindHour: (list[0] && list[0].data.remindHour) || 19, grades: Object.assign({}, ...list.map((x) => x.data.grades)) });
    if (list.length) T.save(ls(), merged); else { const cur = T.load(ls()); cur.grades = {}; T.save(ls(), cur); }
    T.banner($('tt-banner-home'), { grades: gradesOf(), names: NAMES, warn: true });
    await applyReminders();
    return { ok: true, list, enabled: !!(r.data && r.data.enabled) };
  }
  /* Gộp lịch nhắc học (thời khóa biểu) và nhắc báo cáo tuần thành một danh sách: NLNotify.schedule thay toàn bộ thông báo đang hẹn. */
  async function applyReminders() {
    if (!window.NLNotify) return false;
    const S = window.VungProgressSync;
    const items = (remindOn() ? T.plan(T.load(ls()), new Date(), NAMES) : []).concat(S && S.weeklyPlan ? S.weeklyPlan(new Date(), { on: weeklyOn() && !!creds(), hour: weeklyHour() }) : []);
    return window.NLNotify.schedule(items);
  }
  function setupWeeklyRemind() {
    const cb = $('weekly-remind'); const sel = $('weekly-hour');
    cb.checked = weeklyOn(); sel.value = String(weeklyHour());
    const save = async () => {
      try { ls().setItem(WEEKLY_KEY, cb.checked ? '1' : '0'); ls().setItem(WEEKLY_HOUR_KEY, sel.value); } catch (e) { /* bỏ qua */ }
      if (cb.checked && window.NLNotify) { try { await window.NLNotify.request(); } catch (e) { /* bỏ qua */ } }
      await applyReminders();
    };
    cb.onchange = save; sel.onchange = save;
  }

  function renderTimetable(res) {
    const box = $('tt-view'); box.replaceChildren();
    if (!res.ok) { $('tt-msg').textContent = res.error; return; }
    if (!res.list.length) {
      $('tt-msg').textContent = res.enabled ? 'Con chưa nhập thời khóa biểu trên app học.' : 'Chưa có dữ liệu. Trên app học của con, vào "Báo cáo cho phụ huynh", bật "Cho phụ huynh xem", rồi nhập thời khóa biểu.';
      return;
    }
    $('tt-msg').textContent = 'Đã cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '.';
    const now = new Date(); const cur = T.load(ls());
    res.list.forEach((x) => Object.keys(x.data.grades).forEach((g) => {
      const t = x.data.grades[g];
      const card = h('div', { class: 'goal-box' }, h('h2', {}, 'Lớp ' + g + (res.list.length > 1 && x.label ? ' · ' + x.label : '')));
      if (T.isStale(cur, g, now)) card.append(h('p', { class: 'meta' }, 'Thời khóa biểu chưa được con cập nhật cho tuần mới.'));
      card.append(T.viewTable(t, NAMES));
      box.append(card);
    }));
  }

  /* Định hướng con đã chọn: máy của con gửi mã các nhóm; ở đây tra dữ liệu có sẵn để hiện ngành nghề và các môn cần học theo cấp. */
  function renderOrient(res) {
    const box = $('or-view'); box.replaceChildren();
    const D = window.PARENT_DHQG || {};
    if (!res.ok) { $('or-msg').textContent = res.error; return; }
    const list = ((res.data && res.data.orientations) || []).filter((x) => x.ids.some((id) => D[id]) || (x.quiz || []).some((q) => D[q.id]));
    if (!list.length) {
      $('or-msg').textContent = res.data && res.data.enabled ? 'Con chưa chọn hướng trong khóa "Định hướng công nghệ quốc gia".' : 'Chưa có dữ liệu. Trên app học của con, bật "Cho phụ huynh xem kết quả" rồi chọn hướng trong khóa Định hướng công nghệ quốc gia.';
      return;
    }
    $('or-msg').textContent = 'Đã cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '.';
    const ul = (a) => h('ul', {}, ...a.map((t) => h('li', {}, t)));
    list.forEach((x) => {
      const qz = (x.quiz || []).filter((q) => D[q.id]).slice(0, 3);
      if (!qz.length) return;
      if (list.length > 1 && x.label) box.append(h('p', { class: 'meta' }, 'Bé học: ' + x.label));
      box.append(h('div', { class: 'goal-box' },
        h('h2', {}, 'Kết quả trắc nghiệm của con'),
        h('p', { class: 'meta' }, 'Gợi ý theo sở thích con chọn khi làm trắc nghiệm, không phải đánh giá năng lực. Thanh dài hơn là gần sở thích hơn.'),
        ...qz.map((q, i) => h('div', {}, h('p', {}, (i + 1) + '. ' + D[q.id].n), h('div', { style: 'background:#e6edf5;border-radius:6px;height:10px;margin:-6px 0 10px' }, h('div', { style: 'background:#2f6fb3;border-radius:6px;height:100%;width:' + Math.max(8, Math.min(100, q.p | 0)) + '%' }))))));
    });
    list.forEach((x) => {
      if (list.length > 1 && x.label && !(x.quiz || []).some((q) => D[q.id])) box.append(h('p', { class: 'meta' }, 'Bé học: ' + x.label));
      if (!x.ids.some((id) => D[id])) return;
      x.ids.filter((id) => D[id]).forEach((id) => {
        const g = D[id];
        box.append(h('div', { class: 'goal-box' },
          h('h2', {}, g.n),
          h('p', { class: 'meta' }, 'Ngành nghề phù hợp'), ul(g.m || []),
          h('p', { class: 'meta' }, 'Các môn con cần học chắc'), ul(g.s || []),
          h('p', { class: 'meta' }, 'THCS (lớp 6–9) con nên làm'), ul(g.a || []),
          h('p', { class: 'meta' }, 'THPT (lớp 10–12) con nên làm'), ul(g.b || [])));
      });
    });
  }

  /* Môn con cần ôn lại: bài chưa đạt ngưỡng, và các lần con làm lại (có % trước và sau). */
  const dmy = (t) => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
  const subj = (s) => NAMES[s] || s;
  function renderRedo(res) {
    const box = $('rd-view'); box.replaceChildren();
    if (!res.ok) { $('rd-msg').textContent = res.error; return; }
    const list = (res.data && res.data.redos) || [];
    if (!list.length) {
      $('rd-msg').textContent = res.data && res.data.enabled ? 'Chưa có dữ liệu. Con làm bài trên app học bản mới, dữ liệu sẽ về đây sau ít phút.' : 'Chưa có dữ liệu. Trên app học của con, bật "Cho phụ huynh xem kết quả".';
      return;
    }
    const at = list.reduce((m, x) => (x.at > m ? x.at : m), '');
    $('rd-msg').textContent = 'Cập nhật lúc ' + new Date(at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + '.';
    const ul = (a) => h('ul', {}, ...a.map((t) => h('li', {}, t)));
    list.forEach((x) => {
      if (list.length > 1 && x.label) box.append(h('p', { class: 'meta' }, 'Bé học: ' + x.label));
      const week = x.done.filter((d) => d.t >= Date.now() - 7 * 86400000);
      box.append(h('div', { class: 'goal-box' }, h('h2', {}, 'Con đã chủ động ôn lại'),
        x.done.length
          ? h('div', {}, h('p', { class: 'meta' }, week.length ? 'Trong 7 ngày qua con đã làm lại ' + week.length + ' bài chưa đạt.' : 'Các lần con làm lại trong 30 ngày qua:'),
            ul(x.done.map((d) => dmy(d.t) + ' · ' + subj(d.subject) + ' lớp ' + d.grade + ' · ' + d.lesson + ': ' + d.from + '% → ' + d.to + '% (' + (d.passed ? 'đạt' : 'chưa đạt') + ')')))
          : h('p', { class: 'meta' }, 'Chưa có lần làm lại nào trong 30 ngày qua.')));
      const by = {};
      x.pending.forEach((p) => { (by[p.subject + '|' + p.grade] = by[p.subject + '|' + p.grade] || []).push(p); });
      const keys = Object.keys(by);
      box.append(h('div', { class: 'goal-box' }, h('h2', {}, 'Còn cần ôn lại'),
        keys.length
          ? h('div', {}, ...keys.map((k) => { const [s, g] = k.split('|'); return h('div', {}, h('p', {}, subj(s) + ' lớp ' + g + ': ' + by[k].length + ' bài'),
              ul(by[k].map((p) => p.lesson + ' (làm gần nhất ' + p.pct + '%, ngưỡng ' + p.need + '%)'))); }))
          : h('p', { class: 'meta' }, 'Con không còn bài nào dưới ngưỡng đạt. 👍')));
    });
  }
  async function openRedo() {
    show('redo');
    $('rd-msg').textContent = 'Đang cập nhật...';
    $('rd-view').replaceChildren();
    const c = creds();
    if (!c) { $('rd-msg').textContent = 'Hãy vào "Xem con học" và nhập mã đơn, số điện thoại trước.'; return; }
    const r = await window.vungBai.progressView({ code: c.code, phone: c.phone, from: '', to: '', grade: 0, child: kid() });
    kidPick('rd-kid', r, openRedo);
    renderRedo(r.ok ? r : { ok: false, error: r.offline ? 'Không có mạng. Thử lại sau.' : (r.error || 'Không đọc được dữ liệu.') });
  }
  async function openOrient() {
    show('orient');
    $('or-msg').textContent = 'Đang cập nhật...';
    $('or-view').replaceChildren();
    const c = creds();
    if (!c) { $('or-msg').textContent = 'Hãy vào "Xem con học" và nhập mã đơn, số điện thoại trước.'; return; }
    const r = await window.vungBai.progressView({ code: c.code, phone: c.phone, from: '', to: '', grade: 0, child: kid() });
    kidPick('or-kid', r, openOrient);
    renderOrient(r.ok ? r : { ok: false, error: r.offline ? 'Không có mạng. Thử lại sau.' : (r.error || 'Không đọc được dữ liệu.') });
  }
  async function openTimetable() {
    const cb = $('tt-remind-local'); cb.checked = remindOn();
    cb.onchange = async () => {
      try { ls().setItem(REMIND_KEY, cb.checked ? '1' : '0'); } catch (e) { /* bỏ qua */ }
      if (cb.checked && window.NLNotify) { try { await window.NLNotify.request(); } catch (e) { /* bỏ qua */ } }
      await applyReminders();
    };
    show('timetable');
    $('tt-msg').textContent = 'Đang cập nhật...';
    T.banner($('tt-banner'), { grades: gradesOf(), names: NAMES, warn: true });
    const res = await syncTimetable();
    if (res.ok && res.list.length && remindOn() && window.NLNotify) { try { await window.NLNotify.request(); await applyReminders(); } catch (e) { /* bỏ qua */ } }
    renderTimetable(res);
    T.banner($('tt-banner'), { grades: gradesOf(), names: NAMES, warn: true });
  }

  /* Nhà nhiều con: chọn con để xem riêng; danh sách con lấy từ máy chủ (kèm trong dữ liệu xem) và lưu lại. */
  const K = () => window.ParentKids;
  const kid = () => (K() ? K().selected() : '');
  function kidPick(id, r, reopen) {
    const box = $(id); if (!box) return;
    box.replaceChildren();
    if (!K()) return;
    const list = r && r.ok && r.data && r.data.children;
    if (list) { const c = creds(); if (c) K().remember(c.phone, list); }
    const el = K().chooser(list, () => reopen());
    if (el) box.append(el);
  }

  function openBuy(preselect) {
    window.ParentBuy.open($('buy-body'), { preselect });
    show('buy');
  }

  function openCourses() {
    const box = $('price-list'); box.replaceChildren();
    const money = (n) => n.toLocaleString('vi-VN') + ' đ';
    window.NL_CATALOG.GROUPS.forEach((g) => {
      const c = h('div', { class: 'goal-box' }, h('h2', {}, g.group));
      if (g.fee) c.append(h('p', { class: 'meta' }, g.fee));
      g.items.forEach((x) => {
        const info = (window.PARENT_COURSES || {})[x.id] || { intro: '', content: [] };
        const d = h('details', { class: 'edu-note' }, h('summary', {}, x.name + ' · ' + money(x.price)));
        const body = h('div', { class: 'edu-note-body' });
        if (x.note) body.append(h('p', { class: 'meta' }, x.note));
        if (info.intro) body.append(h('p', {}, info.intro));
        if (info.content.length) { body.append(h('p', {}, h('b', {}, 'Nội dung:'))); body.append(h('ul', {}, info.content.map((t) => h('li', {}, t)))); }
        const vh = /^van-hoa-(\d+)$/.exec(x.id);
        if (vh && window.ParentDigest) body.append(h('p', {}, h('button', { type: 'button', class: 'primary', onclick: () => { window.ParentDigest.open($('digest-body'), Number(vh[1])); show('digest'); } }, 'Xem nội dung chi tiết lớp ' + vh[1])));
        body.append(h('p', {}, h('button', { type: 'button', class: 'ghost', onclick: () => openBuy(x.id) }, /^ai-nguoi-di-lam/.test(x.id) ? 'Mua khóa học' : 'Mua khóa này cho con')));
        d.append(body); c.append(d);
      });
      box.append(c);
    });
    show('purchase');
  }

  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => { if (b.closest('#buy')) openCourses(); else home(); }));
  const openProgress = () => { setupWeeklyRemind(); window.VungProgressUI.renderParentView($('parent-body')); show('parent-view'); };
  $('go-progress').addEventListener('click', openProgress);
  $('go-kids').addEventListener('click', () => { if (K()) { K().open($('kids-body')); show('kids'); } });
  // Chạm vào thông báo báo cáo tuần (mã nhỏ hơn 100 triệu) thì mở thẳng báo cáo.
  if (window.NLNotify && window.NLNotify.onTap) window.NLNotify.onTap((id) => { if (Number(id) > 0 && Number(id) < 100000000) openProgress(); });
  $('go-timetable').addEventListener('click', openTimetable);
  $('go-orient').addEventListener('click', openOrient);
  $('go-redo').addEventListener('click', openRedo);
  $('tt-refresh').addEventListener('click', openTimetable);
  $('go-sell').addEventListener('click', () => { if (window.VungSeller) { window.VungSeller.render($('seller-body'), { guardian: async () => true }); show('seller'); } });
  $('go-advice').addEventListener('click', () => show('advice'));
  $('go-buy').addEventListener('click', openCourses);
  $('go-buy-now').addEventListener('click', () => openBuy());
  document.querySelectorAll('[data-back-courses]').forEach((b) => b.addEventListener('click', openCourses));
  const v = $('build'); if (v && window.NL_MOBILE_CONFIG && !window.NLDesktop) v.textContent = 'Phụ huynh ' + (window.NL_MOBILE_CONFIG.version || '');
  home();
})();
