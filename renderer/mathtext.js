/* Hiển thị phân số dạng sách giáo khoa: tìm "a/b" trong chữ một dòng như "(x + 2)/(x − 2)", "1/2", "x³/3"
   để giao diện vẽ tử số trên, mẫu số dưới. Logic thuần, không phụ thuộc DOM; phần vẽ ở app.js.
   Bỏ qua đơn vị (km/h, m/s, g/mol), ngày tháng (2/9/1945), chữ thường (và/hoặc, đ/kg). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VungMath = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻';
  const SUB = '₀₁₂₃₄₅₆₇₈₉₊₋ₙₖᵢ';
  // Kí tự có thể nằm trong một "khối" của phân số (số, biến, căn, mũ, chỉ số).
  const ATOM = new RegExp('[0-9A-Za-zπα-ωΔℓ,√\'′°' + SUP + SUB + ']');
  const LETTER = /\p{L}/u;
  const UNITS = new Set(['km', 'h', 'm', 's', 'kg', 'g', 'mg', 'mol', 'l', 'L', 'ml', 'mL', 'cm', 'mm', 'dm', 'min', 'J', 'kJ', 'W', 'kW', 'kWh', 'N', 'Pa', 'K', 'V', 'A', 'C', 'Hz', 'rad', 'cd', 'lít', 'phút', 'giờ', 'ngày', 'tấn', 'năm', 'ha', 'đ']);

  // Đơn vị đo, kể cả đơn vị ghép bằng dấu nhân: kg·K, N·m.
  function isUnit(s) {
    const t = String(s).replace(new RegExp('[' + SUP + ']', 'g'), '').replace(/^\((.*)\)$/, '$1');
    return t.split('·').every((x) => UNITS.has(x));
  }
  // Một từ (tên thư mục, chữ tiếng Việt không dấu) thay vì một biến: figures, tap2, bai.
  const FUNCS = /^(sin|cos|tan|tg|cot|cotg|log|ln|lg|exp)$/;
  function isWord(s) { const m = /^([a-z]{3,})\d*$/.exec(s); return !!m && !FUNCS.test(m[1]); }

  // Khối bên trái dấu "/" kết thúc tại vị trí end (vị trí ngay trước dấu "/"). Trả về chỉ số bắt đầu, hoặc -1.
  function leftStart(text, end) {
    let i = end;
    // Bỏ mũ sau ngoặc: (x + 1)³
    while (i >= 0 && SUP.includes(text[i])) i--;
    // Giá trị tuyệt đối: |q₁q₂|/r²
    if (i >= 0 && text[i] === '|') {
      const j = text.lastIndexOf('|', i - 1);
      if (j < 0) return -1;
      i = j;
      while (i - 1 >= 0 && ATOM.test(text[i - 1]) && text[i - 1] !== ',') i--;
      return i;
    }
    if (i >= 0 && text[i] === ')') {
      let depth = 0;
      for (; i >= 0; i--) {
        if (text[i] === ')') depth++;
        else if (text[i] === '(') { depth--; if (depth === 0) break; }
      }
      if (i < 0) return -1;
      // Tên hàm hoặc dấu căn đứng ngay trước ngoặc: f(x), √(x + 1), sin(x)
      while (i - 1 >= 0 && ATOM.test(text[i - 1]) && text[i - 1] !== ',') i--;
      return i;
    }
    i = end;
    while (i >= 0 && ATOM.test(text[i])) i--;
    const start = i + 1;
    if (start > end) return -1;
    // Dấu phẩy ở đầu khối là dấu câu, không thuộc số: "a, 1/2"
    let s = start;
    while (s <= end && text[s] === ',') s++;
    return s > end ? -1 : s;
  }

  // Khối bên phải dấu "/" bắt đầu tại start. Trả về chỉ số kết thúc (không gồm), hoặc -1.
  function rightEnd(text, start) {
    let i = start;
    if (text[i] === '(') {
      let depth = 0;
      for (; i < text.length; i++) {
        if (text[i] === '(') depth++;
        else if (text[i] === ')') { depth--; if (depth === 0) break; }
      }
      if (i >= text.length) return -1;
      i++;
      while (i < text.length && SUP.includes(text[i])) i++;
      return i;
    }
    while (i < text.length && ATOM.test(text[i])) {
      // Căn có ngoặc ở mẫu: 1/√(x + 1)
      if (text[i] === '√' && text[i + 1] === '(') {
        const e = rightEnd(text, i + 1);
        if (e < 0) return -1;
        i = e;
        continue;
      }
      i++;
      // Tên hàm có ngoặc ở mẫu: 1/cos(x)
      if (text[i] === '(' && /^[A-Za-z]+$/.test(text.slice(start, i))) {
        const e = rightEnd(text, i);
        if (e < 0) return -1;
        i = e;
        break;
      }
    }
    // Dấu phẩy, dấu chấm cuối là dấu câu.
    while (i > start && (text[i - 1] === ',' || text[i - 1] === '.')) i--;
    return i > start ? i : -1;
  }

  // Bỏ cặp ngoặc bao ngoài cả khối: (x + 2) thành x + 2 (khi vẽ dọc, ngoặc không cần nữa).
  function unwrap(s) {
    if (s[0] !== '(' || s[s.length - 1] !== ')') return s;
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') { depth--; if (depth === 0 && i < s.length - 1) return s; }
    }
    return s.slice(1, -1).trim();
  }

  /* Tách chữ thành các phần: { t: 'text', v } và { t: 'frac', num, den, raw }.
     Phân số lồng nhau ((1/2 + x)/3) lấy phân số ngoài cùng; tử và mẫu được tách tiếp khi vẽ. */
  function split(text) {
    const str = String(text == null ? '' : text);
    if (str.indexOf('/') < 0) return [{ t: 'text', v: str }];
    let found = [];
    for (let k = 0; k < str.length; k++) {
      if (str[k] !== '/') continue;
      const ls = leftStart(str, k - 1);
      const re = rightEnd(str, k + 1);
      if (re < 0 || ls < 0) continue;
      const before = ls > 0 ? str[ls - 1] : '';
      const after = re < str.length ? str[re] : '';
      // Ranh giới: không dính vào chữ khác, không nằm trong chuỗi a/b/c (ngày tháng, đường dẫn).
      if (before && (LETTER.test(before) || /[0-9/:._]/.test(before))) continue;
      if (after && (LETTER.test(after) || after === '/' || /[0-9_]/.test(after))) continue;
      const num = str.slice(ls, k);
      const den = str.slice(k + 1, re);
      if (isUnit(num) && isUnit(den)) continue;
      if (/^[0-9,]+$/.test(num) && isUnit(den)) continue;
      if (/^[0-9]+$/.test(num) && /^[0-9]{4}$/.test(den) && Number(num) <= 12) continue; // 9/2026
      if (isWord(num) || isWord(den)) continue;
      // Công thức hóa học, chữ viết hoa (AgNO₃/NH₃, Input/Output, TIME/DIV): không phải phân số.
      if (/[A-Z]{4,}/.test(num + ' ' + den)) continue;
      if ((/[A-Z][a-z]/.test(num) && !/^[0-9,]+$/.test(den)) || (/[A-Z][a-z]/.test(den) && !/^[0-9,]+$/.test(num))) continue;
      // Phân số chồng lên phân số đã tìm: nằm trọn bên trong thì phân số ngoài thay thế, cắt ngang thì bỏ.
      if (found.some((f) => (ls < f.ls && re > f.ls && re < f.re) || (ls > f.ls && ls < f.re && re > f.re))) continue;
      if (found.some((f) => ls >= f.ls && re <= f.re)) continue;
      found = found.filter((f) => !(f.ls >= ls && f.re <= re));
      found.push({ ls, re, num, den });
      k = re - 1;
    }
    found.sort((x, y) => x.ls - y.ls);
    const out = [];
    let last = 0;
    for (const f of found) {
      if (f.ls > last) out.push({ t: 'text', v: str.slice(last, f.ls) });
      out.push({ t: 'frac', num: unwrap(f.num), den: unwrap(f.den), raw: str.slice(f.ls, f.re) });
      last = f.re;
    }
    if (last < str.length) out.push({ t: 'text', v: str.slice(last) });
    return out.length ? out : [{ t: 'text', v: str }];
  }

  function hasFrac(text) { return split(text).some((p) => p.t === 'frac'); }

  return { split, hasFrac };
});
