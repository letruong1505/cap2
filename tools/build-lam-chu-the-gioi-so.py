#!/usr/bin/env python3
"""Giáo trình khóa "Làm chủ thế giới số" (học sinh 12–15 tuổi), tự học trên phần mềm, có hình minh họa SVG vẽ sẵn.
Nhân vật dẫn bài: Na (nay 13 tuổi, lớp 8) và Bạch Cầu Bảo, nối tiếp khóa Hệ miễn dịch số.
Ghi renderer/lam-chu-the-gioi-so-content.js (window.LAM_CHU_THE_GIOI_SO). Chạy: python3 tools/build-lam-chu-the-gioi-so.py"""
import json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from kynang_svg import NAVY, BLUE, GREEN, ORANGE, RED, YEL, LIGHT, MUTE, SKIN, HAIR, svg, fig, t, box, arrow, bubble, phone, adult  # noqa: E402

PURPLE = '#7a5bb5'
TEAL = '#1f8a8a'


# ---------- Nhân vật phiên bản tuổi teen ----------
def na13(cx, cy, s=1.0, mood='smile'):
    """Na 13 tuổi: tóc buộc đuôi ngựa, áo khoác xanh. cy là tâm đầu."""
    r = 24 * s
    g = [f'<path d="M{cx + r * .7:.1f} {cy - r * .6:.1f} Q{cx + r * 1.9:.1f} {cy - r * .2:.1f} {cx + r * 1.3:.1f} {cy + r * 1.4:.1f} Q{cx + r * 1.1:.1f} {cy + r * .4:.1f} {cx + r * .6:.1f} {cy:.1f} Z" fill="{HAIR}"/>',
         f'<rect x="{cx - r * 1.05:.1f}" y="{cy + r * 1.05:.1f}" width="{r * 2.1:.1f}" height="{r * 2.6:.1f}" rx="{r * .55:.1f}" fill="{BLUE}"/>',
         f'<rect x="{cx - r * .12:.1f}" y="{cy + r * 1.2:.1f}" width="{r * .24:.1f}" height="{r * 2.3:.1f}" fill="#6fa6d6"/>',
         f'<rect x="{cx - r * .8:.1f}" y="{cy + r * 3.6:.1f}" width="{r * .6:.1f}" height="{r * 1.4:.1f}" rx="{r * .2:.1f}" fill="{NAVY}"/>',
         f'<rect x="{cx + r * .2:.1f}" y="{cy + r * 3.6:.1f}" width="{r * .6:.1f}" height="{r * 1.4:.1f}" rx="{r * .2:.1f}" fill="{NAVY}"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r:.1f}" fill="{SKIN}"/>',
         f'<path d="M{cx - r:.1f} {cy:.1f} Q{cx - r * .95:.1f} {cy - r * 1.2:.1f} {cx:.1f} {cy - r * 1.08:.1f} Q{cx + r * .95:.1f} {cy - r * 1.2:.1f} {cx + r:.1f} {cy:.1f} Q{cx + r * .5:.1f} {cy - r * .62:.1f} {cx - r * .2:.1f} {cy - r * .5:.1f} Q{cx - r * .7:.1f} {cy - r * .42:.1f} {cx - r:.1f} {cy:.1f} Z" fill="{HAIR}"/>',
         f'<circle cx="{cx - r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .09:.1f}" fill="{HAIR}"/>',
         f'<circle cx="{cx + r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .09:.1f}" fill="{HAIR}"/>']
    if mood == 'worried':
        g.append(f'<path d="M{cx - r * .22:.1f} {cy + r * .5:.1f} Q{cx} {cy + r * .32:.1f} {cx + r * .22:.1f} {cy + r * .5:.1f}" fill="none" stroke="{HAIR}" stroke-width="{2.4 * s:.1f}" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M{cx - r * .26:.1f} {cy + r * .36:.1f} Q{cx} {cy + r * .58:.1f} {cx + r * .26:.1f} {cy + r * .36:.1f}" fill="none" stroke="{HAIR}" stroke-width="{2.4 * s:.1f}" stroke-linecap="round"/>')
    return '<g>' + ''.join(g) + '</g>'


def bao2(cx, cy, r=36, mood='smile'):
    """Bạch Cầu Bảo bản trưởng thành: không má hồng, có huy hiệu khiên."""
    g = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e3f1ff" stroke="{BLUE}" stroke-width="3"/>',
         f'<circle cx="{cx - r * .5:.1f}" cy="{cy - r * .5:.1f}" r="{r * .12:.1f}" fill="#bcdcff"/>',
         f'<circle cx="{cx + r * .55:.1f}" cy="{cy + r * .45:.1f}" r="{r * .1:.1f}" fill="#bcdcff"/>',
         f'<path d="M{cx + r * .45:.1f} {cy - r * .05:.1f} l{r * .28:.1f} {r * .1:.1f} v{r * .22:.1f} q0 {r * .25:.1f} {-r * .28:.1f} {r * .38:.1f} q{-r * .28:.1f} {-r * .13:.1f} {-r * .28:.1f} {-r * .38:.1f} v{-r * .22:.1f} Z" fill="{GREEN}"/>']
    for dx in (-.3, .12):
        ex = cx + r * dx
        g.append(f'<ellipse cx="{ex:.1f}" cy="{cy - r * .12:.1f}" rx="{r * .1:.1f}" ry="{r * .13:.1f}" fill="{NAVY}"/>')
    if mood == 'alert':
        g.append(f'<line x1="{cx - r * .42:.1f}" y1="{cy - r * .42:.1f}" x2="{cx - r * .16:.1f}" y2="{cy - r * .34:.1f}" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
        g.append(f'<line x1="{cx + r * .24:.1f}" y1="{cy - r * .42:.1f}" x2="{cx:.1f}" y2="{cy - r * .34:.1f}" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
        g.append(f'<line x1="{cx - r * .2:.1f}" y1="{cy + r * .3:.1f}" x2="{cx + r * .06:.1f}" y2="{cy + r * .3:.1f}" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M{cx - r * .28:.1f} {cy + r * .2:.1f} Q{cx - r * .08:.1f} {cy + r * .4:.1f} {cx + r * .14:.1f} {cy + r * .2:.1f}" fill="none" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
    return '<g>' + ''.join(g) + '</g>'


def card_box(x, y, w, h, title, lines, color, title_size=15, line_size=13.5, fill='#fff'):
    out = [box(x, y, w, h, fill, color, 2)]
    out.append(t(x + w / 2, y + 28, title, title_size, color if color != YEL else NAVY, 700))
    for i, ln in enumerate(lines):
        out.append(t(x + w / 2, y + 52 + i * 20, ln, line_size, MUTE))
    return ''.join(out)


def circ_num(cx, cy, n, color=BLUE, r=16):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}"/>' + t(cx, cy + 6, str(n), 16, '#fff', 700)


F = {}

# Mở đầu: gặp lại Na và Bảo
F['gap-lai'] = fig(svg(640, 270,
    f'<rect width="640" height="270" rx="18" fill="{LIGHT}"/>' + na13(180, 92, 1.15) + bao2(460, 130, 52)
    + bubble(24, 14, 250, 44, ['Tớ lên lớp 8 rồi đấy!'], 150, 64)
    + bubble(350, 14, 266, 44, ['Giờ cậu tự cầm lái nhé, Na.'], 450, 76)
    + t(180, 250, 'Na · 13 tuổi, lớp 8', 15, NAVY, 600) + t(460, 250, 'Bạch Cầu Bảo · người cố vấn', 15, NAVY, 600),
    'Na 13 tuổi và Bạch Cầu Bảo'), 'Na đã lớn. Bảo không còn che chắn thay Na, mà giúp Na tự quyết.')


def _map4():
    cols = [(24, 'Hiểu cỗ máy', BLUE, ['Bài 1 · Miễn phí?', 'Bài 2 · Thuật toán', 'Bài 3 · Bẫy giữ chân']),
            (174, 'Làm chủ bản thân', GREEN, ['Bài 4 · Dấu chân số', 'Bài 5 · So sánh', 'Bài 6 · Ranh giới']),
            (324, 'Tỉnh táo', ORANGE, ['Bài 7 · Kiểm chứng', 'Bài 8 · Lừa đảo', 'Bài 9 · AI']),
            (474, 'Kiến tạo', PURPLE, ['Bài 10 · Lên tiếng', 'Bài 11 · Người tạo', 'Tổng kết · Cam kết'])]
    out = [f'<rect width="640" height="330" rx="18" fill="#fff"/>', box(24, 14, 592, 44, LIGHT, BLUE),
           t(320, 42, 'Từ người dùng bị dẫn dắt → người làm chủ', 17, NAVY, 700)]
    for x, name, col, items in cols:
        out.append(f'<line x1="{x + 71}" y1="58" x2="{x + 71}" y2="76" stroke="{MUTE}" stroke-width="2"/>')
        out.append(box(x, 76, 142, 236, '#fff', col, 2))
        out.append(f'<rect x="{x}" y="76" width="142" height="40" rx="12" fill="{col}"/>')
        out.append(f'<rect x="{x}" y="100" width="142" height="16" fill="{col}"/>')
        out.append(t(x + 71, 102, name, 15, '#fff', 700))
        for i, it in enumerate(items):
            yy = 130 + i * 58
            out.append(box(x + 10, yy, 122, 46, '#f6f8fb', '#dfe5ec', 1.5, 10))
            a, b = it.split(' · ')
            out.append(t(x + 71, yy + 19, a, 12.5, MUTE, 600))
            out.append(t(x + 71, yy + 37, b, 13.5, NAVY, 700))
    return ''.join(out)


F['ban-do'] = fig(svg(640, 330, _map4(), 'Bản đồ 4 phần của khóa học'), 'Bốn phần của khóa: Hiểu cỗ máy → Làm chủ bản thân → Tỉnh táo → Kiến tạo')


def _money_flow():
    out = [f'<rect width="640" height="300" rx="18" fill="{LIGHT}"/>']
    nodes = [(110, 150, 'Em', 'người dùng', BLUE), (320, 60, 'Ứng dụng', '“miễn phí”', NAVY), (530, 150, 'Nhà quảng cáo', 'muốn bán hàng', ORANGE), (320, 240, 'Hồ sơ về em', 'sở thích, thói quen', PURPLE)]
    for x, y, a, b, c in nodes:
        out.append(box(x - 86, y - 32, 172, 64, '#fff', c, 2.5))
        out.append(t(x, y - 4, a, 16, c, 700))
        out.append(t(x, y + 18, b, 13, MUTE))
    out.append(arrow(150, 118, 232, 84, BLUE) + t(150, 82, 'thời gian, chú ý', 13, BLUE, 600))
    out.append(arrow(150, 182, 232, 220, PURPLE) + t(146, 232, 'dữ liệu', 13, PURPLE, 600))
    out.append(arrow(408, 220, 486, 182, PURPLE) + t(496, 222, 'bán chỗ quảng cáo', 13, PURPLE, 600))
    out.append(arrow(486, 118, 408, 84, ORANGE) + t(500, 82, 'trả tiền', 13, ORANGE, 600))
    out.append(t(320, 136, 'Nếu em không trả tiền,', 13.5, NAVY, 700))
    out.append(t(320, 156, 'thời gian và dữ liệu', 13, NAVY))
    out.append(t(320, 174, 'của em là thứ được bán', 13, NAVY))
    return ''.join(out)


F['dong-tien'] = fig(svg(640, 300, _money_flow(), 'Dòng tiền và dữ liệu của một ứng dụng miễn phí'), 'Ứng dụng “miễn phí” kiếm tiền từ thời gian, sự chú ý và dữ liệu của em')


def _loop():
    out = [f'<rect width="640" height="320" rx="18" fill="#fff"/>']
    cx, cy, R = 200, 160, 108
    steps = [('Em xem lâu', 'một video', -90), ('Thuật toán', 'ghi nhận', 0), ('Đề xuất thêm', 'video giống vậy', 90), ('Em xem tiếp', 'vì nó hợp ý', 180)]
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{BLUE}" stroke-width="3" stroke-dasharray="8 6"/>')
    for a, b, ang in steps:
        x, y = cx + R * math.cos(math.radians(ang)), cy + R * math.sin(math.radians(ang))
        out.append(box(x - 62, y - 26, 124, 52, LIGHT, BLUE, 2))
        out.append(t(x, y - 3, a, 14, NAVY, 700) + t(x, y + 16, b, 12.5, MUTE))
    out.append(t(cx, cy + 6, 'vòng lặp', 16, BLUE, 700))
    # bong bóng
    out.append(f'<circle cx="500" cy="150" r="92" fill="#eaf3ff" stroke="{BLUE}" stroke-width="2" opacity=".9"/>')
    out.append(f'<circle cx="470" cy="112" r="16" fill="#fff" opacity=".7"/>')
    out.append(t(500, 140, 'Bong bóng', 17, NAVY, 700) + t(500, 162, 'thông tin', 17, NAVY, 700))
    out.append(t(500, 270, 'Em chỉ còn thấy những gì', 13.5, MUTE) + t(500, 290, 'giống điều em đã thích', 13.5, MUTE))
    return ''.join(out)


F['vong-lap'] = fig(svg(640, 320, _loop(), 'Vòng lặp của thuật toán đề xuất'), 'Vòng lặp đề xuất: càng xem, bảng tin càng giống nhau, cho đến khi em ở trong một bong bóng')


def _traps():
    items = [('Cuộn vô tận', ['Không có điểm', 'dừng tự nhiên'], BLUE, 'scroll'),
             ('Chấm đỏ', ['Kéo em quay lại', 'dù không cần'], RED, 'dot'),
             ('Chuỗi điểm danh', ['Sợ mất chuỗi nên', 'vào mỗi ngày'], ORANGE, 'fire'),
             ('Rương ngẫu nhiên', ['Lúc trúng lúc trượt', 'như trò may rủi'], PURPLE, 'box')]
    out = [f'<rect width="640" height="230" rx="18" fill="{LIGHT}"/>']
    for i, (a, lines, c, ic) in enumerate(items):
        x = 24 + i * 150
        out.append(box(x, 20, 140, 190, '#fff', c, 2))
        cx, cy = x + 70, 66
        if ic == 'scroll':
            out.append(f'<rect x="{cx - 18}" y="{cy - 28}" width="36" height="56" rx="6" fill="none" stroke="{c}" stroke-width="3"/>' + ''.join(f'<line x1="{cx - 10}" y1="{cy - 18 + k * 12}" x2="{cx + 10}" y2="{cy - 18 + k * 12}" stroke="{c}" stroke-width="3"/>' for k in range(4)))
        elif ic == 'dot':
            out.append(f'<rect x="{cx - 22}" y="{cy - 20}" width="40" height="40" rx="10" fill="#dfe5ec"/><circle cx="{cx + 16}" cy="{cy - 18}" r="12" fill="{c}"/>' + t(cx + 16, cy - 13, '9', 13, '#fff', 700))
        elif ic == 'fire':
            out.append(f'<path d="M{cx} {cy - 28} C{cx + 26} {cy - 4} {cx + 18} {cy + 26} {cx} {cy + 26} C{cx - 18} {cy + 26} {cx - 24} {cy} {cx - 6} {cy - 12} C{cx - 4} {cy} {cx + 4} {cy} {cx} {cy - 28} Z" fill="{c}"/>' + t(cx, cy + 16, '30', 13, '#fff', 800))
        else:
            out.append(f'<rect x="{cx - 26}" y="{cy - 10}" width="52" height="34" rx="4" fill="{c}"/><rect x="{cx - 30}" y="{cy - 22}" width="60" height="14" rx="4" fill="#9b7fd0"/>' + t(cx, cy + 14, '?', 18, '#fff', 800))
        out.append(t(cx, 124, a, 14, NAVY, 700))
        for k, ln in enumerate(lines):
            out.append(t(cx, 150 + k * 20, ln, 12.5, MUTE))
    return ''.join(out)


F['bay'] = fig(svg(640, 230, _traps(), 'Bốn cái bẫy giữ chân'), 'Bốn cái bẫy giữ chân phổ biến trong mạng xã hội và game')


def _footprints():
    out = [f'<rect width="640" height="250" rx="18" fill="#fff"/>']
    steps = [('Ảnh đồng phục', 60), ('Bình luận', 180), ('Check-in quán', 300), ('Tên trong ảnh lớp', 420)]
    for i, (lab, x) in enumerate(steps):
        y = 160 - (i % 2) * 40
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="16" ry="24" fill="{BLUE}" opacity=".85" transform="rotate(-15 {x} {y})"/>')
        out.append(f'<ellipse cx="{x + 26}" cy="{y + 20}" rx="12" ry="18" fill="{BLUE}" opacity=".6" transform="rotate(-15 {x + 26} {y + 20})"/>')
        out.append(box(x - 54, y - 80 if i % 2 else y + 44, 124, 30, LIGHT, BLUE, 1.5, 15))
        out.append(t(x + 8, (y - 60) if i % 2 else (y + 64), lab, 13, NAVY, 600))
    out.append(arrow(470, 140, 500, 140, RED))
    out.append(box(496, 64, 124, 150, '#fbe9e7', RED, 2))
    out.append(t(558, 98, 'Người lạ', 15, RED, 700) + t(558, 122, 'ghép lại:', 13, NAVY) + t(558, 146, 'trường, lớp,', 13, NAVY) + t(558, 168, 'nơi em hay đến', 13, NAVY) + t(558, 194, 'giờ em đi học', 13, NAVY))
    return ''.join(out)


F['dau-chan'] = fig(svg(640, 250, _footprints(), 'Dấu chân số ghép lại thành thông tin về em'), 'Mỗi dấu chân nhỏ thì vô hại; ghép lại thì người lạ biết nhiều hơn em nghĩ')


def _stage():
    out = [f'<rect width="640" height="260" rx="18" fill="{LIGHT}"/>']
    out.append(box(24, 20, 284, 220, '#fff', ORANGE, 2))
    out.append(t(166, 50, 'Sân khấu', 17, ORANGE, 700) + t(166, 72, 'thứ được đăng lên', 13, MUTE))
    out.append(f'<rect x="64" y="88" width="204" height="120" rx="10" fill="#fff4e0" stroke="{ORANGE}" stroke-width="1.5"/>')
    out.append(t(166, 126, 'Ảnh đẹp nhất trong 40 tấm', 13.5, NAVY, 600) + t(166, 150, 'Bộ lọc làm mịn da', 13.5, NAVY, 600) + t(166, 174, 'Khoảnh khắc vui nhất', 13.5, NAVY, 600) + t(166, 198, 'trong cả tuần', 13.5, NAVY, 600))
    out.append(box(332, 20, 284, 220, '#fff', '#9db4cc', 2))
    out.append(t(474, 50, 'Hậu trường', 17, NAVY, 700) + t(474, 72, 'thứ không ai đăng', 13, MUTE))
    out.append(t(474, 126, '39 tấm bị xóa', 13.5, MUTE) + t(474, 150, 'Mụn, mệt, điểm kém', 13.5, MUTE) + t(474, 174, 'Những ngày bình thường', 13.5, MUTE) + t(474, 198, 'và cả ngày buồn', 13.5, MUTE))
    return ''.join(out)


F['san-khau'] = fig(svg(640, 260, _stage(), 'Sân khấu và hậu trường'), 'Em đang so hậu trường của mình với sân khấu của người khác')


def _boundary():
    out = [f'<rect width="640" height="336" rx="18" fill="#fff"/>']
    out.append(t(24, 36, 'Câu từ chối giữ thể diện', 16, NAVY, 700, 'start'))
    lines = ['“Thôi, tớ không làm trò này đâu.”', '“Tớ không gửi ảnh kiểu đó, đổi chủ đề đi.”', '“Bố mẹ tớ kiểm tra máy, tớ không dám.”', '“Tớ bận rồi, để lúc khác.”']
    for i, ln in enumerate(lines):
        out.append(box(24, 50 + i * 46, 300, 36, LIGHT, BLUE, 1.5, 18) + t(174, 74 + i * 46, ln, 13, NAVY))
    out.append(box(348, 24, 268, 290, '#fbe9e7', RED, 2.5))
    out.append(t(482, 54, 'Nếu bị dọa tung ảnh', 16, RED, 700))
    steps = ['Không trả tiền, không gửi thêm', 'Chụp màn hình giữ bằng chứng', 'Chặn và báo cáo tài khoản', 'Báo bố mẹ hoặc gọi 111']
    for i, s in enumerate(steps):
        y = 76 + i * 48
        out.append(circ_num(378, y + 16, i + 1, RED, 14) + t(400, y + 21, s, 13.5, NAVY, 600, 'start'))
    out.append(t(482, 298, 'Không phải lỗi của em', 14, RED, 800))
    out.append(t(174, 270, 'Bạn thật sẽ tôn trọng', 14, GREEN, 700) + t(174, 292, 'câu trả lời “không”', 14, GREEN, 700))
    return ''.join(out)


F['ranh-gioi'] = fig(svg(640, 336, _boundary(), 'Câu từ chối và 4 bước khi bị đe dọa'), 'Từ chối mà không mất bạn, và 4 bước khi bị đe dọa tung ảnh')


def _lateral():
    out = [f'<rect width="640" height="250" rx="18" fill="{LIGHT}"/>']
    out.append(box(24, 30, 170, 190, '#fff', RED, 2) + t(109, 58, 'Đọc dọc', 16, RED, 700))
    for i in range(5):
        out.append(f'<rect x="48" y="{74 + i * 26}" width="122" height="14" rx="4" fill="#f3c7c2"/>')
    out.append(t(109, 210, 'chỉ tin trang đang mở', 12.5, MUTE))
    out.append(t(214, 130, '→', 28, MUTE, 700))
    out.append(box(246, 30, 370, 190, '#fff', GREEN, 2) + t(431, 58, 'Đọc ngang (cách nhà báo làm)', 16, '#1e6b3e', 700))
    tabs = [('Ai đứng sau trang này?', 76), ('Báo chính thống nói gì?', 112), ('Ảnh xuất hiện lần đầu ở đâu?', 148), ('Ngày đăng có khớp sự việc?', 184)]
    for lab, y in tabs:
        out.append(f'<rect x="268" y="{y - 16}" width="22" height="22" rx="4" fill="{GREEN}"/>' + t(302, y, lab, 13.5, NAVY, 600, 'start'))
    return ''.join(out)


F['doc-ngang'] = fig(svg(640, 250, _lateral(), 'Đọc dọc và đọc ngang'), 'Đọc ngang: mở thêm tab để kiểm tra về nguồn tin, thay vì chỉ đọc kỹ trang đang mở')


def _scam_script():
    steps = [('Mồi', 'quà, việc nhẹ lương cao,', 'acc game giá rẻ', BLUE), ('Tạo tin tưởng', 'giả làm bạn, shop uy tín,', 'công an, ngân hàng', TEAL),
             ('Hối thúc', '“chỉ hôm nay”,', '“sắp bị bắt”', ORANGE), ('Lấy', 'tiền, mã OTP,', 'tài khoản, ảnh', RED)]
    out = [f'<rect width="640" height="200" rx="18" fill="#fff"/>']
    for i, (a, b, c, col) in enumerate(steps):
        x = 24 + i * 152
        out.append(f'<path d="M{x} 40 h126 l20 50 l-20 50 h-126 l20 -50 Z" fill="{col}" opacity=".92"/>' if i else f'<path d="M{x} 40 h126 l20 50 l-20 50 h-126 Z" fill="{col}" opacity=".92"/>')
        out.append(t(x + 74, 84, a, 16, '#fff', 800) + t(x + 74, 104, f'Bước {i + 1}', 12, '#fff', 600))
        out.append(t(x + 74, 164, b, 12.5, MUTE) + t(x + 74, 182, c, 12.5, MUTE))
    return ''.join(out)


F['kich-ban'] = fig(svg(640, 200, _scam_script(), 'Kịch bản chung của lừa đảo'), 'Chiêu nào cũng đi qua 4 bước. Nhận ra bước 3 “hối thúc” là lúc phải dừng lại.')


def _ai_zones():
    zones = [('Học thật', GREEN, ['Nhờ giải thích lại', 'Đố em câu hỏi', 'Kiểm tra bài em đã làm']),
             ('Gian lận', YEL, ['Chép lời giải nộp bài', 'Nhờ viết hộ cả bài văn', 'Không tự hiểu']),
             ('Nguy hiểm', RED, ['Gửi ảnh, mật khẩu', 'Coi AI là bạn thân', 'Làm theo, không hỏi ai'])]
    out = [f'<rect width="640" height="230" rx="18" fill="{LIGHT}"/>']
    for i, (a, col, lines) in enumerate(zones):
        x = 24 + i * 200
        out.append(box(x, 20, 192, 190, '#fff', col, 2.5))
        out.append(f'<rect x="{x}" y="20" width="192" height="44" rx="12" fill="{col}"/><rect x="{x}" y="44" width="192" height="20" fill="{col}"/>')
        out.append(t(x + 96, 49, a, 17, '#fff' if col != YEL else NAVY, 800))
        for k, ln in enumerate(lines):
            out.append(t(x + 96, 98 + k * 32, ln, 13.5, NAVY))
    return ''.join(out)


F['ai'] = fig(svg(640, 230, _ai_zones(), 'Ba vùng khi dùng AI'), 'Ba vùng khi dùng AI: học thật, gian lận và nguy hiểm')


def _bystander():
    items = [('Trực tiếp', '“Thôi đi, không vui đâu.”'), ('Đánh lạc hướng', 'Đổi chủ đề, rủ làm việc khác'),
             ('Nhờ người lớn', 'Chụp màn hình, báo thầy cô'), ('Hỏi thăm sau', 'Nhắn riêng: “Cậu ổn không?”')]
    out = [f'<rect width="640" height="230" rx="18" fill="#fff"/>']
    for i, (a, b) in enumerate(items):
        x, y = 24 + (i % 2) * 300, 20 + (i // 2) * 100
        out.append(box(x, y, 292, 88, LIGHT, BLUE, 2))
        out.append(circ_num(x + 34, y + 44, i + 1, BLUE, 18))
        out.append(t(x + 64, y + 38, a, 16, NAVY, 700, 'start') + t(x + 64, y + 62, b, 13, MUTE, 400, 'start'))
    return ''.join(out)


F['nguoi-dung-xem'] = fig(svg(640, 230, _bystander(), 'Bốn cách người đứng xem có thể giúp'), 'Bốn cách lên tiếng. Em chọn cách hợp với mình, cách nào cũng tốt hơn im lặng.')


def _creator():
    out = [f'<rect width="640" height="250" rx="18" fill="{LIGHT}"/>', phone(40, 14, 160, 222)]
    out.append(f'<rect x="62" y="56" width="116" height="80" rx="6" fill="#bcdcff"/>')
    out.append(t(120, 102, 'Ảnh tự chụp', 12, NAVY, 600))
    out.append(t(120, 158, 'Mẹo nhận ra', 12, NAVY, 700) + t(120, 176, 'tin nhắn lừa đảo', 12, NAVY, 700))
    checks = [('Có ích cho người xem?', True), ('Ảnh, nhạc do em làm hoặc được phép dùng?', True), ('Không lộ thông tin cá nhân của ai?', True),
              ('Không chế giễu ai?', True), ('Bố mẹ đã xem trước khi đăng?', True)]
    for i, (lab, _) in enumerate(checks):
        y = 46 + i * 40
        out.append(f'<rect x="232" y="{y - 16}" width="22" height="22" rx="5" fill="{GREEN}"/>' + f'<path d="M237 {y - 5} l5 5 l9 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
        out.append(t(266, y, lab, 14, NAVY, 600, 'start'))
    return ''.join(out)


F['nguoi-tao'] = fig(svg(640, 250, _creator(), 'Bảng kiểm trước khi đăng'), 'Bảng kiểm 5 câu trước khi đăng một nội dung của em')


def _contract():
    out = [f'<rect width="640" height="290" rx="18" fill="{LIGHT}"/>', box(120, 16, 400, 258, '#fffdf7', ORANGE, 2, 8)]
    out.append(t(320, 50, 'Bản cam kết số của gia đình', 17, NAVY, 800))
    rows = ['Giờ cất máy buổi tối: ......', 'Ứng dụng em được dùng: ......', 'Khi gặp chuyện, em sẽ: ......', 'Bố mẹ hứa: nghe hết, không phạt vì em đã kể', 'Xem lại bản này sau: 3 tháng']
    for i, r in enumerate(rows):
        out.append(t(144, 90 + i * 30, r, 13.5, NAVY, 400, 'start'))
    out.append(f'<line x1="150" y1="250" x2="290" y2="250" stroke="{MUTE}"/><line x1="350" y1="250" x2="490" y2="250" stroke="{MUTE}"/>')
    out.append(t(220, 266, 'Chữ ký của em', 12, MUTE) + t(420, 266, 'Chữ ký bố mẹ', 12, MUTE))
    return ''.join(out)


F['cam-ket'] = fig(svg(640, 290, _contract(), 'Mẫu bản cam kết số của gia đình'), 'Mẫu bản cam kết: em và bố mẹ cùng viết, cùng ký, cùng xem lại')


# ---------- Khối nội dung ----------
def tsum(text, items):
    return '<div class="tsum"><div class="tsum-l">Học xong bài này, em sẽ</div><p>' + text + '</p><ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul></div>'


def card(n, title, inner, extra=''):
    return f'<section class="tcard{extra}"><h4><span class="tn">{n}</span>{title}</h4>{inner}</section>'


def ul(items):
    return '<ul class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def ol(items):
    return '<ol class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


def story(text):
    return f'<div class="card hmds-story"><div class="lbl">Tình huống của Na</div><p>{text}</p></div>'


def ages(basic, ext):
    return f'<div class="age"><b>Em 12–13 tuổi:</b> {basic}</div><div class="age"><b>Em 14–15 tuổi làm thêm:</b> {ext}</div>'


def rule(example):
    return f'<div class="card goal hmds-chant"><div class="lbl">Luật của em</div><p>{example}</p></div><p class="hmds-note">Đây là một ví dụ. Em tự viết luật của riêng mình vào vở; ở bài Tổng kết em sẽ gom các luật lại thành Bản cam kết số.</p>'


def talk(q):
    return f'<div class="card think"><div class="lbl">Nói chuyện với bố mẹ</div><p>{q}</p></div>'


def quiz(items, title='Tình huống luyện tập'):
    inner = '<p>Tự trả lời “Em sẽ làm gì?” trước, rồi mới bấm xem gợi ý.</p>'
    for i, (q, a) in enumerate(items, 1):
        inner += f'<div class="hmds-q"><p><b>Tình huống {i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p>{a}</p></details></div>'
    return f'<section class="tcard tprac"><h4><span class="tn">★</span>{title}</h4>{inner}</section>'


L = {}

L['tongquan'] = {
    'title': 'Mở đầu · Em đang sống trong hai thế giới',
    'sub': 'Na đã lên lớp 8. Lần này Bảo không che chắn thay Na nữa, mà giúp Na tự cầm lái.',
    'html': tsum('Em biết khóa học sẽ giúp gì và bắt đầu tự quan sát thói quen số của mình.', [
        'Biết 4 phần của khóa và cách học.', 'Ghi nhật ký 3 ngày dùng màn hình.', 'Tự hỏi: Mình đang làm chủ, hay đang bị dẫn đi?'])
    + F['gap-lai']
    + card(1, 'Hai thế giới, một con người',
           '<p>Mỗi ngày em sống ở hai nơi: ngoài đời (trường, nhà, bạn bè) và trên mạng (nhóm chat, video, game). Ở thế giới thứ hai, có rất nhiều thứ được thiết kế để <b>quyết định thay em</b>: Xem gì tiếp theo, mua gì, tin gì, lướt đến bao giờ.</p>'
           '<p>“Làm chủ thế giới số” không có nghĩa là bỏ mạng xã hội hay không chơi game. Nó có nghĩa là <b>em hiểu cỗ máy chạy thế nào</b>, để em là người quyết định, chứ không phải ứng dụng.</p>')
    + F['ban-do']
    + card(2, 'Cách học khóa này',
           ol(['Đọc tình huống của Na và tự đoán: Nếu là em, em làm gì?', 'Đọc phần “Cỗ máy hoạt động thế nào”: hiểu vì sao, chứ không chỉ nhớ “đừng làm”.',
               'Làm “Thí nghiệm của em” ngay trên điện thoại hoặc giấy.', 'Làm các tình huống luyện tập, tự trả lời trước rồi mới xem gợi ý.',
               'Viết một “Luật của em” vào vở. Cuối khóa em sẽ có cả bộ luật do chính em đặt ra.']))
    + card(3, 'Thí nghiệm của em: Nhật ký 3 ngày',
           '<p>Trong 3 ngày, mỗi tối em ghi: Hôm nay em dùng màn hình khoảng bao lâu? Ứng dụng nào nhiều nhất? Lúc nào em mở máy mà không định mở? Sau khi lướt em thấy vui hơn hay mệt hơn?</p>'
           '<p>Có thể xem số giờ trong phần cài đặt “Thời gian sử dụng” của điện thoại (nhờ bố mẹ chỉ nếu máy do bố mẹ quản lý).</p>')
    + '<div class="card warn"><div class="lbl">Nhắc lại từ Hệ miễn dịch số</div><p>Gặp chuyện làm em sợ hoặc khó chịu: <b>Dừng – Thở – Kể</b>. Bị lừa hay bị đe dọa <b>không phải lỗi của em</b>. Khi cần giúp gấp mà không có người lớn bên cạnh: Gọi <b>111</b> (Tổng đài quốc gia bảo vệ trẻ em, miễn phí).</p></div>'
    + talk('Kể cho bố mẹ kết quả nhật ký 3 ngày. Hỏi bố mẹ: “Theo bố mẹ, con đang làm chủ hay đang bị dẫn đi?”'),
}

L['bai1'] = {
    'title': 'Bài 1 · “Miễn phí” thì ai trả tiền?',
    'sub': 'Hiểu cách mạng xã hội, game và video kiếm tiền từ em',
    'html': tsum('Em hiểu vì sao nhiều ứng dụng miễn phí mà công ty vẫn giàu.', [
        'Vẽ được dòng tiền và dữ liệu của một ứng dụng.', 'Biết dữ liệu của em được dùng để làm gì.', 'Nhận ra quảng cáo đội lốt nội dung.'])
    + story('Na hỏi Bảo: “Sao TikTok, YouTube, game này miễn phí hết mà công ty vẫn giàu thế?”. Bảo cười: “Vì cậu đang trả bằng thứ khác đấy. Đoán xem là gì?”')
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Ứng dụng “miễn phí” bán <b>chỗ quảng cáo</b> cho các công ty. Em xem càng lâu, ứng dụng càng bán được nhiều quảng cáo.',
               'Để quảng cáo trúng đích, ứng dụng xây <b>hồ sơ về em</b>: Em xem gì, dừng lại bao lâu, thích gì, ở đâu, mấy giờ hay online.',
               'Vì vậy <b>thời gian, sự chú ý và dữ liệu của em</b> chính là thứ được bán.',
               'Nhiều quảng cáo không ghi là quảng cáo: Người nổi tiếng “vô tình” dùng một sản phẩm, video “review” được trả tiền, game tặng quà để em nạp tiền.']))
    + F['dong-tien']
    + card(2, 'Thí nghiệm của em',
           ol(['Chọn ứng dụng em dùng nhiều nhất. Vẽ lại sơ đồ dòng tiền như hình trên cho ứng dụng đó.',
               'Lướt 10 phút và đếm: Có bao nhiêu quảng cáo? Bao nhiêu nội dung đang bán hàng mà không nói thẳng?'])
           + ages('Vẽ sơ đồ và đếm quảng cáo.', 'Vào phần cài đặt quảng cáo của một ứng dụng (nếu có) để xem ứng dụng đoán em thích gì. Đoán có đúng không?'))
    + quiz([('Một game tặng em 100 kim cương miễn phí mỗi ngày nếu xem 3 quảng cáo.', 'Không có gì sai, nhưng em đang trả bằng thời gian. Hãy tự hỏi: 3 quảng cáo mỗi ngày đáng không? Và đừng để “quà” kéo em vào nạp tiền.'),
            ('Một người nổi tiếng khen một loại nước uống trong video thường ngày.', 'Có thể là quảng cáo được trả tiền. Tìm chữ “tài trợ”, “quảng cáo” hoặc hỏi: Người này có lợi gì khi khen?'),
            ('Bạn nói: “Mạng xã hội miễn phí, mình chẳng mất gì.”', 'Em mất thời gian, sự chú ý và dữ liệu. Không phải lúc nào cũng xấu, nhưng em nên biết mình đang trả bằng gì.')])
    + rule('“Trước khi mở một ứng dụng, tớ tự hỏi: Mình mở để làm gì?”')
    + talk('Hỏi bố mẹ: “Bố mẹ có hay thấy quảng cáo đúng thứ vừa nói chuyện không? Bố mẹ nghĩ vì sao?”'),
}

L['bai2'] = {
    'title': 'Bài 2 · Thuật toán và bong bóng thông tin',
    'sub': 'Vì sao bảng tin của em khác hẳn của bạn?',
    'html': tsum('Em hiểu thuật toán đề xuất và biết tự “huấn luyện lại” bảng tin.', [
        'Giải thích được vòng lặp đề xuất.', 'Nhận ra mình đang ở trong bong bóng thông tin.', 'Làm thí nghiệm 5 ngày điều chỉnh bảng tin.'])
    + story('Na và bạn thân Mai cùng mở TikTok. Bảng tin của Na toàn video trang điểm và nhảy; của Mai toàn mèo và bóng đá. Mai nói: “Sao cậu toàn xem mấy cái đó thế?”. Na ngớ ra: “Tớ có chọn đâu, nó tự hiện mà.”')
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['<b>Thuật toán đề xuất</b> là chương trình chọn video tiếp theo cho em. Mục tiêu của nó: Giữ em xem lâu nhất có thể.',
               'Nó học từ mọi hành động nhỏ: Em dừng lại 3 giây, xem lại, bấm thích, chia sẻ, kể cả lướt qua thật nhanh.',
               'Em xem gì, nó đưa thêm thứ giống vậy. Lâu dần em chỉ còn thấy một kiểu nội dung: Đó là <b>bong bóng thông tin</b>.',
               'Trong bong bóng, em dễ nghĩ “ai cũng nghĩ giống mình” hoặc “ai cũng đẹp, cũng giàu hơn mình”, dù thật ra không phải.']))
    + F['vong-lap']
    + card(2, 'Thí nghiệm của em: Huấn luyện lại bảng tin trong 5 ngày',
           ol(['Chọn một mục tiêu, ví dụ: Thêm video học tiếng Anh, khoa học, thể thao.',
               'Trong 5 ngày: Tìm kiếm chủ đề đó, xem hết các video em muốn thấy nhiều hơn; bấm “Không quan tâm” với video em không muốn.',
               'Ngày thứ 5, chụp màn hình bảng tin và so với ngày đầu.'])
           + ages('Làm thí nghiệm trên một ứng dụng có tài khoản do bố mẹ quản lý.', 'So sánh bảng tin của em với của một người nhà. Hai bảng tin khác nhau ở đâu? Vì sao?'))
    + quiz([('Em xem vài video giảm cân, giờ bảng tin toàn video ăn kiêng và thân hình “chuẩn”.', 'Đó là vòng lặp. Bấm “Không quan tâm”, tìm nội dung khác, và nhớ rằng bảng tin không phản ánh người thật ngoài đời. Nếu em thấy buồn về cơ thể mình, hãy kể với người lớn.'),
            ('Bạn khẳng định “trên mạng ai cũng nói thế” để chứng minh một điều là đúng.', 'Có thể chỉ là bảng tin của bạn ấy. Bảng tin của mỗi người khác nhau, nên nhiều người nói chưa chắc là đúng.'),
            ('Em muốn bớt xem video vô bổ nhưng không muốn xóa ứng dụng.', 'Huấn luyện lại bảng tin, bỏ theo dõi các kênh không muốn thấy và đặt giới hạn thời gian.')])
    + rule('“Bảng tin của tớ, tớ huấn luyện. Thấy thứ không muốn xem thì bấm Không quan tâm.”')
    + talk('Cho bố mẹ xem bảng tin trước và sau 5 ngày. Hỏi: “Bảng tin của bố mẹ đang nghiêng về chủ đề gì?”'),
}

L['bai3'] = {
    'title': 'Bài 3 · Những cái bẫy giữ chân',
    'sub': 'Khó dừng không phải vì em yếu đuối, mà vì có người thiết kế như vậy',
    'html': tsum('Em nhận ra các bẫy giữ chân và tự cài đặt lại điện thoại.', [
        'Gọi tên 4 bẫy giữ chân.', 'Hiểu vì sao não tuổi teen dễ bị cuốn.', 'Tự cài đặt lại thông báo, giới hạn thời gian.'])
    + story('Na mở game định chơi “một trận thôi”. Chuỗi điểm danh 29 ngày sắp lên 30, có rương quà ngẫu nhiên đang chờ, chấm đỏ báo bạn bè vừa online. Ngẩng lên đã hơn 1 tiếng. Bảo nói: “Cậu vừa đi qua 4 cái bẫy liền đấy.”')
    + F['bay']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Não của mọi người đều thích <b>phần thưởng bất ngờ</b>: Lúc có lúc không thì càng muốn thử tiếp. Rương quà ngẫu nhiên và việc lướt video đều dùng cơ chế này.',
               'Ở tuổi em, phần não tìm phần thưởng rất mạnh, còn phần não “phanh lại” đang lớn dần đến tận đầu tuổi 20. Vì vậy <b>đừng chỉ trông vào ý chí</b>; hãy sắp xếp lại môi trường.',
               'Rương quà, vòng quay may mắn bằng tiền thật có cơ chế giống trò may rủi. Mỗi lần nạp tiền để “thử vận may” là em đang bị dắt mũi.']))
    + card(2, 'Thí nghiệm của em: Săn bẫy và cài lại điện thoại',
           ol(['Mở 3 ứng dụng em dùng nhiều nhất. Mỗi ứng dụng có những bẫy nào trong 4 bẫy trên?',
               'Tắt thông báo của mọi ứng dụng không phải tin nhắn từ người thật.', 'Đặt giới hạn thời gian cho ứng dụng tốn giờ nhất.',
               'Bật chế độ ngủ và để điện thoại ngoài phòng ngủ.'])
           + ages('Làm cùng bố mẹ bước 2–4.', 'Tự tính: Nếu mỗi ngày lướt 2 giờ thì một năm là bao nhiêu ngày? Em muốn dùng số ngày đó vào việc gì khác?'))
    + quiz([('Chuỗi điểm danh 99 ngày sắp mất vì tối nay em phải ôn thi.', 'Mất chuỗi là đúng ý cái bẫy muốn em sợ. Bài thi và giấc ngủ quan trọng hơn. Chuỗi mới có thể bắt đầu lại.'),
            ('Game có “gói may mắn” 20.000 đồng, mở ra có thể trúng skin hiếm.', 'Đây là cơ chế may rủi. Không nạp tiền để “thử vận may”, và không dùng tiền hay tài khoản của bố mẹ khi chưa xin phép.'),
            ('Em đặt giới hạn 1 giờ nhưng cứ bấm “Thêm 15 phút”.', 'Nhờ bố mẹ đặt mật khẩu cho giới hạn, hoặc để máy ra phòng khác khi hết giờ. Thay đổi môi trường dễ hơn cố gắng bằng ý chí.')])
    + rule('“Tớ tắt hết thông báo không đến từ người thật. Hết giờ thì máy ra ngoài phòng.”')
    + talk('Hỏi bố mẹ: “Ứng dụng nào làm bố mẹ khó dừng nhất?”. Cả nhà cùng tắt bớt thông báo.'),
}

L['bai4'] = {
    'title': 'Bài 4 · Dấu chân số và danh tính',
    'sub': 'Người lạ tìm được gì về em trong 10 phút?',
    'html': tsum('Em biết dấu chân số của mình và tự cài đặt quyền riêng tư.', [
        'Hiểu dấu chân số ghép lại nguy hiểm thế nào.', 'Kiểm tra và cài chế độ riêng tư cho tài khoản.', 'Biết quy định về tài khoản của người dưới 16 tuổi.'])
    + story('Một bạn lạ nhắn cho Na: “Cậu học lớp 8A trường cạnh chợ đúng không? Chiều thứ Năm cậu hay ở quán trà sữa đầu ngõ nhỉ.” Na chưa từng kể. Bảo lặng lẽ mở lại các bài Na đã đăng.')
    + F['dau-chan']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['<b>Dấu chân số</b> là mọi thứ em để lại trên mạng: Ảnh, bình luận, lượt thích, tên trong ảnh của bạn, check-in.',
               'Từng mẩu thì vô hại; ghép lại thì người lạ biết trường, lớp, nơi em hay đến và giờ giấc của em.',
               'Đã đăng lên thì <b>rất khó xóa hẳn</b>: Người khác có thể đã chụp màn hình hoặc tải về.',
               'Theo quy định hiện hành, tài khoản mạng xã hội và game của người dưới 16 tuổi do <b>cha mẹ đăng ký bằng thông tin của cha mẹ</b> và cùng giám sát. Điều này không có nghĩa là cấm em dùng, mà là bố mẹ cùng chịu trách nhiệm với em. Khai gian tuổi để đăng ký tài khoản game có thể bị xử phạt.']))
    + card(2, 'Thí nghiệm của em: Tự tìm kiếm chính mình',
           ol(['Cùng bố mẹ, tìm tên đầy đủ của em trên Google và trên mạng xã hội. Ghi lại những gì tìm được.',
               'Mở cài đặt quyền riêng tư của tài khoản: Ai xem được bài đăng? Ai nhắn tin được cho em? Có tắt vị trí chưa?',
               'Xóa hoặc ẩn những bài làm lộ trường, nhà, giờ giấc.'])
           + ages('Làm cùng bố mẹ trên tài khoản do bố mẹ quản lý.', 'Tìm hiểu: Nếu muốn một trang web xóa thông tin của mình, em và bố mẹ làm thế nào?'))
    + quiz([('Bạn muốn đăng ảnh cả lớp có tên từng người và tên trường.', 'Nhắc bạn bỏ tên và logo trường, hoặc chỉ đăng ở chế độ riêng tư. Đăng ảnh người khác cũng nên hỏi họ trước.'),
            ('Em muốn tự lập tài khoản mạng xã hội, khai 18 tuổi cho nhanh.', 'Không khai gian tuổi. Nhờ bố mẹ đăng ký và cùng cài đặt riêng tư; như vậy em được bảo vệ tốt hơn.'),
            ('Một người lạ biết lịch đi học của em.', 'Không trả lời, chụp màn hình, chặn và kể ngay với bố mẹ. Cùng bố mẹ xem lại các bài đã đăng.')])
    + rule('“Trước khi đăng, tớ hỏi: Ảnh này lộ trường, nhà hay giờ giấc của ai không?”')
    + talk('Hỏi bố mẹ: “Bố mẹ có đăng ảnh con lên mạng không? Lần sau bố mẹ hỏi con trước nhé?”'),
}

L['bai5'] = {
    'title': 'Bài 5 · So sánh, bộ lọc và giá trị bản thân',
    'sub': 'Vì sao lướt mạng xong lại thấy mình kém?',
    'html': tsum('Em nhận ra bẫy so sánh và biết giá trị của mình không nằm ở lượt thích.', [
        'Phân biệt “sân khấu” và “hậu trường”.', 'Nhận ra bộ lọc và ảnh chỉnh sửa.', 'Viết được danh sách điểm mạnh không liên quan lượt thích.'])
    + story('Na đăng ảnh đi chơi, được 12 lượt thích. Mai đăng ảnh tương tự được 80. Cả tối Na mở ra xem lại, rồi xóa ảnh. Bảo hỏi: “Ảnh ấy làm cậu vui lúc chụp mà, sao giờ lại xóa?”')
    + F['san-khau']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Trên mạng, mọi người đăng <b>sân khấu</b>: Tấm đẹp nhất trong 40 tấm, có bộ lọc, lúc vui nhất. Ai cũng có <b>hậu trường</b> không đăng.',
               'Lượt thích phụ thuộc giờ đăng, số người theo dõi và thuật toán, không đo giá trị của em.',
               'Ở tuổi em, ai cũng đang tìm “mình là ai”, nên rất dễ so sánh. Thấy buồn sau khi lướt là dấu hiệu nên nghỉ, không phải dấu hiệu em kém.',
               'Nếu nỗi buồn về ngoại hình, ăn uống hay bản thân kéo dài, hãy nói với bố mẹ, thầy cô hoặc người lớn em tin. Đó là việc mạnh mẽ.']))
    + card(2, 'Thí nghiệm của em',
           ol(['Chụp một ảnh rồi thử 3 bộ lọc. Ảnh thay đổi ở đâu? Người xem có biết không?',
               'Viết 5 điểm mạnh của em không liên quan đến mạng: Ví dụ kiên trì, vẽ đẹp, tốt bụng với em nhỏ.',
               'Trong 3 ngày, ẩn số lượt thích (nếu ứng dụng cho phép) và ghi lại cảm giác.'])
           + ages('Làm bước 1 và 2.', 'Tìm 2 người nổi tiếng từng kể về hậu trường hoặc ảnh chỉnh sửa của họ. Em nghĩ gì?'))
    + quiz([('Em thấy mình xấu khi so với các bạn trên mạng.', 'Em đang so hậu trường của mình với sân khấu của người khác. Nghỉ lướt một lúc, đọc lại danh sách điểm mạnh và kể với người em tin.'),
            ('Bạn rủ dùng ứng dụng chỉnh mặt thật “ảo” để đăng.', 'Có thể chơi cho vui, nhưng nhớ rằng ảnh chỉnh sửa làm người xem (và chính em) nghĩ đó là bình thường.'),
            ('Một bài đăng của em bị ít lượt thích và có bình luận chê.', 'Lượt thích không đo giá trị của em. Bình luận ác ý thì xóa, chặn, và kể với người lớn nếu lặp lại.')])
    + rule('“Tớ không so hậu trường của mình với sân khấu của người khác.”')
    + talk('Hỏi bố mẹ: “Ngày xưa bố mẹ có hay so sánh mình với bạn bè không? Bố mẹ vượt qua thế nào?”'),
}

L['bai6'] = {
    'title': 'Bài 6 · Áp lực nhóm và ranh giới của em',
    'sub': 'Từ chối trend, thử thách, lời xin ảnh mà không mất bạn',
    'html': tsum('Em biết đặt ranh giới, nói “không” mà vẫn giữ được bạn, và biết làm gì khi bị đe dọa.', [
        'Thuộc 4 câu từ chối giữ thể diện.', 'Nhận ra khi nào một lời đề nghị vượt ranh giới.', 'Biết 4 bước khi bị đe dọa tung ảnh.'])
    + story('Nhóm chat rủ cả lớp làm một thử thách quay video nguy hiểm. Một bạn quen trên mạng thì cứ khen Na xinh, rồi xin “một tấm ảnh riêng thôi, không ai biết đâu”. Na thấy khó chịu nhưng sợ bị cho là “nhát”.')
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Áp lực nhóm mạnh nhất khi có nhiều người xem. Kẻ xấu biết điều này nên hay rủ trong nhóm đông.',
               '<b>Ranh giới</b> là điều em không làm, dù ai rủ. Người tôn trọng em sẽ chấp nhận câu “không”.',
               'Lời khen dồn dập, quà, rồi xin ảnh riêng tư, rồi dặn giữ bí mật là một kịch bản dụ dỗ quen thuộc. Người lạ trên mạng có thể giả làm bạn cùng tuổi.',
               'Nếu ai đó đe dọa tung ảnh để đòi tiền hoặc đòi thêm ảnh: <b>Không phải lỗi của em</b>, và em <b>không phải một mình xử lý</b>.']))
    + F['ranh-gioi']
    + card(2, 'Thí nghiệm của em',
           ol(['Viết ra 3 ranh giới của riêng em (ví dụ: Không gửi ảnh riêng tư, không làm thử thách nguy hiểm, không chia sẻ ảnh chế bạn).',
               'Đóng vai với một người nhà: Người kia rủ, em dùng câu từ chối. Đổi vai.'])
           + ages('Làm cả hai bước.', 'Tìm hiểu một vụ thử thách nguy hiểm trên mạng đã được báo chí đưa tin (nhờ bố mẹ chọn bài báo). Vì sao nhiều người vẫn làm theo?'))
    + quiz([('Cả nhóm làm thử thách nhịn ăn 2 ngày rồi đăng ảnh.', 'Thử thách làm hại sức khỏe thì không làm, dù cả nhóm làm. Dùng câu từ chối và kể với người lớn.'),
            ('Bạn mạng xin ảnh riêng tư và nói “không ai biết đâu”.', 'Từ chối, dừng trò chuyện, chặn và kể với bố mẹ. Ảnh đã gửi đi thì em không kiểm soát được nữa.'),
            ('Có người dọa tung ảnh nếu em không chuyển tiền.', 'Không trả tiền, không gửi thêm gì. Chụp màn hình, chặn, báo bố mẹ hoặc gọi 111. Không phải lỗi của em.')])
    + rule('“Ranh giới của tớ không đổi theo số người đang xem.”')
    + talk('Hỏi bố mẹ: “Nếu con lỡ gửi một thứ không nên gửi, bố mẹ sẽ giúp con thế nào?”. Nhắc bố mẹ lời hứa: Nghe hết, không phạt vì con đã kể.'),
}

L['bai7'] = {
    'title': 'Bài 7 · Kiểm chứng như nhà báo',
    'sub': 'Làm sao biết một tin, một ảnh, một video là thật?',
    'html': tsum('Em biết kiểm chứng thông tin bằng cách đọc ngang và tìm nguồn gốc ảnh.', [
        'Dùng được cách đọc ngang.', 'Biết tìm nguồn gốc một bức ảnh.', 'Nhận ra dấu hiệu video, giọng nói giả bằng AI.'])
    + story('Nhóm lớp lan truyền tin “Trường sắp cho nghỉ học 1 tuần vì dịch”, kèm ảnh một văn bản có dấu đỏ. Cả lớp reo hò. Na định chuyển tiếp cho nhóm bạn khác thì Bảo hỏi: “Văn bản này ở đâu ra?”')
    + F['doc-ngang']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Tin giả thường đánh vào cảm xúc mạnh: Vui sướng, sợ hãi, tức giận. Cảm xúc càng mạnh, càng cần chậm lại.',
               'Nhà báo kiểm chứng bằng <b>đọc ngang</b>: Mở tab mới để tìm xem trang tin này là ai và các nguồn chính thống nói gì.',
               'Ảnh cũ thường bị dùng lại cho sự kiện mới. <b>Tìm kiếm ngược bằng hình ảnh</b> (Google Ống kính) giúp biết ảnh xuất hiện lần đầu khi nào.',
               'AI có thể làm giả ảnh, video và giọng nói. Dấu hiệu: Miệng không khớp tiếng, ánh sáng lạ, chữ méo, không có nguồn đáng tin nào khác đưa tin.']))
    + card(2, 'Thí nghiệm của em: Bảng kiểm 5 bước',
           ol(['Dừng lại: Tin này làm mình thấy gì?', 'Ai đăng? Tài khoản đó có thật, có lâu năm không?', 'Đọc ngang: Báo chính thống hoặc trang của trường, cơ quan nhà nước nói gì?',
               'Tìm nguồn gốc ảnh bằng tìm kiếm ngược.', 'Kết luận: Đúng, sai hay chưa rõ. Chưa rõ thì chưa chia sẻ.'])
           + ages('Dùng bảng kiểm với 3 tin bố mẹ chọn giúp.', 'Tự tìm một tin đang lan truyền và viết báo cáo kiểm chứng ngắn 5 câu.'))
    + quiz([('Ảnh văn bản “nghỉ học 1 tuần” có dấu đỏ.', 'Kiểm tra trên trang chính thức của trường hoặc hỏi thầy cô chủ nhiệm. Chưa rõ thì không chuyển tiếp.'),
            ('Video một người nổi tiếng kêu gọi tham gia “đầu tư” để nhận quà.', 'Rất có thể là video giả bằng AI. Tìm trên trang chính thức của người đó; không bấm link, không chuyển tiền.'),
            ('Ảnh lũ lụt rất thật kèm chú thích “sáng nay ở quê mình”.', 'Tìm kiếm ngược ảnh: Có thể là ảnh cũ ở nơi khác. Xem báo địa phương trước khi tin.')])
    + rule('“Tin làm tớ cảm xúc mạnh là tin tớ kiểm tra kỹ nhất. Chưa rõ thì chưa chia sẻ.”')
    + talk('Cùng bố mẹ kiểm chứng một tin bố mẹ vừa nhận trên Zalo bằng bảng kiểm 5 bước.'),
}

L['bai8'] = {
    'title': 'Bài 8 · Lừa đảo nhắm vào tuổi teen',
    'sub': 'Chiêu nào cũng có chung một kịch bản',
    'html': tsum('Em nhận ra kịch bản chung của lừa đảo và biết dừng đúng lúc.', [
        'Thuộc 4 bước của kịch bản lừa đảo.', 'Nhận ra 5 kiểu lừa đảo hay nhắm vào học sinh.', 'Cùng gia đình đặt mật mã kiểm tra.'])
    + story('Na tìm mua tài khoản game giá rẻ trong một nhóm. Người bán đòi chuyển trước “để giữ acc, hôm nay giảm 50%”. Cùng lúc, có người gọi tự xưng công an, nói số điện thoại của mẹ Na liên quan đến một vụ án và yêu cầu Na giữ bí mật.')
    + F['kich-ban']
    + card(1, 'Năm kiểu lừa đảo hay gặp',
           ol(['<b>Mua bán, cầm đồ tài khoản game:</b> Chuyển tiền rồi bị chặn, hoặc bị lấy lại tài khoản.',
               '<b>Nạp thẻ hộ, nhận quà:</b> Nhờ em nạp thẻ hoặc gửi mã thẻ để “nhận quà gấp đôi”.',
               '<b>Việc nhẹ lương cao:</b> Thả tim, chốt đơn, làm nhiệm vụ nhận hoa hồng; lúc đầu được trả ít để lấy lòng tin, sau đó bắt nạp tiền.',
               '<b>Giả danh công an, ngân hàng, nhà trường:</b> Dọa nạt, yêu cầu giữ bí mật, cài ứng dụng hoặc chuyển tiền. Cơ quan thật không làm việc qua tin nhắn như vậy.',
               '<b>Cờ bạc trá hình:</b> Mini game, đoán số, nổ hũ trong các nhóm, quảng cáo là “kiếm tiền”.']))
    + card(2, 'Thí nghiệm của em',
           ol(['Với mỗi kiểu lừa đảo ở trên, chỉ ra bước 1, 2, 3, 4 nằm ở đâu.', 'Cả nhà đặt một <b>mật mã gia đình</b> để kiểm tra khi có ai tự nhận là người quen gọi xin tiền.',
               'Lưu sẵn số điện thoại của bố mẹ dưới tên rõ ràng; khi nghi ngờ, em gọi lại bằng số đã lưu, không gọi số người lạ đưa.'])
           + ages('Làm cả 3 bước.', 'Đọc một bài báo về lừa đảo học sinh (bố mẹ chọn giúp) và viết 5 câu: Kẻ xấu đã dùng bước nào, nạn nhân có thể dừng ở đâu.'))
    + quiz([('Người bán acc giảm 50% nếu chuyển tiền trong 10 phút.', 'Bước 3 “hối thúc” đã xuất hiện. Dừng lại, không chuyển tiền trước, hỏi bố mẹ.'),
            ('Có người tự xưng công an gọi, yêu cầu giữ bí mật và chuyển tiền để “xác minh”.', 'Cúp máy. Công an không yêu cầu chuyển tiền qua điện thoại. Kể ngay với bố mẹ.'),
            ('Một nhóm nhận em làm “cộng tác viên thả tim”, được trả 50.000 đồng rồi rủ nạp 500.000 đồng để nhận nhiệm vụ lớn.', 'Đây là lừa đảo việc nhẹ lương cao. Rời nhóm, không nạp tiền, báo bố mẹ.')])
    + rule('“Thấy hối thúc là tớ dừng. Không chuyển tiền, không đưa mã, không giữ bí mật với bố mẹ.”')
    + talk('Hỏi bố mẹ: “Bố mẹ đã từng nhận cuộc gọi lừa đảo nào chưa? Bố mẹ nhận ra bằng cách nào?”'),
}

L['bai9'] = {
    'title': 'Bài 9 · AI trong đời em',
    'sub': 'Dùng AI để học hay để làm hộ? “Bạn AI” có thay được bạn thật?',
    'html': tsum('Em dùng AI một cách trung thực và an toàn.', [
        'Phân biệt dùng AI để học thật, gian lận và nguy hiểm.', 'Biết thông tin nào không đưa cho AI.', 'Biết AI không thay được người thật.'])
    + story('Na nhờ AI viết hộ bài văn, được điểm cao nhưng cô giáo hỏi lại thì Na không trả lời được. Tối đó Na tâm sự chuyện buồn với một ứng dụng “bạn AI” đến khuya, mà không kể với ai khác.')
    + F['ai']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['AI trả lời bằng cách đoán từ tiếp theo hợp lý nhất. Nó có thể <b>trả lời rất tự tin mà vẫn sai</b>.',
               'Dùng AI để giải thích, đố em, kiểm tra bài em đã làm là học thật. Chép lời giải để nộp là gian lận, và em không học được gì.',
               'Những gì em gõ vào AI có thể được lưu lại. Không đưa ảnh, địa chỉ, mật khẩu, chuyện riêng tư của em hay của người khác.',
               'Ứng dụng “bạn AI” được làm ra để em nói chuyện lâu. Nó không thể thay bạn bè, bố mẹ hay thầy cô khi em cần giúp thật sự.']))
    + card(2, 'Thí nghiệm của em',
           ol(['Phân loại 10 cách dùng AI sau vào 3 vùng: Giải thích bài, viết hộ bài văn, đố em từ vựng, gửi ảnh mặt mình, kiểm tra lỗi chính tả, tâm sự thay cho bạn thân, tóm tắt bài đọc rồi tự viết lại, làm hộ bài kiểm tra online, gợi ý dàn ý rồi tự viết, hỏi cách tự làm hại bản thân.',
               'Cùng bố mẹ hỏi AI một câu em đã biết đáp án. AI có đúng không?'])
           + ages('Làm bước 1 cùng bố mẹ.', 'Khóa Gia sư AI dạy sâu cách biến AI thành gia sư riêng. Em đọc phần giới thiệu khóa đó và ghi 3 điều muốn học.'))
    + quiz([('Bài tập về nhà khó, em định chụp ảnh gửi AI lấy lời giải.', 'Hãy nhờ AI gợi ý bước đầu hoặc giải thích lý thuyết, rồi tự làm. Làm xong mới nhờ AI kiểm tra.'),
            ('Em thấy nói chuyện với “bạn AI” dễ hơn với người thật.', 'Điều đó dễ hiểu, nhưng AI không thay được người thật. Hãy kể chuyện buồn với một người em tin; nếu khó mở lời, viết ra giấy rồi đưa cho họ.'),
            ('AI trả lời một câu lịch sử khác với sách giáo khoa.', 'Tin sách và hỏi thầy cô. AI có thể sai dù nói rất chắc chắn.')])
    + rule('“AI giúp tớ hiểu, không làm thay tớ. Chuyện riêng tư thì không gõ vào AI.”')
    + talk('Hỏi bố mẹ: “Ở chỗ làm, bố mẹ có dùng AI không? Bố mẹ kiểm tra lại kết quả thế nào?”'),
}

L['bai10'] = {
    'title': 'Bài 10 · Tử tế và lên tiếng',
    'sub': 'Người đứng xem có sức mạnh lớn nhất trong nhóm chat',
    'html': tsum('Em biết xử lý xung đột trong nhóm chat và lên tiếng khi thấy bắt nạt.', [
        'Biết 4 cách can thiệp của người đứng xem.', 'Viết lại tin nhắn gây tổn thương thành lời tử tế.', 'Biết khi nào cần nhờ người lớn.'])
    + story('Trong nhóm chat lớp, hai bạn cãi nhau rồi cả nhóm chia phe, chế ảnh, đặt biệt danh. Một bạn bị đuổi khỏi nhóm. Na muốn làm gì đó nhưng không biết bắt đầu từ đâu.')
    + F['nguoi-dung-xem']
    + card(1, 'Cỗ máy hoạt động thế nào',
           ul(['Trong nhóm đông, ai cũng nghĩ “sẽ có người khác lên tiếng”, nên cuối cùng không ai làm gì.',
               'Chỉ cần <b>một người</b> phá vỡ im lặng, những người khác thường làm theo.',
               'Trên mạng không thấy nét mặt, nên lời nói dễ nặng hơn ý mình. Đọc lại trước khi gửi.',
               'Bắt nạt lặp lại, đe dọa, tung ảnh hay thông tin riêng của bạn là chuyện cần người lớn can thiệp.']))
    + card(2, 'Thí nghiệm của em',
           ol(['Viết lại 5 tin nhắn sau cho tử tế: “Mày ngu thế.” – “Đừng ai chơi với nó nữa.” – “Ảnh này buồn cười vãi.” – “Ai cho mày vào nhóm?” – “Biến đi.”',
               'Chọn một trong 4 cách can thiệp và viết sẵn câu em sẽ dùng.'])
           + ages('Làm cả hai bước.', 'Đề xuất 3 quy tắc cho nhóm chat lớp em và thử đưa ra với cả lớp (nhờ thầy cô chủ nhiệm hỗ trợ).'))
    + quiz([('Cả nhóm chế ảnh một bạn, em là người duy nhất chưa thả biểu tượng cười.', 'Không cười theo, nhắn riêng hỏi thăm bạn, hoặc đổi chủ đề. Nếu tiếp diễn, chụp màn hình và báo thầy cô.'),
            ('Em lỡ gửi một câu đùa làm bạn buồn.', 'Xin lỗi sớm và rõ ràng, nếu được thì nói trực tiếp. Xóa tin nhắn nếu bạn muốn.'),
            ('Có người đăng thông tin riêng của một bạn lên nhóm.', 'Không chia sẻ tiếp, báo quản trị nhóm gỡ, và báo người lớn.')])
    + rule('“Tớ không để im lặng làm thay tớ. Ít nhất tớ sẽ nhắn hỏi thăm bạn bị trêu.”')
    + talk('Hỏi bố mẹ: “Ở nhóm chat của bố mẹ có bao giờ cãi nhau không? Mọi người giải quyết thế nào?”'),
}

L['bai11'] = {
    'title': 'Bài 11 · Từ người xem thành người tạo',
    'sub': 'Làm nội dung có ích, đúng luật và an toàn',
    'html': tsum('Em làm một sản phẩm số nhỏ giúp bạn bè an toàn hơn trên mạng.', [
        'Biết bảng kiểm 5 câu trước khi đăng.', 'Hiểu cơ bản về quyền tác giả khi dùng ảnh, nhạc.', 'Làm được một dự án nhỏ.'])
    + story('Sau 10 bài học, Na muốn làm một video ngắn chỉ cho các em lớp 6 cách nhận ra tin nhắn lừa đảo. Bảo hỏi: “Hay đấy! Nhưng nhạc nền và ảnh cậu định dùng lấy ở đâu?”')
    + F['nguoi-tao']
    + card(1, 'Điều cần biết',
           ul(['Ảnh, nhạc, video người khác làm ra có <b>quyền tác giả</b>. Dùng khi họ cho phép, khi nguồn ghi rõ là được dùng miễn phí, hoặc tự làm.',
               'Dẫn nguồn là cách tôn trọng người làm ra và giúp người xem kiểm chứng.',
               'Đăng ảnh, thông tin của người khác cần hỏi họ trước. Theo luật, công bố thông tin đời tư của trẻ em từ đủ 7 tuổi cần sự đồng ý của chính trẻ và cha mẹ.',
               'Nội dung có ích thường trả lời một câu hỏi thật của người xem, ngắn và dễ làm theo.']))
    + card(2, 'Dự án của em',
           ol(['Chọn một chủ đề trong khóa học mà em thấy bạn bè cần nhất.', 'Làm một sản phẩm: Áp phích, truyện tranh 4 khung, video dưới 1 phút hoặc bài đăng.',
               'Dùng bảng kiểm 5 câu.', 'Cho bố mẹ xem trước. Chỉ chia sẻ khi bố mẹ đồng ý, có thể chỉ trong nhóm lớp hoặc gia đình.'])
           + ages('Làm áp phích hoặc truyện tranh 4 khung.', 'Làm video dưới 1 phút, tự quay, tự chọn nhạc được phép dùng.'))
    + quiz([('Em muốn dùng một bài hát đang hot làm nhạc nền.', 'Dùng thư viện nhạc được phép của ứng dụng, hoặc nhạc ghi rõ cho dùng miễn phí.'),
            ('Em muốn dùng ảnh bạn bị lừa làm ví dụ.', 'Hỏi bạn trước, che tên và mặt. Tốt hơn là tự dựng ví dụ giả.'),
            ('Video của em có nhiều người xem, có người bình luận khiếm nhã.', 'Ẩn hoặc xóa bình luận, chặn nếu lặp lại, kể với bố mẹ. Đừng đáp trả.')])
    + rule('“Tớ chỉ đăng thứ có ích, của tớ hoặc được phép dùng, và không làm ai bị tổn thương.”')
    + talk('Giới thiệu sản phẩm của em cho cả nhà. Hỏi: “Nếu được sửa một điểm, bố mẹ sẽ sửa gì?”'),
}

BANK = [
    ('Bạn hỏi: “App này miễn phí mà, mình mất gì?”', 'Bài 1', 'Mất thời gian, sự chú ý và dữ liệu.'),
    ('Bảng tin toàn video ăn kiêng sau vài lần xem.', 'Bài 2', 'Vòng lặp đề xuất: bấm Không quan tâm, huấn luyện lại bảng tin.'),
    ('Chuỗi điểm danh 99 ngày sắp mất vì phải ôn thi.', 'Bài 3', 'Bỏ chuỗi, ưu tiên học và ngủ.'),
    ('Gói may mắn 20.000 đồng có thể ra skin hiếm.', 'Bài 3', 'Cơ chế may rủi: không nạp tiền.'),
    ('Người lạ biết em học lớp nào, hay ngồi quán nào.', 'Bài 4', 'Không trả lời, chụp màn hình, chặn, báo bố mẹ; xem lại bài đã đăng.'),
    ('Muốn khai 18 tuổi để tự lập tài khoản.', 'Bài 4', 'Không khai gian tuổi; nhờ bố mẹ đăng ký.'),
    ('Thấy mình xấu khi lướt ảnh các bạn.', 'Bài 5', 'So hậu trường với sân khấu; nghỉ lướt, kể với người tin cậy.'),
    ('Bạn mạng xin ảnh riêng tư, nói không ai biết.', 'Bài 6', 'Từ chối, chặn, kể với bố mẹ.'),
    ('Bị dọa tung ảnh nếu không chuyển tiền.', 'Bài 6', 'Không trả, giữ bằng chứng, chặn, báo bố mẹ hoặc gọi 111.'),
    ('Ảnh văn bản “nghỉ học 1 tuần” có dấu đỏ.', 'Bài 7', 'Kiểm tra trang chính thức của trường; chưa rõ thì chưa chia sẻ.'),
    ('Video người nổi tiếng kêu gọi đầu tư nhận quà.', 'Bài 7', 'Nghi video giả bằng AI; không bấm link.'),
    ('Người tự xưng công an yêu cầu chuyển tiền và giữ bí mật.', 'Bài 8', 'Cúp máy, kể bố mẹ.'),
    ('Nhóm “thả tim nhận tiền” rủ nạp 500.000 đồng.', 'Bài 8', 'Lừa đảo việc nhẹ lương cao: rời nhóm.'),
    ('Muốn chụp bài tập gửi AI lấy lời giải để nộp.', 'Bài 9', 'Nhờ AI giải thích rồi tự làm.'),
    ('Nhóm lớp chế ảnh một bạn.', 'Bài 10', 'Không cười theo; nhắn hỏi thăm; báo thầy cô.'),
]

L['tongket'] = {
    'title': 'Tổng kết · Bản cam kết số của em',
    'sub': 'Gom các luật em đã viết thành bản cam kết của cả gia đình',
    'html': tsum('Em ôn lại cả khóa và cùng bố mẹ viết Bản cam kết số.', [
        'Làm 15 tình huống tổng hợp.', 'Gom 11 luật của em thành bản cam kết.', 'Cùng bố mẹ ký và hẹn ngày xem lại.'])
    + '<section class="tcard tprac"><h4><span class="tn">★</span>15 tình huống tổng hợp</h4><p>Đúng từ 12 tình huống trở lên là em đã sẵn sàng làm chủ thế giới số.</p>'
    + ''.join(f'<div class="hmds-q"><p><b>{i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p><b>{b}.</b> {a}</p></details></div>' for i, (q, b, a) in enumerate(BANK, 1))
    + '</section>'
    + F['cam-ket']
    + card(1, 'Viết Bản cam kết số của gia đình',
           ol(['Mở vở, đọc lại 11 “Luật của em”. Chọn 5–7 luật quan trọng nhất.', 'Viết thêm phần của bố mẹ: Bố mẹ hứa điều gì? (Ví dụ: Nghe hết trước khi nói, không phạt vì con đã kể, cũng cất điện thoại trong bữa ăn.)',
               'Cùng ký và dán ở nơi cả nhà thấy.', 'Hẹn 3 tháng sau xem lại: Luật nào cần sửa vì em đã lớn hơn?']))
    + '<div class="card ok"><div class="lbl">Tự đánh giá</div><p>Tô 1 đến 3 ngôi sao: ★ Chưa chắc · ★★ Khá tự tin · ★★★ Rất tự tin.</p>'
    + ul(['Tớ hiểu ứng dụng miễn phí kiếm tiền thế nào.', 'Tớ biết huấn luyện lại bảng tin.', 'Tớ đã tắt bớt thông báo và đặt giới hạn.', 'Tớ đã cài quyền riêng tư cho tài khoản.',
          'Tớ không so hậu trường của mình với sân khấu người khác.', 'Tớ nói “không” được khi bị rủ làm điều vượt ranh giới.', 'Tớ biết kiểm chứng một tin trước khi chia sẻ.',
          'Tớ nhận ra kịch bản lừa đảo.', 'Tớ dùng AI để học thật.', 'Tớ biết lên tiếng khi thấy bắt nạt.', 'Tớ làm được một sản phẩm số có ích.'])
    + '<p>Câu nào chỉ có 1 sao, em mở lại bài đó học thêm một lần.</p></div>',
}

L['phuhuynh'] = {
    'title': 'Dành cho bố mẹ · Đồng hành với con tuổi teen',
    'sub': 'Từ “kiểm soát” sang “cố vấn”: con 12–15 tuổi cần được tin tưởng có giới hạn',
    'html': '<div class="tsum"><div class="tsum-l">Điều quan trọng nhất</div><p>Ở tuổi này, dọa và cấm không làm con bỏ mạng xã hội; con chỉ thôi kể với bố mẹ. Mục tiêu của khóa học là con tự đặt luật cho mình, và vẫn coi bố mẹ là đồng đội khi có chuyện.</p></div>'
    + card(1, 'Con 12–15 tuổi đang thay đổi thế nào',
           ul(['<b>Tư duy trừu tượng phát triển:</b> Con hiểu được cơ chế và thích tranh luận. Hãy hỏi “con nghĩ vì sao?” thay vì giảng.',
               '<b>Não tìm phần thưởng rất mạnh, phần “phanh” còn đang lớn:</b> Đừng chỉ trông vào ý chí của con; cùng con sắp xếp môi trường (thông báo, giờ cất máy, trạm sạc ngoài phòng ngủ).',
               '<b>Bạn bè quan trọng hơn bố mẹ:</b> Con rất sợ bị ra rìa. Đừng chê bạn của con; hãy giúp con có câu từ chối giữ thể diện.',
               '<b>Đang đi tìm “mình là ai”:</b> Nhạy cảm với ngoại hình và lượt thích. Khen nỗ lực và tính cách, không khen/chê ngoại hình.',
               '<b>Muốn riêng tư hơn:</b> Bình thường và lành mạnh. Thay vì xem lén, hãy thỏa thuận công khai trong Bản cam kết số.']))
    + card(2, 'Quy định về tài khoản của con',
           ul(['Theo quy định hiện hành, tài khoản mạng xã hội, game và nhiều dịch vụ trên mạng của người dưới 16 tuổi do cha mẹ đăng ký bằng thông tin của mình và có trách nhiệm giám sát nội dung con truy cập, đăng tải, chia sẻ. Quy định này không cấm trẻ dùng mạng xã hội.',
               'Khai gian tuổi khi đăng ký tài khoản game có thể bị xử phạt.',
               'Công bố thông tin đời tư của trẻ từ đủ 7 tuổi cần sự đồng ý của chính trẻ và người đại diện. Hãy hỏi con trước khi đăng ảnh con.',
               'Các quy định này có thể được sửa đổi; bố mẹ nên theo dõi thông tin chính thức.']))
    + card(3, 'Khi con kể một chuyện khó',
           ol(['Giữ bình tĩnh trên mặt; thở chậm một nhịp.', 'Cảm ơn con đã kể.', 'Hỏi mở: “Rồi sao nữa?”, “Con cần bố mẹ giúp gì?”',
               'Khẳng định không phải lỗi của con khi con bị lừa, bị đe dọa, bị bắt nạt.', 'Cùng hành động: Chụp màn hình, chặn, báo cáo; báo nhà trường hoặc công an nếu cần.',
               'Không tịch thu máy chỉ vì con gặp chuyện. Đó là lý do phổ biến nhất khiến con giấu chuyện lần sau.']))
    + card(4, 'Dấu hiệu cần quan tâm sâu hơn',
           ul(['Đột ngột giấu điện thoại, đổi mật khẩu, xóa lịch sử khi bố mẹ đến gần.', 'Buồn, cáu, sợ sau khi dùng máy; tránh bạn bè, không muốn đi học.',
               'Có tiền, quà, thẻ nạp không rõ nguồn gốc; hoặc mất tiền, xin mã OTP.', 'Nhắc đến một “bạn mạng” lớn tuổi hơn, hoặc nói dối về người đang nhắn tin.',
               'Thay đổi ăn uống, giấc ngủ, nói tiêu cực về bản thân kéo dài.'])
           + '<p>Khi thấy các dấu hiệu này, hãy trò chuyện riêng với con. Nếu có dấu hiệu bị xâm hại, đe dọa, tống tiền bằng ảnh, hoặc con có ý làm hại bản thân, liên hệ ngay <b>Tổng đài quốc gia bảo vệ trẻ em 111</b> (miễn phí), cơ quan công an hoặc chuyên gia tâm lý. Giữ lại bằng chứng, không xóa tin nhắn và <b>không trả tiền</b> cho kẻ tống tiền.</p>')
    + card(5, 'Cách đồng hành với khóa học',
           ul(['Mỗi tuần 2–3 bài là vừa. Phần “Nói chuyện với bố mẹ” cuối mỗi bài là một câu hỏi để trò chuyện, không phải bài kiểm tra.',
               'Bố mẹ cũng làm thí nghiệm cùng con (tắt thông báo, kiểm chứng tin, cất máy buổi tối). Con học từ việc bố mẹ làm nhiều hơn lời bố mẹ nói.',
               'Bài Tổng kết là lúc cả nhà cùng viết và ký Bản cam kết số. Hẹn 3 tháng xem lại một lần.'])),
}

ORDER = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'tongket', 'phuhuynh']
out = {k: {'title': L[k]['title'], 'sub': L[k]['sub'], 'html': L[k]['html']} for k in ORDER}

text = ' '.join(re.sub(r'<[^>]+>', ' ', v['html']) for v in out.values())
for bad in ['Giáo viên', 'giáo viên', 'Chia nhóm', 'phiếu']:
    assert bad not in text, bad
for k, v in out.items():
    assert v['html'].count('<svg') == v['html'].count('aria-label='), k

js = ('// Giáo trình "Làm chủ thế giới số" (học sinh 12–15 tuổi): mở đầu, 11 bài, tổng kết và phần dành cho bố mẹ; có hình minh họa SVG.\n'
      '// Sinh bởi tools/build-lam-chu-the-gioi-so.py; đừng sửa tay.\n'
      'window.LAM_CHU_THE_GIOI_SO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(ROOT / 'renderer/lam-chu-the-gioi-so-content.js').write_text(js, encoding='utf8')
print({k: (len(v['html']), v['html'].count('<svg')) for k, v in out.items()})
