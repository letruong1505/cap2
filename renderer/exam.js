/* Đề thi thử theo cấu trúc thi tốt nghiệp THPT: ba phần (trắc nghiệm, đúng–sai, trả lời ngắn), điểm thang 10.
   Số câu và điểm mỗi câu lấy từ lesson.structure (mặc định đề Toán: 12 câu x 0,25; 4 câu đúng–sai; 6 câu x 0,5).
   Dùng các hàm chung của app.js (el, figureNode, isCorrect, showResult, shuffle, showOnly) tại thời điểm gọi.
   Phần chấm điểm (scoreExam) là logic thuần để kiểm thử trong Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungExam = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const TF_POINTS = [0, 0.1, 0.25, 0.5, 1]; // đúng 0,1,2,3,4 ý của một câu đúng–sai
  const P1_EACH = 0.25; const P3_EACH = 0.5;
  const HIST_KEY = 'nl-exam-history';

  const r2 = (v) => Math.round(v * 100) / 100;
  const fmt = (v) => String(r2(v)).replace('.', ',');

  /* Chấm đề. answers: { mã câu: đáp án đã chọn/nhập } với câu tf là { chỉ số ý: true|false }.
     eq(item, value) báo câu trắc nghiệm hoặc trả lời ngắn đúng hay không. Trả về điểm từng phần và từng câu. */
  function scoreExam(items, answers, eq, structure) {
    const st = structure || {};
    const p1Each = st.p1 && st.p1.each !== undefined ? st.p1.each : P1_EACH;
    const p3Each = st.p3 && st.p3.each !== undefined ? st.p3.each : P3_EACH;
    const out = { p1: 0, p2: 0, p3: 0, total: 0, per: {}, right: { p1: 0, p2: 0, p3: 0 } };
    items.forEach((it) => {
      const a = answers[it.id];
      if (it.type === 'tf') {
        const k = it.statements.filter((s, i) => a && typeof a[i] === 'boolean' && a[i] === s.truth).length;
        out.per[it.id] = { ok: k === 4, k, pts: TF_POINTS[k] };
        out.p2 += TF_POINTS[k]; if (k === 4) out.right.p2 += 1;
      } else {
        const ok = !!eq(it, a);
        const pts = ok ? (it.part === 3 ? p3Each : p1Each) : 0;
        out.per[it.id] = { ok, pts };
        if (it.part === 3) { out.p3 += pts; if (ok) out.right.p3 += 1; } else { out.p1 += pts; if (ok) out.right.p1 += 1; }
      }
    });
    out.p1 = r2(out.p1); out.p2 = r2(out.p2); out.p3 = r2(out.p3); out.total = r2(out.p1 + out.p2 + out.p3);
    return out;
  }

  const store = () => { try { return window.localStorage; } catch (e) { return null; } };
  const readHist = () => { try { return JSON.parse(store().getItem(HIST_KEY) || '{}') || {}; } catch (e) { return {}; } };
  const saveHist = (id, row) => { try { const h = readHist(); h[id] = (h[id] || []).concat(row).slice(-10); store().setItem(HIST_KEY, JSON.stringify(h)); } catch (e) { /* bỏ qua */ } };

  let timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  // Số câu và điểm từng phần của đề (theo structure, mặc định đề Toán).
  function partsOf(lesson) {
    const st = lesson.structure || {};
    const n = (p) => lesson.items.filter((it) => it.part === p).length;
    const each1 = st.p1 && st.p1.each !== undefined ? st.p1.each : P1_EACH;
    const each3 = st.p3 && st.p3.each !== undefined ? st.p3.each : P3_EACH;
    return [
      { p: 1, n: n(1), each: each1, max: r2(n(1) * each1), name: 'Trắc nghiệm nhiều phương án chọn một', short: 'Trắc nghiệm 4 phương án', rule: `${fmt(each1)} điểm/câu` },
      { p: 2, n: n(2), each: 1, max: n(2), name: 'Trắc nghiệm đúng–sai', short: 'Đúng–sai (mỗi câu 4 ý)', rule: 'đúng 1/2/3/4 ý: 0,1/0,25/0,5/1 điểm' },
      { p: 3, n: n(3), each: each3, max: r2(n(3) * each3), name: 'Trắc nghiệm trả lời ngắn', short: 'Trả lời ngắn', rule: `${fmt(each3)} điểm/câu` },
    ].filter((x) => x.n > 0);
  }

  const TT = () => (typeof window !== 'undefined' && window.ThiThu) || null;

  /* opts: { backLabel, onFinish(res), record (mặc định true: ghi vào báo cáo và sổ câu sai), kicker,
     resume (true: lưu bài đang làm theo lesson.id, tắt app mở lại làm tiếp được; lesson.mixed thì lưu cả đề) } */
  function open(lessonIn, relPath, onBack, opts) {
    stop();
    const o = opts || {};
    const tt = o.resume ? TT() : null;
    const saved = tt ? tt.loadRun(lessonIn.id) : null;
    // Đề trộn: làm tiếp đúng đề đã trộn lần trước.
    const lesson = saved && lessonIn.mixed && Array.isArray(saved.items) && saved.items.length ? Object.assign({}, lessonIn, { items: saved.items }) : lessonIn;
    const box = document.getElementById('exam');
    const items = lesson.items;
    const parts = partsOf(lesson);
    const roman = ['', 'I', 'II', 'III'];
    const meta = { subject: lesson.subject, grade: lesson.grade, lessonId: relPath, lesson: lesson.lesson, chapter: lesson.chapter };
    const hist = (readHist()[lesson.id] || []).slice(-1)[0];

    const back = el('button', { class: 'back-link', type: 'button' }, o.backLabel || '← Danh mục bài học');
    back.addEventListener('click', async () => {
      if (timer && !(await window.VungDialog.confirm(tt ? 'Bài đang làm được giữ lại, em mở đề này để làm tiếp. Đồng hồ vẫn chạy như thi thật.' : 'Thoát bây giờ sẽ mất bài đang làm.', { title: 'Thoát bài kiểm tra?', ok: 'Thoát', cancel: 'Làm tiếp', danger: !tt }))) return;
      stop(); onBack();
    });

    function intro() {
      box.replaceChildren(...[back,
        el('header', { class: 'screen-head' }, el('p', { class: 'screen-kicker' }, o.kicker || lesson.chapter), el('h1', {}, lesson.title),
          el('p', { class: 'screen-sub' }, `Đề ${lesson.durationMin} phút, ${items.length} câu, thang điểm 10, theo cấu trúc đề thi tốt nghiệp THPT.`)),
        el('table', { class: 'exam-struct' },
          el('tr', {}, el('th', {}, 'Phần'), el('th', {}, 'Dạng câu'), el('th', {}, 'Số câu'), el('th', {}, 'Điểm')),
          ...parts.map((x) => el('tr', {}, el('td', {}, roman[x.p]), el('td', {}, x.short), el('td', {}, String(x.n)), el('td', {}, x.rule)))),
        el('p', { class: 'meta' }, parts.some((x) => x.p === 3) ? 'Trong lúc làm bài không hiện đúng sai. Hết giờ bài tự nộp. Câu trả lời ngắn nhập số, ví dụ 3/4 hoặc 0,75.' : 'Trong lúc làm bài không hiện đúng sai. Hết giờ bài tự nộp.'),
        lesson.note ? el('p', { class: 'meta' }, lesson.note) : null,
        hist ? el('p', { class: 'meta' }, `Lần làm gần nhất: ${fmt(hist.score)}/10.`) : null].filter(Boolean));
      if (saved) {
        const left = tt.leftSec(saved.deadline);
        const done = Object.keys(saved.answers || {}).length;
        const cont = el('button', { type: 'button', class: 'exam-go' }, left > 0 ? `Làm tiếp (còn ${tt.clockText(left)})` : 'Nộp bài đã làm');
        cont.addEventListener('click', () => start(saved));
        const fresh = el('button', { type: 'button', class: 'vao10-go' }, 'Bỏ bài cũ, làm lại từ đầu');
        fresh.addEventListener('click', async () => {
          if (window.VungDialog && !(await window.VungDialog.confirm('Bài đang làm dở sẽ bị xóa.', { title: 'Làm lại từ đầu?', ok: 'Làm lại', cancel: 'Thôi', danger: true }))) return;
          tt.clearRun(lessonIn.id); open(lessonIn, relPath, onBack, opts);
        });
        box.append(el('div', { class: 'exam-resume' },
          el('p', {}, left > 0
            ? `Em đang làm dở đề này: đã trả lời ${done}/${items.length} câu, đồng hồ vẫn chạy như thi thật.`
            : `Đề này đã hết giờ khi em đang làm dở (đã trả lời ${done}/${items.length} câu). Bài được nộp với các câu đã làm.`),
          cont, fresh));
        return;
      }
      const go = el('button', { type: 'button', class: 'exam-go' }, 'Bắt đầu làm bài');
      go.addEventListener('click', () => start(null));
      box.append(go);
    }

    function start(prev) {
      const now = Date.now();
      const st = prev
        ? { started: prev.started, deadline: prev.deadline, answers: prev.answers || {}, order: prev.order || {}, flags: prev.flags || {}, done: false }
        : { started: now, deadline: now + lesson.durationMin * 60000, answers: {}, order: {}, flags: {}, done: false };
      items.forEach((it) => { if (it.type === 'mcq' && !(Array.isArray(st.order[it.id]) && st.order[it.id].length === it.choices.length)) st.order[it.id] = shuffle(it.choices.map((_, i) => i)); });
      const persist = () => {
        if (!tt || st.done) return;
        tt.saveRun(lessonIn.id, Object.assign({ started: st.started, deadline: st.deadline, answers: st.answers, order: st.order, flags: st.flags }, lesson.mixed ? { items } : {}));
      };
      const leftNow = () => Math.max(0, Math.ceil((st.deadline - Date.now()) / 1000));
      const bar = el('div', { class: 'exam-bar' });
      const clock = el('span', { class: 'exam-clock', role: 'timer' });
      const count = el('span', { class: 'exam-count' });
      const navBtn = el('button', { type: 'button', class: 'exam-nav-btn', 'aria-expanded': 'false' }, 'Bảng câu');
      const submit = el('button', { type: 'button' }, 'Nộp bài');
      const nav = el('div', { class: 'exam-nav', hidden: 'hidden' });
      bar.append(clock, count, navBtn, submit, nav);
      navBtn.addEventListener('click', () => { nav.hidden = !nav.hidden; navBtn.setAttribute('aria-expanded', String(!nav.hidden)); });
      const body = el('div', { class: 'exam-body' });
      box.replaceChildren(back, bar, body);

      const isDone = (it) => {
        const a = st.answers[it.id];
        if (it.type === 'tf') return !!a && it.statements.every((_, i) => typeof a[i] === 'boolean');
        return a !== undefined && a !== null && a !== '';
      };
      const cells = {};
      const refresh = (id) => {
        const ids = id ? [id] : Object.keys(cells);
        ids.forEach((k) => { const it = items.find((x) => x.id === k); if (!it) return; cells[k].classList.toggle('is-done', isDone(it)); cells[k].classList.toggle('is-flag', !!st.flags[k]); });
        count.textContent = `Đã làm ${items.filter(isDone).length}/${items.length}`;
      };
      const changed = (id) => { refresh(id); persist(); };
      const tick = () => {
        st.left = leftNow();
        clock.textContent = `Còn ${String(Math.floor(st.left / 60)).padStart(2, '0')}:${String(st.left % 60).padStart(2, '0')}`;
        clock.classList.toggle('warn', st.left <= 300);
      };
      const nodes = {};
      parts.forEach(({ p, n, name }) => {
        const title = `Phần ${roman[p]}. ${name} (${n} câu)`;
        body.append(el('h2', { class: 'exam-part' }, title));
        const row = el('div', { class: 'exam-nav-row' }, el('span', { class: 'exam-nav-part' }, `Phần ${roman[p]}`));
        nav.append(row);
        let lead = null; // bài đọc chung (Tiếng Anh): hiện một lần trước nhóm câu dùng nó
        items.filter((it) => it.part === p).forEach((it, k) => {
          if (it.lead && it.lead !== lead) body.append(el('div', { class: 'vao10-passage exam-lead' }, it.lead));
          lead = it.lead || null;
          const q = el('div', { class: 'question', 'data-id': it.id });
          const flag = el('button', { type: 'button', class: 'exam-flag', 'aria-pressed': st.flags[it.id] ? 'true' : 'false' }, st.flags[it.id] ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại');
          flag.addEventListener('click', () => {
            if (st.flags[it.id]) delete st.flags[it.id]; else st.flags[it.id] = true;
            flag.textContent = st.flags[it.id] ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại';
            flag.setAttribute('aria-pressed', st.flags[it.id] ? 'true' : 'false');
            changed(it.id);
          });
          q.append(el('div', { class: 'stem' }, `Câu ${k + 1}. ${it.stem}`), flag);
          const cell = el('button', { type: 'button', class: 'exam-cell', 'aria-label': `Phần ${roman[p]} câu ${k + 1}` }, String(k + 1));
          cell.addEventListener('click', () => { nav.hidden = true; navBtn.setAttribute('aria-expanded', 'false'); if (q.scrollIntoView) q.scrollIntoView({ block: 'center' }); });
          row.append(cell); cells[it.id] = cell;
          if (it.figureSvg) q.append(figureNode(it.figureSvg, `Hình câu ${k + 1}`));
          if (it.type === 'mcq') {
            st.order[it.id].forEach((oi) => {
              const label = el('label', { class: 'choice' });
              const input = el('input', { type: 'radio', name: it.id });
              if (st.answers[it.id] === it.choices[oi]) input.checked = true;
              input.addEventListener('change', () => { st.answers[it.id] = it.choices[oi]; changed(it.id); });
              label.append(input, el('span', {}, it.choices[oi]));
              q.append(label);
            });
          } else if (it.type === 'tf') {
            q.append(el('p', { class: 'meta' }, it.tfNote || 'Với câu hỏi trên, mỗi phương án sau đúng hay sai?'));
            it.statements.forEach((s, i) => {
              const row2 = el('div', { class: 'tf-row' }, el('span', { class: 'tf-text' }, `${'abcd'[i]}) ${s.text}`));
              ['Đúng', 'Sai'].forEach((lab, v) => {
                const l = el('label', { class: 'tf-opt' });
                const input = el('input', { type: 'radio', name: `${it.id}-${i}` });
                const a = st.answers[it.id];
                if (a && typeof a[i] === 'boolean' && a[i] === (v === 0)) input.checked = true;
                input.addEventListener('change', () => { st.answers[it.id] = Object.assign({}, st.answers[it.id], { [i]: v === 0 }); changed(it.id); });
                l.append(input, lab); row2.append(l);
              });
              q.append(row2);
            });
          } else {
            const input = el('input', { type: 'text', 'aria-label': 'Đáp án', placeholder: 'Ví dụ: 3/4 hoặc 0,75', autocomplete: 'off' });
            if (st.answers[it.id]) input.value = st.answers[it.id];
            input.addEventListener('input', () => { st.answers[it.id] = input.value.trim() || null; changed(it.id); });
            q.append(input);
          }
          q.append(el('div', { class: 'feedback', hidden: 'hidden' }));
          body.append(q); nodes[it.id] = q;
        });
      });
      refresh();
      persist();

      function finish(auto) {
        if (st.done) return;
        st.done = true; stop();
        if (tt) tt.clearRun(lessonIn.id);
        const res = scoreExam(items, st.answers, (it, v) => isCorrect(it, v), lesson.structure);
        bar.remove();
        body.querySelectorAll('.exam-flag').forEach((b) => b.remove());
        const head = el('div', { class: 'exam-result' },
          el('h2', {}, `Điểm: ${fmt(res.total)}/10`),
          el('p', {}, auto ? 'Hết giờ, bài đã tự nộp.' : `Thời gian làm bài: ${Math.max(1, Math.round((Math.min(Date.now(), st.deadline) - st.started) / 60000))} phút.`),
          el('ul', { class: 'wrong-list' }, ...parts.map((x) => el('li', {}, x.p === 2
            ? `Phần II: ${res.right.p2}/${x.n} câu đúng hết 4 ý, ${fmt(res.p2)}/${fmt(x.max)} điểm`
            : `Phần ${roman[x.p]}: ${res.right['p' + x.p]}/${x.n} câu đúng, ${fmt(res['p' + x.p])}/${fmt(x.max)} điểm`))));
        box.insertBefore(head, body);
        items.forEach((it) => {
          const q = nodes[it.id]; const fb = q.querySelector('.feedback');
          q.querySelectorAll('input').forEach((i) => { i.disabled = true; });
          if (it.type === 'tf') {
            const a = st.answers[it.id] || {};
            const rows = q.querySelectorAll('.tf-row');
            it.statements.forEach((s, i) => {
              const given = typeof a[i] === 'boolean' ? a[i] : null;
              const ok = given === s.truth;
              rows[i].classList.add(ok ? 'is-right' : 'is-wrong');
              rows[i].append(el('div', { class: 'tf-note' }, `${ok ? 'Đúng' : given === null ? 'Chưa trả lời' : 'Sai'}. Ý này ${s.truth ? 'đúng' : 'sai'}. ${s.explain}`));
            });
            fb.hidden = false; fb.className = 'feedback ' + (res.per[it.id].ok ? 'ok' : 'bad');
            fb.textContent = `Đúng ${res.per[it.id].k}/4 ý: ${fmt(res.per[it.id].pts)} điểm.`;
          } else {
            showResult(it, fb, st.answers[it.id]);
            if (it.type === 'mcq') {
              q.querySelectorAll('.choice').forEach((label) => {
                const text = label.querySelector('span').textContent;
                if (text === it.choices[it.answer]) label.classList.add('is-right');
                else if (label.querySelector('input').checked) label.classList.add('is-wrong');
              });
            }
          }
        });
        saveHist(lesson.id, { t: Date.now(), score: res.total });
        // Câu sai theo nguồn (đề trộn) hoặc theo chủ đề nếu câu có ghi chủ đề: gợi ý phần cần ôn.
        const weak = {};
        items.forEach((it) => { const key = it.topic; if (key && !res.per[it.id].ok) weak[key] = (weak[key] || 0) + 1; });
        const weakList = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (weakList.length) head.append(el('p', { class: 'meta' }, `Cần ôn thêm: ${weakList.map(([t, n]) => `${t} (${n} câu sai)`).join('; ')}.`));
        if (typeof o.onFinish === 'function') { try { o.onFinish(res, st.answers); } catch (e) { /* bỏ qua */ } }
        // Ghi vào báo cáo và sổ câu sai: các câu trắc nghiệm và trả lời ngắn (câu đúng–sai chưa vào sổ câu sai).
        if (window.VungGames && window.VungGames.recordStudy) window.VungGames.recordStudy();
        if (window.VungProgressUI && o.record !== false) {
          const practice = items.filter((it) => it.type !== 'tf');
          const attempt = { questions: practice.map((_, i) => i), answers: st.answers, started: st.started };
          window.VungProgressUI.record({ items: practice }, attempt, meta);
          window.VungProgressUI.refreshBadge();
        }
        window.scrollTo(0, 0);
      }
      submit.addEventListener('click', async () => {
        const blank = items.filter((it) => it.type === 'tf' ? !st.answers[it.id] : (st.answers[it.id] === undefined || st.answers[it.id] === null || st.answers[it.id] === '')).length;
        if (blank && !(await window.VungDialog.confirm(`Còn ${blank} câu chưa trả lời. Câu bỏ trống tính là sai.`, { title: 'Nộp bài luôn?', ok: 'Nộp bài', cancel: 'Làm tiếp' }))) return;
        finish(false);
      });
      tick();
      if (st.left <= 0) { finish(true); return; }
      timer = setInterval(() => { tick(); if (st.left <= 0) finish(true); }, 1000);
      window.scrollTo(0, 0);
    }

    intro();
    showOnly('exam');
    window.scrollTo(0, 0);
  }

  return { open, scoreExam, partsOf, TF_POINTS };
});
