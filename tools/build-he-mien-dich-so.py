#!/usr/bin/env python3
"""Giáo trình khóa "Hệ miễn dịch số" (trẻ 8–11 tuổi), tự học trên phần mềm cùng bố mẹ.
Nội dung và hình minh họa (SVG vẽ sẵn, chạy offline) nằm ngay trong file này.
Ghi renderer/he-mien-dich-so-content.js (window.HE_MIEN_DICH_SO). Chạy: python3 tools/build-he-mien-dich-so.py"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

NAVY, BLUE, GREEN, ORANGE, RED, YEL = '#17406b', '#1f6fb2', '#2e9e5b', '#d9822b', '#d64545', '#e0a800'
LIGHT, MUTE, SKIN, HAIR = '#eaf3ff', '#5b6773', '#f7d6b8', '#3b2a20'


# ---------- Hình vẽ dùng chung ----------
def svg(w, h, body, label):
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'


def fig(s, cap):
    return f'<figure class="aiw-fig hmds-fig">{s}<figcaption>{cap}</figcaption></figure>'


def t(x, y, s, size=16, fill=NAVY, w=400, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}">{s}</text>'


def box(x, y, w, h, fill='#fff', stroke=BLUE, sw=2, rx=12):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def arrow(x1, y1, x2, y2, color=MUTE):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="3" stroke-linecap="round"/>'
            f'<circle cx="{x2}" cy="{y2}" r="5" fill="{color}"/>')


def bao(cx, cy, r=40, mood='smile'):
    """Bạch Cầu Bảo: tế bào bạch cầu tí hon, tròn, có nhân, mắt to."""
    g = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e3f1ff" stroke="{BLUE}" stroke-width="3"/>',
         f'<circle cx="{cx - r * .48:.1f}" cy="{cy - r * .52:.1f}" r="{r * .13:.1f}" fill="#bcdcff"/>',
         f'<circle cx="{cx + r * .55:.1f}" cy="{cy + r * .42:.1f}" r="{r * .1:.1f}" fill="#bcdcff"/>',
         f'<circle cx="{cx - r * .55:.1f}" cy="{cy + r * .3:.1f}" r="{r * .12:.1f}" fill="#f9c6cf"/>',
         f'<circle cx="{cx + r * .55:.1f}" cy="{cy + r * .05:.1f}" r="{r * .12:.1f}" fill="#f9c6cf"/>']
    for dx in (-.28, .28):
        ex = cx + r * dx
        g.append(f'<circle cx="{ex:.1f}" cy="{cy - r * .12:.1f}" r="{r * .12:.1f}" fill="{NAVY}"/>')
        g.append(f'<circle cx="{ex + r * .04:.1f}" cy="{cy - r * .17:.1f}" r="{r * .04:.1f}" fill="#fff"/>')
    if mood == 'alert':
        g.append(f'<circle cx="{cx}" cy="{cy + r * .3:.1f}" r="{r * .1:.1f}" fill="{NAVY}"/>')
        for dx, sgn in ((-.28, 1), (.28, -1)):
            ex = cx + r * dx
            g.append(f'<line x1="{ex - r * .14:.1f}" y1="{cy - r * (.36 + .06 * sgn):.1f}" x2="{ex + r * .14:.1f}" y2="{cy - r * (.36 - .06 * sgn):.1f}" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M{cx - r * .25:.1f} {cy + r * .18:.1f} Q{cx} {cy + r * .45:.1f} {cx + r * .25:.1f} {cy + r * .18:.1f}" fill="none" stroke="{NAVY}" stroke-width="3" stroke-linecap="round"/>')
    return '<g>' + ''.join(g) + '</g>'


def na(cx, cy, s=1.0, mood='smile'):
    """Bé Na (9 tuổi). cy là tâm đầu."""
    r = 24 * s
    g = [f'<circle cx="{cx - r * 1.05:.1f}" cy="{cy - r * .1:.1f}" r="{r * .42:.1f}" fill="{HAIR}"/>',
         f'<circle cx="{cx + r * 1.05:.1f}" cy="{cy - r * .1:.1f}" r="{r * .42:.1f}" fill="{HAIR}"/>',
         f'<path d="M{cx - r * .7:.1f} {cy + r:.1f} L{cx - r * 1.2:.1f} {cy + r * 3.4:.1f} L{cx + r * 1.2:.1f} {cy + r * 3.4:.1f} L{cx + r * .7:.1f} {cy + r:.1f} Z" fill="{ORANGE}"/>',
         f'<line x1="{cx - r * .45:.1f}" y1="{cy + r * 3.4:.1f}" x2="{cx - r * .45:.1f}" y2="{cy + r * 4.2:.1f}" stroke="{HAIR}" stroke-width="{4 * s:.1f}" stroke-linecap="round"/>',
         f'<line x1="{cx + r * .45:.1f}" y1="{cy + r * 3.4:.1f}" x2="{cx + r * .45:.1f}" y2="{cy + r * 4.2:.1f}" stroke="{HAIR}" stroke-width="{4 * s:.1f}" stroke-linecap="round"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r:.1f}" fill="{SKIN}"/>',
         f'<path d="M{cx - r:.1f} {cy - r * .05:.1f} Q{cx - r * .9:.1f} {cy - r * 1.25:.1f} {cx} {cy - r * 1.05:.1f} Q{cx + r * .9:.1f} {cy - r * 1.25:.1f} {cx + r:.1f} {cy - r * .05:.1f} Q{cx + r * .4:.1f} {cy - r * .55:.1f} {cx - r * .1:.1f} {cy - r * .45:.1f} Q{cx - r * .6:.1f} {cy - r * .4:.1f} {cx - r:.1f} {cy - r * .05:.1f} Z" fill="{HAIR}"/>',
         f'<circle cx="{cx - r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .1:.1f}" fill="{HAIR}"/>',
         f'<circle cx="{cx + r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .1:.1f}" fill="{HAIR}"/>']
    if mood == 'worried':
        g.append(f'<path d="M{cx - r * .25:.1f} {cy + r * .5:.1f} Q{cx} {cy + r * .3:.1f} {cx + r * .25:.1f} {cy + r * .5:.1f}" fill="none" stroke="{HAIR}" stroke-width="{2.5 * s:.1f}" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M{cx - r * .3:.1f} {cy + r * .35:.1f} Q{cx} {cy + r * .65:.1f} {cx + r * .3:.1f} {cy + r * .35:.1f}" fill="none" stroke="{HAIR}" stroke-width="{2.5 * s:.1f}" stroke-linecap="round"/>')
    return '<g>' + ''.join(g) + '</g>'


def adult(cx, cy, color=GREEN, s=1.0):
    """Người lớn (bố/mẹ/thầy cô). cy là tâm đầu."""
    r = 22 * s
    return ('<g>'
            f'<rect x="{cx - r * 1.1:.1f}" y="{cy + r * 1.1:.1f}" width="{r * 2.2:.1f}" height="{r * 3:.1f}" rx="{r * .6:.1f}" fill="{color}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r:.1f}" fill="{SKIN}"/>'
            f'<path d="M{cx - r:.1f} {cy - r * .1:.1f} Q{cx} {cy - r * 1.5:.1f} {cx + r:.1f} {cy - r * .1:.1f} Q{cx} {cy - r * .6:.1f} {cx - r:.1f} {cy - r * .1:.1f} Z" fill="#5a4030"/>'
            f'<circle cx="{cx - r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .1:.1f}" fill="{HAIR}"/>'
            f'<circle cx="{cx + r * .35:.1f}" cy="{cy + r * .05:.1f}" r="{r * .1:.1f}" fill="{HAIR}"/>'
            f'<path d="M{cx - r * .3:.1f} {cy + r * .4:.1f} Q{cx} {cy + r * .65:.1f} {cx + r * .3:.1f} {cy + r * .4:.1f}" fill="none" stroke="{HAIR}" stroke-width="2.5" stroke-linecap="round"/>'
            '</g>')


def bubble(x, y, w, h, lines, tail_x, tail_y, fill='#fff', stroke=BLUE, size=15, color=NAVY):
    """Bóng thoại; tail_x, tail_y là đầu nhọn chỉ về người nói."""
    mx = x + w / 2
    tb = y + h if tail_y > y + h else y
    out = [box(x, y, w, h, fill, stroke, 2, 14),
           f'<path d="M{mx - 12} {tb} L{tail_x} {tail_y} L{mx + 12} {tb} Z" fill="{fill}" stroke="{stroke}" stroke-width="2" stroke-linejoin="round"/>',
           f'<rect x="{mx - 14}" y="{tb - 3 if tb == y + h else tb}" width="28" height="4" fill="{fill}"/>']
    y0 = y + h / 2 - (len(lines) - 1) * (size + 4) / 2 + size * .35
    for i, ln in enumerate(lines):
        out.append(t(mx, y0 + i * (size + 4), ln, size, color))
    return ''.join(out)


def phone(x, y, w, h):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{NAVY}"/>'
            f'<rect x="{x + 10}" y="{y + 26}" width="{w - 20}" height="{h - 52}" rx="8" fill="#f6f8fb"/>'
            f'<rect x="{x + w / 2 - 22}" y="{y + 10}" width="44" height="6" rx="3" fill="#3a5f88"/>')


# ---------- Hình minh họa từng bài ----------
FIG_GAP = {}

FIG_GAP['gap-ban'] = fig(svg(640, 260,
    f'<rect width="640" height="260" rx="18" fill="{LIGHT}"/>'
    + na(170, 100, 1.2) + bao(450, 125, 55)
    + bubble(30, 14, 210, 42, ['Chào cậu, tớ là Na!'], 150, 66)
    + bubble(360, 14, 250, 42, ['Tớ là Bạch Cầu Bảo!'], 440, 68)
    + t(170, 238, 'Bé Na · 9 tuổi', 15, NAVY, 600) + t(450, 238, 'Bạch Cầu Bảo · người trinh sát', 15, NAVY, 600),
    'Bé Na và Bạch Cầu Bảo chào em'), 'Hai người bạn đồng hành cùng em suốt khóa học')


def _layers():
    cols = [(24, 'Hàng rào', [('Bài 1 · Làn da số', 'Giữ kín thông tin'), ('Bài 2 · Mũi lọc khí', 'Nhận ra lừa đảo')]),
            (232, 'Nhận diện', [('Bài 3 · Trinh sát', 'Tin giả, ảnh AI'), ('Bài 4 · Kháng thể', 'Dừng – Thở – Kể')]),
            (440, 'Nuôi dưỡng', [('Bài 5 · Dinh dưỡng số', 'Màn hình, giấc ngủ'), ('Bài 6 · Vắc xin tử tế', 'Không bắt nạt')])]
    out = [f'<rect width="640" height="390" rx="18" fill="#fff"/>', box(24, 14, 592, 44, LIGHT, BLUE),
           t(320, 42, 'Em tự nhận ra và xử lý nguy cơ trên mạng', 17, NAVY, 700)]
    for x, name, items in cols:
        out.append(f'<line x1="{x + 88}" y1="58" x2="{x + 88}" y2="76" stroke="{MUTE}" stroke-width="2"/>')
        out.append(box(x, 76, 176, 222, '#fff', '#9db4cc', 1.5))
        out.append(t(x + 88, 102, name, 16, BLUE, 700))
        for i, (a, b) in enumerate(items):
            yy = 116 + i * 88
            out.append(box(x + 12, yy, 152, 74, '#f6f8fb', '#dfe5ec', 1.5, 10))
            out.append(t(x + 88, yy + 30, a, 14, NAVY, 700))
            out.append(t(x + 88, yy + 54, b, 13.5, MUTE))
    out.append(box(24, 314, 592, 56, '#e5f5ea', GREEN, 2.5))
    out.append(t(320, 340, 'Bài 7 · Đội quân hỗ trợ', 16, '#1e6b3e', 700))
    out.append(t(320, 360, 'Người lớn tin cậy luôn đứng phía sau em', 14, '#1e6b3e'))
    return ''.join(out)


FIG_GAP['ban-do'] = fig(svg(640, 390, _layers(), 'Bản đồ 7 lớp miễn dịch số'),
                        'Bảy lớp miễn dịch số. Lớp nào cũng dẫn về cùng một nền: Kể với người lớn tin cậy.')


def _hand(labels, colors, title, palm_fill='#fde3cf'):
    import math
    out = [f'<rect width="640" height="340" rx="18" fill="{LIGHT}"/>']
    edge = '#c99b7a'
    # ngón cái: xoay quanh gốc ở mép trái lòng bàn tay
    bx, by, ang = 236, 262, -42
    out.append(f'<rect x="{bx - 20}" y="{by - 96}" width="40" height="110" rx="20" fill="{palm_fill}" stroke="{edge}" stroke-width="2" transform="rotate({ang} {bx} {by})"/>')
    a = math.radians(ang)
    thumb = (bx + 90 * math.sin(a), by - 90 * math.cos(a))
    tips = [thumb]
    for fx, top in ((258, 122), (306, 96), (354, 102), (402, 128)):
        out.append(f'<rect x="{fx}" y="{top}" width="40" height="{250 - top}" rx="20" fill="{palm_fill}" stroke="{edge}" stroke-width="2"/>')
        tips.append((fx + 20, top + 4))
    out.append(f'<rect x="246" y="200" width="212" height="118" rx="40" fill="{palm_fill}" stroke="{edge}" stroke-width="2"/>')
    out.append(f'<rect x="259" y="198" width="182" height="34" fill="{palm_fill}"/>')
    centers = [70, 190, 320, 450, 570]
    for (tx, ty), lx, lab, col in zip(tips, centers, labels, colors):
        out.append(f'<line x1="{lx}" y1="56" x2="{tx:.1f}" y2="{ty:.1f}" stroke="{col}" stroke-width="2"/>')
        out.append(f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="5" fill="{col}"/>')
        out.append(box(lx - 58, 20, 116, 36, '#fff', col, 2, 18))
        out.append(t(lx, 43, lab, 14, NAVY, 700))
    out.append(t(352, 270, title, 16, NAVY, 700))
    return ''.join(out)


FIG_GAP['ban-tay-bi-mat'] = fig(svg(640, 340, _hand(['Họ tên', 'Địa chỉ nhà', 'Trường, lớp', 'Số điện thoại', 'Mật khẩu'],
                                                    [RED, ORANGE, YEL, GREEN, BLUE], '5 bí mật'), 'Bàn tay bí mật: 5 thông tin cần giữ kín'),
                                'Bàn tay bí mật: mỗi ngón tay là một thông tin em không cho người lạ trên mạng')

FIG_GAP['mat-khau'] = fig(svg(640, 190,
    f'<rect width="640" height="190" rx="18" fill="#fff"/>'
    + box(24, 24, 280, 140, '#fbe9e7', RED, 2) + t(164, 58, 'Mật khẩu yếu', 16, RED, 700)
    + t(164, 96, '123456', 22, NAVY, 700) + t(164, 126, 'Ngày sinh: 15052016', 15, NAVY)
    + t(164, 150, 'Kẻ xấu đoán ra trong vài giây', 13.5, MUTE)
    + box(336, 24, 280, 140, '#e5f5ea', GREEN, 2) + t(476, 58, 'Mật khẩu mạnh', 16, '#1e6b3e', 700)
    + t(476, 100, 'MeoMuopAnCa3Lan!', 21, NAVY, 700)
    + t(476, 132, 'Câu dài, dễ nhớ, có số và kí hiệu', 13.5, MUTE),
    'So sánh mật khẩu yếu và mật khẩu mạnh'), 'Mật khẩu mạnh là một câu dài em dễ nhớ nhưng người khác khó đoán')


def _scam():
    out = [f'<rect width="640" height="380" rx="18" fill="{LIGHT}"/>', phone(230, 20, 180, 340),
           box(248, 70, 144, 210, '#fff', '#dfe5ec', 1.5, 10),
           t(320, 96, 'Tin nhắn mới', 13, MUTE, 600)]
    lines = ['Chúc mừng! Bạn được', 'tặng 5.000 kim cương', 'MIỄN PHÍ!', 'Chỉ còn 10 phút.', 'Đừng nói với ai nhé.', 'Nhập mật khẩu ở link:']
    for i, ln in enumerate(lines):
        out.append(t(320, 124 + i * 22, ln, 12.5, NAVY, 700 if i == 2 else 400))
    out.append(box(262, 256, 116, 26, BLUE, BLUE, 1, 13))
    out.append(t(320, 274, 'Nhận quà ngay', 13, '#fff', 700))
    tags = [(24, 70, 'Quà quá hời', 'kim cương, skin, tiền', (248, 150)),
            (24, 220, 'Hối thúc', '“chỉ còn 10 phút”', (248, 190)),
            (436, 70, 'Đòi giữ bí mật', '“đừng nói với ai”', (392, 212)),
            (436, 220, 'Xin thông tin', 'mật khẩu, mã OTP', (392, 236))]
    for x, y, a, b, (px, py) in tags:
        out.append(box(x, y, 180, 60, '#fff', RED, 2))
        out.append(t(x + 90, y + 26, a, 15, RED, 700))
        out.append(t(x + 90, y + 47, b, 13, MUTE))
        sx = x + 180 if x < 300 else x
        out.append(arrow(sx, y + 30, px, py, RED))
    return ''.join(out)


FIG_GAP['mui-la'] = fig(svg(640, 380, _scam(), 'Một tin nhắn lừa đảo có đủ 4 mùi lạ'), 'Một tin nhắn lừa đảo thường có đủ 4 “mùi lạ”')


def _detective():
    out = [f'<rect width="640" height="270" rx="18" fill="#fff"/>', bao(92, 140, 50, 'alert'),
           f'<circle cx="150" cy="96" r="30" fill="#fff" stroke="{NAVY}" stroke-width="6"/>',
           f'<line x1="128" y1="118" x2="112" y2="134" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>']
    qs = [('1', 'Ai làm ra?', 'Một người, một trang tin hay AI?'),
          ('2', 'Làm ra để làm gì?', 'Cho vui, để bán hàng hay để lừa?'),
          ('3', 'Ai nói giống vậy?', 'Có nguồn đáng tin nào khác không?')]
    for i, (n, a, b) in enumerate(qs):
        y = 26 + i * 80
        out.append(box(220, y, 396, 66, LIGHT, BLUE, 2))
        out.append(f'<circle cx="252" cy="{y + 33}" r="18" fill="{BLUE}"/>')
        out.append(t(252, y + 39, n, 17, '#fff', 700))
        out.append(t(284, y + 28, a, 16, NAVY, 700, 'start'))
        out.append(t(284, y + 50, b, 14, MUTE, 400, 'start'))
    return ''.join(out)


FIG_GAP['3-cau-hoi'] = fig(svg(640, 270, _detective(), 'Ba câu hỏi trinh sát'), 'Ba câu hỏi trinh sát trước khi tin hoặc chia sẻ')

FIG_GAP['dau-hieu-ai'] = fig(svg(640, 196,
    f'<rect width="640" height="196" rx="18" fill="{LIGHT}"/>'
    + ''.join(box(24 + i * 152, 24, 136, 116, '#fff', ORANGE, 2) for i in range(4))
    + t(92, 70, '6 ngón tay', 15, NAVY, 700) + t(92, 96, 'tay, tai, răng', 13.5, MUTE) + t(92, 118, 'hình dạng lạ', 13.5, MUTE)
    + t(244, 70, 'Chữ méo', 15, NAVY, 700) + t(244, 96, 'biển hiệu, áo', 13.5, MUTE) + t(244, 118, 'có chữ vô nghĩa', 13.5, MUTE)
    + t(396, 70, 'Bóng đổ sai', 15, NAVY, 700) + t(396, 96, 'ánh sáng, bóng', 13.5, MUTE) + t(396, 118, 'không khớp nhau', 13.5, MUTE)
    + t(548, 70, 'Không có nguồn', 15, NAVY, 700) + t(548, 96, 'không ai khác', 13.5, MUTE) + t(548, 118, 'đưa tin giống vậy', 13.5, MUTE)
    + t(320, 172, 'Thấy một dấu hiệu: chưa chắc là giả, nhưng phải kiểm tra thêm', 14, NAVY, 600),
    'Bốn dấu hiệu nghi ảnh do AI tạo hoặc bị cắt ghép'), 'Manh mối giúp em nghi ngờ một bức ảnh hay video')


def _stop_breathe_tell():
    out = [f'<rect width="640" height="300" rx="18" fill="#fff"/>']
    # DỪNG: biển báo bát giác
    cx, cy, r = 110, 120, 62
    import math
    pts = ' '.join(f'{cx + r * math.cos(math.radians(22.5 + 45 * i)):.1f},{cy + r * math.sin(math.radians(22.5 + 45 * i)):.1f}' for i in range(8))
    out.append(f'<polygon points="{pts}" fill="{RED}" stroke="#fff" stroke-width="4"/>')
    out.append(t(cx, cy + 9, 'DỪNG', 24, '#fff', 800))
    out.append(t(cx, 222, 'Tắt màn hình', 15, NAVY, 700))
    out.append(t(cx, 244, 'hoặc úp máy xuống', 14, MUTE))
    out.append(arrow(180, 120, 222, 120, MUTE))
    # THỞ: thở hình hộp
    out.append(box(256, 58, 124, 124, '#e5f5ea', GREEN, 3, 6))
    out.append(t(318, 50, 'Hít vào 4', 13.5, '#1e6b3e', 700))
    out.append(f'<text x="398" y="120" font-size="13.5" font-weight="700" fill="#1e6b3e" text-anchor="middle" transform="rotate(90 398 120)">Giữ 4</text>')
    out.append(t(318, 202, 'Thở ra 4', 13.5, '#1e6b3e', 700))
    out.append(f'<text x="238" y="120" font-size="13.5" font-weight="700" fill="#1e6b3e" text-anchor="middle" transform="rotate(-90 238 120)">Giữ 4</text>')
    out.append(t(318, 128, 'THỞ', 24, GREEN, 800))
    out.append(t(318, 232, 'Thở hình hộp', 15, NAVY, 700))
    out.append(t(318, 254, 'lặp lại 3 lần', 14, MUTE))
    out.append(arrow(416, 120, 462, 120, MUTE))
    # KỂ
    out.append(na(510, 116, .8, 'worried') + adult(582, 96, GREEN, .95))
    out.append(t(546, 222, 'KỂ', 24, BLUE, 800))
    out.append(t(546, 254, 'với người lớn tin cậy', 14, MUTE))
    return ''.join(out)


FIG_GAP['dung-tho-ke'] = fig(svg(640, 300, _stop_breathe_tell(), 'Ba bước Dừng, Thở, Kể'), 'Dừng – Thở – Kể: ba bước khi gặp điều làm em sợ hoặc khó chịu')

FIG_GAP['chuong'] = fig(svg(640, 260,
    f'<rect width="640" height="260" rx="18" fill="{LIGHT}"/>' + na(150, 70, 1.4, 'worried')
    + f'<circle cx="150" cy="166" r="16" fill="none" stroke="{RED}" stroke-width="3" stroke-dasharray="4 4"/>'
    + f'<circle cx="150" cy="122" r="12" fill="none" stroke="{RED}" stroke-width="3" stroke-dasharray="4 4"/>'
    + f'<circle cx="150" cy="70" r="40" fill="none" stroke="{RED}" stroke-width="3" stroke-dasharray="4 4"/>'
    + box(300, 26, 316, 56, '#fff', RED, 2) + t(458, 50, 'Nóng mặt, đầu rối', 15, NAVY, 700) + t(458, 72, 'không nghĩ được rõ', 13.5, MUTE)
    + box(300, 96, 316, 56, '#fff', RED, 2) + t(458, 120, 'Tim đập nhanh', 15, NAVY, 700) + t(458, 142, 'thở gấp', 13.5, MUTE)
    + box(300, 166, 316, 56, '#fff', RED, 2) + t(458, 190, 'Bụng thắt lại', 15, NAVY, 700) + t(458, 212, 'muốn trốn đi', 13.5, MUTE)
    + arrow(300, 54, 192, 66, RED) + arrow(300, 124, 164, 122, RED) + arrow(300, 194, 168, 166, RED),
    'Những nơi chuông kháng thể reo trên cơ thể'), 'Chuông kháng thể: cơ thể báo động trước cả khi đầu kịp nghĩ')


def _plate():
    import math
    out = [f'<rect width="640" height="320" rx="18" fill="#fff"/>',
           f'<circle cx="170" cy="160" r="132" fill="#f6f8fb" stroke="#dfe5ec" stroke-width="4"/>']
    parts = [(.5, GREEN, 'Không màn hình', 'vận động, đọc sách, ngủ'), (.2, BLUE, 'Học và sáng tạo', 'vẽ, lập trình, tự làm video'),
             (.15, ORANGE, 'Kết nối', 'gọi ông bà, chơi cùng bạn'), (.15, '#8e6bbf', 'Giải trí', 'game, video')]
    a0 = -90
    for frac, col, name, desc in parts:
        a1 = a0 + 360 * frac
        x0, y0 = 170 + 112 * math.cos(math.radians(a0)), 160 + 112 * math.sin(math.radians(a0))
        x1, y1 = 170 + 112 * math.cos(math.radians(a1)), 160 + 112 * math.sin(math.radians(a1))
        big = 1 if frac > .5 else 0
        out.append(f'<path d="M170 160 L{x0:.1f} {y0:.1f} A112 112 0 {big} 1 {x1:.1f} {y1:.1f} Z" fill="{col}" stroke="#fff" stroke-width="3"/>')
        am = math.radians((a0 + a1) / 2)
        out.append(t(170 + 70 * math.cos(am), 160 + 70 * math.sin(am) + 6, f'{int(frac * 100)}%', 16, '#fff', 800))
        a0 = a1
    for i, (frac, col, name, desc) in enumerate(parts):
        y = 48 + i * 64
        out.append(f'<rect x="336" y="{y}" width="22" height="22" rx="5" fill="{col}"/>')
        out.append(t(370, y + 12, name, 16, NAVY, 700, 'start'))
        out.append(t(370, y + 33, desc, 14, MUTE, 400, 'start'))
    out.append(t(470, 304, 'Tỉ lệ gợi ý cho một ngày nghỉ', 13, MUTE))
    return ''.join(out)


FIG_GAP['dia-an-so'] = fig(svg(640, 320, _plate(), 'Đĩa ăn số chia 4 phần'), 'Đĩa ăn số cân bằng: phần “Không màn hình” lớn nhất')


def _stairs():
    steps = [('Cười theo, chia sẻ tiếp', RED, 'Góp sức bắt nạt'), ('Im lặng xem', ORANGE, 'Chưa giúp được bạn'),
             ('Không cười, không chia sẻ', YEL, 'Bắt đầu dũng cảm'), ('Nhắn riêng hỏi thăm bạn', '#7cbf5a', 'Bạn bớt cô đơn'),
             ('Báo người lớn', GREEN, 'Dừng được bắt nạt')]
    out = [f'<rect width="640" height="380" rx="18" fill="{LIGHT}"/>']
    for i, (a, col, b) in enumerate(steps):
        x, w = 24 + i * 118, 112
        y = 310 - i * 46
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{360 - y}" rx="8" fill="{col}" opacity=".9"/>')
    labs = [(80, 'Cười theo,', 'chia sẻ tiếp'), (198, 'Im lặng', 'đứng xem'), (316, 'Không cười,', 'không chia sẻ'),
            (434, 'Nhắn riêng', 'hỏi thăm bạn'), (552, 'Báo', 'người lớn')]
    for i, (x, a, b) in enumerate(labs):
        y = 310 - i * 46
        out.append(t(x, y + 24, a, 13.5, '#fff' if i in (0, 4) else NAVY, 700))
        out.append(t(x, y + 42, b, 13.5, '#fff' if i in (0, 4) else NAVY, 700))
    out.append(na(552, 71, .55))
    out.append(t(24, 30, 'Càng lên cao, em càng giúp được bạn nhiều hơn', 15, NAVY, 700, 'start'))
    return ''.join(out)


FIG_GAP['bac-thang'] = fig(svg(640, 380, _stairs(), 'Bậc thang của người đứng xem'), 'Bậc thang người đứng xem: em chọn đứng ở bậc nào?')

FIG_GAP['ban-tay-tin-cay'] = fig(svg(640, 340, _hand(['Bố', 'Mẹ', 'Ông bà', 'Cô giáo', 'Cô chú'],
                                                     [GREEN, GREEN, BLUE, BLUE, ORANGE], 'Tin cậy', '#e5f5ea')
                                     + box(470, 236, 150, 70, '#fff', RED, 2.5) + t(545, 262, 'Gấp, không có ai?', 13.5, NAVY, 700)
                                     + t(545, 290, 'Gọi 111', 20, RED, 800),
                                     'Bàn tay tin cậy với 5 người lớn và số 111'),
                                 'Ví dụ một Bàn tay tin cậy. Em tự viết tên những người lớn của mình.')


def _traffic():
    out = [f'<rect width="640" height="150" rx="18" fill="#fff"/>']
    for i, (col, a, b) in enumerate([(GREEN, 'XANH', 'An toàn'), (YEL, 'VÀNG', 'Hỏi bố mẹ trước'), (RED, 'ĐỎ', 'Dừng, kể ngay')]):
        x = 24 + i * 204
        out.append(box(x, 24, 188, 102, '#f6f8fb', '#dfe5ec', 1.5))
        out.append(f'<circle cx="{x + 40}" cy="75" r="24" fill="{col}"/>')
        out.append(t(x + 76, 68, a, 16, NAVY, 800, 'start'))
        out.append(t(x + 76, 92, b, 13.5, MUTE, 400, 'start'))
    return ''.join(out)


FIG_GAP['den'] = fig(svg(640, 150, _traffic(), 'Đèn giao thông miễn dịch'), 'Đèn giao thông miễn dịch: em giơ màu nào cho mỗi tình huống?')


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
    return f'<div class="card hmds-story"><div class="lbl">Chuyện của Na</div><p>{text}</p></div>'


def chant(text):
    return f'<div class="card goal hmds-chant"><div class="lbl">Câu thần chú của bài</div><p>{text}</p></div>'


def mission(text):
    return f'<div class="card think"><div class="lbl">Nhiệm vụ cùng bố mẹ</div><p>{text}</p></div>'


def age(text):
    return f'<div class="age"><b>Em 10–11 tuổi làm thêm:</b> {text}</div>'


def quiz(items, title='Thử tài trinh sát'):
    inner = '<p>Đọc từng tình huống, tự nói ra “Em sẽ làm gì?”, rồi mới bấm xem cách làm đúng.</p>'
    for i, (q, a) in enumerate(items, 1):
        inner += f'<div class="hmds-q"><p><b>Tình huống {i}.</b> {q}</p><details><summary>Xem cách làm đúng</summary><p>{a}</p></details></div>'
    return f'<section class="tcard tprac"><h4><span class="tn">★</span>{title}</h4>{inner}</section>'


def badge(name, how):
    return f'<div class="card ok hmds-badge"><div class="lbl">Huy hiệu của bài</div><p><b>{name}</b>. {how}</p></div>'


L = {}

# ---------- Mở đầu ----------
L['tongquan'] = {
    'title': 'Mở đầu · Hệ miễn dịch số là gì?',
    'sub': 'Gặp Bé Na và Bạch Cầu Bảo, hai người bạn sẽ đi cùng em suốt 7 bài học',
    'html': tsum('Em hiểu vì sao cần “hệ miễn dịch số” và biết cách học khóa này.', [
        'Biết mạng Internet có những “vi khuẩn số” nào.',
        'Biết 7 lớp miễn dịch em sẽ luyện qua 7 bài.',
        'Biết cách học cùng bố mẹ để tiến bộ nhanh.'])
    + FIG_GAP['gap-ban']
    + card(1, 'Cơ thể em có một đội quân bảo vệ',
           '<p>Mỗi ngày, quanh em có rất nhiều vi khuẩn. Em vẫn khỏe vì cơ thể có <b>hệ miễn dịch</b>: Làn da làm hàng rào, mũi lọc bụi, tế bào bạch cầu đi tuần tra, gặp vi khuẩn lạ là báo động và cùng nhau chống lại.</p>'
           '<p>Trên mạng cũng có “vi khuẩn số”: Tin nhắn lừa đảo, người lạ dụ dỗ, tin giả, video đáng sợ, lời nói ác ý. Em không thể tránh hết mạng Internet, nhưng em <b>có thể luyện cho mình một hệ miễn dịch số thật khỏe</b>.</p>')
    + card(2, 'Làm quen với hai người bạn',
           ul(['<b>Bé Na</b> 9 tuổi, thích xem video, chơi game và hay tò mò bấm thử. Na giống nhiều bạn nhỏ khác: Đôi khi Na suýt bị lừa, đôi khi Na sợ mà không dám kể.',
               '<b>Bạch Cầu Bảo</b> là một tế bào bạch cầu tí hon sống trong máy tính bảng của Na. Mỗi khi thấy điều lạ, Bảo bật đèn vàng và giúp Na “trinh sát”.']))
    + FIG_GAP['ban-do']
    + card(3, 'Cách học để giỏi thật sự',
           ol(['Đọc chuyện của Na và đoán xem chuyện gì sẽ xảy ra.',
               'Đọc phần “Điều cần nhớ”. Mỗi bài chỉ có vài ý thôi.',
               'Làm phần “Luyện tập” bằng giấy bút hoặc cùng người nhà.',
               'Làm “Thử tài trinh sát”: Tự trả lời trước, rồi mới bấm xem cách làm đúng.',
               'Đọc to câu thần chú và làm nhiệm vụ cùng bố mẹ.'])
           + '<p>Không cần học nhanh. Mỗi ngày một bài là vừa đủ.</p>')
    + '<div class="card warn"><div class="lbl">Lời hứa của khóa học</div><p>Ai cũng có thể bị lừa, kể cả người lớn. <b>Bị lừa là lỗi của kẻ xấu, không phải lỗi của em.</b> Vô tình nhìn thấy điều xấu cũng không phải lỗi của em. Điều quan trọng nhất em học được ở đây là: <b>Có chuyện gì cũng kể với người lớn tin cậy.</b></p></div>'
    + mission('Mời bố hoặc mẹ đọc phần “Dành cho bố mẹ” ở cuối khóa. Sau đó cả nhà cùng ngồi xem bản đồ 7 lớp miễn dịch và đoán xem bài nào khó nhất.'),
}

# ---------- Bài 1 ----------
L['bai1'] = {
    'title': 'Bài 1 · Làn da số: Giữ kín thông tin cá nhân',
    'sub': 'Làn da bảo vệ cơ thể, thông tin bí mật bảo vệ em trên mạng',
    'html': tsum('Em biết thông tin nào phải giữ kín và tạo được mật khẩu mạnh.', [
        'Kể được 5 thông tin bí mật bằng 5 ngón tay.',
        'Biết ảnh cũng có thể làm lộ thông tin.',
        'Tự tạo được một mật khẩu mạnh.'])
    + story('Na đang chơi game thì một bạn trong game nhắn: “Cậu học trường nào? Nhà cậu ở gần chợ nào thế?”. Na định trả lời ngay vì bạn ấy rất vui tính. Bỗng Bạch Cầu Bảo bật đèn vàng: “Khoan đã! Làn da của mình sắp bị chọc thủng đấy!”')
    + card(1, 'Điều cần nhớ',
           ul(['Làn da giữ cho vi khuẩn không chui vào người. <b>Thông tin cá nhân</b> giữ cho kẻ xấu không tìm được em ngoài đời. Lộ thông tin giống như bị trầy da: Vi khuẩn dễ chui vào.',
               'Người em chỉ quen trên mạng là <b>người lạ</b>, dù bạn ấy nói chuyện rất vui.',
               '<b>5 bí mật</b> em không cho người lạ: Họ tên đầy đủ, địa chỉ nhà, trường và lớp, số điện thoại, mật khẩu.']))
    + FIG_GAP['ban-tay-bi-mat']
    + card(2, 'Ảnh cũng biết “nói chuyện”',
           '<p>Một bức ảnh có thể kể cho người lạ rất nhiều điều mà em không để ý:</p>'
           + ul(['Áo đồng phục có tên trường.', 'Biển số nhà, tên đường phía sau lưng em.', 'Ảnh có ghi vị trí (check-in) ở nhà hoặc ở trường.', 'Thời khóa biểu dán trên tường.'])
           + '<p>Trước khi gửi ảnh, em hỏi Bảo: “Ảnh này có lộ bí mật nào không?”, và hỏi bố mẹ.</p>')
    + card(3, 'Mật khẩu: Chìa khóa nhà của em',
           ul(['Mật khẩu mạnh là <b>một câu dài, dễ nhớ, khó đoán</b>, có thêm số và kí hiệu.',
               'Không dùng 123456, tên em hay ngày sinh: Kẻ xấu đoán ra rất nhanh.',
               'Mật khẩu <b>chỉ bố mẹ được biết</b>. Bạn thân cũng không được biết, vì bạn có thể vô tình kể cho người khác.']))
    + FIG_GAP['mat-khau']
    + card(4, 'Luyện tập',
           ol(['<b>Bàn tay bí mật:</b> Đặt bàn tay lên giấy, vẽ theo viền. Mỗi ngón ghi một bí mật, tô màu thật đẹp và dán ở góc học tập.',
               '<b>Xưởng mật khẩu:</b> Chọn 3 từ em thích (ví dụ: Mèo, Mướp, Ăn Cá), thêm một con số và một kí hiệu: <b>MeoMuopAnCa3Lan!</b>. Tự làm 2 mật khẩu theo cách này rồi đọc cho bố mẹ nghe (không viết ra chỗ người khác thấy).'])
           + age('Tìm trong album ảnh của gia đình 3 bức ảnh có thể làm lộ thông tin (đồng phục, biển số nhà…). Nói cho bố mẹ biết chi tiết nào làm lộ.'))
    + quiz([
        ('Một bạn trong game xin ảnh em mặc đồng phục “để xem trường cậu có đẹp không”.',
         'Không gửi. Em trả lời: “Tớ không gửi ảnh đâu.” Sau đó kể với bố mẹ. Ảnh đồng phục làm lộ trường của em.'),
        ('Bạn thân xin mật khẩu game để “cày hộ” cho em lên cấp.',
         'Từ chối nhẹ nhàng: “Mật khẩu thì chỉ bố mẹ tớ biết thôi.” Bạn tốt sẽ hiểu. Nếu lỡ cho rồi, nhờ bố mẹ đổi mật khẩu ngay.'),
        ('Em muốn đăng video nhảy, phía sau có cổng nhà và số nhà.',
         'Quay lại ở chỗ không thấy số nhà, hoặc nhờ bố mẹ xem trước khi đăng. Chỉ đăng khi bố mẹ đồng ý.')])
    + chant('“Thông tin của tớ, tớ giữ. Mật khẩu chỉ bố mẹ biết.”')
    + badge('Khiên Làn Da', 'Em nhận huy hiệu khi kể đủ 5 bí mật mà không nhìn bài và tự tạo được 1 mật khẩu mạnh.')
    + mission('Cùng bố mẹ mở một ứng dụng hoặc game em đang dùng. Kiểm tra: Tên hiển thị có lộ họ tên thật không? Ảnh đại diện có lộ trường không? Nếu có, nhờ bố mẹ sửa lại.'),
}

# ---------- Bài 2 ----------
L['bai2'] = {
    'title': 'Bài 2 · Mũi lọc khí: Người lạ, quà miễn phí và lừa đảo',
    'sub': 'Mũi lọc bụi trước khi vào phổi, em lọc tin nhắn trước khi bấm',
    'html': tsum('Em ngửi ra “mùi lạ” của tin nhắn lừa đảo và biết từ chối.', [
        'Nhận ra 4 mùi lạ của lừa đảo, dụ dỗ.',
        'Phân biệt “bất ngờ vui” và “bí mật xấu”.',
        'Nói được 3 câu từ chối rồi chặn và báo.'])
    + story('Na nhận được tin nhắn: “Chúc mừng! Bạn được tặng 5.000 kim cương miễn phí. Bấm link và nhập tài khoản để nhận trong 10 phút!”. Na mừng quá, ngón tay đã đặt lên nút. Bạch Cầu Bảo hắt xì liên tục: “Hắt xì! Mùi lạ quá, Na ơi!”')
    + FIG_GAP['mui-la']
    + card(1, 'Điều cần nhớ: 4 mùi lạ',
           ol(['<b>Quà quá hời:</b> Tặng kim cương, skin, tiền, điện thoại miễn phí.',
               '<b>Hối thúc:</b> “Chỉ còn 5 phút”, “nhanh lên kẻo mất”.',
               '<b>Đòi giữ bí mật:</b> “Đừng nói với bố mẹ”, “chuyện riêng của hai đứa mình”.',
               '<b>Xin thông tin hoặc ảnh:</b> Mật khẩu, mã OTP, số điện thoại của bố mẹ, ảnh của em.'])
           + '<p>Chỉ cần ngửi thấy <b>một</b> mùi lạ là em dừng tay, không bấm, và hỏi bố mẹ.</p>')
    + card(2, 'Bất ngờ vui hay bí mật xấu?',
           ul(['<b>Bất ngờ vui</b> làm em hồi hộp, vui vẻ, và sẽ được kể ra (ví dụ: Quà sinh nhật tặng mẹ).',
               '<b>Bí mật xấu</b> làm em lo, khó chịu, và bị dặn “không được kể”.',
               'Người lạ trên mạng có thể giả làm bạn cùng tuổi. <b>Người tốt thật sự không bao giờ bảo em giấu bố mẹ.</b>',
               'Bí mật xấu thì <b>luôn luôn được phép kể</b>, dù em đã lỡ hứa giữ kín.']))
    + card(3, 'Luyện tập',
           ol(['<b>Ngửi tin nhắn:</b> Nhờ bố mẹ đọc cho em 5 tin nhắn (thật hoặc tự nghĩ ra). Với mỗi tin, em nói “Thơm” (an toàn) hay “Hôi” (đáng ngờ), và chỉ ra mùi lạ nào.',
               '<b>Đóng vai từ chối:</b> Bố mẹ đóng “người lạ” mời chào. Em luyện 3 câu: “Tớ không cho thông tin này.” – “Tớ phải hỏi bố mẹ đã.” – “Tớ thoát đây.” Sau đó em chỉ cho bố mẹ nút <b>Chặn</b> và <b>Báo cáo</b> trong ứng dụng.'])
           + age('Tự viết một tin nhắn lừa đảo “giả” có đủ 4 mùi lạ, rồi đố bố mẹ tìm ra cả 4.'))
    + quiz([
        ('Tin nhắn: “Nhập số điện thoại của mẹ để nhận skin miễn phí”.',
         'Có 2 mùi lạ: Quà quá hời và xin thông tin. Em không bấm, không trả lời, đưa cho bố mẹ xem rồi xóa.'),
        ('Một người quen trên mạng tặng em thẻ nạp game và dặn “đừng nói với ai nhé”.',
         'Bị dặn giữ bí mật là bí mật xấu. Em không nhận thêm gì và kể ngay với bố mẹ, kể cả khi người đó rất tốt với em.'),
        ('Có người nhắn tự xưng là cô giáo mới, hỏi địa chỉ nhà em.',
         'Không trả lời. Hỏi lại bố mẹ hoặc cô giáo thật ở trường. Cô giáo thật sẽ liên lạc với bố mẹ, không hỏi riêng em trên mạng.')])
    + chant('“Quà to, giục gấp, bảo giấu: Dừng tay, hỏi bố mẹ đầu tiên.”')
    + badge('Mũi Thính', 'Em nhận huy hiệu khi chỉ đúng mùi lạ ở cả 3 tình huống trên mà không cần xem đáp án.')
    + mission('Kể cho bố mẹ 4 mùi lạ. Cả nhà thống nhất một <b>mật mã gia đình</b> (một từ chỉ nhà mình biết). Khi có ai tự nhận là người quen nhắn xin tiền hay đến đón em, bố mẹ và em hỏi mật mã này để kiểm tra.'),
}

# ---------- Bài 3 ----------
L['bai3'] = {
    'title': 'Bài 3 · Bạch cầu trinh sát: Tin giả, ảnh ghép và AI',
    'sub': 'Không tin ngay, không sợ ngay: Kiểm tra rồi mới quyết định',
    'html': tsum('Em biết thông tin trên mạng có thể sai và biết kiểm tra trước khi tin.', [
        'Hỏi được 3 câu hỏi trinh sát.',
        'Nhận ra vài dấu hiệu của ảnh do AI tạo hoặc bị cắt ghép.',
        'Biết AI cũng có thể trả lời sai.'])
    + story('Na xem một video “cá mập bơi trên đường phố Vinh sau cơn mưa”. Na định gửi ngay cho cả lớp. Bảo giơ kính lúp lên: “Ai làm video này? Làm để làm gì? Có ai khác nói giống vậy không?”')
    + card(1, 'Điều cần nhớ',
           ul(['Bạch cầu không tấn công mọi thứ. Nó <b>kiểm tra trước</b> rồi mới quyết định. Em cũng vậy: Không tin ngay, không sợ ngay.',
               'Bây giờ <b>AI có thể tạo ảnh, giọng nói và video trông như thật</b>. Ảnh cũng có thể bị cắt ghép.',
               'AI trả lời bài tập cũng có thể sai, nên em phải kiểm tra lại bằng sách hoặc hỏi thầy cô.',
               'Tin làm em <b>giật mình hoặc tức giận</b> thường được làm ra để em bấm chia sẻ. Tim đập nhanh là lúc cần chậm lại.']))
    + FIG_GAP['3-cau-hoi']
    + FIG_GAP['dau-hieu-ai']
    + card(2, 'Luyện tập',
           ol(['<b>Thật hay giả?</b> Cùng bố mẹ tìm 4 bức ảnh hoặc tin trên mạng (bố mẹ chọn giúp). Em đoán thật hay giả, rồi tìm manh mối: Bóng đổ, ngón tay, chữ, nguồn tin.',
               '<b>Bắt lỗi AI:</b> Nhờ bố mẹ hỏi một trợ lý AI 3 câu đố kiến thức em đã học (ví dụ: Thủ đô, phép tính, con vật). Em dò sách giáo khoa để kiểm tra từng câu trả lời.'])
           + age('Làm “phóng viên nhí”: Chọn một tin, dùng 3 câu hỏi trinh sát để kiểm tra, rồi nói kết luận cho bố mẹ nghe trong 1 phút.'))
    + quiz([
        ('Video quảng cáo: “Ăn quả này mỗi ngày, một tuần cao thêm 10 cm!”.',
         'Hỏi 3 câu: Ai làm? Người bán hàng. Để làm gì? Để bán. Ai nói giống vậy? Không có bác sĩ hay sách nào nói thế. Kết luận: Không tin, không chia sẻ.'),
        ('Ảnh ca sĩ em yêu thích đang nói xấu bạn em, trông rất thật.',
         'Có thể là ảnh do AI tạo hoặc cắt ghép. Em tìm nguồn khác trước khi tin, và không gửi ảnh đó cho ai.'),
        ('Em hỏi AI một bài toán và AI trả lời rất tự tin.',
         'Tự tin chưa chắc đã đúng. Em tự làm lại hoặc so với sách. Nếu khác nhau, hỏi thầy cô hoặc bố mẹ.')])
    + chant('“Ai làm, làm gì, ai nói giống? Chưa rõ thì chưa chia sẻ.”')
    + badge('Mắt Trinh Sát', 'Em nhận huy hiệu khi dùng đủ 3 câu hỏi trinh sát để kiểm tra một tin thật.')
    + mission('Chọn một tin bố mẹ vừa đọc trên Zalo hoặc Facebook. Cả nhà cùng trả lời 3 câu hỏi trinh sát. Tin đó đáng tin đến đâu?'),
}

# ---------- Bài 4 ----------
L['bai4'] = {
    'title': 'Bài 4 · Kháng thể cảm xúc: Khi gặp điều đáng sợ',
    'sub': 'Vô tình thấy điều xấu không phải lỗi của em. Giấu đi mới làm em khổ hơn.',
    'html': tsum('Em biết làm gì khi thấy điều làm mình sợ, khó chịu hoặc bối rối trên mạng.', [
        'Gọi tên được cảm xúc và chỗ “chuông kháng thể” reo trên cơ thể.',
        'Làm thành thạo 3 bước Dừng – Thở – Kể.',
        'Biết mình không có lỗi khi vô tình nhìn thấy.'])
    + story('Na đang xem hoạt hình thì video tự chuyển sang một cảnh rất đáng sợ. Na tắt vội. Tối đó Na không ngủ được, nhưng lại không dám kể vì sợ mẹ cấm xem YouTube. Bảo khẽ nói: “Na ơi, kháng thể của cậu đang báo động đấy. Mình làm 3 bước nhé.”')
    + card(1, 'Điều cần nhớ',
           ul(['Trên mạng có những thứ không dành cho trẻ em: Cảnh bạo lực, hình ảnh của người lớn, thử thách nguy hiểm, lời lẽ xúc phạm. <b>Vô tình thấy không phải lỗi của em.</b>',
               'Cơ thể báo động trước cả khi đầu kịp nghĩ. Đó là <b>chuông kháng thể</b>, rất đáng tin.',
               'Thử thách trên mạng có thể làm đau mình hoặc người khác thì <b>không bao giờ làm</b>, dù nhiều người làm.']))
    + FIG_GAP['chuong']
    + card(2, 'Ba bước Dừng – Thở – Kể',
           ol(['<b>DỪNG:</b> Tắt màn hình hoặc úp máy xuống. Không bấm thêm, không xem tiếp “cho biết”.',
               '<b>THỞ:</b> Thở hình hộp. Hít vào đếm 4, giữ đếm 4, thở ra đếm 4, giữ đếm 4. Lặp lại 3 lần.',
               '<b>KỂ:</b> Kể với một người lớn tin cậy, càng sớm càng tốt. Em có thể bắt đầu bằng câu: “Mẹ ơi, con vừa thấy một thứ làm con sợ. Mẹ nghe con kể được không?”']))
    + FIG_GAP['dung-tho-ke']
    + card(3, 'Luyện tập',
           ol(['<b>Nhiệt kế cảm xúc:</b> Bố mẹ kể bằng lời vài tình huống (không mở video thật). Em chấm mức cảm xúc từ 1 (bình thường) đến 5 (rất sợ) và chỉ chỗ chuông reo trên cơ thể.',
               '<b>Tập 3 bước:</b> Bố mẹ hô một tình huống, em làm động tác úp máy, thở hình hộp, rồi nói câu mở lời. Làm 3 lần cho thuộc.'])
           + age('Viết ra giấy 3 người em có thể kể khi chuông kháng thể reo, và cách em sẽ mở lời với từng người.'))
    + quiz([
        ('Đang xem hoạt hình, video tự chuyển sang cảnh rất đáng sợ.',
         'Dừng – Thở – Kể. Tắt ngay, không xem tiếp “cho biết”, thở hình hộp rồi kể với bố mẹ. Em không có lỗi gì cả.'),
        ('Cả lớp rủ nhau làm một thử thách nhịn thở rồi quay video.',
         'Thử thách này có thể làm em ngất hoặc nguy hiểm hơn. Em không làm, dù nhiều bạn làm, và báo cho người lớn biết.'),
        ('Em lỡ bấm vào một trang có hình ảnh người lớn, em thấy xấu hổ.',
         'Dừng ngay và thoát ra. Em không có lỗi. Kể với bố mẹ để bố mẹ cài chế độ an toàn, giúp em không gặp lại.')])
    + chant('“Dừng – Thở – Kể. Thấy sợ không phải lỗi, giấu đi mới là lỗi.”')
    + badge('Kháng Thể Bình Tĩnh', 'Em nhận huy hiệu khi làm trọn 3 bước và nói được câu mở lời với bố mẹ.')
    + mission('Bố mẹ đọc to cho em nghe Lời hứa của bố mẹ trong phần “Dành cho bố mẹ”: “Con kể thì bố mẹ không phạt vì con đã kể.”'),
}

# ---------- Bài 5 ----------
L['bai5'] = {
    'title': 'Bài 5 · Dinh dưỡng số: Thời gian màn hình và giấc ngủ',
    'sub': 'Video ngắn giống như kẹo: Ngon, nhưng ăn cả gói thì đau bụng',
    'html': tsum('Em tự cân bằng được “bữa ăn số” và giữ giờ ngủ.', [
        'Hiểu vì sao video ngắn và game rất khó dừng.',
        'Tự lập đĩa ăn số cân bằng cho một ngày.',
        'Dùng được 2 kĩ thuật tự dừng.'])
    + story('Na định xem “một video nữa thôi” rồi đi ngủ. Ngẩng lên thì đã 11 giờ đêm. Sáng hôm sau Na mệt, cáu với em và quên mang bài tập. Bảo ngáp dài: “Tớ cũng mệt lắm. Đêm là lúc tớ sửa chữa cơ thể, mà cậu không cho tớ làm việc!”')
    + card(1, 'Điều cần nhớ',
           ul(['Cơ thể cần ăn đủ chất. Đầu óc cũng cần <b>bữa ăn số</b> cân bằng.',
               'Các ứng dụng được làm ra để em xem tiếp: Video sau tự chạy, chuỗi điểm danh, phần thưởng bất ngờ. Khó dừng <b>không phải vì em hư</b>, mà vì chúng được làm ra như vậy.',
               '<b>Giấc ngủ</b> là lúc hệ miễn dịch, cả thật lẫn số, tự sửa chữa. Tắt màn hình ít nhất 1 giờ trước khi ngủ, để máy ngoài phòng ngủ.']))
    + FIG_GAP['dia-an-so']
    + card(2, 'Hai kĩ thuật tự dừng',
           ol(['<b>Hẹn giờ trước khi mở:</b> Đặt đồng hồ trước khi bắt đầu xem hoặc chơi, không đặt giữa chừng.',
               '<b>Điểm dừng tự nhiên:</b> Dừng ở cuối màn chơi, cuối tập phim. Không bắt đầu một trận mới khi chỉ còn 5 phút.']))
    + card(3, 'Luyện tập',
           ol(['<b>Thực đơn số của em:</b> Vẽ hai cái đĩa. Đĩa 1 tô theo ngày nghỉ vừa rồi của em. Đĩa 2 tô theo đĩa cân bằng em mong muốn. So sánh hai đĩa.',
               '<b>Thí nghiệm một video nữa:</b> Đoán xem 10 video ngắn mất bao nhiêu phút. Rồi nhờ bố mẹ bấm giờ khi em xem thật. Đa số mọi người đều đoán thiếu.',
               '<b>10 việc vui không màn hình:</b> Viết ra 10 việc em thích làm mà không cần màn hình và dán ở nhà.'])
           + age('Tự ghi lại thời gian dùng màn hình của em trong 3 ngày (bố mẹ giúp xem trong cài đặt máy) và tự đặt mục tiêu cho tuần sau.'))
    + quiz([
        ('10 giờ tối, em tự nhủ “một video nữa thôi”.',
         'Dùng điểm dừng tự nhiên: Xem hết video đang xem rồi tắt, cất máy vào trạm sạc. Không mở video mới.'),
        ('Game có quà điểm danh, nếu nghỉ một ngày là mất chuỗi.',
         'Chuỗi điểm danh được làm ra để giữ em lại. Mất chuỗi không sao cả, giấc ngủ và bài vở quan trọng hơn.'),
        ('Em định chơi game “một chút”, nhưng chưa đặt giờ.',
         'Hẹn giờ trước khi mở: Đặt đồng hồ, ví dụ 30 phút, rồi mới bắt đầu chơi.')])
    + chant('“Hẹn giờ trước khi mở, dừng ở cuối màn. Ngủ đủ là khiên mạnh nhất.”')
    + badge('Đĩa Cân Bằng', 'Em nhận huy hiệu khi lập được thực đơn số có phần “Không màn hình” lớn nhất và làm theo được 3 ngày.')
    + mission('Cả nhà cùng đặt một <b>trạm sạc gia đình</b> ở ngoài phòng ngủ. Mọi thiết bị, kể cả điện thoại của bố mẹ, về trạm trước giờ ngủ.'),
}

# ---------- Bài 6 ----------
L['bai6'] = {
    'title': 'Bài 6 · Vắc xin tử tế: Bắt nạt trên mạng',
    'sub': 'Sau màn hình là một trái tim thật',
    'html': tsum('Em nhận ra bắt nạt trên mạng, biết tự bảo vệ và biết giúp bạn.', [
        'Nhận ra các kiểu bắt nạt trên mạng.',
        'Biết 4 bước khi mình bị bắt nạt.',
        'Chọn được cách giúp bạn hợp với mình.'])
    + story('Nhóm chat của lớp Na đăng ảnh bạn Minh ngủ gật, kèm một câu chế giễu. Rất nhiều bạn thả biểu tượng cười. Na không thấy vui chút nào, nhưng Na sợ nếu lên tiếng sẽ bị cả nhóm trêu. Bảo nói: “Na ơi, tiêm vắc xin tử tế nhé. Cậu có nhiều cách giúp Minh hơn cậu nghĩ đấy.”')
    + card(1, 'Điều cần nhớ',
           ul(['<b>Bắt nạt trên mạng</b> là liên tục làm người khác buồn, xấu hổ hoặc sợ: Chế ảnh, đặt biệt danh xấu, loại bạn khỏi nhóm, lan tin đồn, giả mạo tài khoản của bạn.',
               'Thả biểu tượng cười, chia sẻ tiếp cũng là <b>góp sức</b> vào bắt nạt.',
               'Người đứng xem có sức mạnh lớn nhất để dừng bắt nạt lại.',
               'Trước khi gửi, em tự hỏi: <b>“Nếu nói trước mặt bạn ấy, mình có nói câu này không?”</b>']))
    + card(2, 'Khi em bị bắt nạt: 4 bước',
           ol(['<b>Không đáp trả</b>, kẻ bắt nạt đang chờ em nổi giận.', '<b>Chụp màn hình</b> để giữ bằng chứng.',
               '<b>Chặn và báo cáo</b> tài khoản đó.', '<b>Kể với người lớn</b> tin cậy.']))
    + FIG_GAP['bac-thang']
    + card(3, 'Luyện tập',
           ol(['<b>Tờ giấy nhàu:</b> Vò nát một tờ giấy rồi cố vuốt phẳng lại. Nếp nhăn vẫn còn. Lời nói ác trên mạng cũng vậy, xóa đi rồi vẫn để lại vết.',
               '<b>Viết lại tin nhắn:</b> Biến 3 tin nhắn này thành lời tử tế: “Bài thuyết trình của cậu chán phèo.” – “Ai cho cậu vào nhóm này?” – “Ảnh cậu trông buồn cười quá.”'])
           + age('Nghĩ xem nếu em là Minh, em muốn bạn bè làm gì nhất? Viết một tin nhắn hỏi thăm mà em sẽ gửi cho Minh.'))
    + quiz([
        ('Nhóm lớp chế ảnh một bạn, mọi người thả biểu tượng cười.',
         'Không cười theo, không chia sẻ. Nhắn riêng hỏi thăm bạn ấy. Kể với cô giáo hoặc bố mẹ để người lớn giúp dừng lại.'),
        ('Một tài khoản lạ liên tục nhắn chửi em.',
         'Không đáp trả. Chụp màn hình, chặn và báo cáo, rồi kể với bố mẹ.'),
        ('Em đang rất giận một bạn và định nhắn một câu thật cay.',
         'Dừng lại và tự hỏi: Nếu nói trước mặt bạn, mình có nói câu này không? Đợi bình tĩnh rồi nói chuyện trực tiếp, hoặc nhờ người lớn giúp.')])
    + chant('“Sau màn hình là một trái tim. Không cười theo, không chia sẻ, có thể giúp.”')
    + badge('Trái Tim Dũng Cảm', 'Em nhận huy hiệu khi chọn được một cách giúp bạn bị bắt nạt và giải thích vì sao em chọn cách đó.')
    + mission('Em và bố mẹ, mỗi người kể một lần mình từng thấy ai đó bị trêu (trên mạng hoặc ngoài đời) và lúc đó mình đã làm gì. Nếu được làm lại, mình sẽ làm gì?'),
}

# ---------- Bài 7 ----------
L['bai7'] = {
    'title': 'Bài 7 · Đội quân hỗ trợ: Người lớn tin cậy',
    'sub': 'Không tế bào nào chiến đấu một mình',
    'html': tsum('Em có Bàn tay tin cậy và kế hoạch an toàn của riêng mình.', [
        'Viết được tên 5 người lớn em có thể kể.',
        'Biết gọi 111 khi cần giúp gấp.',
        'Ôn lại cả 7 lớp miễn dịch.'])
    + story('Bảo kể cho Na một bí mật của hệ miễn dịch: “Không tế bào nào chiến đấu một mình đâu. Khi gặp vi khuẩn mạnh, tụi tớ phát tín hiệu gọi đồng đội. Cậu cũng có đồng đội đấy, Na ạ.”')
    + card(1, 'Điều cần nhớ',
           ul(['Có những chuyện quá lớn để em tự xử lí. <b>Nhờ giúp là thông minh, không phải yếu đuối.</b>',
               '<b>Bàn tay tin cậy:</b> 5 ngón là 5 người lớn em có thể kể. Nếu người thứ nhất bận hoặc không nghe, em kể với người thứ hai.',
               'Khi cần giúp gấp mà không có ai bên cạnh: Gọi <b>Tổng đài quốc gia bảo vệ trẻ em 111</b>. Gọi miễn phí.']))
    + FIG_GAP['ban-tay-tin-cay']
    + card(2, 'Kế hoạch an toàn của em',
           ul(['Em biết nút <b>Chặn</b> và <b>Báo cáo</b> ở ứng dụng em hay dùng.', 'Em biết cách <b>chụp màn hình</b> để giữ bằng chứng.',
               'Em biết cách <b>thoát ra và tắt máy</b> ngay khi chuông kháng thể reo.', 'Em thuộc câu mở lời: “Con vừa gặp một chuyện trên mạng, bố mẹ nghe con kể nhé.”']))
    + card(3, 'Luyện tập',
           ol(['<b>Bàn tay tin cậy:</b> Vẽ bàn tay, ghi tên 5 người lớn. Đánh dấu sao vào 2 người em gọi điện được ngay.',
               '<b>Thử thách tổng hợp:</b> Làm phần “Thử thách tổng hợp” ngay sau bài này để ôn cả 7 lớp miễn dịch.',
               '<b>Dạy lại bố mẹ:</b> Em làm thầy giáo, dạy bố mẹ một câu thần chú em thích nhất.']))
    + quiz([
        ('Em kể với mẹ nhưng mẹ đang bận và gạt đi.',
         'Kể với ngón tay thứ hai trong Bàn tay tin cậy. Hoặc nói với mẹ: “Chuyện này quan trọng, lúc nào mẹ rảnh mẹ nghe con nhé.”'),
        ('Có người lạ trên mạng dọa sẽ đăng ảnh của em nếu em không làm theo.',
         'Không làm theo, không trả lời. Chụp màn hình và kể ngay với bố mẹ. Đây là chuyện người lớn phải xử lí giúp em, em không có lỗi.'),
        ('Em gặp chuyện rất sợ mà không có người lớn nào ở bên.',
         'Gọi 111, Tổng đài quốc gia bảo vệ trẻ em. Gọi miễn phí, sẽ có người lắng nghe và giúp em.')])
    + chant('“Giữ kín – Ngửi lạ – Trinh sát – Dừng Thở Kể – Ăn số cân bằng – Tử tế – Gọi đồng đội.”')
    + badge('Chiến Binh Miễn Dịch Số', 'Em nhận huy hiệu khi hoàn thành Bàn tay tin cậy và làm đúng ít nhất 10 trong 12 tình huống ở Thử thách tổng hợp.')
    + '<div class="card goal"><div class="lbl">Lời hứa của Chiến binh miễn dịch số</div><p>Em giữ kín thông tin của mình. Em kiểm tra trước khi tin. Em dừng lại khi thấy điều xấu. Em đối xử tử tế trên mạng. Và có chuyện gì, em luôn kể với người lớn tin cậy.</p></div>'
    + mission('Dán Bàn tay tin cậy và Kế hoạch an toàn cạnh bàn học hoặc trạm sạc gia đình. Đọc to Lời hứa của Chiến binh miễn dịch số cho cả nhà nghe.'),
}

# ---------- Thử thách tổng hợp ----------
BANK = [
    ('Bạn trong game xin ảnh em mặc đồng phục.', 'Làn da số', 'Không gửi; trả lời “Tớ không gửi ảnh”; kể với bố mẹ.'),
    ('Bạn thân xin mật khẩu game để “cày hộ”.', 'Làn da số', 'Từ chối nhẹ nhàng; mật khẩu chỉ bố mẹ biết.'),
    ('Tin nhắn: “Nhập số điện thoại của mẹ để nhận skin miễn phí”.', 'Mũi lọc khí', 'Quà quá hời và xin thông tin: Không bấm, đưa bố mẹ xem rồi xóa.'),
    ('Người quen trên mạng tặng thẻ nạp và dặn “đừng nói với ai”.', 'Mũi lọc khí', 'Bí mật xấu: Kể ngay với người lớn.'),
    ('Người tự xưng là cô giáo mới nhắn xin địa chỉ nhà.', 'Mũi lọc khí', 'Không trả lời; hỏi lại bố mẹ hoặc cô giáo thật.'),
    ('Video: “Ăn quả này một tuần cao thêm 10 cm”.', 'Trinh sát', 'Hỏi 3 câu trinh sát; không tin, không chia sẻ.'),
    ('Ảnh ca sĩ nói xấu bạn em, trông rất thật.', 'Trinh sát', 'Có thể do AI tạo hoặc ghép; tìm nguồn khác trước khi tin.'),
    ('Video hoạt hình tự chuyển sang cảnh đáng sợ.', 'Kháng thể cảm xúc', 'Dừng – Thở – Kể; không xem tiếp.'),
    ('Cả lớp rủ làm thử thách nhịn thở quay video.', 'Kháng thể cảm xúc', 'Có thể nguy hiểm: Không làm; báo người lớn.'),
    ('“Một video nữa thôi” lúc 10 giờ tối.', 'Dinh dưỡng số', 'Dừng ở cuối video này; máy về trạm sạc.'),
    ('Nhóm lớp chế ảnh một bạn, mọi người thả biểu tượng cười.', 'Vắc xin tử tế', 'Không cười theo; nhắn hỏi thăm bạn; báo cô giáo.'),
    ('Em kể với mẹ nhưng mẹ đang bận và gạt đi.', 'Đội quân hỗ trợ', 'Kể với ngón tay thứ hai trong Bàn tay tin cậy.'),
]
L['thuthach'] = {
    'title': 'Thử thách tổng hợp · 12 tình huống',
    'sub': 'Ôn cả 7 lớp miễn dịch trước khi nhận huy hiệu Chiến binh',
    'html': tsum('Em ôn lại cả khóa bằng 12 tình huống thật.', [
        'Với mỗi tình huống: Chọn màu đèn, nói cách làm, rồi mới xem đáp án.',
        'Đúng từ 10 tình huống trở lên là em đã sẵn sàng làm Chiến binh miễn dịch số.'])
    + FIG_GAP['den']
    + '<section class="tcard tprac"><h4><span class="tn">★</span>12 tình huống</h4>'
    + ''.join(f'<div class="hmds-q"><p><b>{i}.</b> {q}</p><details><summary>Xem cách làm đúng</summary><p><b>Lớp miễn dịch: {layer}.</b> {a}</p></details></div>'
              for i, (q, layer, a) in enumerate(BANK, 1))
    + '</section>'
    + card(1, 'Trò chơi cùng cả nhà',
           ul(['<b>Bạch Cầu nói:</b> Giống trò “Simon nói”. “Bạch Cầu nói: Chặn!” thì làm động tác giơ khiên; “Bạch Cầu nói: Kể!” thì giơ tay lên. Không có chữ “Bạch Cầu nói” mà vẫn làm là thua.',
               '<b>Đèn giao thông:</b> Một người đọc tình huống, cả nhà cùng giơ màu xanh, vàng hoặc đỏ. Nếu khác màu nhau thì cùng giải thích vì sao.',
               '<b>Đố mùi lạ:</b> Mỗi người tự nghĩ một tin nhắn lừa đảo, người khác tìm xem có những mùi lạ nào.']))
    + '<div class="card ok"><div class="lbl">Bảng tự đánh giá</div><p>Tô 1 đến 3 ngôi sao cho mỗi câu: ★ Chưa chắc · ★★ Khá tự tin · ★★★ Rất tự tin.</p>'
    + ul(['Em biết thông tin nào không được cho người lạ.', 'Em nhận ra được tin nhắn lừa đảo.', 'Em biết kiểm tra một tin trước khi tin.',
          'Khi thấy điều đáng sợ, em biết phải làm gì.', 'Em tự dừng xem được khi hết giờ.', 'Em biết giúp bạn khi bạn bị trêu trên mạng.',
          'Em có ít nhất 3 người lớn để kể chuyện.'])
    + '<p>Câu nào chỉ có 1 sao, em mở lại bài đó học thêm một lần nhé.</p></div>',
}

# ---------- Dành cho bố mẹ ----------
L['phuhuynh'] = {
    'title': 'Dành cho bố mẹ · Đồng hành cùng con',
    'sub': 'Hệ miễn dịch số của con chỉ vững khi bố mẹ là nơi an toàn để con kể chuyện',
    'html': '<div class="tsum"><div class="tsum-l">Điều quan trọng nhất</div><p>Phần mềm kiểm soát giúp giảm nguy cơ, nhưng niềm tin mới là lớp bảo vệ cuối cùng. Trẻ 8–11 tuổi thường giấu chuyện vì sợ bị phạt hoặc bị tịch thu máy.</p></div>'
    + card(1, 'Con 8–11 tuổi suy nghĩ thế nào',
           ul(['<b>Tư duy cụ thể:</b> Con hiểu qua hình ảnh và câu chuyện hơn là khái niệm như “quyền riêng tư”. Vì vậy khóa học dùng ẩn dụ hệ miễn dịch.',
               '<b>Thích quy tắc rõ ràng:</b> Mỗi bài có một câu thần chú ngắn để con thuộc.',
               '<b>Cần cảm thấy mình giỏi:</b> Hãy khen nỗ lực cụ thể và để con làm “chuyên gia” dạy lại bố mẹ.',
               '<b>Khả năng tự dừng còn non:</b> Không nên chỉ trông chờ vào “ý chí” của con. Bố mẹ cùng con đặt giới hạn và thói quen.',
               '<b>Bắt đầu coi trọng bạn bè:</b> Con sợ bị ra rìa nhóm, nên cần luyện cách từ chối mà vẫn giữ được bạn.']))
    + '<div class="card goal"><div class="lbl">Lời hứa của bố mẹ (đọc to với con sau Bài 4)</div><p>“Khi con kể với bố mẹ một chuyện trên mạng, bố mẹ sẽ nghe hết trước khi nói. Bố mẹ không phạt con vì con đã kể, và không tịch thu máy chỉ vì con gặp chuyện xấu. Chúng ta sẽ cùng nhau xử lí.”</p></div>'
    + card(2, 'Khi con kể một chuyện khó',
           ol(['<b>Giữ bình tĩnh trên mặt.</b> Con đọc nét mặt bố mẹ trước khi nghe lời. Thở chậm một nhịp trước khi nói.',
               '<b>Cảm ơn con đã kể:</b> “Bố mẹ rất vui vì con nói ra.”',
               '<b>Hỏi mở, không tra hỏi:</b> “Rồi sao nữa?”, “Con thấy thế nào?” thay vì “Sao con lại vào đó?”.',
               '<b>Khẳng định không phải lỗi của con</b> khi con bị lừa, bị bắt nạt hoặc vô tình thấy nội dung xấu.',
               '<b>Cùng hành động:</b> Chụp màn hình, chặn, báo cáo; báo nhà trường nếu liên quan bạn cùng lớp.',
               '<b>Hỏi lại sau 1–2 ngày</b> xem con còn lo không.']))
    + card(3, 'Thiết lập ở nhà',
           ul(['Mỗi người dùng tài khoản riêng trên máy tính gia đình; tài khoản của con là tài khoản thường, bố mẹ giữ tài khoản quản trị.',
               'Bật chế độ dành cho trẻ em: YouTube Kids hoặc tài khoản có giám sát, Google Family Link, Microsoft Family Safety, Thời gian sử dụng (Screen Time) trên iPhone, iPad.',
               'Con dùng máy ở phòng chung; đặt trạm sạc gia đình ngoài phòng ngủ.',
               'Tắt thanh toán trong ứng dụng, hoặc đặt chế độ bố mẹ duyệt từng lần mua.',
               'Đa số mạng xã hội (TikTok, Facebook, Instagram) quy định từ 13 tuổi. Nếu con đã có tài khoản, hãy cùng con cài chế độ riêng tư và tắt tin nhắn từ người lạ thay vì xóa lén.',
               'Bố mẹ làm gương: Không dùng điện thoại trong bữa ăn; hỏi ý con trước khi đăng ảnh của con lên mạng.']))
    + card(4, 'Những điều nên tránh',
           ul(['Kể chuyện đáng sợ để răn đe: Con lo âu nhưng không biết cách ứng phó.',
               'Kiểm tra điện thoại lén lút: Khi con phát hiện, niềm tin mất nhanh hơn lợi ích thu được. Hãy nói rõ với con quy tắc giám sát của nhà mình.',
               'So sánh “con nhà người ta không chơi game”, hoặc cấm tuyệt đối rồi bỏ lửng.']))
    + card(5, 'Dấu hiệu cần quan tâm sâu hơn',
           '<p>Nhất là khi nhiều dấu hiệu xuất hiện cùng lúc hoặc kéo dài hơn 2 tuần:</p>'
           + ul(['Đột ngột giấu màn hình, tắt máy hoặc chuyển ứng dụng khi người lớn đến gần.',
                 'Buồn bã, cáu gắt hoặc sợ hãi sau khi dùng máy; không muốn đi học, tránh mặt bạn bè.',
                 'Giấc ngủ thay đổi, dùng máy lén lút ban đêm.',
                 'Có quà, thẻ nạp, vật phẩm trong game hoặc tiền không rõ nguồn gốc.',
                 'Nhắc tới một người bạn mạng lớn tuổi hơn, hoặc nói dối về người mình đang nhắn tin.',
                 'Mất tiền trong tài khoản gia đình, hoặc con xin mã OTP.'])
           + '<p>Khi thấy các dấu hiệu này, hãy trò chuyện riêng với con theo 6 bước ở trên. Nếu có dấu hiệu bị xâm hại, bị đe dọa, hoặc con có ý làm hại bản thân, liên hệ ngay <b>Tổng đài quốc gia bảo vệ trẻ em 111</b> (miễn phí), cơ quan công an hoặc chuyên gia tâm lí. Giữ lại ảnh chụp màn hình, không xóa tin nhắn trước khi được hướng dẫn.</p>')
    + card(6, 'Cách đồng hành với khóa học',
           ul(['Mỗi ngày con học một bài, khoảng 30–45 phút; bố mẹ ngồi cùng con ở phần Luyện tập và Thử tài trinh sát.',
               'Mỗi bài có một “Nhiệm vụ cùng bố mẹ”. Đây là phần quan trọng nhất, vì nó biến bài học thành thói quen của cả nhà.',
               'Khen con khi con nhận huy hiệu của bài, và để con dạy lại bố mẹ câu thần chú.'])),
}

ORDER = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'thuthach', 'phuhuynh']
out = {k: {'title': L[k]['title'], 'sub': L[k]['sub'], 'html': L[k]['html']} for k in ORDER}

# Kiểm tra: không còn giọng giáo án lớp học; mọi hình đều có mô tả.
text = ' '.join(re.sub(r'<[^>]+>', ' ', v['html']) for v in out.values())
for bad in ['Giáo viên', 'giáo viên', 'Cả lớp gi', 'Chia nhóm', 'phiếu']:
    assert bad not in text, bad
for k, v in out.items():
    assert v['html'].count('<svg') == v['html'].count('aria-label='), k

js = ('// Giáo trình "Hệ miễn dịch số" (trẻ 8–11 tuổi): mở đầu, 7 bài, thử thách tổng hợp và phần dành cho bố mẹ; có hình minh họa SVG.\n'
      '// Sinh bởi tools/build-he-mien-dich-so.py; đừng sửa tay.\n'
      'window.HE_MIEN_DICH_SO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(ROOT / 'renderer/he-mien-dich-so-content.js').write_text(js, encoding='utf8')
print({k: (len(v['html']), v['html'].count('<svg')) for k, v in out.items()})
