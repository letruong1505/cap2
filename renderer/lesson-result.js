/* Kết quả cuối bài luyện tập: số sao, lời nhắn và bài tiếp theo trong mục lục.
   Logic thuần, không phụ thuộc DOM; giao diện dựng trong app.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungLessonResult = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  /* Số sao (0–3) theo tỉ lệ đúng và ngưỡng đạt của môn (mặc định 80%).
     3 sao: từ 90% (hoặc từ ngưỡng đạt nếu ngưỡng cao hơn 90%); 2 sao: đạt ngưỡng; 1 sao: từ 50%; dưới 50%: 0 sao. */
  function stars(correct, total, pass) {
    if (!total) return 0;
    const need = Number(pass) > 0 ? Number(pass) : 80;
    const pct = (100 * correct) / total;
    if (pct >= Math.max(90, need)) return 3;
    if (pct >= need) return 2;
    if (pct >= 50) return 1;
    return 0;
  }

  /* Lời nhắn theo kết quả: tiêu đề ngắn và một câu nói nên làm gì tiếp. */
  function message(correct, total, pass) {
    const need = Number(pass) > 0 ? Number(pass) : 80;
    const s = stars(correct, total, need);
    const wrong = total - correct;
    if (total && correct === total) return { title: 'Xuất sắc! Đúng hết cả bài.', text: 'Bạn đã nắm chắc bài này. Sang bài tiếp theo thôi!' };
    if (s === 3) return { title: 'Rất giỏi!', text: `Chỉ còn ${wrong} câu sai. Làm lại câu sai để đạt điểm tuyệt đối nhé.` };
    if (s === 2) return { title: 'Đạt rồi!', text: `Sửa nốt ${wrong} câu sai để lên 3 sao nhé.` };
    if (s === 1) return { title: 'Gần đạt rồi!', text: `Cần đúng từ ${need}% để đạt. Đọc lời giải từng câu bên trên rồi làm lại câu sai nhé.` };
    return { title: 'Bài này còn khó với bạn.', text: 'Đọc lại lý thuyết và ví dụ mẫu, rồi làm lại câu sai nhé. Làm lại nhiều lần là sẽ nhớ.' };
  }

  /* Bài tiếp theo trong mục lục của môn (chỉ các bài đã có nội dung), sau bài relPath = subject + '/' + file.
     Trả về { file, title, mode, locked, relPath } hoặc null nếu là bài cuối hoặc không tìm thấy. */
  function nextLesson(manifest, subject, relPath) {
    if (!manifest || !Array.isArray(manifest.books)) return null;
    const list = [];
    for (const book of manifest.books) for (const c of book.chapters || []) for (const l of c.lessons || []) {
      if (l && l.file) list.push(l);
    }
    const i = list.findIndex((l) => subject + '/' + l.file === relPath);
    if (i < 0 || i + 1 >= list.length) return null;
    const n = list[i + 1];
    return { file: n.file, title: n.title, mode: n.mode || 'practice', locked: !!n.locked, relPath: subject + '/' + n.file };
  }

  /* Nút "Kiểm tra" dưới một câu: tries là số lần đã kiểm tra câu này trước đó.
     Đúng: 'right'. Sai lần đầu: 'retry' (cho thử lại một lần). Sai lần thử lại: 'reveal' (hiện đáp án và lời giải).
     Điểm của câu luôn tính theo lần chọn đầu tiên. */
  function checkStep(tries, correct) {
    if (correct) return 'right';
    return (Number(tries) || 0) >= 1 ? 'reveal' : 'retry';
  }

  return { stars, message, nextLesson, checkStep };
});
