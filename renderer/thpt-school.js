// Mục "Lọc điểm & chọn trường" trong Ôn thi THPT: lấy điểm 4 môn (từ thi thử, từ bài ôn luyện lớp 12, hoặc em tự nhập),
// tính điểm xét tuyển theo từng khối, rồi lọc ngành theo điểm chuẩn 2026 của các trường: theo miền, nhóm ngành, khối, từ khóa.
// Chỉ để tham khảo. Mọi chữ gán bằng textContent, chạy offline.
(function () {
  const L = window.THPT_SCHOOL_LOGIC;
  const KEY = 'nl-thpt-diem';
  const REGIONS = [['bac', 'Miền Bắc'], ['trung', 'Miền Trung'], ['nam', 'Miền Nam']];
  const SOURCES = [['thi-thu', 'Điểm thi thử'], ['on-luyen', 'Ước từ bài ôn luyện'], ['tu-nhap', 'Em tự nhập']];
  const SHOW = 12;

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
  const fmt = (x) => (Math.round(x * 100) / 100).toString().replace('.', ',');
  const dateVi = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        kv: L.KV[v.kv] !== undefined ? v.kv : 'KV3',
        dt: L.DT[v.dt] !== undefined ? v.dt : 'none',
        regions: Array.isArray(v.regions) ? v.regions.filter((r) => REGIONS.some((x) => x[0] === r)) : [],
        src: SOURCES.some((x) => x[0] === v.src) ? v.src : '',
        manual: v.manual && typeof v.manual === 'object' ? v.manual : {},
        field: L.FIELDS.some((f) => f.id === v.field) ? v.field : '',
      };
    } catch (_) { return { kv: 'KV3', dt: 'none', regions: [], src: '', manual: {}, field: '' }; }
  }
  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify({ kv: st.kv, dt: st.dt, regions: st.regions, src: st.src, manual: st.manual, field: st.field })); } catch (_) { /* bỏ qua nếu không lưu được */ }
  }

  function attemptsOf() {
    try {
      const P = window.VungProgress;
      const d = P && P.load(window.localStorage);
      return (d && d.attempts) || [];
    } catch (_) { return []; }
  }

  // Dựng mục. picked: 2 mã môn tự chọn; nameOf: mã môn -> tên hiển thị; extra.examScores(): điểm thi thử {mã môn: {score, n}}.
  function panel(picked, nameOf, extra) {
    const st = load();
    st.query = ''; st.open = {}; st.khoi = '';
    const wrap = h('div', {});
    const data = window.THPT_SCHOOL_DATA || {};
    const subjects = ['TO', 'VA', ...picked];
    const label = (m) => (m === 'TO' ? 'Toán' : m === 'VA' ? 'Ngữ văn' : nameOf(m));
    const exam = (extra && typeof extra.examScores === 'function' ? extra.examScores() : {}) || {};
    // Mặc định: có điểm thi thử của môn nào trong 4 môn thì dùng điểm thi thử, không thì ước từ bài ôn luyện.
    if (!st.src) st.src = subjects.some((m) => exam[m]) ? 'thi-thu' : 'on-luyen';

    function render() {
      save(st);
      const est = L.estimateScores(attemptsOf(), 12);
      const scores = {};
      let rows;
      if (st.src === 'thi-thu') {
        for (const m of subjects) if (exam[m]) scores[m] = exam[m].score;
        rows = subjects.map((m) => h('div', { class: 'sch-field' }, h('span', {}, label(m)),
          h('b', { class: exam[m] ? '' : 'muted' }, exam[m] ? `${fmt(exam[m].score)} (trung bình ${exam[m].n} lần thi thử gần nhất)` : 'Chưa thi thử')));
      } else if (st.src === 'on-luyen') {
        for (const [m, e] of Object.entries(est)) if (e.enough) scores[m] = e.score;
        rows = subjects.map((m) => {
          const e = est[m];
          const txt = !e ? 'Chưa có bài ôn' : !e.enough ? `Mới ${e.questions} câu, cần ít nhất 20 câu` : `${fmt(e.score)} (${e.questions} câu, ${e.lessons} bài)`;
          return h('div', { class: 'sch-field' }, h('span', {}, label(m)), h('b', { class: e && e.enough ? '' : 'muted' }, txt));
        });
      } else {
        for (const m of subjects) { const v = L.parseScore(st.manual[m]); if (v !== null) scores[m] = v; }
        rows = subjects.map((m) => h('label', { class: 'sch-field' }, h('span', {}, label(m)),
          h('input', { type: 'text', inputmode: 'decimal', 'aria-label': `Điểm ${label(m)}`, value: st.manual[m] || '', placeholder: '0 – 10', autocomplete: 'off',
            onchange: (e) => {
              const v = e.target.value.trim();
              if (v && L.parseScore(v) === null) { e.target.value = st.manual[m] || ''; return; }
              st.manual[m] = v; render();
            } })));
      }
      const ks = L.khoiScores(scores, picked, st.kv, st.dt);
      if (st.khoi && !ks[st.khoi]) st.khoi = '';
      const field = L.FIELDS.find((f) => f.id === st.field);
      const groups = L.suggest(data, ks, { regions: st.regions, query: st.query, keywords: field ? field.words : [], khoi: st.khoi });
      const filled = Object.keys(ks).length > 0;
      const srcNote = st.src === 'thi-thu'
        ? 'Lấy trung bình 3 lần thi thử gần nhất của mỗi môn (mục Thi thử).'
        : st.src === 'on-luyen'
          ? 'Tự tính từ các bài ôn luyện lớp 12 em đã làm trong app (khoảng 60 câu gần nhất của mỗi môn). Ngữ văn chưa có bài ôn nên chưa có điểm.'
          : 'Nhập điểm em dự kiến hoặc điểm thi thật (thang 10, ví dụ 7,75) để lọc ngành.';
      const chip = (on, text, onclick) => h('button', { type: 'button', class: on ? 'thpt-tab active' : 'thpt-tab', 'aria-pressed': on ? 'true' : 'false', onclick }, text);

      wrap.replaceChildren(
        h('section', { class: 'thpt-card' },
          h('h2', {}, 'Điểm 4 môn của em'),
          h('div', { class: 'nat-chips sch-regions', role: 'group', 'aria-label': 'Lấy điểm từ' },
            SOURCES.map(([id, name]) => chip(st.src === id, name, () => { st.src = id; render(); }))),
          h('p', { class: 'muted' }, srcNote),
          h('div', { class: 'sch-inputs' }, rows),
          h('div', { class: 'sch-inputs' },
            h('label', { class: 'sch-field' }, h('span', {}, 'Khu vực ưu tiên'),
              h('select', { 'aria-label': 'Khu vực ưu tiên', onchange: (e) => { st.kv = e.target.value; render(); } },
                Object.keys(L.KV).map((k) => h('option', { value: k, selected: st.kv === k }, L.KV_LABEL[k])))),
            h('label', { class: 'sch-field' }, h('span', {}, 'Đối tượng ưu tiên'),
              h('select', { 'aria-label': 'Đối tượng ưu tiên', onchange: (e) => { st.dt = e.target.value; render(); } },
                Object.keys(L.DT).map((k) => h('option', { value: k, selected: st.dt === k }, L.DT_LABEL[k])))))),

        h('section', { class: 'thpt-card' },
          h('h2', {}, 'Điểm xét tuyển theo từng khối'),
          filled
            ? h('div', { class: 'nat-chips' }, Object.entries(ks).sort((a, b) => b[1].score - a[1].score).map(([k, v]) =>
                h('span', {}, `Khối ${k}: ${fmt(v.score)}${v.bonus ? ` (gồm ưu tiên ${fmt(v.bonus)})` : ''}`)))
            : h('p', { class: 'muted' }, 'Chưa đủ điểm các môn trong khối. Em thi thử thêm, làm thêm bài ôn hoặc tự nhập điểm.'),
          h('p', { class: 'muted' }, 'Điểm ưu tiên: dưới 22,5 điểm được cộng đủ; từ 22,5 điểm trở lên giảm dần theo công thức của Bộ GD&ĐT (Thông tư 06/2026/TT-BGDĐT).')),

        h('section', { class: 'thpt-card' },
          h('h2', {}, 'Lọc ngành theo điểm chuẩn 2026'),
          h('p', { class: 'vao10-label' }, 'Miền'),
          h('div', { class: 'nat-chips sch-regions', role: 'group', 'aria-label': 'Chọn miền' },
            [['', 'Cả nước'], ...REGIONS].map(([id, name]) => chip(id === '' ? st.regions.length === 0 : st.regions.includes(id), name, () => {
              if (id === '') st.regions = [];
              else st.regions = st.regions.includes(id) ? st.regions.filter((r) => r !== id) : [...st.regions, id];
              render();
            }))),
          h('p', { class: 'vao10-label' }, 'Nhóm ngành'),
          h('div', { class: 'nat-chips sch-regions', role: 'group', 'aria-label': 'Nhóm ngành' },
            [{ id: '', name: 'Tất cả' }, ...L.FIELDS].map((f) => chip(st.field === f.id, f.name, () => { st.field = f.id; render(); }))),
          h('div', { class: 'sch-inputs' },
            h('label', { class: 'sch-field' }, h('span', {}, 'Chỉ xét khối'),
              h('select', { 'aria-label': 'Chỉ xét khối', onchange: (e) => { st.khoi = e.target.value; render(); } },
                h('option', { value: '', selected: !st.khoi }, 'Mọi khối em có'),
                Object.keys(ks).map((k) => h('option', { value: k, selected: st.khoi === k }, `Khối ${k}`)))),
            h('label', { class: 'sch-field' }, h('span', {}, 'Tìm ngành hoặc trường'),
              h('input', { type: 'search', 'aria-label': 'Tìm ngành hoặc trường', value: st.query, autocomplete: 'off',
                onchange: (e) => { st.query = e.target.value; render(); } }))),
          h('ul', { class: 'nat-list sch-meta' }, REGIONS.map(([id, name]) => {
            const d = data[id];
            return h('li', {}, h('b', {}, `${name}: `), d && d.schools.length
              ? `${d.schools.length} trường (${d.schools.map((s) => s.short).join(', ')}). Cập nhật ${dateVi(d.updated)}.`
              : 'chưa có dữ liệu.');
          })),
          !filled ? h('p', { class: 'muted' }, 'Có điểm các môn trong khối thì app mới lọc được ngành.') : L.BANDS.map((b) => band(b, groups[b.id]))),

        h('section', { class: 'thpt-card' },
          h('h2', {}, 'Lưu ý khi dùng'),
          h('ul', { class: 'nat-list' },
            h('li', {}, 'Chỉ dùng điểm chuẩn xét điểm thi tốt nghiệp THPT năm 2026. Điểm chuẩn mỗi năm thay đổi theo đề thi và số thí sinh đăng ký.'),
            h('li', {}, 'Phần mềm chưa có đủ mọi trường và mọi ngành. Chưa tính xét học bạ, đánh giá năng lực, ngành năng khiếu, chứng chỉ ngoại ngữ và điểm cộng của từng trường.'),
            h('li', {}, 'Một số trường quy định độ lệch điểm giữa các tổ hợp. Hãy đối chiếu đề án tuyển sinh chính thức của trường trước khi đăng ký nguyện vọng.'))));
    }

    function band(b, list) {
      const open = !!st.open[b.id];
      const shown = open ? list : list.slice(0, SHOW);
      return h('div', { class: `sch-band sch-${b.id}` },
        h('h3', {}, `${b.label} (${list.length})`),
        h('p', { class: 'muted' }, b.hint),
        list.length === 0 ? h('p', { class: 'muted' }, 'Chưa có ngành nào trong nhóm này.') : h('div', { class: 'sch-table', role: 'table' },
          shown.map((x) => h('div', { class: 'sch-row', role: 'row' },
            h('div', { class: 'sch-main' }, h('b', {}, x.name), h('span', { class: 'muted' }, x.school)),
            h('div', { class: 'sch-nums' }, `Khối ${x.khoi} · chuẩn ${fmt(x.cut)} · em ${fmt(x.mine)} (${x.diff >= 0 ? '+' : ''}${fmt(x.diff)})`)))),
        list.length > SHOW ? h('button', { type: 'button', class: 'ghost', onclick: () => { st.open[b.id] = !open; render(); } }, open ? 'Thu gọn' : `Xem thêm ${list.length - SHOW} ngành`) : null);
    }

    render();
    return wrap;
  }

  window.ThptSchool = { panel };
})();
