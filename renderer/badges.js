/* Huy hiệu "Học đều" cho con (chạy trên máy con; phụ huynh xem kết quả đã tính sẵn).
   Quy tắc:
   - Chỉ tính LẦN LÀM ĐẦU của mỗi bài; làm lại không tính.
   - Một ngày "đạt" khi các bài làm lần đầu trong ngày có ít nhất MIN_Q câu và đúng từ 75% trở lên.
   - Ngày cần học: mặc định thứ hai đến thứ sáu; nếu con đã nhập thời khóa biểu thì theo các ngày có môn trong thời khóa biểu (thứ hai đến thứ bảy).
   - Chuỗi = số ngày cần học liên tiếp đều đạt (ngày không cần học thì bỏ qua, không làm đứt chuỗi); hôm nay chưa đạt thì chuỗi chưa đứt.
   - Cấp theo độ dài chuỗi: Đồng = 1 ngày, Bạc = 1 tuần (đủ số ngày cần học trong tuần), Vàng = 4 tuần (tháng), Kim cương = 12 tuần (quý).
   - Huy hiệu đã nhận không bao giờ mất. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungBadges = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DAY = 86400000;
  const MIN_Q = 10;            // ít hơn số câu này trong ngày thì chưa tính là một buổi học
  const PASS_PCT = 75;         // % đúng tối thiểu của các bài làm lần đầu trong ngày
  const DEFAULT_DAYS = [1, 2, 3, 4, 5];
  const MAX_DAYS_KEPT = 400;
  const FAMILY = 'hoc-deu';
  const TIERS = [
    { id: 'bronze', name: 'Đồng', unit: 'ngày' },
    { id: 'silver', name: 'Bạc', unit: 'tuần' },
    { id: 'gold', name: 'Vàng', unit: 'tháng' },
    { id: 'diamond', name: 'Kim cương', unit: 'quý' },
  ];

  const pad = (n) => String(n).padStart(2, '0');
  const isoOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const fromIso = (v) => { const [y, m, d] = String(v).split('-').map(Number); return new Date(y, m - 1, d).getTime(); };

  /* Lần làm đầu của từng bài. Lần làm đã có cờ `first` thì tin cờ; lần làm cũ chưa có cờ thì tính theo thứ tự thời gian. */
  function firstFlags(attempts) {
    const seen = new Set(); const out = [];
    (attempts || []).forEach((a) => {
      const id = a && a.lessonId;
      const first = a && a.first !== undefined ? a.first === true : !seen.has(id);
      if (id !== undefined && id !== null) seen.add(id);
      out.push(first);
    });
    return out;
  }

  /* Các ngày đạt (từ các lần làm đầu): { 'yyyy-mm-dd': 1 }. */
  function achievedFrom(attempts, minQ, passPct) {
    minQ = minQ || MIN_Q; passPct = passPct || PASS_PCT;
    const flags = firstFlags(attempts); const by = {};
    (attempts || []).forEach((a, i) => {
      if (!flags[i] || !a || !(a.t > 0)) return;
      const d = isoOf(a.t); const x = by[d] || (by[d] = { c: 0, t: 0 });
      x.c += Math.max(0, Math.round(a.correct) || 0); x.t += Math.max(0, Math.round(a.total) || 0);
    });
    const out = {};
    Object.keys(by).forEach((d) => { const x = by[d]; if (x.t >= minQ && x.c <= x.t && (100 * x.c) / x.t >= passPct) out[d] = 1; });
    return out;
  }

  /* Các thứ trong tuần (1 = thứ hai … 6 = thứ bảy) con cần học: theo thời khóa biểu nếu có, không thì thứ hai đến thứ sáu. */
  function requiredDays(tt) {
    const set = new Set();
    Object.keys((tt && tt.grades) || {}).forEach((g) => {
      const x = tt.grades[g] || {};
      for (let n = 1; n <= 6; n++) if (((x.days && x.days[n]) || []).length || ((x.pm && x.pm[n]) || []).length) set.add(n);
    });
    return set.size ? [...set].sort((a, b) => a - b) : DEFAULT_DAYS.slice();
  }

  /* Chuỗi dài nhất và chuỗi hiện tại trên các ngày đã đạt. */
  function streaks(days, req, now) {
    const keys = Object.keys(days || {}).sort();
    if (!keys.length) return { best: 0, current: 0 };
    const today = isoOf(now);
    const need = new Set(req);
    let run = 0; let best = 0;
    for (let t = fromIso(keys[0]); isoOf(t) <= today && t < fromIso(keys[0]) + 800 * DAY; t += DAY) {
      const d = new Date(t); const dow = d.getDay(); const iso = isoOf(t);
      if (!need.has(dow)) continue;
      if (days[iso]) { run++; if (run > best) best = run; } else if (iso !== today) run = 0;
    }
    return { best, current: run };
  }

  const thresholds = (w) => [1, w, 4 * w, 12 * w];
  const tierOf = (best, w) => { const th = thresholds(w); let t = -1; th.forEach((x, i) => { if (best >= x) t = i; }); return t; };

  /* Cập nhật huy hiệu vào dữ liệu học (data.badgeDays, data.badges). Trả về { state, gained: [chỉ số cấp mới nhận] }. */
  function update(data, opts) {
    opts = opts || {}; const now = opts.now == null ? Date.now() : opts.now;
    const days = Object.assign({}, data.badgeDays || {}, achievedFrom(data.attempts));
    const keep = Object.keys(days).sort().slice(-MAX_DAYS_KEPT);
    const kept = {}; keep.forEach((d) => { kept[d] = 1; });
    const req = requiredDays(opts.timetable); const w = req.length;
    const s = streaks(kept, req, now);
    const prev = data.badges && data.badges.items && data.badges.items.find((x) => x.id === FAMILY);
    const best = Math.max(s.best, (prev && prev.best) || 0);
    const tier = Math.max(tierOf(best, w), prev ? prev.tier : -1);
    const gained = []; for (let i = (prev ? prev.tier : -1) + 1; i <= tier; i++) gained.push(i);
    const at = gained.length ? isoOf(now) : (prev && prev.at) || '';
    const item = { id: FAMILY, tier, best, current: s.current, w, at };
    data.badgeDays = kept;
    data.badges = { v: 1, items: [item] };
    return { state: data.badges, gained };
  }

  /* Dữ liệu để hiển thị một huy hiệu: tên cấp, mốc kế tiếp, tiến độ. */
  function describe(item) {
    const w = Math.max(1, Math.min(6, item.w | 0 || 5));
    const th = thresholds(w); const tier = typeof item.tier === 'number' ? item.tier : -1;
    const next = tier + 1 < TIERS.length ? { name: TIERS[tier + 1].name, unit: TIERS[tier + 1].unit, days: th[tier + 1] } : null;
    return { id: item.id || FAMILY, name: 'Học đều', tier, tierName: tier >= 0 ? TIERS[tier].name : 'Chưa có', best: item.best | 0, current: item.current | 0, w, next, th, at: item.at || '' };
  }

  /* Rút gọn để gửi lên máy chủ: chỉ số nguyên nhỏ và ngày. */
  function slim(state) {
    const items = ((state && state.items) || []).slice(0, 4).map((x) => ({ id: String(x.id), tier: Math.max(-1, Math.min(3, x.tier | 0)), best: Math.max(0, Math.min(10000, x.best | 0)), current: Math.max(0, Math.min(10000, x.current | 0)), w: Math.max(1, Math.min(6, x.w | 0)), at: /^\d{4}-\d{2}-\d{2}$/.test(String(x.at)) ? x.at : '' }));
    return { v: 1, items };
  }

  return { FAMILY, TIERS, MIN_Q, PASS_PCT, DEFAULT_DAYS, firstFlags, achievedFrom, requiredDays, streaks, thresholds, update, describe, slim };
});
