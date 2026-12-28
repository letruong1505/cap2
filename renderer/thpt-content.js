// Nội dung "Ôn thi THPT" (lớp 12), dùng chung cả nước: cách tính điểm tốt nghiệp, lộ trình ôn, cách ôn từng môn, mẹo ngày thi.
// Do Nam Linh tự biên soạn theo chương trình GDPT 2018 và định dạng đề thi từ 2025 (Quyết định 764/QĐ-BGDĐT, đề 2025, 2026 giữ nguyên).
// Mã môn khớp renderer/thpt-exam-data.js. Kiểm tra lại khi Bộ GD&ĐT ban hành quy chế và lịch thi 2027.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.THPT_CONTENT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const UPDATED = '2026-12-28';

  // Điểm tốt nghiệp và điểm xét tuyển: những gì cần biết để đặt mục tiêu.
  const SCORING = [
    'Điểm xét tốt nghiệp gồm 50% điểm thi (trung bình 4 bài thi) và 50% điểm học tập (điểm trung bình cả năm lớp 10, 11, 12, lớp 12 tính nặng nhất), cộng điểm ưu tiên, khuyến khích nếu có (Thông tư 24/2024/TT-BGDĐT, Điều 44).',
    'Đỗ tốt nghiệp khi điểm xét tốt nghiệp từ 5 trở lên và không có bài thi nào từ 1 điểm trở xuống.',
    'Xét tuyển đại học bằng điểm thi: điểm khối là tổng 3 môn của khối (thang 30), cộng điểm ưu tiên khu vực, đối tượng. Từ 22,5 điểm trở lên, điểm ưu tiên giảm dần.',
    'Mỗi trường chọn khối riêng cho từng ngành và có thể quy định độ lệch điểm giữa các khối. Luôn đọc đề án tuyển sinh của trường trước khi đăng ký.',
  ];

  // Lộ trình chung từ tháng 1 đến ngày thi (thường giữa tháng 6).
  const ROADMAP = [
    {
      phase: 'Giai đoạn 1', when: 'Tháng 1 – tháng 2', goal: 'Biết mình đang ở đâu, lấp kiến thức gốc',
      tasks: [
        'Chốt 2 môn tự chọn và khối xét tuyển dự định (mục Chọn tổ hợp).',
        'Làm 1 đề thi thử mỗi môn để có điểm xuất phát; ghi lại chủ đề sai nhiều.',
        'Ôn lại kiến thức lớp 12 học kì 1 theo chương: đọc lý thuyết, làm Ôn tập chương trong app.',
        'Mỗi ngày 60–90 phút cho 2 môn, xoay vòng 4 môn trong tuần.',
      ],
    },
    {
      phase: 'Giai đoạn 2', when: 'Tháng 3 – tháng 4', goal: 'Ôn theo chuyên đề, quen dạng câu mới',
      tasks: [
        'Ôn từng chuyên đề trọng tâm (mục Ôn từng môn), học xong chuyên đề nào làm Ôn tập chương đó.',
        'Luyện riêng câu đúng–sai: đọc kĩ từng ý, gạch chữ "luôn", "chỉ", "không".',
        'Luyện câu trả lời ngắn: tính ra số, làm tròn đúng yêu cầu.',
        'Mỗi tuần 1 đề thi thử mỗi môn, chữa hết câu sai vào sổ.',
      ],
    },
    {
      phase: 'Giai đoạn 3', when: 'Tháng 5', goal: 'Ôn tổng hợp, tăng tốc độ',
      tasks: [
        'Ôn lại phần lớp 10, 11 có trong đề (Toán, Lý, Hóa, Sinh, Sử).',
        'Mỗi tuần 2 đề mỗi môn, làm đúng giờ, không xem đáp án giữa chừng.',
        'Xem lại Sổ câu sai: chủ đề sai lặp lại thì học lại từ lý thuyết.',
        'Ngữ văn: mỗi tuần viết 1 đoạn văn 200 chữ và 1 bài văn 600 chữ, tự chấm theo ý.',
      ],
    },
    {
      phase: 'Giai đoạn 4', when: 'Tháng 6 đến ngày thi', goal: 'Giữ phong độ, quen giờ thi',
      tasks: [
        'Thi thử đúng khung giờ thi thật: Ngữ văn, Toán buổi sáng; bài tự chọn theo lịch.',
        'Không học thêm kiến thức mới; ôn công thức, mốc, sơ đồ đã tóm tắt.',
        'Ngủ đủ 7–8 tiếng, ăn uống điều độ; chuẩn bị giấy tờ, đồ dùng từ trước 2 ngày.',
      ],
    },
  ];

  // Tuần mẫu: 4 môn thi, xoay vòng.
  const WEEK = [
    ['Thứ 2', 'Toán + môn tự chọn 1'],
    ['Thứ 3', 'Ngữ văn + môn tự chọn 2'],
    ['Thứ 4', 'Toán + môn tự chọn 1'],
    ['Thứ 5', 'Ngữ văn + môn tự chọn 2'],
    ['Thứ 6', 'Ôn lại Sổ câu sai cả 4 môn'],
    ['Thứ 7', 'Thi thử 1–2 môn đúng giờ'],
    ['Chủ nhật', 'Chữa đề, nghỉ ngơi'],
  ];

  // Mẹo ngày thi chung và chia giờ theo môn.
  const EXAM_DAY = [
    'Có mặt trước giờ thi ít nhất 30 phút; mang căn cước, giấy báo dự thi, bút, thước, máy tính cầm tay được phép mang.',
    'Không mang điện thoại, đồng hồ thông minh, tài liệu vào phòng thi. Môn Địa lý không được mang Atlat.',
    'Tô phiếu trả lời trắc nghiệm ngay sau mỗi phần, đừng để dồn đến cuối giờ.',
    'Câu đúng–sai: mỗi ý chấm riêng, đúng 1 ý cũng có điểm, nên không bỏ trống ý nào.',
    'Câu trả lời ngắn: tô đúng dấu trừ, dấu phẩy và làm tròn theo yêu cầu của đề.',
  ];

  // Môn thi: cách ôn, chủ đề trọng tâm, dạng câu, lỗi hay gặp, kĩ năng tự đánh giá.
  // topics[].points: các ý cần nắm. dang: [tên dạng, cách làm]. skills: câu tự đánh giá (học sinh tích khi đã làm được).
  const GUIDES = {
    TO: {
      goal: 'Chắc 7 điểm từ Phần I, II; dành thời gian còn lại cho Phần III.',
      scope: 'Chủ yếu Toán 12, có một phần Toán 11 (mũ – logarit, xác suất, hình học không gian) và ít câu Toán 10.',
      topics: [
        { name: 'Ứng dụng đạo hàm, khảo sát hàm số', points: ['Đơn điệu, cực trị từ bảng biến thiên, đồ thị f\'(x)', 'Giá trị lớn nhất, nhỏ nhất trên đoạn', 'Tiệm cận đứng, ngang, xiên', 'Bài toán tối ưu thực tế (chi phí, thể tích, lợi nhuận)'] },
        { name: 'Nguyên hàm, tích phân', points: ['Bảng nguyên hàm cơ bản', 'Tích phân, tính chất', 'Diện tích hình phẳng, thể tích khối tròn xoay', 'Bài toán quãng đường từ vận tốc'] },
        { name: 'Vectơ và tọa độ trong không gian', points: ['Tọa độ vectơ, tích vô hướng', 'Phương trình mặt phẳng, đường thẳng, mặt cầu', 'Góc, khoảng cách', 'Bài toán thực tế (drone, ra đa, ánh sáng)'] },
        { name: 'Thống kê và xác suất', points: ['Khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn của mẫu ghép nhóm', 'Xác suất có điều kiện', 'Công thức xác suất toàn phần, công thức Bayes'] },
        { name: 'Phần lớp 11', points: ['Hàm số mũ, logarit, phương trình, bất phương trình', 'Cấp số cộng, cấp số nhân', 'Quan hệ vuông góc, góc và khoảng cách trong không gian'] },
      ],
      dang: [
        ['Trắc nghiệm 4 phương án', 'Làm nhanh câu Biết, Hiểu trong khoảng 20 phút. Dùng máy tính kiểm tra đáp án khi được.'],
        ['Đúng–sai', 'Mỗi câu có 4 ý thường tăng dần độ khó. Ý a, b thường làm được ngay; ý d cần tính toán, để sau.'],
        ['Trả lời ngắn', 'Kết quả là một số, tối đa 4 kí tự kể cả dấu. Đọc kĩ yêu cầu làm tròn (đến hàng phần chục, phần trăm).'],
      ],
      mistakes: ['Quên điều kiện xác định khi giải phương trình logarit.', 'Nhầm diện tích hình phẳng khi đồ thị đổi dấu, quên giá trị tuyệt đối.', 'Làm tròn sớm ở bước giữa làm lệch kết quả cuối.', 'Tô sai dấu âm hoặc dấu phẩy ở phần trả lời ngắn.'],
      skills: ['Đọc được tính đơn điệu, cực trị từ bảng biến thiên và đồ thị', 'Tìm được giá trị lớn nhất, nhỏ nhất trên đoạn', 'Tính được tích phân và diện tích hình phẳng', 'Viết được phương trình mặt phẳng, đường thẳng', 'Tính được góc, khoảng cách trong không gian tọa độ', 'Dùng được công thức xác suất toàn phần và Bayes', 'Tính được phương sai, độ lệch chuẩn của mẫu ghép nhóm', 'Giải được bài toán tối ưu thực tế bằng đạo hàm'],
    },
    VA: {
      goal: 'Đọc hiểu chắc 3–3,5 điểm; đoạn văn đúng hình thức; bài văn đủ ý, có dẫn chứng.',
      scope: 'Văn bản đọc hiểu nằm ngoài sách giáo khoa (thơ, truyện, kí, kịch, nghị luận, văn bản thông tin). Đề không phụ thuộc bộ sách nào.',
      topics: [
        { name: 'Đọc hiểu (4 điểm)', points: ['Nhận biết thể loại, phương thức biểu đạt, nhân vật, người kể chuyện, chi tiết', 'Biện pháp tu từ và tác dụng', 'Nội dung, chủ đề, thông điệp', 'Trả lời đúng số câu, số dòng đề yêu cầu'] },
        { name: 'Đoạn văn nghị luận văn học khoảng 200 chữ (2 điểm)', points: ['Phân tích một đoạn thơ, nhân vật, chi tiết trong văn bản đọc hiểu', 'Đúng hình thức đoạn: một chữ viết hoa đầu đoạn, không xuống dòng', 'Câu mở đoạn nêu vấn đề, câu kết đoạn khép lại'] },
        { name: 'Bài văn nghị luận khoảng 600 chữ (4 điểm)', points: ['Thường là nghị luận xã hội về tư tưởng, lối sống, vấn đề của người trẻ thời nay', 'Bố cục 3 phần; giải thích, bàn luận, dẫn chứng, phản đề, bài học', 'Dẫn chứng thật, cụ thể, có nguồn rõ ràng'] },
      ],
      dang: [
        ['Câu hỏi nhận biết', 'Trả lời ngắn, đúng trọng tâm, dẫn từ ngữ trong văn bản.'],
        ['Câu hỏi hiểu, vận dụng', 'Nêu ý chính rồi giải thích; câu hỏi về thông điệp cần lí giải vì sao.'],
        ['Đoạn văn 200 chữ', 'Lập dàn ý 3–4 ý trong 5 phút; mỗi ý có dẫn chứng từ văn bản.'],
        ['Bài văn 600 chữ', 'Dành 10 phút lập dàn ý; mỗi luận điểm một đoạn; luôn có phần phản đề và bài học.'],
      ],
      mistakes: ['Đoạn văn xuống dòng hoặc quá dài so với 200 chữ.', 'Bài nghị luận xã hội kể lan man, thiếu lí lẽ.', 'Dẫn chứng chung chung, bịa số liệu.', 'Hết giờ vì sa đà phần đọc hiểu.'],
      skills: ['Xác định đúng thể loại, phương thức biểu đạt', 'Gọi tên và nêu được tác dụng của biện pháp tu từ', 'Rút ra được thông điệp có lí giải', 'Viết đoạn văn 200 chữ đúng hình thức trong 25 phút', 'Lập dàn ý bài nghị luận xã hội trong 10 phút', 'Có sẵn 5–6 dẫn chứng thực tế cho các chủ đề quen thuộc', 'Viết bài văn 600 chữ trong 55 phút'],
    },
    EN: {
      goal: 'Trên 8 điểm cần đọc nhanh và chắc từ vựng theo chủ đề.',
      scope: '40 câu trắc nghiệm, chủ yếu kĩ năng đọc: đề 2025, 2026 không còn câu phát âm, trọng âm riêng lẻ.',
      topics: [
        { name: 'Điền từ vào thông báo, quảng cáo, tờ rơi', points: ['Từ loại, cụm động từ, giới từ đi kèm', 'Mạo từ, lượng từ, đại từ quan hệ', 'Kết hợp từ (collocation)'] },
        { name: 'Sắp xếp câu thành đoạn văn, lá thư', points: ['Câu mở, câu chủ đề, từ nối', 'Trình tự thời gian, nguyên nhân – kết quả'] },
        { name: 'Điền câu, cụm từ vào đoạn văn', points: ['Mệnh đề quan hệ, phân từ, mệnh đề chỉ mục đích', 'Liên kết với câu trước và sau chỗ trống'] },
        { name: 'Đọc hiểu 2 bài', points: ['Ý chính, tiêu đề', 'Chi tiết, đúng – không được nhắc đến', 'Từ đồng nghĩa, trái nghĩa theo ngữ cảnh', 'Đại từ thay thế, suy luận, tóm tắt đoạn'] },
      ],
      dang: [
        ['Điền từ', 'Đọc cả câu, xác định từ loại cần điền trước khi nhìn 4 phương án.'],
        ['Sắp xếp câu', 'Tìm câu mở và câu kết trước; loại phương án sai ngay khi câu đầu không khớp.'],
        ['Đọc hiểu', 'Đọc câu hỏi trước, gạch từ khóa, rồi tìm đoạn chứa thông tin.'],
      ],
      mistakes: ['Chọn theo cảm giác "nghe quen" mà không xét ngữ pháp.', 'Hiểu từ theo nghĩa thường gặp, không theo ngữ cảnh.', 'Đọc kĩ từng chữ bài đọc dài nên hết giờ.'],
      skills: ['Nắm từ vựng 10 chủ đề lớp 12', 'Phân biệt được từ loại qua hậu tố', 'Dùng đúng mệnh đề quan hệ và phân từ', 'Sắp xếp được câu thành đoạn văn mạch lạc', 'Làm xong 40 câu trong 45 phút'],
    },
    PH: {
      goal: 'Chắc Phần I và các ý a, b của Phần II; luyện tính nhanh cho Phần III.',
      scope: 'Vật lý 12: vật lý nhiệt, khí lí tưởng, từ trường, vật lý hạt nhân. Câu hỏi gắn thực tế nhiều.',
      topics: [
        { name: 'Vật lý nhiệt', points: ['Cấu trúc chất, sự chuyển thể', 'Nội năng, định luật I nhiệt động lực học', 'Nhiệt dung riêng, nhiệt nóng chảy riêng, nhiệt hóa hơi riêng', 'Thang nhiệt độ Celsius – Kelvin'] },
        { name: 'Khí lí tưởng', points: ['Mô hình động học phân tử', 'Định luật Boyle, Charles; phương trình trạng thái', 'Áp suất khí và động năng trung bình phân tử'] },
        { name: 'Từ trường', points: ['Cảm ứng từ, lực từ lên dây dẫn', 'Từ thông, hiện tượng cảm ứng điện từ, định luật Lenz, Faraday', 'Máy phát điện xoay chiều, đại lượng hiệu dụng', 'Sóng điện từ'] },
        { name: 'Vật lý hạt nhân', points: ['Cấu tạo hạt nhân, đồng vị', 'Độ hụt khối, năng lượng liên kết', 'Phóng xạ, chu kì bán rã, độ phóng xạ', 'Ứng dụng và an toàn phóng xạ'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Nhớ đơn vị và công thức; câu đồ thị đọc kĩ trục.'],
        ['Đúng–sai theo tình huống thí nghiệm', 'Ý a, b thường là lý thuyết; ý c, d cần tính, làm ra nháp rồi so.'],
        ['Trả lời ngắn', 'Đổi đơn vị trước khi tính (°C sang K, g sang kg); làm tròn đúng yêu cầu.'],
      ],
      mistakes: ['Quên đổi nhiệt độ sang Kelvin trong định luật chất khí.', 'Nhầm nhiệt lượng thu và tỏa trong cân bằng nhiệt.', 'Nhầm số hạt còn lại và số hạt đã phân rã.'],
      skills: ['Giải được bài cân bằng nhiệt', 'Dùng được phương trình trạng thái khí lí tưởng', 'Xác định được chiều dòng điện cảm ứng', 'Tính được giá trị hiệu dụng của dòng điện xoay chiều', 'Tính được năng lượng liên kết riêng', 'Tính được lượng chất phóng xạ còn lại sau thời gian t'],
    },
    CH: {
      goal: 'Nắm chắc lý thuyết hữu cơ và điện hóa; luyện bài tính cho Phần III.',
      scope: 'Hóa học 12 là chính, có câu hỏi lớp 10, 11 (cân bằng, tốc độ phản ứng, nitrogen, sulfur, hydrocarbon).',
      topics: [
        { name: 'Ester – lipid, xà phòng và chất giặt rửa', points: ['Cấu tạo, gọi tên, thủy phân ester', 'Chất béo, phản ứng xà phòng hóa'] },
        { name: 'Carbohydrate', points: ['Glucose, fructose, saccharose, tinh bột, cellulose', 'Phản ứng tráng bạc, thủy phân'] },
        { name: 'Hợp chất chứa nitrogen và polymer', points: ['Amine, amino acid, peptide, protein, enzyme', 'Polymer, chất dẻo, tơ, cao su, keo dán'] },
        { name: 'Pin điện và điện phân', points: ['Thế điện cực chuẩn, dãy điện hóa', 'Pin Galvani, sức điện động', 'Điện phân dung dịch, nóng chảy; ứng dụng'] },
        { name: 'Kim loại', points: ['Đại cương kim loại, hợp kim, ăn mòn', 'Nhóm IA, IIA; nước cứng', 'Kim loại chuyển tiếp dãy thứ nhất, phức chất'] },
      ],
      dang: [
        ['Trắc nghiệm lý thuyết', 'Học theo bảng so sánh tính chất các chất cùng nhóm.'],
        ['Đúng–sai theo thí nghiệm', 'Viết phương trình phản ứng ra nháp trước khi xét từng ý.'],
        ['Trả lời ngắn', 'Dùng bảo toàn khối lượng, bảo toàn nguyên tố, bảo toàn electron.'],
      ],
      mistakes: ['Nhầm cấu tạo đồng phân ester.', 'Quên chất nào có phản ứng tráng bạc.', 'Viết sai sản phẩm ở điện cực khi điện phân dung dịch.'],
      skills: ['Gọi tên và viết được phản ứng thủy phân ester', 'Phân biệt được các carbohydrate', 'Viết được cấu tạo peptide đơn giản', 'Xác định được cực âm, cực dương và phản ứng trong pin', 'Giải được bài điện phân cơ bản', 'Nêu được cách chống ăn mòn kim loại'],
    },
    BI: {
      goal: 'Chắc lý thuyết di truyền, tiến hóa, sinh thái; luyện bài tập di truyền cho Phần III.',
      scope: 'Sinh học 12 là chính, có câu lớp 10, 11 (tế bào, chuyển hóa năng lượng, sinh lý thực vật, động vật).',
      topics: [
        { name: 'Di truyền phân tử và nhiễm sắc thể', points: ['Gene, nhân đôi, phiên mã, dịch mã', 'Điều hòa biểu hiện gene, operon lac', 'Đột biến gene, đột biến nhiễm sắc thể'] },
        { name: 'Quy luật di truyền', points: ['Mendel, tương tác gene', 'Liên kết gene, hoán vị gene, liên kết giới tính', 'Di truyền ngoài nhân, tương tác kiểu gene – môi trường'] },
        { name: 'Di truyền quần thể và di truyền người', points: ['Tần số allele, cân bằng Hardy – Weinberg', 'Phả hệ, bệnh di truyền ở người', 'Công nghệ gene, ứng dụng'] },
        { name: 'Tiến hóa', points: ['Bằng chứng tiến hóa', 'Các nhân tố tiến hóa', 'Hình thành loài, phát sinh sự sống'] },
        { name: 'Sinh thái học', points: ['Quần thể, quần xã, hệ sinh thái', 'Chuỗi, lưới thức ăn, tháp sinh thái', 'Sinh thái học phục hồi, bảo tồn, phát triển bền vững'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Câu "có bao nhiêu phát biểu đúng" xét từng ý ra nháp.'],
        ['Đúng–sai theo sơ đồ, phả hệ, bảng số liệu', 'Đọc chú thích hình trước; với phả hệ, xác định trội lặn, nằm trên NST thường hay giới tính.'],
        ['Trả lời ngắn', 'Bài tỉ lệ kiểu hình, tần số allele: ghi rõ phép lai, kẻ bảng.'],
      ],
      mistakes: ['Nhầm mạch khuôn và mạch mã gốc khi phiên mã.', 'Áp dụng Hardy – Weinberg khi quần thể chưa cân bằng.', 'Nhầm bậc dinh dưỡng và mắt xích trong chuỗi thức ăn.'],
      skills: ['Mô tả được phiên mã, dịch mã', 'Giải được bài lai một, hai cặp tính trạng', 'Giải được bài hoán vị gene cơ bản', 'Tính được tần số allele và cấu trúc di truyền quần thể', 'Phân tích được phả hệ', 'Nêu được vai trò các nhân tố tiến hóa', 'Đọc được lưới thức ăn, tháp sinh thái'],
    },
    LI: {
      goal: 'Nắm mốc, sự kiện chính, ý nghĩa; đọc kĩ tư liệu ở câu đúng–sai.',
      scope: 'Lịch sử 12 là chính, có một số nội dung lớp 10, 11 (các cuộc cách mạng, chiến tranh bảo vệ Tổ quốc, cải cách).',
      topics: [
        { name: 'Thế giới sau 1945', points: ['Liên hợp quốc: mục đích, nguyên tắc, vai trò', 'Trật tự hai cực Ianta, Chiến tranh lạnh, trật tự sau Chiến tranh lạnh', 'ASEAN: hình thành, phát triển, Cộng đồng ASEAN'] },
        { name: 'Cách mạng tháng Tám 1945 và kháng chiến chống Pháp', points: ['Thời cơ, diễn biến, ý nghĩa Cách mạng tháng Tám', 'Chiến dịch Việt Bắc, Biên giới, Điện Biên Phủ', 'Hiệp định Giơnevơ 1954'] },
        { name: 'Kháng chiến chống Mỹ, thống nhất đất nước', points: ['Đồng khởi, các chiến lược chiến tranh của Mỹ', 'Hiệp định Pari 1973', 'Tổng tiến công và nổi dậy Xuân 1975'] },
        { name: 'Bảo vệ Tổ quốc và Đổi mới', points: ['Đấu tranh bảo vệ biên giới, chủ quyền biển đảo', 'Công cuộc Đổi mới từ 1986: nội dung, thành tựu', 'Hoạt động đối ngoại của Việt Nam'] },
        { name: 'Hồ Chí Minh trong lịch sử Việt Nam', points: ['Hành trình tìm đường cứu nước', 'Vai trò lãnh đạo cách mạng, di sản'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Nhớ mốc theo chuỗi nguyên nhân – diễn biến – kết quả – ý nghĩa, không học thuộc rời rạc.'],
        ['Đúng–sai theo đoạn tư liệu', 'Mỗi ý phải đối chiếu với tư liệu; ý có từ tuyệt đối ("duy nhất", "hoàn toàn") hay sai.'],
      ],
      mistakes: ['Nhầm mốc của các hiệp định, chiến dịch.', 'Suy diễn quá nội dung tư liệu ở câu đúng–sai.', 'Không phân biệt nguyên nhân chủ quan, khách quan.'],
      skills: ['Lập được trục thời gian 1945 – 1975', 'Nêu được ý nghĩa các chiến thắng lớn', 'Trình bày được mục đích, nguyên tắc của Liên hợp quốc', 'Nêu được các bước phát triển của ASEAN', 'Nêu được nội dung chính của Đổi mới', 'Phân tích được đoạn tư liệu lịch sử'],
    },
    DI: {
      goal: 'Chắc lý thuyết và kĩ năng bảng số liệu, biểu đồ; Phần III là bài tính.',
      scope: 'Địa lý 12 (Địa lý Việt Nam). Không được mang Atlat vào phòng thi, câu hỏi kèm sẵn bảng số liệu, biểu đồ.',
      topics: [
        { name: 'Địa lý tự nhiên', points: ['Vị trí, phạm vi lãnh thổ', 'Thiên nhiên nhiệt đới ẩm gió mùa, sự phân hóa', 'Sử dụng tài nguyên, bảo vệ môi trường, phòng chống thiên tai'] },
        { name: 'Dân cư, lao động, đô thị hóa', points: ['Đặc điểm dân số, phân bố dân cư', 'Lao động, việc làm', 'Đô thị hóa'] },
        { name: 'Các ngành kinh tế', points: ['Chuyển dịch cơ cấu kinh tế', 'Nông nghiệp, lâm nghiệp, thủy sản', 'Công nghiệp, giao thông, thương mại, du lịch'] },
        { name: 'Các vùng kinh tế và biển đảo', points: ['Thế mạnh, hạn chế, hướng phát triển của từng vùng', 'Phát triển kinh tế biển, bảo vệ chủ quyền biển đảo'] },
        { name: 'Kĩ năng', points: ['Nhận dạng biểu đồ phù hợp', 'Tính tốc độ tăng trưởng, tỉ trọng, mật độ, bình quân đầu người', 'Nhận xét bảng số liệu'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Câu nhận xét bảng số liệu: tính nhanh rồi loại phương án sai.'],
        ['Đúng–sai theo đoạn thông tin, bảng số liệu', 'Kiểm tra từng ý bằng phép tính, đừng đoán theo cảm giác.'],
        ['Trả lời ngắn', 'Nhớ công thức tỉ trọng, tốc độ tăng trưởng, cán cân xuất nhập khẩu; làm tròn đúng yêu cầu.'],
      ],
      mistakes: ['Nhầm đơn vị (nghìn tấn, triệu người, tỉ USD).', 'Tính tốc độ tăng trưởng mà lấy sai năm gốc.', 'Chọn biểu đồ theo dạng số liệu nhưng bỏ qua yêu cầu "thể hiện cơ cấu" hay "tốc độ".'],
      skills: ['Giải thích được đặc điểm khí hậu nhiệt đới ẩm gió mùa', 'Nêu được thế mạnh của 7 vùng kinh tế', 'Tính được tỉ trọng và tốc độ tăng trưởng', 'Chọn được biểu đồ phù hợp yêu cầu', 'Nhận xét được bảng số liệu'],
    },
    GDKT: {
      goal: 'Hiểu đúng khái niệm và vận dụng vào tình huống.',
      scope: 'Giáo dục kinh tế và pháp luật 12, câu hỏi phần lớn là tình huống đời sống.',
      topics: [
        { name: 'Kinh tế', points: ['Tăng trưởng và phát triển kinh tế', 'Hội nhập kinh tế quốc tế', 'Bảo hiểm, an sinh xã hội', 'Lập kế hoạch kinh doanh, trách nhiệm xã hội của doanh nghiệp', 'Quản lí thu chi trong gia đình'] },
        { name: 'Quyền và nghĩa vụ công dân', points: ['Về kinh tế: kinh doanh, nộp thuế, sở hữu tài sản', 'Về văn hóa – xã hội: an sinh, chăm sóc sức khỏe, học tập, bảo vệ di sản', 'Trong hôn nhân và gia đình'] },
        { name: 'Pháp luật quốc tế', points: ['Công pháp quốc tế, nguyên tắc cơ bản', 'Lãnh thổ, biên giới quốc gia, Công ước Luật biển 1982', 'Thương mại quốc tế, WTO'] },
      ],
      dang: [
        ['Trắc nghiệm tình huống', 'Xác định chủ thể, hành vi, rồi đối chiếu quyền hoặc nghĩa vụ liên quan.'],
        ['Đúng–sai theo tình huống', 'Mỗi ý là một nhận định về hành vi trong tình huống; chú ý ai vi phạm, vi phạm gì.'],
      ],
      mistakes: ['Nhầm tăng trưởng kinh tế với phát triển kinh tế.', 'Nhầm quyền với nghĩa vụ.', 'Kết luận vi phạm khi tình huống chưa đủ dữ kiện.'],
      skills: ['Phân biệt được tăng trưởng và phát triển kinh tế', 'Nêu được các loại hình bảo hiểm', 'Nhận diện được hành vi vi phạm quyền kinh tế của công dân', 'Nêu được quyền và nghĩa vụ trong hôn nhân và gia đình', 'Nêu được nguyên tắc của pháp luật quốc tế về biển'],
    },
    IT: {
      goal: 'Nắm khái niệm và tình huống ứng dụng; app chưa có bài Tin học 12, em ôn theo sách và mục này.',
      scope: 'Tin học 12 chương trình 2018, gồm phần chung và định hướng Tin học ứng dụng hoặc Khoa học máy tính.',
      topics: [
        { name: 'Trí tuệ nhân tạo', points: ['Khái niệm, ứng dụng của AI', 'Cảnh báo về sự phát triển của AI'] },
        { name: 'Mạng máy tính và Internet', points: ['Thiết bị mạng, giao thức mạng', 'Chia sẻ tài nguyên trên mạng, an toàn mạng'] },
        { name: 'Đạo đức, pháp luật và văn hóa trong môi trường số', points: ['Giao tiếp, ứng xử trên mạng', 'Bản quyền, bảo vệ dữ liệu cá nhân'] },
        { name: 'Tạo trang web với HTML, CSS', points: ['Cấu trúc trang HTML, thẻ cơ bản', 'Định dạng CSS, bảng, biểu mẫu, liên kết'] },
        { name: 'Hướng nghiệp với tin học', points: ['Nghề trong ngành công nghệ thông tin', 'Nhóm nghề dịch vụ, quản trị trong ngành'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Câu về HTML, CSS: đọc đoạn mã, xác định kết quả hiển thị.'],
        ['Đúng–sai theo tình huống', 'Xét từng nhận định về thiết bị mạng, an toàn thông tin, đạo đức số.'],
      ],
      mistakes: ['Nhầm chức năng switch, router, access point.', 'Nhầm thẻ HTML và thuộc tính CSS.'],
      skills: ['Nêu được ứng dụng của AI trong đời sống', 'Phân biệt được các thiết bị mạng', 'Đọc được đoạn mã HTML, CSS đơn giản', 'Nêu được hành vi đúng khi dùng dữ liệu của người khác'],
    },
    TECH: {
      goal: 'Ôn theo sách Công nghệ 12 định hướng công nghiệp; app chưa có bài môn này.',
      scope: 'Công nghệ 12 định hướng công nghiệp: kĩ thuật điện và kĩ thuật điện tử.',
      topics: [
        { name: 'Kĩ thuật điện', points: ['Hệ thống điện quốc gia', 'Mạng điện hạ áp trong sản xuất, sinh hoạt', 'Thiết bị điện, an toàn điện, đo điện'] },
        { name: 'Kĩ thuật điện tử', points: ['Linh kiện điện tử (điện trở, tụ, diode, transistor)', 'Điện tử tương tự, khuếch đại thuật toán', 'Điện tử số, cổng logic, vi điều khiển'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Câu sơ đồ mạch: xác định chức năng từng phần tử.'],
        ['Đúng–sai theo tình huống kĩ thuật', 'Đối chiếu với nguyên tắc an toàn điện, thông số thiết bị.'],
      ],
      mistakes: ['Nhầm bảng chân lí các cổng logic.', 'Nhầm vai trò thiết bị đóng cắt và bảo vệ.'],
      skills: ['Mô tả được cấu trúc hệ thống điện quốc gia', 'Nêu được biện pháp an toàn điện', 'Đọc được giá trị điện trở theo vạch màu', 'Lập được bảng chân lí cổng AND, OR, NOT'],
    },
    AGRI: {
      goal: 'Ôn theo sách Công nghệ 12 định hướng nông nghiệp; app chưa có bài môn này.',
      scope: 'Công nghệ 12 định hướng nông nghiệp: lâm nghiệp và thủy sản.',
      topics: [
        { name: 'Lâm nghiệp', points: ['Vai trò của rừng, nguyên nhân suy thoái', 'Trồng, chăm sóc, bảo vệ và khai thác rừng'] },
        { name: 'Thủy sản', points: ['Môi trường nuôi, giống, thức ăn thủy sản', 'Phòng, trị bệnh thủy sản', 'Khai thác, bảo vệ nguồn lợi thủy sản; ứng dụng công nghệ cao'] },
      ],
      dang: [
        ['Trắc nghiệm', 'Học theo quy trình kĩ thuật từng bước.'],
        ['Đúng–sai theo tình huống sản xuất', 'Xét từng biện pháp có đúng quy trình và bền vững không.'],
      ],
      mistakes: ['Nhầm thứ tự các bước kĩ thuật.', 'Bỏ qua yếu tố môi trường khi đánh giá biện pháp.'],
      skills: ['Nêu được vai trò của rừng và biện pháp bảo vệ', 'Nêu được yêu cầu môi trường nuôi thủy sản', 'Nêu được biện pháp phòng bệnh thủy sản'],
    },
  };

  // Chia giờ gợi ý trong phòng thi theo loại đề.
  const TIMING = {
    TO: [['Phần I (12 câu)', '20 phút'], ['Phần II (4 câu)', '30 phút'], ['Phần III (6 câu)', '30 phút'], ['Soát bài, tô phiếu', '10 phút']],
    VA: [['Đọc hiểu', '30 phút'], ['Đoạn văn 200 chữ', '25 phút'], ['Bài văn 600 chữ', '55 phút'], ['Soát bài', '10 phút']],
    EN: [['Điền từ, sắp xếp câu', '20 phút'], ['Đọc hiểu', '25 phút'], ['Soát, tô phiếu', '5 phút']],
    sci: [['Phần I (18 câu)', '18 phút'], ['Phần II (4 câu)', '18 phút'], ['Phần III (6 câu)', '10 phút'], ['Soát, tô phiếu', '4 phút']],
    soc: [['Phần I (24 câu)', '22 phút'], ['Phần II (4 câu)', '22 phút'], ['Soát, tô phiếu', '6 phút']],
  };
  function timingFor(id) {
    if (TIMING[id]) return TIMING[id];
    return ['PH', 'CH', 'BI', 'DI'].includes(id) ? TIMING.sci : TIMING.soc;
  }

  return { UPDATED, SCORING, ROADMAP, WEEK, EXAM_DAY, GUIDES, TIMING, timingFor };
});
