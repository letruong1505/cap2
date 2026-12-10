/* Thời khóa biểu của học sinh: nhập một lần, cập nhật mỗi tuần (không lưu tuần cũ).
   Tối hôm trước mỗi ngày học, app nhắc ôn bài và làm bài trước các môn của ngày hôm sau.
   Phần logic (tuần, nhắc, kế hoạch thông báo) là hàm thuần để kiểm thử trong Node; phần giao diện ở cuối. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungTimetable = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const KEY = 'nl-timetable';
  const DAYS = [[1, 'Thứ hai'], [2, 'Thứ ba'], [3, 'Thứ tư'], [4, 'Thứ năm'], [5, 'Thứ sáu'], [6, 'Thứ bảy']];
  const DOW_NAME = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const SLOTS = 5; // số tiết mỗi buổi trong bảng nhập
  const HORIZON = 14; // lên lịch thông báo trước 14 ngày

  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => { const x = day0(d); x.setDate(x.getDate() + n); return x; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /* Khóa tuần = ngày thứ hai của tuần. Chủ nhật tính vào tuần tới: tối Chủ nhật là lúc nhập thời khóa biểu tuần mới. */
  function weekKey(d) {
    const x = day0(d); const dow = x.getDay();
    return iso(dow === 0 ? addDays(x, 1) : addDays(x, -(dow - 1)));
  }

  const empty = () => ({ v: 1, remindOn: true, remindHour: 19, grades: {} });
  function normalize(raw) {
    const d = empty();
    if (!raw || typeof raw !== 'object') return d;
    d.remindOn = raw.remindOn !== false;
    const h = Number(raw.remindHour); d.remindHour = h >= 0 && h <= 23 ? Math.floor(h) : 19;
    Object.keys(raw.grades || {}).forEach((g) => {
      const t = raw.grades[g]; if (!t || typeof t.week !== 'string' || !t.days) return;
      const days = {}; const pm = {};
      const clean = (a) => (Array.isArray(a) ? a : []).filter((s) => typeof s === 'string' && s).slice(0, 12);
      DAYS.forEach(([n]) => { days[n] = clean(t.days[n]); pm[n] = clean(t.pm && t.pm[n]); });
      d.grades[g] = { week: t.week, days, pm };
      if (typeof t.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.since)) d.grades[g].since = t.since;
    });
    return d;
  }
  function load(storage) { try { return normalize(JSON.parse(storage.getItem(KEY) || 'null')); } catch (e) { return empty(); } }
  function save(storage, data) { try { storage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* bỏ qua */ } }

  /* Lưu thời khóa biểu của một lớp cho tuần chứa ngày now; thay hẳn bản cũ.
     days: các môn buổi sáng theo thứ; pm: các môn buổi chiều theo thứ. Buổi không có môn nào là buổi nghỉ. */
  function setTimetable(data, grade, days, now, pm) {
    const uniq = (a) => (a || []).filter(Boolean).slice(0, 12); // giữ đúng thứ tự tiết, một môn có thể học nhiều tiết
    const clean = {}; const cleanPm = {};
    DAYS.forEach(([n]) => { clean[n] = uniq(days[n]); cleanPm[n] = uniq(pm && pm[n]); });
    data.grades[grade] = { week: weekKey(now), days: clean, pm: cleanPm, since: iso(now) };
    return data;
  }
  const isEmptyTT = (t) => !t || DAYS.every(([n]) => !t.days[n].length && !(t.pm && t.pm[n] && t.pm[n].length));
  /* Các môn buổi sáng và buổi chiều của một thứ (Chủ nhật không có lịch). */
  const once = (a) => Array.from(new Set(a));
  const sessionsOf = (t, dow) => ({ s: once((t && t.days[dow]) || []), c: once((t && t.pm && t.pm[dow]) || []) });
  /* "Sáng: Toán, Lý. Chiều nghỉ." — buổi không có môn nào được báo nghỉ. */
  function sessionText(ses, names) {
    const list = (a) => a.map((e) => labelOf(e, names)).join(', ');
    return `Sáng: ${ses.s.length ? list(ses.s) : 'nghỉ'}. Chiều: ${ses.c.length ? list(ses.c) : 'nghỉ'}.`.replace('Sáng: nghỉ.', 'Sáng nghỉ.').replace('Chiều: nghỉ.', 'Chiều nghỉ.');
  }
  /* Thời khóa biểu của lớp đã cũ (chưa nhập cho tuần này) hoặc chưa có. */
  const isStale = (data, grade, now) => { const t = data.grades[grade]; return !t || t.week !== weekKey(now); };

  /* Mục trong ngày: mã môn của app (toan, ly...) hoặc "x:Tên môn" do học sinh tự gõ. */
  const custom = (e) => e.startsWith('x:');
  const labelOf = (e, names) => (custom(e) ? e.slice(2) : (names && names[e]) || e);

  /* Nhắc cho lớp grade vào thời điểm now: từ giờ nhắc của tối hôm trước, báo các môn của ngày mai. */
  function reminderFor(data, grade, now) {
    const t = data.grades[grade];
    if (!data.remindOn || isEmptyTT(t)) return null;
    if (now.getHours() < data.remindHour) return null;
    const tomorrow = addDays(now, 1);
    const dow = tomorrow.getDay();
    const ses = dow === 0 ? { s: [], c: [] } : sessionsOf(t, dow);
    const items = ses.s.concat(ses.c);
    if (!items.length) return null;
    return { grade: Number(grade), date: tomorrow, dow, dayName: DOW_NAME[dow], items, sang: ses.s, chieu: ses.c, stale: t.week !== weekKey(tomorrow) };
  }

  /* Ngày học kế tiếp có môn (bỏ Chủ nhật, nhìn tối đa 7 ngày): tối Chủ nhật là các môn thứ hai, thứ bảy cũng vậy.
     stale: bảng chưa được nhập cho tuần hiện tại (Chủ nhật tính là tuần tới) nên các môn chỉ là gợi ý từ bảng cũ. */
  function nextStudyDay(data, grade, now) {
    const t = data.grades[grade];
    if (isEmptyTT(t)) return null;
    for (let k = 1; k <= 7; k++) {
      const D = addDays(now, k); const dow = D.getDay();
      if (dow === 0) continue;
      const ses = sessionsOf(t, dow); const items = once(ses.s.concat(ses.c));
      if (items.length) return { grade: Number(grade), date: D, dow, dayName: DOW_NAME[dow], sang: ses.s, chieu: ses.c, items, tomorrow: k === 1, stale: t.week !== weekKey(now) };
    }
    return null;
  }
  /* Các môn (mã gốc: toan, ly...) của lớp grade đã làm ít nhất một bài kiểm tra trong ngày now. */
  function studiedToday(attempts, grade, now) {
    const a = day0(now).getTime(); const b = a + 86400000; const out = new Set();
    (attempts || []).forEach((x) => { if (x && Number(x.grade) === Number(grade) && x.t >= a && x.t < b && x.subject) out.add(String(x.subject).replace(/\d+$/, '')); });
    return out;
  }
  /* Số môn đã học / cần học (chỉ tính môn của app; môn tự gõ không đo được). */
  function studyProgress(next, studied) {
    if (!next) return { done: 0, total: 0 };
    const mine = next.items.filter((e) => !custom(e));
    return { done: mine.filter((e) => studied.has(e)).length, total: mine.length };
  }


  /* Một buổi tối D: học sinh phải làm bài đủ các môn của ngày học kế tiếp ngay trong ngày D mới được tính là "đáp ứng".
     Ví dụ thứ hai có Toán, Lý, Hóa, Sinh thì tối Chủ nhật phải làm bài đủ 4 môn này. Môn tự gõ không đo được nên không tính.
     Trả về null nếu không có yêu cầu (chưa có bảng, ngày trước khi nhập bảng, ngày học kế tiếp không có môn của app).
     state: 'ok' đủ môn; 'pending' hôm nay còn thiếu; 'missed' ngày đã qua mà còn thiếu. Lịch sử suy từ bảng hiện tại. */
  function eveningStatus(data, attempts, grade, D, now) {
    const t = data.grades[grade];
    if (isEmptyTT(t) || (t.since && iso(D) < t.since)) return null;
    const next = nextStudyDay(data, grade, D);
    if (!next) return null;
    const need = next.items.filter((e) => !custom(e));
    if (!need.length) return null;
    const studied = studiedToday(attempts, grade, D);
    const missing = need.filter((e) => !studied.has(e));
    const today = iso(D) === iso(now);
    return { date: D, dow: D.getDay(), forDay: next.dayName, tomorrow: next.tomorrow, need, missing, ok: !missing.length, state: !missing.length ? 'ok' : today ? 'pending' : 'missed' };
  }
  /* 7 buổi tối gần nhất (cũ đến mới, kết thúc ở hôm nay) và số buổi đã đáp ứng / số buổi có yêu cầu. */
  function weekStrip(data, attempts, grade, now) {
    const days = []; let ok = 0; let total = 0;
    for (let k = 6; k >= 0; k--) {
      const D = addDays(now, -k); const st = eveningStatus(data, attempts, grade, D, now);
      days.push({ date: D, dow: D.getDay(), st });
      if (st && st.state !== 'pending') { total++; if (st.ok) ok++; }
      else if (st && st.ok) { total++; ok++; }
    }
    return { days, ok, total };
  }

  /* Kế hoạch thông báo điện thoại cho HORIZON ngày tới: mỗi ngày học một thông báo vào giờ nhắc của tối hôm trước. */
  function plan(data, now, names) {
    if (!data.remindOn) return [];
    const grades = Object.keys(data.grades).filter((g) => !isEmptyTT(data.grades[g]));
    const out = [];
    grades.forEach((g) => {
      const t = data.grades[g];
      for (let k = 0; k <= HORIZON; k++) {
        const D = addDays(now, k); const dow = D.getDay();
        if (dow === 0) continue;
        const ses = sessionsOf(t, dow); if (!ses.s.length && !ses.c.length) continue;
        const at = addDays(D, -1); at.setHours(data.remindHour, 0, 0, 0);
        if (at <= now) continue;
        const monday = at.getDay() === 0 && t.week !== weekKey(D);
        out.push({
          id: Number(iso(D).replace(/-/g, '')) * 100 + Number(g),
          at: at.getTime(),
          title: grades.length > 1 ? `Nam Linh · Lớp ${g}` : 'Nam Linh Educenter',
          body: (typeof window !== 'undefined' && window.vungBai && window.vungBai.role === 'parent' ? `Ngày mai (${DOW_NAME[dow]}) con học. ${sessionText(ses, names)} Nhắc con ôn bài và làm bài trước nhé!` : `Ngày mai (${DOW_NAME[dow]}) học. ${sessionText(ses, names)} Tối nay làm bài đủ các môn này mới được tính là đáp ứng.`) + (monday ? ' Nhớ cập nhật thời khóa biểu tuần mới.' : ''),
        });
      }
    });
    return out.sort((a, b) => a.at - b.at);
  }

  /* ---------- Giao diện ---------- */
  const store = () => { try { return window.localStorage; } catch (e) { return null; } };
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== false && v != null) n.setAttribute(k, v); });
    kids.forEach((k) => { if (k != null) n.append(k); });
    return n;
  }

  /* Đưa kế hoạch thông báo xuống điện thoại (chỉ Android có NLNotify). */
  function sync(names) {
    try {
      if (!window.NLNotify) return Promise.resolve(false);
      return window.NLNotify.schedule(plan(load(store()), new Date(), names || {}));
    } catch (e) { return Promise.resolve(false); }
  }

  /* Bảng chỉ xem (app Phụ huynh): cùng khuôn với bảng nhập, buổi không có môn nào thì mờ đi. */
  function viewTable(t, names) {
    const table = h('table', { class: 'tt-tab tt-view' });
    table.append(h('tr', {}, h('th', { class: 'tt-corner' }), h('th', {}, 'Sáng'), h('th', {}, 'Chiều')));
    DAYS.forEach(([n, label]) => {
      const sg = (t.days && t.days[n]) || []; const ch = (t.pm && t.pm[n]) || [];
      const R = Math.max(SLOTS, sg.length, ch.length);
      for (let i = 0; i < R; i++) {
        const tr = h('tr', {});
        if (i === 0) tr.append(h('td', { class: 'tt-dayc', rowspan: String(R) }, label));
        [sg, ch].forEach((list) => tr.append(h('td', { class: 'tt-slot' + (list.length ? '' : ' off') }, list[i] ? labelOf(list[i], names) : '')));
        table.append(tr);
      }
    });
    return table;
  }

  /* Khung nhắc nhở ở đầu màn hình: opts = { grades: [số lớp], names, open(grade, môn) }. */
  function banner(slot, opts) {
    slot.replaceChildren();
    const data = load(store()); const now = new Date();
    (opts.grades || []).forEach((g) => {
      if (opts.warn) {
        const t = data.grades[g];
        if (t && !isEmptyTT(t) && now.getDay() !== 0 && t.week !== weekKey(now)) {
          slot.append(h('div', { class: 'tt-banner tt-late', role: 'alert' }, h('b', {}, `Lớp ${g}: con chưa cập nhật thời khóa biểu tuần này`),
            h('p', {}, 'Hãy nhắc con vào app học, mục Thời khóa biểu để nhập lại, nhờ vậy app nhắc đúng các môn của ngày hôm sau.')));
        }
      }
      const r = reminderFor(data, g, now); if (!r) return;
      const chips = h('div', { class: 'tt-chips' });
      const addChips = (label, list) => {
        chips.append(h('span', { class: 'tt-ses' + (list.length ? '' : ' off') }, label));
        if (!list.length) return;
        list.forEach((e) => {
          const name = labelOf(e, opts.names);
          if (custom(e) || !opts.open) { chips.append(h('span', { class: 'tt-chip' }, name)); return; }
          const b = h('button', { type: 'button', class: 'tt-chip go' }, name);
          b.addEventListener('click', () => opts.open(r.grade, e));
          chips.append(b);
        });
      };
      addChips('Sáng', r.sang); addChips('Chiều', r.chieu);
      slot.append(h('div', { class: 'tt-banner', role: 'status' },
        h('b', {}, `Lớp ${r.grade}: Ngày mai (${r.dayName}) học ${r.items.length} môn`),
        h('p', {}, 'Tối nay ôn bài và làm bài trước các môn này:'), chips,
        r.stale ? h('p', { class: 'meta' }, 'Thời khóa biểu chưa được cập nhật cho tuần mới. Vào mục Thời khóa biểu để sửa.') : null));
    });
  }

  /* Thẻ "Học theo thời khóa biểu": các môn của ngày học kế tiếp, môn nào hôm nay đã làm bài thì có dấu ✓.
     opts = { grade, names, attempts, open(grade, môn), now }. */
  function studyCard(slot, opts) {
    slot.replaceChildren();
    const data = load(store()); const now = opts.now || new Date(); const g = opts.grade;
    const next = nextStudyDay(data, g, now);
    if (!next) {
      slot.append(h('div', { class: 'tt-study' }, h('b', {}, 'Học theo thời khóa biểu'),
        h('p', { class: 'meta' }, 'Nhập thời khóa biểu tuần này để app xếp sẵn các môn cần học cho ngày hôm sau.')));
      return;
    }
    const studied = studiedToday(opts.attempts, g, now); const pr = studyProgress(next, studied);
    const when = next.tomorrow ? `Ngày mai (${next.dayName})` : next.dayName;
    const chips = h('div', { class: 'tt-chips' });
    next.items.forEach((e) => {
      const name = labelOf(e, opts.names); const done = !custom(e) && studied.has(e);
      if (custom(e) || !opts.open) { chips.append(h('span', { class: 'tt-chip' }, name)); return; }
      const b = h('button', { type: 'button', class: 'tt-chip go' + (done ? ' done' : '') }, (done ? '✓ ' : '') + name);
      b.addEventListener('click', () => opts.open(g, e));
      chips.append(b);
    });
    const all = pr.total > 0 && pr.done === pr.total;
    slot.append(h('div', { class: 'tt-study' + (all ? ' all' : ''), role: 'status' },
      h('b', {}, 'Học theo thời khóa biểu'),
      h('p', {}, `${when} học ${next.items.length} môn. Hôm nay ôn bài và làm bài trước các môn này:`), chips,
      pr.total ? h('p', { class: 'meta' }, all ? 'Hôm nay bạn đã làm bài đủ các môn của ngày học tới. Giỏi lắm!' : `Hôm nay đã làm bài ${pr.done}/${pr.total} môn.`) : null,
      next.stale ? h('p', { class: 'meta tt-warn' }, 'Thời khóa biểu chưa được cập nhật cho tuần mới, các môn trên lấy từ bảng cũ.') : null));
    const attemptsAll = opts.attempts;
    const tonight = eveningStatus(data, attemptsAll, g, now, now);
    const yest = eveningStatus(data, attemptsAll, g, addDays(now, -1), now);
    const list = (a) => a.map((e) => labelOf(e, opts.names)).join(', ');
    const alerts = [];
    if (tonight && !tonight.ok && now.getHours() >= data.remindHour) {
      alerts.push(`Tối nay chưa đủ môn! Còn thiếu: ${list(tonight.missing)}. Phải làm bài đủ ${tonight.need.length} môn của ${tonight.tomorrow ? 'ngày mai' : tonight.forDay} (${list(tonight.need)}) mới được tính là đáp ứng.`);
    }
    if (yest && !yest.ok) alerts.push(`Tối qua bạn chưa học đủ các môn của ${yest.tomorrow ? 'hôm nay' : yest.forDay}: còn thiếu ${list(yest.missing)}. Hôm nay nhớ học bù và học đủ nhé.`);
    if (alerts.length) slot.append(h('div', { class: 'tt-study tt-late', role: 'alert' }, ...alerts.map((a) => h('p', {}, a))));
    const strip = weekStrip(data, attemptsAll, g, now);
    if (strip.days.some((x) => x.st)) {
      const label = (d) => (d.dow === 0 ? 'CN' : 'T' + (d.dow + 1));
      const row = h('div', { class: 'tt-strip' });
      strip.days.forEach((x) => {
        const cls = !x.st ? 'none' : x.st.state;
        row.append(h('span', { class: 'tt-day ' + cls, title: x.st ? (x.st.ok ? 'Đã học đủ' : 'Còn thiếu: ' + list(x.st.missing)) : 'Không có yêu cầu' },
          h('i', {}, label(x)), h('b', {}, !x.st ? '·' : x.st.ok ? '✓' : x.st.state === 'pending' ? '…' : '✗')));
      });
      slot.append(h('div', { class: 'tt-weekly' }, h('p', { class: 'meta' }, `Đáp ứng ${strip.ok}/${strip.total} buổi tối trong 7 ngày qua (làm bài đủ các môn của ngày học kế tiếp):`), row));
    }
  }

  /* Thẻ nhập thời khóa biểu của một lớp: opts = { grade, subjects: [{id, name}], onSaved }. */
  function editor(slot, opts) {
    const g = String(opts.grade); const now = new Date();
    const data = load(store());
    const names = {}; opts.subjects.forEach((s) => { names[s.id] = s.name; });
    const cur = data.grades[g];
    const draft = { s: {}, c: {} };
    DAYS.forEach(([n]) => { draft.s[n] = cur ? cur.days[n].slice() : []; draft.c[n] = cur && cur.pm ? cur.pm[n].slice() : []; });
    const stale = isStale(data, g, now);
    const status = !cur ? 'Chưa nhập' : (stale ? 'Cần cập nhật cho tuần mới' : 'Đã cập nhật tuần này');
    const det = h('details', { class: 'tt-card' + (stale ? ' stale' : '') });
    if (opts.open) det.open = true;
    det.append(h('summary', {}, h('span', { class: 'tt-title' }, 'Thời khóa biểu'), h('b', { class: 'tt-status' }, status)));
    const body = h('div', { class: 'tt-body' });
    body.append(h('p', { class: 'meta' }, 'Chọn các môn học buổi sáng và buổi chiều mỗi ngày; buổi nào không học thì tick Nghỉ (ô mờ đi, app báo nghỉ). Mỗi tuần nhập lại một lần, app không lưu tuần cũ. Tối hôm trước app sẽ nhắc ôn bài các môn của ngày mai.'));

    // Bảng như thời khóa biểu giấy: mỗi ngày 5 tiết (hàng), hai cột Sáng/Chiều, mỗi ô chọn một môn. Tick "Nghỉ" thì cả buổi mờ đi.
    const rest = { s: {}, c: {} };
    DAYS.forEach(([n]) => { rest.s[n] = !!cur && !draft.s[n].length; rest.c[n] = !!cur && !draft.c[n].length; });
    const table = h('table', { class: 'tt-tab' });
    table.append(h('tr', {}, h('th', { class: 'tt-corner' }), h('th', {}, 'Sáng'), h('th', {}, 'Chiều')));
    DAYS.forEach(([n, label]) => {
      const R = Math.max(SLOTS, draft.s[n].length, draft.c[n].length);
      ['s', 'c'].forEach((k) => { while (draft[k][n].length < R) draft[k][n].push(''); });
      const tickRow = h('tr', { class: 'tt-r0' }, h('td', { class: 'tt-dayc', rowspan: String(R + 1) }, label));
      const rows = []; for (let i = 0; i < R; i++) rows.push(h('tr', {}));
      [['s', 'Sáng'], ['c', 'Chiều']].forEach(([k, sesName]) => {
        const tds = [];
        const mount = (td, i) => {
          td.replaceChildren(); td.classList.toggle('off', rest[k][n]);
          if (rest[k][n]) return;
          const val = draft[k][n][i];
          const sel = h('select', { class: 'tt-sel', 'aria-label': `${sesName} ${label} tiết ${i + 1}` });
          sel.append(h('option', { value: '' }, ''));
          opts.subjects.forEach((sb) => sel.append(h('option', { value: sb.id }, sb.name)));
          if (val && custom(val)) sel.append(h('option', { value: val }, labelOf(val)));
          sel.append(h('option', { value: '__other' }, 'Môn khác…'));
          sel.value = val || '';
          sel.addEventListener('change', () => {
            if (sel.value !== '__other') { draft[k][n][i] = sel.value; return; }
            const input = h('input', { type: 'text', class: 'tt-sel', maxlength: '30', placeholder: 'Tên môn', 'aria-label': `Môn khác ${sesName} ${label} tiết ${i + 1}` });
            const done = () => { const v = input.value.trim(); draft[k][n][i] = v ? 'x:' + v : (val || ''); mount(td, i); };
            input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); input.blur(); } });
            input.addEventListener('blur', done);
            td.replaceChildren(input); input.focus();
          });
          td.append(sel);
        };
        const tick = h('input', { type: 'checkbox', 'aria-label': `${sesName} ${label}: nghỉ` }); tick.checked = rest[k][n];
        tick.addEventListener('change', () => { rest[k][n] = tick.checked; if (tick.checked) draft[k][n] = draft[k][n].map(() => ''); tds.forEach((td, i) => mount(td, i)); });
        tickRow.append(h('td', { class: 'tt-tickc' }, h('label', { class: 'tt-rest' }, tick, ' Nghỉ')));
        for (let i = 0; i < R; i++) { const td = h('td', { class: 'tt-slot' }); tds.push(td); mount(td, i); rows[i].append(td); }
      });
      table.append(tickRow, ...rows);
    });
    body.append(table);

    const remind = h('input', { type: 'checkbox', id: 'tt-remind' }); remind.checked = data.remindOn;
    const hour = h('select', { id: 'tt-hour', 'aria-label': 'Giờ nhắc' });
    for (let x = 16; x <= 22; x++) { const o = h('option', { value: String(x) }, `${x}:00`); if (x === data.remindHour) o.selected = true; hour.append(o); }
    if (![16, 17, 18, 19, 20, 21, 22].includes(data.remindHour)) hour.append(h('option', { value: String(data.remindHour), selected: 'selected' }, `${data.remindHour}:00`));
    body.append(h('div', { class: 'tt-remind-row' }, h('label', {}, remind, ' Nhắc học bài tối hôm trước lúc '), hour));
    const msg = h('div', { class: 'meta', role: 'status' });
    const saveBtn = h('button', { type: 'button', class: 'primary' }, 'Lưu thời khóa biểu tuần này');
    saveBtn.addEventListener('click', async () => {
      const d = load(store());
      d.remindOn = remind.checked; d.remindHour = Number(hour.value);
      setTimetable(d, g, draft.s, new Date(), draft.c);
      save(store(), d);
      let note = 'Đã lưu.';
      if (window.NLNotify && d.remindOn) {
        try {
          const ok = await window.NLNotify.request();
          if (ok) { await sync(names); note = 'Đã lưu. Điện thoại sẽ nhắc đúng giờ.'; } else note = 'Đã lưu. Bật quyền thông báo cho app để điện thoại nhắc đúng giờ; app vẫn nhắc khi bạn mở.';
        } catch (e) { /* bỏ qua */ }
      } else if (window.NLNotify) { await sync(names); }
      msg.textContent = note;
      det.querySelector('.tt-status').textContent = 'Đã cập nhật tuần này'; det.classList.remove('stale');
      try { if (window.VungProgressSync && window.VungProgressSync.pushNow) window.VungProgressSync.pushNow(); } catch (e) { /* gửi lên phụ huynh là phụ */ }
      if (opts.onSaved) opts.onSaved();
    });
    body.append(saveBtn, msg);
    det.append(body);
    slot.replaceChildren(det);
  }

  return { KEY, DAYS, weekKey, load, save, setTimetable, isStale, isEmptyTT, sessionsOf, sessionText, reminderFor, nextStudyDay, studiedToday, studyProgress, eveningStatus, weekStrip, plan, labelOf, normalize, banner, studyCard, editor, viewTable, sync };
});
