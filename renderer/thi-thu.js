// Cơ chế thi thử dùng chung (Ôn thi vào lớp 10, Ôn thi THPT, đề thi trong bài học): logic thuần, kiểm thử trong Node.
// - Đồng hồ theo hạn nộp bài: tính giờ còn lại từ thời điểm bắt đầu, nên app bị ẩn hay máy ngủ vẫn trừ giờ như thi thật.
// - Lưu bài đang làm: tắt app giữa chừng thì mở lại làm tiếp với giờ còn lại; quá hạn thì bài tự nộp với các câu đã làm.
// - Đề trộn: tạo đề mới từ các đề cùng môn, câu thứ k lấy ngẫu nhiên từ câu thứ k của một đề (giữ đúng ma trận vì các đề
//   cùng môn soạn theo cùng thứ tự chủ đề). Nhóm câu dùng chung một bài đọc được lấy nguyên nhóm.
// - Thống kê lịch sử điểm: lần gần nhất, cao nhất, trung bình 3 lần gần nhất, xu hướng.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ThiThu = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const RUN_KEY = 'nl-thi-thu-dang-lam';
  const r2 = (v) => Math.round(v * 100) / 100;

  // Số giây còn lại đến hạn nộp (không âm).
  const leftSec = (deadline, now) => Math.max(0, Math.ceil((deadline - (now === undefined ? Date.now() : now)) / 1000));
  const clockText = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  // ---- Bài đang làm (lưu trên máy) ----
  const store = () => { try { return (typeof window !== 'undefined' && window.localStorage) || null; } catch (_) { return null; } };
  function readRuns(st) {
    try { const v = JSON.parse((st || store()).getItem(RUN_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; }
  }
  function saveRun(key, data, st) {
    const s = st || store(); if (!s) return;
    try { const all = readRuns(s); all[key] = Object.assign({}, data, { saved: Date.now() }); s.setItem(RUN_KEY, JSON.stringify(all)); } catch (_) { /* hết chỗ lưu thì bỏ qua */ }
  }
  // Bài dở chỉ giữ tối đa 3 ngày sau hạn nộp (quá lâu thì coi như bỏ).
  function loadRun(key, st, now) {
    const r = readRuns(st)[key];
    if (!r || typeof r.deadline !== 'number') return null;
    if ((now === undefined ? Date.now() : now) - r.deadline > 3 * 86400000) { clearRun(key, st); return null; }
    return r;
  }
  function clearRun(key, st) {
    const s = st || store(); if (!s) return;
    try { const all = readRuns(s); delete all[key]; s.setItem(RUN_KEY, JSON.stringify(all)); } catch (_) { /* bỏ qua */ }
  }

  // ---- Đề trộn ----
  // Chia danh sách câu thành ô: bài đọc chung (lead) ghi ở câu đầu nhóm, các câu tiếp theo không có lead thuộc cùng nhóm,
  // nên cả nhóm là một ô. Câu không thuộc nhóm nào thì mỗi câu một ô.
  function slots(items) {
    const out = [];
    items.forEach((it) => {
      const last = out[out.length - 1];
      if (!it.lead && last && last.lead && last.part === it.part) last.items.push(it);
      else out.push({ lead: it.lead || null, part: it.part, items: [it] });
    });
    return out;
  }
  const shape = (s) => `${s.part}:${s.items.length}:${s.items.map((it) => it.type + (it.track || '')).join(',')}`;
  const pick = (arr, rng) => arr[Math.floor((rng || Math.random)() * arr.length) % arr.length];

  // lists: mảng các đề, mỗi đề là mảng câu (đã có part). Ô thứ k lấy từ một đề có ô thứ k cùng dạng với đề đầu.
  // Câu được đánh lại mã p<phần>q<số> theo thứ tự mới; src ghi đề gốc để xem lại.
  function mixItems(lists, rng, srcNames) {
    if (!lists.length) return [];
    const all = lists.map(slots);
    const base = all[0];
    const out = [];
    base.forEach((s0, k) => {
      const cands = all.map((ss, i) => [ss[k], i]).filter(([s]) => s && shape(s) === shape(s0));
      const [s, i] = pick(cands, rng);
      s.items.forEach((it) => out.push(Object.assign({}, it, srcNames ? { src: srcNames[i] } : {})));
    });
    const count = { 1: 0, 2: 0, 3: 0 };
    return out.map((it) => { count[it.part] += 1; return Object.assign(it, { id: `p${it.part}q${String(count[it.part]).padStart(2, '0')}` }); });
  }

  // Đề có nhiều phần (sections/questions): phần thứ k lấy nguyên từ một đề cùng dạng. sig(phần) trả chuỗi dạng để so khớp.
  function mixBlocks(lists, sig, rng) {
    if (!lists.length) return [];
    return lists[0].map((b0, k) => pick(lists.map((l) => l[k]).filter((b) => b && sig(b) === sig(b0)), rng));
  }

  // ---- Lịch sử điểm ----
  // rows: [{ t, score, max }] theo thời gian. Điểm quy về thang 10 nếu có max.
  function stats(rows) {
    const a = (Array.isArray(rows) ? rows : []).filter((x) => x && Number.isFinite(x.score));
    if (!a.length) return null;
    const ten = (x) => (x.max && x.max !== 10 ? r2((x.score / x.max) * 10) : x.score);
    const s = a.map(ten);
    const last3 = s.slice(-3);
    const avg3 = r2(last3.reduce((p, x) => p + x, 0) / last3.length);
    const trend = s.length >= 2 ? r2(s[s.length - 1] - s[s.length - 2]) : 0;
    return { n: s.length, last: s[s.length - 1], best: Math.max(...s), avg3, trend, series: s.slice(-8) };
  }

  return { RUN_KEY, leftSec, clockText, readRuns, saveRun, loadRun, clearRun, slots, mixItems, mixBlocks, stats };
});
