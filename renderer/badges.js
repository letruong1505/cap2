/* Huy hiệu "Học đều" cho con (chạy trên máy con; phụ huynh xem kết quả đã tính sẵn).
   Quy tắc:
   - Chỉ tính LẦN LÀM ĐẦU của mỗi bài; làm lại không tính.
   - Một ngày "đạt" khi các bài làm lần đầu trong ngày có ít nhất MIN_Q câu và đúng từ 75% trở lên.
   - Ngày cần học: mặc định thứ hai đến thứ sáu; nếu con đã nhập thời khóa biểu thì theo các ngày có môn trong thời khóa biểu (thứ hai đến thứ bảy).
   - Chuỗi = số ngày cần học liên tiếp đều đạt (ngày không cần học thì bỏ qua, không làm đứt chuỗi); hôm nay chưa đạt thì chuỗi chưa đứt.
   - Cấp theo độ dài chuỗi: Đồng = 1 ngày, Bạc = 1 tuần (đủ số ngày cần học trong tuần), Vàng = 4 tuần (tháng), Kim cương = 12 tuần (quý).
   - Huy hiệu đã nhận không bao giờ mất.
   Các huy hiệu đếm số lần (dữ liệu trong data.feats, ghi ở progress-ui.js và games.js):
   - Xong chương: đạt mọi bài luyện tập của một chương.
   - Điểm 10: số bài đã có một lần làm đúng hết (mỗi bài tính một lần).
   - Sổ sạch: số ngày ôn hết câu đến hạn trong Sổ câu sai và đúng cả.
   - Cao thủ chương: số chương đã đạt đủ các mức Bài nâng cao.
   - Đua 60 giây: số câu đúng nhiều nhất trong một ván Đua 60 giây.
   Chỉ huy hiệu "Học đều" được gửi lên máy chủ (app phụ huynh bản cũ chỉ hiểu loại này). */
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

  /* Huy hiệu đếm số lần: mốc Đồng, Bạc, Vàng, Kim cương. */
  const COUNT_FAMILIES = [
    { id: 'xong-chuong', name: 'Xong chương', th: [1, 3, 6, 12], unit: 'chương', of: (f) => Object.keys(f.chapters || {}).length,
      rule: 'Đạt tất cả bài luyện tập trong một chương.', msg: 'Chúc mừng! Con đã đạt trọn một chương.' },
    { id: 'diem-10', name: 'Điểm 10', th: [10, 25, 50, 100], unit: 'bài', of: (f) => Object.keys(f.perfect || {}).length,
      rule: 'Mỗi bài làm đúng hết các câu được tính một lần.', msg: 'Chúc mừng! Con đã làm đúng hết nhiều bài.' },
    { id: 'so-sach', name: 'Sổ sạch', th: [1, 5, 15, 40], unit: 'ngày', of: (f) => Object.keys(f.clears || {}).length,
      rule: 'Ôn hết các câu đến hạn trong Sổ câu sai và đúng cả, mỗi ngày tính một lần.', msg: 'Chúc mừng! Con đã dọn sạch Sổ câu sai.' },
    { id: 'cao-thu', name: 'Cao thủ chương', th: [1, 3, 6, 12], unit: 'chương', of: (f) => Object.keys(f.masters || {}).length,
      rule: 'Đạt đủ các mức Bài nâng cao của một chương.', msg: 'Chúc mừng! Con đã chinh phục Bài nâng cao của một chương.' },
    { id: 'dua-60', name: 'Đua 60 giây', th: [8, 12, 16, 20], unit: 'câu', of: (f) => Math.max(0, f.race | 0),
      rule: 'Số câu đúng nhiều nhất trong một ván Đua 60 giây.', msg: 'Chúc mừng! Con trả lời rất nhanh trong Đua 60 giây.' },
  ];
  const familyOf = (id) => COUNT_FAMILIES.find((x) => x.id === id) || null;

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
  const tierOf = (best, w, fixed) => { const th = fixed || thresholds(w); let t = -1; th.forEach((x, i) => { if (best >= x) t = i; }); return t; };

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
    const earned = gained.map((t) => ({ id: FAMILY, tier: t }));
    const items = [item];
    const feats = data.feats || {};
    COUNT_FAMILIES.forEach((fam) => {
      const old = data.badges && data.badges.items && data.badges.items.find((x) => x.id === fam.id);
      const n = Math.max(fam.of(feats), (old && old.best) || 0);
      const t = Math.max(tierOf(n, 0, fam.th), old ? old.tier : -1);
      const fromT = old ? old.tier : -1;
      for (let i = fromT + 1; i <= t; i++) earned.push({ id: fam.id, tier: i });
      items.push({ id: fam.id, tier: t, best: n, current: n, w: 1, at: t > fromT ? isoOf(now) : (old && old.at) || '' });
    });
    data.badgeDays = kept;
    data.badges = { v: 1, items };
    return { state: data.badges, gained, earned };
  }

  /* Dữ liệu để hiển thị một huy hiệu: tên cấp, mốc kế tiếp, tiến độ. */
  function describe(item) {
    const fam = familyOf(item && item.id);
    if (fam) {
      const tier = typeof item.tier === 'number' ? item.tier : -1;
      const next = tier + 1 < TIERS.length ? { name: TIERS[tier + 1].name, unit: fam.unit, days: fam.th[tier + 1] } : null;
      return { id: fam.id, kind: 'count', name: fam.name, unit: fam.unit, rule: fam.rule, msg: fam.msg, tier, tierName: tier >= 0 ? TIERS[tier].name : 'Chưa có', best: item.best | 0, current: item.best | 0, w: 1, next, th: fam.th.slice(), at: item.at || '' };
    }
    const w = Math.max(1, Math.min(6, item.w | 0 || 5));
    const th = thresholds(w); const tier = typeof item.tier === 'number' ? item.tier : -1;
    const next = tier + 1 < TIERS.length ? { name: TIERS[tier + 1].name, unit: TIERS[tier + 1].unit, days: th[tier + 1] } : null;
    return { id: item.id || FAMILY, kind: 'streak', msg: 'Chúc mừng! Con đã học đều đặn mỗi ngày.', name: 'Học đều', tier, tierName: tier >= 0 ? TIERS[tier].name : 'Chưa có', best: item.best | 0, current: item.current | 0, w, next, th, at: item.at || '' };
  }

  /* Rút gọn để gửi lên máy chủ: chỉ số nguyên nhỏ và ngày. */
  function slim(state) {
    const items = ((state && state.items) || []).filter((x) => x && x.id === FAMILY).slice(0, 1).map((x) => ({ id: String(x.id), tier: Math.max(-1, Math.min(3, x.tier | 0)), best: Math.max(0, Math.min(10000, x.best | 0)), current: Math.max(0, Math.min(10000, x.current | 0)), w: Math.max(1, Math.min(6, x.w | 0)), at: /^\d{4}-\d{2}-\d{2}$/.test(String(x.at)) ? x.at : '' }));
    return { v: 1, items };
  }

  return { FAMILY, COUNT_FAMILIES, TIERS, MIN_Q, PASS_PCT, DEFAULT_DAYS, firstFlags, achievedFrom, requiredDays, streaks, thresholds, update, describe, slim };
});
