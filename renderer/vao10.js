// Ôn thi vào lớp 10 (tặng kèm Lớp 9): kỳ thi năm 2027, lộ trình, cách ôn từng dạng câu Toán, Ngữ văn, Tiếng Anh, mẹo ngày thi.
// Tự đánh giá "Em đã làm được" lưu trên máy. Chạy offline, mọi chữ gán bằng textContent.
(function () {
  const C = window.VAO10_CONTENT;
  const KEY = 'nl-vao10-ky-nang';

  const h = (tag, attrs, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c === undefined || c === null || c === false) continue;
      n.append(c instanceof Node ? c : String(c));
    }
    return n;
  };

  const TABS = [
    ['ky-thi', 'Kỳ thi 2027'],
    ['lo-trinh', 'Lộ trình ôn'],
    ...C.SUBJECTS.map((s) => [s.id, s.name]),
    ['ngay-thi', 'Ngày thi'],
  ];

  const state = { tab: 'ky-thi', done: load() };
  let root = null;
  let onBack = null;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '{}');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (_) {
      return {};
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state.done)); } catch (_) { /* bỏ qua nếu không lưu được */ }
  }

  const list = (items) => h('ul', { class: 'nat-list' }, items.map((t) => h('li', {}, t)));
  const card = (title, ...body) => h('section', { class: 'thpt-card' }, title ? h('h2', {}, title) : null, ...body);

  function tabBar() {
    return h('nav', { class: 'thpt-tabs', 'aria-label': 'Các mục ôn thi vào lớp 10' },
      TABS.map(([id, label]) => h('button', {
        type: 'button',
        class: state.tab === id ? 'thpt-tab active' : 'thpt-tab',
        'aria-pressed': state.tab === id ? 'true' : 'false',
        onclick: () => { state.tab = id; render(); window.scrollTo(0, 0); },
      }, label)));
  }

  function progressRow() {
    return h('div', { class: 'thpt-grid' }, C.SUBJECTS.map((s) => {
      const p = C.progress(s, state.done);
      return h('button', { type: 'button', class: 'thpt-subject vao10-subj', onclick: () => { state.tab = s.id; render(); window.scrollTo(0, 0); } },
        h('div', { class: 'thpt-subject-name' }, s.name),
        h('div', { class: 'muted' }, `Đã làm được ${p}% kĩ năng`),
        h('div', { class: 'thpt-bar' }, h('span', { style: `width:${p}%` })));
    }));
  }

  function panelKyThi() {
    return h('div', {},
      card(C.EXAM.title,
        h('ul', { class: 'nat-list' }, C.EXAM.facts.map(([k, v]) => h('li', {}, h('span', {}, h('b', {}, `${k}: `), v)))),
        h('p', { class: 'muted' }, C.EXAM.note)),
      card('Tiến độ của em', h('p', { class: 'muted' }, 'Mỗi môn có danh sách kĩ năng cần làm được. Đánh dấu khi em tự làm đúng mà không xem lời giải.'), progressRow()));
  }

  function panelLoTrinh() {
    return h('div', {},
      ...C.PLAN.map((p) => card(`${p.when}: ${p.title}`, h('p', { class: 'vao10-goal' }, p.goal), list(p.tasks))),
      card('Lịch một tuần gợi ý',
        h('table', { class: 'exam-struct' },
          h('tr', {}, h('th', {}, 'Ngày'), h('th', {}, 'Việc cần làm')),
          C.WEEK.map(([d, t]) => h('tr', {}, h('td', {}, d), h('td', {}, t)))),
        h('p', { class: 'muted' }, 'Em có thể đổi ngày cho hợp lịch học trên lớp, miễn đủ thời lượng mỗi môn.')));
  }

  function skillBox(subject, topic) {
    return h('div', { class: 'vao10-skills' },
      h('p', { class: 'vao10-label' }, 'Em đã làm được'),
      topic.skills.map((text, i) => {
        const id = `${subject.id}.${topic.id}.${i}`;
        const input = h('input', { type: 'checkbox' });
        input.checked = !!state.done[id];
        input.addEventListener('change', () => {
          if (input.checked) state.done[id] = 1; else delete state.done[id];
          save();
          const bar = root && root.querySelector('.vao10-head-bar > span');
          const pct = root && root.querySelector('.vao10-head-pct');
          const p = C.progress(subject, state.done);
          if (bar) bar.style.width = `${p}%`;
          if (pct) pct.textContent = `Đã làm được ${p}% kĩ năng của môn ${subject.name}`;
        });
        return h('label', { class: 'vao10-skill' }, input, h('span', {}, text));
      }));
  }

  function panelSubject(s) {
    const p = C.progress(s, state.done);
    return h('div', {},
      card(`Cấu trúc đề ${s.name}`,
        h('p', { class: 'muted' }, `${s.time}. Theo đề chính thức của Nghệ An năm 2026.`),
        h('table', { class: 'exam-struct' },
          h('tr', {}, h('th', {}, 'Phần'), h('th', {}, 'Điểm'), h('th', {}, 'Nội dung')),
          s.structure.map(([a, b, c]) => h('tr', {}, h('td', {}, a), h('td', {}, b), h('td', {}, c)))),
        h('p', { class: 'muted vao10-head-pct' }, `Đã làm được ${p}% kĩ năng của môn ${s.name}`),
        h('div', { class: 'thpt-bar vao10-head-bar' }, h('span', { style: `width:${p}%` }))),
      ...s.topics.map((t) => card(t.title,
        h('p', { class: 'vao10-where' }, t.where),
        h('p', {}, h('b', {}, 'Đề hỏi gì: '), t.what),
        h('p', { class: 'vao10-label' }, 'Cách ôn'), list(t.how),
        h('p', { class: 'vao10-label' }, 'Lỗi hay gặp'), h('ul', { class: 'nat-list vao10-traps' }, t.traps.map((x) => h('li', {}, x))),
        skillBox(s, t))),
      card('Luyện đề', h('p', { class: 'muted' }, `Đề luyện ${s.name} theo đúng cấu trúc trên đang được biên soạn. Phần mềm tự cập nhật khi xong.`)));
  }

  function panelNgayThi() {
    return h('div', {},
      ...C.SUBJECTS.map((s) => card(`${s.name} · ${s.time.split(' · ')[0]}`, list(s.examDay))),
      card('Chuẩn bị chung', list([
        'Tối trước ngày thi soạn sẵn giấy tờ dự thi, bút, bút chì, thước, compa, máy tính cầm tay được phép mang.',
        'Ngủ đủ giấc, ăn sáng nhẹ, đến điểm thi sớm khoảng 30 phút.',
        'Thi xong môn nào thì để môn đó lại, không dò đáp án giữa các buổi thi.',
      ])));
  }

  function body() {
    if (state.tab === 'ky-thi') return panelKyThi();
    if (state.tab === 'lo-trinh') return panelLoTrinh();
    if (state.tab === 'ngay-thi') return panelNgayThi();
    const s = C.SUBJECTS.find((x) => x.id === state.tab);
    return s ? panelSubject(s) : panelKyThi();
  }

  function render() {
    if (!root) return;
    const back = h('button', { class: 'back-link', type: 'button', onclick: () => { if (onBack) onBack(); } }, '← Chọn môn học');
    root.replaceChildren(
      back,
      h('header', { class: 'screen-head' },
        h('p', { class: 'screen-kicker' }, 'Lớp 9 · Tặng kèm'),
        h('h1', {}, 'Ôn thi vào lớp 10'),
        h('p', { class: 'screen-sub' }, 'Toán, Ngữ văn, Tiếng Anh theo kỳ thi của Nghệ An: biết đề hỏi gì, ôn theo lộ trình, tự đánh dấu kĩ năng đã làm được.')),
      tabBar(),
      body());
  }

  window.Vao10 = {
    open(opts) {
      root = document.getElementById('examprep-body');
      onBack = (opts && opts.onBack) || null;
      state.tab = 'ky-thi';
      state.done = load();
      render();
    },
  };
})();
