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

  /* Bài dài chia thành các lượt ngắn để con không phải làm một mạch quá nhiều câu.
     Bài có từ ROUND_MIN câu trở lên chia thành ceil(n / size) lượt, số câu mỗi lượt chênh nhau tối đa 1.
     Câu được xếp theo mức (levels) rồi chia lần lượt vào các lượt, nên lượt nào cũng có đủ từ dễ đến khó.
     Cách chia chỉ phụ thuộc danh sách câu nên mở lại bài vẫn ra đúng các lượt cũ.
     Trả về mảng các mảng chỉ số câu (theo thứ tự trong items); bài ngắn trả về một lượt gồm mọi câu. */
  const ROUND_SIZE = 10;
  const ROUND_MIN = 16;
  function splitRounds(items, levels, size) {
    size = size || ROUND_SIZE;
    const list = Array.isArray(items) ? items : [];
    const n = list.length;
    if (n < ROUND_MIN) return [list.map((_, i) => i)];
    const order = Array.isArray(levels) ? levels : [];
    const rank = (lv) => { const k = order.indexOf(lv); return k < 0 ? order.length : k; };
    const idx = list.map((_, i) => i).sort((a, b) => (rank(list[a].level) - rank(list[b].level)) || (a - b));
    const count = Math.ceil(n / size);
    const rounds = Array.from({ length: count }, () => []);
    idx.forEach((i, k) => rounds[k % count].push(i));
    rounds.forEach((r) => r.sort((a, b) => a - b));
    return rounds;
  }

  /* Lượt nên làm khi mở bài: lượt đầu tiên chưa làm; làm hết rồi thì lượt đầu tiên chưa đạt; đạt hết thì lượt 1. */
  function pickRound(status) {
    const s = Array.isArray(status) ? status : [];
    const notDone = s.findIndex((x) => !x);
    if (notDone >= 0) return notDone;
    const notPassed = s.findIndex((x) => x && !x.passed);
    return notPassed >= 0 ? notPassed : 0;
  }

  /* Nút "Gợi ý" dưới câu hỏi: tìm thẻ lý thuyết, mục phương pháp hoặc ví dụ mẫu gần với câu nhất theo các từ chung.
     Trả về { kind: 'theory', index } (vị trí trong lesson.theory) hoặc { kind: 'example', index }; không đủ giống thì null. */
  const STOP = new Set(('của là và các có một những được cho trong với khi thì này đó không bao nhiêu nào sau đây em bạn ta ra vào '
    + 'theo từ đến trên dưới nếu bằng hãy tính chọn đúng sai câu bài đáp án sau đây gì như thế cũng đã sẽ rằng để về hay hoặc '
    + 'the a an of to in is are and or what which').split(/\s+/));
  function words(text) {
    const out = [];
    String(text || '').toLowerCase().replace(/<[^>]*>/g, ' ').split(/[^\p{L}\p{N}]+/u).forEach((w) => {
      if (w && w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w)) out.push(w);
    });
    return out;
  }
  function flatText(v, depth) {
    if (depth > 4 || v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) return v.map((x) => flatText(x, depth + 1)).join(' ');
    if (typeof v === 'object') return Object.keys(v).filter((k) => !/svg|figure|type|^n$|collapse|^try$/i.test(k)).map((k) => flatText(v[k], depth + 1)).join(' ');
    return '';
  }
  function bag(text) {
    const w = words(text); const set = new Set(w);
    for (let i = 0; i + 1 < w.length; i++) set.add(w[i] + ' ' + w[i + 1]);
    return set;
  }
  const HINT_MIN = 2.5;
  function hintTarget(item, lesson) {
    if (!item || !lesson) return null;
    const docs = [];
    (Array.isArray(lesson.theory) ? lesson.theory : []).forEach((b, index) => {
      if (b && (b.type === 'card' || b.type === 'method')) docs.push({ kind: 'theory', index, bag: bag(flatText(b, 0) + ' ' + flatText(b.title, 0)) });
    });
    (Array.isArray(lesson.examples) ? lesson.examples : []).forEach((ex, index) => {
      if (ex) docs.push({ kind: 'example', index, bag: bag([ex.problem, (ex.steps || []).join(' ')].join(' ')) });
    });
    if (!docs.length) return null;
    // Từ xuất hiện ở mọi thẻ (như tên bài) ít giá trị phân biệt: trọng số theo độ hiếm của từ trong bài.
    const df = {};
    docs.forEach((d) => d.bag.forEach((k) => { df[k] = (df[k] || 0) + 1; }));
    const idf = (k) => Math.log((docs.length + 1) / (df[k] + 0.5));
    const q = bag([item.stem, item.explain].join(' ').replace(/^\[[^\]]*\]\s*/, ''));
    let best = null;
    docs.forEach((d) => {
      let score = 0;
      q.forEach((k) => { if (d.bag.has(k)) score += idf(k) * (k.includes(' ') ? 1.5 : 1); });
      score /= Math.pow(Math.max(20, d.bag.size), 0.25) / Math.pow(20, 0.25);
      // Câu hỏi lý thuyết nên dẫn về thẻ lý thuyết; ví dụ chỉ thắng khi giống hẳn hơn.
      if (d.kind === 'example' && item.concept) score *= 0.6;
      if (!best || score > best.score) best = { kind: d.kind, index: d.index, score };
    });
    if (!best || best.score < HINT_MIN) return null;
    return { kind: best.kind, index: best.index };
  }

  return { stars, message, nextLesson, checkStep, hintTarget, splitRounds, pickRound, ROUND_SIZE, ROUND_MIN };
});
