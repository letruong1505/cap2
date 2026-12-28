// Ôn thi THPT (lớp 12), dùng chung cả nước: kỳ thi 2027, tổ hợp và khối, lộ trình, cách ôn từng môn, thi thử tính giờ,
// kết quả thi thử và lọc điểm, chọn trường.
// Thi thử các môn trắc nghiệm dựng tự động từ câu hỏi lớp 12 trong app (renderer/thpt-de.js), chạy bằng VungExam (renderer/exam.js);
// Toán có thêm 3 đề soạn sẵn; Ngữ văn có 2 đề tự luận, tự chấm theo ý. Chạy offline, mọi chữ gán bằng textContent.
(function () {
  const D = window.THPT_EXAM_DATA;
  const C = window.THPT_CONTENT;
  const DE = window.THPT_DE;
  const KEY = 'nl-thpt-chon';
  const SCORE_KEY = 'nl-thpt-thi-thu';
  const SEEN_KEY = 'nl-thpt-da-gap';
  const SKILL_KEY = 'nl-thpt-ky-nang';
  const DRAFT_KEY = 'nl-thpt-bai';
  const GPA_KEY = 'nl-thpt-hoc-ba';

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
    ['chon', 'Tổ hợp & khối'],
    ['lo-trinh', 'Lộ trình ôn'],
    ['mon', 'Ôn từng môn'],
    ['thi-thu', 'Thi thử'],
    ['ket-qua', 'Kết quả'],
    ['truong', 'Lọc điểm & chọn trường'],
  ];

  // view: null (các mục) hoặc { mode: 'van', exam, phase }.
  const state = { tab: 'ky-thi', picked: [], subject: 'TO', view: null, busy: null };
  let root = null;
  let hooks = {};
  let timer = null;
  let examRunning = false;

  const readJson = (key) => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || '{}');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (_) {
      return {};
    }
  };
  const writeJson = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (_) { /* bỏ qua nếu không lưu được */ } };
  const fmt = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } examRunning = false; };
  const nameOf = (id) => D.nameOf(id);
  const list = (items) => h('ul', { class: 'nat-list' }, items.map((t) => h('li', {}, t)));
  const card = (title, ...body) => h('section', { class: 'thpt-card' }, title ? h('h2', {}, title) : null, ...body);

  // Tổ hợp đã chọn. Bản cũ lưu mảng mã môn; bản mới lưu { picked }.
  function loadPicked() {
    let raw = [];
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '[]');
      raw = Array.isArray(v) ? v : (v && Array.isArray(v.picked) ? v.picked : []);
    } catch (_) { raw = []; }
    const ids = D.ELECTIVES.map((e) => e.id);
    const ok = raw.filter((id, i) => ids.includes(id) && raw.indexOf(id) === i).slice(0, 2);
    return ok.length === 2 && !D.validPair(ok) ? ok.slice(0, 1) : ok;
  }
  function savePicked() { writeJson(KEY, { picked: state.picked }); }

  function togglePick(id) {
    const i = state.picked.indexOf(id);
    if (i >= 0) state.picked.splice(i, 1);
    else {
      // Công nghệ công nghiệp và nông nghiệp không chọn cùng nhau: chọn cái này thì bỏ cái kia.
      const clash = D.EXCLUSIVE.find((p) => p.includes(id));
      if (clash) state.picked = state.picked.filter((x) => !clash.includes(x));
      if (state.picked.length >= 2) state.picked.shift();
      state.picked.push(id);
    }
    savePicked();
    render();
  }

  const examSubjects = () => ['TO', 'VA', ...state.picked];

  // ---- Điểm thi thử ----
  function saveScore(subject, title, score) {
    const all = readJson(SCORE_KEY);
    all[subject] = (Array.isArray(all[subject]) ? all[subject] : []).concat({ t: Date.now(), title, score }).slice(-20);
    writeJson(SCORE_KEY, all);
  }
  const scoresOf = (subject) => { const a = readJson(SCORE_KEY)[subject]; return Array.isArray(a) ? a : []; };
  // Điểm đại diện của môn: trung bình 3 lần thi thử gần nhất.
  function recentAvg(subject) {
    const a = scoresOf(subject).slice(-3);
    if (!a.length) return null;
    return { score: Math.round((a.reduce((s, x) => s + x.score, 0) / a.length) * 100) / 100, n: a.length };
  }
  function examScores() {
    const out = {};
    for (const id of Object.keys(D.SUBJECTS)) { const r = recentAvg(id); if (r) out[id] = r; }
    return out;
  }

  function go(tab) { stopTimer(); state.view = null; state.tab = tab; render(); window.scrollTo(0, 0); }

  function tabBar() {
    return h('nav', { class: 'thpt-tabs', 'aria-label': 'Các mục ôn thi' },
      TABS.map(([id, label]) => h('button', {
        type: 'button',
        class: state.tab === id ? 'thpt-tab active' : 'thpt-tab',
        'aria-pressed': state.tab === id ? 'true' : 'false',
        onclick: () => go(id),
      }, label)));
  }

  function structureText(id) {
    const s = D.SUBJECTS[id];
    if (s.essay) return 'Tự luận: Đọc hiểu 4 điểm; Viết 6 điểm (đoạn văn khoảng 200 chữ 2 điểm, bài văn khoảng 600 chữ 4 điểm).';
    const [[n1, e1], [n2], [n3, e3]] = s.parts;
    const out = [`${n1} câu nhiều lựa chọn (${fmt(e1)} điểm/câu)`];
    if (n2) out.push(`${n2} câu đúng–sai, mỗi câu 4 ý (tối đa 1 điểm/câu)`);
    if (n3) out.push(`${n3} câu trả lời ngắn (${fmt(e3)} điểm/câu)`);
    return out.join('; ') + '.';
  }
  const table = (rows) => h('div', { class: 'sch-table', role: 'table' }, rows.map(([a, b, sub]) => h('div', { class: 'sch-row', role: 'row' },
    h('div', { class: 'sch-main' }, h('b', {}, a), sub ? h('span', { class: 'muted' }, sub) : null), h('div', { class: 'sch-nums' }, b))));

  // ---- Mục Kỳ thi 2027 ----
  function panelKyThi() {
    const ids = ['TO', 'VA', ...D.ELECTIVES.map((e) => e.id)];
    return h('div', {},
      card('Kỳ thi tốt nghiệp THPT qua các năm', h('ul', { class: 'nat-list' }, D.YEARS.map((y) => h('li', {}, h('b', {}, `${y.years}: `), y.text)))),
      card('Cấu trúc đề từng môn',
        h('p', { class: 'muted' }, 'Theo định dạng đề từ năm 2025 (đề 2025 và 2026 giữ nguyên). Câu đúng–sai: đúng 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm.'),
        table(ids.map((id) => [nameOf(id), structureText(id), `${D.SUBJECTS[id].minutes} phút`]))),
      card('Điểm tốt nghiệp và điểm xét tuyển', list(C.SCORING)),
      card('Lưu ý', list([
        'Ngoại ngữ trong app là Tiếng Anh. Thí sinh có thể thi ngoại ngữ khác (Pháp, Trung, Nhật…) theo quy chế.',
        `Nội dung cập nhật ngày ${C.UPDATED.split('-').reverse().join('/')} theo dự thảo quy chế 2027. Khi Bộ GD&ĐT ban hành quy chế và lịch thi chính thức, app sẽ cập nhật.`,
      ])),
      h('button', { type: 'button', class: 'vao10-go', onclick: () => go('chon') }, 'Chọn tổ hợp của em'));
  }

  // ---- Mục Tổ hợp & khối ----
  function panelChon() {
    const picked = state.picked;
    const khoi = D.khoiFor(picked);
    const summary = picked.length < 2 || !khoi
      ? h('p', { class: 'muted' }, `Đã chọn ${picked.length}/2 môn. Chọn đủ 2 môn để xem khối xét tuyển.`)
      : h('div', {},
          h('p', { class: 'thpt-combo' }, `Toán + Ngữ văn + ${picked.map(nameOf).join(' + ')}`),
          h('p', { class: 'muted' }, `Với 4 môn này em dùng được ${khoi.length} khối xét tuyển:`),
          table(khoi.map((k) => [`Khối ${k}`, D.KHOI[k].map(nameOf).join(', ')])));
    const combos = D.allCombos();
    return h('div', {},
      card('Chọn 2 môn tự chọn',
        h('p', { class: 'muted' }, 'Ngữ văn và Toán là 2 môn bắt buộc. Chọn 2 trong 10 môn tự chọn. Công nghệ có hai định hướng, em chọn định hướng em học ở trường.'),
        h('div', { class: 'thpt-grid', role: 'group', 'aria-label': 'Môn tự chọn' },
          D.ELECTIVES.map((e) => h('button', {
            type: 'button',
            class: picked.includes(e.id) ? 'thpt-pick sel' : 'thpt-pick',
            'aria-pressed': picked.includes(e.id) ? 'true' : 'false',
            onclick: () => togglePick(e.id),
          }, e.name)))),
      card('Tổ hợp của em', summary,
        h('p', { class: 'muted' }, 'Mỗi khối lấy 3 trong 4 môn em thi. Ngành, trường dùng khối nào thì xem ở mục Lọc điểm & chọn trường.')),
      card(`Bảng tổng hợp ${combos.length} tổ hợp thi`,
        h('p', { class: 'muted' }, 'Mỗi dòng là 2 môn tự chọn (cộng Toán, Ngữ văn) và các khối tương ứng, theo mã các trường đại học công bố từ năm 2025. Luôn đối chiếu đề án tuyển sinh của trường.'),
        h('details', { class: 'vao10-sol' }, h('summary', {}, 'Xem bảng'),
          table(combos.map((c) => [c.ids.map(nameOf).join(' + '), c.khoi.join(', ')])))));
  }

  // ---- Mục Lộ trình ----
  function panelLoTrinh() {
    return h('div', {},
      ...C.ROADMAP.map((r) => card(`${r.phase} · ${r.when}`, h('p', { class: 'vao10-goal' }, r.goal), list(r.tasks))),
      card('Tuần mẫu', table(C.WEEK)),
      card('Ngày thi', list(C.EXAM_DAY)));
  }

  // ---- Mục Ôn từng môn ----
  function subjectChips(ids, current, onPick) {
    return h('div', { class: 'nat-chips sch-regions', role: 'group', 'aria-label': 'Chọn môn' }, ids.map((id) => h('button', {
      type: 'button', class: current === id ? 'thpt-tab active' : 'thpt-tab', 'aria-pressed': current === id ? 'true' : 'false',
      onclick: () => onPick(id),
    }, nameOf(id))));
  }
  const allSubjects = () => [...new Set([...examSubjects(), ...Object.keys(D.SUBJECTS)])];

  function panelMon() {
    const ids = allSubjects();
    const id = ids.includes(state.subject) ? state.subject : 'TO';
    const g = C.GUIDES[id];
    const done = readJson(SKILL_KEY);
    const skillBox = h('div', { class: 'vao10-skills' }, g.skills.map((t, i) => {
      const key = `${id}:${i}`;
      const input = h('input', { type: 'checkbox' });
      input.checked = !!done[key];
      input.addEventListener('change', () => { const d = readJson(SKILL_KEY); if (input.checked) d[key] = true; else delete d[key]; writeJson(SKILL_KEY, d); render(); });
      return h('label', { class: 'vao10-skill' }, input, h('span', {}, t));
    }));
    const doneN = g.skills.filter((_, i) => done[`${id}:${i}`]).length;
    const app = D.SUBJECTS[id].app;
    return h('div', {},
      h('p', { class: 'muted' }, state.picked.length === 2 ? 'Bốn môn đầu là 4 môn em thi.' : 'Chọn tổ hợp ở mục Tổ hợp & khối để 4 môn em thi lên đầu.'),
      subjectChips(ids, id, (x) => { state.subject = x; render(); }),
      card(nameOf(id),
        h('p', { class: 'vao10-goal' }, g.goal),
        h('p', {}, h('b', {}, 'Đề thi: '), `${D.SUBJECTS[id].minutes} phút. ${structureText(id)}`),
        h('p', { class: 'muted' }, g.scope)),
      card('Chủ đề trọng tâm', ...g.topics.map((t) => h('div', {}, h('p', { class: 'vao10-label' }, t.name), list(t.points)))),
      card('Dạng câu và cách làm', table(g.dang)),
      card('Lỗi hay gặp', h('ul', { class: 'nat-list vao10-traps' }, g.mistakes.map((t) => h('li', {}, t)))),
      card('Chia giờ trong phòng thi', table(C.timingFor(id))),
      card(`Tự đánh giá: ${doneN}/${g.skills.length} kĩ năng đã làm được`, h('p', { class: 'muted' }, 'Tích những việc em đã tự làm được, không cần xem lời giải.'), skillBox),
      app ? chapterCard(app) : null,
      h('button', { type: 'button', class: 'vao10-go', onclick: () => { state.subject = id; go('thi-thu'); } }, `Thi thử ${nameOf(id)}`));
  }

  // Các chương Lớp 12 của môn trong app, mỗi chương mở được Ôn tập chương.
  function chapterCard(app) {
    const box = h('div', {}, h('p', { class: 'muted' }, 'Đang tải mục lục…'));
    const wrap = card('Ôn theo chương Lớp 12 trong app', box);
    Promise.resolve(hooks.manifest ? hooks.manifest(`${app}12`) : null).then((m) => {
      const CX = window.VungChapterExtras;
      const chs = m && CX ? CX.chapters(m, `${app}12`).filter((c) => c.lessons.length) : [];
      if (!chs.length) { box.replaceChildren(h('p', { class: 'muted' }, 'Chưa có mục lục môn này trên máy.')); return; }
      box.replaceChildren(
        h('p', { class: 'muted' }, 'Ôn tập chương trộn câu từ các bài trong chương và chỉ ra bài nào còn yếu. Chương có dấu khóa cần Giáo trình Văn hóa lớp 12.'),
        ...chs.map((c) => h('div', { class: 'vao10-exam-row' },
          h('span', {}, c.reviewLocked ? `${c.title} (chưa mở khóa)` : c.title),
          h('button', { type: 'button', class: 'vao10-go', onclick: () => hooks.openLesson && hooks.openLesson(c.reviewPath) }, 'Ôn tập chương'))));
    }).catch(() => box.replaceChildren(h('p', { class: 'muted' }, 'Chưa mở được mục lục môn này.')));
    return wrap;
  }

  // ---- Mục Thi thử ----
  function panelThiThu() {
    const ids = allSubjects();
    const id = ids.includes(state.subject) ? state.subject : 'TO';
    const s = D.SUBJECTS[id];
    const hist = scoresOf(id);
    const last = hist[hist.length - 1];
    const rows = [];
    const row = (text, label, onclick, disabled) => h('div', { class: 'vao10-exam-row' }, h('span', {}, text),
      h('button', { type: 'button', class: 'vao10-go', disabled: disabled ? true : undefined, onclick }, label));
    if (id === 'VA') {
      DE.VAN.forEach((e) => rows.push(row(`${e.title} (${e.minutes} phút, tự chấm theo ý)`, 'Làm đề', () => openVan(e))));
    } else if (s.app) {
      const n = s.parts.reduce((a, p) => a + p[0], 0);
      rows.push(row(`Đề mới: ${s.minutes} phút, ${n} câu, lấy câu từ các bài Lớp 12, ưu tiên câu em chưa gặp`,
        state.busy === id ? 'Đang dựng đề…' : 'Làm đề mới', () => startGenerated(id), !!state.busy));
      if (id === 'TO') [1, 2, 3].forEach((k) => rows.push(row(`Đề thi thử tốt nghiệp số ${k} (90 phút, soạn sẵn)`, 'Làm đề', () => startFixedToan(k))));
    }
    return h('div', {},
      h('p', { class: 'muted' }, 'Chọn môn rồi làm đề tính giờ như thi thật. Điểm thi thử được lưu để xem tiến bộ và để lọc trường.'),
      subjectChips(ids, id, (x) => { state.subject = x; render(); }),
      card(`${nameOf(id)} · ${s.minutes} phút`,
        h('p', { class: 'muted' }, structureText(id)),
        rows.length ? rows : h('p', { class: 'muted' }, 'App chưa có bài Lớp 12 của môn này nên chưa có đề thi thử. Em xem mục Ôn từng môn để ôn theo sách.'),
        s.app ? h('p', { class: 'muted' }, s.parts[1][0] ? 'Câu đúng–sai trong đề mới: mỗi ý là một câu hỏi kèm một câu trả lời, em xét câu trả lời đó đúng hay sai. Đề thi thật có thêm một phần kiến thức lớp 10, 11.' : 'Đề thi thật có thêm một phần kiến thức lớp 10, 11.') : null,
        last ? h('p', { class: 'meta' }, `Lần thi gần nhất: ${fmt(last.score)}/10 (${last.title}).`) : null));
  }

  function backToThpt() {
    stopTimer();
    if (hooks.show) hooks.show();
    render();
    window.scrollTo(0, 0);
  }

  // Đề dựng tự động từ các bài Lớp 12 của môn.
  async function startGenerated(id) {
    const s = D.SUBJECTS[id];
    if (!hooks.manifest || !hooks.loadLesson || !window.VungExam || state.busy) return;
    state.busy = id; render();
    try {
      const m = await hooks.manifest(`${s.app}12`);
      const files = [];
      let locked = 0;
      for (const b of (m && m.books) || []) {
        if (b.id === 'de-thi') continue;
        for (const c of b.chapters || []) {
          for (const l of c.lessons || []) {
            if (!l || !l.file || (l.mode && l.mode !== 'practice')) continue;
            if (l.locked) { locked += 1; continue; }
            files.push({ chapter: c.title, file: `${s.app}12/${l.file}` });
          }
        }
      }
      const lessons = [];
      for (const f of files) {
        try {
          const les = await hooks.loadLesson(f.file);
          if (les && Array.isArray(les.items) && les.kind !== 'exam') lessons.push({ chapter: f.chapter, file: f.file, items: les.items });
        } catch (_) { locked += 1; }
      }
      const seenAll = readJson(SEEN_KEY);
      const seen = Array.isArray(seenAll[id]) ? seenAll[id] : [];
      const no = scoresOf(id).length + 1;
      const built = DE.build(s.parts, DE.collect(lessons), { seed: Date.now() % 2147483647, seen });
      state.busy = null;
      if (built.short.p1 + built.short.p2 + built.short.p3 > 0) {
        render();
        const msg = locked > 0
          ? 'Máy chưa mở khóa đủ bài Lớp 12 của môn này nên chưa dựng được đề đủ câu. Đề thi thử dùng câu hỏi của Giáo trình Văn hóa lớp 12.'
          : 'Ngân hàng câu hỏi môn này chưa đủ để dựng một đề đầy đủ.';
        if (window.VungDialog) {
          if (locked > 0 && hooks.purchase) {
            if (await window.VungDialog.confirm(msg, { title: 'Chưa dựng được đề', ok: 'Mua Giáo trình lớp 12', cancel: 'Để sau' })) hooks.purchase('van-hoa-12');
          } else await window.VungDialog.alert(msg, { title: 'Chưa dựng được đề' });
        }
        return;
      }
      seenAll[id] = seen.concat(built.keys).slice(-600);
      writeJson(SEEN_KEY, seenAll);
      const title = `${nameOf(id)} · Đề thi thử số ${no}`;
      const lesson = {
        id: `thpt-${id}`, kind: 'exam', grade: 12, subject: s.app, chapter: 'Ôn thi THPT', lesson: title, title,
        durationMin: s.minutes, structure: { p1: { each: s.parts[0][1] }, p3: { each: s.parts[2][1] } }, items: built.items,
        note: 'Đề dựng từ câu hỏi các bài Lớp 12 trong app.',
      };
      window.VungExam.open(lesson, `thpt/${id}`, backToThpt, {
        backLabel: '← Ôn thi THPT', kicker: 'Ôn thi THPT · Thi thử', record: false,
        onFinish: (res) => saveScore(id, `Đề số ${no}`, res.total),
      });
    } catch (e) {
      state.busy = null; render();
      if (window.VungDialog) window.VungDialog.alert('Chưa dựng được đề, em thử lại sau.', { title: 'Có lỗi' });
    }
  }

  async function startFixedToan(k) {
    if (!hooks.loadLesson || !window.VungExam) return;
    const rel = `toan12/de-thi/de-0${k}.json`;
    try {
      const lesson = await hooks.loadLesson(rel);
      window.VungExam.open(lesson, rel, backToThpt, { backLabel: '← Ôn thi THPT', onFinish: (res) => saveScore('TO', `Đề soạn sẵn số ${k}`, res.total) });
    } catch (e) {
      if (/LOCKED/.test(String(e && e.message)) && hooks.locked) hooks.locked();
    }
  }

  // ---- Đề Ngữ văn: làm bài, xem gợi ý, tự chấm ----
  function openVan(e) {
    stopTimer();
    state.view = { mode: 'van', exam: e, phase: 'intro' };
    render();
    window.scrollTo(0, 0);
  }
  async function leaveVan() {
    if (examRunning && window.VungDialog && !(await window.VungDialog.confirm('Thoát bây giờ sẽ dừng giờ làm bài (bài đã gõ vẫn được giữ).', { title: 'Thoát đề thi thử?', ok: 'Thoát', cancel: 'Làm tiếp', danger: true }))) return;
    state.subject = 'VA';
    go('thi-thu');
  }
  function viewVan() {
    const v = state.view;
    const e = v.exam;
    const back = h('button', { class: 'back-link', type: 'button', onclick: leaveVan }, '← Thi thử');
    const max = DE.maxPoints(e);
    if (v.phase === 'intro') {
      return [back,
        h('header', { class: 'screen-head' }, h('p', { class: 'screen-kicker' }, 'Ôn thi THPT · Thi thử'), h('h1', {}, e.title),
          h('p', { class: 'screen-sub' }, `${e.minutes} phút, thang điểm ${fmt(max)}. Gõ bài vào ô hoặc viết ra giấy; nộp bài xong em xem gợi ý và tự chấm theo từng ý.`)),
        h('p', { class: 'meta' }, 'Hết giờ bài tự nộp. Bài gõ được lưu trên máy.'),
        h('button', { type: 'button', class: 'exam-go', onclick: () => { v.phase = 'run'; v.started = Date.now(); render(); window.scrollTo(0, 0); } }, 'Bắt đầu làm bài')];
    }
    if (v.phase === 'run') return runVan(v, back);
    return resultVan(v, back, max);
  }
  function runVan(v, back) {
    const e = v.exam;
    stopTimer();
    examRunning = true;
    let left = e.minutes * 60;
    const clock = h('span', { class: 'exam-clock', role: 'timer' });
    const submit = h('button', { type: 'button' }, 'Nộp bài');
    const bar = h('div', { class: 'exam-bar' }, clock, submit);
    const tick = () => {
      const m = Math.floor(left / 60); const sec = left % 60;
      clock.textContent = `Còn ${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
      clock.classList.toggle('warn', left <= 300);
    };
    const finish = (auto) => {
      if (state.view !== v || v.phase !== 'run') return;
      stopTimer(); v.auto = auto; v.phase = 'result'; v.ticks = {}; render(); window.scrollTo(0, 0);
    };
    submit.addEventListener('click', async () => {
      if (window.VungDialog && !(await window.VungDialog.confirm('Nộp bài để xem gợi ý và tự chấm.', { title: 'Nộp bài?', ok: 'Nộp bài', cancel: 'Làm tiếp' }))) return;
      finish(false);
    });
    const body = h('div', { class: 'exam-body' });
    const drafts = readJson(DRAFT_KEY);
    e.questions.forEach((q) => {
      body.append(h('h2', { class: 'exam-part' }, q.label));
      if (q.intro) body.append(h('p', {}, q.intro));
      if (q.passage) body.append(h('div', { class: 'vao10-passage' }, q.passage));
      q.parts.forEach((p) => {
        const box = h('div', { class: 'question' }, h('div', { class: 'stem vao10-stem' }, `${p.text} (${fmt(p.points)} điểm)`));
        const ta = h('textarea', { class: 'vao10-write', rows: p.write ? (p.words > 300 ? '16' : '8') : '3', 'aria-label': 'Bài làm', placeholder: 'Gõ bài làm vào đây, hoặc viết ra giấy.' });
        ta.value = drafts[p.id] || '';
        const count = h('p', { class: 'muted' });
        const upd = () => {
          const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          count.textContent = p.words ? `${n} chữ (yêu cầu khoảng ${p.words} chữ)` : `${n} chữ`;
        };
        ta.addEventListener('input', () => { const d = readJson(DRAFT_KEY); d[p.id] = ta.value; writeJson(DRAFT_KEY, d); upd(); });
        upd();
        box.append(ta, count);
        body.append(box);
      });
    });
    tick();
    timer = setInterval(() => { left -= 1; tick(); if (left <= 0) finish(true); }, 1000);
    return [back, bar, body];
  }
  function resultVan(v, back, max) {
    const e = v.exam;
    const minutes = Math.max(1, Math.round((Date.now() - v.started) / 60000));
    const intro = v.auto ? 'Hết giờ, bài đã tự nộp.' : `Thời gian làm bài: ${minutes} phút.`;
    const total = h('h2', {});
    const upd = () => { total.textContent = `Điểm tự chấm: ${fmt(DE.scoreSelf(e, v.ticks))}/${fmt(max)}`; };
    const body = h('div', { class: 'exam-body' });
    const drafts = readJson(DRAFT_KEY);
    e.questions.forEach((q) => {
      body.append(h('h2', { class: 'exam-part' }, q.label));
      q.parts.forEach((p) => {
        const box = h('section', { class: 'thpt-card' }, h('p', { class: 'vao10-stem' }, h('b', {}, p.text), ` (${fmt(p.points)} điểm)`));
        if (drafts[p.id]) box.append(h('details', { class: 'vao10-sol' }, h('summary', {}, 'Bài em đã gõ'), h('div', { class: 'vao10-passage' }, drafts[p.id])));
        box.append(h('p', {}, h('b', {}, 'Gợi ý: '), p.answer));
        box.append(h('p', { class: 'vao10-label' }, 'Tự chấm: tích các ý em làm được'));
        p.criteria.forEach(([t, pts], i) => {
          const key = `${p.id}:${i}`;
          const input = h('input', { type: 'checkbox' });
          input.checked = !!v.ticks[key];
          input.addEventListener('change', () => { if (input.checked) v.ticks[key] = true; else delete v.ticks[key]; upd(); });
          box.append(h('label', { class: 'vao10-skill' }, input, h('span', {}, `${t} (${fmt(pts)} điểm)`)));
        });
        body.append(box);
      });
    });
    upd();
    const saved = h('p', { class: 'meta' });
    const saveBtn = h('button', { type: 'button', class: 'exam-go', onclick: () => {
      const sc = DE.scoreSelf(e, v.ticks);
      if (!v.savedOnce) { saveScore('VA', e.title.replace('Ngữ văn · ', ''), sc); v.savedOnce = true; } else {
        const all = readJson(SCORE_KEY); const a = all.VA || []; if (a.length) { a[a.length - 1].score = sc; writeJson(SCORE_KEY, all); }
      }
      saved.textContent = `Đã lưu ${fmt(sc)}/${fmt(max)} điểm.`;
    } }, 'Lưu điểm');
    return [back,
      h('div', { class: 'exam-result' }, total, h('p', {}, `${intro} Đối chiếu bài làm với gợi ý, tích các ý đã làm được rồi bấm Lưu điểm.`)),
      body, saveBtn, saved];
  }

  // ---- Mục Kết quả ----
  function panelKetQua() {
    const ids = [...new Set([...examSubjects(), ...Object.keys(D.SUBJECTS).filter((id) => scoresOf(id).length)])];
    const rows = ids.map((id) => {
      const a = scoresOf(id);
      if (!a.length) return [nameOf(id), '–', 'Chưa thi thử'];
      const best = Math.max(...a.map((x) => x.score));
      const trend = a.length >= 2 ? ` · các lần: ${a.slice(-6).map((x) => fmt(x.score)).join(' → ')}` : '';
      return [nameOf(id), `Gần nhất ${fmt(a[a.length - 1].score)} · cao nhất ${fmt(best)} · trung bình 3 lần gần nhất ${fmt(recentAvg(id).score)}${trend}`, `${a.length} lần thi thử`];
    });
    const four = examSubjects();
    const avg4 = four.length === 4 && four.every((id) => recentAvg(id)) ? four.reduce((s, id) => s + recentAvg(id).score, 0) / 4 : null;
    const gpa = readJson(GPA_KEY);
    const num = (k) => { const s = String(gpa[k] || '').trim(); const n = Number(s.replace(',', '.')); return s && Number.isFinite(n) && n >= 0 && n <= 10 ? n : null; };
    const g10 = num('l10'); const g11 = num('l11'); const g12 = num('l12');
    const hocTap = g10 !== null && g11 !== null && g12 !== null ? (g10 + 2 * g11 + 3 * g12) / 6 : null;
    const gradText = avg4 !== null && hocTap !== null
      ? `Điểm xét tốt nghiệp ước tính: ${fmt((avg4 + hocTap) / 2)} (thi ${fmt(avg4)}, học tập ${fmt(hocTap)}).`
      : 'Cần điểm thi thử đủ 4 môn em thi và điểm trung bình 3 năm để ước tính.';
    const gInput = (k, label) => h('label', { class: 'sch-field' }, h('span', {}, label),
      h('input', { type: 'text', inputmode: 'decimal', 'aria-label': `Điểm trung bình ${label}`, value: gpa[k] || '', placeholder: 'Ví dụ 7,8', autocomplete: 'off',
        onchange: (ev) => { const d = readJson(GPA_KEY); d[k] = ev.target.value.trim(); writeJson(GPA_KEY, d); render(); } }));
    const khoi = D.khoiFor(state.picked) || [];
    const ks = khoi.map((k) => {
      const parts = D.KHOI[k].map((m) => recentAvg(m));
      return parts.every(Boolean) ? [k, parts.reduce((s, x) => s + x.score, 0)] : null;
    }).filter(Boolean).sort((a, b) => b[1] - a[1]);
    return h('div', {},
      card('Điểm thi thử theo môn', rows.length ? table(rows) : h('p', { class: 'muted' }, 'Chưa có điểm. Vào mục Thi thử để làm đề.')),
      card('Điểm theo khối (chưa cộng ưu tiên)',
        ks.length ? h('div', { class: 'nat-chips' }, ks.map(([k, v]) => h('span', {}, `Khối ${k}: ${fmt(v)}`))) : h('p', { class: 'muted' }, 'Chọn tổ hợp và thi thử đủ các môn trong khối để xem điểm khối.'),
        h('p', { class: 'muted' }, 'Mỗi môn lấy trung bình 3 lần thi thử gần nhất.')),
      card('Ước tính điểm xét tốt nghiệp',
        h('p', { class: 'muted' }, 'Nhập điểm trung bình cả năm lớp 10, 11, 12 (lớp 12 tạm nhập điểm học kì 1). App tính 50% điểm thi thử và 50% điểm học tập (lớp 10, 11, 12 hệ số 1, 2, 3), chưa cộng ưu tiên, khuyến khích.'),
        h('div', { class: 'sch-inputs' }, gInput('l10', 'Lớp 10'), gInput('l11', 'Lớp 11'), gInput('l12', 'Lớp 12')),
        h('p', { class: 'vao10-goal' }, gradText)),
      h('button', { type: 'button', class: 'vao10-go', onclick: () => go('truong') }, 'Lọc trường theo điểm'));
  }

  // ---- Mục Lọc điểm & chọn trường ----
  function panelTruong() {
    if (state.picked.length < 2 || !window.ThptSchool) {
      return card(null, h('p', { class: 'muted' }, 'Hãy chọn 2 môn tự chọn ở mục Tổ hợp & khối để lọc trường, ngành theo điểm.'),
        h('button', { type: 'button', class: 'vao10-go', onclick: () => go('chon') }, 'Chọn tổ hợp'));
    }
    return window.ThptSchool.panel([...state.picked], nameOf, { examScores });
  }

  function body() {
    if (state.tab === 'chon') return panelChon();
    if (state.tab === 'lo-trinh') return panelLoTrinh();
    if (state.tab === 'mon') return panelMon();
    if (state.tab === 'thi-thu') return panelThiThu();
    if (state.tab === 'ket-qua') return panelKetQua();
    if (state.tab === 'truong') return panelTruong();
    return panelKyThi();
  }

  function render() {
    if (!root) return;
    if (state.view && state.view.mode === 'van') { root.replaceChildren(...viewVan().filter(Boolean)); return; }
    root.replaceChildren(
      h('header', { class: 'screen-head' },
        h('p', { class: 'screen-kicker' }, 'Lớp 12 · Kỳ thi tốt nghiệp THPT 2027'),
        h('h1', {}, 'Ôn thi THPT'),
        h('p', { class: 'screen-sub' }, 'Biết đề thi hỏi gì, chọn tổ hợp và khối, ôn theo lộ trình, thi thử tính giờ rồi lọc trường, ngành theo điểm.')),
      tabBar(),
      body());
  }

  window.ThptExam = {
    // opts: { manifest(subjectKey), loadLesson(relPath), openLesson(relPath), purchase(courseId), locked(), show() }
    open(opts) {
      stopTimer();
      hooks = opts || {};
      root = document.getElementById('thpt-body');
      state.picked = loadPicked();
      savePicked();
      state.view = null;
      state.busy = null;
      if (state.picked.length < 2 && state.tab !== 'chon') state.tab = 'ky-thi';
      render();
    },
    // Quay lại từ màn hình làm đề, bài học: giữ nguyên mục đang xem.
    refresh() { render(); },
    examScores,
  };
})();
