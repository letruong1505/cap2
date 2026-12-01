/* Cho phụ huynh xem kết quả học trên điện thoại.
   Máy học sinh (khi phụ huynh bật) gửi bản tóm tắt theo ngày × môn × lớp × chương lên máy chủ Nam Linh; không gửi từng câu trả lời.
   Phần logic thuần (aggregate, buildReport, codeFromLicense) dùng được cả trong Node để kiểm thử. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungProgressSync = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const KEY = 'vungbai.sync.v1';
  const DAY = 86400000;
  const MAX_DAYS = 120; // chỉ gửi 120 ngày gần nhất
  const MAX_ROWS = 1500; // khớp giới hạn của máy chủ
  const DEFAULT_GOALS = { daily: 50, weekend: 80, weekly: 5, pass: 80, passBy: {} };
  /* Ngưỡng đạt (%) của một môn: giống VungProgress.passFor. */
  const passFor = (g, subject) => { g = g || DEFAULT_GOALS; return (g.passBy && g.passBy[subject]) || g.pass || 80; };
  const markPass = (list, g) => { list.forEach((x) => { x.need = passFor(g, x.subject); x.passed = x.total > 0 && x.pct >= x.need; }); return list; };
  /* Mục tiêu số câu của một ngày: T7, CN dùng mục tiêu cuối tuần (giống VungProgress.goalFor). */
  const goalFor = (g, t) => { g = g || DEFAULT_GOALS; const wd = new Date(t).getDay(); return wd === 0 || wd === 6 ? (g.weekend || DEFAULT_GOALS.weekend) : (g.daily || DEFAULT_GOALS.daily); };

  const isoOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fromIso = (v) => { const [y, m, d] = String(v).split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

  /* Mã đơn (6 ký tự) từ id khóa "NL-3KAHFK" (có thể nhiều id nối bằng dấu phẩy: lấy cái đầu). */
  function codeFromLicense(lic) {
    const m = String(lic && lic.id || '').toUpperCase().match(/NL-([A-Z0-9]{6})/);
    return m ? m[1] : '';
  }

  /* Gom nhật ký làm bài thành các dòng tóm tắt theo ngày (giờ địa phương) × môn × lớp × chương. */
  function aggregate(attempts, now) {
    now = now == null ? Date.now() : now;
    const from = startOfDay(now) - (MAX_DAYS - 1) * DAY;
    const map = new Map();
    (attempts || []).forEach((a) => {
      if (!a || !(a.t >= from) || !a.subject || !(a.grade >= 1)) return;
      const chapter = String(a.chapter || a.lesson || '').slice(0, 120);
      if (!chapter) return;
      const day = isoOf(a.t);
      const k = [day, a.subject, a.grade, chapter].join('|');
      const r = map.get(k) || { day, subject: String(a.subject), grade: Number(a.grade), chapter, correct: 0, total: 0, lessons: 0, seconds: 0 };
      r.correct += Math.max(0, Math.round(a.correct) || 0); r.total += Math.max(0, Math.round(a.total) || 0);
      r.lessons += 1; r.seconds += Math.max(0, Math.round(a.seconds) || 0);
      map.set(k, r);
    });
    const rows = [...map.values()].filter((r) => r.correct <= r.total).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
    return rows.slice(0, MAX_ROWS);
  }

  /* Báo cáo từ các dòng tóm tắt của máy chủ; cùng hình dạng với VungProgress.report để dùng lại giao diện. */
  function buildReport(rows, opts, goals) {
    opts = opts || {};
    const from = startOfDay(opts.from); const to = startOfDay(opts.to);
    const subject = opts.subject || ''; const grade = opts.grade || 0;
    const pct = (x) => (x.total ? Math.round((100 * x.correct) / x.total) : 0);
    const dFrom = isoOf(from); const dTo = isoOf(to);
    const list = (rows || []).filter((r) => (!grade || r.grade === grade) && (!subject || r.subject === subject) && (!r.day || (r.day >= dFrom && r.day <= dTo)));
    const byDay = new Map();
    list.forEach((r) => {
      const d = byDay.get(r.day) || { correct: 0, total: 0, lessons: 0, subj: {} };
      d.correct += r.correct; d.total += r.total; d.lessons += r.lessons;
      const k = r.subject + '|' + r.grade;
      const x = d.subj[k] || (d.subj[k] = { subject: r.subject, grade: r.grade, correct: 0, total: 0, lessons: 0 });
      x.correct += r.correct; x.total += r.total; x.lessons += r.lessons;
      byDay.set(r.day, d);
    });
    const g = goals || DEFAULT_GOALS;
    const days = [];
    for (let t = from; t <= to && days.length < 366; t += DAY) {
      const d = new Date(t); d.setHours(0, 0, 0, 0);
      const x = byDay.get(isoOf(d.getTime())) || { correct: 0, total: 0, lessons: 0, subj: {} };
      const day = { t: d.getTime(), correct: x.correct, total: x.total, lessons: x.lessons };
      day.wrong = day.total - day.correct; day.pct = pct(day);
      day.subjects = markPass(Object.values(x.subj).map((y) => Object.assign(y, { wrong: y.total - y.correct, pct: pct(y) })).sort((a, b) => b.total - a.total), g); day.reached = !subject && day.total >= goalFor(g, day.t);
      days.push(day);
    }
    const subj = {}, chap = {};
    let correct = 0, total = 0, seconds = 0, attempts = 0;
    list.forEach((r) => {
      correct += r.correct; total += r.total; seconds += r.seconds; attempts += r.lessons;
      const sk = r.subject + '|' + r.grade;
      const s = subj[sk] || (subj[sk] = { subject: r.subject, grade: r.grade, correct: 0, total: 0, lessons: 0 });
      s.correct += r.correct; s.total += r.total; s.lessons += r.lessons;
      const ck = sk + '|' + r.chapter;
      const c = chap[ck] || (chap[ck] = { subject: r.subject, grade: r.grade, name: r.chapter, correct: 0, total: 0 });
      c.correct += r.correct; c.total += r.total;
    });
    const subjects = Object.values(subj).map((x) => Object.assign(x, { wrong: x.total - x.correct, pct: pct(x) })).sort((a, b) => b.total - a.total);
    markPass(subjects, g);
    const weak = Object.values(chap).filter((c) => c.total >= 5).map((c) => Object.assign(c, { pct: pct(c) })).filter((c) => c.pct < passFor(g, c.subject)).sort((a, b) => a.pct - b.pct).slice(0, 5);
    return {
      from, to, days, goals: g, subject, grade, correct, wrong: total - correct, total, pct: pct({ correct, total }),
      minutes: Math.round(seconds / 60), attempts, activeDays: days.filter((d) => d.total > 0).length, subjects, weak,
    };
  }


  /* Tóm tắt tuần cho phụ huynh từ báo cáo của tuần này (cur) và tuần trước (prev, có thể null).
     nameOf(subject) đổi mã môn thành tên; opts: { child, reward: { count, need, text, pending }, ongoing }. Trả về các dòng hiển thị và tin nhắn để gửi Zalo. */

  /* Từng môn trong tuần: số câu, % đúng, chênh so với tuần trước và nhận xét ngắn. Môn dưới 5 câu bị bỏ (ít quá, không đáng kể). */
  function subjectRows(cur, prev, nameOf) {
    nameOf = nameOf || ((x) => x);
    const sum = (r) => { const m = {}; ((r && r.subjects) || []).forEach((x) => { const e = m[x.subject] || (m[x.subject] = { correct: 0, total: 0 }); e.correct += x.correct; e.total += x.total; }); return m; };
    const a = sum(cur); const b = sum(prev);
    return Object.keys(a).filter((k) => a[k].total >= 5).map((k) => {
      const pct = Math.round((100 * a[k].correct) / a[k].total);
      const pb = b[k] && b[k].total >= 5 ? Math.round((100 * b[k].correct) / b[k].total) : null;
      return { subject: k, name: nameOf(k), total: a[k].total, pct, delta: pb == null ? null : pct - pb, note: pct >= 80 ? 'Tốt' : pct >= 60 ? 'Khá, nên luyện thêm' : 'Cần ôn lại' };
    }).sort((x, y) => y.total - x.total);
  }

  /* Xu hướng nhiều tuần: nhận các báo cáo tuần theo thứ tự cũ → mới, trả về [{label, pct, total}] (pct null nếu tuần đó chưa làm bài). */
  function weekTrend(reports) {
    const dd = (t) => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
    return (reports || []).map((r) => ({ label: dd(r.from), pct: r.total ? r.pct : null, total: r.total || 0 }));
  }

  function weekDigest(cur, prev, nameOf, opts) {
    opts = opts || {}; nameOf = nameOf || ((x) => x);
    const dd = (t) => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
    const title = `Tuần ${dd(cur.from)} – ${dd(cur.to)}`;
    const lines = [];
    lines.push(`Học ${cur.activeDays}/${cur.days.length} ngày${opts.ongoing ? ' (tuần đang diễn ra)' : ''}.`);
    if (!cur.total) {
      lines.push('Tuần này con chưa làm câu nào.');
    } else {
      let cmp = '';
      if (prev && prev.total > 0) {
        const d = cur.pct - prev.pct;
        cmp = d === 0 ? ' (bằng tuần trước)' : ` (${d > 0 ? 'tăng' : 'giảm'} ${Math.abs(d)}% so với tuần trước)`;
      } else if (prev) cmp = ' (tuần trước chưa làm bài)';
      lines.push(`Làm ${cur.total} câu, đúng ${cur.pct}%${cmp}.`);
    }
    const subj = (cur.subjects || []).filter((x) => x.total >= 10);
    const per = {};
    subj.forEach((x) => { const e = per[x.subject] || (per[x.subject] = { subject: x.subject, correct: 0, total: 0 }); e.correct += x.correct; e.total += x.total; });
    const arr = Object.values(per).map((x) => ({ subject: x.subject, name: nameOf(x.subject), pct: Math.round((100 * x.correct) / x.total) })).sort((a, b) => b.pct - a.pct);
    const best = arr.length ? arr[0] : null;
    const worst = arr.length > 1 && arr[arr.length - 1].pct < 80 ? arr[arr.length - 1] : null;
    if (best) lines.push(`Môn làm tốt nhất: ${best.name} (${best.pct}%).`);
    if (worst) lines.push(`Môn cần củng cố: ${worst.name} (${worst.pct}%).`);
    const redo = (cur.weak || []).slice(0, 3).map((w) => w.name).filter(Boolean);
    if (redo.length) lines.push(`Nên làm lại: ${redo.join('; ')}.`);
    const rows = subjectRows(cur, prev, nameOf);
    const rw = opts.reward;
    if (rw && rw.need) {
      lines.push(rw.pending ? `Con đạt thưởng${rw.text ? ' (' + rw.text + ')' : ''}, chờ bố mẹ trao.` : `Thưởng tuần: ${rw.count}/${rw.need} ngày đạt${rw.count >= rw.need ? ' – đạt!' : ''}.`);
    }
    const who = opts.child ? ` của ${opts.child}` : '';
    const per2 = rows.length ? '\nTheo môn: ' + rows.map((x) => `${x.name} ${x.pct}%${x.delta == null ? '' : (x.delta > 0 ? ' (+' : x.delta < 0 ? ' (' : ' (') + (x.delta === 0 ? '=' : x.delta) + (x.delta == null ? '' : ')')}`).join('; ') : '';
    const text = `Báo cáo học tập${who} · ${title}\n` + lines.map((l) => '- ' + l).join('\n') + per2 + '\n(Nam Linh Educenter)';
    return { title, lines, text, best, worst, redo, rows };
  }

  /* Kế hoạch thông báo báo cáo tuần: mỗi tối thứ Bảy (giờ chọn) trong `weeks` tuần tới. Mã thông báo = yyyymmdd (nhỏ hơn mã nhắc thời khóa biểu).
     Phần thưởng và báo cáo tuần tính đến hết thứ Bảy, nên nhắc vào tối thứ Bảy là lúc số liệu đã đủ. */
  function weeklyPlan(now, opts) {
    opts = opts || {};
    if (opts.on === false) return [];
    const hour = Number.isInteger(opts.hour) && opts.hour >= 0 && opts.hour <= 23 ? opts.hour : 20;
    const weeks = opts.weeks || 4;
    const out = [];
    for (let k = 0; k <= weeks * 7 && out.length < weeks; k++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k);
      if (d.getDay() !== 6) continue;
      d.setHours(hour, 0, 0, 0);
      if (d.getTime() <= now.getTime()) continue;
      out.push({ id: Number(isoOf(d.getTime()).replace(/-/g, '')), at: d.getTime(), title: 'Nam Linh Educenter', body: 'Báo cáo học tập tuần này của con đã sẵn sàng. Mở app để xem và gửi Zalo cho người thân.', weekly: true });
    }
    return out;
  }

  const api = { KEY, weekDigest, weeklyPlan, subjectRows, weekTrend, DEFAULT_GOALS, goalFor, aggregate, buildReport, codeFromLicense, isoOf, fromIso };
  if (typeof window === 'undefined' || !window.document) return api;

  /* ---------- Phần chạy trên máy (cần giao diện) ---------- */
  const P = window.VungProgress;
  const store = () => { try { return window.localStorage; } catch (e) { return null; } };
  const bridge = () => window.vungBai;
  const readState = () => { try { return JSON.parse(store().getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const writeState = (s) => { try { store().setItem(KEY, JSON.stringify(s)); } catch (e) { /* bỏ qua */ } };
  const supported = () => !!(bridge() && bridge().progressPush && bridge().progressSettings);

  async function currentCode() {
    try { return codeFromLicense(await bridge().loadLicense()); } catch (e) { return ''; }
  }

  let timer = null; let busy = false;
  async function push() {
    const st = readState();
    if (!st.enabled || !supported() || busy) return { ok: false, skipped: true };
    busy = true;
    try {
      const code = await currentCode();
      if (!code) return { ok: false, skipped: true };
      const data = P.load(store());
      if (JSON.stringify(st.goals || null) !== JSON.stringify(data.goals)) {
        const g = await bridge().progressSettings({ code, goals: data.goals });
        if (g.ok) { st.goals = data.goals; writeState(st); }
      }
      const rs = P.rewardState(data, Date.now());
      if (JSON.stringify(st.reward || null) !== JSON.stringify(rs)) {
        const g = await bridge().progressSettings({ code, reward: rs });
        if (g.ok) { st.reward = rs; writeState(st); }
      }
      // Huy hiệu đã tính trên máy con: gửi lên để phụ huynh xem.
      if (window.VungBadges && data.badges) {
        const bs = JSON.stringify(window.VungBadges.slim(data.badges));
        if (st.badges !== bs) { const g = await bridge().progressSettings({ code, badges: JSON.parse(bs) }); if (g.ok) { st.badges = bs; writeState(st); } }
      }
      // Thời khóa biểu của con: gửi lên để phụ huynh xem và nhắc học trên điện thoại của mình.
      if (window.VungTimetable) {
        const tt = window.VungTimetable.load(store());
        // v: 2 = có buổi chiều (pm). Đổi số này buộc gửi lại một lần cho các máy đã gửi bản chỉ có buổi sáng lên máy chủ cũ.
        const key = JSON.stringify({ v: 2, tt });
        if (Object.keys(tt.grades).length && st.timetableKey !== key) {
          const g = await bridge().progressSettings({ code, timetable: tt });
          if (g.ok) { st.timetableKey = key; delete st.timetable; writeState(st); }
        }
      }
      // Hướng con đã chọn trong khóa Định hướng công nghệ quốc gia: gửi mã nhóm để phụ huynh xem ngành nghề và các môn cần học.
      try {
        const raw = store().getItem('nl-dhcnqg');
        const ids = (JSON.parse(raw || '[]') || []).filter((x) => typeof x === 'string').slice(0, 3);
        const okey = JSON.stringify({ v: 1, ids });
        if (raw !== null && st.orientKey !== okey) {
          const g = await bridge().progressSettings({ code, orientation: ids });
          if (g.ok) { st.orientKey = okey; writeState(st); }
        }
      } catch (e) { /* bỏ qua */ }
      // Kết quả trắc nghiệm chọn hướng của con (xếp theo độ gần sở thích).
      try {
        const rawq = store().getItem('nl-dhcnqg-qz');
        const q = rawq ? JSON.parse(rawq) : null;
        if (q && Array.isArray(q.r) && st.quizKey !== String(q.t)) {
          const g = await bridge().progressSettings({ code, quiz: q.r.slice(0, 5) });
          if (g.ok) { st.quizKey = String(q.t); writeState(st); }
        }
      } catch (e) { /* bỏ qua */ }
      // Bài cần ôn lại và các lần con chủ động làm lại: để phụ huynh biết con đã học lại kiến thức.
      try {
        const rd = P.redoSummary(data, Date.now());
        const rkey = JSON.stringify({ v: 1, rd });
        const empty = !rd.pending.length && !rd.done.length;
        if (st.redoKey !== rkey && !(st.redoKey === undefined && empty)) {
          const g = await bridge().progressSettings({ code, redo: rd });
          if (g.ok) { st.redoKey = rkey; writeState(st); }
        }
      } catch (e) { /* bỏ qua */ }
      const r = await bridge().progressPush({ code, days: aggregate(data.attempts), usage: window.VungUsage ? window.VungUsage.list() : [] });
      if (r.ok) { st.lastOk = Date.now(); writeState(st); }
      else if (r.error && /chưa bật/i.test(r.error)) { st.enabled = false; writeState(st); } // phụ huynh đã tắt ở nơi khác
      return r;
    } catch (e) { return { ok: false, offline: true }; } finally { busy = false; }
  }
  /* Gửi sau khi học xong một bài (gộp nhiều lần nộp liên tiếp thành một lần gửi). */
  function schedule() {
    if (!readState().enabled) return;
    clearTimeout(timer); timer = setTimeout(push, 8000);
  }

  async function enable() {
    if (!supported()) return { ok: false, error: 'Phiên bản này chưa hỗ trợ.' };
    const code = await currentCode();
    if (!code) return { ok: false, error: 'Chỉ dùng được với khóa mua trực tuyến trên máy này.' };
    const r = await bridge().progressSettings({ code, enabled: true });
    if (!r.ok) return r;
    writeState({ enabled: true });
    const p = await push();
    return { ok: true, pushed: !!(p && p.ok) };
  }
  async function disable(purge) {
    const code = await currentCode();
    const r = code ? await bridge().progressSettings({ code, enabled: false, purge: purge === true }) : { ok: false, error: 'Không tìm thấy khóa.' };
    if (r.ok || !code) writeState({ enabled: false });
    return r;
  }
  const info = () => readState();
  const pushNow = () => { if (readState().enabled) { clearTimeout(timer); timer = setTimeout(push, 1500); } };

  /* Khóa cấp trực tiếp (USB) chưa có trong hệ thống: khách nhập số điện thoại phụ huynh để đăng ký, rồi bật chia sẻ. */
  function registerForm(box, msg, rerender) {
    const h = (tag, attrs, ...kids) => { const n = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (v != null && v !== false) n.setAttribute(k, v); }); kids.forEach((k) => n.append(k)); return n; };
    box.querySelectorAll('.reg-form').forEach((n) => n.remove());
    const phone = h('input', { type: 'tel', maxlength: '14', placeholder: 'Số điện thoại phụ huynh', autocomplete: 'off', 'aria-label': 'Số điện thoại phụ huynh' });
    const go = h('button', { type: 'button', class: 'primary' }, 'Đăng ký khóa và bật');
    const form = h('div', { class: 'reg-form' }, h('p', { class: 'meta' }, 'Khóa của máy này được cấp trực tiếp nên chưa có trong hệ thống. Nhập số điện thoại phụ huynh để đăng ký; phụ huynh dùng số này (và mã khóa) để xem kết quả trên điện thoại.'), h('div', { class: 'license-form' }, phone, go));
    go.addEventListener('click', async () => {
      const p = phone.value.replace(/[\s.\-]/g, '');
      if (!/^(0|\+84)\d{9}$/.test(p)) { msg.textContent = 'Kiểm tra lại số điện thoại.'; return; }
      msg.textContent = 'Đang đăng ký...';
      const r = await bridge().registerLegacy({ phone: p });
      if (!r.ok) { msg.textContent = r.offline ? 'Không có mạng. Thử lại khi có mạng.' : (r.error || 'Chưa đăng ký được.'); return; }
      const e = await enable();
      if (e.ok) rerender(); else msg.textContent = e.error || 'Đã đăng ký khóa nhưng chưa bật được. Thử bật lại.';
    });
    msg.before(form);
  }

  /* Hộp bật/tắt trong màn hình báo cáo. guard(title, text, nhãn) trả về Promise<boolean> (hỏi lại mã PIN nếu có). */
  function renderBox(box, rerender) {
    const h = (tag, attrs, ...kids) => { const n = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (v != null && v !== false) n.setAttribute(k, v); }); kids.forEach((k) => n.append(k)); return n; };
    box.replaceChildren();
    box.append(h('h2', {}, 'Cho phụ huynh xem trên điện thoại'));
    if (!supported()) { box.append(h('p', { class: 'meta' }, 'Phiên bản này chưa hỗ trợ.')); return; }
    const st = readState();
    box.append(h('p', { class: 'meta' }, 'Khi bật, máy này gửi bản tóm tắt theo ngày (số câu đúng/sai theo môn, lớp, chương) lên máy chủ của Nam Linh. Phụ huynh mở ứng dụng trên điện thoại, nhập mã đơn và số điện thoại đã mua để xem. Không gửi từng câu trả lời. Tắt hoặc xóa bất cứ lúc nào.'));
    const msg = h('p', { class: 'meta', role: 'status' });
    const guard = (t, x, l) => (window.VungPinUI && window.VungPinUI.guard ? window.VungPinUI.guard(t, x, l) : Promise.resolve(true));
    const run = async (label, fn) => { msg.textContent = label; const r = await fn(); return r; };
    if (st.enabled) {
      box.append(h('p', {}, st.lastOk ? `Đang bật. Gửi gần nhất lúc ${new Date(st.lastOk).toLocaleString('vi-VN')}.` : 'Đang bật. Chưa gửi lần nào.'));
      const now = h('button', { type: 'button' }, 'Gửi ngay');
      const off = h('button', { type: 'button' }, 'Tắt chia sẻ');
      const del = h('button', { type: 'button' }, 'Tắt và xóa dữ liệu đã gửi');
      now.addEventListener('click', async () => { const r = await run('Đang gửi...', push); if (r.ok) rerender(); else msg.textContent = r.offline ? 'Không có mạng. Sẽ gửi lại sau.' : (r.error || 'Chưa gửi được.'); });
      off.addEventListener('click', async () => {
        if (!await guard('Tắt chia sẻ?', 'Nhập mã PIN hiện tại để tắt. Phụ huynh sẽ không xem được trên điện thoại nữa.', 'Tắt')) return;
        const r = await run('Đang tắt...', () => disable(false)); if (r.ok) rerender(); else msg.textContent = r.offline ? 'Không có mạng, chưa tắt được. Thử lại khi có mạng.' : (r.error || 'Chưa tắt được.');
      });
      del.addEventListener('click', async () => {
        if (!await guard('Tắt và xóa dữ liệu?', 'Nhập mã PIN hiện tại. Dữ liệu đã gửi lên máy chủ sẽ bị xóa; dữ liệu trên máy này vẫn còn.', 'Tắt và xóa')) return;
        const r = await run('Đang xóa...', () => disable(true)); if (r.ok) rerender(); else msg.textContent = r.offline ? 'Không có mạng, chưa xóa được. Thử lại khi có mạng.' : (r.error || 'Chưa xóa được.');
      });
      box.append(h('div', { class: 'license-form' }, now, off, del));
    } else {
      const on = h('button', { type: 'button', class: 'primary' }, 'Bật cho phụ huynh xem trên điện thoại');
      on.addEventListener('click', async () => {
        if (!await guard('Bật cho phụ huynh xem?', 'Nhập mã PIN hiện tại để bật chia sẻ bản tóm tắt học tập.', 'Bật')) return;
        const r = await run('Đang bật...', enable);
        if (r.ok) rerender();
        else if (/không tìm thấy đơn/i.test(r.error || '') && bridge().registerLegacy) registerForm(box, msg, rerender);
        else msg.textContent = r.offline ? 'Không có mạng. Thử lại khi có mạng.' : (r.error || 'Chưa bật được.');
      });
      box.append(on);
    }
    box.append(msg);
  }

  setTimeout(() => { if (readState().enabled) push(); }, 8000);
  setInterval(() => { if (readState().enabled && document.visibilityState !== 'hidden') push(); }, 10 * 60000); // gửi định kỳ để thời gian dùng app luôn mới
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && readState().enabled) push(); });
  return Object.assign(api, { push, schedule, pushNow, enable, disable, info, renderBox, supported });
});
