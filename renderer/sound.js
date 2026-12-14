/* Âm thanh nhẹ khi trả lời đúng hoặc sai (window.VungSound).
   Tạo tiếng bằng Web Audio, không cần tệp âm thanh. Âm lượng nhỏ, mỗi tiếng dưới nửa giây.
   Mặc định: bật trên điện thoại (máy riêng của con), tắt trên máy tính (thường là máy dùng chung của cả nhà).
   Bật hoặc tắt bằng nút loa trên thanh tiến độ khi làm bài; lựa chọn được nhớ trên máy. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungSound = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const KEY = 'vungbai.sound';
  const NOTES = {
    right: [[660, 0, 0.12], [880, 0.1, 0.16]],
    wrong: [[300, 0, 0.18], [240, 0.14, 0.22]],
    done: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.2]],
  };
  let ctx = null;

  function defaultOn(platform) { return platform === 'android' || platform === 'ios'; }
  function platform() { try { return (typeof window !== 'undefined' && window.vungBai && window.vungBai.platform) || ''; } catch (e) { return ''; } }
  function storage() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } }
  function isOn(store, plat) {
    const s = store === undefined ? storage() : store;
    let v = null; try { v = s && s.getItem(KEY); } catch (e) { v = null; }
    if (v === '1') return true;
    if (v === '0') return false;
    return defaultOn(plat === undefined ? platform() : plat);
  }
  function setOn(on, store) {
    const s = store === undefined ? storage() : store;
    try { if (s) s.setItem(KEY, on ? '1' : '0'); } catch (e) { /* không ghi được thì bỏ qua */ }
    return !!on;
  }
  function play(kind) {
    if (!isOn() || !NOTES[kind]) return false;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return false;
    try {
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      const t0 = ctx.currentTime + 0.01;
      NOTES[kind].forEach(([f, at, len]) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(0.07, t0 + at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + at); o.stop(t0 + at + len + 0.02);
      });
      return true;
    } catch (e) { return false; }
  }
  /* Nút loa bật/tắt âm thanh. */
  function toggleButton() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sound-toggle';
    const paint = () => {
      const on = isOn();
      b.textContent = on ? '🔊' : '🔇';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? 'Âm thanh đang bật, bấm để tắt' : 'Âm thanh đang tắt, bấm để bật');
      b.title = on ? 'Tắt âm thanh' : 'Bật âm thanh';
    };
    b.addEventListener('click', () => { setOn(!isOn()); paint(); if (isOn()) play('right'); });
    paint();
    return b;
  }
  return { KEY, NOTES, defaultOn, isOn, setOn, play, toggleButton };
});
