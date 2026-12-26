// Nội dung "Cách ôn thi vào lớp 10" (Toán, Ngữ văn, Tiếng Anh) cho học sinh lớp 9 ở Nghệ An.
// Kiểm tra ngày 27/12/2026:
// - Nghệ An công bố ngày 25/12/2026 chọn Tiếng Anh là môn thi thứ ba năm học 2027–2028; văn bản chính thức dự kiến đầu tháng 1/2027 (VietNamNet).
// - Năm học 2027–2028 vẫn tuyển theo Thông tư 30/2024/TT-BGDĐT; từ 2028–2029 chỉ thi Toán và Ngữ văn (VietnamPlus, VnExpress).
// - Đề 2026 của Nghệ An: Toán và Ngữ văn tự luận 120 phút, Tiếng Anh trắc nghiệm 40 câu 60 phút; thi ngày 25–26/5/2026 (Đại biểu Nhân dân, Tuổi Trẻ, HOCMAI).
// Cấu trúc từng câu lấy theo đề chính thức 2026. Khi Sở công bố văn bản 2027 cần đối chiếu và sửa ở đây.
// Toàn bộ lời khuyên do Nam Linh tự biên soạn, không chép sách hay đề.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VAO10_CONTENT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const EXAM = {
    title: 'Kỳ thi vào lớp 10 năm 2027 ở Nghệ An',
    facts: [
      ['Môn thi', 'Toán, Ngữ văn và Tiếng Anh. Sở GD&ĐT Nghệ An công bố chọn Tiếng Anh ngày 25/12/2026; văn bản chính thức dự kiến ra đầu tháng 1/2027.'],
      ['Cấu trúc đề', 'Năm 2027 vẫn theo quy chế cũ (Thông tư 30/2024), nên đề dự kiến giữ dạng như năm 2026. Các bảng cấu trúc trong mục này lấy theo đề chính thức 2026.'],
      ['Thời gian', 'Toán 120 phút, tự luận. Ngữ văn 120 phút, tự luận. Tiếng Anh 60 phút, 40 câu trắc nghiệm.'],
      ['Lịch thi', 'Năm 2026 Nghệ An thi ngày 25–26/5, sớm hơn mọi năm. Lịch năm 2027 chưa công bố, nên lấy mốc cuối tháng 5 để lên kế hoạch.'],
      ['Sau năm 2027', 'Từ năm học 2028–2029 chỉ còn thi Toán và Ngữ văn. Lứa thi năm 2027 là lứa cuối thi 3 môn.'],
    ],
    note: 'Phần mềm sẽ cập nhật ngay khi Sở công bố văn bản và lịch thi năm 2027.',
  };

  // Lộ trình khoảng 20 tuần, tính từ đầu tháng 1 đến ngày thi (dự kiến cuối tháng 5).
  const PLAN = [
    {
      id: 'gd1', when: 'Tháng 1 – tháng 2', title: 'Lấp chỗ hổng kiến thức',
      goal: 'Nắm chắc phần nền mà đề nào cũng hỏi, chưa cần làm đề.',
      tasks: [
        'Toán: căn thức và rút gọn, hàm số y = ax², hệ phương trình, phương trình bậc hai, góc với đường tròn.',
        'Ngữ văn: ôn đặc điểm thơ, truyện, văn nghị luận; các biện pháp tu từ và cách nêu tác dụng.',
        'Tiếng Anh: các thì, câu bị động, câu điều kiện, câu ước, mệnh đề quan hệ; mỗi ngày 15 từ mới.',
        'Làm bài kiểm tra đầu vào mỗi môn để biết mình yếu phần nào, ghi vào sổ.',
      ],
    },
    {
      id: 'gd2', when: 'Tháng 3 – tháng 4', title: 'Luyện theo từng dạng câu',
      goal: 'Mỗi tuần tập trung 1–2 dạng câu của đề, làm đến khi không còn sai lặp lại.',
      tasks: [
        'Toán: mỗi tuần một dạng (rút gọn, giải bài toán bằng lập hệ, Vi-ét, tứ giác nội tiếp, hình khối thực tế).',
        'Ngữ văn: mỗi tuần 2 văn bản đọc hiểu mới ngoài sách giáo khoa, 1 đoạn văn 200 chữ và 1 bài nghị luận xã hội.',
        'Tiếng Anh: mỗi tuần một nhóm dạng (phát âm và trọng âm, viết lại câu, tìm lỗi sai, đọc hiểu).',
        'Cuối tuần chữa lỗi sai vào Sổ câu sai, tuần sau làm lại đúng những câu đó.',
      ],
    },
    {
      id: 'gd3', when: 'Tháng 5', title: 'Luyện đề tính giờ',
      goal: 'Quen với áp lực thời gian và cách chia giờ trong phòng thi.',
      tasks: [
        'Mỗi tuần 2 đề Toán, 2 đề Ngữ văn, 3 đề Tiếng Anh, làm đúng giờ thật, không xem lời giải giữa chừng.',
        'Chấm theo thang điểm, ghi điểm từng câu để thấy câu nào hay mất điểm.',
        'Học lại đúng phần làm mất điểm, không học lan man thêm kiến thức mới.',
      ],
    },
    {
      id: 'gd4', when: 'Tuần cuối trước ngày thi', title: 'Giữ sức và ôn lại',
      goal: 'Vào phòng thi tỉnh táo, nhớ chắc công thức và mẫu câu.',
      tasks: [
        'Chỉ đọc lại sổ câu sai, công thức Toán, dàn ý mẫu Văn, bảng cấu trúc viết lại câu Tiếng Anh.',
        'Ngủ trước 22 giờ, không thức khuya làm đề.',
        'Chuẩn bị sẵn giấy tờ, bút, thước, compa, máy tính cầm tay được phép mang vào phòng thi.',
      ],
    },
  ];

  const WEEK = [
    ['Mỗi ngày', '20 phút Tiếng Anh: 15 từ mới và 10 câu trắc nghiệm ngắn.'],
    ['Thứ 2, 4, 6', 'Toán 60 phút: 1 dạng câu, làm từ dễ đến khó.'],
    ['Thứ 3, 5', 'Ngữ văn 60 phút: 1 văn bản đọc hiểu và 1 đoạn văn hoặc dàn ý.'],
    ['Thứ 7', 'Tiếng Anh 45 phút theo dạng câu và chữa Sổ câu sai cả tuần.'],
    ['Chủ nhật', 'Một đề tính giờ, lần lượt xoay vòng 3 môn, rồi 30 phút chữa bài.'],
  ];

  const SUBJECTS = [
    {
      id: 'toan', name: 'Toán', time: '120 phút · tự luận · 5 câu · thang 10',
      structure: [
        ['Câu 1', '1,5', 'Thống kê và xác suất: bảng tần số ghép nhóm, tần số tương đối, xác suất của biến cố.'],
        ['Câu 2', '2,0', 'Căn thức và rút gọn biểu thức; hàm số y = ax².'],
        ['Câu 3', '2,5', 'Hệ phương trình, giải bài toán thực tế bằng lập hệ hoặc phương trình, hệ thức Vi-ét.'],
        ['Câu 4', '3,0', 'Hình học phẳng: tứ giác nội tiếp, góc và hệ thức độ dài, ý cuối phân loại.'],
        ['Câu 5', '1,0', 'Hình trụ, nón, cầu và bài toán thực tế tìm giá trị lớn nhất hoặc nhỏ nhất.'],
      ],
      topics: [
        {
          id: 'tk-xs', title: 'Thống kê và xác suất', where: 'Câu 1',
          what: 'Đọc bảng hoặc biểu đồ, tính tần số tương đối, lập bảng ghép nhóm; tính xác suất bằng cách đếm kết quả.',
          how: [
            'Liệt kê đủ tất cả kết quả có thể trước, rồi mới đếm kết quả thuận lợi.',
            'Xác suất = số kết quả thuận lợi chia số kết quả có thể; viết dạng phân số tối giản.',
            'Tần số tương đối = tần số chia tổng số, đổi ra phần trăm khi đề hỏi.',
          ],
          traps: ['Liệt kê thiếu kết quả khi gieo hai lần hoặc rút hai thẻ.', 'Nhầm tần số với tần số tương đối.', 'Quên đổi ra phần trăm hoặc làm tròn sai.'],
          skills: ['Lập được bảng tần số ghép nhóm từ dữ liệu', 'Tính đúng tần số tương đối dạng phần trăm', 'Liệt kê đủ không gian mẫu khi gieo 2 lần', 'Tính xác suất và rút gọn phân số'],
        },
        {
          id: 'can-thuc', title: 'Căn thức và rút gọn biểu thức', where: 'Câu 2',
          what: 'Tính giá trị biểu thức có căn, rút gọn biểu thức chứa căn, sau đó tính giá trị hoặc tìm x.',
          how: [
            'Luôn viết điều kiện xác định ngay dòng đầu.',
            'Phân tích mẫu thành nhân tử để tìm mẫu chung, quy đồng rồi rút gọn từng bước.',
            'Ý phụ sau rút gọn (tính giá trị, tìm x nguyên) phải đối chiếu lại điều kiện xác định.',
          ],
          traps: ['Quên điều kiện xác định hoặc quên điều kiện mẫu khác 0.', 'Viết căn của A bình phương bằng A thay vì giá trị tuyệt đối của A.', 'Bỏ qua bước đối chiếu điều kiện ở câu tìm x.'],
          skills: ['Viết đúng điều kiện xác định', 'Rút gọn biểu thức có 3 phân thức chứa căn', 'Trục căn thức ở mẫu', 'Tìm x thỏa điều kiện và đối chiếu lại'],
        },
        {
          id: 'parabol', title: 'Hàm số y = ax²', where: 'Câu 2',
          what: 'Tìm hệ số a khi biết một điểm thuộc đồ thị, vẽ parabol, xét giao điểm với đường thẳng.',
          how: [
            'Thay tọa độ điểm vào công thức để tìm a.',
            'Vẽ parabol bằng bảng 5 giá trị x đối xứng quanh 0.',
            'Giao điểm với đường thẳng: cho hai vế bằng nhau, đưa về phương trình bậc hai.',
          ],
          traps: ['Thay nhầm hoành độ và tung độ.', 'Vẽ parabol thành đường gấp khúc hoặc sai bề lõm khi a âm.'],
          skills: ['Tìm a khi biết điểm thuộc đồ thị', 'Vẽ đúng parabol có bảng giá trị', 'Tìm tọa độ giao điểm parabol và đường thẳng'],
        },
        {
          id: 'lap-he', title: 'Hệ phương trình và bài toán thực tế', where: 'Câu 3',
          what: 'Giải hệ hai phương trình bậc nhất; giải bài toán mua bán, chuyển động, năng suất, phần trăm bằng cách lập hệ hoặc phương trình.',
          how: [
            'Làm đủ 4 bước: đặt ẩn và điều kiện, biểu diễn các đại lượng, lập hệ, giải và đối chiếu rồi trả lời.',
            'Kẻ bảng nhỏ (số lượng, đơn giá, thành tiền hoặc quãng đường, vận tốc, thời gian) để không nhầm.',
            'Đổi đơn vị thống nhất trước khi lập: phút sang giờ, nghìn đồng sang đồng.',
          ],
          traps: ['Thiếu điều kiện của ẩn hoặc không đối chiếu kết quả.', 'Quên đổi 30 phút thành 1/2 giờ.', 'Câu trả lời cuối không ghi đơn vị.'],
          skills: ['Giải hệ bằng phương pháp thế và cộng đại số', 'Lập hệ cho bài mua bán và phần trăm', 'Lập phương trình cho bài chuyển động', 'Trình bày đủ 4 bước có kết luận'],
        },
        {
          id: 'vi-et', title: 'Phương trình bậc hai và hệ thức Vi-ét', where: 'Câu 3',
          what: 'Giải phương trình bậc hai, tìm điều kiện có nghiệm, tính biểu thức theo hai nghiệm mà không giải phương trình.',
          how: [
            'Kiểm tra điều kiện có nghiệm (biệt thức không âm) trước khi dùng Vi-ét.',
            'Biến đổi biểu thức về tổng S và tích P: tổng bình phương, tổng nghịch đảo, hiệu hai nghiệm.',
            'Biểu thức không đối xứng thì dùng thêm: x₁ là nghiệm nên x₁² bằng một biểu thức bậc nhất của x₁.',
          ],
          traps: ['Dùng Vi-ét khi phương trình chưa chắc có nghiệm.', 'Sai dấu khi viết S = −b/a.', 'Quên điều kiện hệ số a khác 0 khi có tham số.'],
          skills: ['Giải phương trình bậc hai bằng công thức nghiệm', 'Viết đúng tổng và tích hai nghiệm', 'Tính tổng bình phương và hiệu hai nghiệm qua S, P', 'Xử lý biểu thức không đối xứng'],
        },
        {
          id: 'hinh-phang', title: 'Hình học phẳng và đường tròn', where: 'Câu 4 · 3 điểm',
          what: 'Chứng minh tứ giác nội tiếp, góc bằng nhau, hệ thức tích độ dài qua tam giác đồng dạng; ý cuối thường là trực tâm, thẳng hàng hoặc tiếp tuyến.',
          how: [
            'Vẽ hình to, đúng tỉ lệ, không vẽ tam giác cân hay vuông khi đề không cho, để không ngộ nhận.',
            'Ý a (tứ giác nội tiếp) gần như chắc điểm: hai góc đối bù nhau, hoặc hai đỉnh cùng nhìn một cạnh dưới hai góc bằng nhau.',
            'Hệ thức tích AB·AC = AD·AE: tìm hai tam giác đồng dạng chứa 4 đoạn đó.',
            'Ý cuối thường dùng lại kết quả ý a và b; viết rõ lí do từng bước để được điểm từng phần.',
          ],
          traps: ['Không ghi lí do (góc nội tiếp cùng chắn cung nào).', 'Dùng điều cần chứng minh làm giả thiết.', 'Bỏ hẳn ý c thay vì viết những bước làm được.'],
          skills: ['Chứng minh tứ giác nội tiếp bằng 2 cách', 'Dùng góc nội tiếp và góc tạo bởi tiếp tuyến với dây', 'Chứng minh hệ thức tích bằng tam giác đồng dạng', 'Làm được một ý phân loại (trực tâm, thẳng hàng, tiếp tuyến)'],
        },
        {
          id: 'hinh-khoi', title: 'Hình trụ, nón, cầu và bài toán thực tế', where: 'Câu 5 · 1 điểm',
          what: 'Tính thể tích, diện tích xung quanh của hình trụ, nón, cầu; bài toán thực tế tìm giá trị lớn nhất hoặc nhỏ nhất.',
          how: [
            'Học thuộc 6 công thức: thể tích và diện tích xung quanh của trụ, nón, cầu.',
            'Đọc kĩ đề hỏi bán kính hay đường kính, đổi đơn vị trước khi tính.',
            'Bài lớn nhất, nhỏ nhất: đặt ẩn, viết đại lượng theo ẩn, dùng hằng đẳng thức hoặc bất đẳng thức đơn giản.',
          ],
          traps: ['Nhầm đường kính với bán kính.', 'Làm tròn sớm làm lệch kết quả cuối.', 'Quên đơn vị khối (cm³, m³).'],
          skills: ['Thuộc công thức thể tích trụ, nón, cầu', 'Thuộc công thức diện tích xung quanh trụ, nón, cầu', 'Giải một bài thực tế tìm giá trị lớn nhất'],
        },
      ],
      examDay: [
        'Đọc lướt cả đề 5 phút, làm câu chắc điểm trước (câu 1, câu 2, ý a các câu).',
        'Chia giờ gợi ý: câu 1 khoảng 10 phút, câu 2 khoảng 20 phút, câu 3 khoảng 30 phút, câu 4 khoảng 40 phút, câu 5 khoảng 10 phút, soát bài 10 phút.',
        'Vẽ hình câu 4 bằng bút chì, to và rõ trước khi làm.',
        'Ý khó chưa ra thì viết những bước làm được, không bỏ trắng.',
      ],
    },
    {
      id: 'van', name: 'Ngữ văn', time: '120 phút · tự luận · thang 10',
      structure: [
        ['Phần I. Đọc hiểu', '4,0', 'Một văn bản ngoài sách giáo khoa (năm 2026 là một bài thơ), 5 câu hỏi.'],
        ['Phần II. Câu 1', '2,0', 'Đoạn văn nghị luận văn học khoảng 200 chữ về văn bản ở phần Đọc hiểu.'],
        ['Phần II. Câu 2', '4,0', 'Bài văn nghị luận xã hội (năm 2026 về một vấn đề lịch sử dân tộc).'],
      ],
      topics: [
        {
          id: 'doc-hieu', title: 'Đọc hiểu văn bản ngoài sách', where: 'Phần I · 4 điểm',
          what: 'Hỏi từ dễ đến khó: thể loại, phương thức biểu đạt, từ ngữ hay hình ảnh trong bài; tác dụng biện pháp tu từ, ý nghĩa hình ảnh; câu cuối nêu suy nghĩ hoặc bài học.',
          how: [
            'Đọc văn bản 2 lượt: lượt đầu nắm nội dung, lượt hai gạch chân từ khóa, hình ảnh, biện pháp tu từ.',
            'Câu tác dụng biện pháp tu từ trả lời đủ 3 ý: gọi tên và chỉ ra, tác dụng gợi hình gợi cảm, tác dụng làm rõ nội dung gì.',
            'Mỗi tuần đọc 2 văn bản mới ngoài sách: thơ, truyện ngắn, tùy bút, văn bản nghị luận, văn bản thông tin.',
            'Câu nêu suy nghĩ viết 3–5 câu, có quan điểm rõ và lí do.',
          ],
          traps: ['Chép lại nguyên đoạn văn bản thay vì trả lời.', 'Gọi sai biện pháp tu từ (nhầm ẩn dụ với hoán dụ).', 'Câu dễ viết quá dài, mất thời gian cho phần Viết.'],
          skills: ['Nhận ra thể thơ và phương thức biểu đạt', 'Gọi đúng 6 biện pháp tu từ hay gặp', 'Trả lời tác dụng tu từ đủ 3 ý', 'Viết câu nêu suy nghĩ ngắn, rõ quan điểm'],
        },
        {
          id: 'doan-200', title: 'Đoạn văn nghị luận văn học khoảng 200 chữ', where: 'Phần II · câu 1 · 2 điểm',
          what: 'Phân tích một hình ảnh, khổ thơ hoặc chi tiết của văn bản ở phần Đọc hiểu.',
          how: [
            'Viết đúng một đoạn: câu mở nêu vấn đề, 3–4 câu phân tích có trích từ ngữ, 1 câu đánh giá nghệ thuật, câu kết.',
            'Dẫn chứng là từ ngữ trích trong bài, đặt trong ngoặc kép, rồi nói từ đó gợi điều gì.',
            'Tập viết trong 20–25 phút và đếm chữ vài lần để quen độ dài 200 chữ.',
          ],
          traps: ['Kể lại hoặc diễn xuôi bài thơ thay vì phân tích.', 'Viết thành nhiều đoạn hoặc quá dài.', 'Không trích dẫn từ ngữ trong bài.'],
          skills: ['Viết câu mở đoạn nêu đúng vấn đề', 'Phân tích hình ảnh có trích dẫn từ ngữ', 'Nhận xét được một nét nghệ thuật', 'Giữ đoạn văn khoảng 200 chữ trong 25 phút'],
        },
        {
          id: 'nlxh', title: 'Bài văn nghị luận xã hội', where: 'Phần II · câu 2 · 4 điểm',
          what: 'Bàn về một vấn đề đời sống, lịch sử hoặc tuổi trẻ; cần bài văn đủ mở bài, thân bài, kết bài.',
          how: [
            'Lập dàn ý 5–7 phút trước khi viết: giải thích, biểu hiện, ý nghĩa hoặc tác hại, dẫn chứng, ý kiến trái chiều, bài học và hành động.',
            'Xây "kho dẫn chứng" 15–20 cái có thật: nhân vật lịch sử, tấm gương người trẻ, sự kiện của địa phương Nghệ An.',
            'Mỗi tuần viết 1 bài hoàn chỉnh trong 50–55 phút, nhờ thầy cô hoặc phụ huynh chấm theo các ý của dàn ý.',
            'Các chủ đề nên ôn: lòng biết ơn và truyền thống dân tộc, trách nhiệm của tuổi trẻ, học tập suốt đời, dùng mạng xã hội và trí tuệ nhân tạo đúng cách.',
          ],
          traps: ['Lạc đề hoặc chỉ bàn một nửa vấn đề.', 'Dẫn chứng chung chung hoặc tự bịa.', 'Thiếu phần bàn ý kiến trái chiều và bài học cho bản thân.', 'Sai chính tả, viết tắt, dùng từ ngữ mạng xã hội.'],
          skills: ['Lập dàn ý đủ ý trong 7 phút', 'Có sẵn ít nhất 15 dẫn chứng có thật', 'Viết được phần bàn ý kiến trái chiều', 'Hoàn thành một bài trong 55 phút'],
        },
      ],
      examDay: [
        'Đọc toàn bộ đề, gạch chân yêu cầu và từ khóa của từng câu.',
        'Chia giờ gợi ý: Đọc hiểu khoảng 30 phút, đoạn văn 200 chữ khoảng 25 phút, bài nghị luận xã hội khoảng 55 phút, soát lỗi 10 phút.',
        'Lập dàn ý ra giấy nháp trước khi viết bài nghị luận xã hội.',
        'Viết chữ rõ, chia đoạn, chừa lề; soát chính tả và tên riêng.',
      ],
    },
    {
      id: 'anh', name: 'Tiếng Anh', time: '60 phút · 40 câu trắc nghiệm · 0,25 điểm mỗi câu',
      structure: [
        ['Phát âm và trọng âm', '1,0', '4 câu: 2 câu phát âm, 2 câu trọng âm.'],
        ['Từ vựng và ngữ pháp', '2,5', '10 câu: chọn đáp án đúng, từ đồng nghĩa, từ trái nghĩa.'],
        ['Sắp xếp câu', '1,0', '4 câu: sắp xếp câu thành đoạn văn hoặc đoạn hội thoại.'],
        ['Viết câu', '2,0', '8 câu: kết hợp hai câu, viết lại câu cùng nghĩa, tìm lỗi sai.'],
        ['Thông báo', '0,75', '3 câu: điền từ vào thông báo hoặc quảng cáo ngắn.'],
        ['Đọc', '2,75', '11 câu: 6 câu đọc hiểu và 5 câu đọc điền từ.'],
      ],
      topics: [
        {
          id: 'phat-am', title: 'Phát âm và trọng âm', where: '4 câu · 1 điểm',
          what: 'Chọn từ có phần gạch chân phát âm khác, chọn từ có trọng âm khác.',
          how: [
            'Học 3 cách đọc đuôi -ed và 3 cách đọc đuôi -s/-es.',
            'Trọng âm từ 2 âm tiết: danh từ và tính từ thường nhấn âm 1, động từ thường nhấn âm 2.',
            'Nhớ các hậu tố kéo trọng âm: -tion, -sion, -ic, -ity (nhấn ngay trước hậu tố).',
            'Khi học từ mới, nghe phát âm trên từ điển và ghi trọng âm vào sổ.',
          ],
          traps: ['Đoán theo mặt chữ thay vì theo âm.', 'Bỏ qua các từ ngoại lệ hay gặp.'],
          skills: ['Phân biệt 3 cách đọc -ed', 'Phân biệt 3 cách đọc -s/-es', 'Đặt trọng âm từ 2 âm tiết', 'Dùng quy tắc hậu tố cho từ 3 âm tiết'],
        },
        {
          id: 'ngu-phap', title: 'Từ vựng và ngữ pháp', where: '10 câu · 2,5 điểm',
          what: 'Thì, câu bị động, câu điều kiện, câu ước, mệnh đề quan hệ, so sánh, danh động từ và động từ nguyên mẫu, giới từ, cụm động từ, từ loại; từ vựng theo chủ đề lớp 9.',
          how: [
            'Đọc cả câu, tìm dấu hiệu (trạng từ thời gian, liên từ) trước khi xem đáp án.',
            'Câu từ loại: xét vị trí trống cần danh từ, tính từ, trạng từ hay động từ.',
            'Mỗi ngày 15 từ mới theo chủ đề của sách lớp 9, học kèm cụm từ đi cùng, ôn lại sau 1, 3 và 7 ngày.',
            'Từ đồng nghĩa, trái nghĩa: đoán nghĩa từ ngữ cảnh của cả câu.',
          ],
          traps: ['Chọn theo cảm giác "nghe quen".', 'Nhầm đồng nghĩa với trái nghĩa vì đọc lướt yêu cầu.'],
          skills: ['Dùng đúng 6 thì hay gặp', 'Đổi câu chủ động sang bị động', 'Dùng câu điều kiện loại 1, 2 và câu ước', 'Xác định từ loại cần điền', 'Thuộc từ vựng 10 chủ đề lớp 9'],
        },
        {
          id: 'sap-xep', title: 'Sắp xếp câu thành đoạn', where: '4 câu · 1 điểm',
          what: 'Sắp xếp các câu cho thành một đoạn văn, bức thư hoặc đoạn hội thoại hợp lí.',
          how: [
            'Tìm câu mở: lời chào, câu giới thiệu chủ đề.',
            'Dựa vào từ nối (First, Then, However, Finally) và đại từ (it, they, this) để biết câu nào đứng sau câu nào.',
            'Hội thoại: hỏi đi trước, đáp theo sau, hai người nói xen kẽ.',
          ],
          traps: ['Chỉ ghép được hai câu đầu rồi chọn vội.', 'Bỏ qua đại từ chỉ ngược về câu trước.'],
          skills: ['Tìm câu mở đầu', 'Dùng từ nối để xếp thứ tự', 'Sắp xếp hội thoại hỏi đáp'],
        },
        {
          id: 'viet-cau', title: 'Kết hợp câu, viết lại câu, tìm lỗi sai', where: '8 câu · 2 điểm',
          what: 'Chọn câu cùng nghĩa với câu cho sẵn, chọn cách nối hai câu, tìm phần sai trong câu.',
          how: [
            'Học thuộc bảng các cặp chuyển đổi: although và despite, so…that và too…to và enough, if và unless, câu ước, bị động, tường thuật, mệnh đề quan hệ.',
            'Loại phương án sai nghĩa trước, sau đó loại phương án sai ngữ pháp.',
            'Tìm lỗi sai: kiểm tra lần lượt chủ ngữ và động từ có hợp nhau không, thì, từ loại, đại từ, giới từ, so sánh.',
          ],
          traps: ['Chọn câu đúng ngữ pháp nhưng đổi nghĩa (nhất là câu phủ định và câu ước).', 'Bỏ qua lỗi chủ ngữ số nhiều đi với động từ số ít.'],
          skills: ['Thuộc 10 cặp cấu trúc chuyển đổi hay gặp', 'Nối câu bằng mệnh đề quan hệ', 'Viết lại câu ước và câu điều kiện', 'Soát lỗi theo 6 bước'],
        },
        {
          id: 'doc', title: 'Thông báo, đọc hiểu và đọc điền từ', where: '14 câu · 3,5 điểm',
          what: 'Điền từ vào thông báo hoặc quảng cáo; trả lời câu hỏi về một bài đọc; điền từ vào chỗ trống trong đoạn văn.',
          how: [
            'Đọc câu hỏi trước, gạch từ khóa, rồi tìm đúng đoạn chứa từ khóa trong bài.',
            'Câu hỏi ý chính: đọc câu đầu của mỗi đoạn.',
            'Đọc điền từ: xét từ loại, cụm từ đi cùng, từ nối và nghĩa của cả câu.',
            'Mỗi tuần đọc 3 bài ngắn 150–250 từ theo chủ đề lớp 9 và tính giờ.',
          ],
          traps: ['Đọc dịch từng chữ nên hết giờ.', 'Chọn đáp án có từ giống bài đọc nhưng sai ý.'],
          skills: ['Tìm thông tin theo từ khóa', 'Trả lời câu hỏi ý chính', 'Điền từ dựa vào từ loại và cụm từ', 'Làm 1 bài đọc 6 câu trong 10 phút'],
        },
      ],
      examDay: [
        'Bình quân khoảng 1,5 phút mỗi câu; làm lượt đầu các câu chắc chắn trong khoảng 35 phút.',
        'Dành khoảng 15 phút cho bài đọc hiểu và đọc điền từ, 10 phút cuối soát và tô phiếu.',
        'Không để trống câu nào: loại trừ phương án sai rồi chọn.',
        'Tô phiếu trả lời đúng số câu, kiểm tra lại số báo danh và mã đề.',
      ],
    },
  ];

  // Mã kĩ năng duy nhất để lưu tiến độ tự đánh giá: "<môn>.<dạng>.<số thứ tự>".
  function skillIds(subject) {
    const out = [];
    subject.topics.forEach((t) => t.skills.forEach((_, i) => out.push(`${subject.id}.${t.id}.${i}`)));
    return out;
  }

  // Tỉ lệ phần trăm kĩ năng đã đánh dấu "làm được" trong một môn.
  function progress(subject, done) {
    const ids = skillIds(subject);
    if (!ids.length) return 0;
    const n = ids.filter((id) => done && done[id]).length;
    return Math.round((n / ids.length) * 100);
  }

  return { EXAM, PLAN, WEEK, SUBJECTS, skillIds, progress };
});
