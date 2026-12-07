"""Hình minh họa SVG cho khóa "Công dân số" (học sinh 16–18 tuổi). Cùng phong cách đồ họa thông tin với khóa Ranh giới số (tools/rgs_figs.py).
Trả về dict F: tên hình -> <figure>."""
import sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from kynang_svg import NAVY, BLUE, GREEN, ORANGE, RED, YEL, LIGHT, MUTE, svg, t, box, arrow, phone  # noqa: E402
from rgs_figs import PURPLE, TEAL, GRAY, CORAL, PALE, fig, lines, head_box, num, bg  # noqa: E402

F = {}


def tag(x, y, w, h, s, c, size=13):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h / 2}" fill="{c}"/>' + t(x + w / 2, y + h / 2 + size * .36, s, size, '#fff' if c != YEL else NAVY, 700)


# ---------- Mở đầu ----------
def _map4():
    cols = [(16, 'Quyền và nghĩa vụ', BLUE, ['Bài 1 · Tự do ngôn luận', 'Bài 2 · Luật chơi', 'Bài 3 · Bản quyền']),
            (172, 'Nhà nước số', GREEN, ['Bài 4 · Danh tính số', 'Bài 5 · Dịch vụ công', 'Bài 6 · Mua và bán']),
            (328, 'Thông tin, AI', ORANGE, ['Bài 7 · Báo chí, KOL', 'Bài 8 · Dư luận', 'Bài 9 · AI và xã hội']),
            (484, 'Đóng góp', PURPLE, ['Bài 10 · Văn hóa mạng', 'Bài 11 · Lên tiếng', 'Bài 12 · Dự án'])]
    out = [bg(640, 330, '#fff'), box(16, 14, 608, 44, LIGHT, BLUE), t(320, 42, 'Từ người dùng mạng đến công dân số', 17, NAVY, 700)]
    for x, name, col, items in cols:
        out.append(f'<line x1="{x + 70}" y1="58" x2="{x + 70}" y2="76" stroke="{MUTE}" stroke-width="2"/>')
        out.append(head_box(x, 76, 140, 236, name, col, 14))
        for i, it in enumerate(items):
            yy = 126 + i * 60
            out.append(box(x + 9, yy, 122, 50, '#f6f8fb', '#dfe5ec', 1.5, 10))
            a, b = it.split(' · ')
            out.append(t(x + 70, yy + 20, a, 12.5, MUTE, 600) + t(x + 70, yy + 39, b, 13, NAVY, 700))
    return ''.join(out)


F['ban-do'] = fig(svg(640, 330, _map4(), 'Bản đồ 4 phần của khóa Công dân số'), 'Bốn phần của khóa: Quyền và nghĩa vụ → Nhà nước số và kinh tế số → Thông tin, dư luận và AI → Đóng góp cho cộng đồng')


def _three_roles():
    items = [(110, 'Được bảo vệ', 'Biết quyền của mình', BLUE, ['Quyền riêng tư', 'Quyền khiếu nại', 'Quyền được thông tin']),
             (320, 'Có trách nhiệm', 'Biết nghĩa vụ', ORANGE, ['Tôn trọng pháp luật', 'Không xúc phạm', 'Không lan tin sai']),
             (530, 'Biết đóng góp', 'Dùng sức ảnh hưởng', GREEN, ['Góp ý đúng kênh', 'Giúp người khác', 'Làm dự án có ích'])]
    out = [bg(640, 290), t(320, 34, 'Ba vai trò của một công dân số', 17, NAVY, 700)]
    for cx, a, b, c, ls in items:
        out.append(f'<circle cx="{cx}" cy="120" r="74" fill="{PALE[c]}" stroke="{c}" stroke-width="3"/>' + t(cx, 116, a, 15, c, 700) + t(cx, 138, b, 12, NAVY))
        out.append(box(cx - 92, 202, 184, 76, '#fff', c, 2) + lines(cx, 224, ls, 13, NAVY, gap=20))
    return ''.join(out)


F['ba-vai-tro'] = fig(svg(640, 290, _three_roles(), 'Ba vai trò của công dân số'), 'Công dân số không chỉ “dùng mạng giỏi”: được bảo vệ, có trách nhiệm và biết đóng góp')


def _ages():
    X = lambda a: 70 + (a - 13) * 90  # noqa: E731
    out = [bg(640, 300), t(320, 34, 'Các mốc tuổi gắn với đời sống số', 17, NAVY, 700),
           f'<line x1="{X(13)}" y1="96" x2="{X(19)}" y2="96" stroke="{MUTE}" stroke-width="3"/>']
    for a in range(13, 20):
        k = a in (14, 16, 18)
        out.append(f'<circle cx="{X(a)}" cy="96" r="{8 if k else 4}" fill="{NAVY if k else MUTE}"/>' + t(X(a), 74, str(a), 14 if k else 12, NAVY if k else MUTE, 700 if k else 400))
    cards = [(14, 'Đủ 14 tuổi', ['Bắt buộc làm thẻ', 'căn cước; có thể', 'dùng VNeID'], BLUE),
             (16, 'Đủ 16 tuổi', ['Tự lập tài khoản', 'mạng xã hội; chịu', 'trách nhiệm hình sự', 'về mọi tội phạm'], ORANGE),
             (18, 'Đủ 18 tuổi', ['Đi bầu cử; tự ký', 'hợp đồng, tự đứng', 'tên giấy tờ, khoản vay'], PURPLE)]
    for i, (a, title, ls, c) in enumerate(cards):
        x = 30 + i * 200
        out.append(f'<line x1="{X(a)}" y1="104" x2="{x + 90}" y2="130" stroke="{c}" stroke-width="2"/>')
        out.append(box(x, 130, 180, 150, '#fff', c, 2) + t(x + 90, 158, title, 15, c, 700) + lines(x + 90, 186, ls, 13, NAVY, gap=20))
    return ''.join(out)


F['moc-tuoi'] = fig(svg(640, 300, _ages(), 'Các mốc tuổi 14, 16, 18'), 'Mỗi mốc tuổi mở thêm quyền và thêm trách nhiệm')


# ---------- Phần 1 ----------
def _speech_ladder():
    steps = [('Góp ý xây dựng', 'Nêu vấn đề kèm đề xuất', GREEN), ('Phản biện có căn cứ', 'Không đồng ý, có lý lẽ, số liệu', GREEN),
             ('Chưa có căn cứ', 'Đoán, nghe nói, chưa kiểm chứng', YEL), ('Xúc phạm, vu khống', 'Nhắm vào con người, bịa chuyện', RED),
             ('Xuyên tạc, kích động', 'Bóp méo sự thật, kêu gọi thù hằn', RED)]
    out = [bg(640, 330, '#fff')]
    for i, (a, b, c) in enumerate(steps):
        y = 16 + i * 60
        out.append(box(150, y, 474, 50, PALE[c], c, 2) + t(170, y + 22, a, 15, NAVY if c == YEL else c, 700, 'start') + t(170, y + 41, b, 12.5, MUTE, 400, 'start'))
    out.append(f'<rect x="16" y="16" width="118" height="110" rx="12" fill="{GREEN}"/>' + lines(75, 60, ['Quyền', 'của bạn'], 15, '#fff', 700, gap=22))
    out.append(f'<rect x="16" y="136" width="118" height="50" rx="12" fill="{YEL}"/>' + t(75, 166, 'Nên dừng lại', 13, NAVY, 700))
    out.append(f'<rect x="16" y="196" width="118" height="110" rx="12" fill="{RED}"/>' + lines(75, 240, ['Vi phạm', 'pháp luật'], 15, '#fff', 700, gap=22))
    return ''.join(out)


F['thang-ngon-luan'] = fig(svg(640, 330, _speech_ladder(), 'Thang năm mức của một phát ngôn trên mạng'), 'Tự do ngôn luận có giới hạn: sự thật, danh dự người khác và trật tự xã hội')


def _channels():
    lv = [('Lớp', 'Lớp trưởng, cố vấn học tập', BLUE), ('Trường', 'Hòm thư góp ý, đoàn trường, ban giám hiệu', TEAL),
          ('Chính quyền', 'Cổng phản ánh kiến nghị, đường dây nóng', GREEN), ('Báo chí', 'Đường dây nóng của tòa soạn', PURPLE)]
    out = [bg(640, 250), t(320, 34, 'Góp ý đúng kênh: từ gần đến xa', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(lv):
        x = 16 + i * 154
        out.append(box(x, 56, 146, 150, '#fff', c, 2.5) + num(x + 73, 86, i + 1, c) + t(x + 73, 124, a, 15, c, 700))
        out.append(lines(x + 73, 150, [b[:20].rsplit(' ', 1)[0] if len(b) > 20 else b, b[len(b[:20].rsplit(' ', 1)[0]):].strip() if len(b) > 20 else ''], 12, NAVY, gap=18))
        if i < 3:
            out.append(arrow(x + 148, 131, x + 152, 131, MUTE))
    out.append(t(320, 234, 'Bắt đầu từ kênh gần nhất có thẩm quyền giải quyết; đăng mạng không thay được kênh chính thức', 12.5, MUTE))
    return ''.join(out)


F['kenh-gop-y'] = fig(svg(640, 250, _channels(), 'Các kênh góp ý chính thức'), 'Ý kiến được giải quyết khi đến đúng người có thẩm quyền')


def _triangle():
    out = [bg(640, 330)]
    nodes = [(320, 70, 'Người dùng', ['Chịu trách nhiệm nội', 'dung mình đăng'], BLUE), (120, 250, 'Nền tảng', ['Xác thực tài khoản,', 'gỡ nội dung vi phạm'], ORANGE),
             (520, 250, 'Nhà nước', ['Ban hành luật, xử lý', 'vi phạm, bảo vệ dân'], GREEN)]
    out.append(f'<path d="M320 120 L160 214 M320 120 L480 214 M200 250 L440 250" stroke="{GRAY}" stroke-width="3" stroke-dasharray="6 6" fill="none"/>')
    for x, y, a, ls, c in nodes:
        out.append(box(x - 100, y - 44, 200, 88, '#fff', c, 2.5) + t(x, y - 16, a, 16, c, 700) + lines(x, y + 8, ls, 12.5, NAVY, gap=18))
    out.append(t(320, 196, 'Ai chịu trách nhiệm gì?', 15, NAVY, 700))
    return ''.join(out)


F['ba-ben'] = fig(svg(640, 330, _triangle(), 'Trách nhiệm của người dùng, nền tảng và nhà nước'), 'Không gian mạng an toàn cần cả ba bên cùng làm đúng phần việc của mình')


def _timeline():
    ev = [('25/12/2024', ['Nghị định 147', 'Xác thực', 'tài khoản'], BLUE), ('1/1/2026', ['Luật Quảng cáo', 'Trách nhiệm', 'KOL, KOC'], PURPLE),
          ('1/3/2026', ['Luật Trí tuệ', 'nhân tạo', 'Gắn nhãn AI'], ORANGE), ('1/4/2026', ['Luật Sở hữu', 'trí tuệ', 'AI và bản quyền'], TEAL),
          ('1/7/2026', ['An ninh mạng,', 'Thương mại điện', 'tử, Chuyển đổi số'], RED)]
    out = [bg(640, 250, '#fff'), t(320, 30, 'Những quy định mới về không gian số', 16, NAVY, 700),
           f'<line x1="40" y1="92" x2="600" y2="92" stroke="{MUTE}" stroke-width="3"/>']
    for i, (d, ls, c) in enumerate(ev):
        cx = 72 + i * 124
        out.append(f'<circle cx="{cx}" cy="92" r="9" fill="{c}"/>' + t(cx, 70, d, 12.5, c, 700))
        out.append(box(cx - 58, 116, 116, 96, PALE[c], c, 2) + lines(cx, 142, ls, 12, NAVY, 600, gap=21))
    out.append(t(320, 240, 'Luật thay đổi nhanh: hãy tập tra văn bản gốc và ngày hiệu lực', 12.5, MUTE))
    return ''.join(out)


F['moc-luat'] = fig(svg(640, 250, _timeline(), 'Mốc thời gian các quy định về không gian số'), 'Từ cuối 2024 đến giữa 2026, nhiều luật về không gian số lần lượt có hiệu lực')


def _copyright():
    qs = [('Bạn tự làm ra?', 'Dùng thoải mái, nên ghi tên mình', GREEN), ('Có giấy phép mở?', 'Dùng theo điều kiện, ghi công', TEAL),
          ('Trích dẫn để bình luận, học tập?', 'Dùng một phần hợp lý, ghi tên tác giả, nguồn', BLUE), ('Không thuộc trường hợp nào?', 'Xin phép chủ sở hữu, hoặc không dùng', RED)]
    out = [bg(640, 334, '#fff'), t(320, 30, 'Trước khi dùng ảnh, nhạc, video của người khác', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(qs):
        y = 50 + i * 66
        out.append(box(16, y, 260, 54, PALE[c], c, 2) + t(146, y + 33, a, 13, NAVY, 700))
        out.append(arrow(280, y + 27, 310, y + 27, c) + box(318, y, 306, 54, '#fff', c, 2) + t(471, y + 33, b, 12.5, NAVY))
    out.append(t(320, 326, 'Sản phẩm hoàn toàn do AI tạo, không có sáng tạo của người, không được bảo hộ (từ 1/4/2026)', 12, MUTE))
    return ''.join(out)


F['ban-quyen'] = fig(svg(640, 334, _copyright(), 'Bốn câu hỏi trước khi dùng tác phẩm của người khác'), 'Bản quyền có ngay khi tác phẩm được tạo ra, không cần đăng ký')


# ---------- Phần 2 ----------
def _identity():
    layers = [('Số định danh cá nhân', '12 số trên thẻ căn cước', NAVY), ('Tài khoản VNeID', 'Định danh điện tử, mức 2 cao nhất', BLUE),
              ('Sinh trắc học', 'Khuôn mặt, vân tay', TEAL), ('Chữ ký số', 'Giá trị như chữ ký tay', PURPLE), ('Số điện thoại, email chính', 'Nơi nhận mã OTP', ORANGE)]
    out = [bg(640, 330), t(320, 32, 'Danh tính số của bạn gồm những gì', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(layers):
        y = 50 + i * 52
        w = 560 - i * 40
        x = 320 - w / 2
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="44" rx="10" fill="{c}"/>' + t(x + 18, y + 28, a, 14.5, '#fff', 700, 'start') + t(x + w - 18, y + 28, b, 12.5, '#fff', 400, 'end'))
    out.append(t(320, 322, 'Ai có đủ các lớp này có thể đóng vai bạn: không đưa mã, mật khẩu cho bất kỳ ai', 12.5, RED, 600))
    return ''.join(out)


F['danh-tinh'] = fig(svg(640, 330, _identity(), 'Các lớp của danh tính số'), 'Danh tính số quý hơn mật khẩu: lộ nó, người khác có thể làm thủ tục, vay tiền thay bạn')


def _fake_vneid():
    out = [bg(640, 330), phone(60, 14, 220, 300), phone(360, 14, 220, 300)]
    out.append(box(82, 64, 176, 140, '#fff', RED, 2) + lines(170, 90, ['Tin nhắn lạ', '“Cập nhật VNeID', 'mức 2 để tránh', 'bị khóa: bấm link”'], 12.5, NAVY, gap=22))
    out.append(t(170, 236, 'Đường dẫn lạ, giục gấp,', 12.5, RED, 700) + t(170, 256, 'cài ứng dụng ngoài kho', 12.5, RED, 700))
    out.append(box(382, 64, 176, 140, '#fff', GREEN, 2) + lines(470, 90, ['Cách đúng', 'Cài VNeID từ kho', 'ứng dụng chính thức;', 'kích hoạt tại công an'], 12.5, NAVY, gap=22))
    out.append(t(470, 236, 'Cơ quan nhà nước không', 12.5, GREEN, 700) + t(470, 256, 'gửi link bắt cài ứng dụng', 12.5, GREEN, 700))
    return ''.join(out)


F['vneid-gia'] = fig(svg(640, 330, _fake_vneid(), 'Tin nhắn giả mạo VNeID và cách làm đúng'), 'Giả mạo VNeID, dịch vụ công là chiêu lừa phổ biến: kiểm tra trên kênh chính thức')


def _online_procedure():
    steps = [('Đăng nhập', 'VNeID hoặc Cổng Dịch vụ công'), ('Chọn thủ tục', 'Ví dụ: đăng ký tạm trú'), ('Khai và tải', 'Điền thông tin, ảnh giấy tờ'),
             ('Nộp', 'Lệ phí trực tuyến'), ('Nhận kết quả', 'Thông báo trên ứng dụng')]
    out = [bg(640, 240, '#fff'), t(320, 30, 'Một thủ tục trực tuyến đi qua 5 bước', 16, NAVY, 700)]
    for i, (a, b) in enumerate(steps):
        x = 18 + i * 122
        c = GREEN if i == 4 else BLUE
        out.append(box(x, 52, 112, 148, PALE[c], c, 2) + num(x + 56, 80, i + 1, c) + t(x + 56, 120, a, 14, NAVY, 700))
        bb = b.split(' ', 2)
        out.append(lines(x + 56, 146, [' '.join(bb[:2]), bb[2] if len(bb) > 2 else ''], 12, MUTE, gap=18))
    out.append(t(320, 226, 'Chỉ dùng trang có đuôi .gov.vn và ứng dụng chính thức', 12.5, RED, 600))
    return ''.join(out)


F['thu-tuc'] = fig(svg(640, 240, _online_procedure(), 'Năm bước làm thủ tục trực tuyến'), 'Nhiều thủ tục giờ làm được ngay trên điện thoại, không cần xin nghỉ học')


def _report5():
    els = [('Vấn đề', 'Đèn đường hỏng', BLUE), ('Địa điểm', 'Ngõ 12, gần cổng trường', TEAL), ('Thời gian', 'Từ ngày 2/12', PURPLE),
           ('Bằng chứng', '2 ảnh chụp ban đêm', ORANGE), ('Đề xuất', 'Thay bóng, kiểm tra dây', GREEN)]
    out = [bg(640, 220), t(320, 30, 'Một phản ánh tốt có đủ 5 yếu tố', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(els):
        x = 16 + i * 122
        out.append(head_box(x, 48, 114, 140, a, c, 14))
        bb = b.split(' ')
        half = (len(bb) + 1) // 2
        out.append(lines(x + 57, 120, [' '.join(bb[:half]), ' '.join(bb[half:])], 12.5, NAVY, gap=20))
    out.append(t(320, 210, 'Ví dụ: phản ánh gửi chính quyền qua cổng phản ánh kiến nghị', 12, MUTE))
    return ''.join(out)


F['phan-anh'] = fig(svg(640, 220, _report5(), 'Năm yếu tố của một phản ánh tốt'), 'Phản ánh cụ thể, có bằng chứng và đề xuất thì dễ được xử lý hơn')


def _complaint():
    steps = [(['Người bán'], ['Nhắn kèm ảnh,', 'video mở hàng'], BLUE), (['Sàn thương mại', 'điện tử'], ['Mở yêu cầu trả', 'hàng, hoàn tiền'], ORANGE),
             (['Cơ quan bảo vệ', 'người tiêu dùng'], ['Khi hai bước trên', 'không giải quyết'], GREEN)]
    out = [bg(640, 260, '#fff'), t(320, 30, 'Mua online bị lỗi: khiếu nại theo thứ tự', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(steps):
        x = 16 + i * 208
        out.append(box(x, 50, 192, 140, PALE[c], c, 2) + num(x + 96, 76, i + 1, c) + lines(x + 96, 110, a, 14, NAVY, 700, gap=19) + lines(x + 96, 154, b, 12, MUTE, gap=17))
        if i < 2:
            out.append(arrow(x + 194, 120, x + 206, 120, MUTE))
    out.append(box(16, 204, 608, 44, '#fff', NAVY, 2) + t(320, 231, 'Luôn giữ đơn hàng, tin nhắn, video mở hàng. Mua ngoài sàn thì khó đòi quyền lợi hơn.', 13, NAVY, 600))
    return ''.join(out)


F['khieu-nai'] = fig(svg(640, 260, _complaint(), 'Thứ tự khiếu nại khi mua hàng online'), 'Bằng chứng là thứ quan trọng nhất khi đòi quyền lợi người tiêu dùng')


def _tax():
    out = [bg(640, 240, '#fff'), t(320, 30, 'Bán hàng, làm nội dung có thu nhập: mốc 500 triệu đồng/năm', 15, NAVY, 700)]
    out.append(f'<rect x="40" y="64" width="300" height="56" rx="8" fill="{GREEN}"/>' + t(190, 90, 'Đến 500 triệu/năm', 15, '#fff', 700) + t(190, 110, 'Không nộp thuế GTGT, TNCN', 12.5, '#fff'))
    out.append(f'<rect x="340" y="64" width="260" height="56" rx="8" fill="{ORANGE}"/>' + t(470, 90, 'Trên 500 triệu/năm', 15, '#fff', 700) + t(470, 110, 'Kê khai và nộp thuế', 12.5, '#fff'))
    out.append(lines(40, 150, ['• Dưới ngưỡng vẫn phải khai doanh thu và ghi sổ.',
                               '• Bán trên sàn có thanh toán: sàn khấu trừ thuế thay; cả năm dưới ngưỡng thì được hoàn.',
                               '• Từ 1/7/2026, người bán trên sàn phải xác thực danh tính (Luật Thương mại điện tử 2025).',
                               '• Dưới 18 tuổi muốn kinh doanh, ký hợp đồng với nhãn hàng: làm cùng bố mẹ.'], 13, NAVY, 400, 'start', gap=24))
    return ''.join(out)


F['thue'] = fig(svg(640, 240, _tax(), 'Mốc doanh thu 500 triệu đồng một năm'), 'Từ năm 2026, hộ và cá nhân kinh doanh có ngưỡng doanh thu không phải nộp thuế là 500 triệu đồng/năm')


# ---------- Phần 3 ----------
def _three_sources():
    cols = [('Báo chí', BLUE, ['Có giấy phép', 'Có tổng biên tập', 'Chịu trách nhiệm', 'trước pháp luật']),
            ('Trang cá nhân', GRAY, ['Ai cũng đăng được', 'Nhanh nhưng dễ sai', 'Không qua kiểm duyệt', 'biên tập']),
            ('Kênh KOL, KOC', PURPLE, ['Nhiều người theo dõi', 'Có thể nhận tiền', 'quảng cáo: phải', 'nói rõ là quảng cáo'])]
    out = [bg(640, 290)]
    for i, (a, c, ls) in enumerate(cols):
        x = 16 + i * 208
        out.append(head_box(x, 16, 192, 196, a, c) + lines(x + 96, 84, ls, 13.5, NAVY, gap=26))
    out.append(box(16, 226, 608, 50, '#fff', NAVY, 2) + t(320, 248, 'Ba câu hỏi với mọi nguồn tin: Ai đăng? Họ biết bằng cách nào?', 13.5, NAVY, 700) + t(320, 267, 'Họ được lợi gì khi đăng?', 13.5, NAVY, 700))
    return ''.join(out)


F['ba-nguon'] = fig(svg(640, 290, _three_sources(), 'So sánh báo chí, trang cá nhân và kênh KOL'), 'Cùng một sự kiện, ba loại nguồn tin chịu trách nhiệm rất khác nhau')


def _fake_crowd():
    out = [bg(640, 300, '#fff'), t(320, 30, 'Dư luận thật và dư luận được chế tạo', 16, NAVY, 700)]
    out.append(head_box(16, 48, 296, 200, 'Dư luận thật', GREEN))
    for i in range(14):
        x, y = 40 + (i % 7) * 38, 110 + (i // 7) * 56
        out.append(f'<circle cx="{x}" cy="{y}" r="10" fill="{[BLUE, ORANGE, TEAL, PURPLE, GREEN][i % 5]}"/>' + f'<rect x="{x - 9}" y="{y + 12}" width="18" height="16" rx="5" fill="{[BLUE, ORANGE, TEAL, PURPLE, GREEN][i % 5]}"/>')
    out.append(t(164, 232, 'Nhiều người, nhiều ý kiến khác nhau', 12.5, NAVY))
    out.append(head_box(328, 48, 296, 200, 'Dư luận chế tạo', RED))
    for i in range(14):
        x, y = 352 + (i % 7) * 38, 110 + (i // 7) * 56
        out.append(f'<circle cx="{x}" cy="{y}" r="10" fill="{GRAY}"/><rect x="{x - 9}" y="{y + 12}" width="18" height="16" rx="5" fill="{GRAY}"/>')
    out.append(t(476, 232, 'Tài khoản mới, cùng câu chữ, cùng giờ', 12.5, NAVY))
    out.append(t(320, 284, 'Dấu hiệu chế tạo: tài khoản mới lập, câu chữ giống nhau, đăng dồn trong thời gian ngắn, không có bằng chứng', 11.5, MUTE))
    return ''.join(out)


F['du-luan'] = fig(svg(640, 300, _fake_crowd(), 'Dư luận thật và dư luận chế tạo'), 'Mười nghìn bình luận đồng tình chưa chứng minh được điều gì là đúng')


def _ai_society():
    cols = [('Giả mạo', RED, ['Ảnh, video, giọng nói', 'giả người thật', 'Phải gắn nhãn nội', 'dung AI công khai']),
            ('Thiên lệch', ORANGE, ['AI học từ dữ liệu cũ', 'nên lặp lại định kiến', 'về giới, vùng miền,', 'ngoại hình']),
            ('Việc làm', BLUE, ['Nhiều công việc đổi', 'Kỹ năng khó thay:', 'phản biện, giao tiếp,', 'sáng tạo, dùng AI đúng'])]
    out = [bg(640, 280)]
    for i, (a, c, ls) in enumerate(cols):
        x = 16 + i * 208
        out.append(head_box(x, 16, 192, 200, a, c) + lines(x + 96, 84, ls, 13.5, NAVY, gap=26))
    out.append(t(320, 246, 'Luật Trí tuệ nhân tạo (hiệu lực 1/3/2026): gắn nhãn nội dung AI, cấm dùng AI để lừa dối,', 12.5, NAVY, 600))
    out.append(t(320, 266, 'thao túng, khai thác người yếu thế, tạo nội dung giả mạo gây hại nghiêm trọng', 12.5, NAVY, 600))
    return ''.join(out)


F['ai-xa-hoi'] = fig(svg(640, 280, _ai_society(), 'Ba tác động của AI tới xã hội'), 'AI là công cụ mạnh: công dân số cần biết cả lợi ích lẫn rủi ro')


def _ai_label():
    out = [bg(640, 220, '#fff')]
    for i, (lab, c, ok) in enumerate([('Ảnh do AI tạo, không ghi gì', RED, False), ('Ảnh do AI tạo · có nhãn “Nội dung tạo bằng AI”', GREEN, True)]):
        x = 16 + i * 312
        out.append(box(x, 16, 296, 150, PALE[c], c, 2) + f'<rect x="{x + 20}" y="34" width="256" height="90" rx="8" fill="#dfe7ef"/>'
                   + f'<path d="M{x + 34} 116 L{x + 100} 60 L{x + 140} 96 L{x + 172} 72 L{x + 262} 116 Z" fill="#b8c6d6"/>')
        if ok:
            out.append(tag(x + 150, 40, 120, 22, 'Tạo bằng AI', GREEN, 12))
        out.append(t(x + 148, 150, lab if len(lab) < 34 else 'Ảnh do AI tạo · có gắn nhãn', 13, NAVY, 600))
    out.append(t(320, 196, 'Nội dung AI đăng công khai cần nhãn; không dùng mặt, giọng người thật khi chưa được phép', 12.5, NAVY, 600))
    return ''.join(out)


F['nhan-ai'] = fig(svg(640, 220, _ai_label(), 'Nội dung AI có và không có nhãn'), 'Gắn nhãn giúp người xem biết đâu là thật, đâu là do AI tạo')


# ---------- Phần 4 ----------
def _four_rules():
    rules = [('Tôn trọng pháp luật', 'Và quyền của người khác', BLUE), ('Lành mạnh', 'Nội dung phù hợp chuẩn mực', GREEN), ('An toàn, bảo mật', 'Bảo vệ thông tin mình và người khác', ORANGE), ('Trách nhiệm', 'Chịu trách nhiệm về hành vi của mình', PURPLE)]
    out = [bg(640, 250), t(320, 32, 'Bộ Quy tắc ứng xử trên mạng xã hội: 4 quy tắc chung', 15, NAVY, 700)]
    for i, (a, b, c) in enumerate(rules):
        x = 16 + i * 154
        out.append(box(x, 52, 146, 150, '#fff', c, 2.5) + num(x + 73, 82, i + 1, c) + t(x + 73, 122, a, 13, c, 700))
        bb = b.split(' ')
        half = (len(bb) + 1) // 2
        out.append(lines(x + 73, 150, [' '.join(bb[:half]), ' '.join(bb[half:])], 12, NAVY, gap=18))
    out.append(t(320, 232, 'Quyết định 874/QĐ-BTTTT ngày 17/6/2021: chuẩn mực chung, không phải văn bản xử phạt', 12, MUTE))
    return ''.join(out)


F['bon-quy-tac'] = fig(svg(640, 250, _four_rules(), 'Bốn quy tắc ứng xử chung trên mạng xã hội'), 'Chuẩn mực chung giúp cộng đồng mạng lành mạnh như luật giúp xã hội trật tự')


def _report_where():
    rows = [('Trang lừa đảo, giả mạo', 'Báo cáo trên nền tảng; báo công an', RED), ('Tài khoản mạo danh bạn', 'Báo cáo mạo danh; đổi mật khẩu', ORANGE),
            ('Ảnh riêng tư bị phát tán', 'Báo cáo nền tảng; báo công an; 111 nếu dưới 16', RED), ('Bắt nạt trong nhóm lớp', 'Nhắn hỏi thăm bạn bị bắt nạt; báo thầy cô', BLUE),
            ('Người có ý định tự hại', 'Ở bên họ; báo người lớn; gọi 115 nếu nguy cấp', PURPLE), ('Tội phạm, nguy hiểm tức thì', 'Gọi 113; tố giác qua VNeID', NAVY)]
    out = [bg(640, 340, '#fff'), t(320, 28, 'Danh bạ báo cáo đúng nơi', 16, NAVY, 700)]
    for i, (a, b, c) in enumerate(rows):
        y = 44 + i * 48
        out.append(box(16, y, 224, 40, PALE[c], c, 2) + t(128, y + 25, a, 13, NAVY, 700))
        out.append(arrow(242, y + 20, 258, y + 20, c) + box(266, y, 358, 40, '#fff', c, 1.5) + t(445, y + 25, b, 12.5, NAVY))
    return ''.join(out)


F['bao-dung-noi'] = fig(svg(640, 340, _report_where(), 'Báo cáo đúng nơi cho từng tình huống'), 'Lên tiếng đúng kênh giúp vụ việc được xử lý mà không làm hại thêm nạn nhân')


def _project():
    steps = [('Chọn vấn đề thật', BLUE), ('Hỏi người bị ảnh hưởng', TEAL), ('Đặt mục tiêu đo được', PURPLE), ('Làm', ORANGE), ('Đo kết quả', GREEN), ('Chia sẻ bài học', NAVY)]
    out = [bg(640, 230), t(320, 30, 'Dự án công dân số: 6 bước, làm cá nhân trong 2–3 tuần', 15, NAVY, 700)]
    for i, (a, c) in enumerate(steps):
        x = 16 + i * 103
        out.append(box(x, 54, 95, 120, '#fff', c, 2.5) + num(x + 47, 82, i + 1, c))
        ws = a.split(' ')
        ls = [' '.join(ws[:2]), ' '.join(ws[2:])] if len(ws) > 2 else [a]
        out.append(lines(x + 47, 120, ls, 12.5, NAVY, 700, gap=18))
    out.append(t(320, 204, 'Có sự đồng ý của người xuất hiện trong ảnh, video; ghi nguồn mọi tài nguyên', 12.5, MUTE))
    return ''.join(out)


F['du-an'] = fig(svg(640, 230, _project(), 'Sáu bước của một dự án công dân số'), 'Một việc nhỏ có ích thật đáng giá hơn một kế hoạch lớn trên giấy')


def _profile():
    axes = ['Hiểu quyền', 'Hiểu nghĩa vụ', 'Dùng dịch vụ số', 'Đóng góp']
    out = [bg(640, 300, '#fff'), t(320, 30, 'Hồ sơ công dân số: chấm lần 1 và lần 2 (1–5 điểm)', 15, NAVY, 700),
           f'<rect x="150" y="48" width="14" height="14" rx="3" fill="{GRAY}"/>' + t(170, 60, 'Lần 1 (Mở đầu)', 12.5, NAVY, 400, 'start'),
           f'<rect x="300" y="48" width="14" height="14" rx="3" fill="{BLUE}"/>' + t(320, 60, 'Lần 2 (Tổng kết)', 12.5, NAVY, 400, 'start')]
    for i, a in enumerate(axes):
        y = 82 + i * 46
        out.append(t(40, y + 22, a, 13.5, NAVY, 700, 'start'))
        for k in range(5):
            x = 200 + k * 80
            out.append(f'<rect x="{x}" y="{y + 4}" width="74" height="14" rx="3" fill="#eef1f5"/><rect x="{x}" y="{y + 20}" width="74" height="14" rx="3" fill="#eef1f5"/>')
        out.append(f'<line x1="200" y1="{y + 40}" x2="596" y2="{y + 40}" stroke="#e6ebf0"/>')
    out.append(t(320, 290, 'Tô số ô theo điểm bạn tự chấm; ô nào tăng nhiều nhất là thành quả của bạn', 12.5, MUTE))
    return ''.join(out)


F['ho-so'] = fig(svg(640, 300, _profile(), 'Bảng tự chấm hồ sơ công dân số'), 'Tự chấm ở phần Mở đầu và chấm lại ở bài Tổng kết để thấy mình thay đổi thế nào')


def _parents():
    items = [('Tranh luận', 'Hỏi “con lấy thông tin ở đâu?”', BLUE), ('Thủ tục', 'Hướng dẫn một lần, rồi để con tự làm', GREEN),
             ('Kiếm tiền', 'Cùng đọc hợp đồng, ghi sổ doanh thu', ORANGE), ('Lên tiếng', 'Đúng kênh, có căn cứ', PURPLE)]
    out = [bg(640, 220), t(320, 30, 'Bốn việc bố mẹ đồng hành cùng con 16–18 tuổi', 15, NAVY, 700)]
    for i, (a, b, c) in enumerate(items):
        x = 16 + i * 154
        out.append(head_box(x, 48, 146, 140, a, c, 14))
        bb = b.split(' ')
        half = (len(bb) + 1) // 2
        out.append(lines(x + 73, 120, [' '.join(bb[:half]), ' '.join(bb[half:])], 12.5, NAVY, gap=20))
    return ''.join(out)


F['bo-me'] = fig(svg(640, 220, _parents(), 'Bốn việc bố mẹ đồng hành cùng con'), 'Từ người con trong nhà đến công dân ngoài xã hội: bố mẹ chuyển dần sang vai trò cố vấn')
