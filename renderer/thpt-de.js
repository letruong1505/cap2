// Đề thi thử "Ôn thi THPT".
// 1) Ngữ văn: 2 đề tự luận do Nam Linh tự biên soạn (bài thơ, đoạn truyện viết mới, không chép từ sách hay đề thi). Học sinh làm bài
//    (có ô gõ bài), sau đó xem gợi ý và tự chấm theo từng ý (criteria: [nội dung, điểm]).
// 2) Các môn trắc nghiệm: dựng đề tự động từ câu hỏi các bài lớp 12 trong app, đúng số câu và thang điểm của đề thi thật:
//    Phần I lấy câu nhiều lựa chọn rải đều các chương; Phần II ghép 4 câu cùng chương thành 1 câu đúng–sai (mỗi ý là câu hỏi kèm một
//    câu trả lời, em xét câu trả lời đó đúng hay sai); Phần III lấy câu điền số. Ưu tiên câu em chưa gặp trong các đề trước.
// Phần dựng đề là logic thuần để kiểm thử trong Node.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.THPT_DE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const POEM_1 = [
    'Đầu ngõ nhà tôi có một ông già',
    'ba mươi năm ngồi dưới gốc bàng sửa xe đạp',
    'tiếng búa gõ vào vành bánh',
    'đều như nhịp thở của khu phố mỗi sáng.',
    '',
    'Ông không hỏi ai là ai',
    'chỉ hỏi: "Xe hỏng chỗ nào, cháu?"',
    'bàn tay đen dầu mỡ',
    'nắn lại chiếc nan cong như nắn lại một con đường.',
    '',
    'Những đứa trẻ năm nào dắt xe đến vá',
    'giờ đã đi xa bằng những chuyến bay đêm',
    'gốc bàng thay lá bao lần',
    'ông vẫn ngồi đó, bơm căng những vòng bánh nhỏ.',
    '',
    'Có hôm trời mưa không ai đến',
    'ông lau từng chiếc cờ lê như lau kỉ niệm',
    'rồi ngước nhìn ra đầu ngõ',
    'nơi những bánh xe đang lăn về phía ngày mai.',
    '',
    '(Người sửa xe đầu ngõ, Nam Linh Educenter biên soạn)',
  ].join('\n');

  const STORY_2 = [
    'Năm tôi vào lớp Mười, bố đóng cho tôi một chiếc bàn học. Gỗ là mấy tấm ván cũ bố tháo từ gian bếp, bào đi bào lại suốt ba buổi tối. Mặt bàn vẫn còn một vết cháy sém hình bầu dục, bố bảo: "Để đấy, vết của nồi cơm nhà mình."',
    'Lên lớp Mười hai, bạn bè tôi đăng ảnh góc học tập với đèn LED, bàn chỉnh độ cao, kệ sách màu trắng. Tôi nhìn chiếc bàn của mình, thấy nó thô và nặng như một khúc gỗ. Một tối, tôi nói với bố rằng con muốn mua bàn mới, ngồi bàn này con không tập trung được. Bố im lặng, rồi gật đầu: "Ừ, cuối tháng bố bán lứa lợn."',
    'Hôm sau tôi đi học về, thấy bố ngồi ngoài hiên, cái bàn lật ngửa. Bố đang chà giấy ráp lên mặt dưới, chỗ không ai nhìn thấy. Tôi định bảo bố đừng sửa nữa thì nhìn thấy những vạch khắc nhỏ dưới mặt bàn, cạnh mỗi vạch là một con số: 1m52, 1m58, 1m63. Đó là chiều cao của tôi mỗi đầu năm học. Tôi không biết bố đã đo lúc nào.',
    '"Bố chà cho phẳng để dán tờ giấy lên, sau này khắc tiếp cho em con," bố nói, không ngẩng lên.',
    'Cuối tháng, bố đưa tôi một xấp tiền gói trong túi ni lông. Tôi cầm, rồi để lại vào ngăn kéo chiếc bàn cũ. Tối đó tôi học đến khuya, tay chạm vào vết cháy hình bầu dục, thấy nó ấm.',
    '(Chiếc bàn học, Nam Linh Educenter biên soạn)',
  ].join('\n\n');

  const VAN = [
    {
      id: 'thpt-van-1', title: 'Ngữ văn · Đề số 1', minutes: 120,
      questions: [
        {
          label: 'Phần I. Đọc hiểu (4,0 điểm)',
          intro: 'Đọc bài thơ sau và thực hiện các yêu cầu:',
          passage: POEM_1,
          parts: [
            { id: 'tv1-1', points: 0.5, text: 'Câu 1. Xác định thể thơ của bài thơ.', answer: 'Thơ tự do.', criteria: [['Trả lời đúng thơ tự do', 0.5]] },
            { id: 'tv1-2', points: 0.5, text: 'Câu 2. Chỉ ra hai chi tiết miêu tả công việc của ông già sửa xe.', answer: 'Hai trong các chi tiết: tiếng búa gõ vào vành bánh; nắn lại chiếc nan cong; bơm căng những vòng bánh nhỏ; lau từng chiếc cờ lê.', criteria: [['Nêu đúng 1 chi tiết', 0.25], ['Nêu đúng chi tiết thứ hai', 0.25]] },
            { id: 'tv1-3', points: 1, text: 'Câu 3. Nêu tác dụng của biện pháp so sánh trong dòng thơ: "nắn lại chiếc nan cong như nắn lại một con đường".', answer: 'So sánh việc nắn chiếc nan xe cong với "nắn lại một con đường". Tác dụng: câu thơ giàu hình ảnh, gợi cảm; công việc nhỏ bé của ông được nâng lên thành việc giúp người khác đi tiếp con đường của mình; thể hiện sự trân trọng của nhân vật trữ tình với người lao động bình dị.', criteria: [['Chỉ ra hai vế so sánh', 0.25], ['Nêu tác dụng gợi hình, gợi cảm', 0.25], ['Nêu ý nghĩa: việc nhỏ giúp người khác đi tiếp con đường', 0.25], ['Nêu thái độ trân trọng người lao động', 0.25]] },
            { id: 'tv1-4', points: 1, text: 'Câu 4. Em hiểu như thế nào về hai dòng thơ: "Những đứa trẻ năm nào dắt xe đến vá / giờ đã đi xa bằng những chuyến bay đêm"?', answer: 'Thời gian trôi, những đứa trẻ từng nhờ ông vá xe đã trưởng thành, đi xa. Sự đối lập giữa người đi xa và ông già vẫn ở lại cho thấy ông lặng lẽ góp phần vào hành trình của bao người mà không đòi được nhớ đến.', criteria: [['Nêu được ý thời gian trôi, những đứa trẻ trưởng thành, đi xa', 0.5], ['Chỉ ra sự đối lập đi – ở và sự đóng góp thầm lặng của ông', 0.5]] },
            { id: 'tv1-5', points: 1, text: 'Câu 5. Từ bài thơ, em rút ra thông điệp gì cho bản thân? (Trình bày trong khoảng 5–7 dòng.)', answer: 'Gợi ý: trân trọng những người lao động bình thường quanh mình; mỗi công việc nhỏ làm tận tâm đều có ý nghĩa; biết ơn những người đã giúp mình lớn lên.', criteria: [['Nêu được một thông điệp phù hợp', 0.5], ['Có lí giải, liên hệ bản thân, đúng độ dài', 0.5]] },
          ],
        },
        {
          label: 'Phần II. Viết (6,0 điểm)',
          parts: [
            { id: 'tv1-6', points: 2, write: true, words: 200, text: 'Câu 1. Viết đoạn văn nghị luận (khoảng 200 chữ) phân tích hình tượng ông già sửa xe trong bài thơ.', answer: 'Mở đoạn: giới thiệu bài thơ và hình tượng ông già. Thân đoạn: ba mươi năm bên gốc bàng, công việc giản dị mà bền bỉ; tấm lòng không phân biệt ai ("Ông không hỏi ai là ai"); phép so sánh "nắn lại một con đường" cho thấy ông góp phần vào hành trình của người khác; hình ảnh "lau từng chiếc cờ lê như lau kỉ niệm" gợi sự gắn bó, tình yêu nghề; thể thơ tự do, giọng kể tâm tình. Kết đoạn: sự trân trọng người lao động thầm lặng.', criteria: [['Đúng hình thức đoạn văn, khoảng 200 chữ', 0.25], ['Câu mở đoạn nêu đúng vấn đề', 0.25], ['Phân tích được các chi tiết về công việc và tấm lòng của ông, có dẫn thơ', 0.75], ['Nhận xét được nghệ thuật (so sánh, thể thơ, giọng điệu)', 0.5], ['Câu kết nêu cảm nhận; đúng chính tả, ngữ pháp', 0.25]] },
            { id: 'tv1-7', points: 4, write: true, words: 600, text: 'Câu 2. Viết bài văn nghị luận (khoảng 600 chữ) trình bày suy nghĩ của em về ý nghĩa của sự tận tâm với những công việc bình thường đối với người trẻ hôm nay.', answer: 'Mở bài: nêu vấn đề. Thân bài: giải thích tận tâm (làm hết lòng, có trách nhiệm, kể cả việc nhỏ); biểu hiện ở người trẻ (học tập, việc nhà, làm thêm, làm tình nguyện); ý nghĩa (rèn tính kỉ luật, tạo uy tín, việc nhỏ làm tốt mở đường cho việc lớn, mang lại giá trị cho người khác); dẫn chứng thực tế cụ thể; phản đề (người trẻ coi thường việc nhỏ, chỉ muốn thành công nhanh, làm qua loa); bài học, hành động của bản thân. Kết bài: khẳng định lại vấn đề.', criteria: [['Đủ bố cục mở bài, thân bài, kết bài', 0.25], ['Xác định đúng vấn đề nghị luận', 0.25], ['Giải thích rõ khái niệm', 0.5], ['Bàn luận biểu hiện và ý nghĩa, lí lẽ thuyết phục', 1], ['Có dẫn chứng thực tế, cụ thể', 0.75], ['Bàn được ý kiến trái chiều', 0.5], ['Rút ra bài học và hành động của bản thân', 0.5], ['Diễn đạt mạch lạc, đúng chính tả, có sáng tạo', 0.25]] },
          ],
        },
      ],
    },
    {
      id: 'thpt-van-2', title: 'Ngữ văn · Đề số 2', minutes: 120,
      questions: [
        {
          label: 'Phần I. Đọc hiểu (4,0 điểm)',
          intro: 'Đọc đoạn trích sau và thực hiện các yêu cầu:',
          passage: STORY_2,
          parts: [
            { id: 'tv2-1', points: 0.5, text: 'Câu 1. Xác định ngôi kể của đoạn trích.', answer: 'Ngôi thứ nhất (người kể xưng "tôi").', criteria: [['Trả lời đúng ngôi thứ nhất', 0.5]] },
            { id: 'tv2-2', points: 0.5, text: 'Câu 2. Chiếc bàn học được bố làm từ chất liệu gì? Trên mặt bàn có dấu vết gì?', answer: 'Làm từ mấy tấm ván cũ tháo ở gian bếp; trên mặt bàn có vết cháy sém hình bầu dục (vết của nồi cơm).', criteria: [['Nêu đúng chất liệu', 0.25], ['Nêu đúng vết cháy sém hình bầu dục', 0.25]] },
            { id: 'tv2-3', points: 1, text: 'Câu 3. Nêu tác dụng của chi tiết những vạch khắc chiều cao dưới mặt bàn.', answer: 'Chi tiết bất ngờ, tạo bước ngoặt trong nhận thức của nhân vật "tôi"; cho thấy tình yêu thầm lặng, sự quan tâm tỉ mỉ của người bố qua từng năm; làm nổi bật chủ đề: giá trị của chiếc bàn nằm ở tình thương chứ không ở vẻ đẹp bề ngoài.', criteria: [['Nêu được vai trò tạo bước ngoặt, thay đổi nhận thức của "tôi"', 0.5], ['Nêu được tình yêu thầm lặng của bố và chủ đề đoạn trích', 0.5]] },
            { id: 'tv2-4', points: 1, text: 'Câu 4. Vì sao nhân vật "tôi" để lại xấp tiền vào ngăn kéo chiếc bàn cũ?', answer: 'Vì "tôi" hiểu chiếc bàn chứa đựng tình thương, công sức và kỉ niệm của bố, của gia đình; hiểu sự hi sinh của bố (bán lứa lợn); "tôi" không còn muốn so sánh với bạn bè, chọn giữ lại chiếc bàn cũ.', criteria: [['Nêu được sự thấu hiểu tình thương, công sức của bố', 0.5], ['Nêu được sự thay đổi: thôi so sánh, trân trọng điều mình có', 0.5]] },
            { id: 'tv2-5', points: 1, text: 'Câu 5. Câu văn cuối "tay chạm vào vết cháy hình bầu dục, thấy nó ấm" gợi cho em suy nghĩ gì? (Trình bày trong khoảng 5–7 dòng.)', answer: 'Gợi ý: cái "ấm" không phải nhiệt độ mà là hơi ấm của tình gia đình; điều giản dị, cũ kĩ có thể là chỗ dựa tinh thần; biết trân trọng những gì cha mẹ dành cho mình.', criteria: [['Hiểu được nghĩa hàm ẩn của chữ "ấm"', 0.5], ['Nêu suy nghĩ, liên hệ bản thân, đúng độ dài', 0.5]] },
          ],
        },
        {
          label: 'Phần II. Viết (6,0 điểm)',
          parts: [
            { id: 'tv2-6', points: 2, write: true, words: 200, text: 'Câu 1. Viết đoạn văn nghị luận (khoảng 200 chữ) phân tích nhân vật người bố trong đoạn trích.', answer: 'Mở đoạn: giới thiệu nhân vật người bố. Thân đoạn: người bố khéo tay, chịu khó (bào ván ba buổi tối); ít nói, thương con lặng lẽ (gật đầu bán lứa lợn, không trách con); tỉ mỉ, chu đáo (khắc chiều cao con mỗi năm, chà bàn để dành cho em); nghệ thuật: khắc họa qua hành động, lời nói ngắn, chi tiết đắt giá. Kết đoạn: hình ảnh người cha Việt Nam giản dị mà sâu nặng.', criteria: [['Đúng hình thức đoạn văn, khoảng 200 chữ', 0.25], ['Câu mở đoạn nêu đúng vấn đề', 0.25], ['Phân tích được phẩm chất người bố qua hành động, lời nói, có dẫn chứng', 0.75], ['Nhận xét được nghệ thuật xây dựng nhân vật', 0.5], ['Câu kết nêu cảm nhận; đúng chính tả, ngữ pháp', 0.25]] },
            { id: 'tv2-7', points: 4, write: true, words: 600, text: 'Câu 2. Viết bài văn nghị luận (khoảng 600 chữ) bàn về áp lực phải "bằng bạn bằng bè" của người trẻ trong thời mạng xã hội.', answer: 'Mở bài: nêu vấn đề. Thân bài: giải thích (áp lực so sánh về đồ dùng, ngoại hình, thành tích với bạn bè, nhất là qua mạng xã hội); biểu hiện; nguyên nhân (mạng xã hội chỉ cho thấy mặt đẹp, tâm lí sợ bị bỏ lại, kì vọng của người lớn); tác hại (tự ti, chi tiêu quá sức, áp lực lên gia đình, mất tập trung vào mục tiêu riêng); mặt tích cực nếu biết so sánh đúng cách (lấy bạn làm động lực); dẫn chứng; giải pháp (biết mình là ai, đặt mục tiêu riêng, dùng mạng xã hội có giới hạn, trò chuyện với gia đình). Kết bài: khẳng định giá trị của việc sống là chính mình.', criteria: [['Đủ bố cục mở bài, thân bài, kết bài', 0.25], ['Xác định đúng vấn đề nghị luận', 0.25], ['Giải thích rõ vấn đề và nêu biểu hiện', 0.5], ['Phân tích nguyên nhân, tác hại, lí lẽ thuyết phục', 1], ['Có dẫn chứng thực tế, cụ thể', 0.75], ['Nhìn nhận được mặt tích cực hoặc ý kiến trái chiều', 0.5], ['Nêu giải pháp, bài học của bản thân', 0.5], ['Diễn đạt mạch lạc, đúng chính tả, có sáng tạo', 0.25]] },
          ],
        },
      ],
    },
  ];

  const r2 = (x) => Math.round(x * 100) / 100;
  const maxPoints = (e) => r2(e.questions.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.points, 0), 0));
  // ticks: { "<id phần>:<chỉ số ý>": true }
  function scoreSelf(e, ticks) {
    let s = 0;
    e.questions.forEach((q) => q.parts.forEach((p) => p.criteria.forEach(([, pts], i) => { if (ticks && ticks[`${p.id}:${i}`]) s += pts; })));
    return r2(s);
  }

  // ---- Dựng đề trắc nghiệm tự động ----

  // Bộ sinh số ngẫu nhiên có hạt giống: cùng hạt giống ra cùng đề.
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const NUM = /^[-−]?\d+(?:[.,]\d+)?(?:\/\d+)?$/;
  const numericText = (v) => NUM.test(String(v).trim().replace(/\s/g, ''));
  const usable = (it) => !(it.figure && !it.figureSvg);

  // Gom câu hỏi từ các bài: lessons = [{ chapter, file, items }]. Trả về { mcq: [...], fill: [...] } có key và chapter.
  function collect(lessons) {
    const mcq = []; const fill = [];
    for (const l of lessons || []) {
      for (const it of l.items || []) {
        if (!it || !usable(it)) continue;
        const key = `${l.file}#${it.id}`;
        const base = Object.assign({}, it, { key, chapter: l.chapter || '' });
        if (it.type === 'mcq' && Array.isArray(it.choices) && it.choices.length >= 2 && Number.isInteger(it.answer) && it.choices[it.answer] !== undefined) mcq.push(base);
        else if (it.type === 'fill' && numericText(it.answer)) fill.push(base);
      }
    }
    return { mcq, fill };
  }

  // Lấy n câu rải đều các chương: mỗi chương xáo trộn, câu chưa gặp lên trước, rồi lấy lần lượt mỗi chương một câu.
  function spread(list, n, rand, seen, used) {
    const by = new Map();
    for (const it of shuffle(list, rand)) {
      if (used.has(it.key)) continue;
      if (!by.has(it.chapter)) by.set(it.chapter, []);
      by.get(it.chapter).push(it);
    }
    for (const arr of by.values()) arr.sort((a, b) => (seen.has(a.key) ? 1 : 0) - (seen.has(b.key) ? 1 : 0));
    const chapters = shuffle([...by.keys()], rand);
    const out = [];
    while (out.length < n && chapters.some((c) => by.get(c).length)) {
      for (const c of chapters) {
        if (out.length >= n) break;
        const it = by.get(c).shift();
        if (it) { out.push(it); used.add(it.key); }
      }
    }
    return out;
  }

  const stemOf = (s) => String(s || '').trim();
  const ID = (p, k) => `p${p}q${String(k).padStart(2, '0')}`;

  // Đề theo cấu trúc parts: [[n1, mỗi câu], [n2, 1], [n3, mỗi câu]]. pool từ collect(). opts: { seed, seen: Set|mảng key }.
  // Trả về { items, keys, short: { p1, p2, p3 } } (short: số câu còn thiếu nếu ngân hàng không đủ).
  function build(parts, pool, opts) {
    const o = opts || {};
    const rand = rng(o.seed || 1);
    const seen = o.seen instanceof Set ? o.seen : new Set(o.seen || []);
    const used = new Set();
    const [[n1], [n2], [n3]] = parts;
    const items = [];

    // Phần II trước, vì cần 4 câu cùng chương.
    const p2 = [];
    if (n2 > 0) {
      const by = new Map();
      for (const it of shuffle(pool.mcq, rand)) {
        if (!by.has(it.chapter)) by.set(it.chapter, []);
        by.get(it.chapter).push(it);
      }
      for (const arr of by.values()) arr.sort((a, b) => (seen.has(a.key) ? 1 : 0) - (seen.has(b.key) ? 1 : 0));
      const chapters = shuffle([...by.keys()].filter((c) => by.get(c).length >= 4), rand);
      for (const c of chapters) {
        if (p2.length >= n2) break;
        const four = by.get(c).slice(0, 4);
        four.forEach((x) => used.add(x.key));
        p2.push({ chapter: c, four });
      }
    }

    // Phần III: câu điền số; thiếu thì lấy câu nhiều lựa chọn có đáp án là số.
    let p3 = [];
    if (n3 > 0) {
      p3 = spread(pool.fill, n3, rand, seen, used);
      if (p3.length < n3) {
        const numMcq = pool.mcq.filter((it) => numericText(it.choices[it.answer]));
        p3 = p3.concat(spread(numMcq, n3 - p3.length, rand, seen, used).map((it) => Object.assign({}, it, { type: 'fill', answer: String(it.choices[it.answer]).replace('−', '-').replace(',', '.'), choices: undefined })));
      }
    }

    const p1 = spread(pool.mcq, n1, rand, seen, used);

    p1.forEach((it, i) => items.push({ id: ID(1, i + 1), part: 1, type: 'mcq', level: it.level, stem: it.stem, choices: it.choices, answer: it.answer, explain: it.explain, wrong_explain: it.wrong_explain, figureSvg: it.figureSvg, topic: it.chapter, key: it.key }));
    p2.forEach((g, i) => {
      const statements = g.four.map((it, k) => {
        const truth = rand() < 0.5;
        const wrong = it.choices.map((_, j) => j).filter((j) => j !== it.answer);
        const idx = truth || !wrong.length ? it.answer : wrong[Math.floor(rand() * wrong.length)];
        const why = !truth && it.wrong_explain && it.wrong_explain[idx] ? `${it.wrong_explain[idx]} ` : '';
        return {
          text: `${stemOf(it.stem)} → ${it.choices[idx]}`,
          truth: idx === it.answer,
          explain: idx === it.answer ? (it.explain || '') : `${why}Đáp án đúng: ${it.choices[it.answer]}. ${it.explain || ''}`.trim(),
          key: it.key,
          n: k,
        };
      });
      items.push({ id: ID(2, i + 1), part: 2, type: 'tf', stem: `Chủ đề: ${g.chapter}`, tfNote: 'Mỗi ý là một câu hỏi kèm một câu trả lời (sau dấu →). Câu trả lời đó đúng hay sai?', statements, topic: g.chapter });
    });
    p3.forEach((it, i) => items.push({ id: ID(3, i + 1), part: 3, type: 'fill', level: it.level, stem: it.stem, answer: it.answer, explain: it.explain, figureSvg: it.figureSvg, topic: it.chapter, key: it.key }));

    const keys = [...used];
    return { items, keys, short: { p1: Math.max(0, n1 - p1.length), p2: Math.max(0, n2 - p2.length), p3: Math.max(0, n3 - p3.length) } };
  }

  return { VAN, maxPoints, scoreSelf, rng, shuffle, collect, build, numericText };
});
