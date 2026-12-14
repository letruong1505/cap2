/* Thẻ "Hôm nay học gì" ở đầu màn hình chính: lời chào theo tên con, bài nên học tiếp, tiến độ hôm nay.
   Logic thuần, không phụ thuộc DOM (app.js vẽ thẻ). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungToday = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const NAME_KEY = 'vungbai.child.name';
  const MAX_NAME = 24;

  function cleanName(v) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
  }
  function loadName(storage) {
    try { return cleanName(storage && storage.getItem(NAME_KEY)); } catch (e) { return ''; }
  }
  function saveName(storage, v) {
    const n = cleanName(v);
    try {
      if (!storage) return n;
      if (n) storage.setItem(NAME_KEY, n); else storage.removeItem(NAME_KEY);
    } catch (e) { /* bỏ qua */ }
    return n;
  }

  function lessonsOf(manifest) {
    const list = [];
    if (!manifest || !Array.isArray(manifest.books)) return list;
    for (const book of manifest.books) for (const c of book.chapters || []) for (const l of c.lessons || []) if (l && l.file) list.push(l);
    return list;
  }

  /* Bài nên học tiếp, dựa trên lượt làm cả bài gần nhất (bỏ lượt chỉ làm lại câu sai):
     - chưa đạt ngưỡng của môn → làm lại chính bài đó;
     - đã đạt → bài kế tiếp trong mục lục của môn (bỏ qua nếu bài đó cần bản quyền).
     manifests: { toan8: manifest, ... }; passFor(subjectBase) → ngưỡng %. Trả về null nếu không có gợi ý. */
  function continueTarget(attempts, manifests, passFor) {
    const full = (attempts || []).filter((a) => a && a.lessonId && a.total > 0 && !a.part);
    if (!full.length) return null;
    const last = full.reduce((x, a) => (a.t >= x.t ? a : x));
    const subject = String(last.lessonId).split('/')[0];
    const list = lessonsOf(manifests && manifests[subject]);
    const i = list.findIndex((l) => subject + '/' + l.file === last.lessonId);
    if (i < 0) return null;
    const pct = Math.round((100 * last.correct) / last.total);
    const need = passFor ? passFor(last.subject) : 80;
    const pick = (l, kind) => ({ kind, subject, grade: last.grade, relPath: subject + '/' + l.file, title: l.title, mode: l.mode || 'practice', pct });
    if (pct < need) return list[i].locked ? null : pick(list[i], 'redo');
    for (let j = i + 1; j < list.length; j++) {
      const l = list[j];
      if (l.locked) return null;
      if ((l.mode || 'practice') === 'practice') return pick(l, 'next');
    }
    return null;
  }

  /* Lời chào ở đầu màn hình chính, theo tên con nếu bố mẹ đã nhập. */
  function hello(name) { return `Chào ${name || 'bạn'}, Vất vả hôm nay cho Ngày mai tươi sáng!`; }

  /* Dòng tiến độ của thẻ. todo: { done, goal } của hôm nay. */
  function todayLine(todo) {
    if (!todo || !todo.goal) return 'Chọn bài để bắt đầu nhé.';
    const left = Math.max(0, todo.goal - todo.done);
    if (todo.done === 0) return `Mục tiêu hôm nay là ${todo.goal} câu. Bắt đầu thôi!`;
    if (left === 0) return `Hôm nay đã làm ${todo.done} câu, đạt mục tiêu rồi. Giỏi lắm!`;
    return `Hôm nay đã làm ${todo.done}/${todo.goal} câu, còn ${left} câu nữa là đạt mục tiêu.`;
  }

  /* Thẻ "Tuần này em đã…": hiện từ 17 giờ thứ Bảy (tuần này) và cả ngày Chủ nhật (tuần vừa qua).
     Tuần tính từ Chủ nhật đến thứ Bảy, khớp với phần thưởng tuần. P = window.VungProgress.
     Trả về null khi chưa đến giờ hiện thẻ. */
  const WEEK_SEEN_KEY = 'vungbai.week.seen';
  const DAY = 86400000;
  function weekWindow(now) {
    const d = new Date(now); const dow = d.getDay();
    if (dow === 6 && d.getHours() >= 17) return { offset: 0 };
    if (dow === 0) return { offset: -7 };
    return null;
  }
  function weekSummary(data, P, now) {
    const win = weekWindow(now);
    if (!win || !data || !P) return null;
    const ws = new Date(P.weekStart(now)); ws.setDate(ws.getDate() + win.offset);
    const from = ws.getTime(); const toD = new Date(from); toD.setDate(toD.getDate() + 7); const to = toD.getTime();
    const iso = (t) => { const x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    const inWeek = (t) => t >= from && t < to;
    const list = (data.attempts || []).filter((a) => a && a.total > 0 && inWeek(a.t));
    const days = new Set(list.map((a) => iso(a.t))).size;
    let correct = 0; let total = 0; list.forEach((a) => { correct += Math.max(0, a.correct | 0); total += Math.max(0, a.total | 0); });
    const whole = (P.wholeAttempts ? P.wholeAttempts(data) : list).filter((a) => inWeek(a.t));
    const passed = new Set(whole.filter((a) => (100 * a.correct) / a.total >= P.passFor(data.goals, a.subject)).map((a) => a.lessonId)).size;
    const lessons = new Set(whole.map((a) => a.lessonId)).size;
    const fromIso = iso(from); const lastIso = iso(to - DAY / 2);
    const badges = ((data.badges && data.badges.items) || []).filter((b) => b && b.tier >= 0 && b.at >= fromIso && b.at <= lastIso);
    const r = P.cleanReward(data.reward);
    let reward = null;
    if (r.on && r.from && r.from <= lastIso) {
      const count = P.weekCount(data, from);
      reward = { days: r.days, pct: r.pct, count, ok: count >= r.days, text: r.text || '' };
    }
    return { week: fromIso, last: win.offset < 0, days, correct, total, lessons, passed, badges, reward };
  }
  function weekSeen(storage, week) { try { return !!storage && storage.getItem(WEEK_SEEN_KEY) === week; } catch (e) { return false; } }
  function markWeekSeen(storage, week) { try { if (storage) storage.setItem(WEEK_SEEN_KEY, week); } catch (e) { /* bỏ qua */ } }
  /* Các dòng chữ của thẻ tuần (app.js vẽ). describeBadge = VungBadges.describe. */
  function weekLines(sum, describeBadge) {
    const out = [];
    if (!sum.total) {
      out.push(sum.last ? 'Tuần qua em chưa làm bài nào. Tuần mới mình bắt đầu lại nhé!' : 'Tuần này em chưa làm bài nào. Tuần mới mình bắt đầu lại nhé!');
      return out;
    }
    const pct = Math.round((100 * sum.correct) / sum.total);
    out.push(`Học ${sum.days}/7 ngày, làm ${sum.lessons} bài, đúng ${sum.correct}/${sum.total} câu (${pct}%).`);
    if (sum.passed) out.push(`Có ${sum.passed} bài đạt ✓.`);
    if (sum.badges.length && describeBadge) out.push('Huy hiệu mới: ' + sum.badges.map((b) => { const d = describeBadge(b); return `${d.name} – ${d.tierName}`; }).join(', ') + '.');
    if (sum.reward) {
      const rw = sum.reward;
      out.push(rw.ok
        ? `Phần thưởng tuần: em đã đạt ${rw.count}/${rw.days} ngày` + (rw.text ? `, nhận "${rw.text}" nhé!` : ', chúc mừng em!')
        : `Phần thưởng tuần: ${rw.count}/${rw.days} ngày đạt từ ${rw.pct}% câu đúng` + (sum.last ? '.' : ', còn hôm nay để cố thêm.'));
    }
    return out;
  }

  return { NAME_KEY, WEEK_SEEN_KEY, cleanName, loadName, saveName, continueTarget, hello, todayLine, weekWindow, weekSummary, weekSeen, markWeekSeen, weekLines };
});
