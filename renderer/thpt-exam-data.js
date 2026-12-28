// Dữ liệu chung của "Ôn thi THPT": môn thi, cấu trúc đề từng môn, tổ hợp thi và khối (tổ hợp xét tuyển).
// Kỳ thi từ 2025: thi bắt buộc Ngữ văn, Toán và 2 môn tự chọn (Thông tư 24/2024/TT-BGDĐT). Dự thảo quy chế 2027 (Bộ GD&ĐT lấy ý kiến 12/2026)
// giữ nguyên phương án này; Công nghệ tách hai định hướng Công nghiệp và Nông nghiệp nên có 10 môn tự chọn.
// Cấu trúc đề theo Quyết định 764/QĐ-BGDĐT, đề 2025 và 2026 giữ nguyên. Kiểm tra lại khi Bộ ban hành quy chế và lịch thi 2027.
// Mã khối theo danh sách tổ hợp xét tuyển các trường công bố từ 2025 (mã X, Y mới cho GDKTPL, Tin học, Công nghệ), tổng hợp từ
// diemthi.tuyensinh247.com/to-hop-mon.html (đọc 28/12/2026). Chỉ giữ khối gồm các môn của kỳ thi tốt nghiệp, ngoại ngữ là Tiếng Anh.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.THPT_EXAM_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // app: mã môn trong app (thư mục content/<app>12); null là môn app chưa có bài lớp 12.
  // parts: [số câu, điểm mỗi câu] của Phần I (nhiều lựa chọn), Phần II (đúng–sai, 1 điểm/câu), Phần III (trả lời ngắn).
  const SUBJECTS = {
    TO: { name: 'Toán', app: 'toan', minutes: 90, parts: [[12, 0.25], [4, 1], [6, 0.5]] },
    VA: { name: 'Ngữ văn', app: null, minutes: 120, essay: true },
    EN: { name: 'Tiếng Anh', app: 'anh', minutes: 50, parts: [[40, 0.25], [0, 1], [0, 0]] },
    PH: { name: 'Vật lý', app: 'ly', minutes: 50, parts: [[18, 0.25], [4, 1], [6, 0.25]] },
    CH: { name: 'Hóa học', app: 'hoa', minutes: 50, parts: [[18, 0.25], [4, 1], [6, 0.25]] },
    BI: { name: 'Sinh học', app: 'sinh', minutes: 50, parts: [[18, 0.25], [4, 1], [6, 0.25]] },
    LI: { name: 'Lịch sử', app: 'lichsu', minutes: 50, parts: [[24, 0.25], [4, 1], [0, 0]] },
    DI: { name: 'Địa lý', app: 'diali', minutes: 50, parts: [[18, 0.25], [4, 1], [6, 0.25]] },
    GDKT: { name: 'Giáo dục KT & PL', app: 'gdktpl', minutes: 50, parts: [[24, 0.25], [4, 1], [0, 0]] },
    IT: { name: 'Tin học', app: null, minutes: 50, parts: [[24, 0.25], [4, 1], [0, 0]] },
    TECH: { name: 'Công nghệ (công nghiệp)', app: null, minutes: 50, parts: [[24, 0.25], [4, 1], [0, 0]] },
    AGRI: { name: 'Công nghệ (nông nghiệp)', app: null, minutes: 50, parts: [[24, 0.25], [4, 1], [0, 0]] },
  };

  // 10 môn tự chọn. TECH và AGRI là hai định hướng của môn Công nghệ: học sinh chỉ học một, nên không chọn cùng nhau.
  const ELECTIVES = ['EN', 'PH', 'CH', 'BI', 'LI', 'DI', 'GDKT', 'IT', 'TECH', 'AGRI'].map((id) => ({ id, name: SUBJECTS[id].name }));
  const EXCLUSIVE = [['AGRI', 'TECH']];

  // Khối (tổ hợp xét tuyển): 3 môn. TO = Toán, VA = Ngữ văn.
  const KHOI = {
    A00: ['TO', 'PH', 'CH'], A01: ['TO', 'PH', 'EN'], A02: ['TO', 'PH', 'BI'], A03: ['TO', 'PH', 'LI'], A04: ['TO', 'PH', 'DI'],
    A05: ['TO', 'CH', 'LI'], A06: ['TO', 'CH', 'DI'], A07: ['TO', 'LI', 'DI'],
    B00: ['TO', 'CH', 'BI'], B01: ['TO', 'LI', 'BI'], B02: ['TO', 'BI', 'DI'], B03: ['TO', 'VA', 'BI'], B08: ['TO', 'BI', 'EN'],
    C00: ['VA', 'LI', 'DI'], C01: ['TO', 'VA', 'PH'], C02: ['TO', 'VA', 'CH'], C03: ['TO', 'VA', 'LI'], C04: ['TO', 'VA', 'DI'],
    C05: ['VA', 'PH', 'CH'], C06: ['VA', 'PH', 'BI'], C07: ['VA', 'LI', 'PH'], C08: ['VA', 'CH', 'BI'], C09: ['VA', 'DI', 'PH'],
    C10: ['VA', 'LI', 'CH'], C11: ['VA', 'DI', 'CH'], C12: ['VA', 'LI', 'BI'], C13: ['VA', 'BI', 'DI'],
    D01: ['TO', 'VA', 'EN'], D07: ['TO', 'CH', 'EN'], D08: ['TO', 'BI', 'EN'], D09: ['TO', 'LI', 'EN'], D10: ['TO', 'DI', 'EN'],
    D11: ['VA', 'PH', 'EN'], D12: ['VA', 'CH', 'EN'], D13: ['VA', 'BI', 'EN'], D14: ['VA', 'LI', 'EN'], D15: ['VA', 'DI', 'EN'],
    X01: ['TO', 'VA', 'GDKT'], X02: ['TO', 'VA', 'IT'], X03: ['TO', 'VA', 'TECH'], X04: ['TO', 'VA', 'AGRI'],
    X05: ['TO', 'PH', 'GDKT'], X06: ['TO', 'PH', 'IT'], X07: ['TO', 'PH', 'TECH'], X08: ['TO', 'PH', 'AGRI'],
    X09: ['TO', 'CH', 'GDKT'], X10: ['TO', 'CH', 'IT'], X11: ['TO', 'CH', 'TECH'], X12: ['TO', 'CH', 'AGRI'],
    X13: ['TO', 'BI', 'GDKT'], X14: ['TO', 'BI', 'IT'], X15: ['TO', 'BI', 'TECH'], X16: ['TO', 'BI', 'AGRI'],
    X17: ['TO', 'LI', 'GDKT'], X18: ['TO', 'LI', 'IT'], X19: ['TO', 'LI', 'TECH'], X20: ['TO', 'LI', 'AGRI'],
    X21: ['TO', 'DI', 'GDKT'], X22: ['TO', 'DI', 'IT'], X23: ['TO', 'DI', 'TECH'], X24: ['TO', 'DI', 'AGRI'],
    X25: ['TO', 'EN', 'GDKT'], X26: ['TO', 'EN', 'IT'], X27: ['TO', 'EN', 'TECH'], X28: ['TO', 'EN', 'AGRI'],
    X53: ['TO', 'GDKT', 'IT'], X54: ['TO', 'GDKT', 'TECH'], X55: ['TO', 'GDKT', 'AGRI'], X56: ['TO', 'IT', 'TECH'], X57: ['TO', 'IT', 'AGRI'],
    X58: ['VA', 'PH', 'GDKT'], X59: ['VA', 'PH', 'IT'], X60: ['VA', 'PH', 'TECH'], X61: ['VA', 'PH', 'AGRI'],
    X62: ['VA', 'CH', 'GDKT'], X63: ['VA', 'CH', 'IT'], X64: ['VA', 'CH', 'TECH'], X65: ['VA', 'CH', 'AGRI'],
    X66: ['VA', 'BI', 'GDKT'], X67: ['VA', 'BI', 'IT'], X68: ['VA', 'BI', 'TECH'], X69: ['VA', 'BI', 'AGRI'],
    X70: ['VA', 'LI', 'GDKT'], X71: ['VA', 'LI', 'IT'], X72: ['VA', 'LI', 'TECH'], X73: ['VA', 'LI', 'AGRI'],
    X74: ['VA', 'DI', 'GDKT'], X75: ['VA', 'DI', 'IT'], X76: ['VA', 'DI', 'TECH'], X77: ['VA', 'DI', 'AGRI'],
    X78: ['VA', 'GDKT', 'EN'], X79: ['VA', 'EN', 'IT'], X80: ['VA', 'EN', 'TECH'], X81: ['VA', 'EN', 'AGRI'],
    Y07: ['VA', 'GDKT', 'IT'], Y08: ['VA', 'GDKT', 'TECH'], Y09: ['VA', 'GDKT', 'AGRI'], Y10: ['VA', 'IT', 'TECH'], Y11: ['VA', 'IT', 'AGRI'],
  };

  // Cấu trúc kỳ thi qua các năm (để hiển thị ở mục Kỳ thi).
  const YEARS = [
    { years: '2022 – 2024', text: '5 bài thi: Toán, Ngữ văn, Ngoại ngữ và 1 trong 2 bài tổ hợp: KHTN (Vật lý, Hóa học, Sinh học) hoặc KHXH (Lịch sử, Địa lý, GDCD).' },
    { years: '2025 – 2026', text: '4 môn: Ngữ văn, Toán bắt buộc và 2 môn tự chọn. Đề bám chương trình 2018, chủ yếu lớp 12, có câu đúng–sai và câu trả lời ngắn.' },
    { years: '2027', text: 'Dự thảo quy chế (Bộ GD&ĐT lấy ý kiến tháng 12/2026) giữ phương án như 2025: Toán, Ngữ văn và 2 trong 10 môn tự chọn, thi trong 3 buổi. Bộ chưa công bố lịch thi.' },
  ];

  const nameOf = (id) => (id === 'TO' ? 'Toán' : id === 'VA' ? 'Ngữ văn' : (SUBJECTS[id] || {}).name || id);

  // Chuẩn hóa khóa tổ hợp từ danh sách mã môn tự chọn.
  function comboKey(ids) {
    return [...ids].sort().join('|');
  }

  function validPair(ids) {
    if (!ids || ids.length !== 2 || ids[0] === ids[1]) return false;
    if (!ids.every((id) => ELECTIVES.some((e) => e.id === id))) return false;
    const k = comboKey(ids);
    return !EXCLUSIVE.some((p) => comboKey(p) === k);
  }

  // Các khối dùng được khi thi Toán, Ngữ văn và 2 môn tự chọn: khối có đủ 3 môn trong 4 môn đã thi.
  function khoiFor(ids) {
    if (!validPair(ids)) return null;
    const have = new Set(['TO', 'VA', ...ids]);
    return Object.keys(KHOI).filter((k) => KHOI[k].every((m) => have.has(m)));
  }

  // Mọi tổ hợp thi hợp lệ (2 môn tự chọn), kèm các khối tương ứng.
  function allCombos() {
    const out = [];
    for (let i = 0; i < ELECTIVES.length; i += 1) {
      for (let j = i + 1; j < ELECTIVES.length; j += 1) {
        const ids = [ELECTIVES[i].id, ELECTIVES[j].id];
        if (validPair(ids)) out.push({ ids, khoi: khoiFor(ids) });
      }
    }
    return out;
  }

  // Điểm tối đa từng phần và cả đề trắc nghiệm.
  function partMax(id) {
    const s = SUBJECTS[id];
    if (!s || !s.parts) return null;
    return s.parts.map(([n, each]) => Math.round(n * each * 100) / 100);
  }

  return { SUBJECTS, ELECTIVES, EXCLUSIVE, KHOI, YEARS, nameOf, comboKey, validPair, khoiFor, allCombos, partMax };
});
