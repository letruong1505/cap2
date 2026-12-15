/* Cuối mỗi chương: Ôn tập chương (câu trộn từ các bài của chương), Bài nâng cao (3 mức, chia theo dạng bài)
   và thẻ liên kết sang khóa Gia sư AI (từ lớp 7). Phần logic thuần (không cần DOM) dùng được trong kiểm thử;
   giao diện dựng trong app.js, riêng thẻ Gia sư AI dựng ở đây. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungChapterExtras = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const NC_BOOK = 'Bài tập nâng cao';
  const REVIEW_SIZE = 30;
  const REVIEW_ROUND = 10; // Ôn tập chương chia lượt khoảng 10 câu
  const AI_MIN_GRADE = 7; // lớp 7 trở lên (khoảng 13 tuổi) mới hiện liên kết sang Gia sư AI
  const LEVELS = ['Biết', 'Hiểu', 'Vận dụng'];

  /* Tên 3 mức của Bài nâng cao. Lớp 10–12: mức 3 là ôn thi THPT và đánh giá năng lực. */
  function tierNames(grade) {
    return ['Vận dụng cao', 'Thử thách', Number(grade) >= 10 ? 'Ôn thi THPT và đánh giá năng lực' : 'Học sinh giỏi'];
  }

  /* "Chương II. Hằng đẳng thức…" → { short: 'Chương II', name: 'Hằng đẳng thức…' }. */
  function splitChapter(title) {
    const m = /^((?:Chương|Chủ đề|Phần)\s+[^.:]+)[.:]\s*(.*)$/.exec(String(title || ''));
    return m ? { short: m[1], name: m[2] || m[1] } : { short: String(title || ''), name: String(title || '') };
  }
  function lessonNo(title) {
    const m = /^(Bài|Unit)\s+(\d+)/.exec(String(title || ''));
    return m ? `${m[1]} ${m[2]}` : '';
  }

  /* Đường dẫn ảo: "<môn>/@on-chuong/<mã chương>" là Ôn tập chương; "<file nâng cao>#m<k>" là mức k của Bài nâng cao. */
  function reviewPath(subject, chapterId) { return `${subject}/@on-chuong/${chapterId}`; }
  function tierPath(ncRelPath, tier) { return `${ncRelPath}#m${tier}`; }
  function parsePath(relPath) {
    const s = String(relPath || '');
    let m = /^([a-z\-]+\d+)\/@on-chuong\/([^/#]+)$/.exec(s);
    if (m) return { kind: 'review', subject: m[1], chapterId: m[2] };
    m = /^(.+\.json)#m([1-3])$/.exec(s);
    if (m) return { kind: 'tier', file: m[1], tier: Number(m[2]) };
    return null;
  }
  /* Bài thật để đọc phần kiến thức (sổ câu sai): bỏ phần "#m…"; Ôn tập chương không có bài riêng. */
  function realPath(relPath) {
    const p = parsePath(relPath);
    if (!p) return String(relPath || '');
    return p.kind === 'tier' ? p.file : null;
  }

  /* Các chương thường của môn (bỏ phần "Bài tập nâng cao" gom cuối), kèm bài nâng cao cùng tên chương nếu có. */
  function chapters(manifest, subject) {
    const out = [];
    if (!manifest || !Array.isArray(manifest.books)) return out;
    const nc = {};
    manifest.books.filter((b) => b.title === NC_BOOK).forEach((b) => (b.chapters || []).forEach((c) => {
      const l = (c.lessons || []).find((x) => x && x.file);
      if (l) nc[c.title] = { file: l.file, relPath: subject + '/' + l.file, locked: !!l.locked, title: l.title, tiers: l.nc && Array.isArray(l.nc.tiers) ? l.nc.tiers.slice(0, 3) : null, groups: l.nc && l.nc.groups ? Number(l.nc.groups) : 0 };
    }));
    manifest.books.forEach((b, bi) => {
      if (b.title === NC_BOOK) return;
      (b.chapters || []).forEach((c, ci) => {
        const lessons = (c.lessons || []).filter((l) => l && l.file && (l.mode || 'practice') === 'practice')
          .map((l) => ({ relPath: subject + '/' + l.file, title: l.title, no: lessonNo(l.title), locked: !!l.locked }));
        const id = c.id || `b${bi}c${ci}`;
        out.push({
          id, title: c.title, book: b.title, lessons,
          reviewPath: reviewPath(subject, id),
          reviewLocked: lessons.some((l) => l.locked),
          nc: nc[c.title] || null,
        });
      });
    });
    return out;
  }
  function findChapter(manifest, subject, chapterId) {
    return chapters(manifest, subject).find((c) => c.id === chapterId) || null;
  }
  function chapterOfLesson(manifest, subject, relPath) {
    return chapters(manifest, subject).find((c) => c.lessons.some((l) => l.relPath === relPath)) || null;
  }

  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Đề Ôn tập chương: khoảng 30 câu trắc nghiệm hoặc điền số lấy từ các bài của chương, chia đều cho các bài
     và đủ các mức Biết, Hiểu, Vận dụng (không lấy câu Nâng cao). Mỗi câu ghi rõ bài gốc để chấm theo từng bài
     và để câu sai vào Sổ câu sai đúng bài của nó.
     sources: [{ relPath, title, lesson }] (lesson là nội dung bài đã nạp). */
  /* Mã một câu ôn tập theo bài gốc: "<bài>#<mã câu>" (dùng để nhớ đề đang làm và các câu đã gặp). */
  function reviewKey(relPath, id) { return `${relPath}#${id}`; }
  function cloneReviewItem(it, i, src) {
    return Object.assign({}, it, {
      id: `r${i}-${it.id}`, srcId: it.id, srcLessonId: src.relPath, srcLesson: src.title || src.lesson.lesson || '',
      srcNo: lessonNo(src.title || src.lesson.lesson),
    });
  }
  /* avoid: tập mã câu đã gặp ở các đề trước, được ưu tiên lấy sau cùng (chỉ dùng lại khi chương hết câu mới). */
  function pickReview(sources, size, rand, avoid) {
    size = size || REVIEW_SIZE; rand = rand || Math.random;
    const seen = avoid instanceof Set ? avoid : new Set(avoid || []);
    const pools = (sources || []).filter((s) => s && s.lesson && Array.isArray(s.lesson.items)).map((s) => {
      const byLevel = {};
      s.lesson.items.filter((it) => LEVELS.includes(it.level) && (it.type === 'mcq' || it.type === 'fill'))
        .forEach((it) => { (byLevel[it.level] = byLevel[it.level] || []).push(it); });
      const fresh = {}; const old = {};
      Object.keys(byLevel).forEach((k) => {
        fresh[k] = shuffle(byLevel[k].filter((it) => !seen.has(reviewKey(s.relPath, it.id))), rand);
        old[k] = shuffle(byLevel[k].filter((it) => seen.has(reviewKey(s.relPath, it.id))), rand);
      });
      return { src: s, phases: [fresh, old], turn: 0, taken: [] };
    }).filter((p) => p.phases.some((ph) => Object.keys(ph).some((k) => ph[k].length)));
    let left = size;
    // Lượt đầu chỉ lấy câu chưa gặp; còn thiếu mới lấy lại câu đã gặp.
    for (let phase = 0; phase < 2 && left > 0; phase++) {
      let progress = true;
      while (left > 0 && progress) {
        progress = false;
        for (const p of pools) {
          if (left <= 0) break;
          // Lần lượt Biết → Hiểu → Vận dụng trong mỗi bài; mức hết câu thì sang mức kế.
          for (let k = 0; k < LEVELS.length; k++) {
            const lv = LEVELS[(p.turn + k) % LEVELS.length];
            const q = p.phases[phase][lv];
            if (q && q.length) { p.taken.push(q.shift()); p.turn = (p.turn + k + 1) % LEVELS.length; left -= 1; progress = true; break; }
          }
        }
      }
    }
    // Xếp xen kẽ các bài (bài 1, bài 2, …, bài 1, …) để lượt nào cũng có câu của nhiều bài.
    const items = [];
    const idx = pools.map((p) => ({ p, k: 0 }));
    let more = true;
    while (more) {
      more = false;
      idx.forEach((x, i) => {
        if (x.k < x.p.taken.length) { items.push(cloneReviewItem(x.p.taken[x.k], i, x.p.src)); x.k += 1; more = true; }
      });
    }
    return items;
  }
  /* Dựng lại đúng đề đã chọn từ danh sách mã câu (để làm tiếp các lượt). Thiếu câu nào (nội dung đổi) thì trả về null. */
  function reviewFromKeys(sources, keys) {
    const list = (sources || []).filter((s) => s && s.lesson && Array.isArray(s.lesson.items));
    const items = [];
    for (const k of keys || []) {
      const cut = String(k).lastIndexOf('#');
      const rel = String(k).slice(0, cut); const id = String(k).slice(cut + 1);
      const i = list.findIndex((s) => s.relPath === rel);
      const it = i >= 0 ? list[i].lesson.items.find((x) => x.id === id) : null;
      if (!it) return null;
      items.push(cloneReviewItem(it, i, list[i]));
    }
    return items.length ? items : null;
  }
  function reviewKeys(items) { return (items || []).map((it) => reviewKey(it.srcLessonId, it.srcId)); }
  /* Số câu có thể lấy cho đề ôn tập của chương. */
  function reviewPoolSize(sources) {
    return (sources || []).filter((s) => s && s.lesson && Array.isArray(s.lesson.items))
      .reduce((n, s) => n + s.lesson.items.filter((it) => LEVELS.includes(it.level) && (it.type === 'mcq' || it.type === 'fill')).length, 0);
  }
  /* Chia đề thành các lượt liên tiếp khoảng 10 câu (dưới 16 câu thì một lượt). */
  function reviewRounds(n) {
    const all = Array.from({ length: n }, (_, i) => i);
    if (n < 16) return [all];
    const count = Math.round(n / REVIEW_ROUND) || 1;
    return Array.from({ length: count }, (_, r) => all.slice(Math.round((r * n) / count), Math.round(((r + 1) * n) / count)));
  }

  /* Bài Ôn tập chương dựng từ các câu đã chọn (không có lý thuyết, ví dụ riêng). */
  function buildReview(chapter, sources, opts) {
    opts = opts || {};
    const first = (sources || []).find((s) => s && s.lesson) || {};
    const L = first.lesson || {};
    const ch = splitChapter(chapter.title);
    return {
      id: `on-chuong-${chapter.id}`, kind: 'chapter-review', grade: L.grade, subject: L.subject, bookSeries: L.bookSeries,
      book: chapter.book, chapter: chapter.title, lesson: `Ôn tập chương: ${ch.name}`,
      theory: [], examples: [],
      items: (opts.keys && reviewFromKeys(sources, opts.keys)) || pickReview(sources, opts.size, opts.rand, opts.avoid),
      set: opts.set || 1,
      sources: (sources || []).filter((s) => s && s.lesson).map((s) => ({ relPath: s.relPath, title: s.title, no: lessonNo(s.title) })),
    };
  }

  /* Kết quả Ôn tập chương theo từng bài: [{ relPath, title, no, correct, total, pct }]. */
  function breakdown(lesson, isRight) {
    const by = new Map();
    (lesson.sources || []).forEach((s) => by.set(s.relPath, { relPath: s.relPath, title: s.title, no: s.no, correct: 0, total: 0 }));
    (lesson.items || []).forEach((it) => {
      const key = it.srcLessonId;
      if (!key) return;
      if (!by.has(key)) by.set(key, { relPath: key, title: it.srcLesson, no: it.srcNo, correct: 0, total: 0 });
      const x = by.get(key);
      x.total += 1;
      if (isRight(it)) x.correct += 1;
    });
    return Array.from(by.values()).filter((x) => x.total > 0).map((x) => Object.assign(x, { pct: Math.round((100 * x.correct) / x.total) }));
  }

  /* ---------- Bài nâng cao dạng mới: groups (dạng bài) có tier (mức 1–3) và cách làm ---------- */
  function hasTiers(lesson) { return !!(lesson && Array.isArray(lesson.groups) && lesson.groups.length); }
  function groupOf(lesson, item) {
    return hasTiers(lesson) ? lesson.groups.find((g) => g.id === item.group) || null : null;
  }
  function tierOf(lesson, item) {
    const g = groupOf(lesson, item);
    return Number(item.tier || (g && g.tier) || 1);
  }
  function tierCounts(lesson) {
    const n = [0, 0, 0];
    if (!hasTiers(lesson)) return n;
    lesson.items.forEach((it) => { const t = tierOf(lesson, it); if (t >= 1 && t <= 3) n[t - 1] += 1; });
    return n;
  }
  /* Bài chỉ gồm các câu của một mức (giữ thứ tự dạng bài như trong file). */
  function tierLesson(lesson, tier) {
    const items = lesson.items.filter((it) => tierOf(lesson, it) === tier);
    const used = new Set(items.map((it) => it.group));
    return Object.assign({}, lesson, { items, groups: lesson.groups.filter((g) => used.has(g.id)), tier, ncAll: lesson });
  }
  /* Thứ tự câu: theo dạng bài (thứ tự trong groups), giữ thứ tự đã xáo bên trong mỗi dạng. */
  function orderByGroup(lesson, questions) {
    if (!hasTiers(lesson)) return questions;
    const rank = {};
    lesson.groups.forEach((g, i) => { rank[g.id] = i; });
    return questions.map((q, pos) => ({ q, pos, r: rank[lesson.items[q].group] === undefined ? 999 : rank[lesson.items[q].group] }))
      .sort((a, b) => a.r - b.r || a.pos - b.pos).map((x) => x.q);
  }
  /* Số thứ tự "Dạng k" của một dạng trong cả bài nâng cao của chương. */
  function groupNo(fullGroups, id) { return (fullGroups || []).findIndex((g) => g.id === id) + 1; }

  /* ---------- Câu sắp xếp bước chứng minh ---------- */
  /* Hoán vị ngẫu nhiên khác thứ tự đúng (nếu đủ dòng). */
  function shuffleOrder(n, rand) {
    rand = rand || Math.random;
    const id = Array.from({ length: n }, (_, i) => i);
    if (n < 2) return id;
    for (let t = 0; t < 12; t++) {
      const p = shuffle(id, rand);
      if (p.some((v, i) => v !== i)) return p;
    }
    return id.slice(1).concat(id[0]);
  }
  function orderValue(perm) { return perm.join(','); }
  function orderCorrect(value, n) {
    if (value === null || value === undefined || value === '') return false;
    const p = String(value).split(',').map(Number);
    return p.length === n && p.every((v, i) => v === i);
  }
  /* Vị trí (từ 0) đầu tiên bị đặt sai chỗ, -1 nếu đúng hết. */
  function firstWrong(value) {
    const p = String(value || '').split(',').map(Number);
    return p.findIndex((v, i) => v !== i);
  }

  /* ---------- Hình vẽ từng bước ---------- */
  /* SVG chỉ giữ các phần có data-step từ 1 đến step (phần không có data-step luôn hiện).
     Dựng lại chuỗi SVG để hiện bằng ảnh, không chèn SVG trực tiếp vào trang. */
  function figureAtStep(svg, step, parser, serializer) {
    if (!parser || !serializer) return svg;
    const doc = parser.parseFromString(svg, 'image/svg+xml');
    if (doc.getElementsByTagName('parsererror').length) return svg;
    Array.from(doc.querySelectorAll('[data-step]')).forEach((n) => {
      if (Number(n.getAttribute('data-step')) > step) n.parentNode.removeChild(n);
    });
    return serializer.serializeToString(doc);
  }

  /* ---------- Gia sư AI ---------- */
  function aiAllowed(grade) { return Number(grade) >= AI_MIN_GRADE; }
  /* Câu lệnh mẫu để em dán vào trợ lý AI đang dùng theo hướng dẫn của khóa. */
  function aiPrompt(o) {
    const ch = splitChapter(o.chapter);
    const where = o.where === 'nang-cao' ? 'đang làm Bài nâng cao' : o.where === 'review' ? 'vừa ôn' : 'đang học';
    const weak = o.weak ? `, còn sai ở phần ${o.weak}` : '';
    const proof = o.proof ? ' Em mô tả hình vẽ, hãy hỏi em các câu như "hai tam giác nào có góc bằng nhau?" để em tự tìm hướng chứng minh.' : '';
    return `Em học lớp ${o.grade} môn ${o.subjectLabel}, ${where} ${ch.short} ${ch.name}${weak}. Hãy hỏi em từng câu một để tìm chỗ em hiểu sai. Đừng đưa đáp án ngay, chỉ gợi ý khi em bí.${proof}`;
  }

  /* Thẻ "Đào sâu … với Gia sư AI". o: { grade, owned, title, text, prompt, showPrompt, onOpen, onTry, onBuy, h }.
     Lớp 6 trở xuống trả về null. Đã mua: Mở Gia sư AI + Chép câu lệnh mẫu. Chưa mua: Xem thử miễn phí + Nhờ bố mẹ mua. */
  function aiCard(o) {
    if (!aiAllowed(o.grade)) return null;
    const h = o.h;
    const icon = h('span', { class: 'ai-card-ico', 'aria-hidden': 'true' });
    if (typeof window !== 'undefined' && window.NL_ICONS && window.NL_ICONS.badge) {
      const b = window.NL_ICONS.badge('skill', 'gia-su-ai');
      if (b) icon.append(b);
    }
    if (!icon.childElementCount) icon.textContent = 'AI';
    const body = h('div', { class: 'ai-card-body' },
      h('h3', { class: 'ai-card-title' }, o.title, ' ', h('span', { class: 'ai-card-tag' }, 'Khóa Kỹ năng')));
    const card = h('section', { class: 'ai-card', 'aria-label': o.title }, icon, body);
    if (o.owned) {
      body.append(h('p', { class: 'ai-card-text' }, o.text));
      const copy = h('button', { type: 'button', class: 'ghost ai-copy' }, 'Chép câu lệnh mẫu');
      if (o.showPrompt) body.append(h('p', { class: 'ai-prompt' }, h('b', {}, 'Câu lệnh mẫu soạn sẵn: '), `"${o.prompt}"`));
      const open = h('button', { type: 'button', class: 'ai-open' }, 'Mở Gia sư AI');
      open.addEventListener('click', () => o.onOpen && o.onOpen());
      copy.addEventListener('click', () => copyText(o.prompt, copy));
      body.append(h('div', { class: 'ai-card-actions' }, open, copy));
    } else {
      body.append(h('p', { class: 'ai-card-text' }, 'Học cách nhờ AI hỏi lại em từng bước để hiểu sâu chương này, an toàn và biết kiểm chứng, không phụ thuộc vào AI.'));
      const tryBtn = h('button', { type: 'button', class: 'ghost' }, 'Xem thử miễn phí');
      tryBtn.addEventListener('click', () => o.onTry && o.onTry());
      const buy = h('button', { type: 'button', class: 'ai-open' }, 'Nhờ bố mẹ mua');
      buy.addEventListener('click', () => o.onBuy && o.onBuy());
      body.append(h('div', { class: 'ai-card-actions' }, tryBtn, buy),
        h('p', { class: 'ai-card-note' }, 'Phần mở đầu, Bài 1 và Bài 2 xem miễn phí. Các bài còn lại mở khi mua khóa Gia sư AI.'));
    }
    return card;
  }
  function copyText(text, btn) {
    const done = () => { const t = btn.textContent; btn.textContent = 'Đã chép'; btn.classList.add('done'); setTimeout(() => { btn.textContent = t; btn.classList.remove('done'); }, 1500); };
    const fallback = () => {
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* bỏ qua */ }
      t.remove();
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  return {
    NC_BOOK, REVIEW_SIZE, REVIEW_ROUND, AI_MIN_GRADE,
    tierNames, splitChapter, lessonNo, reviewPath, tierPath, parsePath, realPath,
    chapters, findChapter, chapterOfLesson, pickReview, buildReview, breakdown,
    reviewKey, reviewKeys, reviewFromKeys, reviewPoolSize, reviewRounds,
    hasTiers, groupOf, tierOf, tierCounts, tierLesson, orderByGroup, groupNo,
    shuffleOrder, orderValue, orderCorrect, firstWrong, figureAtStep,
    aiAllowed, aiPrompt, aiCard,
  };
});
