// Chuyển đổi dùng thử thành đơn mua: banner nhắc trong 3 ngày dùng thử và thẻ tổng kết khi hết hạn.
// Phần tính toán thuần (không đụng giao diện) để kiểm thử; giao diện nằm ở app.js (renderTrialOffer).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TrialOffer = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  const DAY = 86400000;
  const TRIAL_DAYS = 3;
  const SUBJ = { anh: 'Tiếng Anh', toan: 'Toán', ly: 'Vật lí', hoa: 'Hoá học', sinh: 'Sinh học', gdktpl: 'Giáo dục KT&PL', lichsu: 'Lịch sử', 'lich-su': 'Lịch sử', diali: 'Địa lí', 'dia-li': 'Địa lí' };
  const ZALO = '0968 646 853';

  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dateOf = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return new Date(y, m - 1, d, 0, 0, 0, 0).getTime(); };
  const key = (t) => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // Giai đoạn: none (không phải dùng thử) | active (còn ngày) | last (hôm nay là ngày cuối) | ended (hết hạn).
  function stage(license, now) {
    if (!license || !license.trial || !/^\d{4}-\d{2}-\d{2}$/.test(license.expiresOn || '')) return { stage: 'none' };
    now = now == null ? Date.now() : now;
    if (license.status === 'expired') return { stage: 'ended', left: 0 };
    if (license.status !== 'ok') return { stage: 'none' };
    const left = Math.max(0, Math.round((dateOf(license.expiresOn) - startOfDay(now)) / DAY)); // số ngày nữa tới ngày cuối; 0 = hôm nay là ngày cuối
    return { stage: left <= 0 ? 'last' : 'active', left };
  }

  // Kết quả học trong thời gian dùng thử (từ ngày bắt đầu = ngày hết hạn trừ 3 ngày).
  function summary(attempts, license, now) {
    now = now == null ? Date.now() : now;
    const from = dateOf(license.expiresOn) - TRIAL_DAYS * DAY; // ngày đăng ký = ngày hết hạn trừ TRIAL_DAYS
    const list = (attempts || []).filter((a) => a && a.t >= from && a.total > 0);
    let correct = 0; let total = 0; const days = new Set(); const subj = {};
    for (const a of list) {
      correct += a.correct; total += a.total; days.add(key(a.t));
      const s = subj[a.subject] || (subj[a.subject] = { correct: 0, total: 0 });
      s.correct += a.correct; s.total += a.total;
    }
    // Môn yếu: đúng thấp nhất trong các môn đã làm từ 10 câu, và dưới 80%.
    const weak = Object.keys(subj).filter((k) => subj[k].total >= 10).map((k) => ({ subject: k, name: SUBJ[k] || k, pct: Math.round((100 * subj[k].correct) / subj[k].total) }))
      .filter((x) => x.pct < 80).sort((a, b) => a.pct - b.pct)[0] || null;
    return { questions: total, correct, pct: total ? Math.round((100 * correct) / total) : 0, days: days.size, weak };
  }

  // Nội dung hiển thị: { title, lines[], buy } hoặc null khi không cần nhắc.
  function message(license, attempts, now) {
    const st = stage(license, now);
    if (st.stage === 'none') return null;
    const sm = summary(attempts, license, now);
    const did = sm.questions ? `Con đã làm ${sm.questions} câu trong ${sm.days} ngày, đúng ${sm.pct}%.` : 'Con chưa làm câu nào, hãy thử một bài để xem con học thế nào.';
    const weak = sm.weak ? `Môn cần củng cố: ${sm.weak.name} (đúng ${sm.weak.pct}%).` : '';
    if (st.stage === 'active') return { stage: 'active', title: `Đang dùng thử, còn ${st.left} ngày`, lines: [did, weak].filter(Boolean), buy: 'Xem khóa học & mua' };
    if (st.stage === 'last') return { stage: 'last', title: 'Hôm nay là ngày dùng thử cuối cùng', lines: [did, weak, 'Mua khóa để con học tiếp, không mất nội dung đã tải và kết quả đã làm.'].filter(Boolean), buy: 'Mua khóa học ngay' };
    return { stage: 'ended', title: 'Đã hết 3 ngày dùng thử', lines: [did, weak, 'Nội dung đầy đủ đã được đóng. Mua khóa để con học tiếp, kết quả đã làm vẫn được giữ.', `Cần tư vấn: Zalo ${ZALO}.`].filter(Boolean), buy: 'Mua khóa học' };
  }

  // Mỗi giai đoạn chỉ nhắc một lần mỗi ngày (khi người dùng bấm ẩn); giai đoạn mới thì nhắc lại.
  const dismissKey = (stg, now) => stg + '|' + key(now == null ? Date.now() : now);

  // Dòng ưu đãi từ máy chủ ({ eligible, percent, until }); null nếu không còn.
  function offerLine(offer, now) {
    if (!offer || !offer.eligible || !offer.until) return null;
    now = now == null ? Date.now() : now;
    const end = new Date(offer.until).getTime();
    if (!(end > now)) return null;
    const hours = Math.ceil((end - now) / 3600000);
    const d = new Date(end); const p = (n) => String(n).padStart(2, '0');
    return `Ưu đãi riêng: giảm ${offer.percent}% khi mua trước ${p(d.getHours())}:${p(d.getMinutes())} ngày ${p(d.getDate())}/${p(d.getMonth() + 1)} (còn ${hours} giờ). Tự áp dụng khi tạo đơn, không cần nhập mã.`;
  }

  return { stage, summary, message, dismissKey, offerLine, TRIAL_DAYS };
}));
