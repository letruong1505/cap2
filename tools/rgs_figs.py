"""Hình minh họa SVG cho khóa "Ranh giới số" (THPT và tân sinh viên). Phong cách đồ họa thông tin, không dùng nhân vật hoạt hình.
Trả về dict F: tên hình -> <figure>. Dùng chung bởi tools/build-ranh-gioi-so.py và công cụ xuất ảnh PNG cho tài liệu."""
import sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from kynang_svg import NAVY, BLUE, GREEN, ORANGE, RED, YEL, LIGHT, MUTE, svg, t, box, arrow, phone  # noqa: E402

PURPLE, TEAL, GRAY, CORAL = '#7a5bb5', '#1f8a8a', '#9aa5b1', '#d85a30'
PALE = {BLUE: '#e8f1fb', GREEN: '#e6f4ec', ORANGE: '#fdf0e3', RED: '#fbe9e9', PURPLE: '#f0ebf8', TEAL: '#e3f3f3', YEL: '#fdf6dc', NAVY: '#e8eef5', CORAL: '#fbece6'}


def fig(s, cap):
    return f'<figure class="aiw-fig hmds-fig">{s}<figcaption>{cap}</figcaption></figure>'


def lines(x, y, arr, size=13, fill=MUTE, w=400, anchor='middle', gap=None):
    gap = gap or size + 5
    return ''.join(t(x, y + i * gap, s, size, fill, w, anchor) for i, s in enumerate(arr))


def head_box(x, y, w, h, title, color, title_size=15):
    """Hộp có dải tiêu đề màu."""
    return (box(x, y, w, h, '#fff', color, 2) + f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="12" fill="{color}"/>'
            + f'<rect x="{x}" y="{y + 24}" width="{w}" height="14" fill="{color}"/>' + t(x + w / 2, y + 25, title, title_size, '#fff', 700))


def num(cx, cy, n, color=BLUE, r=14):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}"/>' + t(cx, cy + 5, str(n), 14, '#fff', 700)


def bg(w, h, fill=LIGHT):
    return f'<rect width="{w}" height="{h}" rx="18" fill="{fill}"/>'


def vnd(x):
    return f'{round(x):,}'.replace(',', '.')


F = {}

# ---------- Mở đầu ----------
def _map4():
    cols = [(16, 'Sự thật', BLUE, ['Bài 1 · Bộ não dễ bị lừa', 'Bài 2 · Giải phẫu tin giả', 'Bài 3 · Trước khi Chia sẻ']),
            (172, 'Bản thân', GREEN, ['Bài 4 · Riêng tư', 'Bài 5 · Mối quan hệ', 'Bài 6 · Sức khỏe số']),
            (328, 'Đồng tiền', ORANGE, ['Bài 7 · Việc làm thêm', 'Bài 8 · Tài khoản', 'Bài 9 · Tín dụng', 'Bài 10 · Tiền nhanh']),
            (484, 'Lập thân', PURPLE, ['Bài 11 · AI ở trường', 'Bài 12 · Hồ sơ số', 'Tổng kết · Bản đồ'])]
    out = [bg(640, 390, '#fff'), box(16, 14, 608, 44, LIGHT, BLUE), t(320, 42, 'Bốn ranh giới bạn tự vạch khi bước ra đời', 17, NAVY, 700)]
    for x, name, col, items in cols:
        out.append(f'<line x1="{x + 70}" y1="58" x2="{x + 70}" y2="76" stroke="{MUTE}" stroke-width="2"/>')
        out.append(head_box(x, 76, 140, 296, name, col))
        for i, it in enumerate(items):
            yy = 126 + i * 60
            out.append(box(x + 9, yy, 122, 50, '#f6f8fb', '#dfe5ec', 1.5, 10))
            a, b = it.split(' · ')
            out.append(t(x + 70, yy + 20, a, 12.5, MUTE, 600) + t(x + 70, yy + 39, b, 13, NAVY, 700))
    return ''.join(out)


F['ban-do'] = fig(svg(640, 390, _map4(), 'Bản đồ 4 phần của khóa Ranh giới số'), 'Bốn phần của khóa: Sự thật → Bản thân → Đồng tiền → Lập thân')


def _age_line():
    X = lambda a: 60 + (a - 12) * 62  # noqa: E731
    out = [bg(640, 330), t(320, 36, 'Tuổi càng lớn, trách nhiệm pháp lý càng đầy đủ', 17, NAVY, 700),
           f'<line x1="{X(12)}" y1="118" x2="{X(21)}" y2="118" stroke="{MUTE}" stroke-width="3"/>',
           f'<rect x="{X(16)}" y="108" width="{X(20) - X(16)}" height="20" rx="10" fill="{ORANGE}" opacity=".85"/>',
           t((X(16) + X(20)) / 2, 98, 'Tuổi của bạn: THPT – tân sinh viên', 13.5, ORANGE, 700)]
    for a in range(12, 21):
        out.append(f'<circle cx="{X(a)}" cy="118" r="{7 if a in (14, 16, 18) else 4}" fill="{NAVY if a in (14, 16, 18) else MUTE}"/>')
        out.append(t(X(a), 150, str(a), 13, NAVY if a in (14, 16, 18) else MUTE, 700 if a in (14, 16, 18) else 400))
    cards = [(30, 14, 'Đủ 14 tuổi', ['Chịu trách nhiệm hình sự', 'về một số tội rất', 'nghiêm trọng'], BLUE),
             (230, 16, 'Đủ 16 tuổi', ['Chịu trách nhiệm hình sự', 'về mọi tội phạm', '(Bộ luật Hình sự, Điều 12)'], RED),
             (430, 18, 'Đủ 18 tuổi', ['Người thành niên: tự ký', 'hợp đồng, vay nợ và tự', 'chịu trách nhiệm dân sự'], PURPLE)]
    for x, a, title, ls, c in cards:
        out.append(f'<line x1="{X(a)}" y1="160" x2="{x + 90}" y2="186" stroke="{c}" stroke-width="2"/>')
        out.append(box(x, 186, 180, 120, '#fff', c, 2) + t(x + 90, 212, title, 15, c, 700) + lines(x + 90, 238, ls, 13, NAVY))
    return ''.join(out)


F['tuoi'] = fig(svg(640, 330, _age_line(), 'Mốc tuổi và trách nhiệm pháp lý'), 'Từ đủ 16 tuổi, mọi hành vi phạm tội đều có thể bị xử lý hình sự. Đủ 18 tuổi, bạn tự chịu trách nhiệm cho chữ ký của mình.')


# ---------- Phần 1 · Sự thật ----------
def _biases():
    out = [bg(640, 300, '#fff')]
    panels = [(16, 'Thiên kiến xác nhận', BLUE, ['Chỉ để ý điều', 'mình đã tin sẵn']),
              (224, 'Hiệu ứng đám đông', ORANGE, ['Nhiều người tin', 'thì mình tin theo']),
              (432, 'Hiệu ứng mỏ neo', PURPLE, ['Con số đầu tiên', 'kéo phán đoán đi'])]
    for x, title, c, ls in panels:
        out.append(head_box(x, 14, 192, 272, title, c))
        out.append(lines(x + 96, 244, ls, 13.5, NAVY))
    # 1: chấm tròn, kính lúp chỉ khoanh các chấm xanh
    pts = [(48, 90, 1), (84, 80, 0), (120, 96, 1), (156, 84, 0), (60, 130, 0), (96, 124, 1), (132, 138, 1), (168, 126, 0), (52, 170, 1), (90, 176, 0), (128, 168, 0), (164, 178, 1)]
    for px, py, b in pts:
        out.append(f'<circle cx="{px}" cy="{py}" r="9" fill="{BLUE if b else GRAY}"/>')
    out.append(f'<circle cx="112" cy="118" r="44" fill="none" stroke="{NAVY}" stroke-width="4"/><line x1="143" y1="150" x2="176" y2="196" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>')
    out.append(t(112, 222, 'Chỉ soi chấm xanh', 12, MUTE))
    # 2: đám đông cùng hướng
    for i, (px, py) in enumerate([(258, 96), (300, 82), (342, 96), (384, 82), (272, 150), (314, 140), (356, 150)]):
        out.append(f'<circle cx="{px}" cy="{py}" r="10" fill="{GRAY}"/><rect x="{px - 9}" y="{py + 12}" width="18" height="22" rx="6" fill="{GRAY}"/>')
    out.append(f'<circle cx="398" cy="146" r="11" fill="{ORANGE}"/><rect x="388" y="159" width="20" height="24" rx="6" fill="{ORANGE}"/>')
    out.append(arrow(250, 200, 392, 200, ORANGE))
    out.append(t(320, 222, '“Ai cũng chia sẻ, chắc là thật”', 12, MUTE))
    # 3: mỏ neo giá
    out.append(box(452, 74, 150, 50, '#fff', GRAY, 2, 10) + t(527, 106, '2.000.000đ', 18, GRAY, 700)
               + f'<line x1="466" y1="99" x2="588" y2="99" stroke="{RED}" stroke-width="3"/>')
    out.append(box(452, 140, 150, 56, PALE[GREEN], GREEN, 2.5, 10) + t(527, 176, '990.000đ', 22, GREEN, 700))
    out.append(t(528, 222, '“Rẻ quá!” – nhưng có cần không?', 12, MUTE))
    return ''.join(out)


F['thien-kien'] = fig(svg(640, 300, _biases(), 'Ba thiên kiến: xác nhận, đám đông, mỏ neo'), 'Ba “lỗi cài sẵn” của bộ não mà người làm tin giả và người bán hàng đều biết rõ')


def _fake_anatomy():
    out = [bg(640, 330)]
    # bài đăng giả ở giữa
    out.append(box(216, 30, 208, 270, '#fff', '#cfd8e3', 2))
    out.append(f'<circle cx="244" cy="58" r="14" fill="{GRAY}"/>' + t(266, 54, 'Tin Nóng 24h', 13, NAVY, 700, 'start') + t(266, 70, '5 phút · đã chỉnh sửa', 11, MUTE, 400, 'start'))
    out.append(t(320, 100, 'SỐC! KHẨN CẤP!!!', 15, RED, 700) + t(320, 120, 'Chia sẻ ngay trước khi bị xóa', 12.5, NAVY, 600))
    out.append(f'<rect x="232" y="134" width="176" height="104" rx="8" fill="#dfe7ef"/>'
               f'<path d="M244 226 L290 170 L322 204 L346 182 L396 226 Z" fill="#b8c6d6"/><circle cx="378" cy="160" r="12" fill="#f4d27a"/>')
    out.append(t(320, 262, '♥ 8.400   ↗ 12.000 chia sẻ', 12.5, MUTE) + t(320, 284, 'Không ghi nguồn', 12, RED, 600))
    calls = [(16, 34, 'Cắt ghép ngữ cảnh', ['Ảnh thật nhưng của', 'chuyện khác, năm khác'], BLUE, (232, 160)),
             (16, 180, 'Giả bằng AI', ['Ảnh, video, giọng nói', 'của người nổi tiếng'], PURPLE, (232, 220)),
             (440, 34, 'Tiêu đề kích động', ['SỐC, KHẨN, “chia sẻ', 'ngay” để bạn hết bình tĩnh'], RED, (408, 104)),
             (440, 180, 'Tài khoản ảo', ['Hàng trăm nick cùng', 'đăng cho có vẻ đông'], ORANGE, (408, 262))]
    for x, y, title, ls, c, (tx, ty) in calls:
        out.append(box(x, y, 184, 96, '#fff', c, 2) + t(x + 92, y + 28, title, 15, c, 700) + lines(x + 92, y + 54, ls, 13, NAVY))
        sx = x + 184 if x < 200 else x
        out.append(f'<line x1="{sx}" y1="{y + 48}" x2="{tx}" y2="{ty}" stroke="{c}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="{tx}" cy="{ty}" r="5" fill="{c}"/>')
    return ''.join(out)


F['giai-phau'] = fig(svg(640, 330, _fake_anatomy(), 'Bốn kỹ thuật thường gặp của một tin giả'), 'Giải phẫu một tin giả: bốn kỹ thuật thường đi cùng nhau')


def _verify5():
    steps = [('Dừng 10 giây', ['Tin làm bạn', 'giận, sợ, phấn', 'khích? Dừng lại.']),
             ('Ai đăng?', ['Trang chính thức', 'hay trang lạ', 'mới lập?']),
             ('Tìm bản gốc', ['Tìm ảnh ngược,', 'xem ngày, nơi', 'đăng đầu tiên']),
             ('Đối chiếu', ['Ít nhất 2 nguồn', 'chính thống có', 'đưa tin không?']),
             ('Quyết định', ['Rõ thì chia sẻ', 'kèm nguồn; chưa', 'rõ thì không.'])]
    out = [bg(640, 216, '#fff'), t(320, 32, 'Bảng kiểm chứng 5 bước trước khi tin hoặc chia sẻ', 16, NAVY, 700)]
    for i, (title, ls) in enumerate(steps):
        x = 18 + i * 122
        c = GREEN if i == 4 else BLUE
        out.append(box(x, 56, 112, 146, PALE[c], c, 2) + num(x + 56, 82, i + 1, c) + t(x + 56, 122, title, 14, NAVY, 700) + lines(x + 56, 150, ls, 12.5, MUTE, gap=19))
        if i < 4:
            out.append(f'<path d="M{x + 114} 142 l8 0" stroke="{MUTE}" stroke-width="2"/>')
    return ''.join(out)


F['kiem-chung'] = fig(svg(640, 216, _verify5(), 'Bảng kiểm chứng 5 bước'), 'Năm bước mất chưa đến 3 phút, nhưng chặn được phần lớn tin giả')


def _share_lights():
    cols = [(16, 'Được nói', GREEN, ['Phản biện có lý lẽ', '“Mình không đồng ý', 'vì…”', 'Góp ý với nội dung,', 'không với con người']),
            (224, 'Nên nói khác', YEL, ['Mỉa mai, cà khịa', 'Đoán mò thành', 'khẳng định', 'Chia sẻ tin chưa', 'kiểm chứng']),
            (432, 'Vi phạm', RED, ['Xúc phạm, lăng mạ', 'Bịa đặt về người khác', 'Tung ảnh, đời tư', 'người khác', 'Tin sai gây hoang mang'])]
    out = [bg(640, 320)]
    for x, title, c, ls in cols:
        out.append(box(x, 16, 192, 238, '#fff', c, 2.5) + f'<circle cx="{x + 96}" cy="52" r="20" fill="{c}"/>' + t(x + 96, 100, title, 16, NAVY if c == YEL else c, 700))
        out.append(lines(x + 96, 130, ls, 13, NAVY, gap=22))
    out.append(box(16, 266, 608, 40, '#fff', NAVY, 2) + t(320, 292, 'Người bấm Chia sẻ cũng chịu trách nhiệm, không chỉ người viết đầu tiên', 13.5, NAVY, 700))
    return ''.join(out)


F['den-chia-se'] = fig(svg(640, 320, _share_lights(), 'Ba mức xanh, vàng, đỏ của một bình luận'), 'Ranh giới giữa bày tỏ ý kiến và vi phạm pháp luật')


# ---------- Phần 2 · Bản thân ----------
def _data_map():
    out = [bg(640, 340)]
    out.append(f'<circle cx="320" cy="150" r="56" fill="{NAVY}"/>' + t(320, 146, 'Dữ liệu', 15, '#fff', 700) + t(320, 166, 'của bạn', 15, '#fff', 700))
    items = [(16, 22, 'Mạng xã hội', 'ảnh, bạn bè, vị trí'), (16, 112, 'Ngân hàng, ví', 'giao dịch, khuôn mặt'), (16, 202, 'Trường học', 'điểm, hồ sơ, ảnh thẻ'),
             (444, 22, 'Mua sắm online', 'địa chỉ, sở thích'), (444, 112, 'Ứng dụng miễn phí', 'danh bạ, micro, ảnh'), (444, 202, 'Nhóm chat', 'tin nhắn, ảnh chụp')]
    for x, y, a, b in items:
        out.append(box(x, y, 180, 70, '#fff', BLUE, 2) + t(x + 90, y + 30, a, 14.5, NAVY, 700) + t(x + 90, y + 52, b, 12.5, MUTE))
        sx = x + 180 if x < 300 else x
        tx = 268 if x < 300 else 372
        out.append(f'<line x1="{sx}" y1="{y + 35}" x2="{tx}" y2="{150 + (y + 35 - 150) * .5:.0f}" stroke="{GRAY}" stroke-width="2" stroke-dasharray="4 4"/>')
    out.append(box(16, 286, 608, 44, '#fff', GREEN, 2) + t(320, 306, 'Luật Bảo vệ dữ liệu cá nhân (từ 1/1/2026): bạn có quyền được biết, đồng ý,', 12.5, NAVY, 600)
               + t(320, 323, 'rút lại đồng ý, xem, sửa và yêu cầu xóa dữ liệu của mình', 12.5, NAVY, 600))
    return ''.join(out)


F['du-lieu'] = fig(svg(640, 340, _data_map(), 'Dữ liệu cá nhân nằm ở những đâu'), 'Dữ liệu của bạn đang nằm rải rác ở nhiều nơi; mỗi nơi là một cánh cửa cần khóa')


def _two_factor():
    out = [bg(640, 230, '#fff')]
    rows = [(26, 'Bạn', ['Mật khẩu', 'Mã trên điện thoại'], 'Vào được', GREEN), (130, 'Kẻ trộm mật khẩu', ['Mật khẩu', '— không có —'], 'Bị chặn', RED)]
    for y, who, keys, res, c in rows:
        out.append(box(16, y, 150, 74, PALE[c], c, 2) + t(91, y + 43, who, 14.5, NAVY, 700))
        for i, k in enumerate(keys):
            x = 190 + i * 150
            ok = '—' not in k
            out.append(box(x, y + 10, 132, 54, '#fff' if ok else '#f3f4f6', BLUE if ok else GRAY, 2) + t(x + 66, y + 43, k, 13.5, NAVY if ok else MUTE, 600))
        out.append(t(331, y + 45, '+', 22, MUTE, 700))
        out.append(arrow(486, y + 37, 506, y + 37, c) + box(514, y + 10, 110, 54, c, c, 2) + t(569, y + 43, res, 15, '#fff', 700))
    out.append(t(320, 222, 'Xác thực hai lớp: lộ mật khẩu vẫn chưa mất tài khoản', 13.5, NAVY, 700))
    return ''.join(out)


F['hai-lop'] = fig(svg(640, 230, _two_factor(), 'Xác thực hai lớp hoạt động thế nào'), 'Bật xác thực hai lớp cho email, mạng xã hội và ví điện tử trước tiên')


def _relationship():
    bands = [('Xanh', 'Lành mạnh', GREEN, ['Tôn trọng khi bạn nói “không”', 'Tin nhau, không cần kiểm tra điện thoại', 'Bạn vẫn có bạn bè, thời gian riêng']),
             ('Vàng', 'Cần nói chuyện', YEL, ['Hay ghen, liên tục hỏi bạn đang ở đâu', 'Giận dỗi khi bạn trả lời chậm', 'Đòi biết mật khẩu “cho vui”']),
             ('Đỏ', 'Rời đi, tìm giúp đỡ', RED, ['Đòi mật khẩu, đọc tin nhắn của bạn', 'Theo dõi vị trí khi bạn không đồng ý', 'Ép gửi ảnh riêng tư, dọa tung ảnh'])]
    out = [bg(640, 330, '#fff')]
    for i, (a, b, c, ls) in enumerate(bands):
        y = 14 + i * 104
        out.append(box(16, y, 608, 94, PALE[c], c, 2) + f'<rect x="16" y="{y}" width="168" height="94" rx="12" fill="{c}"/>')
        tc = NAVY if c == YEL else '#fff'
        out.append(t(100, y + 42, a, 20, tc, 700) + t(100, y + 66, b, 13.5, tc, 600))
        out.append(lines(204, y + 28, ['• ' + s for s in ls], 14, NAVY, 400, 'start', gap=24))
    return ''.join(out)


F['thang-quan-he'] = fig(svg(640, 330, _relationship(), 'Thang xanh, vàng, đỏ của một mối quan hệ'), 'Quan tâm hay kiểm soát? Đặt mối quan hệ của bạn lên thang này')


def _phones():
    out = [bg(640, 360)]
    out.append(phone(80, 20, 170, 300) + phone(390, 20, 170, 300))
    cols = [BLUE, RED, ORANGE, GREEN, PURPLE, TEAL, CORAL, YEL, NAVY, RED, BLUE, ORANGE]
    for i, c in enumerate(cols):
        x, y = 100 + (i % 3) * 46, 62 + (i // 3) * 52
        out.append(f'<rect x="{x}" y="{y}" width="38" height="38" rx="9" fill="{c}"/>')
        if i % 2 == 0:
            out.append(f'<circle cx="{x + 36}" cy="{y + 2}" r="8" fill="{RED}" stroke="#fff" stroke-width="2"/>' + t(x + 36, y + 6, str((i * 7) % 9 + 1), 10, '#fff', 700))
    for i, name in enumerate(['Gọi', 'Tin nhắn', 'Lịch học', 'Bản đồ']):
        x, y = 410 + (i % 2) * 70, 70 + (i // 2) * 74
        out.append(f'<rect x="{x}' + f'" y="{y}" width="46" height="46" rx="11" fill="#9aa5b1"/>' + t(x + 23, y + 62, name, 11, MUTE))
    out.append(box(412, 230, 126, 48, '#fff', GREEN, 2) + t(475, 250, 'Tập trung', 12.5, GREEN, 700) + t(475, 268, '21:30 – 6:00', 12, NAVY))
    out.append(t(165, 344, 'Trước: 12 ứng dụng, 6 chấm đỏ', 13.5, RED, 700) + t(475, 344, 'Mùa thi: màn hình xám, 4 ứng dụng', 13.5, GREEN, 700))
    return ''.join(out)


F['dien-thoai'] = fig(svg(640, 360, _phones(), 'Điện thoại trước và sau khi thiết kế lại cho mùa thi'), 'Thiết kế lại điện thoại thay vì trông vào ý chí: tắt chấm đỏ, màn hình xám, hẹn giờ tập trung')


# ---------- Phần 3 · Đồng tiền ----------
def _job_stairs():
    steps = [('Bước 1', 'Việc nhẹ', ['Thả tim, đánh giá', 'Nhận thật 30.000đ'], GREEN),
             ('Bước 2', 'Nhiệm vụ VIP', ['Nạp 500.000đ', 'Hoàn 650.000đ'], YEL),
             ('Bước 3', 'Nạp để rút', ['Nạp 5 triệu', 'Bị đòi nạp thêm'], ORANGE),
             ('Bước 4', 'Mất trắng', ['Nhóm giải tán', 'Bạn bị chặn'], RED)]
    out = [bg(640, 330, '#fff')]
    for i, (a, b, ls, c) in enumerate(steps):
        x, h = 16 + i * 154, 120 + i * 50
        y = 310 - h
        out.append(box(x, y, 146, h, PALE[c], c, 2) + t(x + 73, y + 24, a, 12.5, MUTE, 600) + t(x + 73, y + 48, b, 15, NAVY if c == YEL else c, 700)
                   + lines(x + 73, y + 74, ls, 12.5, NAVY, gap=19))
    out.append(t(170, 40, 'Mồi câu: được trả tiền thật vài lần đầu', 14, GREEN, 700))
    out.append(t(170, 62, 'để bạn tin và nạp số tiền lớn hơn', 13, MUTE))
    return ''.join(out)


F['bay-viec-lam'] = fig(svg(640, 330, _job_stairs(), 'Bốn bước của lừa đảo việc nhẹ lương cao'), 'Cầu thang “việc nhẹ lương cao”: càng lên cao càng mất nhiều')


def _account_chain():
    nodes = [('Bạn', ['Cho thuê tài khoản', '500.000đ/tháng'], BLUE),
             ('Kẻ lừa đảo', ['Dùng tài khoản bạn', 'nhận tiền nạn nhân'], RED),
             ('Tiền đi nhiều lớp', ['Chuyển tiếp, rút', 'trong vài phút'], ORANGE),
             ('Công an truy vết', ['Tên chủ tài khoản', 'là bạn'], NAVY)]
    out = [bg(640, 300)]
    for i, (a, ls, c) in enumerate(nodes):
        x = 14 + i * 156
        out.append(box(x, 26, 136, 120, '#fff', c, 2.5) + t(x + 68, 60, a, 14.5, c, 700) + lines(x + 68, 90, ls, 12.5, NAVY, gap=19))
        if i < 3:
            out.append(arrow(x + 138, 86, x + 152, 86, MUTE))
    out.append(box(14, 168, 612, 112, PALE[RED], RED, 2))
    out.append(t(320, 196, 'Người đứng tên tài khoản phải chịu hậu quả', 15, RED, 700))
    out.append(lines(320, 222, ['Phạt hành chính 100–150 triệu đồng (Nghị định 340/2025/NĐ-CP, Điều 30)',
                                'Có thể bị xử lý hình sự theo Điều 291 hoặc là đồng phạm lừa đảo',
                                'Tài khoản bị phong tỏa, tên bị ghi nhận trong hệ thống ngân hàng'], 13, NAVY, gap=21))
    return ''.join(out)


F['chuoi-tai-khoan'] = fig(svg(640, 300, _account_chain(), 'Chuỗi tiếp tay khi cho thuê tài khoản ngân hàng'), '500.000đ tiền thuê đổi lấy rủi ro hàng trăm triệu đồng và hồ sơ hình sự')


def _secured():
    cols = [(16, 'Vay thế chấp', BLUE, ['Có tài sản bảo đảm', '(nhà, xe, sổ tiết kiệm)', 'Lãi thường thấp hơn', 'Không trả được:', 'mất tài sản']),
            (224, 'Vay tín chấp', ORANGE, ['Không cần tài sản,', 'chỉ cần giấy tờ, thu nhập', 'Lãi cao hơn nhiều', 'Không trả được:', 'nợ xấu, bị đòi nợ']),
            (432, 'Thẻ tín dụng, trả sau', PURPLE, ['Tiêu trước, trả sau', 'Miễn lãi nếu trả đủ đúng hạn', 'Trả thiếu: lãi tính', 'trên cả khoản', 'Dễ tiêu quá tay'])]
    out = [bg(640, 236, '#fff')]
    for x, title, c, ls in cols:
        out.append(head_box(x, 14, 192, 206, title, c, 14.5) + lines(x + 96, 82, ls, 13, NAVY, gap=24))
    return ''.join(out)


F['the-chap'] = fig(svg(640, 236, _secured(), 'So sánh vay thế chấp, tín chấp và thẻ tín dụng'), 'Ba kiểu vay bạn sẽ gặp sớm nhất')


# Số liệu một hợp đồng vay tiêu dùng thật (đã ẩn tên người vay và bên cho vay)
CASH, INS, RATE, N, PAY, FEE = 50_000_000, 3_750_000, 0.0242, 36, 2_264_000, 12_000
DEBT = CASH + INS
ANN = DEBT * RATE / (1 - (1 + RATE) ** -N)
TOTAL = PAY * N
INTEREST = TOTAL - DEBT - FEE * N


def _schedule():
    b, rows = DEBT, []
    for k in range(1, N + 1):
        i = b * RATE
        g = ANN - i
        rows.append((k, b, i, g))
        b -= g
    return rows


def _cost_funnel():
    W = 560
    sc = W / TOTAL
    segs = [(CASH, 'Tiền thực nhận', TEAL), (INS, 'Bảo hiểm', YEL), (INTEREST, 'Lãi', CORAL), (FEE * N, 'Thu hộ', GRAY)]
    out = [bg(640, 360, '#fff'), t(320, 32, 'Vay 50 triệu, 36 kỳ: tổng phải trả bao nhiêu?', 16, NAVY, 700)]
    rows = [(60, 'Bạn nhận về tay', [(CASH, TEAL)], vnd(CASH) + 'đ'),
            (122, 'Cộng bảo hiểm khoản vay (7,5%)', [(CASH, TEAL), (INS, YEL)], vnd(DEBT) + 'đ'),
            (184, 'Cộng lãi 2,42%/tháng trên cả khoản', [(CASH, TEAL), (INS, YEL), (INTEREST, CORAL)], vnd(DEBT + INTEREST) + 'đ'),
            (246, 'Cộng phí thu hộ 12.000đ × 36 kỳ', [(CASH, TEAL), (INS, YEL), (INTEREST, CORAL), (FEE * N, GRAY)], vnd(TOTAL) + 'đ')]
    for y, label, parts, total in rows:
        out.append(t(40, y, label, 13, NAVY, 600, 'start') + t(600, y, total, 13, NAVY, 700, 'end'))
        x = 40
        for v, c in parts:
            w = v * sc
            out.append(f'<rect x="{x:.1f}" y="{y + 8}" width="{max(w, 2):.1f}" height="26" fill="{c}"/>')
            x += w
    for i, (v, name, c) in enumerate(segs):
        x = 40 + i * 140
        out.append(f'<rect x="{x}" y="300" width="14" height="14" rx="3" fill="{c}"/>' + t(x + 20, 312, name, 12.5, NAVY, 400, 'start'))
    out.append(t(320, 344, 'Chưa tính: phạt trả chậm (lãi quá hạn tới 150%) và phí tất toán sớm', 12.5, RED, 600))
    return ''.join(out)


F['pheu-chi-phi'] = fig(svg(640, 360, _cost_funnel(), 'Các lớp chi phí cộng dồn của một khoản vay tín chấp'),
                        'Hợp đồng thật: nhận 50 triệu, phải trả 81.504.000đ. Bảo hiểm không đến tay bạn nhưng vẫn bị tính lãi suốt 36 kỳ.')


def _principal_funnel():
    rows = _schedule()
    ks = [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]
    X0, W = 96, 488
    out = [bg(640, 500, '#fff'), t(320, 30, 'Mỗi kỳ trả 2.264.000đ: bao nhiêu là lãi, bao nhiêu trả nợ gốc?', 15, NAVY, 700),
           f'<rect x="{X0}" y="44" width="14" height="14" rx="3" fill="{CORAL}"/>' + t(X0 + 20, 56, 'Tiền lãi', 12.5, NAVY, 400, 'start'),
           f'<rect x="{X0 + 110}" y="44" width="14" height="14" rx="3" fill="{TEAL}"/>' + t(X0 + 130, 56, 'Trả nợ gốc', 12.5, NAVY, 400, 'start')]
    y = 72
    for k in ks:
        _, _, i, g = rows[k - 1]
        s = i / ANN
        wl = W * s
        out.append(t(40, y + 17, f'Kỳ {k}', 13, NAVY, 700 if k in (1, 36) else 400, 'start'))
        out.append(f'<rect x="{X0}" y="{y}" width="{wl:.1f}" height="24" fill="{CORAL}"/><rect x="{X0 + wl:.1f}" y="{y}" width="{W - wl:.1f}" height="24" fill="{TEAL}"/>')
        if wl > 120:
            out.append(t(X0 + 8, y + 17, f'Lãi {vnd(i)}đ · {s * 100:.0f}%', 12, '#fff', 600, 'start'))
        elif wl > 34:
            out.append(t(X0 + wl / 2, y + 17, f'{s * 100:.0f}%', 12, '#fff', 600))
        if W - wl > 150:
            out.append(t(X0 + W - 8, y + 17, f'Gốc {vnd(g)}đ', 12, '#fff', 600, 'end'))
        y += 31
    out.append(t(320, y + 18, 'Kỳ đầu gần 60% là lãi. Đến khoảng kỳ 9, phần trả gốc mới vượt phần lãi.', 13, NAVY, 600))
    return ''.join(out)


F['pheu-goc-lai'] = fig(svg(640, 500, _principal_funnel(), 'Phễu gốc và lãi qua 36 kỳ trả góp'),
                        'Trả góp đều: số tiền mỗi kỳ không đổi, nhưng kỳ đầu chủ yếu là trả lãi; nợ gốc giảm rất chậm ở năm đầu.')


def _longer_costs():
    data = []
    for n in (12, 24, 36, 48):
        a = DEBT * RATE / (1 - (1 + RATE) ** -n)
        data.append((n, a + FEE, (a + FEE) * n if n != 36 else TOTAL))
    mx = data[-1][2]
    W = 470
    out = [bg(640, 350, '#fff'), t(320, 30, 'Cùng 53,75 triệu, lãi 2,42%/tháng: kéo dài kỳ hạn thì sao?', 15, NAVY, 700),
           f'<rect x="120" y="44" width="14" height="14" rx="3" fill="{TEAL}"/>' + t(140, 56, 'Nợ gốc', 12.5, NAVY, 400, 'start'),
           f'<rect x="230" y="44" width="14" height="14" rx="3" fill="{CORAL}"/>' + t(250, 56, 'Lãi và phí phải trả thêm', 12.5, NAVY, 400, 'start')]
    y = 76
    for n, per, tot in data:
        wg, wt = W * DEBT / mx, W * tot / mx
        out.append(t(40, y + 20, f'{n} kỳ', 14, NAVY, 700, 'start'))
        out.append(f'<rect x="110" y="{y}" width="{wg:.1f}" height="30" fill="{TEAL}"/><rect x="{110 + wg:.1f}" y="{y}" width="{wt - wg:.1f}" height="30" fill="{CORAL}"/>')
        out.append(t(110 + wt - 6, y + 20, f'+{(tot - DEBT) / 1e6:.1f} tr'.replace('.', ','), 12.5, '#fff', 700, 'end'))
        out.append(t(110, y + 50, f'Tổng {tot / 1e6:.1f} triệu · mỗi kỳ {vnd(round(per / 1000) * 1000 if n != 36 else PAY)}đ'.replace('.', ',', 1), 12.5, MUTE, 400, 'start'))
        y += 62
    out.append(t(320, y + 10, 'Mỗi kỳ nhẹ hơn, nhưng tổng tiền lãi tăng gấp hơn 4 lần', 13.5, RED, 700))
    return ''.join(out)


F['vay-lau'] = fig(svg(640, 350, _longer_costs(), 'Kỳ hạn càng dài, tổng tiền phải trả càng nhiều'),
                   'Lời mời “trả góp nhẹ nhàng mỗi tháng” thường là kéo dài kỳ hạn: bạn trả ít mỗi kỳ nhưng trả nhiều hơn hẳn tổng cộng.')

SETTLE_DEBT, SETTLE_FEE, SETTLE_TOTAL = 19_802_920, 901_151, 21_188_000
SETTLE_INT = SETTLE_TOTAL - SETTLE_DEBT - SETTLE_FEE - FEE


def _settle():
    W = 440
    mx = PAY * 10
    out = [bg(640, 290, '#fff'), t(320, 30, 'Trước kỳ 27: tất toán ngay hay trả tiếp 10 kỳ?', 15, NAVY, 700)]
    parts = [(SETTLE_DEBT, TEAL, 'Dư nợ gốc'), (SETTLE_INT, CORAL, 'Lãi kỳ này'), (SETTLE_FEE, RED, 'Phí tất toán 5%'), (FEE, GRAY, 'Thu hộ')]
    out.append(t(40, 70, 'Tất toán ngay', 13.5, NAVY, 700, 'start') + t(600, 70, vnd(SETTLE_TOTAL) + 'đ', 13.5, NAVY, 700, 'end'))
    x = 40
    for v, c, _ in parts:
        w = v / mx * W * (560 / W)
        out.append(f'<rect x="{x:.1f}" y="80" width="{max(w, 2):.1f}" height="30" fill="{c}"/>')
        x += w
    out.append(t(40, 144, 'Trả tiếp 10 kỳ × 2.264.000đ', 13.5, NAVY, 700, 'start') + t(600, 144, vnd(PAY * 10) + 'đ', 13.5, NAVY, 700, 'end'))
    out.append(f'<rect x="40" y="154" width="560" height="30" fill="#c9d3dd"/>')
    for i, (v, c, name) in enumerate(parts):
        xx = 40 + i * 145
        out.append(f'<rect x="{xx}" y="204" width="14" height="14" rx="3" fill="{c}"/>' + t(xx + 20, 216, name, 12.5, NAVY, 400, 'start'))
    out.append(box(40, 236, 560, 40, PALE[GREEN], GREEN, 2) + t(320, 261, f'Tất toán rẻ hơn {vnd(PAY * 10 - SETTLE_TOTAL)}đ, nhưng phí tất toán đã lấy lại khoảng 900.000đ', 13, NAVY, 600))
    return ''.join(out)


F['tat-toan'] = fig(svg(640, 290, _settle(), 'Bóc tách số tiền tất toán sớm'),
                    'Số tiền tất toán ứng dụng hiển thị không ghi rõ gồm những gì; tách ra mới thấy phí tất toán 5% dư nợ.')


def _debt_groups():
    groups = [('Nhóm 1', 'Đủ tiêu chuẩn', 'Đúng hạn / trễ dưới 10 ngày', GREEN), ('Nhóm 2', 'Cần chú ý', 'Trễ 10–90 ngày', YEL),
              ('Nhóm 3', 'Dưới tiêu chuẩn', 'Trễ 91–180 ngày', ORANGE), ('Nhóm 4', 'Nghi ngờ', 'Trễ 181–360 ngày', CORAL), ('Nhóm 5', 'Có khả năng mất vốn', 'Trễ trên 360 ngày', RED)]
    out = [bg(640, 330, '#fff')]
    for i, (a, b, c_, c) in enumerate(groups):
        y = 16 + i * 52
        out.append(box(16, y, 430, 44, PALE[c], c, 2) + f'<rect x="16" y="{y}" width="88" height="44" rx="12" fill="{c}"/>'
                   + t(60, y + 28, a, 14, NAVY if c == YEL else '#fff', 700) + t(118, y + 21, b, 14, NAVY, 700, 'start') + t(118, y + 37, c_, 12, MUTE, 400, 'start'))
    out.append(f'<path d="M456 120 h10 v138 h-10" fill="none" stroke="{RED}" stroke-width="3"/>')
    out.append(box(476, 120, 148, 138, PALE[RED], RED, 2) + t(550, 154, 'Nợ xấu', 16, RED, 700) + lines(550, 186, ['Lưu trên CIC', 'tới 5 năm sau', 'khi trả hết'], 13.5, NAVY, 600, gap=21))
    out.append(t(320, 296, 'Khó vay mua xe, mua nhà; một số nơi tuyển dụng cũng xem lịch sử tín dụng', 13, NAVY, 600))
    out.append(t(320, 318, 'Tự tra miễn phí trên ứng dụng CIC Credit Connect hoặc cic.gov.vn', 12.5, MUTE))
    return ''.join(out)


F['nhom-no'] = fig(svg(640, 330, _debt_groups(), 'Năm nhóm nợ và nợ xấu trên CIC'), 'Trễ hạn vài tháng là đủ để thành nợ xấu và theo bạn nhiều năm')


def _rates():
    out = [bg(640, 300, '#fff'), t(320, 30, 'Lãi suất thật tính theo năm', 16, NAVY, 700)]
    bars = [('Giới hạn vay giữa cá nhân (Bộ luật Dân sự)', 20, GREEN, '20%'), ('Hợp đồng công ty tài chính ở Bài 9', 29, TEAL, '29%'),
            ('Ngưỡng có thể xử lý hình sự (Điều 201)', 100, ORANGE, '100%'), ('App vay “0 đồng phí”: nhận 3,5tr, 7 ngày trả 5tr', 2235, RED, '≈ 2.235%')]
    y, W = 56, 440
    for label, v, c, lab in bars:
        out.append(t(40, y, label, 13, NAVY, 600, 'start'))
        w = W * min(v, 120) / 120
        out.append(f'<rect x="40" y="{y + 8}" width="{w:.1f}" height="26" rx="4" fill="{c}"/>')
        if v > 120:
            out.append(f'<path d="M{40 + w - 30} {y + 4} l10 34 M{40 + w - 18} {y + 4} l10 34" stroke="#fff" stroke-width="5"/>')
        out.append(t(48 + w, y + 27, lab, 14, c, 700, 'start'))
        y += 58
    out.append(t(320, 290, 'Thanh cuối bị cắt bớt: vẽ đúng tỉ lệ thì dài gấp 22 lần thanh 100%', 12, MUTE))
    return ''.join(out)


F['lai-that'] = fig(svg(640, 300, _rates(), 'So sánh lãi suất thật theo năm'), '“Không phí, không lãi” nhưng trừ trước 30% tiền vay: lãi thật cao gấp hàng chục lần ngưỡng hình sự')


def _house_edge():
    out = [bg(640, 290, '#fff'), t(320, 30, 'Mỗi ván cược 100.000đ, nhà cái lợi thế 2,5%', 16, NAVY, 700)]
    data = [(100, 0.25), (500, 1.25), (1000, 2.5), (2000, 5.0)]
    for i, (n, loss) in enumerate(data):
        x = 70 + i * 140
        h = loss / 5 * 170
        out.append(f'<rect x="{x}" y="{226 - h:.1f}" width="80" height="{h:.1f}" rx="4" fill="{RED}"/>')
        out.append(t(x + 40, 218 - h, f'−{loss:g} triệu'.replace('.', ','), 14, RED, 700) + t(x + 40, 248, f'{n} ván', 13.5, NAVY, 600))
    out.append(f'<line x1="50" y1="226" x2="610" y2="226" stroke="{MUTE}" stroke-width="2"/>')
    out.append(t(320, 278, 'Số tiền mất trung bình. Chơi càng lâu, kết quả càng gần con số này.', 12.5, MUTE))
    return ''.join(out)


F['nha-cai'] = fig(svg(640, 290, _house_edge(), 'Lợi thế nhà cái theo số ván chơi'), 'Nhà cái không cần gian lận để thắng: chỉ cần lợi thế nhỏ và bạn chơi đủ lâu')


def _pyramid():
    out = [bg(640, 320, '#fff'), t(320, 28, 'Mỗi người phải kéo thêm 6 người mới có lãi', 15, NAVY, 700)]
    levels = [(1, '1'), (2, '6'), (3, '36'), (4, '216'), (5, '1.296'), (6, '7.776'), (7, '46.656'), (8, '279.936'), (9, '1,7 triệu'), (10, '10 triệu'), (11, '60 triệu'), (12, '363 triệu')]
    for i, (lv, n) in enumerate(levels):
        y = 44 + i * 21
        w = 40 + i * 36
        c = RED if lv == 12 else (ORANGE if lv >= 10 else PURPLE)
        out.append(f'<rect x="{240 - w / 2:.0f}" y="{y}" width="{w}" height="18" rx="3" fill="{c}" opacity="{.55 + .04 * i:.2f}"/>')
        out.append(t(480, y + 14, f'Tầng {lv}: {n} người', 12.5, NAVY if lv < 12 else RED, 700 if lv >= 11 else 400, 'start'))
    out.append(t(320, 312, 'Đến tầng 12 cần hơn 3 lần dân số Việt Nam: người vào sau cùng luôn mất tiền', 12.5, RED, 600))
    return ''.join(out)


F['da-cap'] = fig(svg(640, 320, _pyramid(), 'Toán học của mô hình kim tự tháp'), 'Đa cấp biến tướng và “đầu tư” trả lãi cao đều cần người mới vào liên tục; khi hết người mới, mô hình sụp')


# ---------- Phần 4 · Lập thân ----------
def _ai_zones():
    zones = [('Học thật', GREEN, ['Nhờ AI giải thích', 'chỗ chưa hiểu', 'Hỏi vặn, tự làm lại', 'Tự kiểm tra kết quả']),
             ('Phải khai báo', YEL, ['AI gợi ý dàn ý,', 'sửa diễn đạt', 'Ghi rõ đã dùng AI', 'ở phần nào']),
             ('Gian lận', RED, ['Nộp bài AI viết', 'như của mình', 'Dùng AI trong', 'phòng thi'])]
    out = [bg(640, 290)]
    for i, (title, c, ls) in enumerate(zones):
        x = 16 + i * 208
        out.append(box(x, 16, 192, 210, PALE[c], c, 2.5) + f'<rect x="{x}" y="16" width="192" height="44" rx="12" fill="{c}"/>' + f'<rect x="{x}" y="44" width="192" height="16" fill="{c}"/>')
        out.append(t(x + 96, 46, title, 16, NAVY if c == YEL else '#fff', 700) + lines(x + 96, 92, ls, 13.5, NAVY, gap=26))
    out.append(t(320, 256, 'Câu hỏi kiểm tra: Không có AI, bạn có tự giải thích được bài mình nộp không?', 13.5, NAVY, 700))
    out.append(t(320, 278, 'Mỗi trường, mỗi môn có quy định riêng: hỏi thầy cô trước khi dùng', 12.5, MUTE))
    return ''.join(out)


F['ai-vung'] = fig(svg(640, 290, _ai_zones(), 'Ba vùng khi dùng AI để học'), 'Ranh giới giữa học bằng AI và để AI học thay')


def _search_me():
    out = [bg(640, 340), box(16, 14, 608, 312, '#fff', '#cfd8e3', 2),
           box(36, 30, 400, 36, '#fff', '#cfd8e3', 1.5, 18) + t(56, 54, 'Nguyễn Minh Anh', 14, NAVY, 400, 'start')
           + f'<circle cx="410" cy="46" r="7" fill="none" stroke="{MUTE}" stroke-width="2"/><line x1="415" y1="51" x2="421" y2="57" stroke="{MUTE}" stroke-width="2"/>',
           t(452, 54, '← Nhà tuyển dụng gõ', 12, MUTE, 600, 'start')]
    res = [('Portfolio · Dự án robot nhặt rác của Minh Anh', 'Video demo, mã nguồn, giải Khuyến khích cấp tỉnh', GREEN, '✓'),
           ('Hồ sơ nghề nghiệp · Minh Anh – Sinh viên năm nhất', 'Kỹ năng: Python, thiết kế; tình nguyện viên CLB', GREEN, '✓'),
           ('Bình luận năm 2023 trong nhóm “Hội anti…”', '“…” – lời lẽ thô tục, chửi một bạn cùng lớp', RED, '✗'),
           ('Ảnh say xỉn công khai, gắn tên trường', '312 lượt thích · ai cũng xem được', RED, '✗')]
    for i, (a, b, c, m) in enumerate(res):
        y = 92 + i * 58
        out.append(t(56, y, a, 14, BLUE, 600, 'start') + t(56, y + 20, b, 12.5, MUTE, 400, 'start'))
        out.append(f'<circle cx="590" cy="{y + 4}" r="14" fill="{c}"/>' + t(590, y + 9, m, 14, '#fff', 700))
    out.append(t(320, 316, 'Bạn không xóa được hết, nhưng có thể dọn dẹp và đẩy kết quả tốt lên trước', 13, NAVY, 600))
    return ''.join(out)


F['tim-ten'] = fig(svg(640, 340, _search_me(), 'Kết quả tìm kiếm tên của một bạn trẻ'), 'Trước khi gọi phỏng vấn hay trao học bổng, nhiều nơi tìm tên bạn trên mạng')


def _final_map():
    names = ['Thiên kiến', 'Tin giả', 'Chia sẻ', 'Riêng tư', 'Mối quan hệ', 'Sức khỏe số', 'Việc làm thêm', 'Tài khoản', 'Tín dụng', 'Tiền nhanh', 'AI ở trường', 'Hồ sơ số']
    cs = [BLUE] * 3 + [GREEN] * 3 + [ORANGE] * 4 + [PURPLE] * 2
    out = [bg(640, 350, '#fff'), t(320, 30, 'Bản đồ ranh giới của bạn: 12 câu do chính bạn viết', 16, NAVY, 700)]
    for i, (n, c) in enumerate(zip(names, cs)):
        x, y = 16 + (i % 4) * 154, 50 + (i // 4) * 90
        out.append(box(x, y, 146, 80, PALE[c], c, 2) + num(x + 22, y + 22, i + 1, c, 12) + t(x + 40, y + 27, n, 13, NAVY, 700, 'start'))
        out.append(f'<line x1="{x + 12}" y1="{y + 52}" x2="{x + 134}" y2="{y + 52}" stroke="{GRAY}" stroke-dasharray="3 4"/><line x1="{x + 12}" y1="{y + 68}" x2="{x + 134}" y2="{y + 68}" stroke="{GRAY}" stroke-dasharray="3 4"/>')
    out.append(t(320, 336, 'So với bản đồ lần 1 ở phần Mở đầu: ranh giới nào bạn đã vạch rõ hơn?', 13, NAVY, 600))
    return ''.join(out)


F['ban-do-ranh-gioi'] = fig(svg(640, 350, _final_map(), 'Bản đồ 12 ranh giới cá nhân'), 'Bản đồ ranh giới: mỗi ô là một câu bạn tự viết ở cuối mỗi bài')


def _let_go():
    steps = [('Dưới 12 tuổi', 'Bảo vệ', ['Bố mẹ quyết định', 'và che chắn'], BLUE), ('12–15 tuổi', 'Đồng hành', ['Cùng thỏa thuận', 'luật chung'], GREEN),
             ('16–18 tuổi', 'Cố vấn', ['Con tự quyết,', 'bố mẹ góp ý'], ORANGE), ('Từ 18 tuổi', 'Chỗ dựa', ['Con biết luôn có', 'nơi để hỏi'], PURPLE)]
    out = [bg(640, 250, '#fff')]
    for i, (a, b, ls, c) in enumerate(steps):
        x, h = 16 + i * 154, 116 + i * 30
        y = 222 - h
        out.append(box(x, y, 146, h, PALE[c], c, 2) + t(x + 73, y + 26, a, 12.5, MUTE, 600) + t(x + 73, y + 52, b, 16, c, 700) + lines(x + 73, y + 78, ls, 12.5, NAVY, gap=19))
    out.append(t(320, 244, 'Vai trò của bố mẹ đổi dần theo tuổi; mục tiêu cuối cùng là con tự đứng vững', 13, NAVY, 600))
    return ''.join(out)


F['buong-tay'] = fig(svg(640, 250, _let_go(), 'Vai trò của bố mẹ theo tuổi con'), 'Buông tay đúng lúc: từ bảo vệ sang cố vấn')
