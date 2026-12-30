// Ôn thi vào lớp 10 (tặng kèm Lớp 9), dùng chung cả nước: kỳ thi 2027, lộ trình, cách ôn từng dạng câu Toán, Ngữ văn, Tiếng Anh,
// luyện theo dạng, thi thử tính giờ và mẹo ngày thi.
// Tiếng Anh tự chấm; Toán và Ngữ văn làm ra giấy (Ngữ văn có ô gõ bài), xem đáp án rồi tự chấm theo từng ý.
// Tự đánh giá kĩ năng, điểm thi thử và bài viết nháp lưu trên máy. Chạy offline, mọi chữ gán bằng textContent.
(function () {
  const C = window.VAO10_CONTENT;
  const D = window.VAO10_DE;
  const KEY = 'nl-vao10-ky-nang';
  const SCORE_KEY = 'nl-vao10-diem';
  const DRAFT_KEY = 'nl-vao10-bai';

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
    ['thi-thu', 'Thi thử'],
    ['ngay-thi', 'Ngày thi'],
  ];

  // view: null (các mục), { mode: 'practice', subject, topic } hoặc { mode: 'exam', subject, exam, phase }.
  const state = { tab: 'ky-thi', done: {}, view: null };
  let root = null;
  let onBack = null;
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

  function saveScore(examId, score, max) {
    const all = readJson(SCORE_KEY);
    all[examId] = (Array.isArray(all[examId]) ? all[examId] : []).concat({ t: Date.now(), score, max }).slice(-10);
    writeJson(SCORE_KEY, all);
  }
  const lastScore = (examId) => { const a = readJson(SCORE_KEY)[examId]; return Array.isArray(a) && a.length ? a[a.length - 1] : null; };

  const list = (items) => h('ul', { class: 'nat-list' }, items.map((t) => h('li', {}, t)));
  const card = (title, ...body) => h('section', { class: 'thpt-card' }, title ? h('h2', {}, title) : null, ...body);
  const passageNode = (text) => h('div', { class: 'vao10-passage' }, text);

  function go(tab) { stopTimer(); state.view = null; state.tab = tab; render(); window.scrollTo(0, 0); }

  function tabBar() {
    return h('nav', { class: 'thpt-tabs', 'aria-label': 'Các mục ôn thi vào lớp 10' },
      TABS.map(([id, label]) => h('button', {
        type: 'button',
        class: state.tab === id ? 'thpt-tab active' : 'thpt-tab',
        'aria-pressed': state.tab === id ? 'true' : 'false',
        onclick: () => go(id),
      }, label)));
  }

  function progressRow() {
    return h('div', { class: 'thpt-grid' }, C.SUBJECTS.map((s) => {
      const p = C.progress(s, state.done);
      return h('button', { type: 'button', class: 'thpt-subject vao10-subj', onclick: () => go(s.id) },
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
          writeJson(KEY, state.done);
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
      card(`Cấu trúc đề ${s.name} thường gặp`,
        h('p', { class: 'muted' }, `${s.time}. Khung chung tổng hợp từ đề năm 2026 của nhiều tỉnh, thành phố; đề nơi em thi có thể khác về số câu và điểm.`),
        h('table', { class: 'exam-struct' },
          h('tr', {}, h('th', {}, 'Phần'), h('th', {}, 'Điểm'), h('th', {}, 'Nội dung')),
          s.structure.map(([a, b, c]) => h('tr', {}, h('td', {}, a), h('td', {}, b), h('td', {}, c)))),
        h('p', { class: 'muted vao10-head-pct' }, `Đã làm được ${p}% kĩ năng của môn ${s.name}`),
        h('div', { class: 'thpt-bar vao10-head-bar' }, h('span', { style: `width:${p}%` }))),
      ...s.topics.map((t) => {
        const n = D.practice(s.id, t.id).length;
        return card(t.title,
          h('p', { class: 'vao10-where' }, t.where),
          h('p', {}, h('b', {}, 'Đề hỏi gì: '), t.what),
          h('p', { class: 'vao10-label' }, 'Cách ôn'), list(t.how),
          h('p', { class: 'vao10-label' }, 'Lỗi hay gặp'), h('ul', { class: 'nat-list vao10-traps' }, t.traps.map((x) => h('li', {}, x))),
          n ? h('button', { type: 'button', class: 'vao10-go', onclick: () => openPractice(s, t) }, `Luyện dạng này (${n} câu)`) : null,
          skillBox(s, t));
      }),
      card('Thi thử', h('p', { class: 'muted' }, `Làm đề ${s.name} đủ thời gian như thi thật ở mục Thi thử.`),
        h('button', { type: 'button', class: 'vao10-go', onclick: () => go('thi-thu') }, 'Mở mục Thi thử')));
  }

  // Điểm thi thử của một môn (mọi đề, kể cả đề trộn), theo thời gian.
  function subjectRows(sid) {
    const all = readJson(SCORE_KEY);
    return Object.entries(all).filter(([id]) => id.split('-')[0] === sid).flatMap(([, a]) => (Array.isArray(a) ? a : [])).sort((x, y) => x.t - y.t);
  }
  const trendBars = (series) => h('span', { class: 'thi-trend', 'aria-hidden': 'true' }, series.map((v) => {
    const i = h('i', {}); i.style.height = `${Math.max(3, Math.round((v / 10) * 28))}px`; return i;
  }));
  function resultsCard() {
    const TT = window.ThiThu;
    if (!TT) return null;
    const st = C.SUBJECTS.map((s) => [s, TT.stats(subjectRows(s.id))]);
    if (!st.some(([, x]) => x)) return card('Kết quả thi thử', h('p', { class: 'muted' }, 'Chưa có điểm. Làm một đề bên dưới, điểm từng lần sẽ hiện ở đây để em theo dõi tiến bộ.'));
    const rows = st.map(([s, x]) => h('div', { class: 'vao10-exam-row' },
      h('div', {}, h('b', {}, s.name), h('div', { class: 'muted' }, x
        ? `Gần nhất ${fmt(x.last)} · cao nhất ${fmt(x.best)} · trung bình 3 lần gần nhất ${fmt(x.avg3)} · ${x.n} lần${x.n >= 2 ? (x.trend > 0 ? ` · tăng ${fmt(x.trend)}` : x.trend < 0 ? ` · giảm ${fmt(-x.trend)}` : ' · giữ nguyên') : ''}`
        : 'Chưa thi thử')),
      x && x.series.length >= 2 ? trendBars(x.series) : null));
    const full = st.every(([, x]) => x);
    const sum = full ? st.reduce((a, [, x]) => a + x.avg3, 0) : null;
    return card('Kết quả thi thử', rows,
      h('p', { class: 'vao10-goal' }, full
        ? `Tổng 3 môn ước tính: ${fmt(sum)}/30 (mỗi môn lấy trung bình 3 lần gần nhất, thang 10).`
        : 'Thi thử đủ 3 môn để xem tổng điểm ước tính.'),
      h('p', { class: 'muted' }, 'Điểm xét tuyển thật tùy tỉnh: có nơi nhân hệ số Toán, Ngữ văn, và còn cộng điểm ưu tiên, khuyến khích.'));
  }

  function panelThiThu() {
    const TT = window.ThiThu;
    const runs = TT ? TT.readRuns() : {};
    const doing = (id) => (runs[`vao10-${id}`] ? ' · đang làm dở' : '');
    return h('div', {},
      card('Thi thử như thi thật', list([
        'Mỗi đề tính giờ như thi thật; hết giờ bài tự nộp. Đồng hồ chạy theo giờ thật, kể cả khi em tạm thoát app.',
        'Tắt app giữa chừng thì mở lại đề để làm tiếp; bài đã chọn và bài đã gõ được giữ.',
        'Tiếng Anh: phần mềm tự chấm và giải thích từng câu. Có bảng câu để xem câu nào chưa làm, câu nào cần xem lại.',
        'Toán và Ngữ văn: em làm ra giấy (Ngữ văn có thể gõ bài vào ô), nộp bài rồi xem đáp án và tự chấm theo từng ý. Nên nhờ thầy cô hoặc bố mẹ chấm cùng.',
        'Đề trộn ngẫu nhiên (Toán, Tiếng Anh): mỗi lần là một đề mới ghép từ các đề, giữ đúng cấu trúc và thang điểm.',
      ])),
      resultsCard(),
      ...C.SUBJECTS.map((s) => {
        const rows = (D.EXAMS[s.id] || []).map((e) => {
          const last = lastScore(e.id);
          return h('div', { class: 'vao10-exam-row' },
            h('div', {}, h('b', {}, e.title), h('div', { class: 'muted' }, `${e.minutes} phút · ${last ? `lần gần nhất ${fmt(last.score)}/${fmt(last.max)} điểm` : 'chưa làm'}${doing(e.id)}`)),
            h('button', { type: 'button', class: 'vao10-go', onclick: () => openExam(s, e) }, 'Làm đề'));
        });
        if (D.MIXABLE.includes(s.id) && (D.EXAMS[s.id] || []).length >= 2) {
          const mid = `${s.id}-tron`;
          const last = lastScore(mid);
          rows.push(h('div', { class: 'vao10-exam-row' },
            h('div', {}, h('b', {}, 'Đề trộn ngẫu nhiên'), h('div', { class: 'muted' }, `Ghép từ ${(D.EXAMS[s.id] || []).length} đề, mỗi lần một đề mới · ${last ? `lần gần nhất ${fmt(last.score)}/${fmt(last.max)} điểm` : 'chưa làm'}${doing(mid)}`)),
            h('button', { type: 'button', class: 'vao10-go', onclick: () => openMixed(s) }, 'Trộn đề')));
        }
        return card(s.name, rows);
      }));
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

  // ---------- Luyện theo dạng ----------
  function mcqNode(it, num, onPick, prefix) {
    const q = h('div', { class: 'question' });
    q.append(h('div', { class: 'stem vao10-stem' }, `Câu ${num}. ${it.stem}`));
    const fb = h('div', { class: 'feedback', hidden: 'hidden' });
    it.choices.forEach((c, i) => {
      const input = h('input', { type: 'radio', name: `${prefix}-${it.id}` });
      input.addEventListener('change', () => onPick(i, q, fb));
      q.append(h('label', { class: 'choice', 'data-i': String(i) }, input, h('span', {}, `${'ABCD'[i]}. ${c}`)));
    });
    q.append(fb);
    return q;
  }
  function markMcq(it, q, fb, picked) {
    q.querySelectorAll('input').forEach((x) => { x.disabled = true; });
    q.querySelectorAll('.choice').forEach((l) => {
      const i = Number(l.getAttribute('data-i'));
      if (i === it.answer) l.classList.add('is-right');
      else if (i === picked) l.classList.add('is-wrong');
    });
    const ok = picked === it.answer;
    const head = ok ? 'Đúng.' : (picked === undefined || picked === null) ? `Chưa trả lời. Đáp án ${'ABCD'[it.answer]}.` : `Sai. Đáp án ${'ABCD'[it.answer]}.`;
    fb.hidden = false;
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.textContent = `${head} ${it.explain}`;
  }

  function solutionNode(part) {
    return h('details', { class: 'vao10-sol' },
      h('summary', {}, 'Xem đáp án và cách chấm'),
      h('p', {}, h('b', {}, 'Đáp án: '), part.answer),
      part.steps ? h('ol', { class: 'vao10-steps' }, part.steps.map((x) => h('li', {}, x))) : null,
      h('p', { class: 'vao10-label' }, 'Cách chấm'),
      h('ul', { class: 'nat-list' }, part.criteria.map(([t, pts]) => h('li', {}, `${t}: ${fmt(pts)} điểm`))));
  }

  function openPractice(s, t) {
    state.view = { mode: 'practice', subject: s, topic: t };
    render();
    window.scrollTo(0, 0);
  }

  function viewPractice() {
    const { subject: s, topic: t } = state.view;
    const items = D.practice(s.id, t.id);
    const back = h('button', { class: 'back-link', type: 'button', onclick: () => go(s.id) }, `← ${s.name}`);
    const head = h('header', { class: 'screen-head' },
      h('p', { class: 'screen-kicker' }, `Luyện theo dạng · ${s.name}`),
      h('h1', {}, t.title),
      h('p', { class: 'screen-sub' }, s.id === 'anh' ? 'Chọn đáp án, phần mềm báo đúng sai và giải thích ngay.' : 'Làm ra giấy trước, sau đó mở đáp án và cách chấm để tự kiểm tra.'));
    const body = h('div', {});
    if (s.id === 'anh') {
      let lastPassage = null;
      let noted = false;
      items.forEach(({ item, section }, k) => {
        if (section.note && !noted) { body.append(h('p', { class: 'muted' }, section.note)); noted = true; }
        if (section.passage && section.passage !== lastPassage) { body.append(passageNode(section.passage)); lastPassage = section.passage; }
        body.append(mcqNode(item, k + 1, (i, q, fb) => markMcq(item, q, fb, i), 'lt'));
      });
    } else {
      items.forEach(({ part, question, exam }, k) => {
        body.append(h('section', { class: 'thpt-card' },
          h('p', { class: 'muted' }, `${exam.title} · ${question.label}`),
          question.passage ? passageNode(question.passage) : null,
          question.intro ? h('p', {}, question.intro) : null,
          h('p', { class: 'vao10-stem' }, h('b', {}, `Bài ${k + 1}. `), part.text, ` (${fmt(part.points)} điểm)`),
          solutionNode(part)));
      });
    }
    return [back, head, body];
  }

  // ---------- Thi thử ----------
  // Bài dở lưu bằng ThiThu (mã vao10-<mã đề>): hạn nộp, câu đã chọn; đề trộn lưu cả đề.
  const runKey = (e) => `vao10-${e.id}`;
  function openExam(s, e) {
    stopTimer();
    state.view = { mode: 'exam', subject: s, exam: e, phase: 'intro' };
    render();
    window.scrollTo(0, 0);
  }
  function openMixed(s) {
    const TT = window.ThiThu;
    const saved = TT ? TT.loadRun(`vao10-${s.id}-tron`) : null;
    const e = saved && saved.exam ? saved.exam : D.mixed(s.id, TT, Math.random);
    if (e) openExam(s, e);
  }
  function persistRun(v) {
    const TT = window.ThiThu;
    if (!TT || v.phase !== 'run') return;
    TT.saveRun(runKey(v.exam), Object.assign({ started: v.started, deadline: v.deadline, answers: v.answers || {}, flags: v.flags || {} }, v.exam.mixed ? { exam: v.exam } : {}));
  }

  async function leaveExam(target) {
    if (examRunning && window.VungDialog && !(await window.VungDialog.confirm('Bài đang làm được giữ, em mở lại đề này để làm tiếp. Đồng hồ vẫn chạy như thi thật.', { title: 'Thoát đề thi thử?', ok: 'Thoát', cancel: 'Làm tiếp', danger: true }))) return;
    go(target);
  }

  function viewExam() {
    const v = state.view;
    const { subject: s, exam: e } = v;
    const back = h('button', { class: 'back-link', type: 'button', onclick: () => leaveExam('thi-thu') }, '← Thi thử');
    const max = D.maxPoints(e);
    if (v.phase === 'intro') {
      const last = lastScore(e.id);
      return [back,
        h('header', { class: 'screen-head' },
          h('p', { class: 'screen-kicker' }, 'Thi thử vào lớp 10'),
          h('h1', {}, e.title),
          h('p', { class: 'screen-sub' }, `${e.minutes} phút, thang điểm ${fmt(max)}. ${s.id === 'anh' ? 'Phần mềm tự chấm sau khi nộp bài.' : 'Chuẩn bị giấy nháp; nộp bài xong em xem đáp án và tự chấm theo từng ý.'}`)),
        last ? h('p', { class: 'meta' }, `Lần làm gần nhất: ${fmt(last.score)}/${fmt(last.max)} điểm.`) : null,
        e.mixed ? h('p', { class: 'meta' }, 'Đề này ghép ngẫu nhiên từ các đề của môn, giữ đúng cấu trúc và thang điểm.') : null,
        h('p', { class: 'meta' }, 'Hết giờ bài tự nộp. Trong lúc làm không hiện đáp án. Tắt app giữa chừng thì mở lại đề để làm tiếp, đồng hồ vẫn chạy.'),
        startOrResume(v)];
    }
    if (v.phase === 'run') return runExam(v, back);
    return resultExam(v, back, max);
  }

  function startOrResume(v) {
    const TT = window.ThiThu;
    const saved = TT ? TT.loadRun(runKey(v.exam)) : null;
    const begin = (prev) => {
      v.phase = 'run';
      v.answers = prev ? Object.assign({}, prev.answers) : {};
      v.flags = prev ? Object.assign({}, prev.flags) : {};
      v.started = prev ? prev.started : Date.now();
      v.deadline = prev ? prev.deadline : v.started + v.exam.minutes * 60000;
      persistRun(v);
      render(); window.scrollTo(0, 0);
    };
    if (!saved) return h('button', { type: 'button', class: 'exam-go', onclick: () => begin(null) }, 'Bắt đầu làm bài');
    const left = TT.leftSec(saved.deadline);
    const n = Object.keys(saved.answers || {}).length;
    return h('div', { class: 'exam-resume' },
      h('p', {}, left > 0
        ? `Em đang làm dở đề này${n ? `, đã chọn ${n} câu` : ''}. Đồng hồ vẫn chạy như thi thật.`
        : 'Đề này đã hết giờ khi em đang làm dở. Bài được nộp với phần đã làm.'),
      h('button', { type: 'button', class: 'exam-go', onclick: () => begin(saved) }, left > 0 ? `Làm tiếp (còn ${TT.clockText(left)})` : 'Nộp bài đã làm'),
      h('button', { type: 'button', class: 'vao10-go', onclick: () => {
        TT.clearRun(runKey(v.exam));
        if (v.exam.mixed) { const e2 = D.mixed(v.subject.id, TT, Math.random); if (e2) v.exam = e2; }
        begin(null);
      } }, 'Làm lại từ đầu'));
  }

  function runExam(v, back) {
    const { subject: s, exam: e } = v;
    stopTimer();
    examRunning = true;
    const deadline = v.deadline || Date.now() + e.minutes * 60000;
    const leftNow = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    let left = leftNow();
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
      if (window.ThiThu) window.ThiThu.clearRun(runKey(e));
      stopTimer(); v.auto = auto; v.phase = 'result'; v.ticks = {}; render(); window.scrollTo(0, 0);
    };
    submit.addEventListener('click', async () => {
      const dlg = window.VungDialog;
      if (s.id === 'anh') {
        const blank = D.mcqItems(e).filter((it) => v.answers[it.id] === undefined).length;
        if (blank && dlg && !(await dlg.confirm(`Còn ${blank} câu chưa trả lời. Câu bỏ trống tính là sai.`, { title: 'Nộp bài luôn?', ok: 'Nộp bài', cancel: 'Làm tiếp' }))) return;
      } else if (dlg && !(await dlg.confirm('Nộp bài để xem đáp án và tự chấm.', { title: 'Nộp bài?', ok: 'Nộp bài', cancel: 'Làm tiếp' }))) return;
      finish(false);
    });
    const body = h('div', { class: 'exam-body' });
    if (s.id === 'anh') {
      // Bảng câu: câu đã làm tô đậm, câu đánh dấu xem lại có viền vàng; bấm số để đến câu đó.
      const count = h('span', { class: 'exam-count' });
      const navBtn = h('button', { type: 'button', class: 'exam-nav-btn', 'aria-expanded': 'false' }, 'Bảng câu');
      const nav = h('div', { class: 'exam-nav', hidden: 'hidden' });
      const grid = h('div', { class: 'exam-nav-row' });
      nav.append(grid);
      bar.insertBefore(count, submit); bar.insertBefore(navBtn, submit); bar.append(nav);
      navBtn.addEventListener('click', () => { nav.hidden = !nav.hidden; navBtn.setAttribute('aria-expanded', String(!nav.hidden)); });
      const items = D.mcqItems(e);
      const cells = {};
      const refresh = () => {
        items.forEach((it) => { cells[it.id].classList.toggle('is-done', v.answers[it.id] !== undefined); cells[it.id].classList.toggle('is-flag', !!v.flags[it.id]); });
        count.textContent = `Đã làm ${items.filter((it) => v.answers[it.id] !== undefined).length}/${items.length}`;
      };
      let num = 0;
      e.sections.forEach((sec) => {
        body.append(h('h2', { class: 'exam-part' }, sec.title));
        if (sec.note) body.append(h('p', { class: 'muted' }, sec.note));
        if (sec.passage) body.append(passageNode(sec.passage));
        sec.items.forEach((it) => {
          num += 1;
          const q = mcqNode(it, num, (i) => { v.answers[it.id] = i; refresh(); persistRun(v); }, 'tt');
          if (v.answers[it.id] !== undefined) { const r = q.querySelectorAll('input')[v.answers[it.id]]; if (r) r.checked = true; }
          const flag = h('button', { type: 'button', class: 'exam-flag', 'aria-pressed': v.flags[it.id] ? 'true' : 'false' }, v.flags[it.id] ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại');
          flag.addEventListener('click', () => {
            if (v.flags[it.id]) delete v.flags[it.id]; else v.flags[it.id] = true;
            flag.textContent = v.flags[it.id] ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại';
            flag.setAttribute('aria-pressed', v.flags[it.id] ? 'true' : 'false');
            refresh(); persistRun(v);
          });
          q.insertBefore(flag, q.children[1] || null);
          const cell = h('button', { type: 'button', class: 'exam-cell', 'aria-label': `Câu ${num}` }, String(num));
          cell.addEventListener('click', () => { nav.hidden = true; navBtn.setAttribute('aria-expanded', 'false'); if (q.scrollIntoView) q.scrollIntoView({ block: 'center' }); });
          cells[it.id] = cell; grid.append(cell);
          body.append(q);
        });
      });
      refresh();
    } else {
      const drafts = readJson(DRAFT_KEY);
      e.questions.forEach((q) => {
        body.append(h('h2', { class: 'exam-part' }, q.label));
        if (q.intro) body.append(h('p', {}, q.intro));
        if (q.passage) body.append(passageNode(q.passage));
        q.parts.forEach((p) => {
          const box = h('div', { class: 'question' }, h('div', { class: 'stem vao10-stem' }, `${p.text} (${fmt(p.points)} điểm)`));
          if (p.write) {
            const ta = h('textarea', { class: 'vao10-write', rows: p.words ? '8' : '16', 'aria-label': 'Bài làm', placeholder: 'Gõ bài làm vào đây, hoặc viết ra giấy.' });
            ta.value = drafts[p.id] || '';
            const count = h('p', { class: 'muted' });
            const upd = () => {
              const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
              count.textContent = p.words ? `${n} chữ (yêu cầu khoảng ${p.words} chữ)` : `${n} chữ`;
            };
            ta.addEventListener('input', () => { const d = readJson(DRAFT_KEY); d[p.id] = ta.value; writeJson(DRAFT_KEY, d); upd(); });
            upd();
            box.append(ta, count);
          }
          body.append(box);
        });
      });
    }
    tick();
    if (left <= 0) { setTimeout(() => finish(true), 0); return [back, bar, body]; }
    timer = setInterval(() => { left = leftNow(); tick(); if (left <= 0) finish(true); }, 1000);
    return [back, bar, body];
  }

  function resultExam(v, back, max) {
    const { subject: s, exam: e } = v;
    const minutes = Math.max(1, Math.round((Math.min(Date.now(), v.deadline || Date.now()) - v.started) / 60000));
    const intro = v.auto ? 'Hết giờ, bài đã tự nộp.' : `Thời gian làm bài: ${minutes} phút.`;
    if (s.id === 'anh') {
      const res = D.scoreMcq(e, v.answers);
      if (!v.saved) { saveScore(e.id, res.score, max); v.saved = true; }
      const body = h('div', { class: 'exam-body' });
      let num = 0;
      e.sections.forEach((sec) => {
        body.append(h('h2', { class: 'exam-part' }, sec.title));
        if (sec.passage) body.append(passageNode(sec.passage));
        sec.items.forEach((it) => {
          num += 1;
          const q = mcqNode(it, num, () => {}, 'kq');
          const picked = v.answers[it.id];
          if (picked !== undefined) { const r = q.querySelectorAll('input')[picked]; if (r) r.checked = true; }
          markMcq(it, q, q.querySelector('.feedback'), picked);
          body.append(q);
        });
      });
      return [back,
        h('div', { class: 'exam-result' }, h('h2', {}, `Điểm: ${fmt(res.score)}/${fmt(max)}`), h('p', {}, `${intro} Đúng ${res.right}/${res.total} câu.`)),
        h('button', { type: 'button', class: 'vao10-go', onclick: () => (e.mixed ? openMixed(s) : openExam(s, e)) }, e.mixed ? 'Trộn đề mới' : 'Làm lại đề này'),
        body];
    }
    // Toán, Ngữ văn: tự chấm theo từng ý.
    const total = h('h2', {});
    const upd = () => { total.textContent = `Điểm tự chấm: ${fmt(D.scoreSelf(e, v.ticks))}/${fmt(max)}`; };
    const body = h('div', { class: 'exam-body' });
    const drafts = readJson(DRAFT_KEY);
    e.questions.forEach((q) => {
      body.append(h('h2', { class: 'exam-part' }, q.label));
      if (q.intro) body.append(h('p', {}, q.intro));
      q.parts.forEach((p) => {
        const box = h('section', { class: 'thpt-card' }, h('p', { class: 'vao10-stem' }, h('b', {}, p.text), ` (${fmt(p.points)} điểm)`));
        if (p.write && drafts[p.id]) box.append(h('details', { class: 'vao10-sol' }, h('summary', {}, 'Bài em đã gõ'), h('div', { class: 'vao10-passage' }, drafts[p.id])));
        box.append(h('p', {}, h('b', {}, 'Đáp án, gợi ý: '), p.answer));
        if (p.steps) box.append(h('ol', { class: 'vao10-steps' }, p.steps.map((x) => h('li', {}, x))));
        box.append(h('p', { class: 'vao10-label' }, 'Tự chấm: tích các ý em làm đúng'));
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
      const sc = D.scoreSelf(e, v.ticks);
      saveScore(e.id, sc, max);
      saved.textContent = `Đã lưu ${fmt(sc)}/${fmt(max)} điểm.`;
    } }, 'Lưu điểm');
    return [back,
      h('div', { class: 'exam-result' }, total, h('p', {}, `${intro} Đối chiếu bài làm với đáp án, tích các ý đúng rồi bấm Lưu điểm.`)),
      body, saveBtn, saved];
  }

  function body() {
    if (state.tab === 'ky-thi') return panelKyThi();
    if (state.tab === 'lo-trinh') return panelLoTrinh();
    if (state.tab === 'thi-thu') return panelThiThu();
    if (state.tab === 'ngay-thi') return panelNgayThi();
    const s = C.SUBJECTS.find((x) => x.id === state.tab);
    return s ? panelSubject(s) : panelKyThi();
  }

  function render() {
    if (!root) return;
    if (state.view && state.view.mode === 'practice') { root.replaceChildren(...viewPractice()); return; }
    if (state.view && state.view.mode === 'exam') { root.replaceChildren(...viewExam().filter(Boolean)); return; }
    const back = h('button', { class: 'back-link', type: 'button', onclick: () => { stopTimer(); if (onBack) onBack(); } }, '← Chọn môn học');
    root.replaceChildren(
      back,
      h('header', { class: 'screen-head' },
        h('p', { class: 'screen-kicker' }, 'Lớp 9 · Tặng kèm'),
        h('h1', {}, 'Ôn thi vào lớp 10'),
        h('p', { class: 'screen-sub' }, 'Toán, Ngữ văn, Tiếng Anh cho kỳ thi năm 2027: biết đề hỏi gì, ôn theo lộ trình, luyện theo dạng và thi thử tính giờ.')),
      tabBar(),
      body());
  }

  window.Vao10 = {
    open(opts) {
      stopTimer();
      root = document.getElementById('examprep-body');
      onBack = (opts && opts.onBack) || null;
      state.tab = 'ky-thi';
      state.view = null;
      state.done = readJson(KEY);
      render();
    },
  };
})();
