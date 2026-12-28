/* Hiệu ứng chuyển động cho app học sinh (đi cùng motion.css).
   Không sửa logic bài học: chỉ theo dõi class/hidden mà app.js đã đặt rồi thêm hiệu ứng.
   - Màn hình vừa hiện: trượt lên nhẹ, các ô (lớp, môn, khóa Kỹ năng) hiện lần lượt.
   - Thẻ lớp, môn, khóa Kỹ năng, trò chơi: nghiêng 3D theo chuột (chỉ máy có chuột).
   - Trả lời đúng: dấu tích tự vẽ + ô đáp án nảy nhẹ. Trả lời sai: ô đáp án lắc nhẹ.
   Máy bật "giảm chuyển động" thì không chạy gì. */
(function (root) {
  const TILT_SEL = '.grade-tile, .subject-btn, .age-card, .national-strip, .game-card';
  const RISE_SEL = '.grade-tile, .subject-btn, .age-card, .game-card, .national-strip';
  const TILT_MAX = 7; // độ nghiêng tối đa (độ)
  const RISE_MAX = 14; // số ô hiện lần lượt tối đa
  const BATCH_MAX = 3; // chấm cả bài một lúc thì không rung/nảy hàng loạt
  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Góc nghiêng từ vị trí con trỏ trong thẻ (px, py từ 0 đến 1).
  function tiltAngles(px, py, max) {
    const m = max == null ? TILT_MAX : max;
    const cx = Math.min(1, Math.max(0, px));
    const cy = Math.min(1, Math.max(0, py));
    const r = (v) => Math.round(v * 100) / 100 + 0; // + 0 bỏ dấu của -0
    return { rx: r((0.5 - cy) * 2 * m), ry: r((cx - 0.5) * 2 * m), gx: Math.round(cx * 100), gy: Math.round(cy * 100) };
  }

  function once(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth; // chạy lại hiệu ứng nếu đã có
    node.classList.add(cls);
    node.addEventListener('animationend', function end(e) {
      if (e.target !== node) return;
      node.classList.remove(cls);
      node.removeEventListener('animationend', end);
    });
  }

  function screenIn(panel) {
    once(panel, 'nl-screen-in');
    let i = 0;
    panel.querySelectorAll(RISE_SEL).forEach((n) => {
      if (i >= RISE_MAX || n.offsetParent === null) return;
      n.style.setProperty('--rise-i', String(i++));
      once(n, 'nl-rise');
    });
  }

  function markRight(feedback) {
    if (feedback.querySelector(':scope > .nl-check')) return;
    const s = document.createElement('span');
    s.className = 'nl-check';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = CHECK_SVG;
    feedback.prepend(s);
    requestAnimationFrame(() => s.setAttribute('data-state', 'in'));
  }

  function onMutations(records) {
    const shown = new Set();
    const right = new Set();
    const wrong = new Set();
    const ok = new Set();
    const bad = new Set();
    for (const r of records) {
      const n = r.target;
      if (!(n instanceof Element)) continue;
      const before = r.oldValue || '';
      if (r.attributeName === 'hidden') {
        // Chỉ khi màn hình vừa từ ẩn chuyển sang hiện (oldValue khác null = trước đó đang ẩn).
        if (r.oldValue !== null && !n.hidden && n.classList.contains('panel') && n.parentElement && n.parentElement.id === 'app') shown.add(n);
        continue;
      }
      const had = (c) => (' ' + before + ' ').indexOf(' ' + c + ' ') >= 0;
      if (n.classList.contains('feedback') && !n.hidden) {
        if (n.classList.contains('ok')) ok.add(n);
        else if (n.classList.contains('bad') && !had('bad')) bad.add(n);
      }
      if (n.classList.contains('is-right') && !had('is-right')) right.add(n);
      if (n.classList.contains('is-wrong') && !had('is-wrong')) wrong.add(n);
    }
    shown.forEach(screenIn);
    ok.forEach(markRight);
    if (ok.size + bad.size <= BATCH_MAX) bad.forEach((n) => once(n, 'nl-shake'));
    if (right.size <= BATCH_MAX) right.forEach((n) => once(n, 'nl-pop'));
    if (wrong.size <= BATCH_MAX) wrong.forEach((n) => once(n, 'nl-shake'));
  }

  function setupTilt() {
    let cur = null;
    const reset = () => {
      if (!cur) return;
      cur.classList.remove('is-tilting', 'is-hover');
      ['--tilt-rx', '--tilt-ry'].forEach((p) => cur.style.removeProperty(p));
      cur = null;
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const t = e.target instanceof Element ? e.target.closest(TILT_SEL) : null;
      if (t !== cur) reset();
      if (!t || t.disabled) return;
      if (!t.classList.contains('nl-tilt')) {
        t.classList.add('nl-tilt');
        if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
        const g = document.createElement('span');
        g.className = 'nl-tilt-glare';
        g.setAttribute('aria-hidden', 'true');
        t.append(g);
      }
      cur = t;
      const b = t.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const a = tiltAngles((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
      t.style.setProperty('--tilt-rx', a.rx + 'deg');
      t.style.setProperty('--tilt-ry', a.ry + 'deg');
      t.style.setProperty('--tilt-gx', a.gx + '%');
      t.style.setProperty('--tilt-gy', a.gy + '%');
      t.classList.add('is-tilting', 'is-hover');
    }, { passive: true });
    document.addEventListener('pointerdown', () => { if (cur) cur.classList.remove('is-tilting'); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    root.addEventListener('blur', reset);
  }

  function start() {
    const app = document.getElementById('app');
    if (!app) return;
    // iOS/Android cần có touchstart thì :active (nút lún) mới chạy.
    document.addEventListener('touchstart', () => {}, { passive: true });
    new MutationObserver(onMutations).observe(app, {
      subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'],
    });
    if (root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches) setupTilt();
  }

  const api = { tiltAngles };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.VungMotion = api;

  if (typeof document === 'undefined') return;
  if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof window !== 'undefined' ? window : globalThis);
