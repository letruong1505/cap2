// Đề thi thử vào lớp 10 (Toán, Ngữ văn, Tiếng Anh), dùng chung cả nước.
// Do Nam Linh tự biên soạn: bài thơ, đoạn truyện, bài đọc tiếng Anh và mọi câu hỏi đều viết mới, không chép từ sách hay đề thi.
// Toán và Ngữ văn tự luận: học sinh làm ra giấy (Ngữ văn có ô gõ bài), sau đó xem đáp án và tự chấm theo từng ý (criteria: [nội dung, điểm]).
// Tiếng Anh trắc nghiệm: phần mềm tự chấm, mỗi câu 0,25 điểm. type là dạng câu, trùng mã dạng trong vao10-content.js để luyện theo dạng.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VAO10_DE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const TOAN = [
    {
      id: 'toan-1', title: 'Toán · Đề số 1', minutes: 120,
      questions: [
        {
          label: 'Bài 1 (1,5 điểm)',
          parts: [
            {
              id: 't1-1a', topic: 'tk-xs', points: 0.5,
              text: 'Điểm kiểm tra môn Toán của 40 học sinh được ghi lại theo bảng ghép nhóm: [5; 6): 4 bạn; [6; 7): 10 bạn; [7; 8): 14 bạn; [8; 9): 8 bạn; [9; 10]: 4 bạn. Tính tần số tương đối của nhóm [7; 8).',
              answer: '35%',
              steps: ['Tần số của nhóm [7; 8) là 14, tổng số học sinh là 40.', 'Tần số tương đối = 14 : 40 = 0,35 = 35%.'],
              criteria: [['Lấy đúng tần số 14 và tổng 40', 0.25], ['Tính đúng 35%', 0.25]],
            },
            {
              id: 't1-1b', topic: 'tk-xs', points: 1,
              text: 'Một hộp có 4 tấm thẻ ghi các số 1, 2, 3, 4. Rút ngẫu nhiên lần lượt 2 tấm thẻ (không trả lại). Tính xác suất để tổng hai số trên hai thẻ là số chẵn.',
              answer: '1/3',
              steps: [
                'Kết quả có thể là các cặp (lần 1; lần 2) gồm hai số khác nhau: 4 · 3 = 12 kết quả.',
                'Tổng chẵn khi hai số cùng lẻ hoặc cùng chẵn: (1; 3), (3; 1), (2; 4), (4; 2), có 4 kết quả.',
                'Xác suất = 4/12 = 1/3.',
              ],
              criteria: [['Liệt kê hoặc đếm đúng 12 kết quả có thể', 0.25], ['Chỉ ra đúng 4 kết quả thuận lợi', 0.5], ['Tính đúng xác suất 1/3', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 2 (2,0 điểm)',
          parts: [
            {
              id: 't1-2a', topic: 'can-thuc', points: 0.5,
              text: 'Tính A = √48 − 2√27 + √75.',
              answer: 'A = 3√3',
              steps: ['√48 = 4√3; 2√27 = 6√3; √75 = 5√3.', 'A = 4√3 − 6√3 + 5√3 = 3√3.'],
              criteria: [['Đưa đúng các căn về dạng a√3', 0.25], ['Ra kết quả 3√3', 0.25]],
            },
            {
              id: 't1-2b', topic: 'can-thuc', points: 1,
              text: 'Cho B = (√x/(√x − 2) + √x/(√x + 2)) : (x + 4)/(x − 4) với x ≥ 0, x ≠ 4. Rút gọn B, rồi tìm x để B = 1.',
              answer: 'B = 2x/(x + 4); không có x thỏa mãn',
              steps: [
                'Quy đồng: √x(√x + 2) + √x(√x − 2) = 2x, mẫu chung (√x − 2)(√x + 2) = x − 4.',
                'Ngoặc đầu bằng 2x/(x − 4). Chia cho (x + 4)/(x − 4) được B = 2x/(x + 4).',
                'B = 1 ⇔ 2x = x + 4 ⇔ x = 4. Nhưng điều kiện x ≠ 4, nên không có giá trị x nào thỏa mãn.',
              ],
              criteria: [['Quy đồng đúng ngoặc đầu ra 2x/(x − 4)', 0.25], ['Rút gọn đúng B = 2x/(x + 4)', 0.25], ['Giải ra x = 4', 0.25], ['Đối chiếu điều kiện, kết luận không có x', 0.25]],
            },
            {
              id: 't1-2c', topic: 'parabol', points: 0.5,
              text: 'Tìm hệ số a để đồ thị hàm số y = ax² đi qua điểm M(−2; 8).',
              answer: 'a = 2',
              steps: ['Thay x = −2, y = 8: 8 = a · (−2)² = 4a.', 'Vậy a = 2.'],
              criteria: [['Thay đúng tọa độ điểm M', 0.25], ['Tìm đúng a = 2', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 3 (2,5 điểm)',
          parts: [
            {
              id: 't1-3a', topic: 'lap-he', points: 1,
              text: 'Mua 3 quyển vở và 2 cây bút hết 46 000 đồng; mua 2 quyển vở và 5 cây bút hết 49 000 đồng. Tính giá một quyển vở và giá một cây bút.',
              answer: 'Vở 12 000 đồng, bút 5 000 đồng',
              steps: [
                'Gọi giá một quyển vở là x, một cây bút là y (nghìn đồng; x, y > 0).',
                'Lập hệ: 3x + 2y = 46 và 2x + 5y = 49.',
                'Nhân phương trình đầu với 2, phương trình sau với 3 rồi trừ: 11y = 55, y = 5; suy ra x = 12.',
                'Đối chiếu điều kiện. Vở 12 000 đồng, bút 5 000 đồng.',
              ],
              criteria: [['Đặt ẩn và điều kiện', 0.25], ['Lập đúng hệ phương trình', 0.25], ['Giải đúng hệ', 0.25], ['Đối chiếu và trả lời có đơn vị', 0.25]],
            },
            {
              id: 't1-3b', topic: 'lap-he', points: 0.75,
              text: 'Một người đi xe đạp từ A đến B dài 24 km. Lúc về người đó đi nhanh hơn lúc đi 4 km/h nên thời gian về ít hơn thời gian đi 30 phút. Tính vận tốc lúc đi.',
              answer: '12 km/h',
              steps: [
                'Gọi vận tốc lúc đi là x (km/h, x > 0). Vận tốc lúc về là x + 4.',
                'Đổi 30 phút = 1/2 giờ. Lập phương trình: 24/x − 24/(x + 4) = 1/2.',
                'Biến đổi: x² + 4x − 192 = 0, được x = 12 (nhận) hoặc x = −16 (loại).',
                'Vận tốc lúc đi là 12 km/h.',
              ],
              criteria: [['Đặt ẩn, đổi 30 phút ra 1/2 giờ', 0.25], ['Lập đúng phương trình', 0.25], ['Giải, loại nghiệm âm và kết luận', 0.25]],
            },
            {
              id: 't1-3c', topic: 'vi-et', points: 0.75,
              text: 'Cho phương trình x² − 5x + 3 = 0. Không giải phương trình, tính T = x₁/x₂ + x₂/x₁ với x₁, x₂ là hai nghiệm.',
              answer: 'T = 19/3',
              steps: [
                'Biệt thức Δ = 25 − 12 = 13 > 0 nên phương trình có hai nghiệm phân biệt, cả hai khác 0 vì tích bằng 3.',
                'Theo Vi-ét: x₁ + x₂ = 5, x₁x₂ = 3.',
                'T = (x₁² + x₂²)/(x₁x₂) = ((x₁ + x₂)² − 2x₁x₂)/(x₁x₂) = (25 − 6)/3 = 19/3.',
              ],
              criteria: [['Chỉ ra phương trình có hai nghiệm', 0.25], ['Viết đúng tổng và tích', 0.25], ['Biến đổi và tính đúng 19/3', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 4 (3,0 điểm)',
          intro: 'Từ điểm A nằm ngoài đường tròn (O), kẻ hai tiếp tuyến AB, AC (B, C là tiếp điểm) và một cát tuyến ADE không đi qua O (D nằm giữa A và E). Gọi H là giao điểm của AO và BC.',
          parts: [
            {
              id: 't1-4a', topic: 'hinh-phang', points: 1,
              text: 'Chứng minh tứ giác ABOC nội tiếp.',
              answer: 'Hai góc đối ABO và ACO đều vuông',
              steps: ['AB, AC là tiếp tuyến nên ∠ABO = ∠ACO = 90°.', 'Tổng hai góc đối bằng 180°, nên ABOC nội tiếp (đường tròn đường kính AO).'],
              criteria: [['Vẽ hình đúng', 0.25], ['Chỉ ra hai góc vuông và nêu lí do tiếp tuyến', 0.5], ['Kết luận nội tiếp', 0.25]],
            },
            {
              id: 't1-4b', topic: 'hinh-phang', points: 1,
              text: 'Chứng minh AB² = AD · AE.',
              answer: 'Tam giác ABD đồng dạng tam giác AEB',
              steps: [
                'Xét tam giác ABD và AEB: chung góc A.',
                '∠ABD = ∠AEB (góc tạo bởi tiếp tuyến và dây cung, và góc nội tiếp cùng chắn cung BD).',
                'Nên tam giác ABD đồng dạng tam giác AEB, suy ra AB/AE = AD/AB, tức AB² = AD · AE.',
              ],
              criteria: [['Chọn đúng cặp tam giác', 0.25], ['Chứng minh được cặp góc bằng nhau có lí do', 0.5], ['Suy ra hệ thức', 0.25]],
            },
            {
              id: 't1-4c', topic: 'hinh-phang', points: 1,
              text: 'Chứng minh tứ giác DHOE nội tiếp.',
              answer: 'AD · AE = AH · AO nên tam giác ADH đồng dạng tam giác AOE',
              steps: [
                'AO là trung trực của BC nên BH ⊥ AO. Trong tam giác ABO vuông tại B có đường cao BH: AB² = AH · AO.',
                'Kết hợp ý b: AD · AE = AH · AO, suy ra AD/AO = AH/AE.',
                'Tam giác ADH và AOE có chung góc A, nên đồng dạng. Suy ra ∠AHD = ∠AEO = ∠DEO.',
                '∠DHO = 180° − ∠AHD = 180° − ∠DEO, nên ∠DHO + ∠DEO = 180°. Vậy DHOE nội tiếp.',
              ],
              criteria: [['Chứng minh AB² = AH · AO', 0.25], ['Suy ra AD · AE = AH · AO', 0.25], ['Chứng minh tam giác ADH đồng dạng AOE', 0.25], ['Suy ra hai góc đối bù nhau, kết luận', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 5 (1,0 điểm)',
          parts: [
            {
              id: 't1-5a', topic: 'hinh-khoi', points: 0.5,
              text: 'Một quả bóng hình cầu có bán kính 10 cm. Tính thể tích quả bóng (lấy π ≈ 3,14, làm tròn đến cm³).',
              answer: 'Khoảng 4 187 cm³',
              steps: ['V = 4/3 · π · r³ = 4/3 · 3,14 · 1 000 ≈ 4 186,67.', 'Làm tròn: khoảng 4 187 cm³.'],
              criteria: [['Viết đúng công thức thể tích hình cầu', 0.25], ['Tính và làm tròn đúng', 0.25]],
            },
            {
              id: 't1-5b', topic: 'hinh-khoi', points: 0.5,
              text: 'Bác An có 40 m lưới để rào một mảnh vườn hình chữ nhật, một cạnh dựa vào bức tường nên không cần rào. Tính diện tích lớn nhất của mảnh vườn.',
              answer: '200 m² (cạnh vuông góc với tường 10 m, cạnh song song 20 m)',
              steps: [
                'Gọi x (m) là cạnh vuông góc với tường, 0 < x < 20. Cạnh song song với tường là 40 − 2x.',
                'Diện tích S = x(40 − 2x) = −2(x − 10)² + 200 ≤ 200.',
                'S lớn nhất bằng 200 m² khi x = 10, cạnh còn lại 20 m.',
              ],
              criteria: [['Biểu diễn diện tích theo một ẩn', 0.25], ['Tìm đúng giá trị lớn nhất và kích thước', 0.25]],
            },
          ],
        },
      ],
    },
    {
      id: 'toan-2', title: 'Toán · Đề số 2', minutes: 120,
      questions: [
        {
          label: 'Bài 1 (1,5 điểm)',
          parts: [
            {
              id: 't2-1a', topic: 'tk-xs', points: 0.5,
              text: 'Thời gian tự học mỗi ngày của 50 học sinh: [0; 30) phút: 6 bạn; [30; 60): 18 bạn; [60; 90): 16 bạn; [90; 120): 10 bạn. Tính tần số tương đối của nhóm [60; 90).',
              answer: '32%',
              steps: ['Tần số nhóm [60; 90) là 16, tổng là 50.', 'Tần số tương đối = 16 : 50 = 0,32 = 32%.'],
              criteria: [['Lấy đúng tần số và tổng', 0.25], ['Tính đúng 32%', 0.25]],
            },
            {
              id: 't2-1b', topic: 'tk-xs', points: 1,
              text: 'Gieo một con xúc xắc cân đối hai lần liên tiếp. Tính xác suất để tổng số chấm của hai lần gieo bằng 7.',
              answer: '1/6',
              steps: [
                'Mỗi lần có 6 kết quả, hai lần có 6 · 6 = 36 kết quả đồng khả năng.',
                'Tổng bằng 7: (1; 6), (2; 5), (3; 4), (4; 3), (5; 2), (6; 1), có 6 kết quả.',
                'Xác suất = 6/36 = 1/6.',
              ],
              criteria: [['Đếm đúng 36 kết quả', 0.25], ['Liệt kê đủ 6 kết quả thuận lợi', 0.5], ['Tính đúng 1/6', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 2 (2,0 điểm)',
          parts: [
            {
              id: 't2-2a', topic: 'lap-he', points: 0.5,
              text: 'Giải hệ phương trình: 2x + y = 7 và x − y = 2.',
              answer: 'x = 3, y = 1',
              steps: ['Cộng hai phương trình: 3x = 9, x = 3.', 'Thay vào: y = x − 2 = 1.'],
              criteria: [['Khử được một ẩn', 0.25], ['Ra đúng nghiệm (3; 1)', 0.25]],
            },
            {
              id: 't2-2b', topic: 'can-thuc', points: 1,
              text: 'Cho P = (1/(√x + 1) + 1/(√x − 1)) · (x − 1)/√x với x > 0, x ≠ 1. Chứng minh giá trị của P không phụ thuộc vào x.',
              answer: 'P = 2',
              steps: [
                'Quy đồng ngoặc: (√x − 1 + √x + 1)/((√x + 1)(√x − 1)) = 2√x/(x − 1).',
                'P = 2√x/(x − 1) · (x − 1)/√x = 2.',
                'Vậy P = 2 với mọi x > 0, x ≠ 1.',
              ],
              criteria: [['Quy đồng đúng mẫu x − 1', 0.25], ['Rút gọn tử ra 2√x', 0.25], ['Nhân và rút gọn ra P = 2', 0.25], ['Kết luận kèm điều kiện', 0.25]],
            },
            {
              id: 't2-2c', topic: 'parabol', points: 0.5,
              text: 'Tìm tọa độ giao điểm của parabol (P): y = x² và đường thẳng (d): y = x + 2.',
              answer: '(−1; 1) và (2; 4)',
              steps: ['Phương trình hoành độ giao điểm: x² = x + 2, tức x² − x − 2 = 0.', 'x = −1 hoặc x = 2. Giao điểm (−1; 1) và (2; 4).'],
              criteria: [['Lập đúng phương trình hoành độ giao điểm', 0.25], ['Tìm đúng hai giao điểm', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 3 (2,5 điểm)',
          parts: [
            {
              id: 't2-3a', topic: 'lap-he', points: 1,
              text: 'Hai lớp 9A và 9B quyên góp được 180 quyển sách. Nếu lớp 9A góp thêm 10% và lớp 9B góp thêm 20% số sách của lớp mình thì cả hai lớp có 205 quyển. Mỗi lớp đã quyên góp bao nhiêu quyển?',
              answer: '9A: 110 quyển, 9B: 70 quyển',
              steps: [
                'Gọi số sách của 9A, 9B là x, y (quyển, số nguyên dương).',
                'Lập hệ: x + y = 180 và 0,1x + 0,2y = 25.',
                'Từ phương trình sau: x + 2y = 250. Trừ phương trình đầu: y = 70, x = 110.',
                'Lớp 9A góp 110 quyển, lớp 9B góp 70 quyển.',
              ],
              criteria: [['Đặt ẩn và điều kiện', 0.25], ['Lập đúng hệ (nhận ra 205 − 180 = 25)', 0.25], ['Giải đúng hệ', 0.25], ['Trả lời đầy đủ', 0.25]],
            },
            {
              id: 't2-3b', topic: 'lap-he', points: 0.75,
              text: 'Một mảnh vườn hình chữ nhật có chiều dài hơn chiều rộng 5 m và diện tích 150 m². Tính chu vi mảnh vườn.',
              answer: '50 m',
              steps: [
                'Gọi chiều rộng là x (m, x > 0), chiều dài x + 5.',
                'x(x + 5) = 150, tức x² + 5x − 150 = 0, được x = 10 (nhận) hoặc x = −15 (loại).',
                'Kích thước 10 m và 15 m, chu vi (10 + 15) · 2 = 50 m.',
              ],
              criteria: [['Đặt ẩn, lập đúng phương trình', 0.25], ['Giải và loại nghiệm âm', 0.25], ['Tính đúng chu vi', 0.25]],
            },
            {
              id: 't2-3c', topic: 'vi-et', points: 0.75,
              text: 'Cho phương trình x² − 2(m + 1)x + m² + 3 = 0 (m là tham số). Tìm m để phương trình có hai nghiệm x₁, x₂ thỏa mãn x₁² + x₂² = 22.',
              answer: 'm = 2',
              steps: [
                'Δ′ = (m + 1)² − (m² + 3) = 2m − 2. Có hai nghiệm khi 2m − 2 ≥ 0, tức m ≥ 1.',
                'Vi-ét: x₁ + x₂ = 2(m + 1), x₁x₂ = m² + 3.',
                'x₁² + x₂² = 4(m + 1)² − 2(m² + 3) = 2m² + 8m − 2 = 22, tức m² + 4m − 12 = 0, được m = 2 hoặc m = −6.',
                'Đối chiếu m ≥ 1, chọn m = 2.',
              ],
              criteria: [['Tìm điều kiện m ≥ 1', 0.25], ['Dùng Vi-ét lập phương trình theo m', 0.25], ['Giải và loại m = −6', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 4 (3,0 điểm)',
          intro: 'Cho tam giác ABC nhọn (AB < AC) nội tiếp đường tròn (O). Hai đường cao BE và CF cắt nhau tại H (E thuộc AC, F thuộc AB).',
          parts: [
            {
              id: 't2-4a', topic: 'hinh-phang', points: 1,
              text: 'Chứng minh tứ giác BCEF nội tiếp.',
              answer: 'E và F cùng nhìn BC dưới góc vuông',
              steps: ['∠BEC = ∠BFC = 90° (BE, CF là đường cao).', 'E, F cùng nhìn cạnh BC dưới góc vuông nên BCEF nội tiếp đường tròn đường kính BC.'],
              criteria: [['Vẽ hình đúng', 0.25], ['Chỉ ra hai góc vuông', 0.5], ['Kết luận nội tiếp', 0.25]],
            },
            {
              id: 't2-4b', topic: 'hinh-phang', points: 1,
              text: 'Chứng minh AE · AC = AF · AB.',
              answer: 'Tam giác AEB đồng dạng tam giác AFC',
              steps: ['Tam giác AEB và AFC có ∠AEB = ∠AFC = 90° và chung góc A.', 'Nên hai tam giác đồng dạng: AE/AF = AB/AC, suy ra AE · AC = AF · AB.'],
              criteria: [['Chọn đúng cặp tam giác', 0.25], ['Chứng minh đồng dạng có lí do', 0.5], ['Suy ra hệ thức', 0.25]],
            },
            {
              id: 't2-4c', topic: 'hinh-phang', points: 1,
              text: 'Kẻ tiếp tuyến xy của (O) tại A. Chứng minh OA vuông góc với EF.',
              answer: 'xy song song với EF',
              steps: [
                'Góc tạo bởi tiếp tuyến Ax và dây AB bằng góc nội tiếp ACB cùng chắn cung AB: ∠xAB = ∠ACB.',
                'BCEF nội tiếp nên ∠AFE = ∠ACB (góc ngoài bằng góc trong ở đỉnh đối).',
                'Suy ra ∠xAB = ∠AFE, hai góc ở vị trí so le trong, nên xy ∥ EF.',
                'OA ⊥ xy (tính chất tiếp tuyến), nên OA ⊥ EF.',
              ],
              criteria: [['Chứng minh ∠xAB = ∠ACB', 0.25], ['Chứng minh ∠AFE = ∠ACB', 0.25], ['Suy ra xy song song EF', 0.25], ['Kết luận OA vuông góc EF', 0.25]],
            },
          ],
        },
        {
          label: 'Bài 5 (1,0 điểm)',
          parts: [
            {
              id: 't2-5a', topic: 'hinh-khoi', points: 0.5,
              text: 'Một cốc nước hình trụ có bán kính đáy 4 cm, chiều cao 10 cm, đựng đầy nước. Tính thể tích nước trong cốc (lấy π ≈ 3,14).',
              answer: 'Khoảng 502,4 cm³',
              steps: ['V = π · r² · h = 3,14 · 16 · 10 = 502,4 cm³.'],
              criteria: [['Viết đúng công thức thể tích hình trụ', 0.25], ['Tính đúng kết quả', 0.25]],
            },
            {
              id: 't2-5b', topic: 'hinh-khoi', points: 0.5,
              text: 'Người ta uốn một sợi dây thép dài 24 m thành một khung hình chữ nhật. Tính diện tích lớn nhất mà khung có thể bao quanh.',
              answer: '36 m² (hình vuông cạnh 6 m)',
              steps: [
                'Nửa chu vi là 12 m. Gọi một cạnh là x (0 < x < 12), cạnh kia 12 − x.',
                'S = x(12 − x) = 36 − (x − 6)² ≤ 36.',
                'S lớn nhất bằng 36 m² khi x = 6, khung là hình vuông cạnh 6 m.',
              ],
              criteria: [['Biểu diễn diện tích theo một ẩn', 0.25], ['Tìm đúng giá trị lớn nhất', 0.25]],
            },
          ],
        },
      ],
    },
  ];

  const POEM_1 = [
    'Mẹ ra đồng từ sớm',
    'Sương còn đậu trên vai',
    'Bàn chân in xuống ruộng',
    'Như viết chữ cho mai.',
    '',
    'Lúa thì thầm cùng gió',
    'Chuyện nắng hạ mưa ngâu',
    'Mẹ lặng thầm cúi xuống',
    'Nghe hạt lúa lớn mau.',
    '',
    'Con đi xa phố thị',
    'Đèn sáng suốt canh thâu',
    'Vẫn nhớ lưng áo mẹ',
    'Bạc màu trên đồng sâu.',
    '',
    'Mai này con có lớn',
    'Bước khắp mọi nẻo đường',
    'Mỗi hạt cơm con ăn',
    'Có giọt mồ hôi thương.',
    '',
    '(Mẹ và cánh đồng, Nam Linh Educenter biên soạn)',
  ].join('\n');

  const STORY_2 = [
    'Ông nội tôi có một chiếc giỏ tre đã cũ. Nan tre ngả màu nâu sẫm, vài chỗ bị gãy. Mẹ bảo ông bỏ đi để mua giỏ nhựa cho nhẹ, nhưng ông chỉ cười.',
    'Chiều chủ nhật, ông gọi tôi ra hiên, đặt chiếc giỏ lên đùi. Ông chẻ những thanh nan mới, vót thật mỏng rồi luồn vào chỗ gãy. Đôi tay ông chậm mà chắc, như đang khâu lại một chiếc áo. Tôi hỏi sao ông không mua giỏ mới. Ông bảo: "Cái giỏ này bà cháu đan năm ông bà mới cưới. Đồ cũ mà còn dùng được thì sửa, cháu ạ. Sửa đồ cũng là giữ lại kỷ niệm."',
    'Tối hôm ấy, chiếc giỏ lại treo trên vách, những nan mới trắng xen giữa nan cũ nâu sẫm, như tóc ông có sợi đen sợi bạc. Tôi nhìn mãi mà thấy thương ông, thương cả người bà tôi chưa từng gặp.',
    '(Chiếc giỏ tre, Nam Linh Educenter biên soạn)',
  ].join('\n\n');

  const VAN = [
    {
      id: 'van-1', title: 'Ngữ văn · Đề số 1', minutes: 120,
      questions: [
        {
          label: 'Phần I. Đọc hiểu (4,0 điểm)',
          intro: 'Đọc bài thơ sau và trả lời các câu hỏi:',
          passage: POEM_1,
          parts: [
            {
              id: 'v1-1', topic: 'doc-hieu', points: 0.5,
              text: 'Câu 1. Xác định thể thơ của bài thơ.',
              answer: 'Thơ năm chữ.',
              criteria: [['Trả lời đúng thể thơ năm chữ', 0.5]],
            },
            {
              id: 'v1-2', topic: 'doc-hieu', points: 0.5,
              text: 'Câu 2. Tìm những hình ảnh gắn với công việc của mẹ ở khổ thơ đầu.',
              answer: 'Mẹ ra đồng từ sớm; sương còn đậu trên vai; bàn chân in xuống ruộng.',
              criteria: [['Nêu được ít nhất 2 hình ảnh', 0.25], ['Nêu đủ 3 hình ảnh', 0.25]],
            },
            {
              id: 'v1-3', topic: 'doc-hieu', points: 1,
              text: 'Câu 3. Chỉ ra và nêu tác dụng của biện pháp so sánh trong hai dòng thơ: "Bàn chân in xuống ruộng / Như viết chữ cho mai."',
              answer: 'So sánh dấu chân mẹ trên ruộng với việc "viết chữ cho mai". Tác dụng: làm câu thơ giàu hình ảnh, gợi cảm; cho thấy mỗi bước chân lao động của mẹ đang vun đắp tương lai, ngày mai cho con; thể hiện sự trân trọng, biết ơn của người con.',
              criteria: [['Gọi tên biện pháp so sánh', 0.25], ['Chỉ ra hai vế so sánh', 0.25], ['Nêu tác dụng nghệ thuật (gợi hình, gợi cảm)', 0.25], ['Nêu tác dụng nội dung (lao động của mẹ vun đắp tương lai)', 0.25]],
            },
            {
              id: 'v1-4', topic: 'doc-hieu', points: 1,
              text: 'Câu 4. Hình ảnh "lưng áo mẹ / Bạc màu trên đồng sâu" gợi cho em suy nghĩ gì về người mẹ?',
              answer: 'Gợi sự vất vả, tần tảo, dãi nắng dầm mưa của mẹ suốt nhiều năm; sự hi sinh thầm lặng; dù con ở phố thị vẫn luôn nhớ về mẹ.',
              criteria: [['Nêu được sự vất vả, tần tảo của mẹ', 0.5], ['Nêu được sự hi sinh thầm lặng hoặc nỗi nhớ của con', 0.5]],
            },
            {
              id: 'v1-5', topic: 'doc-hieu', points: 1,
              text: 'Câu 5. Từ khổ thơ cuối, em rút ra thông điệp gì cho bản thân? (Trả lời trong 3–5 câu.)',
              answer: 'Gợi ý: biết ơn công lao cha mẹ và người lao động; trân trọng từng hạt cơm, không lãng phí; cố gắng học tập, trưởng thành để đền đáp.',
              criteria: [['Nêu được một thông điệp phù hợp', 0.5], ['Có lí giải, liên hệ bản thân, đúng 3–5 câu', 0.5]],
            },
          ],
        },
        {
          label: 'Phần II. Viết (6,0 điểm)',
          parts: [
            {
              id: 'v1-6', topic: 'doan-200', points: 2, write: true, words: 200,
              text: 'Câu 1. Viết đoạn văn (khoảng 200 chữ) phân tích hình ảnh người mẹ trong khổ thơ đầu của bài thơ.',
              answer: 'Mở đoạn: giới thiệu bài thơ và hình ảnh người mẹ ở khổ đầu. Thân đoạn: mẹ ra đồng "từ sớm", "sương còn đậu trên vai" cho thấy sự chăm chỉ, vất vả; phép so sánh "Bàn chân in xuống ruộng / Như viết chữ cho mai" biến công việc đồng áng thành việc vun đắp tương lai; thể thơ năm chữ, giọng tâm tình. Kết đoạn: tình cảm yêu thương, biết ơn mẹ.',
              criteria: [['Đúng hình thức một đoạn văn, khoảng 200 chữ', 0.25], ['Câu mở đoạn nêu đúng vấn đề', 0.25], ['Phân tích được hình ảnh, có trích từ ngữ trong bài', 0.75], ['Nhận xét được nét nghệ thuật (so sánh, thể thơ, giọng điệu)', 0.5], ['Câu kết nêu cảm xúc; đúng chính tả, ngữ pháp', 0.25]],
            },
            {
              id: 'v1-7', topic: 'nlxh', points: 4, write: true,
              text: 'Câu 2. Viết bài văn nghị luận trình bày suy nghĩ của em về lòng biết ơn đối với những người lao động thầm lặng trong cuộc sống.',
              answer: 'Mở bài: nêu vấn đề. Thân bài: giải thích (người lao động thầm lặng: lao công, nông dân, công nhân, y tá...; biết ơn là ghi nhớ, trân trọng công sức của họ); biểu hiện (lời cảm ơn, giữ vệ sinh chung, không lãng phí, tôn trọng mọi nghề); ý nghĩa (gắn kết con người, giúp ta sống tử tế); dẫn chứng thực tế; phản đề (người coi thường lao động chân tay, xả rác bừa bãi); bài học và hành động của bản thân. Kết bài: khẳng định lại vấn đề.',
              criteria: [['Đủ bố cục mở bài, thân bài, kết bài', 0.25], ['Xác định đúng vấn đề nghị luận', 0.25], ['Giải thích rõ khái niệm', 0.5], ['Bàn luận biểu hiện và ý nghĩa, lí lẽ thuyết phục', 1], ['Có dẫn chứng thực tế, cụ thể', 0.75], ['Bàn được ý kiến trái chiều', 0.5], ['Rút ra bài học và hành động của bản thân', 0.5], ['Diễn đạt mạch lạc, đúng chính tả, có sáng tạo', 0.25]],
            },
          ],
        },
      ],
    },
    {
      id: 'van-2', title: 'Ngữ văn · Đề số 2', minutes: 120,
      questions: [
        {
          label: 'Phần I. Đọc hiểu (4,0 điểm)',
          intro: 'Đọc đoạn trích sau và trả lời các câu hỏi:',
          passage: STORY_2,
          parts: [
            {
              id: 'v2-1', topic: 'doc-hieu', points: 0.5,
              text: 'Câu 1. Xác định ngôi kể của đoạn trích.',
              answer: 'Ngôi thứ nhất, người kể xưng "tôi" (người cháu).',
              criteria: [['Trả lời đúng ngôi thứ nhất', 0.5]],
            },
            {
              id: 'v2-2', topic: 'doc-hieu', points: 0.5,
              text: 'Câu 2. Vì sao người ông không bỏ chiếc giỏ cũ?',
              answer: 'Vì chiếc giỏ do bà đan năm ông bà mới cưới; đồ còn dùng được thì sửa; sửa đồ là giữ lại kỷ niệm.',
              criteria: [['Nêu được lí do kỷ niệm với bà', 0.25], ['Nêu được quan niệm đồ còn dùng được thì sửa', 0.25]],
            },
            {
              id: 'v2-3', topic: 'doc-hieu', points: 1,
              text: 'Câu 3. Chỉ ra và nêu tác dụng của biện pháp so sánh trong câu: "những nan mới trắng xen giữa nan cũ nâu sẫm, như tóc ông có sợi đen sợi bạc".',
              answer: 'So sánh hình ảnh nan mới xen nan cũ với mái tóc có sợi đen sợi bạc của ông. Tác dụng: câu văn sinh động, gợi hình; gắn chiếc giỏ với tuổi tác, cuộc đời ông, cho thấy cái cũ và cái mới hòa vào nhau; thể hiện tình thương của người cháu dành cho ông.',
              criteria: [['Gọi tên biện pháp so sánh', 0.25], ['Chỉ ra hai vế so sánh', 0.25], ['Nêu tác dụng nghệ thuật', 0.25], ['Nêu tác dụng nội dung', 0.25]],
            },
            {
              id: 'v2-4', topic: 'doc-hieu', points: 1,
              text: 'Câu 4. Câu nói "Sửa đồ cũng là giữ lại kỷ niệm" thể hiện điều gì về nhân vật người ông?',
              answer: 'Ông sống tiết kiệm, quý trọng đồ vật; thủy chung, luôn nhớ thương người bà; coi trọng kỷ niệm và giá trị tinh thần hơn giá trị vật chất.',
              criteria: [['Nêu được đức tính tiết kiệm, quý đồ vật', 0.5], ['Nêu được tình cảm thủy chung, trân trọng kỷ niệm', 0.5]],
            },
            {
              id: 'v2-5', topic: 'doc-hieu', points: 1,
              text: 'Câu 5. Em có đồng tình với cách sống của người ông không? Vì sao? (Trả lời trong 3–5 câu.)',
              answer: 'Gợi ý: đồng tình vì cách sống ấy giúp tiết kiệm, bảo vệ môi trường, giữ gìn kỷ niệm gia đình; có thể nêu thêm: đồ quá hỏng hoặc không an toàn thì nên thay.',
              criteria: [['Nêu rõ quan điểm', 0.25], ['Lí giải hợp lí, thuyết phục, đúng 3–5 câu', 0.75]],
            },
          ],
        },
        {
          label: 'Phần II. Viết (6,0 điểm)',
          parts: [
            {
              id: 'v2-6', topic: 'doan-200', points: 2, write: true, words: 200,
              text: 'Câu 1. Viết đoạn văn (khoảng 200 chữ) phân tích nhân vật người ông trong đoạn trích.',
              answer: 'Mở đoạn: giới thiệu nhân vật người ông. Thân đoạn: ông giữ chiếc giỏ cũ, kiên nhẫn sửa từng nan ("đôi tay ông chậm mà chắc, như đang khâu lại một chiếc áo"); lời nói giản dị nhưng sâu sắc; tình thương thủy chung với bà; nghệ thuật: kể ở ngôi thứ nhất, chi tiết đời thường, phép so sánh. Kết đoạn: nhân vật để lại bài học về trân trọng kỷ niệm và tình thân.',
              criteria: [['Đúng hình thức một đoạn văn, khoảng 200 chữ', 0.25], ['Câu mở đoạn nêu đúng vấn đề', 0.25], ['Phân tích được hành động, lời nói của ông, có trích dẫn', 0.75], ['Nhận xét được nét nghệ thuật', 0.5], ['Câu kết; đúng chính tả, ngữ pháp', 0.25]],
            },
            {
              id: 'v2-7', topic: 'nlxh', points: 4, write: true,
              text: 'Câu 2. Viết bài văn nghị luận trình bày suy nghĩ của em về việc học sinh sử dụng trí tuệ nhân tạo (AI) trong học tập.',
              answer: 'Mở bài: nêu vấn đề. Thân bài: giải thích (AI là công cụ có thể trả lời câu hỏi, gợi ý, giải thích bài); lợi ích (học nhanh, giải đáp thắc mắc mọi lúc, luyện ngoại ngữ); mặt trái (chép đáp án, lười suy nghĩ, thông tin sai, lộ thông tin cá nhân); dẫn chứng; cách dùng đúng (tự làm trước, dùng AI để hỏi cách làm, kiểm tra lại thông tin, không dùng khi kiểm tra); bài học bản thân. Kết bài: AI là công cụ, người học vẫn phải tự suy nghĩ.',
              criteria: [['Đủ bố cục mở bài, thân bài, kết bài', 0.25], ['Xác định đúng vấn đề nghị luận', 0.25], ['Giải thích rõ', 0.5], ['Bàn luận cả lợi ích và mặt trái, lí lẽ thuyết phục', 1], ['Có dẫn chứng thực tế, cụ thể', 0.75], ['Đề xuất cách dùng AI đúng đắn', 0.5], ['Rút ra bài học cho bản thân', 0.5], ['Diễn đạt mạch lạc, đúng chính tả, có sáng tạo', 0.25]],
            },
          ],
        },
      ],
    },
  ];

  const ARR_NOTE = 'Chọn thứ tự đúng để tạo thành đoạn hội thoại hoặc đoạn văn hợp lí.';

  const ANH = [
    {
      id: 'anh-1', title: 'Tiếng Anh · Đề số 1', minutes: 60,
      sections: [
        {
          title: 'Phát âm và trọng âm',
          items: [
            { id: 'a1-01', type: 'phat-am', stem: 'Chọn từ có phần đuôi "-ed" phát âm khác các từ còn lại.', choices: ['worked', 'wanted', 'needed', 'visited'], answer: 0, explain: '"worked" đọc /t/; ba từ còn lại có âm cuối /t/ hoặc /d/ nên đuôi -ed đọc /ɪd/.' },
            { id: 'a1-02', type: 'phat-am', stem: 'Chọn từ có phần đuôi "-s" phát âm khác các từ còn lại.', choices: ['books', 'cats', 'dogs', 'maps'], answer: 2, explain: '"dogs" đọc /z/ vì tận cùng là âm hữu thanh /g/; các từ còn lại đọc /s/.' },
            { id: 'a1-03', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['teacher', 'student', 'machine', 'table'], answer: 2, explain: '"machine" nhấn âm 2; các danh từ còn lại nhấn âm 1.' },
            { id: 'a1-04', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['happen', 'invite', 'enjoy', 'agree'], answer: 0, explain: '"happen" nhấn âm 1; "invite", "enjoy", "agree" nhấn âm 2.' },
          ],
        },
        {
          title: 'Từ vựng và ngữ pháp',
          items: [
            { id: 'a1-05', type: 'ngu-phap', stem: 'If it ___ tomorrow, we will stay at home.', choices: ['rains', 'rained', 'will rain', 'raining'], answer: 0, explain: 'Câu điều kiện loại 1: If + hiện tại đơn, will + động từ.' },
            { id: 'a1-06', type: 'ngu-phap', stem: 'My brother ___ English for five years.', choices: ['learns', 'has learned', 'learned', 'is learning'], answer: 1, explain: '"for five years" kéo dài đến hiện tại nên dùng hiện tại hoàn thành.' },
            { id: 'a1-07', type: 'ngu-phap', stem: 'The new library ___ next year.', choices: ['builds', 'will build', 'will be built', 'is building'], answer: 2, explain: 'Thư viện được xây, nên dùng bị động tương lai: will be + V3.' },
            { id: 'a1-08', type: 'ngu-phap', stem: 'I wish I ___ more free time to play the guitar.', choices: ['have', 'had', 'will have', 'am having'], answer: 1, explain: 'Câu ước ở hiện tại: wish + quá khứ đơn.' },
            { id: 'a1-09', type: 'ngu-phap', stem: 'The girl ___ is talking to my mother is my cousin.', choices: ['who', 'which', 'whose', 'whom'], answer: 0, explain: '"who" thay cho người và làm chủ ngữ của mệnh đề quan hệ.' },
            { id: 'a1-10', type: 'ngu-phap', stem: 'She is interested ___ learning about traditional crafts.', choices: ['on', 'at', 'in', 'with'], answer: 2, explain: 'Cụm cố định: be interested in.' },
            { id: 'a1-11', type: 'ngu-phap', stem: 'We decided ___ the museum on Sunday morning.', choices: ['visiting', 'visit', 'to visit', 'visited'], answer: 2, explain: 'decide + to V.' },
            { id: 'a1-12', type: 'ngu-phap', stem: 'This village is much ___ than it was ten years ago.', choices: ['modern', 'more modern', 'most modern', 'as modern'], answer: 1, explain: 'So sánh hơn với tính từ dài: more + adj + than.' },
            { id: 'a1-13', type: 'ngu-phap', stem: 'Chọn từ gần nghĩa nhất với từ "attracts": The festival attracts a lot of tourists every year.', choices: ['draws', 'pushes', 'avoids', 'leaves'], answer: 0, explain: '"attract" = thu hút, gần nghĩa với "draw".' },
            { id: 'a1-14', type: 'ngu-phap', stem: 'Chọn từ trái nghĩa với từ "crowded": The streets in the old town are always crowded at weekends.', choices: ['busy', 'noisy', 'empty', 'full'], answer: 2, explain: '"crowded" = đông đúc, trái nghĩa với "empty" = vắng.' },
          ],
        },
        {
          title: 'Sắp xếp câu',
          note: ARR_NOTE,
          items: [
            { id: 'a1-15', type: 'sap-xep', stem: 'a. "Sure. What time shall we meet?"\nb. "Do you want to go to the book fair with me this Saturday?"\nc. "How about 8 o\'clock at the school gate?"', choices: ['b – a – c', 'a – b – c', 'c – a – b', 'b – c – a'], answer: 0, explain: 'Lời mời (b) đi trước, rồi đồng ý và hỏi giờ (a), cuối cùng đề xuất giờ (c).' },
            { id: 'a1-16', type: 'sap-xep', stem: 'a. "I\'m fine, thanks. And you?"\nb. "Hi Lan. How are you today?"\nc. "Not bad. Let\'s go to class together."', choices: ['a – c – b', 'c – b – a', 'b – a – c', 'b – c – a'], answer: 2, explain: 'Chào hỏi (b), đáp và hỏi lại (a), rồi trả lời (c).' },
            { id: 'a1-17', type: 'sap-xep', stem: 'a. First, I wake up at 6 a.m. and do some exercise.\nb. My morning routine is quite simple.\nc. Finally, I have breakfast with my family and go to school.\nd. Then, I take a shower and get dressed.', choices: ['b – a – d – c', 'a – b – d – c', 'b – d – a – c', 'a – d – b – c'], answer: 0, explain: 'Câu chủ đề (b), rồi First, Then, Finally.' },
            { id: 'a1-18', type: 'sap-xep', stem: 'a. Dear Minh,\nb. I\'m writing to tell you about my trip to Hội An last week.\nc. I hope you can visit it with me next summer.\nd. The old town was beautiful, and the food was delicious.\ne. Best wishes, Nam', choices: ['a – d – b – c – e', 'a – b – d – c – e', 'a – b – c – d – e', 'a – c – b – d – e'], answer: 1, explain: 'Lời chào, lí do viết thư, kể chuyến đi, mong muốn, lời kết.' },
          ],
        },
        {
          title: 'Viết câu',
          items: [
            { id: 'a1-19', type: 'viet-cau', stem: 'Chọn câu nối đúng: The weather was bad. They still went camping.', choices: ['Although the weather was bad, they still went camping.', 'Because the weather was bad, they went camping.', 'The weather was so bad that they went camping.', 'If the weather was bad, they would go camping.'], answer: 0, explain: 'Hai ý trái ngược nhau nên dùng "Although".' },
            { id: 'a1-20', type: 'viet-cau', stem: 'Chọn câu nối đúng: I met a man. His son plays for the national team.', choices: ['I met a man who son plays for the national team.', 'I met a man whose son plays for the national team.', 'I met a man which son plays for the national team.', 'I met a man whom son plays for the national team.'], answer: 1, explain: '"whose" thay cho tính từ sở hữu "His".' },
            { id: 'a1-21', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: It\'s a pity I can\'t swim.', choices: ['I wish I could swim.', 'I wish I can swim.', 'I wish I couldn\'t swim.', 'I wish I didn\'t swim.'], answer: 0, explain: 'Tiếc điều không làm được ở hiện tại: wish + could + V.' },
            { id: 'a1-22', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: They grow rice in this area.', choices: ['Rice is grown in this area.', 'Rice grows by them in this area.', 'Rice was grown in this area.', 'Rice is growing in this area.'], answer: 0, explain: 'Bị động hiện tại đơn: is + V3, giữ nguyên thì.' },
            { id: 'a1-23', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: "I am tired," Lan said.', choices: ['Lan said that she is tired.', 'Lan said that she was tired.', 'Lan said that I was tired.', 'Lan said she had been tired yesterday.'], answer: 1, explain: 'Câu tường thuật lùi thì: am → was, I → she.' },
            { id: 'a1-24', type: 'viet-cau', stem: 'Tìm lỗi sai: My sister [A] often [B] go to the market [C] with my mother [D] on Sundays.', choices: ['A. often', 'B. go', 'C. with', 'D. on'], answer: 1, explain: 'Chủ ngữ số ít "My sister" nên phải là "goes".' },
            { id: 'a1-25', type: 'viet-cau', stem: 'Tìm lỗi sai: There are [A] many [B] interesting places [C] what tourists can [D] visit in Huế.', choices: ['A. many', 'B. interesting', 'C. what', 'D. visit'], answer: 2, explain: 'Mệnh đề quan hệ chỉ vật dùng "that" hoặc "which", không dùng "what".' },
            { id: 'a1-26', type: 'viet-cau', stem: 'Tìm lỗi sai: He drove [A] careful [B] so that he [C] wouldn\'t have [D] an accident.', choices: ['A. careful', 'B. so that', 'C. wouldn\'t', 'D. an'], answer: 0, explain: 'Bổ nghĩa cho động từ "drove" phải dùng trạng từ "carefully".' },
          ],
        },
        {
          title: 'Đọc thông báo',
          passage: 'SCHOOL BOOK FAIR\nDate: Saturday, 15th March\nTime: 8 a.m. (27) ___ 4 p.m.\nPlace: School hall\nStudents can buy books at (28) ___ prices.\nPlease bring your student card (29) ___ get a 10% discount.',
          items: [
            { id: 'a1-27', type: 'doc', stem: 'Chỗ trống (27)', choices: ['to', 'on', 'at', 'by'], answer: 0, explain: 'Khoảng thời gian: from … to …, "8 a.m. to 4 p.m.".' },
            { id: 'a1-28', type: 'doc', stem: 'Chỗ trống (28)', choices: ['expensive', 'cheap', 'cheaply', 'cheapness'], answer: 1, explain: 'Trước danh từ "prices" cần tính từ; hội sách bán giá rẻ.' },
            { id: 'a1-29', type: 'doc', stem: 'Chỗ trống (29)', choices: ['for', 'so', 'to', 'because'], answer: 2, explain: '"to + V" chỉ mục đích: mang thẻ để được giảm giá.' },
          ],
        },
        {
          title: 'Đọc hiểu',
          passage: 'Last year, Mai, a fifteen-year-old student, noticed that the empty land behind her school was full of rubbish. She talked to her classmates, and they decided to turn it into a community garden. First, they cleaned the area every Sunday morning for a month. Then, with help from their teachers and parents, they planted vegetables, herbs and flowers. Mai\'s grandfather, a retired farmer, taught them how to make natural fertiliser from fruit peels and dry leaves.\n\nToday, the garden is green all year round. Students take turns to water the plants before and after school. Some of the vegetables are given to the school kitchen, and the rest are sold at a small market every month. The money is used to buy books for the school library.\n\nMai says the project has taught her many things. "I learned that a small group of people can make a big change," she says. "I also learned to be patient, because plants grow slowly."',
          items: [
            { id: 'a1-30', type: 'doc', stem: 'What was the land behind the school like at first?', choices: ['It was full of rubbish.', 'It was a vegetable garden.', 'It was a car park.', 'It was a library.'], answer: 0, explain: 'Câu đầu: "the empty land … was full of rubbish".' },
            { id: 'a1-31', type: 'doc', stem: 'How long did the students clean the area?', choices: ['for one week', 'for one month', 'for one year', 'every day'], answer: 1, explain: '"every Sunday morning for a month".' },
            { id: 'a1-32', type: 'doc', stem: 'Who taught the students to make natural fertiliser?', choices: ['their teachers', 'Mai\'s parents', 'Mai\'s grandfather', 'a farmer from the market'], answer: 2, explain: '"Mai\'s grandfather … taught them how to make natural fertiliser".' },
            { id: 'a1-33', type: 'doc', stem: 'The word "retired" in paragraph 1 is closest in meaning to ___.', choices: ['no longer working', 'very young', 'very busy', 'still studying'], answer: 0, explain: '"retired" = đã nghỉ hưu, không còn đi làm.' },
            { id: 'a1-34', type: 'doc', stem: 'What is the money from the market used for?', choices: ['buying seeds', 'buying books for the school library', 'paying the teachers', 'building a new kitchen'], answer: 1, explain: '"The money is used to buy books for the school library."' },
            { id: 'a1-35', type: 'doc', stem: 'What is the passage mainly about?', choices: ['How to grow vegetables at home', 'A student project that changed a piece of land', 'Why rubbish is a problem in cities', 'The life of a retired farmer'], answer: 1, explain: 'Cả bài kể về dự án vườn cộng đồng của Mai và các bạn.' },
          ],
        },
        {
          title: 'Đọc điền từ',
          passage: 'Reading is one of the best habits a student can have. It helps you learn new words and (36) ___ your imagination. However, many teenagers today spend more time on their phones (37) ___ on books. Experts suggest that students (38) ___ read for at least twenty minutes a day. You can start with short stories or comics, (39) ___ move on to longer books. The most important thing is to choose books that you really (40) ___.',
          items: [
            { id: 'a1-36', type: 'doc', stem: 'Chỗ trống (36)', choices: ['develop', 'developing', 'development', 'developed'], answer: 0, explain: 'Song song với "learn": helps you learn … and develop …' },
            { id: 'a1-37', type: 'doc', stem: 'Chỗ trống (37)', choices: ['as', 'than', 'then', 'that'], answer: 1, explain: 'So sánh hơn: more time … than …' },
            { id: 'a1-38', type: 'doc', stem: 'Chỗ trống (38)', choices: ['should', 'must not', 'can\'t', 'needn\'t'], answer: 0, explain: 'Lời khuyên của chuyên gia: should.' },
            { id: 'a1-39', type: 'doc', stem: 'Chỗ trống (39)', choices: ['but', 'or', 'and then', 'so that'], answer: 2, explain: 'Trình tự: bắt đầu với truyện ngắn rồi chuyển sang sách dài.' },
            { id: 'a1-40', type: 'doc', stem: 'Chỗ trống (40)', choices: ['hate', 'enjoy', 'avoid', 'forget'], answer: 1, explain: 'Chọn sách mình thật sự thích đọc: enjoy.' },
          ],
        },
      ],
    },
    {
      id: 'anh-2', title: 'Tiếng Anh · Đề số 2', minutes: 60,
      sections: [
        {
          title: 'Phát âm và trọng âm',
          items: [
            { id: 'a2-01', type: 'phat-am', stem: 'Chọn từ có phần đuôi "-ed" phát âm khác các từ còn lại.', choices: ['played', 'stopped', 'cleaned', 'opened'], answer: 1, explain: '"stopped" đọc /t/ vì tận cùng là âm vô thanh /p/; các từ còn lại đọc /d/.' },
            { id: 'a2-02', type: 'phat-am', stem: 'Chọn từ có phần "ea" phát âm khác các từ còn lại.', choices: ['head', 'bread', 'meat', 'weather'], answer: 2, explain: '"meat" đọc /iː/; "head", "bread", "weather" đọc /e/.' },
            { id: 'a2-03', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['protect', 'visit', 'answer', 'village'], answer: 0, explain: '"protect" nhấn âm 2; các từ còn lại nhấn âm 1.' },
            { id: 'a2-04', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['education', 'population', 'information', 'community'], answer: 3, explain: '"community" nhấn âm 2; các từ đuôi -tion nhấn âm ngay trước -tion (âm 3).' },
          ],
        },
        {
          title: 'Từ vựng và ngữ pháp',
          items: [
            { id: 'a2-05', type: 'ngu-phap', stem: 'When I arrived, my parents ___ dinner.', choices: ['have', 'were having', 'are having', 'has had'], answer: 1, explain: 'Hành động đang diễn ra trong quá khứ thì có hành động khác xen vào: quá khứ tiếp diễn.' },
            { id: 'a2-06', type: 'ngu-phap', stem: 'If I ___ you, I would take the bus to avoid traffic jams.', choices: ['am', 'were', 'will be', 'be'], answer: 1, explain: 'Câu điều kiện loại 2 dùng "were" cho mọi ngôi.' },
            { id: 'a2-07', type: 'ngu-phap', stem: 'This bridge ___ in 2020.', choices: ['built', 'was built', 'is built', 'has built'], answer: 1, explain: 'Bị động quá khứ đơn vì có mốc 2020.' },
            { id: 'a2-08', type: 'ngu-phap', stem: 'She asked me where I ___.', choices: ['live', 'lived', 'am living', 'will live'], answer: 1, explain: 'Câu hỏi tường thuật lùi thì: live → lived.' },
            { id: 'a2-09', type: 'ngu-phap', stem: 'He is the ___ student in my class.', choices: ['tall', 'taller', 'tallest', 'more tall'], answer: 2, explain: 'So sánh nhất với tính từ ngắn: the + adj-est.' },
            { id: 'a2-10', type: 'ngu-phap', stem: 'Do you mind ___ the window? It\'s cold.', choices: ['close', 'to close', 'closing', 'closed'], answer: 2, explain: 'mind + V-ing.' },
            { id: 'a2-11', type: 'ngu-phap', stem: 'We have lived here ___ 2015.', choices: ['for', 'since', 'in', 'at'], answer: 1, explain: '"since" + mốc thời gian.' },
            { id: 'a2-12', type: 'ngu-phap', stem: 'The film was so ___ that I fell asleep.', choices: ['bored', 'boring', 'bore', 'boredom'], answer: 1, explain: 'Tính từ -ing mô tả bản chất của sự vật gây ra cảm giác: boring.' },
            { id: 'a2-13', type: 'ngu-phap', stem: 'Chọn cụm từ gần nghĩa nhất với "turn off": Please turn off the lights when you leave the room.', choices: ['switch off', 'turn on', 'look for', 'take off'], answer: 0, explain: '"turn off" = "switch off" = tắt.' },
            { id: 'a2-14', type: 'ngu-phap', stem: 'Chọn từ trái nghĩa với từ "generous": My grandmother is always generous with her neighbours.', choices: ['kind', 'friendly', 'mean', 'helpful'], answer: 2, explain: '"generous" = hào phóng, trái nghĩa với "mean" = keo kiệt.' },
          ],
        },
        {
          title: 'Sắp xếp câu',
          note: ARR_NOTE,
          items: [
            { id: 'a2-15', type: 'sap-xep', stem: 'a. "Nam and Hoa. Can you bring some snacks?"\nb. "Let\'s have a picnic in the park on Sunday."\nc. "Good idea! Who else is coming?"\nd. "Sure, no problem."', choices: ['b – a – c – d', 'b – c – a – d', 'c – b – a – d', 'b – c – d – a'], answer: 1, explain: 'Rủ đi (b), hỏi ai đi cùng (c), trả lời và nhờ (a), nhận lời (d).' },
            { id: 'a2-16', type: 'sap-xep', stem: 'a. "It\'s on Trần Phú Street, next to the post office."\nb. "Excuse me, where is the nearest bookshop?"\nc. "Thank you very much."\nd. "You\'re welcome."', choices: ['b – a – c – d', 'a – b – c – d', 'b – c – a – d', 'b – a – d – c'], answer: 0, explain: 'Hỏi đường (b), chỉ đường (a), cảm ơn (c), đáp lời cảm ơn (d).' },
            { id: 'a2-17', type: 'sap-xep', stem: 'a. In addition, it makes you feel happier.\nb. Doing exercise every day has many benefits.\nc. For example, it helps you keep fit and sleep better.\nd. So, try to spend at least 30 minutes on exercise every day.', choices: ['b – a – c – d', 'c – b – a – d', 'b – c – a – d', 'b – c – d – a'], answer: 2, explain: 'Câu chủ đề (b), ví dụ (c), ý bổ sung In addition (a), kết luận So (d).' },
            { id: 'a2-18', type: 'sap-xep', stem: 'a. Then add some salt and fish sauce.\nb. First, wash the vegetables carefully.\nc. Finally, serve the soup hot.\nd. Next, boil the water and put the vegetables in.', choices: ['b – a – d – c', 'b – d – a – c', 'd – b – a – c', 'b – d – c – a'], answer: 1, explain: 'First, Next, Then, Finally.' },
          ],
        },
        {
          title: 'Viết câu',
          items: [
            { id: 'a2-19', type: 'viet-cau', stem: 'Chọn câu nối đúng: He studied very hard. He passed the exam easily.', choices: ['Because he studied very hard, he passed the exam easily.', 'Although he studied very hard, he passed the exam easily.', 'Unless he studied very hard, he passed the exam easily.', 'He studied very hard, but he passed the exam easily.'], answer: 0, explain: 'Quan hệ nguyên nhân – kết quả: Because.' },
            { id: 'a2-20', type: 'viet-cau', stem: 'Chọn câu nối đúng: This is the house. My grandfather was born in it.', choices: ['This is the house where my grandfather was born.', 'This is the house which my grandfather was born.', 'This is the house who my grandfather was born in.', 'This is the house where my grandfather was born in it.'], answer: 0, explain: '"where" thay cho "in it" chỉ nơi chốn.' },
            { id: 'a2-21', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: The coffee is too hot for me to drink.', choices: ['The coffee is so hot that I can\'t drink it.', 'The coffee is hot enough for me to drink.', 'The coffee is not hot, so I can drink it.', 'The coffee is so hot that I can drink it.'], answer: 0, explain: 'too … to = so … that … can\'t.' },
            { id: 'a2-22', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: If you don\'t hurry, you will miss the bus.', choices: ['Unless you hurry, you will miss the bus.', 'Unless you don\'t hurry, you will miss the bus.', 'If you hurry, you will miss the bus.', 'Unless you hurry, you won\'t miss the bus.'], answer: 0, explain: '"Unless" = "If … not", không dùng thêm "not" sau unless.' },
            { id: 'a2-23', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: I started learning English five years ago.', choices: ['I have learned English for five years.', 'I learned English for five years.', 'I have learned English since five years.', 'I am learning English five years ago.'], answer: 0, explain: 'Bắt đầu trong quá khứ, còn tiếp tục: hiện tại hoàn thành + for.' },
            { id: 'a2-24', type: 'viet-cau', stem: 'Tìm lỗi sai: She [A] has lived in Đà Nẵng [B] since [C] five years, and she [D] loves it.', choices: ['A. has lived', 'B. since', 'C. five years', 'D. loves'], answer: 1, explain: 'Khoảng thời gian dùng "for": for five years.' },
            { id: 'a2-25', type: 'viet-cau', stem: 'Tìm lỗi sai: The children [A] was playing [B] happily in the yard [C] when it started [D] to rain.', choices: ['A. was', 'B. happily', 'C. when', 'D. to rain'], answer: 0, explain: '"The children" số nhiều nên phải là "were".' },
            { id: 'a2-26', type: 'viet-cau', stem: 'Tìm lỗi sai: This is the [A] most [B] interesting book [C] that I have [D] never read.', choices: ['A. most', 'B. interesting', 'C. that', 'D. never'], answer: 3, explain: 'Sau so sánh nhất dùng "ever": the most interesting book I have ever read.' },
          ],
        },
        {
          title: 'Đọc thông báo',
          passage: 'SWIMMING CLASS FOR CHILDREN\nFor children aged 8 (27) ___ 12\nEvery Tuesday and Thursday, 5–6 p.m.\nFee: 300,000 VND per month\nPlease (28) ___ before 20th May at the reception desk.\nChildren must (29) ___ a swimming cap.',
          items: [
            { id: 'a2-27', type: 'doc', stem: 'Chỗ trống (27)', choices: ['from', 'to', 'at', 'on'], answer: 1, explain: 'Độ tuổi từ 8 đến 12: aged 8 to 12.' },
            { id: 'a2-28', type: 'doc', stem: 'Chỗ trống (28)', choices: ['register', 'registration', 'registered', 'registering'], answer: 0, explain: 'Sau "Please" dùng động từ nguyên mẫu.' },
            { id: 'a2-29', type: 'doc', stem: 'Chỗ trống (29)', choices: ['wear', 'wears', 'wearing', 'to wear'], answer: 0, explain: 'must + động từ nguyên mẫu.' },
          ],
        },
        {
          title: 'Đọc hiểu',
          passage: 'Minh is a Grade 9 student in a small town. Like many teenagers, he uses the Internet every day. At first, he used it mostly for games and videos, and his grades began to fall. His parents were worried, but instead of taking his phone away, they made a plan with him.\n\nTogether, they agreed on some simple rules. Minh could use his phone for one hour of entertainment after finishing his homework. When he studied, he had to put the phone in another room. He also started using online dictionaries and learning apps to practise English.\n\nAfter three months, Minh\'s English marks improved, and he had more time for football with his friends. "The Internet is not good or bad," Minh says. "It depends on how we use it." Now he helps his younger cousin make a similar plan.',
          items: [
            { id: 'a2-30', type: 'doc', stem: 'Why did Minh\'s grades fall at first?', choices: ['He was ill.', 'He spent too much time on games and videos.', 'He did not have a phone.', 'He played too much football.'], answer: 1, explain: '"he used it mostly for games and videos, and his grades began to fall".' },
            { id: 'a2-31', type: 'doc', stem: 'What did Minh\'s parents do?', choices: ['They took his phone away.', 'They made a plan with him.', 'They bought him a new phone.', 'They sent him to another school.'], answer: 1, explain: '"instead of taking his phone away, they made a plan with him".' },
            { id: 'a2-32', type: 'doc', stem: 'When could Minh use his phone for entertainment?', choices: ['before doing his homework', 'after finishing his homework', 'during class', 'at midnight'], answer: 1, explain: '"one hour of entertainment after finishing his homework".' },
            { id: 'a2-33', type: 'doc', stem: 'Where did Minh put his phone when he studied?', choices: ['on his desk', 'in another room', 'in his school bag', 'under his pillow'], answer: 1, explain: '"he had to put the phone in another room".' },
            { id: 'a2-34', type: 'doc', stem: 'The word "improved" in paragraph 3 is closest in meaning to ___.', choices: ['got better', 'got worse', 'stayed the same', 'disappeared'], answer: 0, explain: '"improve" = cải thiện, tốt lên.' },
            { id: 'a2-35', type: 'doc', stem: 'What does Minh mean when he says "The Internet is not good or bad"?', choices: ['The Internet is always dangerous.', 'Whether the Internet helps us depends on how we use it.', 'Teenagers should not use the Internet.', 'The Internet is only useful for games.'], answer: 1, explain: 'Câu tiếp theo: "It depends on how we use it."' },
          ],
        },
        {
          title: 'Đọc điền từ',
          passage: 'Water is very important for our lives, (36) ___ many people still waste it every day. There are many simple ways to save water at home. For example, you should turn off the tap (37) ___ you brush your teeth. You can also (38) ___ the water from washing vegetables to water the plants. If every family saves a little water each day, we will save a (39) ___ amount of water every year. Let\'s start (40) ___ water today!',
          items: [
            { id: 'a2-36', type: 'doc', stem: 'Chỗ trống (36)', choices: ['and', 'but', 'so', 'because'], answer: 1, explain: 'Hai ý trái ngược: nước quan trọng nhưng vẫn bị lãng phí.' },
            { id: 'a2-37', type: 'doc', stem: 'Chỗ trống (37)', choices: ['while', 'during', 'for', 'since'], answer: 0, explain: '"while" + mệnh đề: trong khi đánh răng.' },
            { id: 'a2-38', type: 'doc', stem: 'Chỗ trống (38)', choices: ['reuse', 'waste', 'throw', 'spill'], answer: 0, explain: 'Dùng lại nước rửa rau để tưới cây: reuse.' },
            { id: 'a2-39', type: 'doc', stem: 'Chỗ trống (39)', choices: ['large', 'largely', 'largeness', 'enlarge'], answer: 0, explain: 'Trước danh từ "amount" cần tính từ: large.' },
            { id: 'a2-40', type: 'doc', stem: 'Chỗ trống (40)', choices: ['save', 'saving', 'saved', 'to saving'], answer: 1, explain: 'start + V-ing: start saving.' },
          ],
        },
      ],
    },
  ];

  // ---- Đề số 3 (bổ sung 30/12/2026), cùng cấu trúc đề số 1, 2 để trộn đề giữ đúng ma trận ----
  TOAN.push({
    id: 'toan-3', title: 'Toán · Đề số 3', minutes: 120,
    questions: [
      {
        label: 'Bài 1 (1,5 điểm)',
        parts: [
          {
            id: 't3-1a', topic: 'tk-xs', points: 0.5,
            text: 'Điểm thi thử môn Toán của 40 học sinh lớp 9C được ghép nhóm: [4; 6): 5 bạn; [6; 8): 20 bạn; [8; 10]: 15 bạn. Tính tần số tương đối của nhóm [8; 10].',
            answer: '37,5%',
            steps: ['Tần số của nhóm [8; 10] là 15, tổng số học sinh là 40.', 'Tần số tương đối = 15 : 40 = 0,375 = 37,5%.'],
            criteria: [['Lấy đúng tần số 15 và tổng 40', 0.25], ['Tính đúng 37,5%', 0.25]],
          },
          {
            id: 't3-1b', topic: 'tk-xs', points: 1,
            text: 'Một hộp có 3 viên bi đỏ và 2 viên bi xanh có cùng kích thước. Lấy ngẫu nhiên đồng thời 2 viên bi. Tính xác suất để lấy được 2 viên bi cùng màu.',
            answer: '2/5',
            steps: [
              'Gọi các bi đỏ là Đ1, Đ2, Đ3; bi xanh là X1, X2. Số cách lấy 2 viên từ 5 viên: (Đ1Đ2), (Đ1Đ3), (Đ2Đ3), (Đ1X1), (Đ1X2), (Đ2X1), (Đ2X2), (Đ3X1), (Đ3X2), (X1X2): 10 kết quả.',
              'Hai viên cùng màu: (Đ1Đ2), (Đ1Đ3), (Đ2Đ3), (X1X2): 4 kết quả.',
              'Xác suất = 4/10 = 2/5.',
            ],
            criteria: [['Liệt kê hoặc đếm đúng 10 kết quả có thể', 0.25], ['Chỉ ra đúng 4 kết quả thuận lợi', 0.5], ['Tính đúng xác suất 2/5', 0.25]],
          },
        ],
      },
      {
        label: 'Bài 2 (2,0 điểm)',
        parts: [
          {
            id: 't3-2a', topic: 'can-thuc', points: 0.5,
            text: 'Tính B = √12 + 3√3 − √27.',
            answer: 'B = 2√3',
            steps: ['√12 = 2√3; √27 = 3√3.', 'B = 2√3 + 3√3 − 3√3 = 2√3.'],
            criteria: [['Đưa đúng √12, √27 về dạng a√3', 0.25], ['Ra kết quả 2√3', 0.25]],
          },
          {
            id: 't3-2b', topic: 'can-thuc', points: 1,
            text: 'Cho C = (√x + 2)/(√x − 2) − 4√x/(x − 4) với x ≥ 0, x ≠ 4. Rút gọn C, rồi tính giá trị của C khi x = 9.',
            answer: 'C = (x + 4)/(x − 4); khi x = 9 thì C = 13/5',
            steps: [
              'Mẫu chung x − 4 = (√x − 2)(√x + 2).',
              'Tử: (√x + 2)² − 4√x = x + 4√x + 4 − 4√x = x + 4.',
              'Vậy C = (x + 4)/(x − 4).',
              'x = 9 thỏa mãn điều kiện: C = 13/5.',
            ],
            criteria: [['Quy đồng đúng với mẫu x − 4', 0.25], ['Tính đúng tử bằng x + 4', 0.25], ['Kết luận C = (x + 4)/(x − 4)', 0.25], ['Tính đúng C = 13/5 khi x = 9', 0.25]],
          },
          {
            id: 't3-2c', topic: 'parabol', points: 0.5,
            text: 'Cho parabol (P): y = −x². Điểm A(3; −9) có thuộc (P) không? Vì sao?',
            answer: 'Có, A thuộc (P)',
            steps: ['Thay x = 3 vào y = −x²: y = −9.', 'Tung độ bằng tung độ của A nên A thuộc (P).'],
            criteria: [['Thay x = 3 tính được y = −9', 0.25], ['Kết luận đúng A thuộc (P)', 0.25]],
          },
        ],
      },
      {
        label: 'Bài 3 (2,5 điểm)',
        parts: [
          {
            id: 't3-3a', topic: 'lap-he', points: 1,
            text: 'Một người đi xe đạp từ A đến B dài 36 km. Lúc về, người đó tăng vận tốc thêm 3 km/h nên thời gian về ít hơn thời gian đi 36 phút. Tính vận tốc lúc đi.',
            answer: '12 km/h',
            steps: [
              'Gọi vận tốc lúc đi là x (km/h, x > 0). Lúc về là x + 3. Đổi 36 phút = 0,6 giờ.',
              'Lập phương trình: 36/x − 36/(x + 3) = 0,6.',
              'Biến đổi: 108 = 0,6x(x + 3) ⇔ x² + 3x − 180 = 0 ⇔ x = 12 hoặc x = −15.',
              'Đối chiếu điều kiện, vận tốc lúc đi là 12 km/h.',
            ],
            criteria: [['Đặt ẩn, điều kiện, đổi đơn vị', 0.25], ['Lập đúng phương trình', 0.25], ['Giải đúng phương trình', 0.25], ['Đối chiếu điều kiện và kết luận', 0.25]],
          },
          {
            id: 't3-3b', topic: 'lap-he', points: 0.75,
            text: 'Một tấm bìa hình chữ nhật có chu vi 34 cm và đường chéo dài 13 cm. Tính diện tích tấm bìa.',
            answer: '60 cm²',
            steps: [
              'Gọi hai cạnh là a, b (cm). Ta có a + b = 17 và a² + b² = 13² = 169.',
              '2ab = (a + b)² − (a² + b²) = 289 − 169 = 120, nên ab = 60.',
              'Diện tích tấm bìa là 60 cm² (hai cạnh 5 cm và 12 cm).',
            ],
            criteria: [['Lập đúng a + b = 17 và a² + b² = 169', 0.25], ['Tính đúng ab = 60', 0.25], ['Kết luận diện tích có đơn vị', 0.25]],
          },
          {
            id: 't3-3c', topic: 'vi-et', points: 0.75,
            text: 'Cho phương trình x² − 4x + m − 1 = 0 (m là tham số). Tìm m để phương trình có hai nghiệm x₁, x₂ thỏa mãn x₁² + x₂² = 10.',
            answer: 'm = 4',
            steps: [
              'Phương trình có nghiệm khi Δ′ = 4 − (m − 1) = 5 − m ≥ 0 ⇔ m ≤ 5.',
              'Theo Vi-ét: x₁ + x₂ = 4, x₁x₂ = m − 1.',
              'x₁² + x₂² = 16 − 2(m − 1) = 18 − 2m = 10 ⇔ m = 4 (thỏa mãn m ≤ 5).',
            ],
            criteria: [['Tìm đúng điều kiện m ≤ 5', 0.25], ['Áp dụng Vi-ét, biến đổi đúng', 0.25], ['Tìm m = 4 và đối chiếu điều kiện', 0.25]],
          },
        ],
      },
      {
        label: 'Bài 4 (3,0 điểm)', intro: 'Cho đường tròn (O) và điểm A nằm ngoài đường tròn. Kẻ hai tiếp tuyến AB, AC với (O) (B, C là các tiếp điểm). Gọi H là giao điểm của OA và BC.',
        parts: [
          {
            id: 't3-4a', topic: 'hinh-phang', points: 1,
            text: 'Chứng minh tứ giác ABOC nội tiếp.',
            answer: 'Góc ABO = góc ACO = 90° nên B, C thuộc đường tròn đường kính AO.',
            steps: ['AB, AC là tiếp tuyến nên AB ⊥ OB, AC ⊥ OC.', 'Hai góc ABO, ACO cùng bằng 90°, cùng nhìn AO, nên A, B, O, C thuộc đường tròn đường kính AO.'],
            criteria: [['Nêu được AB ⊥ OB, AC ⊥ OC', 0.5], ['Kết luận tứ giác nội tiếp có lí do', 0.5]],
          },
          {
            id: 't3-4b', topic: 'hinh-phang', points: 1,
            text: 'Chứng minh OA vuông góc với BC tại H và OH · OA = OB².',
            answer: 'OA là đường trung trực của BC; hệ thức lượng trong tam giác OBA vuông tại B.',
            steps: [
              'AB = AC (tính chất hai tiếp tuyến cắt nhau), OB = OC (bán kính), nên OA là đường trung trực của BC: OA ⊥ BC tại H.',
              'Tam giác OBA vuông tại B có đường cao BH, nên OB² = OH · OA.',
            ],
            criteria: [['Chỉ ra AB = AC, OB = OC', 0.25], ['Kết luận OA ⊥ BC tại H', 0.25], ['Áp dụng hệ thức lượng trong tam giác vuông OBA', 0.5]],
          },
          {
            id: 't3-4c', topic: 'hinh-phang', points: 1,
            text: 'Kẻ đường kính BD của (O). Chứng minh CD song song với OA.',
            answer: 'Góc BCD = 90° nên CD ⊥ BC; mà OA ⊥ BC nên CD ∥ OA.',
            steps: ['Góc BCD là góc nội tiếp chắn nửa đường tròn nên bằng 90°, tức CD ⊥ BC.', 'Theo câu b, OA ⊥ BC.', 'Hai đường thẳng cùng vuông góc với BC nên CD ∥ OA.'],
            criteria: [['Chỉ ra góc BCD = 90°', 0.5], ['Dùng OA ⊥ BC để kết luận CD ∥ OA', 0.5]],
          },
        ],
      },
      {
        label: 'Bài 5 (1,0 điểm)',
        parts: [
          {
            id: 't3-5a', topic: 'hinh-khoi', points: 0.5,
            text: 'Một quả bóng hình cầu có bán kính 10 cm. Tính diện tích mặt quả bóng (lấy π ≈ 3,14).',
            answer: '1256 cm²',
            steps: ['S = 4πR² = 4 · 3,14 · 10² = 1256 (cm²).'],
            criteria: [['Viết đúng công thức S = 4πR²', 0.25], ['Tính đúng 1256 cm²', 0.25]],
          },
          {
            id: 't3-5b', topic: 'hinh-khoi', points: 0.5,
            text: 'Một chiếc phễu hình nón có bán kính đáy 3 cm, chiều cao 4 cm. Tính thể tích của phễu (lấy π ≈ 3,14).',
            answer: '37,68 cm³',
            steps: ['V = (1/3)πr²h = (1/3) · 3,14 · 9 · 4 = 37,68 (cm³).'],
            criteria: [['Viết đúng công thức V = (1/3)πr²h', 0.25], ['Tính đúng 37,68 cm³', 0.25]],
          },
        ],
      },
    ],
  });

  VAN.push({
    id: 'van-3', title: 'Ngữ văn · Đề số 3', minutes: 120,
    questions: [
      {
        label: 'Phần I. Đọc hiểu (4,0 điểm)', intro: 'Đọc đoạn trích sau và trả lời các câu hỏi:',
        passage: 'Sáng nào Hạ cũng dậy từ lúc trời còn tối. Em giúp mẹ xếp những ổ bánh mì vào chiếc thúng tre, phủ tấm khăn trắng lên cho bánh giữ ấm. Trên đường tới trường, em ghé đầu chợ, đặt thúng bánh ở sạp của bà Tư rồi mới chạy vội vào lớp.\n\nCó hôm trời mưa, bánh ế. Hạ ôm thúng bánh đứng nép dưới mái hiên, nhìn những giọt mưa rơi lộp độp như ai đang gõ nhịp chờ đợi. Một bác xe ôm dừng lại mua hai ổ, đưa tiền rồi bảo: "Cháu giữ lấy tiền thừa." Hạ lắc đầu, lục túi trả lại từng đồng: "Mẹ cháu dặn, bán đúng giá thì khách mới quay lại bác ạ."\n\nChiều về, mẹ đếm tiền, thấy thiếu tiền một ổ bánh. Hạ kể em đã cho một bạn nhỏ đứng co ro vì đói dưới mưa, rồi xin mẹ trừ vào tiền quà sáng của mình. Mẹ không nói gì, chỉ xoa đầu em, đôi mắt ánh lên như ngọn đèn nhỏ trong căn bếp tối.\n\n(Thúng bánh mì, Nam Linh Educenter biên soạn)',
        parts: [
          { id: 'v3-1', topic: 'doc-hieu', points: 0.5, text: 'Câu 1. Xác định ngôi kể của đoạn trích.', answer: 'Ngôi thứ ba.', criteria: [['Trả lời đúng ngôi thứ ba', 0.5]] },
          { id: 'v3-2', topic: 'doc-hieu', points: 0.5, text: 'Câu 2. Tìm hai chi tiết cho thấy Hạ chăm chỉ giúp đỡ mẹ.', answer: 'Hai trong các chi tiết: dậy từ lúc trời còn tối; xếp bánh vào thúng, phủ khăn giữ ấm; ghé đầu chợ đặt thúng bánh rồi mới vào lớp.', criteria: [['Nêu đúng 1 chi tiết', 0.25], ['Nêu đúng chi tiết thứ hai', 0.25]] },
          { id: 'v3-3', topic: 'doc-hieu', points: 1, text: 'Câu 3. Chỉ ra và nêu tác dụng của biện pháp so sánh trong câu: "nhìn những giọt mưa rơi lộp độp như ai đang gõ nhịp chờ đợi".', answer: 'So sánh tiếng mưa rơi với tiếng ai gõ nhịp chờ đợi. Tác dụng: câu văn giàu hình ảnh, âm thanh; gợi tâm trạng chờ đợi, sốt ruột của Hạ khi bánh ế; làm lời kể sinh động.', criteria: [['Chỉ ra đúng hai vế so sánh', 0.25], ['Nêu tác dụng gợi hình, gợi âm thanh', 0.25], ['Nêu được tâm trạng chờ đợi của Hạ', 0.25], ['Nêu tác dụng làm lời kể sinh động', 0.25]] },
          { id: 'v3-4', topic: 'doc-hieu', points: 1, text: 'Câu 4. Câu nói "Mẹ cháu dặn, bán đúng giá thì khách mới quay lại bác ạ" cho thấy điều gì ở nhân vật Hạ?', answer: 'Hạ trung thực, không nhận tiền thừa; biết giữ chữ tín trong buôn bán; ngoan, nghe lời mẹ dạy.', criteria: [['Nêu được đức tính trung thực, giữ chữ tín', 0.5], ['Nêu được sự ngoan ngoãn, nghe lời mẹ', 0.5]] },
          { id: 'v3-5', topic: 'doc-hieu', points: 1, text: 'Câu 5. Việc Hạ cho bạn nhỏ ổ bánh rồi xin mẹ trừ vào tiền quà sáng của mình nói lên điều gì? Em rút ra bài học gì cho bản thân? (Trả lời trong 3–5 câu.)', answer: 'Hạ nhân hậu, biết chia sẻ với người khó khăn và có trách nhiệm với việc mình làm. Bài học: biết yêu thương, giúp đỡ người khác bằng chính phần của mình; dám nhận trách nhiệm.', criteria: [['Nêu được phẩm chất nhân hậu, có trách nhiệm', 0.5], ['Rút ra bài học phù hợp, đúng độ dài', 0.5]] },
        ],
      },
      {
        label: 'Phần II. Viết (6,0 điểm)',
        parts: [
          { id: 'v3-6', topic: 'doan-200', points: 2, write: true, words: 200, text: 'Câu 1. Viết đoạn văn (khoảng 200 chữ) phân tích nhân vật Hạ trong đoạn trích.', answer: 'Gợi ý: Hạ chăm chỉ, đảm đang giúp mẹ; trung thực, giữ chữ tín; nhân hậu, biết chia sẻ và nhận trách nhiệm. Nghệ thuật: chi tiết đời thường, lời nói giản dị, so sánh gợi cảm.', criteria: [['Đúng hình thức đoạn văn, khoảng 200 chữ', 0.25], ['Phân tích được sự chăm chỉ của Hạ', 0.5], ['Phân tích được sự trung thực, giữ chữ tín', 0.5], ['Phân tích được lòng nhân hậu, trách nhiệm', 0.5], ['Nhận xét nghệ thuật, diễn đạt mạch lạc', 0.25]] },
          { id: 'v3-7', topic: 'nlxh', points: 4, write: true, text: 'Câu 2. Viết bài văn nghị luận trình bày suy nghĩ của em về đức tính trung thực của học sinh trong học tập và cuộc sống.', answer: 'Gợi ý: giải thích trung thực; biểu hiện (không quay cóp, nhận lỗi, nói đúng sự thật); ý nghĩa (được tin yêu, tự tin, xã hội lành mạnh); phê phán gian dối, chạy theo điểm số; bài học hành động.', criteria: [['Đủ bố cục mở bài, thân bài, kết bài', 0.25], ['Xác định đúng vấn đề nghị luận', 0.25], ['Giải thích rõ trung thực là gì', 0.5], ['Nêu được biểu hiện trong học tập và cuộc sống', 0.75], ['Bàn luận ý nghĩa, có dẫn chứng thuyết phục', 0.75], ['Phê phán biểu hiện gian dối', 0.5], ['Rút ra bài học cho bản thân', 0.5], ['Diễn đạt mạch lạc, đúng chính tả, có sáng tạo', 0.5]] },
        ],
      },
    ],
  });

  ANH.push({
    id: 'anh-3', title: 'Tiếng Anh · Đề số 3', minutes: 60,
    sections: [
      {
        title: 'Phát âm và trọng âm',
        items: [
          { id: 'a3-01', type: 'phat-am', stem: 'Chọn từ có phần đuôi "-ed" phát âm khác các từ còn lại.', choices: ['played', 'stopped', 'watched', 'washed'], answer: 0, explain: '"played" đọc /d/; "stopped", "watched", "washed" đọc /t/.' },
          { id: 'a3-02', type: 'phat-am', stem: 'Chọn từ có phần đuôi "-es" phát âm khác các từ còn lại.', choices: ['goes', 'watches', 'boxes', 'buses'], answer: 0, explain: '"goes" đọc /z/; "watches", "boxes", "buses" đọc /ɪz/.' },
          { id: 'a3-03', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['village', 'hotel', 'garden', 'farmer'], answer: 1, explain: '"hotel" nhấn âm 2; các từ còn lại nhấn âm 1.' },
          { id: 'a3-04', type: 'phat-am', stem: 'Chọn từ có trọng âm khác các từ còn lại.', choices: ['protect', 'collect', 'visit', 'reduce'], answer: 2, explain: '"visit" nhấn âm 1; "protect", "collect", "reduce" nhấn âm 2.' },
        ],
      },
      {
        title: 'Từ vựng và ngữ pháp',
        items: [
          { id: 'a3-05', type: 'ngu-phap', stem: 'If you ___ harder, you will pass the exam.', choices: ['study', 'studied', 'will study', 'studying'], answer: 0, explain: 'Câu điều kiện loại 1: If + hiện tại đơn, will + V.' },
          { id: 'a3-06', type: 'ngu-phap', stem: 'We ___ in this town since 2015.', choices: ['live', 'lived', 'have lived', 'are living'], answer: 2, explain: '"since 2015": hiện tại hoàn thành.' },
          { id: 'a3-07', type: 'ngu-phap', stem: 'English ___ in many countries around the world.', choices: ['speaks', 'is spoken', 'spoke', 'is speaking'], answer: 1, explain: 'Tiếng Anh được nói: bị động thì hiện tại đơn.' },
          { id: 'a3-08', type: 'ngu-phap', stem: 'I wish my house ___ closer to the school.', choices: ['is', 'will be', 'were', 'has been'], answer: 2, explain: 'Câu ước ở hiện tại: wish + quá khứ (were).' },
          { id: 'a3-09', type: 'ngu-phap', stem: 'This is the bike ___ my father gave me on my birthday.', choices: ['who', 'which', 'whose', 'whom'], answer: 1, explain: '"which" thay cho vật.' },
          { id: 'a3-10', type: 'ngu-phap', stem: 'My little brother is afraid ___ the dark.', choices: ['of', 'with', 'on', 'about'], answer: 0, explain: 'be afraid of.' },
          { id: 'a3-11', type: 'ngu-phap', stem: 'She enjoys ___ traditional music in her free time.', choices: ['to listen', 'listen', 'listening to', 'listened'], answer: 2, explain: 'enjoy + V-ing; listen to.' },
          { id: 'a3-12', type: 'ngu-phap', stem: 'Hà Nội is ___ than Huế in winter.', choices: ['cold', 'colder', 'coldest', 'more cold'], answer: 1, explain: 'So sánh hơn của tính từ ngắn: colder.' },
          { id: 'a3-13', type: 'ngu-phap', stem: 'Chọn từ gần nghĩa nhất với từ "huge": They live in a huge house near the river.', choices: ['tiny', 'very big', 'old', 'cheap'], answer: 1, explain: '"huge" = rất to.' },
          { id: 'a3-14', type: 'ngu-phap', stem: 'Chọn từ trái nghĩa với từ "noisy": The street outside my house is very noisy.', choices: ['loud', 'busy', 'quiet', 'crowded'], answer: 2, explain: '"noisy" (ồn ào) trái nghĩa với "quiet" (yên tĩnh).' },
        ],
      },
      {
        title: 'Sắp xếp câu', note: ARR_NOTE,
        items: [
          { id: 'a3-15', type: 'sap-xep', stem: 'a. "Yes, I\'d love to. What time does it start?"\nb. "Would you like to see a film with me tonight?"\nc. "At 7:30. I\'ll pick you up at 7."', choices: ['a – b – c', 'b – a – c', 'c – b – a', 'b – c – a'], answer: 1, explain: 'Lời mời (b), nhận lời và hỏi giờ (a), trả lời (c).' },
          { id: 'a3-16', type: 'sap-xep', stem: 'a. "Sorry, I\'m late. The bus broke down."\nb. "That\'s OK. Come in and sit down."\nc. "Good morning, teacher. May I come in?"', choices: ['c – a – b', 'a – c – b', 'b – c – a', 'c – b – a'], answer: 0, explain: 'Xin vào lớp (c), xin lỗi, giải thích (a), cô cho vào (b).' },
          { id: 'a3-17', type: 'sap-xep', stem: 'a. Next, we put up our tents near the lake.\nb. Last weekend, my class went camping in the mountains.\nc. In the evening, we sang songs around the campfire.\nd. When we arrived, we first had a short rest.', choices: ['b – a – d – c', 'b – d – a – c', 'd – b – a – c', 'b – c – d – a'], answer: 1, explain: 'Giới thiệu (b), khi đến nơi (d), tiếp theo (a), buổi tối (c).' },
          { id: 'a3-18', type: 'sap-xep', stem: 'a. Therefore, we should turn off lights when we leave a room.\nb. Saving electricity is important for our planet.\nc. Most electricity is made by burning coal, which pollutes the air.\nd. Using less electricity means less pollution.', choices: ['b – a – c – d', 'c – b – d – a', 'b – c – d – a', 'b – d – a – c'], answer: 2, explain: 'Câu chủ đề (b), lí do (c), hệ quả (d), lời khuyên Therefore (a).' },
        ],
      },
      {
        title: 'Viết câu',
        items: [
          { id: 'a3-19', type: 'viet-cau', stem: 'Chọn câu nối đúng: He was tired. He finished his homework.', choices: ['Because he was tired, he finished his homework.', 'Although he was tired, he finished his homework.', 'He was so tired that he finished his homework.', 'If he was tired, he would finish his homework.'], answer: 1, explain: 'Hai ý trái ngược: Although.' },
          { id: 'a3-20', type: 'viet-cau', stem: 'Chọn câu nối đúng: This is the teacher. She taught me English last year.', choices: ['This is the teacher who taught me English last year.', 'This is the teacher which taught me English last year.', 'This is the teacher whose taught me English last year.', 'This is the teacher where taught me English last year.'], answer: 0, explain: '"who" thay cho người, làm chủ ngữ.' },
          { id: 'a3-21', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: I don\'t have a bike.', choices: ['I wish I have a bike.', 'I wish I had a bike.', 'I wish I didn\'t have a bike.', 'I wish I will have a bike.'], answer: 1, explain: 'Ước điều trái với hiện tại: wish + quá khứ đơn.' },
          { id: 'a3-22', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: "I am going to the library," said Nam.', choices: ['Nam said that he is going to the library.', 'Nam said that I was going to the library.', 'Nam said that he was going to the library.', 'Nam said that he goes to the library.'], answer: 2, explain: 'Câu tường thuật: lùi thì, đổi ngôi "I" → "he".' },
          { id: 'a3-23', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: People grow rice in the Mekong Delta.', choices: ['Rice grows people in the Mekong Delta.', 'Rice is grown in the Mekong Delta.', 'Rice was grown by the Mekong Delta.', 'Rice is growing in the Mekong Delta by people.'], answer: 1, explain: 'Bị động hiện tại đơn: is grown.' },
          { id: 'a3-24', type: 'viet-cau', stem: 'Chọn câu gần nghĩa nhất: It took me two hours to finish the project.', choices: ['I spent two hours finishing the project.', 'I spent two hours to finish the project.', 'I finished the project two hours ago.', 'The project finished me in two hours.'], answer: 0, explain: 'It took sb + time + to V = sb spent + time + V-ing.' },
          { id: 'a3-25', type: 'viet-cau', stem: 'Tìm lỗi sai: My sister (A) has (B) lived in Đà Nẵng (C) for (D) 2020.', choices: ['A', 'B', 'C', 'D'], answer: 3, explain: 'Mốc thời gian 2020 dùng "since", không dùng "for".' },
          { id: 'a3-26', type: 'viet-cau', stem: 'Tìm lỗi sai: The film was (A) so (B) interesting (C) that we (D) watch it twice.', choices: ['A', 'B', 'C', 'D'], answer: 3, explain: 'Câu ở quá khứ: "watched", không phải "watch".' },
        ],
      },
      {
        title: 'Đọc thông báo',
        passage: 'NOTICE: SCHOOL TRIP TO HẠ LONG BAY\nDate: Sunday, 20th April\nMeeting point: school gate at 6 a.m. The bus will leave (27) ___ time, so please do not be late.\nPlease bring a hat, sun cream and (28) ___ water.\nStudents must hand in the permission form, (29) ___ by their parents, before Friday.',
        items: [
          { id: 'a3-27', type: 'doc', stem: 'Chỗ trống (27)', choices: ['in', 'at', 'on', 'by'], answer: 2, explain: '"on time" = đúng giờ.' },
          { id: 'a3-28', type: 'doc', stem: 'Chỗ trống (28)', choices: ['enough', 'a few', 'many', 'few'], answer: 0, explain: '"water" không đếm được: enough water.' },
          { id: 'a3-29', type: 'doc', stem: 'Chỗ trống (29)', choices: ['sign', 'signing', 'signed', 'to sign'], answer: 2, explain: 'Rút gọn mệnh đề quan hệ bị động: (which is) signed by their parents.' },
        ],
      },
      {
        title: 'Đọc hiểu',
        passage: 'Nam is a fourteen-year-old student from a small village in Nghệ An. Every morning, he cycles six kilometres to school along a narrow road between rice fields. Last year, Nam noticed that many children in his village could not swim, even though there was a river nearby. Every summer, people worried about accidents.\n\nNam talked to his PE teacher, who used to be a swimming coach. Together, they started free swimming lessons for village children on Sunday mornings. They used a safe, shallow part of the river and always had two adults watching. At first, only five children came. However, after parents saw how quickly their children learned, more and more families joined.\n\nNow, more than forty children can swim. The local youth union has given Nam a certificate of merit, and a nearby town plans to copy his idea. Nam says the best reward is seeing younger children play safely in the water.',
        items: [
          { id: 'a3-30', type: 'doc', stem: 'How does Nam go to school?', choices: ['by bus', 'on foot', 'by bike', 'by motorbike'], answer: 2, explain: '"he cycles six kilometres to school".' },
          { id: 'a3-31', type: 'doc', stem: 'What problem did Nam notice in his village?', choices: ['There was no school.', 'Many children could not swim.', 'The river was polluted.', 'The road was too long.'], answer: 1, explain: '"many children in his village could not swim".' },
          { id: 'a3-32', type: 'doc', stem: 'Who helped Nam start the lessons?', choices: ['his parents', 'his PE teacher', 'a doctor', 'the youth union'], answer: 1, explain: '"Nam talked to his PE teacher, who used to be a swimming coach".' },
          { id: 'a3-33', type: 'doc', stem: 'How did they keep the lessons safe?', choices: ['They swam in the sea.', 'They used a shallow part of the river and had two adults watching.', 'They only swam at night.', 'They did not go into the water.'], answer: 1, explain: '"a safe, shallow part of the river and always had two adults watching".' },
          { id: 'a3-34', type: 'doc', stem: 'The word "merit" in paragraph 3 is closest in meaning to', choices: ['praise for good work', 'a punishment', 'a swimming pool', 'a school subject'], answer: 0, explain: '"certificate of merit" = giấy khen.' },
          { id: 'a3-35', type: 'doc', stem: 'What does Nam think is the best reward?', choices: ['the certificate', 'money from the town', 'seeing younger children play safely in the water', 'becoming a swimming coach'], answer: 2, explain: 'Câu cuối bài.' },
        ],
      },
      {
        title: 'Đọc điền từ',
        passage: 'Many students feel stressed before important exams. A little stress can help you focus, (36) ___ too much stress can make you tired and forgetful. To reduce stress, you should make a study plan and follow it every day. It is also important to sleep (37) ___ at least eight hours a night. Short breaks between study sessions help your brain (38) ___ information better. Talking to your family or friends can make you feel (39) ___. Finally, remember that an exam is (40) ___ one step in your long journey of learning.',
        items: [
          { id: 'a3-36', type: 'doc', stem: 'Chỗ trống (36)', choices: ['so', 'because', 'but', 'or'], answer: 2, explain: 'Hai ý trái ngược: but.' },
          { id: 'a3-37', type: 'doc', stem: 'Chỗ trống (37)', choices: ['for', 'in', 'at', 'on'], answer: 0, explain: '"sleep for eight hours".' },
          { id: 'a3-38', type: 'doc', stem: 'Chỗ trống (38)', choices: ['remembers', 'remember', 'remembering', 'remembered'], answer: 1, explain: 'help + O + V (nguyên mẫu).' },
          { id: 'a3-39', type: 'doc', stem: 'Chỗ trống (39)', choices: ['worse', 'better', 'best', 'good'], answer: 1, explain: '"feel better" = thấy dễ chịu hơn.' },
          { id: 'a3-40', type: 'doc', stem: 'Chỗ trống (40)', choices: ['only', 'never', 'always', 'already'], answer: 0, explain: '"only one step" = chỉ là một bước.' },
        ],
      },
    ],
  });

  const EXAMS = { toan: TOAN, van: VAN, anh: ANH };

  // Mọi phần tự luận (Toán, Ngữ văn) của một đề, theo thứ tự.
  function essayParts(exam) {
    return exam.questions.flatMap((q) => q.parts);
  }
  // Mọi câu trắc nghiệm của một đề Tiếng Anh, theo thứ tự.
  function mcqItems(exam) {
    return exam.sections.flatMap((s) => s.items);
  }
  // Tổng điểm tối đa của một đề.
  function maxPoints(exam) {
    if (exam.sections) return mcqItems(exam).length * 0.25;
    return essayParts(exam).reduce((a, p) => a + p.points, 0);
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  // Chấm đề Tiếng Anh: answers { mã câu: chỉ số phương án }.
  function scoreMcq(exam, answers) {
    const items = mcqItems(exam);
    const right = items.filter((it) => answers && answers[it.id] === it.answer).length;
    return { right, total: items.length, score: r2(right * 0.25) };
  }
  // Điểm tự chấm Toán/Ngữ văn: ticks { "mã phần:chỉ số ý": true }.
  function scoreSelf(exam, ticks) {
    let s = 0;
    essayParts(exam).forEach((p) => p.criteria.forEach((c, i) => { if (ticks && ticks[`${p.id}:${i}`]) s += c[1]; }));
    return r2(s);
  }
  // Các câu luyện theo một dạng (mã dạng ở vao10-content.js) của một môn, lấy từ mọi đề.
  function practice(subjectId, topicId) {
    const list = EXAMS[subjectId] || [];
    if (subjectId === 'anh') return list.flatMap((e) => e.sections.flatMap((s) => s.items.filter((it) => it.type === topicId).map((it) => ({ item: it, section: s, exam: e }))));
    return list.flatMap((e) => e.questions.flatMap((q) => q.parts.filter((p) => p.topic === topicId).map((p) => ({ part: p, question: q, exam: e }))));
  }

  // Đề trộn: phần thứ k (Tiếng Anh) hoặc bài thứ k (Toán) lấy nguyên từ một đề cùng môn có cùng dạng (TT = ThiThu).
  // Ngữ văn không trộn vì câu viết đoạn văn bám vào văn bản ở phần Đọc hiểu.
  const MIXABLE = ['toan', 'anh'];
  function mixed(subjectId, TT, rng) {
    const list = EXAMS[subjectId] || [];
    if (!TT || !MIXABLE.includes(subjectId) || list.length < 2) return null;
    const base = list[0];
    const head = { id: `${subjectId}-tron`, title: `${base.title.split(' · ')[0]} · Đề trộn ngẫu nhiên`, minutes: base.minutes, mixed: true };
    if (subjectId === 'anh') {
      const sig = (sec) => `${sec.title}|${sec.items.map((it) => it.type).join(',')}`;
      return Object.assign(head, { sections: TT.mixBlocks(list.map((e) => e.sections), sig, rng) });
    }
    const sig = (q) => `${q.label}|${q.parts.map((p) => p.points).join(',')}`;
    return Object.assign(head, { questions: TT.mixBlocks(list.map((e) => e.questions), sig, rng) });
  }

  return { EXAMS, essayParts, mcqItems, maxPoints, scoreMcq, scoreSelf, practice, mixed, MIXABLE };
});
