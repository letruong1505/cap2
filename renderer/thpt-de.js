// Đề thi thử "Ôn thi THPT": logic thuần (kiểm thử trong Node) cho bộ đề riêng của khóa (renderer/thpt-de-bank.js, window.THPT_DE_BANK).
// Bộ đề không lấy câu hỏi từ các bài Lớp 12, nên người mua riêng khóa Ôn thi THPT vẫn thi thử được.
// - Đề trắc nghiệm (kind 'mc'): chuyển thành bài thi cho VungExam (renderer/exam.js).
// - Đề Ngữ văn (kind 'essay'): làm bài rồi tự chấm theo từng ý (criteria: [nội dung, điểm]).
// Bản build tách gói chỉ giữ title, sub của đề trả phí; ready() cho biết đề đã có nội dung hay cần nạp gói của khóa.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.THPT_DE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const r2 = (x) => Math.round(x * 100) / 100;
  const maxPoints = (e) => r2(e.questions.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.points, 0), 0));
  // ticks: { "<id phần>:<chỉ số ý>": true }
  function scoreSelf(e, ticks) {
    let s = 0;
    e.questions.forEach((q) => q.parts.forEach((p) => p.criteria.forEach(([, pts], i) => { if (ticks && ticks[`${p.id}:${i}`]) s += pts; })));
    return r2(s);
  }

  // Số thứ tự đề trong mã ("ly-2" → 2) để xếp đề số 1 trước.
  const noOf = (key) => Number(String(key).split('-').pop()) || 0;
  // Các đề của một môn: [[mã, đề], ...] theo số đề.
  function examsOf(bank, sub) {
    return Object.entries(bank || {}).filter(([, e]) => e && e.sub === sub).sort((a, b) => noOf(a[0]) - noOf(b[0]));
  }
  // Đề đã có nội dung (bản đầy đủ, đề xem thử, hoặc đã nạp gói của khóa).
  const ready = (e) => !!e && ((Array.isArray(e.questions) && e.questions.length > 0) || (Array.isArray(e.items) && e.items.length > 0));

  // Bài thi cho VungExam.
  function toLesson(key, e) {
    return {
      id: `thpt-${key}`, kind: 'exam', grade: 12, chapter: 'Ôn thi THPT', lesson: e.title, title: e.title,
      durationMin: e.minutes, structure: e.structure, items: e.items,
    };
  }

  return { maxPoints, scoreSelf, examsOf, ready, toLesson, noOf };
});
