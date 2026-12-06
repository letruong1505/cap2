"""Hình vẽ SVG dùng chung cho các khóa Kỹ năng (nhân vật Na, Bảo, bóng thoại, hộp, mũi tên). Chạy offline, không phụ thuộc thư viện."""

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
