// Biểu tượng nhỏ (SVG nét mảnh) cho ô chọn lớp và các khóa Kỹ năng ở màn chính. Không dùng ảnh ngoài nên chạy offline và đóng gói OTA được.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NL_ICONS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const P = {
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    book: '<path d="M3 5.5C5 4 8.5 4 12 6c3.5-2 7-2 9-.5V19c-2-1.5-5.5-1.5-9 .5-3.5-2-7-2-9-.5z"/><path d="M12 6v13.5"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6L4.5 19a1.5 1.5 0 001.3 2.2h12.4a1.5 1.5 0 001.3-2.2L14 9V3"/><path d="M7.5 15h9"/>',
    rocket: '<path d="M12 3c3.5 2 5 5.5 4.5 10l-2 2h-5l-2-2C7 8.5 8.5 5 12 3z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M9.5 15L7 19l3-1M14.5 15L17 19l-3-1"/>',
    atom: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-2 5.5-2 6 0M14 10h4M14 14h4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>',
    code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    ai: '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2.5V5M15 2.5V5M9 19v2.5M15 19v2.5M2.5 9H5M2.5 15H5M19 9h2.5M19 15h2.5"/><path d="M8.7 15.2l1.8-6 1.8 6M9.2 13.4h2.6M15 9.2v6"/>',
    blocks: '<rect x="3.5" y="4" width="12" height="6" rx="1.5"/><rect x="8.5" y="14" width="12" height="6" rx="1.5"/><path d="M7 10v4M16 14v-2.5"/>',
    bubble: '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M12 7.8l.9 2.1 2.1.9-2.1.9L12 13.8l-.9-2.1-2.1-.9 2.1-.9z"/>',
    sparkles: '<path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z"/><path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z"/>',
    twin: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    math: '<path d="M7 4v6M4 7h6M14 7h6M5 15l4 4M9 15l-4 4M14 16h6M14 19.5h6"/>',
    lang: '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M9 13.5l3-6.5 3 6.5M10.2 11.4h3.6"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    leaf: '<path d="M5 20c0-9 6-15 15-15 0 9-6 15-14 15z"/><path d="M5 20c3-4.5 6.5-7.5 10.5-9.5"/>',
    scale: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 006 0zM19 7l-3 6a3 3 0 006 0z"/>',
    hourglass: '<path d="M6 3h12M6 21h12"/><path d="M8 3v3l4 6-4 6v3M16 3v3l-4 6 4 6v3"/>',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  };
  /* Màu và biểu tượng riêng của từng môn (khóa theo tên môn không kèm lớp: toan7 → toan). */
  const SUBJECT = {
    toan: ['math', '#1f6fb5', '#e1effb'], anh: ['lang', '#c2185b', '#fbe1ec'], ly: ['bolt', '#a86a00', '#fdf0cf'],
    hoa: ['flask', '#7a4fc2', '#efe8fb'], sinh: ['leaf', '#2e7d4f', '#e3f4ea'], gdktpl: ['scale', '#17406b', '#dde8f5'],
    lichsu: ['hourglass', '#a0461b', '#fbe6d8'], diali: ['map', '#0f8a8a', '#dcf3f3'],
  };
  function subjectKey(subject) { return String(subject || '').replace(/\d+$/, '').replace(/-/g, ''); }
  // [biểu tượng, màu nét, màu nền]
  const GRADE = {
    6: ['sprout', '#2e7d4f', '#e3f4ea'], 7: ['book', '#1f6fb5', '#e1effb'], 8: ['flask', '#7a4fc2', '#efe8fb'],
    9: ['rocket', '#c2570c', '#ffe9d2'], 10: ['atom', '#0f8a8a', '#dcf3f3'], 11: ['bulb', '#b0790a', '#fdf0cf'],
    12: ['cap', '#17406b', '#dde8f5'],
  };
  const OTHER = { thpt: ['target', '#c62828', '#fbe3e3'] };
  const SKILL = {
    'gia-su-ai': ['ai', '#8a5a00', '#fdebb8'], 'he-mien-dich-so': ['shield', '#2e7d4f', '#d6efe0'],
    'lam-chu-the-gioi-so': ['globe', '#1f6fb5', '#d9eaf8'], 'cong-dan-so': ['idcard', '#17406b', '#dbe6f3'],
    'ranh-gioi-so': ['lock', '#7a4fc2', '#e8defa'], 'ai-nguoi-di-lam': ['briefcase', '#0f8a8a', '#d3f0f0'],
    'tu-duy-lap-trinh': ['code', '#c2570c', '#fde3cb'], 'tu-duy-scratch': ['blocks', '#c2570c', '#fde3cb'], 'tu-duy-python': ['code', '#1f6fb5', '#d9eaf8'],
    'ai-chatgpt': ['bubble', '#2e7d4f', '#d6efe0'], 'ai-claude': ['sparkles', '#c2570c', '#fde3cb'], 'ai-gemini': ['twin', '#1f6fb5', '#d9eaf8'], 'dinh-huong-quoc-gia': ['flag', '#c62828', '#f9dcdc'],
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || '') + '</svg>';
  }
  function spec(kind, key) {
    return (kind === 'grade' ? GRADE[key] : kind === 'skill' ? SKILL[key] : kind === 'subject' ? SUBJECT[subjectKey(key)] : OTHER[key]) || null;
  }
  /* Phần tử <span class="ico-badge"> chứa biểu tượng; null nếu không có. */
  function badge(kind, key, doc) {
    const s = spec(kind, key);
    if (!s) return null;
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return null;
    const el = d.createElement('span');
    el.className = 'ico-badge';
    el.style.color = s[1];
    el.style.background = s[2];
    el.innerHTML = svg(s[0]);
    return el;
  }
  /* Gắn biểu tượng cho các ô Kỹ năng có thuộc tính data-ico. */
  function applyAll(scope) {
    const r = scope || (typeof document !== 'undefined' ? document : null);
    if (!r) return;
    r.querySelectorAll('[data-ico]').forEach((n) => {
      if (n.querySelector(':scope > .ico-badge')) return;
      const b = badge('skill', n.getAttribute('data-ico'));
      if (b) n.prepend(b);
    });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => applyAll());
    else applyAll();
  }
  /* Màu nét của môn (để tô điểm nhấn trên màn hình môn và bài học); null nếu môn chưa có màu riêng. */
  function subjectColor(subject) { const s = SUBJECT[subjectKey(subject)]; return s ? { ink: s[1], bg: s[2] } : null; }
  return { badge, applyAll, svg, subjectColor, subjectKey, GRADE, SKILL, OTHER, SUBJECT, P };
});
