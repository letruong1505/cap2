// Engine giao diện bài học: lý thuyết, ví dụ, luyện tập và chấm toàn bài.
// Mỗi lần mở bài là một lượt làm mới: thứ tự phương án được xáo trộn, không lưu kết quả cũ.
// Mọi nội dung từ file JSON được gán bằng textContent để tránh chèn mã HTML ngoài ý muốn.

const R = window.Rational;

// Tạo phần tử; các tham số sau attrs có thể là chữ hoặc phần tử con.
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) {
    if (c === undefined || c === null) continue;
    node.append(c instanceof Node ? c : String(c));
  }
  return node;
};

// Xáo trộn Fisher–Yates, trả về mảng mới.
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Thứ tự hiển thị theo mức độ: Biết, Hiểu, Vận dụng; trong mỗi mức, thứ tự câu được xáo trộn.
const LEVEL_ORDER = ['Biết', 'Hiểu', 'Vận dụng', 'Nâng cao'];

function orderedQuestionIndexes(lesson) {
  const groups = {};
  lesson.items.forEach((item, i) => {
    (groups[item.level] = groups[item.level] || []).push(i);
  });
  const levels = [...LEVEL_ORDER.filter((l) => groups[l]),
    ...Object.keys(groups).filter((l) => !LEVEL_ORDER.includes(l))];
  return levels.flatMap((l) => shuffle(groups[l]));
}

// Một lượt làm bài: thứ tự câu hỏi và thứ tự phương án mới, đáp án đang chọn, và trạng thái đã nộp.
const lastOrders = {};
function newAttempt(lesson) {
  // Làm lại bài thì thứ tự câu và vị trí đáp án khác lượt trước (thử tối đa 8 lần nếu bài đủ dài để khác được).
  const key = lesson.items.map((i) => i.id).join('|');
  let questions; let order;
  for (let t = 0; t < 8; t++) {
    questions = orderedQuestionIndexes(lesson);
    order = {};
    for (const item of lesson.items) {
      if (item.type === 'mcq') order[item.id] = shuffle(item.choices.map((_, i) => i));
      // Câu sắp xếp bước: thứ tự ban đầu luôn khác thứ tự đúng.
      if (item.type === 'order' && window.VungChapterExtras) order[item.id] = window.VungChapterExtras.shuffleOrder(item.lines.length);
    }
    if (lesson.items.length < 3 || JSON.stringify({ questions, order }) !== lastOrders[key]) break;
  }
  lastOrders[key] = JSON.stringify({ questions, order });
  return { questions, order, answers: {}, submitted: false, started: Date.now(), meta: null };
}

function figureSrc(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Hình không gian có kèm mô hình 3D thì dựng bản xoay được 360°; còn lại (hoặc nếu lỗi) dùng ảnh tĩnh.
function figureNode(svg, alt) {
  const S = window.NL_SOLID3D;
  const model = S ? S.extractModel(svg) : null;
  if (model) {
    try {
      const host = el('div', { class: 'solid3d-host' });
      S.mount(host, model, { alt: alt || '' });
      return host;
    } catch (e) { /* dùng ảnh tĩnh */ }
  }
  return el('img', { class: 'figure', alt: alt || '', src: figureSrc(svg) });
}

function figureBlock(svg, caption) {
  const fig = el('figure', { class: 'theory-figure' });
  fig.append(figureNode(svg, caption || ''));
  if (caption) fig.append(el('figcaption', {}, caption));
  return fig;
}

// Phân số dạng sách giáo khoa (tử trên, mẫu dưới) cho Toán, Lí, Hóa, Sinh: chuyển lúc hiển thị, không sửa nội dung bài.
// Chữ "1/2" vẫn có trong trang cho trình đọc màn hình; phần vẽ dọc ẩn với trình đọc.
const MATH_SUBJECTS = new Set(['toan', 'ly', 'hoa', 'sinh']);
let mathOn = false;
function appendMath(parent, text) {
  const M = window.VungMath;
  const str = String(text == null ? '' : text);
  if (!mathOn || !M || str.indexOf('/') < 0) { parent.append(str); return; }
  for (const p of M.split(str)) {
    if (p.t === 'text') { parent.append(p.v); continue; }
    const num = el('span', { class: 'frac-num' });
    const den = el('span', { class: 'frac-den' });
    appendMath(num, p.num);
    appendMath(den, p.den);
    parent.append(el('span', { class: 'frac' }, el('span', { class: 'sr-only' }, p.raw), el('span', { class: 'frac-box', 'aria-hidden': 'true' }, num, den)));
  }
}
function mt(text) {
  const frag = document.createDocumentFragment();
  appendMath(frag, text);
  return frag;
}
function setMath(node, text) { node.replaceChildren(mt(text)); }

function methodBlock(m) {
  // Khung "Cách giải" cho một dạng bài: nhận dạng, các bước, lưu ý và ví dụ mẫu.
  const wrap = el('div', { class: 'method' });
  wrap.append(el('p', { class: 'method-title' }, 'Cách giải: ', mt(m.title)));
  if (m.when) wrap.append(el('p', { class: 'method-when' }, el('b', {}, 'Nhận dạng: '), mt(m.when)));
  const steps = el('ol', { class: 'method-steps' });
  m.steps.forEach((t, i) => steps.append(el('li', {}, el('b', {}, `Bước ${i + 1}. `), mt(t))));
  wrap.append(steps);
  if (Array.isArray(m.notes) && m.notes.length) {
    const notes = el('div', { class: 'method-notes' }, el('p', { class: 'method-notes-title' }, 'Lưu ý'));
    const ul = el('ul');
    m.notes.forEach((t) => ul.append(el('li', {}, mt(t))));
    notes.append(ul);
    wrap.append(notes);
  }
  if (m.sample) {
    const sm = el('div', { class: 'method-sample' }, el('p', { class: 'method-sample-label' }, 'Ví dụ mẫu'), el('p', { class: 'method-sample-problem' }, mt(m.sample.problem)));
    const ol = el('ol');
    m.sample.steps.forEach((t) => ol.append(el('li', {}, mt(t))));
    sm.append(ol);
    if (m.sample.answer) sm.append(el('p', { class: 'example-answer' }, 'Kết quả: ', el('b', {}, mt(m.sample.answer))));
    wrap.append(sm);
  }
  return wrap;
}

// Lý thuyết dạng thẻ (ngữ pháp, tiếng Anh): tóm tắt một dòng, mỗi ý một thẻ có công thức tô màu, bảng, ví dụ có phiên âm đọc, lỗi hay gặp và câu hỏi thử nhanh.
// Chữ trong thẻ có thể đánh dấu màu: {s Teenagers} = chủ ngữ, {v face} = động từ, {c so} = liên từ, {k nội dung} = từ khóa.
function richText(str) {
  const frag = document.createDocumentFragment();
  const re = /\{([svck]) ([^}]+)\}/g;
  let last = 0; let m;
  const text = String(str);
  while ((m = re.exec(text))) {
    if (m.index > last) appendLimits(frag, text.slice(last, m.index));
    const sp = el('span', { class: 'rt rt-' + m[1] });
    appendLimits(sp, m[2]);
    frag.append(sp);
    last = m.index + m[0].length;
  }
  if (last < text.length) appendLimits(frag, text.slice(last));
  return frag;
}

// Tích phân có cận: viết ∫_a^b hoặc |_a^b (cận một kí tự) thì hiện cận dưới, cận trên xếp chồng cạnh dấu.
// Chỉ số dưới: x_A, y_CĐ, Q_r, a_{p+1} hiện thành chỉ số nhỏ ở dưới.
function appendLimits(parent, text) {
  const re = /(∫|\|)_([A-Za-z0-9])\^([A-Za-z0-9])/g;
  let last = 0; let m;
  while ((m = re.exec(text))) {
    if (m.index > last) appendSubs(parent, text.slice(last, m.index));
    parent.append(m[1], el('span', { class: 'lim' }, el('span', {}, m[3]), el('span', {}, m[2])));
    last = m.index + m[0].length;
  }
  if (last < text.length) appendSubs(parent, text.slice(last));
}

function appendSubs(parent, text) {
  const re = /_(\{[^}]+\}|[A-Za-z0-9ĐĐ]+)/g;
  let last = 0; let m;
  while ((m = re.exec(text))) {
    if (m.index > last) appendMath(parent, text.slice(last, m.index));
    const sub = m[1].startsWith('{') ? m[1].slice(1, -1) : m[1];
    parent.append(el('sub', {}, sub));
    last = m.index + m[0].length;
  }
  if (last < text.length) appendMath(parent, text.slice(last));
}

function plainText(str) { return String(str).replace(/\{[svck] ([^}]+)\}/g, '$1'); }

function speakEnglish(text) {
  if (window.vungBai && typeof window.vungBai.speak === 'function') { window.vungBai.speak(text); return; }
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  const v = window.speechSynthesis.getVoices().find((x) => /^en[-_]/i.test(x.lang));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

function tryBlock(t) {
  const box = el('div', { class: 'g-try' }, el('p', { class: 'g-try-label' }, 'Thử ngay'), el('p', { class: 'g-try-q' }, richText(t.q)));
  const res = el('p', { class: 'g-try-res', 'aria-live': 'polite' });
  const row = el('div', { class: 'g-try-opts' });
  t.options.forEach((o, i) => {
    const b = el('button', { type: 'button', class: 'g-try-opt' }, richText(o));
    b.addEventListener('click', () => {
      row.querySelectorAll('button').forEach((x) => { x.classList.remove('ok', 'no'); });
      b.classList.add(i === t.answer ? 'ok' : 'no');
      res.textContent = i === t.answer ? '✓ Đúng! ' + (t.explain || '') : '✗ Chưa đúng, thử lại nhé.' ;
      res.className = 'g-try-res ' + (i === t.answer ? 'ok' : 'no');
    });
    row.append(b);
  });
  box.append(row, res);
  return box;
}

function grammarCard(c) {
  const card = el('section', { class: 'g-card' });
  card.append(el('h3', { class: 'g-title' }, c.n ? el('span', { class: 'g-n' }, String(c.n)) : '', c.title));
  if (c.text) card.append(el('p', { class: 'g-text' }, richText(c.text)));
  (c.formulas || []).forEach((f) => card.append(el('div', { class: 'g-formula' }, richText(f))));
  if (c.points && c.points.length) {
    const ul = el('ul', { class: 'g-points' });
    c.points.forEach((x) => ul.append(el('li', {}, richText(x))));
    card.append(ul);
  }
  if (c.timeline && c.timeline.length) {
    const ol = el('ol', { class: 'g-timeline' });
    c.timeline.forEach((r) => ol.append(el('li', {}, el('span', { class: 'g-tl-when' }, richText(r[0])), el('span', { class: 'g-tl-what' }, richText(r[1])))));
    card.append(ol);
  }
  if (c.table) {
    const tb = el('table', { class: 'g-table' });
    tb.append(el('tr', {}, ...c.table.head.map((x) => el('th', {}, x))));
    c.table.rows.forEach((r) => tb.append(el('tr', {}, ...r.map((x, i) => el('td', {}, i === 0 ? el('b', {}, richText(x)) : richText(x))))));
    card.append(el('div', { class: 'g-table-wrap' }, tb));
  }
  if (c.examples && c.examples.length) {
    const ul = el('ul', { class: 'g-ex' });
    c.examples.forEach((ex) => {
      const sp = el('button', { type: 'button', class: 'g-speak', 'aria-label': 'Nghe câu', title: 'Nghe' }, '🔊');
      sp.addEventListener('click', () => speakEnglish(plainText(ex.en)));
      ul.append(el('li', {}, el('div', { class: 'g-en' }, sp, el('span', { class: 'g-en-t' }, richText(ex.en))), ex.vi ? el('div', { class: 'g-vi' }, ex.vi) : ''));
    });
    card.append(el('p', { class: 'g-sub' }, 'Ví dụ'), ul);
  }
  if (c.wrong) {
    card.append(el('div', { class: 'g-pitfall' }, el('p', { class: 'g-pit-title' }, c.pitTitle || 'Lỗi hay gặp'),
      el('p', { class: 'g-wrong' }, el('b', {}, c.wrongLabel || '✗ Sai: '), richText(c.wrong)),
      el('p', { class: 'g-right' }, el('b', {}, c.rightLabel || '✓ Đúng: '), richText(c.right)),
      c.why ? el('p', { class: 'g-why' }, c.why) : ''));
  }
  if (c.tip) card.append(el('p', { class: 'g-tip' }, el('b', {}, 'Mẹo nhớ: '), richText(c.tip)));
  if (c.try) card.append(tryBlock(c.try));
  if (c.collapse) {
    const d = el('details', { class: 'g-more' }, el('summary', {}, c.collapse));
    d.append(card);
    return d;
  }
  return card;
}

// Giao diện lý thuyết thoáng hơn: dùng cho các môn lớp 6–12.
function airyEligible(lesson) {
  const g = Number(lesson.grade);
  return g >= 6 && g <= 12;
}
function airyPref() { try { return localStorage.getItem('nl-theory-ui') !== 'old'; } catch (e) { return true; } }
function setAiryPref(on) { try { localStorage.setItem('nl-theory-ui', on ? 'new' : 'old'); } catch (e) { /* bỏ qua */ } }
function airyTheory(lesson) { return airyEligible(lesson) && airyPref(); }
function shortCardTitle(t) {
  const s = String(t || '');
  if (!/…$/.test(s)) return s;
  if (/^Để cộng \(trừ\)/.test(s)) return 'Cộng, trừ đơn thức đồng dạng';
  const m = s.match(/^(.+?)\s+(là|có)\s/);
  const cut = m ? m[1] : s.replace(/…$/, '').trim();
  // Phần cắt ra không thành tên gọi (chữ nối như "Nếu", "Vật", một chữ cái, hoặc dừng ở dấu phẩy): giữ tiêu đề gốc.
  if (cut.length < 2 || /[,;:(]$/.test(cut) || /^(Nếu|Khi|Trong|Ta|Vật|Ở|Với|Do|Vì|Mỗi|Một)$/.test(cut)) return s;
  return cut;
}

function renderTheory(lesson) {
  const box = document.getElementById('theory');
  box.replaceChildren();
  const airy = airyTheory(lesson);
  box.classList.toggle('airy', airy);
  // Nút chuyển qua lại giữa giao diện mới (thoáng) và giao diện cũ.
  const head = document.getElementById('theory-heading');
  let sw = document.getElementById('theory-ui-switch');
  if (airyEligible(lesson)) {
    if (!sw) {
      sw = el('button', { type: 'button', id: 'theory-ui-switch', class: 'theory-ui-switch' });
      head.insertAdjacentElement('afterend', sw);
    }
    sw.textContent = airy ? 'Dùng giao diện cũ' : 'Dùng giao diện mới (thoáng hơn)';
    sw.onclick = () => { setAiryPref(!airy); renderTheory(lesson); };
    sw.hidden = false;
  } else if (sw) {
    sw.hidden = true;
  }
  for (let block of lesson.theory) {
    if (airy && block.type === 'card') {
      block = Object.assign({}, block, { title: shortCardTitle(block.title) });
      // Hai thẻ đầu mở sẵn; các thẻ sau thu gọn thành dòng bấm để mở.
      if (block.n >= 3 && !block.collapse) block.collapse = block.n + '. ' + block.title;
    }
    if (block.type === 'figure') {
      box.append(figureBlock(block.figureSvg, block.caption));
    } else if (block.type === 'formula') {
      box.append(el('p', { class: 'formula' }, mt(block.content)));
    } else if (block.type === 'method') {
      box.append(methodBlock(block));
    } else if (block.type === 'summary') {
      box.append(el('div', { class: 'g-summary' }, el('p', { class: 'g-sum-label' }, block.label || 'Tóm tắt'), el('p', { class: 'g-sum-text' }, richText(block.content))));
    } else if (block.type === 'apply') {
      // Ứng dụng thực tế: kiến thức bài này dùng vào việc gì ngoài đời.
      box.append(el('section', { class: 'g-apply' },
        el('p', { class: 'g-apply-label' }, block.title || 'Ứng dụng thực tế'),
        el('p', { class: 'g-apply-text' }, richText(block.content)),
        block.example ? el('p', { class: 'g-apply-ex' }, el('b', {}, 'Ví dụ: '), richText(block.example)) : ''));
    } else if (block.type === 'card') {
      box.append(grammarCard(block));
    } else {
      box.append(el('p', {}, mt(block.content)));
    }
  }
}

function renderExamples(lesson) {
  const box = document.getElementById('examples');
  box.replaceChildren();
  lesson.examples.forEach((ex, i) => box.append(exampleNode(ex, i)));
  // Bài không có ví dụ tính toán (Lịch sử, Địa lí) thì ẩn cả mục "Ví dụ".
  document.getElementById('sec-examples').hidden = lesson.examples.length === 0;
}

function exampleNode(ex, i) {
    const wrap = el('div', { class: 'example' });
    wrap.append(el('p', { class: 'example-label' }, `Ví dụ ${i + 1}`), el('p', { class: 'example-problem' }, mt(ex.problem)));
    if (ex.figureSvg) {
      wrap.append(figureNode(ex.figureSvg, `Hình minh họa ví dụ ${i + 1}`));
    }
    const steps = el('ol');
    ex.steps.forEach((s) => steps.append(el('li', {}, mt(s))));
    wrap.append(steps);
    // Ví dụ chứng minh hoặc lập luận không có đáp số riêng: các bước đã kết thúc bằng kết luận.
    if (ex.answer !== undefined) {
      wrap.append(el('p', { class: 'example-answer' }, 'Đáp số: ', el('b', {}, mt(viNumber(ex.answer)))));
    }
    return wrap;
}

// Nút "Gợi ý" dưới câu: mở ngay dưới câu thẻ lý thuyết, cách làm hoặc ví dụ mẫu gần nhất với câu (không lộ đáp án của câu).
function hintNode(lesson, target) {
  if (target.kind === 'example') {
    const ex = lesson.examples[target.index];
    return { label: `Xem lại ví dụ ${target.index + 1} ở phần Ví dụ mẫu:`, node: exampleNode(ex, target.index) };
  }
  const block = lesson.theory[target.index];
  if (block.type === 'method') return { label: 'Xem lại cách làm trong phần Lý thuyết:', node: methodBlock(block) };
  const card = Object.assign({}, block);
  delete card.try; delete card.collapse;
  return { label: block.n ? `Xem lại thẻ lý thuyết số ${block.n}:` : 'Xem lại phần lý thuyết này:', node: grammarCard(card) };
}

function renderQuiz(lesson, attempt) {
  const box = document.getElementById('quiz');
  box.replaceChildren();
  const CXm = window.VungChapterExtras;
  const tiered = !!(CXm && CXm.hasTiers(lesson));

  const advBox = document.getElementById('quiz-adv');
  advBox.replaceChildren();
  const advCount = lesson.items.filter((it) => it.level === 'Nâng cao').length;
  document.getElementById('sec-advanced').hidden = advCount === 0;
  // Bài chỉ gồm câu nâng cao: không cần tiêu đề phụ "Bài tập nâng cao" thứ hai.
  document.getElementById('sec-advanced').classList.toggle('only', advCount === lesson.items.length);
  document.getElementById('theory-heading').textContent = lesson.book === 'Bài tập nâng cao' ? 'Hướng dẫn' : 'Lý thuyết';

  let currentLevel = null;
  let currentGroup = null;
  let groupBox = null;
  attempt.questions.forEach((itemIndex, idx) => {
    const item = lesson.items[itemIndex];
    let target = item.level === 'Nâng cao' ? advBox : box;
    if (item.level !== currentLevel) {
      currentLevel = item.level;
      if (item.level !== 'Nâng cao') {
        target.append(el('h3', { class: 'level-heading' }, `Mức ${currentLevel}`));
      }
    }
    // Bài nâng cao dạng mới: các câu gom theo dạng bài, mỗi dạng có thẻ "Cách làm".
    if (tiered) {
      if (item.group !== currentGroup) {
        currentGroup = item.group;
        groupBox = groupCard(lesson, item.group, attempt);
        advBox.append(groupBox);
      }
      target = groupBox;
    }
    const q = el('div', { class: 'question' + (item.type === 'order' ? ' q-order' : ''), 'data-id': item.id });
    // Bài gốc của câu: câu Ôn tập chương mang srcNo; câu nâng cao cũ ghi "[Bài N]" ở đầu đề.
    let stem = item.stem;
    let src = item.srcNo || '';
    const m = /^\[(Bài \d+)\]\s*/.exec(stem);
    if (m) { src = src || m[1]; stem = stem.slice(m[0].length); }
    const stemEl = el('div', { class: 'stem' });
    if (src) stemEl.append(el('span', { class: 'src-badge', title: item.srcLesson || '' }, src), ' ');
    stemEl.append(mt(`${idx + 1}. ${stem}`));
    q.append(stemEl);
    if (item.figureSvg) q.append(item.figureSteps ? stepFigure(item, idx) : figureNode(item.figureSvg, `Hình minh họa câu ${idx + 1}`));

    // Chọn đáp án chỉ ghi nhận lựa chọn. Bấm "Kiểm tra" dưới câu để biết đúng sai ngay;
    // sau lần kiểm tra đầu, lựa chọn mới là lần thử lại, không đổi đáp án được chấm điểm.
    if (item.type === 'mcq') {
      attempt.order[item.id].forEach((origIndex) => {
        const choice = item.choices[origIndex];
        const label = el('label', { class: 'choice', 'data-value': choice });
        const input = el('input', { type: 'radio', name: item.id });
        input.addEventListener('change', () => {
          const st = attempt.checked && attempt.checked[item.id];
          if (st) st.retry = choice; else attempt.answers[item.id] = choice;
          updateQuizProgress();
        });
        label.append(input, el('span', {}, mt(choice)));
        q.append(label);
      });
    } else if (item.type === 'order') {
      q.append(orderList(item, attempt));
    } else {
      const input = el('input', {
        type: 'text',
        'aria-label': 'Đáp án',
        placeholder: item.placeholder || 'Ví dụ: 3/4 hoặc 0,75',
        autocomplete: 'off',
      });
      input.addEventListener('input', () => {
        const v = input.value.trim() || null;
        const st = attempt.checked && attempt.checked[item.id];
        if (st) st.retry = v; else attempt.answers[item.id] = v;
        updateQuizProgress();
      });
      q.append(input);
    }

    const check = el('button', { type: 'button', class: 'q-check' }, item.type === 'order' ? 'Kiểm tra thứ tự' : 'Kiểm tra');
    check.addEventListener('click', () => checkOne(item, q, attempt));
    const actions = el('div', { class: 'q-actions' }, check);
    q.append(actions);
    if (Array.isArray(item.hints) && item.hints.length) {
      stepHints(item, q, actions, attempt);
    } else if (item.type === 'order') {
      const sample = el('button', { type: 'button', class: 'q-hint-btn q-solution' }, 'Xem bài chứng minh mẫu');
      sample.addEventListener('click', () => viewSolution(item, q, attempt));
      actions.append(sample);
    } else {
      const LR = window.VungLessonResult;
      const hintAt = LR && LR.hintTarget ? LR.hintTarget(item, lesson) : null;
      if (hintAt) {
        const hintBtn = el('button', { type: 'button', class: 'q-hint-btn', 'aria-expanded': 'false' }, 'Gợi ý');
        const hintBox = el('div', { class: 'q-hint', hidden: 'hidden' });
        hintBtn.addEventListener('click', () => {
          if (!hintBox.childElementCount) {
            try {
              const h = hintNode(lesson, hintAt);
              hintBox.append(el('p', { class: 'q-hint-label' }, h.label), h.node);
            } catch (e) { hintBtn.hidden = true; return; }
          }
          const open = hintBox.hidden;
          hintBox.hidden = !open;
          hintBtn.setAttribute('aria-expanded', String(open));
          hintBtn.textContent = open ? 'Ẩn gợi ý' : 'Gợi ý';
        });
        actions.append(hintBtn);
        q.append(hintBox);
      }
    }
    q.append(el('div', { class: 'feedback', hidden: 'hidden', 'aria-live': 'polite' }));
    target.append(q);
  });
}

// Thẻ một dạng bài của Bài nâng cao: "Dạng k  Tên dạng", nhãn mức, số câu đúng, và "Cách làm".
function groupCard(lesson, groupId, attempt) {
  const CXm = window.VungChapterExtras;
  const g = CXm.groupOf(lesson, { group: groupId }) || { id: groupId, title: '' };
  const full = lesson.ncAll || lesson;
  const no = CXm.groupNo(full.groups, groupId);
  const tier = Number(g.tier || 1);
  const ids = lesson.items.filter((it) => it.group === groupId).map((it) => it.id);
  const card = el('section', { class: 'nc-group', 'data-group': groupId });
  const count = el('span', { class: 'nc-count', hidden: '' });
  card.append(el('header', { class: 'nc-group-head' },
    el('span', { class: 'nc-no' }, no ? `Dạng ${no}` : 'Dạng'),
    el('span', { class: 'nc-title' }, mt(g.title || '')),
    el('span', { class: 'nc-tier t' + tier }, `Mức ${tier}`), count));
  if (g.method) card.append(el('p', { class: 'nc-method' }, el('b', {}, 'Cách làm: '), mt(g.method)));
  card.refreshCount = () => {
    const done = ids.filter((id) => attempt.checked && attempt.checked[id] && attempt.checked[id].done);
    if (!done.length) { count.hidden = true; return; }
    const right = done.filter((id) => { const it = lesson.items.find((x) => x.id === id); return isCorrect(it, attempt.answers[id]); }).length;
    count.hidden = false;
    count.className = 'nc-count' + (right === ids.length ? ' ok' : '');
    count.textContent = (right === ids.length ? '✓ ' : '') + `${right}/${ids.length}`;
  };
  return card;
}
function refreshGroupCount(q) {
  const card = q && q.closest ? q.closest('.nc-group') : null;
  if (card && card.refreshCount) card.refreshCount();
}

// Hình vẽ từng bước: hình hiện dần theo đề (vẽ tam giác, rồi đường cao, rồi số đo) để em học cách tự vẽ hình.
function stepFigure(item, idx) {
  const CXm = window.VungChapterExtras;
  const wrap = el('div', { class: 'step-figure' });
  const img = el('img', { class: 'figure', alt: `Hình minh họa câu ${idx + 1}`, src: figureSrc(item.figureSvg) });
  const cap = el('p', { class: 'step-cap', hidden: '' });
  const btn = el('button', { type: 'button', class: 'ghost step-btn' }, 'Vẽ hình từng bước');
  const n = item.figureSteps.length;
  let step = 0; // 0: hình đầy đủ
  const canParse = typeof DOMParser !== 'undefined' && typeof XMLSerializer !== 'undefined';
  btn.addEventListener('click', () => {
    step = step >= n ? 0 : step + 1;
    const svg = step ? CXm.figureAtStep(item.figureSvg, step, new DOMParser(), new XMLSerializer()) : item.figureSvg;
    img.src = figureSrc(svg);
    cap.hidden = !step;
    cap.replaceChildren();
    if (step) cap.append(el('b', {}, `Bước ${step}/${n}: `), mt(item.figureSteps[step - 1]));
    btn.textContent = step === 0 ? 'Vẽ hình từng bước' : step < n ? 'Bước tiếp theo' : 'Xem hình đầy đủ';
  });
  wrap.append(img, cap);
  if (canParse) wrap.append(btn);
  return wrap;
}

// Câu sắp xếp các bước chứng minh: mỗi dòng có nút ↑ ↓ để đổi chỗ.
function orderList(item, attempt) {
  const list = el('ol', { class: 'order-list' });
  const perm = attempt.order[item.id].slice();
  const draw = () => {
    list.replaceChildren();
    perm.forEach((lineIdx, pos) => {
      const up = el('button', { type: 'button', class: 'ord-btn', 'aria-label': `Đưa bước ${pos + 1} lên trên` }, '↑');
      const down = el('button', { type: 'button', class: 'ord-btn', 'aria-label': `Đưa bước ${pos + 1} xuống dưới` }, '↓');
      up.disabled = pos === 0; down.disabled = pos === perm.length - 1;
      const move = (d) => {
        const st = attempt.checked && attempt.checked[item.id];
        if (st && st.done) return;
        [perm[pos], perm[pos + d]] = [perm[pos + d], perm[pos]];
        const v = window.VungChapterExtras.orderValue(perm);
        if (st) st.retry = v; else attempt.answers[item.id] = v;
        draw();
        updateQuizProgress();
        const b = list.children[pos + d] && list.children[pos + d].querySelector(d < 0 ? '.ord-btn' : '.ord-btn:last-child');
        if (b && !b.disabled) b.focus();
      };
      up.addEventListener('click', () => move(-1));
      down.addEventListener('click', () => move(1));
      list.append(el('li', { class: 'order-row', 'data-line': String(lineIdx) }, el('span', { class: 'order-text' }, mt(item.lines[lineIdx])), el('span', { class: 'ord-btns' }, up, down)));
    });
  };
  draw();
  list.lock = () => list.querySelectorAll('.ord-btn').forEach((b) => { b.disabled = true; });
  list.showRight = () => {
    perm.splice(0, perm.length, ...item.lines.map((_, i) => i));
    draw();
    list.lock();
    list.querySelectorAll('.order-row').forEach((r) => r.classList.add('is-right'));
  };
  return list;
}

// Gợi ý từng bước: mỗi lần bấm hiện thêm một bước; xem hết gợi ý mới có nút "Xem lời giải".
// Câu đã xem lời giải tính là chưa tự làm được.
function stepHints(item, q, actions, attempt) {
  const n = item.hints.length;
  let shown = 0;
  const hintBox = el('div', { class: 'q-steps', hidden: 'hidden' });
  const btn = el('button', { type: 'button', class: 'q-hint-btn' }, 'Gợi ý bước 1');
  const sol = el('button', { type: 'button', class: 'q-hint-btn q-solution', hidden: '' }, item.type === 'order' ? 'Xem bài chứng minh mẫu' : 'Xem lời giải');
  btn.addEventListener('click', () => {
    if (shown >= n) return;
    shown += 1;
    hintBox.hidden = false;
    hintBox.append(el('div', { class: 'q-step' }, el('p', { class: 'q-hint-label' }, `Gợi ý bước ${shown}/${n}`), el('p', {}, mt(item.hints[shown - 1]))));
    if (shown >= n) { btn.hidden = true; sol.hidden = false; } else btn.textContent = `Gợi ý bước ${shown + 1}`;
  });
  sol.addEventListener('click', () => viewSolution(item, q, attempt));
  actions.append(btn, sol);
  q.append(hintBox);
}

// Xem lời giải trước khi tự làm đúng: khóa câu, hiện lời giải; câu này tính là sai (chưa tự làm được).
function viewSolution(item, q, attempt) {
  if (attempt.submitted) return;
  if (!attempt.checked) attempt.checked = {};
  const st = attempt.checked[item.id];
  if (st && st.done) return;
  attempt.answers[item.id] = null;
  attempt.checked[item.id] = { first: null, done: true, viewed: true };
  lockQuestion(item, q);
  const fb = q.querySelector('.feedback');
  fb.hidden = false;
  fb.className = 'feedback hint';
  setMath(fb, (item.type === 'order' ? '' : `Đáp án: ${correctText(item)}. `) + `Lời giải: ${item.explain} Câu này tính là chưa tự làm được, em làm lại sau để nhớ cách làm nhé.`);
  updateQuizProgress();
  refreshGroupCount(q);
}

function isEmpty(value) {
  return value === null || value === undefined || value === '';
}

// Đáp án được so theo giá trị (nội dung phương án hoặc số đã nhập), không theo vị trí.
// Với câu điền, 2/4 và 1/2 là cùng một đáp án.
function isCorrect(item, value) {
  if (isEmpty(value)) return false;
  if (item.type === 'mcq') return value === item.choices[item.answer];
  if (item.type === 'order') return !!window.VungChapterExtras && window.VungChapterExtras.orderCorrect(value, item.lines.length);
  try {
    return R.sameValue(value, item.answer);
  } catch {
    return false;
  }
}

// Số thập phân hiển thị theo kiểu Việt Nam: 4,5 thay cho 4.5.
function viNumber(v) {
  const t = String(v);
  return /^-?\d+\.\d+$/.test(t) ? t.replace('.', ',') : t;
}

function correctText(item) {
  if (item.type === 'order') return item.lines.map((l, i) => `(${i + 1}) ${l}`).join(' ');
  return item.type === 'mcq' ? item.choices[item.answer] : viNumber(item.answer);
}

// Hiển thị kết quả của một câu sau khi nộp bài.
function showResult(item, feedback, value) {
  feedback.hidden = false;
  const explain = item.explain;

  if (isEmpty(value)) {
    feedback.className = 'feedback bad';
    setMath(feedback, item.type === 'order'
      ? `Chưa sắp xếp, tính là sai. Thứ tự đúng: ${correctText(item)}. ${explain}`
      : `Chưa trả lời, tính là sai. Đáp án đúng: ${correctText(item)}.${explain ? ` Lời giải: ${explain}` : ''}`);
    return;
  }
  if (item.type === 'fill') {
    try {
      R.parse(value);
    } catch {
      feedback.className = 'feedback bad';
      setMath(feedback, `Chưa đúng định dạng (nhập số như 3/4 hoặc 0,75). Đáp án đúng: ${correctText(item)}. Lời giải: ${explain}`);
      return;
    }
  }
  if (isCorrect(item, value)) {
    feedback.className = 'feedback ok';
    setMath(feedback, 'Đúng. ' + explain);
    return;
  }
  feedback.className = 'feedback bad';
  if (item.type === 'order') { setMath(feedback, `Thứ tự chưa đúng. Thứ tự đúng: ${correctText(item)}. ${explain}`); return; }
  const idx = item.type === 'mcq' ? item.choices.indexOf(value) : -1;
  const note = idx >= 0 && item.wrong_explain ? item.wrong_explain[String(idx)] : null;
  setMath(feedback, (note ? note + ' ' : '') +
    `Đáp án đúng: ${correctText(item)}.${explain ? ` Lời giải: ${explain}` : ''}`);
}

// Khóa một câu và tô phương án đúng (cùng phương án đã chọn sai nếu có).
function lockQuestion(item, q) {
  q.querySelectorAll('input').forEach((i) => { i.disabled = true; });
  const btn = q.querySelector('.q-check');
  if (btn) btn.hidden = true;
  // Đã có lời giải thì không cần gợi ý nữa.
  const hb = q.querySelector('.q-hint-btn');
  if (hb) hb.hidden = true;
  const hbox = q.querySelector('.q-hint');
  if (hbox) hbox.hidden = true;
  if (item.type === 'order') {
    const list = q.querySelector('.order-list');
    if (list && list.showRight) list.showRight();
  }
  q.querySelectorAll('.q-actions .q-hint-btn').forEach((b) => { b.hidden = true; });
  if (item.type === 'mcq') {
    q.querySelectorAll('.choice').forEach((label) => {
      const text = label.dataset.value !== undefined ? label.dataset.value : label.querySelector('span').textContent;
      if (text === item.choices[item.answer]) label.classList.add('is-right');
      else if (label.querySelector('input').checked) label.classList.add('is-wrong');
    });
  }
}

// Nút "Kiểm tra" dưới một câu: đúng thì hiện lời giải; sai lần đầu thì hiện giải thích của phương án đó
// và cho thử lại một lần; sai lần thử lại thì hiện đáp án đúng. Điểm câu vẫn tính theo lần chọn đầu.
function checkOne(item, q, attempt) {
  if (attempt.submitted) return;
  if (!attempt.checked) attempt.checked = {};
  const st = attempt.checked[item.id];
  if (st && st.done) return;
  const value = st ? st.retry : attempt.answers[item.id];
  const fb = q.querySelector('.feedback');
  const hint = (text) => { fb.hidden = false; fb.className = 'feedback hint'; fb.textContent = text; };
  if (isEmpty(value) || (st && value === st.first)) {
    if (item.type === 'order') hint(st ? 'Em đổi chỗ các bước bằng nút ↑ ↓ rồi bấm Kiểm tra lại nhé.' : 'Em sắp xếp lại các bước bằng nút ↑ ↓ rồi bấm Kiểm tra thứ tự nhé.');
    else hint(st ? (item.type === 'mcq' ? 'Em chọn một phương án khác rồi bấm Kiểm tra lại nhé.' : 'Em nhập đáp án khác rồi bấm Kiểm tra lại nhé.')
      : (item.type === 'mcq' ? 'Em chọn một phương án rồi bấm Kiểm tra nhé.' : 'Em nhập đáp án rồi bấm Kiểm tra nhé.'));
    return;
  }
  if (item.type === 'fill') {
    try { R.parse(value); } catch {
      hint('Chưa đúng định dạng. Em nhập số như 3/4 hoặc 0,75 rồi bấm Kiểm tra.');
      return;
    }
  }
  const ok = isCorrect(item, value);
  const step = window.VungLessonResult ? window.VungLessonResult.checkStep(st ? 1 : 0, ok) : (ok ? 'right' : (st ? 'reveal' : 'retry'));
  fb.hidden = false;
  if (window.VungSound) window.VungSound.play(step === 'right' ? 'right' : 'wrong');
  if (step === 'retry') {
    attempt.checked[item.id] = { first: value, retry: null };
    if (item.type === 'order') {
      // Chỉ ra bước đặt sai chỗ đầu tiên, không lộ cả thứ tự đúng.
      const pos = window.VungChapterExtras.firstWrong(value);
      q.querySelectorAll('.order-row').forEach((r, i) => r.classList.toggle('is-wrong', i === pos));
      fb.className = 'feedback bad';
      setMath(fb, `Chưa đúng: dòng thứ ${pos + 1} đang đặt sai chỗ. Em nghĩ xem bước nào phải có trước thì mới suy ra được bước sau, rồi thử lại một lần nữa nhé.`);
      const b = q.querySelector('.q-check');
      if (b) b.textContent = 'Kiểm tra lại';
      return;
    }
    const idx = item.type === 'mcq' ? item.choices.indexOf(value) : -1;
    const note = idx >= 0 && item.wrong_explain ? item.wrong_explain[String(idx)] : null;
    fb.className = 'feedback bad';
    setMath(fb, (note ? note + ' ' : 'Chưa đúng. ') + 'Em thử lại một lần nữa nhé.');
    if (item.type === 'mcq') {
      q.querySelectorAll('.choice').forEach((label) => {
        const inp = label.querySelector('input');
        if (inp.checked) { label.classList.add('is-wrong'); inp.disabled = true; }
      });
    }
    const btn = q.querySelector('.q-check');
    if (btn) btn.textContent = 'Kiểm tra lại';
    return;
  }
  if (st) { st.done = true; st.fixed = ok; } else attempt.checked[item.id] = { first: value, done: true };
  lockQuestion(item, q);
  refreshGroupCount(q);
  if (step === 'right') {
    fb.className = 'feedback ok';
    setMath(fb, (st ? 'Đúng rồi, lần này em sửa đúng. Câu này vẫn tính theo lần chọn đầu nên sẽ có trong Sổ câu sai để ôn lại. ' : 'Đúng rồi! ') + item.explain);
  } else {
    showResult(item, fb, value);
  }
}

// Chấm toàn bài: hiện kết quả từng câu, khóa mọi ô nhập, cập nhật điểm.
function submitAll(lesson, attempt) {
  if (attempt.submitted) return;
  attempt.submitted = true;

  lesson.items.forEach((item) => {
    const q = document.querySelector(`.question[data-id="${item.id}"]`);
    if (!q) return;
    // Câu đã kiểm tra xong giữ nguyên phần giải thích đang hiện.
    const st = attempt.checked && attempt.checked[item.id];
    if (!(st && st.done)) showResult(item, q.querySelector('.feedback'), attempt.answers[item.id]);
    // Khóa ô nhập, tô phương án đúng và phương án đã chọn sai.
    lockQuestion(item, q);
  });
  document.getElementById('btn-submit').disabled = true;
  updateScore(lesson, attempt);
  updateQuizProgress();
  if (window.VungSound) window.VungSound.play('done');
  // Nộp bài luyện tập được tính là một ngày học (chuỗi ngày học).
  if (window.VungGames) window.VungGames.recordStudy();
  if (window.VungProgressUI) { window.VungProgressUI.record(lesson, attempt, attempt.meta); window.VungProgressUI.refreshBadge(); }
  showLessonResult(lesson, attempt);
}

// Khung kết quả cuối bài: số sao, điểm, tiến độ hôm nay và các nút làm tiếp (làm lại câu sai, bài tiếp theo).
function hideLessonResult() {
  const box = document.getElementById('lesson-result');
  if (box) { box.hidden = true; box.replaceChildren(); }
}
function reducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function showLessonResult(lesson, attempt) {
  const box = document.getElementById('lesson-result');
  const LR = window.VungLessonResult;
  if (!box || !LR || !attempt.relPath) return;
  const P = window.VungProgress;
  const wrongIds = lesson.items.filter((it) => !isCorrect(it, attempt.answers[it.id])).map((it) => it.id);
  const total = lesson.items.length;
  const correct = total - wrongIds.length;
  let data = null; let pass = 80;
  try { if (P) { data = P.load(window.localStorage); pass = P.passFor(data.goals, attempt.meta && attempt.meta.subject); } } catch (e) { data = null; }
  const stars = LR.stars(correct, total, pass);
  const msg = LR.message(correct, total, pass);

  const starRow = el('div', { class: 'lr-stars', role: 'img', 'aria-label': `${stars} trên 3 sao` });
  for (let i = 0; i < 3; i++) starRow.append(el('span', { class: 'lr-star' + (i < stars ? ' on' : ''), 'aria-hidden': 'true' }, '★'));
  const head = el('div', { class: 'lr-head' }, starRow, el('h2', { class: 'lr-title' }, msg.title));
  const facts = el('p', { class: 'lr-facts' }, attempt.rounds ? `Lượt ${attempt.round + 1}/${attempt.rounds}: ` : '', el('b', {}, `${correct}/${total}`), ' câu đúng');
  if (P) facts.append(` · Điểm ${viNumber(P.score10(correct, total))}/10 · `, el('b', { class: 'lr-pts' }, `+${P.points(correct, total)} điểm thưởng`));
  box.replaceChildren(head, facts, el('p', { class: 'lr-text' }, msg.text));
  // Câu sai lần đầu nhưng em đã sửa đúng khi bấm Kiểm tra lại.
  const fixed = Object.values(attempt.checked || {}).filter((c) => c && c.fixed).length;
  if (fixed) box.append(el('p', { class: 'lr-text lr-fixed' }, `Em đã tự sửa đúng ${fixed} câu sau khi kiểm tra. Điểm vẫn tính theo lần chọn đầu, làm lại các câu này để nhớ lâu nhé.`));

  // Tiến độ mục tiêu hôm nay (tính trên mọi lớp, giống khung Mục tiêu học tập ở màn hình chính).
  if (P && data) {
    try {
      const pr = P.progress(data, Date.now());
      const left = Math.max(0, pr.todayGoal - pr.todayDone);
      const pct = pr.todayGoal ? Math.min(100, Math.round((100 * pr.todayDone) / pr.todayGoal)) : 0;
      box.append(el('div', { class: 'lr-goal' },
        el('p', {}, `Hôm nay: ${pr.todayDone}/${pr.todayGoal} câu · `, left ? `còn ${left} câu nữa là đạt mục tiêu` : el('b', {}, 'đã đạt mục tiêu hôm nay!')),
        el('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuenow': String(pr.todayDone), 'aria-valuemax': String(pr.todayGoal) },
          el('div', { class: 'goal-fill' + (left ? '' : ' done'), style: `width:${pct}%` }))));
    } catch (e) { /* bỏ qua */ }
  }

  // Bài chia lượt: kết quả cả bài khi đã làm đủ các lượt, và lượt nên làm tiếp.
  let nextRound = -1;
  if (attempt.rounds) {
    const res = roundResults(attempt.relPath, attempt.rounds);
    if (res.every((x) => x)) {
      const c = res.reduce((n, x) => n + x.correct, 0); const t = res.reduce((n, x) => n + x.total, 0);
      const passedAll = res.every((x) => x.passed);
      box.append(el('p', { class: 'lr-text lr-whole' }, el('b', {}, `Cả bài: ${c}/${t} câu đúng`), passedAll ? ' · đạt đủ các lượt.' : ` · còn ${res.filter((x) => !x.passed).length} lượt chưa đạt.`));
    }
    const later = res.findIndex((x, i) => i > attempt.round && !x);
    nextRound = later >= 0 ? later : res.findIndex((x, i) => i !== attempt.round && !(x && x.passed));
  }
  // Làm tốt (từ 80% trở lên) thì mời chơi một ván trò chơi của môn, nếu môn đã có bản quyền.
  const subjectKey = attempt.relPath.split('/')[0];
  if (total && correct / total >= 0.8 && window.VungGames && subjectLicensed(lastLicense, subjectKey)) {
    const play = el('button', { type: 'button', class: 'ghost lr-play-btn' }, 'Chơi một ván');
    play.addEventListener('click', () => {
      window.VungGames.open({
        subject: subjectKey,
        label: SUBJECT_LABELS[subjectKey] || '',
        kicker: `Lớp ${attempt.meta && attempt.meta.grade ? attempt.meta.grade : currentGrade}`,
        manifest: manifestCache[subjectKey],
        onBack: () => { showOnly('lesson'); box.scrollIntoView({ block: 'center' }); },
      });
    });
    box.append(el('div', { class: 'lr-play' },
      el('p', {}, el('b', {}, 'Phần thưởng: '), 'em làm tốt lắm, nghỉ tay chơi một ván trò chơi rồi học tiếp nhé.'), play));
  }

  // Ôn tập chương: kết quả theo từng bài; bài dưới 70% có nút "Ôn lại".
  const CXm = window.VungChapterExtras;
  const virt = CXm ? CXm.parsePath(attempt.relPath) : null;
  const review = lesson.kind === 'chapter-review';
  const reviewWeak = [];
  if (review && CXm) {
    const rows = CXm.breakdown(lesson, (it) => isCorrect(it, attempt.answers[it.id]));
    const tbl = el('div', { class: 'lr-breakdown' }, el('p', { class: 'lr-bd-title' }, el('b', {}, 'Kết quả theo từng bài')));
    rows.forEach((r) => {
      const fill = el('span'); fill.style.width = (r.total ? Math.round((100 * r.correct) / r.total) : 0) + '%';
      const line = el('div', { class: 'lr-bd-row' + (r.pct < 70 ? ' weak' : '') },
        el('span', { class: 'lr-bd-name', title: r.title }, r.title),
        el('span', { class: 'lr-bd-bar', role: 'img', 'aria-label': `${r.correct} trên ${r.total} câu đúng` }, fill),
        el('b', { class: 'lr-bd-num' }, `${r.correct}/${r.total}`));
      if (r.pct < 70) {
        reviewWeak.push(r);
        const go = el('button', { type: 'button', class: 'link-btn' }, `Ôn lại ${r.no || 'bài này'} →`);
        go.addEventListener('click', () => openLesson(r.relPath, 'practice', lessonBack));
        line.append(go);
      }
      tbl.append(line);
    });
    box.append(tbl);
  }

  const btns = el('div', { class: 'lr-actions' });
  if (wrongIds.length) {
    const redo = el('button', { type: 'button', class: 'primary' }, `Làm lại ${wrongIds.length} câu sai`);
    redo.addEventListener('click', () => {
      startPractice(attempt.full || lesson, attempt.relPath, wrongIds, { round: attempt.rounds ? attempt.round : undefined });
      const q = document.getElementById('quiz-heading');
      if (q) q.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    btns.append(redo);
  }
  if (stars === 0 && !document.getElementById('sec-theory').hidden && document.getElementById('theory').childElementCount) {
    const th = el('button', { type: 'button', class: 'ghost' }, 'Xem lại lý thuyết');
    th.addEventListener('click', () => document.getElementById('sec-theory').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }));
    btns.append(th);
  }
  if (nextRound >= 0) {
    const nr = el('button', { type: 'button', class: wrongIds.length ? 'ghost' : 'primary' }, `Lượt ${nextRound + 1}/${attempt.rounds} →`);
    nr.setAttribute('aria-label', `Làm lượt ${nextRound + 1} trên ${attempt.rounds} của bài này`);
    nr.addEventListener('click', () => {
      startPractice(attempt.full || lesson, attempt.relPath, null, { round: nextRound, keep: true });
      const q = document.getElementById('quiz-heading');
      if (q) q.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    btns.append(nr);
  }
  const subj = subjectKey;
  const nx = virt ? null : LR.nextLesson(manifestCache[subj], subj, attempt.relPath);
  if (review && CXm) {
    if (reviewWeak.length) {
      const w = reviewWeak[0];
      const b = el('button', { type: 'button', class: 'ghost' }, `Ôn lại ${w.no || 'bài yếu nhất'}`);
      b.addEventListener('click', () => openLesson(w.relPath, 'practice', lessonBack));
      btns.append(b);
    }
    // Làm xong các lượt của đề: mời làm đề khác; đạt từ 8/10 thì nút chính mời sang Bài nâng cao của chương.
    const ch = CXm.findChapter(manifestCache[subj], subj, virt.chapterId);
    if (nextRound < 0) {
      const other = el('button', { type: 'button', class: 'ghost' }, 'Làm đề khác');
      other.addEventListener('click', () => newReviewSet(attempt.relPath));
      btns.append(other);
    }
    if (ch && ch.nc && nextRound < 0) {
      const good = total && correct / total >= 0.8;
      const b = el('button', { type: 'button', class: good ? 'primary' : 'ghost' }, 'Sang Bài nâng cao →');
      if (good && wrongIds.length) { const r = btns.querySelector('.primary'); if (r) r.className = 'ghost'; }
      b.addEventListener('click', () => (ch.nc.locked ? showLockedNotice() : openLesson(ch.nc.tiers ? CXm.tierPath(ch.nc.relPath, nextTier(ch.nc)) : ch.nc.relPath, 'practice', lessonBack)));
      btns.append(b);
    }
  } else if (virt && virt.kind === 'tier' && CXm && lesson.ncAll) {
    // Mức tiếp theo của Bài nâng cao.
    const counts = CXm.tierCounts(lesson.ncAll);
    const k = counts.findIndex((n, i) => i + 1 > lesson.tier && n > 0);
    if (k >= 0) {
      const b = el('button', { type: 'button', class: wrongIds.length ? 'ghost' : 'primary' }, `Sang Mức ${k + 1} →`);
      b.addEventListener('click', () => openLesson(CXm.tierPath(virt.file, k + 1), 'practice', lessonBack));
      btns.append(b);
    } else box.append(el('p', { class: 'lr-text meta' }, 'Đây là mức cao nhất của Bài nâng cao chương này.'));
  } else if (nx) {
    const back = lessonBack;
    const next = el('button', { type: 'button', class: wrongIds.length || nextRound >= 0 ? 'ghost' : 'primary', title: nx.title }, 'Bài tiếp theo →');
    if (nx.locked) {
      next.classList.add('locked');
      next.setAttribute('aria-label', `Bài tiếp theo: ${nx.title} (cần bản quyền)`);
      next.addEventListener('click', () => showLockedNotice());
    } else {
      next.setAttribute('aria-label', `Bài tiếp theo: ${nx.title}`);
      next.addEventListener('click', () => openLesson(nx.relPath, nx.mode, back));
    }
    btns.append(next);
  } else if (!virt) {
    box.append(el('p', { class: 'lr-text meta' }, 'Đây là bài cuối của môn này.'));
  }
  const home = el('button', { type: 'button', class: 'ghost' }, lessonBack ? '← Quay lại' : 'Về danh mục bài');
  home.addEventListener('click', leaveLesson);
  btns.append(home);
  box.append(btns);

  // Thẻ Gia sư AI sau Ôn tập chương và Bài nâng cao (lớp 7 trở lên): gợi ý đúng bài hoặc dạng em còn yếu.
  if (CXm && (review || lesson.book === 'Bài tập nâng cao')) {
    const grade = Number(lesson.grade || currentGrade);
    let opts = { subject: subj, grade, chapter: lesson.chapter, back: () => showOnly('lesson') };
    if (review) {
      const w = reviewWeak[0];
      const name = w ? (splitLessonTitle(w.title).name || w.title) : '';
      opts = Object.assign(opts, { where: 'review', weak: name, showPrompt: true,
        weakNote: w ? `Em vừa sai ${w.total - w.correct} câu ở ${w.no || 'một bài'} (${name}).` : '' });
    } else {
      // Dạng bài có nhiều câu sai nhất.
      const tally = {};
      lesson.items.forEach((it) => { if (!isCorrect(it, attempt.answers[it.id]) && it.group) tally[it.group] = (tally[it.group] || 0) + 1; });
      const gid = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
      const g = gid ? CXm.groupOf(lesson, { group: gid }) : null;
      const no = g ? CXm.groupNo((lesson.ncAll || lesson).groups, g.id) : 0;
      const proof = lesson.items.some((it) => it.type === 'order' || it.figure);
      opts = Object.assign(opts, {
        where: 'nang-cao', proof, weak: g ? g.title.toLowerCase() : '',
        title: g ? `Bí ở Dạng ${no}? Hỏi Gia sư AI` : 'Hỏi Gia sư AI khi em bí',
        text: g ? `Gia sư AI sẽ dẫn em tự tìm ra cách làm dạng "${g.title}", từng bước một, không giải hộ.` : 'Gia sư AI sẽ dẫn em tự tìm ra cách làm, từng bước một, không giải hộ.',
      });
    }
    const card = giaSuCard(opts);
    if (card) box.append(card);
  }

  box.hidden = false;
  if (stars === 3 && !reducedMotion() && window.VungProgressUI && window.VungProgressUI.confetti) {
    const cv = el('canvas', { class: 'lr-confetti', 'aria-hidden': 'true' });
    box.prepend(cv);
    window.VungProgressUI.confetti(cv);
    setTimeout(() => { try { cv.remove(); } catch (e) { /* bỏ qua */ } }, 6500);
  }
  box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
}

function updateScore(lesson, attempt) {
  const box = document.getElementById('score');
  box.replaceChildren();

  if (!attempt.submitted) {
    const unanswered = lesson.items.filter((i) => isEmpty(attempt.answers[i.id])).length;
    box.append(el('span', { class: 'meta' },
      `Còn ${unanswered} câu chưa trả lời. Câu chưa làm sẽ tính là sai khi nộp bài.`));
    return;
  }

  let total = 0;
  let correct = 0;
  const wrong = [];
  attempt.questions.forEach((itemIndex, idx) => {
    const item = lesson.items[itemIndex];
    total += 1;
    if (isCorrect(item, attempt.answers[item.id])) {
      correct += 1;
    } else {
      wrong.push({ no: idx + 1, answer: correctText(item) });
    }
  });
  box.append(el('p', { class: 'score-total' }, el('b', {}, `${correct}/${total}`), ' câu đúng'));
  if (window.VungProgress) {
    const P = window.VungProgress;
    box.append(el('p', { class: 'score-total' }, 'Điểm: ', el('b', {}, `${P.score10(correct, total)}/10`), ` · +${P.points(correct, total)} điểm thưởng`));
  }
  if (wrong.length > 0) {
    const list = el('ul', { class: 'wrong-list' });
    for (const w of wrong) {
      list.append(el('li', {}, mt(`Câu ${w.no}: Đáp án đúng là ${w.answer}`)));
    }
    box.append(list);
  }
}

function showOnly(id) {
  for (const sec of ['launch', 'subjects', 'home', 'lesson', 'exam', 'games', 'game', 'national', 'aiwork', 'giasu', 'hmds', 'lctgs', 'rgs', 'cds', 'tuduy', 'examprep', 'thpt', 'purchase', 'review', 'report', 'parent-view', 'seller', 'empty']) {
    document.getElementById(sec).hidden = sec !== id;
  }
}

// Biểu tượng ổ khoá cho bài cần bản quyền.
const LOCK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

// Tách "Bài 12. Tên bài" thành số bài và tên bài để hiển thị theo cột.
function splitLessonTitle(title) {
  const m = /^(Bài|Unit) (\d+)\.\s*(.*)$/.exec(title);
  return m ? { no: `${m[1]} ${m[2]}`, name: m[3] } : { no: '', name: title };
}

// Màn hình chính: danh sách chương và bài theo mục lục của môn.
function renderHome(manifest, subject) {
  const home = document.getElementById('home');
  const back = el('button', { class: 'back-link', type: 'button' }, '← Chọn môn');
  back.addEventListener('click', () => showSubjects(currentGrade));

  let total = 0;
  let locked = 0;
  for (const book of manifest.books) for (const c of book.chapters) for (const l of c.lessons) {
    if (!l.file) continue;
    total += 1;
    if (l.locked) locked += 1;
  }
  const head = el('header', { class: 'screen-head' });
  const homeTitle = el('h1', { class: 'subj-title' }, SUBJECT_LABELS[subject] || 'Chọn bài học');
  paintSubject(homeTitle, subject, true);
  paintSubject(home, subject, false);
  head.append(
    el('p', { class: 'screen-kicker' }, `Lớp ${currentGrade}`),
    homeTitle,
    el('p', { class: 'screen-sub' }, locked > 0
      ? `${total} bài. Bạn đang dùng thử: 2 bài đầu mở sẵn, các bài có ổ khoá cần kích hoạt bản quyền.`
      : `${total} bài. Chọn một bài để học lý thuyết và luyện tập.`),
  );
  // Trò chơi chỉ dành cho bản đã kích hoạt; bản dùng thử thì hiện ổ khoá.
  const gamesBtn = el('button', { class: 'games-entry', type: 'button' }, 'Trò chơi');
  const gamesOpen = subjectLicensed(lastLicense, subject);
  if (!gamesOpen) {
    gamesBtn.classList.add('locked');
    const lock = el('span', { class: 'games-lock', 'aria-hidden': 'true' });
    lock.innerHTML = LOCK_SVG;
    gamesBtn.append(lock);
    gamesBtn.setAttribute('aria-label', 'Trò chơi (cần bản quyền)');
  }
  gamesBtn.addEventListener('click', () => {
    if (!subjectLicensed(lastLicense, subject)) {
      if (lastLicense.status === 'ok') window.VungDialog.alert('Khoá hiện tại không bao gồm môn/lớp này. Trò chơi của môn này cần khoá riêng.', { title: 'Trò chơi chưa mở' });
      else askParentToBuy('Trò chơi mở khi đã mua khóa. Bản dùng thử có bài học, em học thử các bài mở sẵn trước nhé.', 'Trò chơi chưa mở');
      return;
    }
    window.VungGames.open({
      subject,
      label: SUBJECT_LABELS[subject] || '',
      kicker: `Lớp ${currentGrade}`,
      manifest: manifestCache[subject],
      onBack: () => renderHome(manifestCache[subject], subject),
    });
  });
  head.append(gamesBtn);
  home.replaceChildren(back, head);
  home.setAttribute('data-subj-id', subject);
  head.insertBefore(el('div', { class: 'lesson-progress', hidden: '' }), gamesBtn);

  // Bài nâng cao nằm ngay cuối từng chương (ô Bài nâng cao), không gom thành phần riêng ở cuối danh mục.
  const CXm = window.VungChapterExtras;
  const extrasOf = {};
  if (CXm) CXm.chapters(manifest, subject).forEach((c) => { extrasOf[c.book + '|' + c.title] = c; });
  for (const book of manifest.books) {
    const advanced = book.title === 'Bài tập nâng cao';
    if (advanced && CXm) continue;
    const part = el('section', { class: 'book' + (advanced ? ' book-advanced' : '') });
    part.append(el('h2', { class: 'book-title' }, book.title));
    if (advanced) part.append(el('p', { class: 'screen-sub' }, 'Các câu khó gom theo chương, dành cho bạn muốn thử sức thêm.'));
    for (const chapter of book.chapters) {
      const block = el('div', { class: 'chapter' });
      if (!advanced) block.append(el('h3', {}, chapter.title));
      if (chapter.lessons.length === 0) {
        block.append(el('p', { class: 'meta' }, el('span', { class: 'soon-tag' }, 'Sắp có')));
        part.append(block);
        continue;
      }
      const list = el('ul', { class: 'lesson-list' });
      for (const lesson of chapter.lessons) {
        const li = el('li');
        const { no, name } = splitLessonTitle(lesson.title);
        if (lesson.file) {
          const btn = el('button', { class: 'lesson-row' + (lesson.locked ? ' locked' : ''), type: 'button' });
          btn.append(el('span', { class: 'lesson-no' }, no), el('span', { class: 'lesson-name' }, name));
          if (lesson.locked) {
            const lock = el('span', { class: 'lesson-lock', title: 'Cần bản quyền' });
            lock.innerHTML = LOCK_SVG;
            btn.append(lock);
            btn.setAttribute('aria-label', `${lesson.title} (cần bản quyền)`);
          }
          if (!lesson.locked && (lesson.mode || 'practice') === 'practice') {
            btn.dataset.lessonId = subject + '/' + lesson.file;
            btn.append(el('span', { class: 'lesson-mark', hidden: '' }));
          }
          // Đường dẫn trong mục lục tính từ thư mục môn, còn bộ nạp tính từ content/.
          btn.addEventListener('click', () => (lesson.locked ? showLockedNotice() : openLesson(subject + '/' + lesson.file, lesson.mode || 'practice')));
          li.append(btn);
        } else {
          const row = el('span', { class: 'lesson-row pending' });
          row.append(el('span', { class: 'lesson-no' }, no), el('span', { class: 'lesson-name' }, name), el('span', { class: 'lesson-tag soon-tag' }, 'Sắp có'));
          li.append(row);
        }
        list.append(li);
      }
      block.append(list);
      const ex = extrasOf[book.title + '|' + chapter.title];
      if (ex) { const tiles = chapterTiles(ex, subject); if (tiles) block.append(tiles); }
      part.append(block);
    }
    home.append(part);
  }
  markLessons();
  showOnly('home');
  window.scrollTo(0, 0);
}

// Cuối mỗi chương: ô Ôn tập chương và ô Bài nâng cao (xem chapter-extras.js). Thẻ Gia sư AI do markLessons đặt
// dưới chương đang học. Trả về null nếu chương chưa có bài luyện tập nào.
function chapterTiles(ex, subject) {
  const CXm = window.VungChapterExtras;
  if (!CXm || !ex.lessons.length) return null;
  const box = el('div', { class: 'chapter-extras', 'data-chapter': ex.id });
  const tiles = el('div', { class: 'cx-tiles' });
  if (ex.lessons.length >= 2) {
    const first = ex.lessons[0].no || ''; const last = ex.lessons[ex.lessons.length - 1].no || '';
    const t = el('button', { type: 'button', class: 'cx-tile cx-review' + (ex.reviewLocked ? ' locked' : '') });
    t.dataset.reviewId = ex.reviewPath;
    t.append(
      el('span', { class: 'cx-head' }, el('span', { class: 'cx-ico', 'aria-hidden': 'true' }, '↺'), el('span', { class: 'cx-name' }, 'Ôn tập chương'), el('span', { class: 'cx-mark', hidden: '' })),
      el('span', { class: 'cx-text' }, `Tối đa ${CXm.REVIEW_SIZE} câu trộn từ ${first && last ? `${first} đến ${last}` : 'các bài của chương'}, chia lượt khoảng ${CXm.REVIEW_ROUND} câu, chỉ ra bài nào còn yếu; làm xong có thể đổi đề khác.`),
      el('span', { class: 'cx-chips' }, el('span', { class: 'cx-chip' }, 'Biết'), el('span', { class: 'cx-chip' }, 'Hiểu'), el('span', { class: 'cx-chip' }, 'Vận dụng'), el('span', { class: 'cx-chip cx-after', hidden: '' }, last ? `Nên làm sau ${last}` : '')),
    );
    if (ex.reviewLocked) { const lock = el('span', { class: 'lesson-lock', title: 'Cần bản quyền' }); lock.innerHTML = LOCK_SVG; t.querySelector('.cx-head').append(lock); }
    t.setAttribute('aria-label', `Ôn tập chương: ${ex.title}` + (ex.reviewLocked ? ' (cần bản quyền)' : ''));
    t.addEventListener('click', () => (ex.reviewLocked ? showLockedNotice() : openLesson(ex.reviewPath, 'practice')));
    tiles.append(t);
  }
  if (ex.nc) {
    const nc = ex.nc;
    const names = CXm.tierNames(currentGrade);
    const t = el('button', { type: 'button', class: 'cx-tile cx-nc' + (nc.locked ? ' locked' : '') });
    t.dataset.ncId = nc.relPath;
    if (nc.tiers) t.dataset.tiers = nc.tiers.join(',');
    const text = nc.tiers
      ? `${nc.groups ? nc.groups + ' dạng bài, ' : ''}3 mức khó: ${names.join(', ')}.`
      : 'Các câu khó của chương, gom theo bài đã học.';
    const chips = el('span', { class: 'cx-chips' });
    if (nc.tiers) nc.tiers.forEach((n, i) => { if (n) chips.append(el('span', { class: 'cx-chip', 'data-tier': String(i + 1) }, `Mức ${i + 1}`)); });
    t.append(el('span', { class: 'cx-head' }, el('span', { class: 'cx-ico', 'aria-hidden': 'true' }, '▲'), el('span', { class: 'cx-name' }, 'Bài nâng cao'), el('span', { class: 'cx-mark', hidden: '' })),
      el('span', { class: 'cx-text' }, text), chips);
    if (nc.locked) { const lock = el('span', { class: 'lesson-lock', title: 'Cần bản quyền' }); lock.innerHTML = LOCK_SVG; t.querySelector('.cx-head').append(lock); }
    t.setAttribute('aria-label', `Bài nâng cao: ${ex.title}` + (nc.locked ? ' (cần bản quyền)' : ''));
    t.addEventListener('click', () => {
      if (nc.locked) { showLockedNotice(); return; }
      openLesson(nc.tiers ? CXm.tierPath(nc.relPath, nextTier(nc)) : nc.relPath, 'practice');
    });
    tiles.append(t);
  }
  if (!tiles.childElementCount) return null;
  box.append(tiles);
  return box;
}

// Mức nên làm tiếp của Bài nâng cao: mức đầu tiên chưa đạt (đã đạt cả thì mức 1).
function nextTier(nc) {
  const P = window.VungProgress; const CXm = window.VungChapterExtras;
  let st = {};
  try { st = P ? P.lessonStatus(P.load(window.localStorage)) : {}; } catch (e) { st = {}; }
  for (let i = 0; i < 3; i++) if (nc.tiers[i] && !(st[CXm.tierPath(nc.relPath, i + 1)] || {}).done) return i + 1;
  return 1;
}

// Khóa Gia sư AI đã mua chưa.
function giaSuOwned() {
  return !!(lastLicense && lastLicense.status === 'ok' && Array.isArray(lastLicense.courses) && lastLicense.courses.includes('gia-su-ai'));
}
// Mở khóa Gia sư AI từ thẻ cuối chương: đã mua thì vào thẳng bài Tự tìm lỗ hổng kiến thức; "Quay lại" về đúng chỗ vừa bấm.
function openGiaSuFrom(back, start) {
  document.getElementById('breadcrumb').textContent = '';
  window.GiaSuAi.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: back,
    exitLabel: '← Quay lại bài học',
    start: start || null,
  });
  showOnly('giasu');
}
// Thẻ Gia sư AI (lớp 7 trở lên). o: { subject, grade, chapter, weak, weakNote, where, title, text, showPrompt, proof, back }.
function giaSuCard(o) {
  const CXm = window.VungChapterExtras;
  if (!CXm || !window.GiaSuAi || !CXm.aiAllowed(o.grade)) return null;
  const ch = CXm.splitChapter(o.chapter);
  const prompt = CXm.aiPrompt({ grade: o.grade, subjectLabel: (SUBJECT_LABELS[o.subject] || '').toLowerCase(), chapter: o.chapter, weak: o.weak, where: o.where, proof: o.proof });
  return CXm.aiCard({
    h: el, grade: o.grade, owned: giaSuOwned(),
    title: o.title || `Đào sâu ${ch.short} với Gia sư AI`,
    text: o.text || ((o.weakNote ? o.weakNote + ' ' : '') + 'Gia sư AI sẽ hỏi em từng câu ngắn để tìm đúng chỗ chưa hiểu, không giải hộ.'),
    prompt, showPrompt: !!o.showPrompt,
    onOpen: () => openGiaSuFrom(o.back, 'bai5'),
    onTry: () => openGiaSuFrom(o.back, null),
    onBuy: () => showPurchase('gia-su-ai'),
  });
}

// Chương chứa bài (để tính huy hiệu Xong chương): khóa chương và danh sách bài luyện tập của chương.
// Chương có bài còn khóa hoặc thuộc phần Bài tập nâng cao thì không tính.
function chapterOf(relPath) {
  const subject = String(relPath).split('/')[0];
  const m = manifestCache[subject];
  if (!m) return {};
  for (const book of m.books || []) {
    if (book.title === 'Bài tập nâng cao') continue;
    for (const c of book.chapters || []) {
      const ids = (c.lessons || []).filter((l) => l.file && (l.mode || 'practice') === 'practice').map((l) => subject + '/' + l.file);
      if (!ids.includes(relPath)) continue;
      if ((c.lessons || []).some((l) => l.locked)) return {};
      return { chapterKey: subject + '|' + c.title, chapterLessons: ids };
    }
  }
  return {};
}

// Màu và biểu tượng riêng của từng môn: tô biến --subj (màu nét) và --subj-bg (màu nền) cho phần tử; withIcon thì thêm biểu tượng ở đầu.
function paintSubject(node, subject, withIcon) {
  const I = window.NL_ICONS;
  const c = I && I.subjectColor ? I.subjectColor(subject) : null;
  if (!node) return;
  if (!c) { node.style.removeProperty('--subj'); node.style.removeProperty('--subj-bg'); node.removeAttribute('data-subj'); return; }
  node.style.setProperty('--subj', c.ink);
  node.style.setProperty('--subj-bg', c.bg);
  node.setAttribute('data-subj', I.subjectKey(subject));
  if (withIcon && !node.querySelector(':scope > .ico-badge')) {
    const b = I.badge('subject', subject);
    if (b) { b.classList.add('subj-ico'); node.prepend(b); }
  }
}

// Đánh dấu kết quả trên danh mục bài: ✓ và điểm cho bài đã đạt, điểm màu cam cho bài chưa đạt,
// "Học tiếp" cho bài đầu tiên chưa làm. Gọi lại khi quay về danh mục để cập nhật mà không mất vị trí cuộn.
function markLessons() {
  const home = document.getElementById('home');
  const P = window.VungProgress;
  if (!home || !P) return;
  let status = {};
  let partial = {};
  try { const d = P.load(window.localStorage); status = P.lessonStatus(d); partial = P.roundProgress ? P.roundProgress(d) : {}; } catch (e) { status = {}; }
  const rows = Array.from(home.querySelectorAll('.lesson-row[data-lesson-id]'));
  let done = 0; let tried = 0; let nextSet = false;
  rows.forEach((btn) => {
    const mark = btn.querySelector('.lesson-mark');
    const st = status[btn.dataset.lessonId];
    const name = btn.querySelector('.lesson-name');
    const label = (btn.querySelector('.lesson-no').textContent + ' ' + (name ? name.textContent : '')).trim();
    btn.classList.remove('is-done', 'is-try', 'is-next');
    mark.className = 'lesson-mark';
    mark.hidden = false;
    if (st) {
      tried += 1;
      const score = viNumber(P.score10(st.bestCorrect, st.bestTotal));
      if (st.done) {
        done += 1;
        btn.classList.add('is-done');
        mark.classList.add('done');
        mark.textContent = `✓ ${score}/10`;
        btn.setAttribute('aria-label', `${label}, đã đạt ${score} trên 10`);
      } else {
        btn.classList.add('is-try');
        mark.classList.add('try');
        mark.textContent = `${score}/10`;
        btn.setAttribute('aria-label', `${label}, chưa đạt, điểm cao nhất ${score} trên 10`);
      }
      mark.title = st.tries > 1 ? `Đã làm ${st.tries} lần, điểm cao nhất ${score}/10` : `Điểm ${score}/10`;
    } else if (partial[btn.dataset.lessonId]) {
      // Bài chia lượt đang làm dở: hiện số lượt đã làm, đây là bài nên học tiếp.
      const rp = partial[btn.dataset.lessonId];
      nextSet = true;
      btn.classList.add('is-next');
      mark.classList.add('next');
      mark.textContent = `Lượt ${rp.done}/${rp.rounds}`;
      mark.title = `Đã làm ${rp.done} trên ${rp.rounds} lượt`;
      btn.setAttribute('aria-label', `${label}, đã làm ${rp.done} trên ${rp.rounds} lượt, học tiếp`);
    } else if (!nextSet) {
      nextSet = true;
      btn.classList.add('is-next');
      mark.classList.add('next');
      mark.textContent = 'Học tiếp';
      mark.title = '';
      btn.setAttribute('aria-label', `${label}, bài nên học tiếp`);
    } else {
      mark.hidden = true;
      mark.textContent = '';
      btn.removeAttribute('aria-label');
    }
  });
  markChapterExtras(home, status);
  const summary = home.querySelector('.lesson-progress');
  if (!summary) return;
  if (!tried || !rows.length) { summary.hidden = true; summary.replaceChildren(); return; }
  const pct = Math.round((100 * done) / rows.length);
  const bar = el('div', { class: 'lp-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(rows.length), 'aria-valuenow': String(done), 'aria-label': 'Số bài đã đạt' });
  const fill = el('span');
  fill.style.width = pct + '%';
  bar.append(fill);
  const left = tried - done;
  summary.replaceChildren(
    el('p', { class: 'lp-text' }, el('b', {}, `Đã đạt ${done}/${rows.length} bài`), left > 0 ? ` · ${left} bài chưa đạt, làm lại để lấy dấu ✓` : ''),
    bar,
  );
  summary.hidden = false;
}

// Điểm trên ô Ôn tập chương và Bài nâng cao, nhãn "Nên làm sau Bài …", và thẻ Gia sư AI dưới chương đang học
// (chương có bài "Học tiếp"; học hết rồi thì chương có bài chưa đạt gần nhất).
function markChapterExtras(home, status) {
  const CXm = window.VungChapterExtras;
  if (!CXm) return;
  const subject = home.getAttribute('data-subj-id');
  home.querySelectorAll('.cx-ai-slot').forEach((n) => n.remove());
  const blocks = Array.from(home.querySelectorAll('.chapter-extras'));
  const scoreText = (st) => `${viNumber(window.VungProgress.score10(st.bestCorrect, st.bestTotal))}/10`;
  blocks.forEach((box) => {
    const chapterEl = box.parentElement;
    const rows = Array.from(chapterEl.querySelectorAll('.lesson-row[data-lesson-id]'));
    const allDone = rows.length && rows.every((r) => (status[r.dataset.lessonId] || {}).done);
    const rv = box.querySelector('.cx-review');
    if (rv) {
      const st = status[rv.dataset.reviewId];
      const mark = rv.querySelector('.cx-mark');
      mark.hidden = !st;
      mark.className = 'cx-mark' + (st ? (st.done ? ' done' : ' try') : '');
      mark.textContent = st ? (st.done ? '✓ ' : '') + scoreText(st) : '';
      const after = rv.querySelector('.cx-after');
      if (after) after.hidden = !!st || allDone;
    }
    const nc = box.querySelector('.cx-nc');
    if (nc) {
      if (nc.dataset.tiers) {
        nc.querySelectorAll('.cx-chip[data-tier]').forEach((chip) => {
          const k = Number(chip.dataset.tier);
          const st = status[CXm.tierPath(nc.dataset.ncId, k)];
          chip.className = 'cx-chip' + (st ? (st.done ? ' ok' : ' try') : '');
          chip.textContent = `Mức ${k}` + (st ? `: ${st.bestCorrect}/${st.bestTotal}` : '');
        });
      } else {
        const st = status[nc.dataset.ncId];
        const mark = nc.querySelector('.cx-mark');
        mark.hidden = !st;
        mark.className = 'cx-mark' + (st ? (st.done ? ' done' : ' try') : '');
        mark.textContent = st ? (st.done ? '✓ ' : '') + scoreText(st) : '';
      }
    }
  });
  // Thẻ Gia sư AI: một thẻ duy nhất, dưới chương đang học.
  if (!subject || !CXm.aiAllowed(currentGrade)) return;
  const next = home.querySelector('.lesson-row.is-next');
  let target = next ? next.closest('.chapter') : null;
  if (!target) {
    const tried = Array.from(home.querySelectorAll('.lesson-row.is-try'));
    target = tried.length ? tried[tried.length - 1].closest('.chapter') : null;
  }
  const box = target ? target.querySelector('.chapter-extras') : null;
  if (!box) return;
  const ex = CXm.findChapter(manifestCache[subject], subject, box.dataset.chapter);
  if (!ex) return;
  // Bài yếu nhất của chương: điểm cao nhất thấp nhất trong các bài đã làm mà chưa đạt.
  let weak = null;
  ex.lessons.forEach((l) => {
    const st = status[l.relPath];
    if (!st || st.done) return;
    const pct = st.bestTotal ? st.bestCorrect / st.bestTotal : 0;
    if (!weak || pct < weak.pct) weak = { l, st, pct };
  });
  const name = weak ? (splitLessonTitle(weak.l.title).name || weak.l.title) : '';
  const card = giaSuCard({
    subject, grade: currentGrade, chapter: ex.title, where: 'home',
    weak: name || '',
    weakNote: weak ? `${weak.l.no || 'Một bài'} (${name}) em mới đạt ${scoreText(weak.st)}.` : '',
    back: () => { markLessons(); showOnly('home'); },
  });
  if (card) box.append(el('div', { class: 'cx-ai-slot' }, card));
}

// Chế độ hiển thị: luyện tập (có lý thuyết và chấm điểm), ôn tập tự luận, hoặc hướng dẫn giải.
function setSections(mode) {
  const practice = mode === 'practice';
  hideLessonResult();
  document.getElementById('sec-theory').hidden = !practice;
  if (!practice) document.getElementById('sec-advanced').hidden = true;
  document.getElementById('sec-examples').hidden = !practice;
  if (!practice) { document.getElementById('sec-english-top').hidden = true; document.getElementById('sec-english-bottom').hidden = true; }
  document.getElementById('score').hidden = !practice;
  document.getElementById('sec-actions').hidden = !practice;
  if (!practice) {
    quizRun = null;
    const nav = document.getElementById('round-nav'); if (nav) { nav.hidden = true; nav.replaceChildren(); }
    const qp = document.getElementById('quiz-progress'); if (qp) qp.hidden = true;
  }
  document.getElementById('quiz-heading').textContent = {
    practice: 'Luyện tập',
    review: 'Câu hỏi ôn tập tự luận',
    solutions: 'Hướng dẫn giải',
  }[mode];
}

// Ôn tập tự luận: chỉ hiện đề; ở chế độ hướng dẫn giải thì hiện thêm các bước và đáp số.
function renderEssays(lesson, mode) {
  const box = document.getElementById('quiz');
  box.replaceChildren();
  lesson.questions.forEach((q, idx) => {
    const card = el('div', { class: 'question essay', 'data-id': q.id });
    card.append(el('div', { class: 'stem' }, mt(`${idx + 1}. ${q.stem}`)));
    if (q.figureSvg) card.append(figureNode(q.figureSvg, `Hình minh họa câu ${idx + 1}`));
    if (mode === 'solutions') {
      const steps = el('ol');
      q.steps.forEach((s) => steps.append(el('li', {}, mt(s))));
      card.append(steps);
      card.append(el('p', { class: 'answer' }, mt(`Đáp số: ${q.answer}`)));
    }
    box.append(card);
  });
}

// Một lượt luyện tập của bài. onlyIds: chỉ làm lại các câu này (nút "Làm lại câu sai"), giữ nguyên lý thuyết và ví dụ đang hiện.
// Lượt làm lại vẫn được ghi vào nhật ký (không phải lần làm đầu nên không tính huy hiệu).
// Bài dài (từ 16 câu) chia thành các lượt khoảng 10 câu: opts.round chọn lượt (mặc định lượt nên làm tiếp), opts.keep giữ nguyên lý thuyết đang hiện.
function lessonRounds(lesson) {
  const LR = window.VungLessonResult;
  return LR && LR.splitRounds ? LR.splitRounds(lesson.items, LEVEL_ORDER) : [lesson.items.map((_, i) => i)];
}
function roundResults(relPath, count) {
  const P = window.VungProgress;
  try {
    if (!P || !P.roundStatus) return new Array(count).fill(null);
    const data = P.load(window.localStorage);
    // Ôn tập chương: chỉ tính các lượt của đề đang làm (đề mới thì các lượt bắt đầu lại).
    const CXm = window.VungChapterExtras;
    const virt = CXm ? CXm.parsePath(relPath) : null;
    if (virt && virt.kind === 'review') {
      const since = (reviewSets()[relPath] || {}).since || 0;
      return P.roundStatus({ attempts: data.attempts.filter((a) => a && a.t >= since), goals: data.goals }, relPath, count);
    }
    return P.roundStatus(data, relPath, count);
  } catch (e) { return new Array(count).fill(null); }
}
function startPractice(lesson, relPath, onlyIds, opts) {
  opts = opts || {};
  const CXm = window.VungChapterExtras;
  const tiered = !!(CXm && CXm.hasTiers(lesson));
  const review = lesson.kind === 'chapter-review';
  // Từng mức Bài nâng cao đã ngắn, không chia lượt; Ôn tập chương chia lượt liên tiếp khoảng 10 câu.
  const rounds = tiered ? [lesson.items.map((_, i) => i)] : review ? CXm.reviewRounds(lesson.items.length) : lessonRounds(lesson);
  let round = null;
  if (rounds.length > 1) {
    const LR = window.VungLessonResult;
    round = Number.isInteger(opts.round) && opts.round >= 0 && opts.round < rounds.length ? opts.round : LR.pickRound(roundResults(relPath, rounds.length));
  }
  const pool = round === null ? lesson.items : rounds[round].map((i) => lesson.items[i]);
  const run = Object.assign({}, lesson, { items: onlyIds ? pool.filter((it) => onlyIds.includes(it.id)) : pool });
  const how = 'Bấm "Kiểm tra" dưới mỗi câu để biết đúng sai ngay, làm xong bấm "Kiểm tra toàn bài" để xem kết quả.';
  const tierName = tiered && lesson.tier ? CXm.tierNames(lesson.grade)[lesson.tier - 1] : '';
  document.getElementById('lesson-meta').textContent = onlyIds
    ? `Làm lại ${run.items.length} câu sai. ${how}`
    : review
      ? `Đề số ${lesson.set || 1}: ${lesson.items.length} câu trộn từ ${(lesson.sources || []).length} bài của chương${rounds.length > 1 ? `, chia thành ${rounds.length} lượt` : ''}. Mỗi câu ghi rõ thuộc bài nào để em biết cần ôn lại chỗ nào. ${how}`
    : tiered
      ? `Mức ${lesson.tier} · ${tierName}: ${lesson.items.length} câu, chia theo dạng bài. Dành cho em muốn thử sức thêm, nên làm Ôn tập chương trước.`
    : round === null
      ? `Sách ${lesson.bookSeries}. ${lesson.items.length} câu luyện tập. ${how}`
      : `Sách ${lesson.bookSeries}. ${lesson.items.length} câu luyện tập, chia thành ${rounds.length} lượt ngắn. ${how}`;
  setSections('practice');
  const attempt = newAttempt(run);
  attempt.meta = { subject: lesson.subject, grade: lesson.grade, lessonId: relPath, lesson: lesson.lesson, chapter: lesson.chapter };
  Object.assign(attempt.meta, chapterOf(relPath));
  if (onlyIds) attempt.meta.part = true;
  if (tiered) {
    attempt.questions = CXm.orderByGroup(run, attempt.questions);
    const full = lesson.ncAll || lesson;
    const base = relPath.replace(/#m\d$/, '');
    const counts = CXm.tierCounts(full);
    attempt.meta.lesson = `Bài nâng cao ${CXm.splitChapter(lesson.chapter).short} · Mức ${lesson.tier}`;
    attempt.meta.ncKey = base;
    attempt.meta.ncTiers = counts.map((n, i) => (n ? CXm.tierPath(base, i + 1) : null)).filter(Boolean);
  }
  if (round !== null) { attempt.meta.round = round; attempt.meta.rounds = rounds.length; attempt.round = round; attempt.rounds = rounds.length; }
  attempt.full = lesson;
  attempt.relPath = relPath;
  if (!onlyIds && !opts.keep) {
    renderTheory(lesson);
    if (window.NL_ENGLISH && window.NL_ENGLISH.render) {
      window.NL_ENGLISH.render(lesson, { top: document.getElementById('sec-english-top'), bottom: document.getElementById('sec-english-bottom') });
    }
    renderExamples(lesson);
  }
  if (tiered) renderTierTabs(lesson, relPath);
  else if (review) { renderRoundNav(lesson, relPath, rounds.length, round, !!onlyIds); renderReviewSources(lesson, relPath); }
  else renderRoundNav(lesson, relPath, rounds.length, round, !!onlyIds);
  if (tiered || review) {
    // Không có lý thuyết, ví dụ riêng: mỗi dạng bài có thẻ "Cách làm", mỗi câu ôn tập ghi rõ bài gốc.
    document.getElementById('sec-theory').hidden = true;
    document.getElementById('sec-examples').hidden = true;
  }
  renderQuiz(run, attempt);

  const submit = document.getElementById('btn-submit');
  submit.disabled = false;
  submit.onclick = () => submitAll(run, attempt);
  updateScore(run, attempt);
  quizRun = { lesson: run, attempt };
  updateQuizProgress();
}

// Bài nâng cao: hàng chọn mức (Mức 1 · Vận dụng cao (6 câu) …). Mức nào cũng mở, điểm từng mức lưu riêng.
function renderTierTabs(lesson, relPath) {
  const CXm = window.VungChapterExtras;
  const nav = document.getElementById('round-nav');
  if (!nav) return;
  const full = lesson.ncAll || lesson;
  const base = relPath.replace(/#m\d$/, '');
  const counts = CXm.tierCounts(full);
  const names = CXm.tierNames(full.grade);
  const P = window.VungProgress;
  let st = {};
  try { st = P ? P.lessonStatus(P.load(window.localStorage)) : {}; } catch (e) { st = {}; }
  const row = el('div', { class: 'tier-tabs', role: 'group', 'aria-label': 'Chọn mức' });
  counts.forEach((n, i) => {
    if (!n) return;
    const k = i + 1;
    const r = st[CXm.tierPath(base, k)];
    const b = el('button', { type: 'button', class: 'tier-tab' + (k === lesson.tier ? ' on' : '') + (r && r.done ? ' ok' : '') },
      `Mức ${k} · ${names[i]} (${n} câu)`, r && r.done ? ' ✓' : '');
    if (k === lesson.tier) b.setAttribute('aria-current', 'step');
    b.addEventListener('click', () => { if (k !== lesson.tier) openLesson(CXm.tierPath(base, k), 'practice', lessonBack); });
    row.append(b);
  });
  const other = el('button', { type: 'button', class: 'ghost small review-new' }, 'Làm đề khác');
  other.title = 'Chọn đề ôn tập mới, ưu tiên câu em chưa gặp';
  other.addEventListener('click', () => newReviewSet(relPath));
  nav.prepend(el('div', { class: 'src-row' }, row, other));
  nav.hidden = false;
}

// Ôn tập chương: dòng các bài trong chương kèm điểm hiện có (Bài 6 ✓ · Bài 7 6,5 · Bài 9).
function renderReviewSources(lesson, relPath) {
  const nav = document.getElementById('round-nav');
  if (!nav) return;
  const P = window.VungProgress;
  let st = {};
  try { st = P ? P.lessonStatus(P.load(window.localStorage)) : {}; } catch (e) { st = {}; }
  const row = el('div', { class: 'src-chips', 'aria-label': 'Các bài trong chương' });
  (lesson.sources || []).forEach((s) => {
    const r = st[s.relPath];
    const score = r ? viNumber(P.score10(r.bestCorrect, r.bestTotal)) : '';
    row.append(el('span', { class: 'src-chip' + (r ? (r.done ? ' ok' : ' try') : ''), title: s.title }, s.no || s.title, r ? (r.done ? ' ✓' : ` · ${score}`) : ''));
  });
  const other = el('button', { type: 'button', class: 'ghost small review-new' }, 'Làm đề khác');
  other.title = 'Chọn đề ôn tập mới, ưu tiên câu em chưa gặp';
  other.addEventListener('click', () => newReviewSet(relPath));
  nav.prepend(el('div', { class: 'src-row' }, row, other));
  nav.hidden = false;
}

// Hàng chọn lượt của bài chia lượt: "Lượt 1 ✓ · Lượt 2 · …", lượt đang làm được tô đậm.
function renderRoundNav(lesson, relPath, count, current, part) {
  const nav = document.getElementById('round-nav');
  if (!nav) return;
  nav.replaceChildren();
  nav.hidden = count < 2;
  if (count < 2) return;
  const res = roundResults(relPath, count);
  const passed = res.filter((x) => x && x.passed).length;
  nav.append(el('p', { class: 'round-note' }, part
    ? `Đang làm lại câu sai của lượt ${current + 1}.`
    : `${lesson.kind === 'chapter-review' ? `Đề số ${lesson.set || 1}` : 'Bài này'} có ${count} lượt, mỗi lượt khoảng ${Math.ceil(lesson.items.length / count)} câu. Đã đạt ${passed}/${count} lượt.`));
  const row = el('div', { class: 'round-chips', role: 'group', 'aria-label': 'Chọn lượt' });
  for (let i = 0; i < count; i++) {
    const r = res[i];
    const chip = el('button', { type: 'button', class: 'round-chip' + (i === current ? ' on' : '') + (r ? (r.passed ? ' ok' : ' try') : '') },
      `Lượt ${i + 1}`, r ? el('span', { class: 'round-mark' }, r.passed ? ' ✓' : ` ${r.correct}/${r.total}`) : '');
    if (i === current && !part) chip.setAttribute('aria-current', 'step');
    chip.setAttribute('aria-label', `Lượt ${i + 1}` + (r ? (r.passed ? ', đã đạt' : `, đúng ${r.correct} trên ${r.total} câu, chưa đạt`) : ', chưa làm'));
    chip.addEventListener('click', () => {
      startPractice(lesson, relPath, null, { round: i, keep: true });
      const h = document.getElementById('quiz-heading');
      if (h) h.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    row.append(chip);
  }
  nav.append(row);
}

// Thanh "Câu x/y" dính ở đầu màn hình khi cuộn qua phần luyện tập: số câu đã trả lời trong lượt đang làm.
let quizRun = null;
function updateQuizProgress() {
  const bar = document.getElementById('quiz-progress');
  if (!bar) return;
  if (!quizRun || !quizRun.lesson.items.length) { bar.hidden = true; return; }
  const { lesson, attempt } = quizRun;
  const total = lesson.items.length;
  const done = lesson.items.filter((it) => {
    const st = attempt.checked && attempt.checked[it.id];
    return (st && st.done) || !isEmpty(attempt.answers[it.id]);
  }).length;
  const pct = Math.round((100 * done) / total);
  const label = (attempt.rounds ? `Lượt ${attempt.round + 1}/${attempt.rounds} · ` : '') + `Câu ${done}/${total}`;
  const fill = el('span', { class: 'qp-fill' });
  fill.style.width = pct + '%';
  bar.replaceChildren(
    el('span', { class: 'qp-text' }, label),
    el('span', { class: 'qp-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done), 'aria-label': `Đã làm ${done} trên ${total} câu` }, fill),
  );
  if (window.VungSound) bar.append(window.VungSound.toggleButton());
  bar.classList.toggle('done', done === total);
  bar.hidden = !!attempt.submitted;
}

// Mỗi lần mở bài là một lượt làm mới (không khôi phục kết quả cũ).
// Nơi quay về khi bấm "Quay lại" trong bài: mặc định là danh sách bài của môn; mở từ "Bài cần làm lại" thì quay về màn hình đã bấm.
let lessonBack = null;
function leaveLesson() {
  document.getElementById('breadcrumb').textContent = '';
  const back = lessonBack; lessonBack = null;
  if (back) { try { back(); } catch (e) { showLaunch(); } return; }
  markLessons();
  showOnly('home');
}
// Đề Ôn tập chương: nạp các bài luyện tập của chương (bài còn khóa thì không mở được ôn tập) rồi trộn câu.
// Đề Ôn tập chương đang làm của mỗi chương được nhớ lại để làm tiếp các lượt; "Làm đề khác" chọn đề mới,
// ưu tiên câu chưa gặp ở các đề trước. Lưu: đường dẫn ôn tập → { keys, seen, since, set }.
const REVIEW_SETS_KEY = 'vungbai.review-sets.v1';
function reviewSets() {
  try { const v = JSON.parse(window.localStorage.getItem(REVIEW_SETS_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
}
function saveReviewSet(path, rec) {
  try {
    const all = reviewSets();
    all[path] = rec;
    const keys = Object.keys(all);
    if (keys.length > 300) keys.sort((a, b) => (all[a].since || 0) - (all[b].since || 0)).slice(0, keys.length - 300).forEach((k) => { delete all[k]; });
    window.localStorage.setItem(REVIEW_SETS_KEY, JSON.stringify(all));
  } catch (e) { /* không lưu được thì lần sau chọn đề mới */ }
}
async function loadChapterReview(virt, fresh) {
  const CXm = window.VungChapterExtras;
  let manifest = manifestCache[virt.subject];
  if (!manifest) manifest = manifestCache[virt.subject] = await window.vungBai.loadManifest(virt.subject);
  const ch = CXm.findChapter(manifest, virt.subject, virt.chapterId);
  if (!ch) throw new Error('Không tìm thấy chương');
  if (ch.reviewLocked) throw new Error('LOCKED');
  const sources = (await Promise.all(ch.lessons.map((l) => window.vungBai.loadLesson(l.relPath)
    .then((lesson) => ({ relPath: l.relPath, title: l.title, lesson })).catch((e) => { if (String(e && e.message).includes('NOT_DOWNLOADED')) throw e; return null; })))).filter(Boolean);
  const path = CXm.reviewPath(virt.subject, virt.chapterId);
  const prev = reviewSets()[path];
  if (!fresh && prev && Array.isArray(prev.keys) && prev.keys.length) {
    const kept = CXm.buildReview(ch, sources, { keys: prev.keys, set: prev.set || 1 });
    if (kept.items.length && CXm.reviewKeys(kept.items).join('|') === prev.keys.join('|')) { kept.since = prev.since || 0; return kept; }
  }
  // Đề mới: tránh các câu đã gặp; chương đã hết câu mới thì bắt đầu lại từ đầu.
  let seen = new Set(prev && Array.isArray(prev.seen) ? prev.seen : []);
  if (seen.size + Math.min(CXm.REVIEW_SIZE, 10) > CXm.reviewPoolSize(sources)) seen = new Set();
  const set = prev ? (prev.set || 1) + 1 : 1;
  const lesson = CXm.buildReview(ch, sources, { avoid: seen, set });
  if (!lesson.items.length) throw new Error('Chương chưa có câu để ôn');
  const keys = CXm.reviewKeys(lesson.items);
  keys.forEach((k) => seen.add(k));
  lesson.since = Date.now();
  saveReviewSet(path, { keys, seen: Array.from(seen).slice(-800), since: lesson.since, set });
  return lesson;
}
// "Làm đề khác": dựng đề mới cho chương rồi mở ngay.
async function newReviewSet(relPath) {
  const CXm = window.VungChapterExtras;
  const virt = CXm.parsePath(relPath);
  try {
    const lesson = await loadChapterReview(virt, true);
    startPractice(lesson, relPath, null, { round: 0, keep: true });
    const q = document.getElementById('quiz-heading');
    if (q) q.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  } catch (e) {
    if (String(e && e.message).includes('LOCKED')) showLockedNotice();
  }
}
async function openLesson(relPath, mode = 'practice', back = null) {
  lessonBack = typeof back === 'function' ? back : null;
  try {
    const CXm = window.VungChapterExtras;
    const virt = CXm ? CXm.parsePath(relPath) : null;
    let lesson;
    let ncFull = null;
    if (virt && virt.kind === 'review') {
      lesson = await loadChapterReview(virt);
    } else if (virt && virt.kind === 'tier') {
      ncFull = await window.vungBai.loadLesson(virt.file);
      lesson = CXm.hasTiers(ncFull) ? CXm.tierLesson(ncFull, virt.tier) : ncFull;
    } else {
      lesson = await window.vungBai.loadLesson(relPath);
    }
    mathOn = MATH_SUBJECTS.has(lesson.subject);
    paintSubject(document.getElementById('lesson'), relPath.split('/')[0], false);
    document.getElementById('breadcrumb').textContent =
      `Lớp ${lesson.grade} › ${{ anh: 'Tiếng Anh', toan: 'Toán', ly: 'Vật lí', hoa: 'Hoá học', sinh: 'Sinh học', gdktpl: 'Giáo dục KT&PL', 'lich-su': 'Lịch sử', 'dia-li': 'Địa lí' }[lesson.subject] || lesson.subject} › ${lesson.chapter}`;

    if (lesson.kind === 'exam' && window.VungExam) {
      window.VungExam.open(lesson, relPath, leaveLesson);
      return;
    }

    if (lesson.kind === 'review') {
      const view = mode === 'solutions' ? 'solutions' : 'review';
      document.getElementById('lesson-kicker').textContent = lesson.chapter || '';
      document.getElementById('lesson-title').textContent = lesson.title;
      document.getElementById('lesson-meta').textContent =
        view === 'solutions'
          ? `Hướng dẫn giải · ${lesson.questions.length} câu tự luận`
          : `Sách: ${lesson.bookSeries} · ${lesson.questions.length} câu tự luận (không chấm điểm)`;
      setSections(view);
      document.getElementById('theory').replaceChildren();
      document.getElementById('examples').replaceChildren();
      renderEssays(lesson, view);
      showOnly('lesson');
      return;
    }

    const advanced = lesson.book === 'Bài tập nâng cao';
    if (CXm && (advanced || lesson.kind === 'chapter-review')) {
      // Ôn tập chương và Bài nâng cao: "Toán 8 · Chương II", tên chương ngắn gọn.
      const ch = CXm.splitChapter(lesson.chapter);
      document.getElementById('lesson-kicker').textContent = `${SUBJECT_LABELS[relPath.split('/')[0]] || ''} ${lesson.grade} · ${ch.short}`;
      document.getElementById('lesson-title').textContent = lesson.kind === 'chapter-review' ? lesson.lesson : `Bài nâng cao: ${ch.name}`;
    } else {
      document.getElementById('lesson-kicker').textContent = advanced ? '' : (lesson.chapter || '');
      document.getElementById('lesson-title').textContent = lesson.lesson;
    }
    startPractice(lesson, relPath, null, { ncFull });

    showOnly('lesson');
    window.scrollTo(0, 0);
  } catch (err) {
    console.error(err);
    if (err && /LOCKED/.test(String(err.message || err))) { lessonBack = null; showLockedNotice(); return; }
    if (err && String(err.message || err).includes('NOT_DOWNLOADED')) {
      // Khóa đã có bản quyền nhưng nội dung chưa về máy: thử tải ngay và báo khách chờ.
      if (window.vungBai.packsSync) window.vungBai.packsSync().catch(() => {});
      document.getElementById('empty').replaceChildren(el('p', {}, 'Nội dung khóa học này chưa được tải về máy. Phần mềm đang tải; hãy giữ kết nối mạng, đợi tải xong rồi mở lại bài.'));
      showOnly('empty');
      return;
    }
    document.getElementById('empty').replaceChildren(el('p', {}, 'Không mở được bài học này. Hãy quay lại và thử lại; nếu vẫn lỗi, hãy cài lại phần mềm.'));
    showOnly('empty');
  }
}

// Màn hình khởi động: chọn lớp, thông tin bản quyền và khu vực quảng cáo.
// Lớp và môn lấy từ cấu hình sản phẩm (THCS hoặc THPT), nạp khi mở app.
let GRADES = [];
const SUBJECT_BASE = { anh: 'Tiếng Anh', toan: 'Toán', ly: 'Vật lí', hoa: 'Hoá học', sinh: 'Sinh học', gdktpl: 'Giáo dục KT&PL', lichsu: 'Lịch sử', diali: 'Địa lí' };
const GRADE_SUBJECTS = {};
// Giá bản quyền theo lớp, hiển thị dưới mỗi ô lớp.
const GIFT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 7h-2.2A3 3 0 0 0 12 4.6 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1ZM15 5a1 1 0 1 1 0 2h-2.2A2.99 2.99 0 0 1 15 5ZM9 5a1 1 0 0 1 2.2 2H9a1 1 0 0 1 0-2Zm2 15H6v-7h5v7Zm0-9H5V9h6v2Zm2 9v-7h5v7h-5Zm6-9h-6V9h6v2Z"/></svg>';
function giftBadge() { const b = el('span', { class: 'gift-badge', title: 'Tặng kèm', 'aria-label': 'Tặng kèm' }); b.innerHTML = GIFT_SVG; return b; }
const GRADE_PRICE = { 6: '399.000 đ', 7: '399.000 đ', 8: '399.000 đ', 9: '399.000 đ', 10: '449.000 đ', 11: '449.000 đ', 12: '499.000 đ' };
const SUBJECT_LABELS = {};
function applyProduct(product) {
  for (const g of product.grades) GRADE_SUBJECTS[g] = [];
  for (const subject of product.subjects) {
    const grade = Number(subject.match(/(\d+)$/)[1]);
    const base = subject.slice(0, -String(grade).length);
    GRADE_SUBJECTS[grade].push(subject);
    SUBJECT_LABELS[subject] = SUBJECT_BASE[base] || base;
  }
  // Lớp chưa có môn nào hiển thị trước nhưng đánh dấu "Đang biên soạn".
  GRADES = product.grades.map((g) => ({ grade: g, available: GRADE_SUBJECTS[g].length > 0 }));
}
// Mục lục của từng môn, nạp một lần khi mở app.
const manifestCache = {};

function licenseDaysLeft(expiresOn) {
  // Hết hạn vào cuối ngày ghi trong khoá.
  const [y, m, d] = expiresOn.split('-').map(Number);
  const end = new Date(y, m - 1, d, 23, 59, 59);
  return Math.ceil((end - new Date()) / 86400000);
}

const LICENSE_MESSAGES = {
  invalid: 'Khoá không hợp lệ. Hãy kiểm tra lại và dán đủ toàn bộ khoá.',
  'wrong-machine': 'Khoá này được cấp cho thiết bị khác. Nếu bạn đã mua, hãy nhập mã đơn và số điện thoại ở mục "Đã mua ở thiết bị khác" bên dưới để nhận khóa cho thiết bị này.',
  revoked: 'Khóa này đã bị thu hồi. Liên hệ Zalo 0968 646 853 để được hỗ trợ.',
  expired: 'Khoá đã hết hạn. Liên hệ Nam Linh Educenter để gia hạn.',
  clock: 'Đồng hồ máy bị chỉnh lùi. Hãy chỉnh lại đúng ngày giờ.',
};

let lastLicense = { status: 'missing' };

// Khoá chỉ mở môn của đúng các lớp trong khoá (grades = 'all' hoặc danh sách lớp), giống main/license/index.js.
function subjectLicensed(license, subject) {
  if (!license || license.status !== 'ok') return false;
  if (license.grades === 'all') return true;
  const grade = Number(String(subject).match(/(\d+)$/)?.[1]);
  return Array.isArray(license.grades) && license.grades.includes(grade);
}

function gradesText(grades) {
  return grades === 'all' ? 'Tất cả các lớp' : 'Lớp ' + grades.join(', ');
}

function showLockedNotice() {
  askParentToBuy('Bản dùng thử mở sẵn 2 bài đầu của mỗi môn, em học thử các bài đó trước nhé. Muốn học bài này, em nhờ bố mẹ mua khóa.', 'Bài này cần mua khóa');
}

// Hộp báo bài bị khóa: nút "Học bài thử" đóng hộp, nút "Nhờ bố mẹ mua" mở màn hình Mua khóa học.
function askParentToBuy(text, title) {
  // Bản App Store chưa có mua qua Apple: không mời mua (Apple quy định 3.1.1), chỉ báo bài chưa mở.
  if (isAppStore() && !iapReady()) { window.VungDialog.alert('Bài này chưa mở trên thiết bị này. Em học các bài mở sẵn trước nhé.', { title }); return; }
  window.VungDialog.choose(text, {
    title,
    buttons: [{ label: 'Học bài thử', value: 'try' }, { label: 'Nhờ bố mẹ mua', value: 'buy', primary: true }],
    cancelValue: 'try',
  }).then((v) => { if (v === 'buy') showPurchase(); });
}

// Tải nội dung khóa học về máy sau khi kích hoạt: báo tiến độ ở màn hình chọn lớp. Khóa đã tải xong thì học offline được.
let packWasBusy = false;
let packDoneShown = false;
function renderPackStatus(st) {
  const box = document.getElementById('pack-status');
  if (!box || !st || !st.enabled) return;
  const lic = lastLicense && lastLicense.status === 'ok' ? lastLicense : null;
  const owned = lic ? (lic.grades === 'all' ? GRADES.map((g) => g.grade || g) : (lic.grades || [])) : [];
  const lc = lic && Array.isArray(lic.courses) ? lic.courses : [];
  const ownedCourses = (window.NLCourse ? window.NLCourse.PACKED : []).filter((id) => lc.includes(id) || (/^tu-duy-lap-trinh-/.test(id) && lc.includes('tu-duy-lap-trinh')));
  const missing = owned.filter((g) => !(st.grades || []).includes(g)).concat(ownedCourses.filter((id) => !(st.courses || []).includes(id)));
  const retry = el('button', { type: 'button' }, 'Tải lại');
  retry.addEventListener('click', () => { if (window.vungBai.packsSync) window.vungBai.packsSync().catch(() => {}); });
  let msg = null;
  if (st.state === 'downloading') {
    packWasBusy = true; packDoneShown = false; const pc = Math.max(0, Math.min(99, Number(st.percent) || 0));
    const bar = el('div', { class: 'pack-bar' }, el('div', { class: 'pack-bar-fill', style: `width:${pc}%` }));
    msg = [el('b', {}, `Đang tải nội dung khóa học: ${pc}%`), ` (phần ${(st.done || 0) + 1}/${st.total || 1}). Vui lòng giữ kết nối mạng.`, bar];
  } else if (st.state === 'ready' && !packDoneShown && (packWasBusy || st.fresh)) {
    packWasBusy = false; packDoneShown = true; const close = el('button', { type: 'button' }, 'Đóng'); close.addEventListener('click', () => { box.hidden = true; });
    msg = [el('b', {}, 'Đã tải xong nội dung khóa học (100%).'), ' Từ giờ học được cả khi không có mạng. ', close];
  }
  else if ((st.state === 'offline' || st.state === 'error') && missing.length) msg = [el('b', {}, st.state === 'offline' ? 'Chưa tải được nội dung khóa học vì không có mạng.' : (st.error || 'Chưa tải được nội dung khóa học.')), ' Có mạng, phần mềm sẽ tự tải. ', retry];
  if (!msg) { if (st.state !== 'ready' || !packWasBusy) box.hidden = true; return; }
  box.replaceChildren(...msg); box.hidden = false;
}
if (window.vungBai && window.vungBai.onPacks) {
  window.vungBai.onPacks(renderPackStatus);
  window.vungBai.packsStatus().then(renderPackStatus).catch(() => {});
}

// Máy chủ báo khóa bị thu hồi hoặc khôi phục: tải lại để mục lục và các khóa Kỹ năng đổi theo ngay.
if (window.vungBai && window.vungBai.onLicenseChanged) {
  window.vungBai.onLicenseChanged(() => {
    window.VungDialog.alert('Bản quyền trên máy này vừa được cập nhật. Phần mềm sẽ tải lại.', { title: 'Bản quyền đã cập nhật', ok: 'Tải lại' })
      .then(() => window.location.reload());
  });
}

async function refreshLicense() {
  try {
    lastLicense = await window.vungBai.loadLicense();
  } catch {
    lastLicense = { status: 'missing' };
  }
  renderLicense(lastLicense);
  if (window.vungBai.packsStatus) window.vungBai.packsStatus().then(renderPackStatus).catch(() => {});
  // Mục lục có thể đã đổi trạng thái khoá.
  for (const subject of Object.keys(manifestCache)) manifestCache[subject] = await window.vungBai.loadManifest(subject);
}

// Máy sạch (chưa có khóa, chưa dùng thử): mời dùng thử ngay ở màn chính, không bắt phụ huynh đi tìm trong mục Bản quyền.
function startOffer(license) {
  if (!license || license.status !== 'missing' || !window.vungBai || !window.vungBai.startTrial) return null;
  return { stage: 'start', title: 'Dùng thử miễn phí 3 ngày', lines: ['Mở toàn bộ nội dung để con học thử. Chỉ cần họ tên và số điện thoại phụ huynh, cần có mạng.'], buy: 'Dùng thử 3 ngày' };
}
function openTrialForm() {
  const det = document.querySelector('#license-info details');
  if (det) det.open = true;
  const name = document.getElementById('trial-name');
  if (name) { name.scrollIntoView({ block: 'center' }); name.focus(); }
}

// Banner chuyển đổi dùng thử → mua: nhắc trong 3 ngày dùng thử và tổng kết khi hết hạn; bấm "Để sau" thì chỉ ẩn đến hết ngày.
function renderTrialOffer(license) {
  const box = document.getElementById('trial-offer');
  if (!box || !window.TrialOffer) return;
  let attempts = [];
  try { attempts = (window.VungProgress && window.VungProgress.load(window.localStorage).attempts) || []; } catch { attempts = []; }
  const m = window.TrialOffer.message(license, attempts) || startOffer(license);
  const dkey = m ? 'nl-trial-offer-dismiss' : '';
  let dismissed = '';
  try { dismissed = window.localStorage.getItem('nl-trial-offer-dismiss') || ''; } catch { dismissed = ''; }
  // Bản App Store chỉ giữ lời mời dùng thử, không có banner mời mua và ưu đãi giảm giá.
  if (!m || dismissed === window.TrialOffer.dismissKey(m.stage) || (isAppStore() && m.stage !== 'start')) { box.hidden = true; box.replaceChildren(); return; }
  const buy = el('button', { type: 'button', class: 'primary' }, m.buy);
  buy.addEventListener('click', () => { if (m.stage === 'start') openTrialForm(); else showPurchase(); });
  const later = el('button', { type: 'button' }, 'Để sau');
  later.addEventListener('click', () => {
    try { window.localStorage.setItem(dkey, window.TrialOffer.dismissKey(m.stage)); } catch { /* bỏ qua */ }
    box.hidden = true;
  });
  box.className = 'trial-offer trial-' + m.stage;
  box.replaceChildren(el('b', {}, m.title), ...m.lines.map((t) => el('div', {}, t)), el('div', { class: 'trial-actions' }, buy, later));
  box.hidden = false;
  // Hết hạn: hỏi máy chủ xem còn ưu đãi giảm giá 48 giờ không (máy chủ tự quyết định, app chỉ hiển thị).
  if (m.stage === 'ended' && window.vungBai && window.vungBai.trialOffer) {
    window.vungBai.trialOffer().then((r) => {
      const t = r && r.ok ? window.TrialOffer.offerLine(r.data) : null;
      if (t && !box.hidden) box.insertBefore(el('div', { class: 'trial-deal' }, t), box.querySelector('.trial-actions'));
    }).catch(() => {});
  }
}

function renderLicense(license) {
  renderTrialOffer(license);
  const info = document.getElementById('license-info');
  const status = document.getElementById('license-status');
  const children = [];
  const courses = [];
  let termBig;
  let termSmall;
  if (license.status === 'ok') {
    children.push(
      el('div', {}, `Cấp cho: ${license.owner || '—'}`),
      el('div', { class: 'muted' }, `Mã khoá: ${license.id || '—'}`),
    );
    if (license.grades === 'all' || (license.grades || []).length) courses.push(`Giáo trình Văn hóa · ${gradesText(license.grades)}`);
    for (const id of license.courses || []) courses.push(window.NL_CATALOG.byId[id]?.name || id);
    if (license.expiresOn === 'never') {
      termBig = 'Vĩnh viễn';
      termSmall = 'Không giới hạn thời gian trên thiết bị này';
    } else {
      const left = licenseDaysLeft(license.expiresOn);
      const tl = license.trial && window.TrialOffer ? window.TrialOffer.stage(license).left : left;
      termBig = license.trial ? (tl > 0 ? `Dùng thử · còn ${tl} ngày` : 'Dùng thử · hết hôm nay') : `${left} ngày`;
      termSmall = (license.trial ? 'Dùng thử toàn bộ nội dung, hết ngày ' : 'Hết hạn ngày ') + license.expiresOn.split('-').reverse().join('/') + (license.trial ? '. Hết hạn thì nội dung đã tải sẽ tự xóa khỏi máy.' : '');
    }
  } else {
    children.push(el('div', { class: 'muted' }, LICENSE_MESSAGES[license.status] || 'Chưa kích hoạt bản quyền. Đang dùng thử: Mở 2 bài đầu của mỗi môn.'));
    termBig = '—';
    termSmall = 'Chưa có bản quyền trả phí';
  }
  courses.push('Định hướng công nghệ quốc gia · Miễn phí');
  if (license.machineId) children.push(el('div', { class: 'muted' }, `Mã máy: ${license.machineId} (gửi mã này khi mua khoá)`));
  // Thu gọn như "Lời nhắn từ Nam Linh": dòng tiêu đề luôn thấy thời hạn, bấm mới xổ danh sách khóa học.
  const wasOpen = !!status.querySelector('details[open]');
  const det = el('details', { class: 'license-fold' },
    el('summary', {}, el('span', { class: 'license-fold-title' }, 'Thời hạn bản quyền & khóa học'), el('b', { class: 'license-fold-term' }, termBig)),
    el('div', { class: 'license-fold-body' },
      el('div', { class: 'muted' }, termSmall),
      el('div', { class: 'license-courses-label' }, 'Khóa học đã đăng ký'),
      el('ul', { class: 'license-courses' }, ...courses.map((c) => el('li', {}, c)))));
  if (wasOpen) det.open = true;
  status.replaceChildren(det);

  const input = el('input', { type: 'text', id: 'license-key', placeholder: 'Dán khoá kích hoạt (NL1-...)', autocomplete: 'off', spellcheck: 'false' });
  const btn = el('button', { type: 'button', class: 'primary' }, license.status === 'ok' ? 'Đổi khoá' : 'Kích hoạt');
  const msg = el('div', { class: 'muted', id: 'license-msg' });
  btn.addEventListener('click', async () => {
    const r = await window.vungBai.activateLicense(input.value);
    if (r.status === 'ok') {
      input.value = '';
      await refreshLicense();
    } else {
      msg.textContent = LICENSE_MESSAGES[r.status] || 'Không kích hoạt được.';
    }
  });
  children.push(el('div', { class: 'license-form' }, input, btn), msg);
  if (license.status !== 'ok' && window.vungBai.startTrial) children.push(trialBox());
  if (window.vungBai.familySync) children.push(familyBox());
  if (window.vungBai.claimDevice) children.push(claimDeviceBox());
  // Thu gọn phần kích hoạt như hộp thời hạn: dòng tiêu đề cho biết trạng thái, bấm mới xổ ra khoá, mã máy, mã gia đình.
  // Máy chưa kích hoạt: lần đầu mở sẵn để thấy ngay ô nhập khoá và nút dùng thử.
  const infoWasOpen = !!info.querySelector('details[open]') || (license.status !== 'ok' && !info.dataset.shown);
  info.dataset.shown = '1';
  const infoDet = el('details', { class: 'license-fold' },
    el('summary', {}, el('span', { class: 'license-fold-title' }, 'Kích hoạt & mã máy'), el('b', { class: 'license-fold-term' }, license.status === 'ok' ? 'Đã kích hoạt' : 'Chưa kích hoạt')),
    el('div', { class: 'license-fold-body' }, ...children));
  if (infoWasOpen) infoDet.open = true;
  info.replaceChildren(infoDet);
  setOwned(license.status === 'ok' && !license.trial);
}

// Máy đã mua (khóa thật, không phải dùng thử): màn hình đầu chỉ còn phần học, ẩn giá và thu gọn phần khóa học, bản quyền, bố mẹ.
// Máy dùng thử hoặc chưa kích hoạt: vẫn thấy giá và nút Mua như cũ.
function setOwned(owned) {
  const launch = document.getElementById('launch');
  const zone = document.getElementById('parent-zone');
  if (!launch) return;
  const was = launch.classList.contains('owned');
  launch.classList.toggle('owned', owned);
  if (!zone) return;
  if (!owned) zone.open = true;
  else if (!was) zone.open = false;
}

// Mã gia đình: phụ huynh mua trên app Phụ huynh, máy của con nhập mã một lần rồi tự nhận khóa mỗi khi có mạng.
const FAMILY_KEY = 'nl-family-code';
const cleanFamily = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const getFamily = () => { try { return localStorage.getItem(FAMILY_KEY) || ''; } catch { return ''; } };
let familyBusy = false;
async function syncFamilyNow() {
  const fcode = getFamily();
  if (!fcode || familyBusy || !window.vungBai || !window.vungBai.familySync) return null;
  familyBusy = true;
  try {
    const r = await window.vungBai.familySync({ fcode });
    if (r && r.ok && r.activated) await refreshLicense();
    return r;
  } catch { return null; } finally { familyBusy = false; }
}
function startFamilySync() {
  if (!window.vungBai || !window.vungBai.familySync) return;
  setTimeout(syncFamilyNow, 3000);
  setInterval(syncFamilyNow, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncFamilyNow(); });
}
function familyBox() {
  const code = el('input', { type: 'text', id: 'family-code', placeholder: 'Mã gia đình (8 ký tự)', maxlength: '12', autocomplete: 'off', spellcheck: 'false', value: getFamily() });
  const btn = el('button', { type: 'button', class: 'primary' }, 'Lưu và đồng bộ');
  const msg = el('div', { class: 'muted', id: 'family-msg', role: 'status' }, getFamily() ? 'Đã liên kết gia đình. Khóa phụ huynh mua sẽ tự về máy này khi có mạng.' : '');
  btn.addEventListener('click', async () => {
    const v = cleanFamily(code.value);
    if (v.length !== 8) { msg.textContent = 'Mã gia đình gồm 8 ký tự, xem trong app Nam Linh Educenter cho phụ huynh.'; return; }
    btn.disabled = true; msg.textContent = 'Đang đồng bộ...';
    try {
      const r = await window.vungBai.familySync({ fcode: v });
      if (!r.ok) { msg.textContent = r.offline ? 'Cần kết nối mạng. Hãy kiểm tra mạng rồi thử lại.' : (r.error || 'Không đồng bộ được.'); return; }
      try { localStorage.setItem(FAMILY_KEY, v); } catch { /* bỏ qua */ }
      msg.textContent = r.total ? (r.activated ? `Đã nhận ${r.activated} khóa từ phụ huynh.` : 'Đã có khóa này trên máy.') : 'Đã liên kết. Khi phụ huynh mua khóa học và thanh toán xong, khóa sẽ tự về máy này.';
      if (r.full) msg.textContent += ` (${r.full} đơn đã dùng hết chỗ cho loại máy này.)`;
      if (r.activated) await refreshLicense();
    } catch { msg.textContent = 'Không đồng bộ được. Hãy thử lại.'; } finally { btn.disabled = false; }
  });
  return el('div', { class: 'license-claim' },
    el('h3', {}, 'Phụ huynh mua cho con?'),
    el('div', { class: 'muted' }, 'Nhập mã gia đình trong app Nam Linh Educenter cho phụ huynh một lần. Sau đó khóa học phụ huynh mua sẽ tự về máy này mỗi khi có mạng.'),
    el('div', { class: 'license-form' }, code, btn),
    msg,
  );
}

// Dùng thử toàn bộ nội dung 3 ngày: nhập tên và số điện thoại phụ huynh (mỗi máy, mỗi số điện thoại một lần), cần có mạng.
function trialBox() {
  const name = el('input', { type: 'text', id: 'trial-name', placeholder: 'Họ tên phụ huynh', maxlength: '80', autocomplete: 'off' });
  const phone = el('input', { type: 'tel', id: 'trial-phone', placeholder: 'Số điện thoại', maxlength: '15', autocomplete: 'off' });
  const btn = el('button', { type: 'button', class: 'primary' }, 'Dùng thử 3 ngày');
  const msg = el('div', { class: 'muted', id: 'trial-msg', role: 'status' });
  btn.addEventListener('click', async () => {
    msg.textContent = '';
    if (name.value.trim().length < 2 || !phone.value.trim()) { msg.textContent = 'Nhập họ tên và số điện thoại.'; return; }
    btn.disabled = true;
    try {
      const r = await window.vungBai.startTrial({ name: name.value.trim(), phone: phone.value.replace(/[\s.\-]/g, '') });
      if (r.ok && r.license && r.license.status === 'ok') {
        name.value = ''; phone.value = '';
        await refreshLicense();
        document.getElementById('license-msg').textContent = 'Đã bật dùng thử. Nội dung đang được tải về máy.';
      } else if (r.ok) {
        msg.textContent = LICENSE_MESSAGES[r.license && r.license.status] || 'Không bật được dùng thử. Liên hệ Zalo 0968 646 853.';
      } else {
        msg.textContent = r.offline ? (r.detail && /^máy chủ/.test(r.detail) ? `Máy chủ đang gặp sự cố (${r.detail}). Hãy thử lại sau hoặc liên hệ Zalo 0968 646 853.` : `Chưa kết nối được máy chủ${r.detail ? ' (' + r.detail + ')' : ''}. Hãy kiểm tra mạng rồi thử lại.`) : (r.error || 'Không bật được dùng thử.');
      }
    } catch {
      msg.textContent = 'Không bật được dùng thử. Hãy thử lại.';
    } finally {
      btn.disabled = false;
    }
  });
  return el('div', { class: 'license-claim' },
    el('h3', {}, 'Dùng thử 3 ngày, đầy đủ bài học'),
    el('div', { class: 'muted' }, 'Mở toàn bộ giáo trình và khóa kỹ năng trong 3 ngày (cần có mạng). Hết hạn, khóa tự đóng và nội dung đã tải được xóa khỏi máy. Mỗi máy và mỗi số điện thoại dùng thử một lần.'),
    el('div', { class: 'license-form' }, name, phone, btn),
    msg,
  );
}

// Một đơn dùng được cho 1 máy tính và 1 điện thoại: nhập mã đơn + số điện thoại đã mua để nhận khóa cho thiết bị này.
function claimDeviceBox() {
  const code = el('input', { type: 'text', id: 'claim-code', placeholder: 'Mã đơn, ví dụ 3KAHFK', maxlength: '14', autocomplete: 'off', spellcheck: 'false' });
  const phone = el('input', { type: 'tel', id: 'claim-phone', placeholder: 'Số điện thoại đã mua', maxlength: '15', autocomplete: 'off' });
  const btn = el('button', { type: 'button', class: 'primary' }, 'Nhận khóa');
  const msg = el('div', { class: 'muted', id: 'claim-msg', role: 'status' });
  btn.addEventListener('click', async () => {
    msg.textContent = '';
    if (!code.value.trim() || !phone.value.trim()) { msg.textContent = 'Nhập đủ mã đơn và số điện thoại đã dùng khi mua.'; return; }
    btn.disabled = true;
    try {
      const r = await window.vungBai.claimDevice({ code: code.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^NL(?=[A-Z0-9]{6}$)/, ''), phone: phone.value.replace(/[\s.\-]/g, '') });
      if (r.ok && r.license && r.license.status === 'ok') {
        code.value = ''; phone.value = '';
        await refreshLicense();
        document.getElementById('license-msg').textContent = 'Đã nhận khóa cho thiết bị này.';
      } else if (r.ok) {
        msg.textContent = LICENSE_MESSAGES[r.license && r.license.status] || 'Không kích hoạt được khóa nhận về. Liên hệ Zalo 0968 646 853.';
      } else {
        msg.textContent = r.offline ? 'Cần kết nối mạng để nhận khóa. Hãy kiểm tra mạng rồi thử lại.' : (r.error || 'Không nhận được khóa.');
      }
    } catch {
      msg.textContent = 'Không nhận được khóa. Hãy thử lại.';
    } finally {
      btn.disabled = false;
    }
  });
  return el('div', { class: 'license-claim' },
    el('h3', {}, 'Đã mua ở thiết bị khác?'),
    el('div', { class: 'muted' }, 'Mỗi đơn dùng được cho 1 máy tính và 1 điện thoại. Nhập mã đơn và số điện thoại đã mua để nhận khóa cho thiết bị này (cần có mạng).'),
    el('div', { class: 'license-form' }, code, phone, btn),
    msg,
  );
}

function gradeTile(g) {
  const btn = el('button', { class: 'grade-tile', type: 'button', 'aria-label': `Lớp ${g.grade}` });
  btn.append(
    el('span', { class: 'grade-word' }, 'Lớp'),
    el('span', { class: 'grade-num' }, String(g.grade)),
    el('span', { class: 'grade-note' + (g.available ? '' : ' soon') }, g.available ? `${(GRADE_SUBJECTS[g.grade] || []).length} môn học` : 'Sắp có'),
    el('span', { class: 'grade-price' }, GRADE_PRICE[g.grade] || ''),
  );
  const ib = window.NL_ICONS && window.NL_ICONS.badge('grade', g.grade);
  if (ib) { ib.classList.add('grade-ico'); btn.append(ib); }
  if (g.grade === 9) {
    btn.classList.add('grade-gift');
    btn.append(giftBadge(), el('span', { class: 'gift-note' }, 'Tặng phần ôn thi vào lớp 10'));
  }
  if (g.available) btn.addEventListener('click', () => showSubjects(g.grade));
  else btn.disabled = true;
  return btn;
}

// Màn hình chính: hai khối lớp theo cấp học (THCS xanh lá, THPT xanh dương), Ôn thi THPT nằm cuối khối THPT.
function renderGrades() {
  const box = document.getElementById('grades');
  const band = (cls, title, age, tiles) => el('div', { class: `grade-band ${cls}` },
    el('div', { class: 'grade-band-head' }, el('h2', {}, title), el('span', {}, age)),
    el('div', { class: 'grade-tiles' }, ...tiles));
  const thcs = GRADES.filter((g) => g.grade <= 9).map(gradeTile);
  const thptTiles = GRADES.filter((g) => g.grade >= 10).map(gradeTile);
  // Ôn thi THPT: kỳ thi 2027, tổ hợp và khối, lộ trình, ôn từng môn, thi thử, lọc điểm và chọn trường.
  const thpt = el('button', { class: 'grade-tile grade-exam', type: 'button', 'aria-label': 'Ôn thi THPT' });
  thpt.append(
    el('span', { class: 'grade-word' }, 'Ôn thi'),
    el('span', { class: 'grade-num long' }, 'THPT'),
    el('span', { class: 'grade-note' }, 'Thi thử, lọc điểm, chọn trường'),
    el('span', { class: 'grade-price' }, `${(window.NL_CATALOG ? window.NL_CATALOG.byId['on-thi-thpt'].price : 555000).toLocaleString('vi-VN')} đ`),
  );
  const tb = window.NL_ICONS && window.NL_ICONS.badge('other', 'thpt');
  if (tb) { tb.classList.add('grade-ico'); thpt.append(tb); }
  thpt.addEventListener('click', () => showThpt());
  thptTiles.push(thpt);
  box.replaceChildren(
    band('band-thcs', 'Văn hóa THCS', '11–15 tuổi', thcs),
    band('band-thpt', 'Văn hóa THPT', '15–18 tuổi', thptTiles));
}

// Ôn thi THPT (lớp 12): kỳ thi, tổ hợp và khối, lộ trình, ôn từng môn, thi thử, kết quả, lọc điểm và chọn trường (renderer/thpt-*.js).
function showThpt() {
  document.getElementById('breadcrumb').textContent = '';
  const back = () => { document.getElementById('breadcrumb').textContent = ''; showOnly('thpt'); if (window.ThptExam.refresh) window.ThptExam.refresh(); window.scrollTo(0, 0); };
  window.ThptExam.open({
    manifest: async (subject) => manifestCache[subject] || (manifestCache[subject] = await window.vungBai.loadManifest(subject)),
    openLesson: (relPath) => openLesson(relPath, 'practice', back),
    purchase: (id) => showPurchase(id),
    license: () => lastLicense,
    show: back,
  });
  showOnly('thpt');
  window.scrollTo(0, 0);
}

// Ôn thi vào lớp 10 (tặng kèm Lớp 9), dùng chung cả nước: kỳ thi 2027, lộ trình, cách ôn, luyện theo dạng và thi thử Toán, Ngữ văn, Tiếng Anh (renderer/vao10*.js).
const EXAM_PREP_GRADE = 9;
function showExamPrep() {
  window.Vao10.open({ onBack: () => showSubjects(EXAM_PREP_GRADE) });
  showOnly('examprep');
  window.scrollTo(0, 0);
}

// Bản iPhone/iPad (App Store): mobile/bridge/boot.js gắn lớp app-store. Bản này không có chuyển khoản/QR;
// mua qua Apple (iapBuy) thì màn hình Mua khóa học là danh sách khóa với giá App Store (purchase.js).
function isAppStore() { return !!(window.vungBai && window.vungBai.appStore) || document.documentElement.classList.contains('app-store'); }
function iapReady() { return !!(window.vungBai && window.vungBai.iapBuy); }

function showPurchase(preselect) {
  if (isAppStore() && !iapReady()) { window.VungDialog.alert('Nội dung này chưa mở trên thiết bị này.', { title: 'Chưa mở' }); return; }
  document.getElementById('breadcrumb').textContent = '';
  window.Purchase.open({ machineId: (lastLicense && lastLicense.machineId) || '', onActivated: () => refreshLicense(), preselect });
  showOnly('purchase');
}

function showAiWork(ai) {
  document.getElementById('breadcrumb').textContent = '';
  window.AiWork.open({
    ai,
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('aiwork');
}

function showGiaSu() {
  document.getElementById('breadcrumb').textContent = '';
  window.GiaSuAi.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
    exitLabel: null,
    start: null,
  });
  showOnly('giasu');
}

function showHeMienDichSo() {
  document.getElementById('breadcrumb').textContent = '';
  window.HeMienDichSo.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('hmds');
}

function showLamChuTheGioiSo() {
  document.getElementById('breadcrumb').textContent = '';
  window.LamChuTheGioiSo.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('lctgs');
}

function showRanhGioiSo() {
  document.getElementById('breadcrumb').textContent = '';
  window.RanhGioiSo.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('rgs');
}

function showCongDanSo() {
  document.getElementById('breadcrumb').textContent = '';
  window.CongDanSo.open({
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('cds');
}

function showTuDuy(track) {
  document.getElementById('breadcrumb').textContent = '';
  window.TuDuy.open({
    track,
    license: () => lastLicense,
    onBuy: (id) => { showPurchase(id); },
    onExit: () => showLaunch(),
  });
  showOnly('tuduy');
}

function showNational() {
  document.getElementById('breadcrumb').textContent = '';
  window.National.open();
  showOnly('national');
  window.scrollTo(0, 0);
}

/* Thời khóa biểu: khung nhắc học bài và thẻ nhập thời khóa biểu theo lớp. */
function ttOpen(grade, base) {
  const subject = (GRADE_SUBJECTS[grade] || []).find((x) => x.replace(/\d+$/, '') === base);
  if (subject) { currentGrade = grade; renderHome(manifestCache[subject], subject); }
}
function ttBanner(slotId, grades) {
  const T = window.VungTimetable; const slot = document.getElementById(slotId);
  if (!T || !slot) return;
  T.banner(slot, { grades, names: SUBJECT_BASE, open: ttOpen });
}
function ttSubjects(grade) { return (GRADE_SUBJECTS[grade] || []).map((x) => ({ id: x.replace(/\d+$/, ''), name: SUBJECT_LABELS[x] })); }
/* Thẻ "Học theo thời khóa biểu": các môn của ngày học kế tiếp, môn đã làm bài hôm nay có dấu ✓. */
function ttStudy(grade) {
  const T = window.VungTimetable; const slot = document.getElementById('tt-study');
  if (!T || !slot) return;
  let attempts = [];
  try { attempts = (window.VungProgress && window.VungProgress.load(window.localStorage).attempts) || []; } catch { attempts = []; }
  T.studyCard(slot, { grade, names: SUBJECT_BASE, attempts, open: ttOpen });
}
/* Bắt buộc cập nhật: vào lớp mà thời khóa biểu chưa nhập cho tuần này thì hiện hộp thoại có sẵn bảng nhập.
   "Để sau" chỉ bỏ qua trong lần mở app này; lần sau vào lớp hoặc mở lại app, hộp thoại hiện lại. */
const ttSkipped = new Set();
function ttRequireUpdate(grade) {
  const T = window.VungTimetable;
  if (!T || ttSkipped.has(grade) || document.getElementById('tt-require')) return;
  let data; try { data = T.load(window.localStorage); } catch { return; }
  if (!T.isStale(data, grade, new Date())) return;
  const ov = el('div', { class: 'tt-require', id: 'tt-require', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Cập nhật thời khóa biểu' });
  const card = el('div', { class: 'tt-require-card' });
  const slot = el('div', {});
  const first = !data.grades[grade];
  const day = new Date().getDay();
  card.append(el('h2', {}, first ? `Nhập thời khóa biểu lớp ${grade}` : 'Cập nhật thời khóa biểu tuần mới'),
    el('p', {}, day === 0
      ? 'Tối nay là lúc nhập thời khóa biểu cho tuần mới. Mỗi tối, app sẽ xếp sẵn các môn của ngày hôm sau để bạn ôn bài và làm bài trước (tối Chủ nhật là các môn thứ hai).'
      : 'Mỗi tuần bạn cần nhập lại thời khóa biểu. Mỗi tối, app sẽ xếp sẵn các môn của ngày hôm sau để bạn ôn bài và làm bài trước.'), slot);
  const later = el('button', { type: 'button', class: 'tt-later' }, 'Để sau');
  later.addEventListener('click', () => { ttSkipped.add(grade); ov.remove(); });
  card.append(later); ov.append(card); document.body.append(ov);
  T.editor(slot, { grade, open: true, subjects: ttSubjects(grade), onSaved: () => { ov.remove(); ttStudy(grade); const c = document.getElementById('tt-card'); if (c) T.editor(c, { grade, subjects: ttSubjects(grade), onSaved: () => ttStudy(grade) }); } });
}
function ttSyncNotifications() { if (window.VungTimetable) window.VungTimetable.sync(SUBJECT_BASE); }

function showLaunch() {
  ttBanner('tt-banner-launch', GRADES.map((g) => g.grade));
  try { renderToday(); } catch (e) { /* thẻ Hôm nay là phụ, không chặn màn hình chính */ }
  try { renderWeek(); } catch (e) { /* thẻ tuần là phụ */ }
  document.getElementById('breadcrumb').textContent = '';
  showOnly('launch');
}

/* Thẻ "Hôm nay học gì": chào theo tên con, nút học tiếp bài đang dở, ôn Sổ câu sai, vào lại lớp đang học. */
const LAST_GRADE_KEY = 'vungbai.lastGrade';
function renderToday() {
  const box = document.getElementById('today-card');
  const T = window.VungToday; const P = window.VungProgress;
  if (!box || !T) return;
  const ls = window.localStorage;
  const name = T.loadName(ls);
  const hello = document.querySelector('#launch .hello');
  if (hello) hello.textContent = T.hello(name);
  let data = null;
  try { data = P ? P.load(ls) : null; } catch (e) { data = null; }
  const pr = data ? P.progress(data, Date.now()) : null;

  const head = el('div', { class: 'today-head' });
  const titleRow = el('div', { class: 'today-title-row' }, el('h2', {}, 'Hôm nay học gì?'));
  const nameBtn = el('button', { type: 'button', class: 'today-name-btn' }, name ? 'Đổi tên của con' : 'Thêm tên của con');
  nameBtn.addEventListener('click', () => editName());
  titleRow.append(nameBtn);
  head.append(titleRow, el('p', { class: 'today-text' }, T.todayLine(pr ? { done: pr.todayDone, goal: pr.todayGoal } : null)));
  if (pr && pr.todayGoal) {
    const pct = Math.min(100, Math.round((100 * pr.todayDone) / pr.todayGoal));
    const fill = el('span'); fill.style.width = pct + '%';
    head.append(el('div', { class: 'today-bar', role: 'progressbar', 'aria-label': 'Số câu hôm nay', 'aria-valuemin': '0', 'aria-valuemax': String(pr.todayGoal), 'aria-valuenow': String(pr.todayDone) }, fill));
  }

  const acts = el('div', { class: 'today-actions' });
  const tgt = data ? T.continueTarget(data.attempts, manifestCache, (s) => P.passFor(data.goals, s)) : null;
  if (tgt && manifestCache[tgt.subject]) {
    const { no, name: lname } = splitLessonTitle(tgt.title);
    const subjLabel = `${SUBJECT_LABELS[tgt.subject] || ''} ${tgt.grade || ''}`.trim();
    const b = el('button', { type: 'button', class: 'today-go primary' },
      el('span', { class: 'today-go-kicker' }, tgt.kind === 'redo' ? `Làm lại cho đạt · ${subjLabel}` : `Học tiếp · ${subjLabel}`),
      el('span', { class: 'today-go-title' }, no ? `${no}. ${lname}` : lname));
    b.addEventListener('click', () => {
      currentGrade = tgt.grade || currentGrade;
      const back = () => renderHome(manifestCache[tgt.subject], tgt.subject);
      openLesson(tgt.relPath, tgt.mode, back);
    });
    acts.append(b);
  } else {
    let last = 0;
    try { last = Number(ls.getItem(LAST_GRADE_KEY)) || 0; } catch (e) { last = 0; }
    if (last && GRADE_SUBJECTS[last]) {
      const b = el('button', { type: 'button', class: 'today-go primary' },
        el('span', { class: 'today-go-kicker' }, 'Vào học'), el('span', { class: 'today-go-title' }, `Lớp ${last}`));
      b.addEventListener('click', () => showSubjects(last));
      acts.append(b);
    }
  }
  let due = 0;
  try { due = window.VungProgressUI ? window.VungProgressUI.dueCount(0) : 0; } catch (e) { due = 0; }
  if (due > 0) {
    const b = el('button', { type: 'button', class: 'today-go' },
      el('span', { class: 'today-go-kicker' }, 'Sổ câu sai'), el('span', { class: 'today-go-title' }, `Ôn ${due} câu đến hạn`));
    b.addEventListener('click', () => { const r = document.getElementById('open-review'); if (r) r.click(); });
    acts.append(b);
  }
  box.replaceChildren(head);
  if (acts.childElementCount) box.append(acts);
  box.hidden = false;
}
/* Thẻ "Tuần này em đã…": tối thứ Bảy và ngày Chủ nhật, tóm tắt tuần học và phần thưởng tuần. Đóng thì không hiện lại trong tuần đó. */
function renderWeek() {
  const box = document.getElementById('week-card');
  const T = window.VungToday; const P = window.VungProgress;
  if (!box) return;
  box.hidden = true; box.replaceChildren();
  if (!T || !T.weekSummary || !P) return;
  const ls = window.localStorage;
  let data = null;
  try { data = P.load(ls); } catch (e) { data = null; }
  const sum = data ? T.weekSummary(data, P, Date.now()) : null;
  if (!sum || T.weekSeen(ls, sum.week)) return;
  const describe = window.VungBadges ? window.VungBadges.describe : null;
  const name = T.loadName(ls);
  const close = el('button', { type: 'button', class: 'week-close', 'aria-label': 'Đóng thẻ tuần' }, 'Đóng');
  close.addEventListener('click', () => { T.markWeekSeen(ls, sum.week); box.hidden = true; box.replaceChildren(); });
  const title = (sum.last ? 'Tuần qua ' : 'Tuần này ') + (name || 'em') + ' đã…';
  const list = el('ul', { class: 'week-lines' });
  T.weekLines(sum, describe).forEach((t) => list.append(el('li', {}, t)));
  box.append(el('div', { class: 'week-head' }, el('h2', {}, title), close), list);
  if (sum.reward && sum.reward.ok) box.classList.add('won'); else box.classList.remove('won');
  box.hidden = false;
}
function editName() {
  const T = window.VungToday; const box = document.getElementById('today-card');
  if (!T || !box) return;
  const ls = window.localStorage;
  const form = el('form', { class: 'today-name-form' });
  const input = el('input', { type: 'text', maxlength: '24', placeholder: 'Ví dụ: An', 'aria-label': 'Tên của con', autocomplete: 'off' });
  input.value = T.loadName(ls);
  const save = el('button', { type: 'submit', class: 'primary' }, 'Lưu');
  const cancel = el('button', { type: 'button' }, 'Hủy');
  form.append(el('label', {}, 'Tên của con: ', input), save, cancel);
  form.addEventListener('submit', (e) => { e.preventDefault(); T.saveName(ls, input.value); renderToday(); });
  cancel.addEventListener('click', () => renderToday());
  const head = box.querySelector('.today-head');
  if (head) head.append(form); else box.append(form);
  input.focus();
}

// Chọn môn sau khi đã chọn lớp.
let currentGrade = 7;
function showSubjects(grade) {
  currentGrade = grade || currentGrade;
  grade = currentGrade;
  try { window.localStorage.setItem(LAST_GRADE_KEY, String(grade)); } catch (e) { /* bỏ qua */ }
  const title = document.querySelector('#subjects h1');
  if (title) title.textContent = 'Chọn môn học';
  document.getElementById('subjects-kicker').textContent = `Lớp ${grade}`;
  if (window.VungProgressUI) {
    window.VungProgressUI.scope = grade;
    document.getElementById('open-report-grade').textContent = `Báo cáo lớp ${grade}`;
    window.VungProgressUI.refreshBadge();
  }
  document.getElementById('breadcrumb').textContent = '';
  { const old = document.getElementById('tt-banner'); if (old) old.replaceChildren(); }
  ttStudy(grade);
  if (window.VungTimetable) {
    window.VungTimetable.editor(document.getElementById('tt-card'), {
      grade,
      subjects: ttSubjects(grade),
      onSaved: () => ttStudy(grade),
    });
  }
  const box = document.getElementById('subject-list');
  box.replaceChildren();
  for (const subject of GRADE_SUBJECTS[grade] || []) {
    const btn = el('button', { class: 'grade subject-btn', type: 'button' }, el('span', { class: 'subj-name' }, SUBJECT_LABELS[subject]));
    paintSubject(btn, subject, true);
    btn.addEventListener('click', () => renderHome(manifestCache[subject], subject));
    box.append(btn);
  }
  if (grade === EXAM_PREP_GRADE) {
    const ex = el('button', { class: 'exam-entry', type: 'button' },
      el('span', { class: 'exam-title' }, 'Ôn thi vào lớp 10'),
      el('span', { class: 'exam-sub' }, 'Toán, Ngữ văn, Tiếng Anh: lộ trình, cách ôn từng dạng câu, luyện theo dạng và thi thử tính giờ'),
      giftBadge());
    ex.addEventListener('click', () => showExamPrep());
    box.append(ex);
  }
  showOnly('subjects');
  ttRequireUpdate(grade);
}

// Thanh thông báo cập nhật: luôn hỏi trước khi tải và trước khi cài.
function setupUpdateBar() {
  const bar = document.getElementById('update-bar');
  if (!bar || !window.vungBai.onUpdate) return;
  let dismissed = '';
  let manual = false;
  /* Android: gói giao diện mới tải xong thì tự khởi động lại, nhưng chỉ khi con không đang làm bài (đang ở màn hình chính/chọn môn). */
  const auto = window.vungBai.platform === 'android';
  const safe = () => ['launch', 'subjects', 'home'].some((id) => { const e = document.getElementById(id); return e && !e.hidden; });
  let autoOff = ''; let autoTimer = null; let waitTimer = null;
  const btn = (label, fn, cls) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.addEventListener('click', fn);
    return b;
  };
  const render = (st) => {
    bar.replaceChildren();
    const msg = document.createElement('span');
    let acts = [];
    let notes = null;
    if (st.state === 'available' && dismissed !== st.version) {
      msg.textContent = `Có phiên bản mới ${st.version}.${st.error ? ' ' + st.error : ''}`;
      acts = [btn('Tải về', () => window.vungBai.downloadUpdate()), btn('Để sau', () => { dismissed = st.version; render({ state: 'none' }); }, 'ghost')];
      if (st.notes) {
        const ul = document.createElement('ul'); ul.className = 'update-notes';
        for (const line of st.notes.split('\n')) { const t = line.replace(/^\s*[-*•]\s*/, '').trim(); if (t) { const li = document.createElement('li'); li.textContent = t; ul.append(li); } }
        notes = ul;
      }
    } else if (st.state === 'checking' && manual) {
      msg.textContent = 'Đang kiểm tra bản mới…';
    } else if ((st.state === 'none' || st.state === 'error') && manual) {
      // Giữ thông báo cho đến khi bấm Đóng: trên Android trạng thái được báo hai lần liên tiếp (sự kiện rồi kết quả), nếu xóa cờ ngay thì thông báo biến mất tức thì.
      msg.textContent = st.state === 'none' ? 'Bạn đang dùng phiên bản mới nhất.' : 'Chưa kiểm tra được (không có mạng?).';
      acts = [btn('Đóng', () => { manual = false; bar.hidden = true; }, 'ghost')];
    } else if (st.state === 'downloading') {
      manual = false;
      msg.textContent = `Đang tải bản mới… ${st.percent || 0}%`;
    } else if (st.state === 'ready' && auto && autoOff !== st.version && safe()) {
      clearTimeout(autoTimer); clearInterval(waitTimer);
      msg.textContent = `Đã có giao diện mới ${st.version}. Đang tự khởi động lại…`;
      acts = [btn('Để sau', () => { autoOff = st.version; clearTimeout(autoTimer); bar.hidden = true; }, 'ghost')];
      autoTimer = setTimeout(() => { if (autoOff !== st.version && safe()) window.vungBai.installUpdate(); else render(st); }, 3000);
    } else if (st.state === 'ready') {
      msg.textContent = `Đã tải xong phiên bản ${st.version}.`;
      if (auto && autoOff !== st.version) { clearInterval(waitTimer); waitTimer = setInterval(() => { if (safe()) { clearInterval(waitTimer); render(st); } }, 4000); } // đang làm bài: chờ con về màn hình chính rồi mới tự cài
      acts = [btn('Khởi động lại để cài', () => window.vungBai.installUpdate()), btn('Để sau', () => { bar.hidden = true; }, 'ghost')];
    } else { bar.hidden = true; return; }
    const head = document.createElement('div'); head.className = 'update-head'; head.append(msg, ...acts);
    bar.append(head); if (notes) bar.append(notes);
    bar.hidden = false;
  };
  window.vungBai.onUpdate(render);
  window.vungBai.updateStatus().then(render).catch(() => {});
  // Bấm vào dòng phiên bản ở góc màn hình để kiểm tra ngay.
  const ver = document.getElementById('build');
  if (ver) {
    ver.title = 'Bấm để kiểm tra bản mới';
    ver.addEventListener('click', () => { manual = true; dismissed = ''; render({ state: 'checking' }); window.vungBai.checkUpdate().then(render).catch(() => {}); });
  }
}

async function init() {
  try { setupUpdateBar(); } catch { /* cập nhật là phụ, không chặn app */ }
  try {
    const info = await window.vungBai.appInfo();
    document.getElementById('build').textContent = `Phiên bản ${info.version}`;
  } catch {
    // Không hiện số phiên bản nếu không đọc được; không ảnh hưởng luồng chính.
  }
  try {
    const product = await window.vungBai.productInfo();
    applyProduct(product);
    document.title = product.title;
    document.getElementById('brand').textContent = product.title;
    currentGrade = GRADES[0].grade;
    for (const subject of Object.keys(SUBJECT_LABELS)) {
      manifestCache[subject] = await window.vungBai.loadManifest(subject);
    }
    document.getElementById('btn-back').addEventListener('click', leaveLesson);
    document.getElementById('btn-grades').addEventListener('click', () => showLaunch());
    document.getElementById('btn-national-back').addEventListener('click', () => showLaunch());
    document.getElementById('btn-thpt-back').addEventListener('click', () => showLaunch());
    document.getElementById('open-national').addEventListener('click', () => showNational());
    // Thẻ khóa Kỹ năng trên lộ trình theo độ tuổi: một khóa có thể xuất hiện ở nhiều cột.
    const OPENERS = {
      aiwork: (b) => showAiWork(b.dataset.ai), giasu: () => showGiaSu(), tuduy: (b) => showTuDuy(b.dataset.track),
      hmds: () => showHeMienDichSo(), lctgs: () => showLamChuTheGioiSo(), rgs: () => showRanhGioiSo(), cds: () => showCongDanSo(),
    };
    document.querySelectorAll('#launch [data-open]').forEach((b) => {
      const go = OPENERS[b.dataset.open];
      if (go) b.addEventListener('click', () => go(b));
    });
    const openProg = async (kind, grade) => {
      const ui = window.VungProgressUI;
      if (kind === 'report' && window.VungPinUI && !(await window.VungPinUI.ensureUnlocked())) return;
      ui.scope = grade;
      if (kind === 'review') ui.renderReview(document.getElementById('review-body'), grade);
      else ui.renderReport(document.getElementById('report-body'), grade);
      showOnly(kind);
    };
    const backProg = () => (window.VungProgressUI.scope ? showSubjects(window.VungProgressUI.scope) : showLaunch());
    document.getElementById('open-review').addEventListener('click', () => openProg('review', 0));
    document.getElementById('open-report').addEventListener('click', () => openProg('report', 0));
    document.getElementById('open-review-grade').addEventListener('click', () => openProg('review', currentGrade));
    document.getElementById('open-report-grade').addEventListener('click', () => openProg('report', currentGrade));
    // Màn hình phụ huynh xem kết quả học do máy tính gửi lên (chỉ có trên điện thoại).
    const openParent = document.getElementById('open-parent-view');
    if (window.vungBai.platform === 'android' && window.vungBai.progressView) {
      openParent.hidden = false;
      openParent.addEventListener('click', async () => {
        if (window.VungPinUI && !(await window.VungPinUI.ensureUnlocked())) return;
        window.VungProgressUI.renderParentView(document.getElementById('parent-body'));
        showOnly('parent-view');
      });
      document.getElementById('btn-parent-back').addEventListener('click', () => showLaunch());
    }
    // Bán hàng: đăng ký cần phụ huynh xác nhận bằng mã PIN phụ huynh (bắt buộc đã đặt PIN).
    const openSeller = document.getElementById('open-seller');
    if (window.vungBai.sellerRegister && window.VungSeller && !isAppStore()) {
      const guardian = async () => {
        const ls = window.localStorage;
        if (!window.VungPin || !window.VungPin.isSet(ls)) { await window.VungDialog.alert('Hãy nhờ phụ huynh đặt mã PIN ở mục "Báo cáo cho phụ huynh" trước, rồi quay lại đăng ký bán hàng.', { title: 'Cần mã PIN phụ huynh' }); return false; }
        return window.VungPinUI ? window.VungPinUI.ensureUnlocked() : false;
      };
      openSeller.addEventListener('click', () => { window.VungSeller.render(document.getElementById('seller-body'), { guardian }); showOnly('seller'); });
      document.getElementById('btn-seller-back').addEventListener('click', () => showLaunch());
    } else openSeller.hidden = true;
    document.getElementById('btn-review-back').addEventListener('click', backProg);
    document.getElementById('btn-report-back').addEventListener('click', backProg);
    document.getElementById('open-purchase').addEventListener('click', () => showPurchase());
    document.getElementById('btn-purchase-back').addEventListener('click', () => showLaunch());
    renderGrades();
    if (window.VungProgressUI) window.VungProgressUI.refreshBadge();
    await refreshLicense();
    startFamilySync();
    try { ttSyncNotifications(); } catch { /* nhắc trên điện thoại là phụ */ }
    showLaunch();
  } catch (err) {
    console.error(err);
    document.getElementById('empty').replaceChildren(el('p', {}, 'Không tải được nội dung bài học. Hãy cài lại phần mềm hoặc liên hệ Nam Linh: 0968 646 853.'));
    showOnly('empty');
  }
}

init();
