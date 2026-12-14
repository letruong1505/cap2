// Khóa "Hệ miễn dịch số" (trẻ 8–11 tuổi): danh sách bài + màn hình học. Mở đầu, Bài 1 và phần Dành cho bố mẹ xem miễn phí; Bài 2–7 và Thử thách tổng hợp mở khi mua khóa.
(function () {
  'use strict';
  const COURSE_ID = 'he-mien-dich-so';
  const FREE = ['tongquan', 'bai1', 'phuhuynh'];
  const PARTS = [
    { name: 'Mở đầu', keys: ['tongquan'] },
    { name: 'Hàng rào', keys: ['bai1', 'bai2'] },
    { name: 'Nhận diện và phản ứng', keys: ['bai3', 'bai4'] },
    { name: 'Nuôi dưỡng', keys: ['bai5', 'bai6'] },
    { name: 'Đội quân hỗ trợ', keys: ['bai7', 'thuthach'] },
    { name: 'Dành cho bố mẹ', keys: ['phuhuynh'] },
  ];
  const LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const owned = (lic) => !!(lic && lic.status === 'ok' && Array.isArray(lic.courses) && lic.courses.includes(COURSE_ID));
  const content = () => window.HE_MIEN_DICH_SO || {};
  let ctx = { license: () => ({}), onBuy() {}, onExit() {} };
  let body;

  const tracked = (key) => key !== 'phuhuynh' && key !== 'phuluc';
  function canOpen(key) { return FREE.includes(key) || owned(ctx.license()); }
  function shortTitle(key) {
    const t = (content()[key] || {}).title || key;
    return t.replace(/^(Bài\s*\d+|Mở đầu|Thử thách tổng hợp|Dành cho bố mẹ)\s*[·:.\-–]\s*/, '');
  }
  function no(key) { return { tongquan: 'Mở đầu', thuthach: 'Thử thách', phuhuynh: 'Bố mẹ' }[key] || 'Bài ' + key.replace(/\D/g, ''); }

  function listScreen() {
    const own = owned(ctx.license());
    const buy = () => window.VungDialog.confirm('Bài này mở khi mua khóa Hệ miễn dịch số. Em nhờ bố mẹ xem màn hình Mua khóa học nhé.', { title: 'Bài này cần mua khóa', ok: 'Mở Mua khóa học' }).then((ok) => { if (ok) ctx.onBuy(COURSE_ID); });
    const sections = PARTS.map((p) => h('section', { class: 'book' }, h('h2', { class: 'book-title' }, p.name),
      h('ul', { class: 'lesson-list' }, p.keys.filter((k) => content()[k]).map((k) => {
        const open = canOpen(k);
        const r = h('button', { class: 'lesson-row' + (open ? '' : ' locked'), type: 'button', onclick: open ? () => lessonScreen(k) : buy },
          h('span', { class: 'lesson-no' }, no(k)), h('span', { class: 'lesson-name' }, shortTitle(k)),
          FREE.includes(k) && !own ? h('span', { class: 'lesson-tag' }, 'Xem thử') : null);
        if (!open) { const l = h('span', { class: 'lesson-lock', title: 'Cần mua khóa' }); l.innerHTML = LOCK; r.append(l); r.setAttribute('aria-label', no(k) + ' ' + shortTitle(k) + ' (cần mua khóa)'); }
        if (open && window.VungSkills && tracked(k)) window.VungSkills.markRow(r, COURSE_ID, k);
        return h('li', {}, r);
      }))));
    body.replaceChildren(
      h('button', { class: 'back-link', type: 'button', onclick: () => ctx.onExit() }, '← Chọn khóa'),
      h('header', { class: 'screen-head' }, h('p', { class: 'screen-kicker' }, 'Khóa Kỹ năng'), h('h1', {}, 'Hệ miễn dịch số'),
        h('p', { class: 'screen-sub' }, own ? 'Đã mua khóa này. Mỗi ngày em học một bài, cùng bố mẹ làm phần Luyện tập và Nhiệm vụ.'
          : 'Dành cho trẻ 8–11 tuổi: Luyện 7 lớp miễn dịch số để tự nhận ra lừa đảo, người lạ dụ dỗ, tin giả, nội dung xấu, bắt nạt trên mạng và biết kể với người lớn. Mỗi bài có hình minh họa, tình huống và nhiệm vụ cùng bố mẹ. Phần mở đầu, Bài 1 và phần Dành cho bố mẹ xem miễn phí; các bài còn lại mở khi mua khóa.'),
        own ? null : h('button', { class: 'primary', type: 'button', onclick: () => ctx.onBuy(COURSE_ID) }, 'Mua khóa Hệ miễn dịch số'),
        window.VungSkills ? window.VungSkills.summaryLine(COURSE_ID, PARTS.flatMap((p) => p.keys).filter((k) => content()[k] && tracked(k))) : null),
      ...sections);
    window.scrollTo(0, 0);
  }


  function lessonScreen(key, retried) {
    const L = content()[key];
    if (window.NLCourse && owned(ctx.license()) && window.NLCourse.ensureLesson(COURSE_ID, L, true, () => lessonScreen(key, true), (m) => body.replaceChildren(h('button', { class: 'back-link', type: 'button', onclick: listScreen }, '← Các bài của khóa Hệ miễn dịch số'), h('p', {}, m)), retried)) return;
    const box = h('article', { class: 'aiw-lesson hmds-lesson' });
    if (L && canOpen(key)) box.innerHTML = '<h2>' + L.title + '</h2>' + (L.sub ? '<p class="sub">' + L.sub + '</p>' : '') + L.html;
    // Tự chấm các tình huống và nút "Em đã học xong bài này" (không áp dụng cho phần dành cho bố mẹ, phụ lục).
    if (L && canOpen(key) && tracked(key) && window.VungSkills) window.VungSkills.enhance(box, { course: COURSE_ID, key, title: L.title });
    else box.append(h('p', {}, L ? 'Bài này mở khi mua khóa Hệ miễn dịch số.' : 'Bài này sắp có.'));
    const keys = PARTS.flatMap((p) => p.keys).filter((k) => content()[k]);
    const i = keys.indexOf(key), prev = keys[i - 1], next = keys[i + 1];
    const nav = h('div', { class: 'aiw-nav' },
      prev ? h('button', { type: 'button', onclick: () => (canOpen(prev) ? lessonScreen(prev) : listScreen()) }, '← ' + no(prev)) : h('span'),
      next ? h('button', { type: 'button', onclick: () => (canOpen(next) ? lessonScreen(next) : listScreen()) }, no(next) + (canOpen(next) ? ' →' : ' 🔒')) : h('span'));
    body.replaceChildren(h('button', { class: 'back-link', type: 'button', onclick: listScreen }, '← Các bài của khóa Hệ miễn dịch số'), box, nav);
    window.scrollTo(0, 0);
  }

  window.HeMienDichSo = {
    open(c) { ctx = Object.assign(ctx, c || {}); body = document.getElementById('hmds-body'); listScreen(); },
    _keys: PARTS.flatMap((p) => p.keys), _free: FREE,
  };
})();
