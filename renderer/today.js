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

  return { NAME_KEY, cleanName, loadName, saveName, continueTarget, hello, todayLine };
});
