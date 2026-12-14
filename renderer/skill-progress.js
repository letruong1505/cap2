/* Tiến độ khóa Kỹ năng: em tự chấm từng tình huống sau khi xem cách làm đúng, bấm "Em đã học xong bài này",
   danh sách bài có dấu ✓ và số tình huống nghĩ đúng, báo cáo cho phụ huynh có mục "Khóa Kỹ năng".
   Dữ liệu nằm trong nhật ký tiến độ (VungProgress, trường skills). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungSkills = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const NAMES = {
    'he-mien-dich-so': 'Hệ miễn dịch số',
    'lam-chu-the-gioi-so': 'Làm chủ thế giới số',
    'ranh-gioi-so': 'Ranh giới số',
    'cong-dan-so': 'Công dân số',
    'gia-su-ai': 'Gia sư AI',
    'tu-duy-lap-trinh-scratch': 'Tư duy & lập trình · Scratch',
    'tu-duy-lap-trinh-python': 'Tư duy & lập trình · Python',
  };
  const P = () => (typeof window !== 'undefined' ? window.VungProgress : null);
  const store = () => { try { return window.localStorage; } catch (e) { return null; } };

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

  /* Các tình huống trong bài: khối .hmds-q (tình huống kèm "Xem cách làm đúng"), hoặc câu hỏi gấp dạng "Câu 1. …" (Gia sư AI). */
  function scenarios(box) {
    const qs = Array.from(box.querySelectorAll('.hmds-q')).map((q) => q.querySelector('details')).filter(Boolean);
    if (qs.length) return qs;
    return Array.from(box.querySelectorAll('details')).filter((d) => {
      const s = d.querySelector('summary');
      return s && /^\s*(Câu|Tình huống)\s*\d+/i.test(s.textContent);
    });
  }

  function entry(course, key) {
    const p = P(); if (!p) return null;
    try { const d = p.load(store()); return ((d.skills || {})[course] || {})[key] || null; } catch (e) { return null; }
  }
  function update(fn) {
    const p = P(); if (!p) return null;
    const d = p.load(store()); fn(p, d); p.save(store(), d);
    if (window.VungProgressSync) try { window.VungProgressSync.schedule(); } catch (e) { /* bỏ qua */ }
    return d;
  }
  const fmtDay = (t) => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}`; };

  /* Gắn phần tự chấm sau mỗi tình huống và khung "Hoàn thành bài" ở cuối bài. */
  function enhance(box, opts) {
    if (!box || !opts || !opts.course || !opts.key) return;
    const { course, key } = opts;
    const qs = scenarios(box);
    const n = qs.length;
    const saved = entry(course, key);
    const picks = qs.map((_, i) => (saved && saved.r && (saved.r[i] === 1 || saved.r[i] === 0) ? saved.r[i] : -1));
    const status = h('p', { class: 'sk-status', role: 'status' });
    const finishBtn = h('button', { type: 'button', class: 'primary sk-finish' });

    function refresh() {
      const e = entry(course, key);
      const rated = picks.filter((k) => k !== -1).length;
      const good = picks.filter((k) => k === 1).length;
      const parts = [];
      if (e && e.done) parts.push(`✓ Em đã học xong bài này ngày ${fmtDay(e.at)}.`);
      if (n) parts.push(rated ? `Em tự chấm ${rated}/${n} tình huống, nghĩ đúng ${good}.` : `Bài có ${n} tình huống. Em nghĩ cách làm trước, rồi mở "${(qs[0].querySelector('summary') || {}).textContent || 'Xem cách làm đúng'}" và tự chấm nhé.`);
      if (n && rated < n && !(e && e.done)) parts.push(`Còn ${n - rated} tình huống chưa tự chấm.`);
      status.textContent = parts.join(' ');
      finishBtn.textContent = e && e.done ? 'Cập nhật kết quả bài này' : 'Em đã học xong bài này';
    }

    qs.forEach((d, i) => {
      const yes = h('button', { type: 'button', class: 'sk-rate-btn', 'aria-pressed': String(picks[i] === 1) }, 'Đúng như em nghĩ');
      const no = h('button', { type: 'button', class: 'sk-rate-btn', 'aria-pressed': String(picks[i] === 0) }, 'Em nghĩ khác');
      const row = h('div', { class: 'sk-rate', role: 'group', 'aria-label': `Tự chấm tình huống ${i + 1}` },
        h('span', { class: 'sk-rate-q' }, 'Em có nghĩ đúng như vậy không?'), yes, no);
      const show = () => { row.hidden = !(d.open || picks[i] !== -1); };
      const pick = (v) => {
        picks[i] = v;
        yes.setAttribute('aria-pressed', String(v === 1)); no.setAttribute('aria-pressed', String(v === 0));
        update((p, data) => p.rateSkill(data, course, key, i, v, n));
        refresh();
      };
      yes.addEventListener('click', () => pick(1));
      no.addEventListener('click', () => pick(0));
      d.addEventListener('toggle', show);
      d.after(row);
      show();
    });

    finishBtn.addEventListener('click', () => {
      update((p, data) => { picks.forEach((v, i) => p.rateSkill(data, course, key, i, v, n)); p.finishSkill(data, course, key, n, opts.title, Date.now()); });
      refresh();
      if (opts.onDone) try { opts.onDone(); } catch (e) { /* bỏ qua */ }
    });
    refresh();
    box.append(h('section', { class: 'sk-finish-box' },
      h('h3', {}, 'Hoàn thành bài'),
      status,
      n ? h('p', { class: 'sk-note' }, 'Điểm là số tình huống em nghĩ đúng. Nghĩ khác cũng không sao: đọc lại cách làm đúng rồi kể cho bố mẹ nghe nhé.') : null,
      finishBtn));
  }

  /* Dấu trên danh sách bài: "✓" (và số tình huống nghĩ đúng) cho bài đã học xong. */
  function markRow(row, course, key) {
    const e = entry(course, key);
    if (!row || !e || !e.done) return;
    const m = h('span', { class: 'lesson-mark done' }, e.n ? `✓ ${e.c}/${e.n}` : '✓');
    m.title = e.n ? `Đã học xong, nghĩ đúng ${e.c}/${e.n} tình huống` : 'Đã học xong';
    row.classList.add('is-done');
    const lock = row.querySelector('.lesson-lock');
    if (lock) row.insertBefore(m, lock); else row.append(m);
    const name = row.querySelector('.lesson-name');
    row.setAttribute('aria-label', `${(row.querySelector('.lesson-no') || {}).textContent || ''} ${name ? name.textContent : ''}, đã học xong`.trim());
  }

  /* Dòng "Đã học xong x/y bài" ở đầu danh sách bài của khóa. keys: các bài tính tiến độ (bỏ phần dành cho bố mẹ). */
  function summaryLine(course, keys) {
    const p = P(); if (!p || !keys || !keys.length) return null;
    let all = {};
    try { all = (p.load(store()).skills || {})[course] || {}; } catch (e) { all = {}; }
    const done = keys.filter((k) => all[k] && all[k].done).length;
    if (!done) return null;
    const pct = Math.round((100 * done) / keys.length);
    const fill = h('span'); fill.style.width = pct + '%';
    return h('div', { class: 'lesson-progress' },
      h('p', { class: 'lp-text' }, h('b', {}, `Đã học xong ${done}/${keys.length} bài`)),
      h('div', { class: 'lp-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(keys.length), 'aria-valuenow': String(done), 'aria-label': 'Số bài đã học xong' }, fill));
  }

  /* Mục "Khóa Kỹ năng" trong báo cáo cho phụ huynh; null nếu con chưa học xong bài nào. */
  function reportBox(data) {
    const p = P(); if (!p || !data) return null;
    const list = p.skillSummary(data);
    if (!list.length) return null;
    const box = h('div', { class: 'goal-box sk-report' }, h('h2', {}, 'Khóa Kỹ năng'));
    list.forEach((c) => {
      box.append(h('p', {}, h('b', {}, NAMES[c.course] || c.course), `: đã học xong ${c.done} bài`,
        c.total ? ` · tự chấm nghĩ đúng ${c.correct}/${c.total} tình huống (${Math.round((100 * c.correct) / c.total)}%)` : '',
        ` · gần nhất ngày ${fmtDay(c.last)}`));
      const ul = h('ul', { class: 'sk-report-list' });
      c.lessons.slice(0, 5).forEach((l) => ul.append(h('li', {}, `${l.title || l.key}${l.n ? ` · nghĩ đúng ${l.c}/${l.n}` : ''} · ${fmtDay(l.at)}`)));
      box.append(ul);
    });
    box.append(h('p', { class: 'meta' }, 'Điểm là con tự chấm sau khi xem cách làm đúng. Bố mẹ có thể hỏi con kể lại một tình huống để cùng trao đổi.'));
    return box;
  }

  return { NAMES, scenarios, enhance, markRow, summaryLine, reportBox };
});
