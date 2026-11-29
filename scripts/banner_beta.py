"""Карточка пробной версии 1.3 для README (.github/beta-1.3-dark.svg и beta-1.3-light.svg).
Сделана по образцу основного баннера (scripts/banner.py): слева логотип, заголовок, список и команда установки,
справа «живая» панель с мини-версиями новых компонентов (Input, Select, Tooltip, Window).
Запуск из папки parz-ui:  python scripts/banner_beta.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banner import THEMES, FONT, MONO, OUT, W, H, anim, logo_inner  # noqa: E402

NEW = ['Window', 'Dialog', 'Tooltip', 'Input', 'Select']


def fields(c, a, x0, y0, w):
    """Parz Input с мигающим курсором и Parz Select."""
    fw = (w - 14) / 2
    x1 = x0 + fw + 14
    blink = [(0, 1), (.1, 0), (.2, 1), (.3, 0), (.4, 1), (.5, 0), (.6, 1), (.7, 0), (.8, 1), (.9, 0), (1, 1)]
    box = f'width="{fw}" height="58" rx="15" fill="{c["panel"]}" fill-opacity="{c["card_op"]}"'
    return f'''
    <rect x="{x0}" y="{y0}" {box} stroke="{c["acc"]}" stroke-width="1.5"/>
    <text x="{x0 + 16}" y="{y0 + 22}" font-size="11.5" font-weight="600" fill="{c["acc"]}">Name</text>
    <text x="{x0 + 16}" y="{y0 + 43}" font-size="16" font-weight="600" fill="{c["text"]}">Ani</text>
    <rect x="{x0 + 45}" y="{y0 + 29}" width="1.8" height="18" rx=".9" fill="{c["acc"]}">{anim("opacity", blink, a)}</rect>
    <rect x="{x1}" y="{y0}" {box} stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    <text x="{x1 + 16}" y="{y0 + 22}" font-size="11.5" font-weight="600" fill="{c["mut"]}">City</text>
    <text x="{x1 + 16}" y="{y0 + 43}" font-size="16" font-weight="600" fill="{c["text"]}">Yerevan</text>
    <path d="M{x1 + fw - 30} {y0 + 26}l6 6 6-6" fill="none" stroke="{c["mut"]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'''


def tooltip(c, a, x0, y0, w):
    """Одна подсказка перетекает между кнопками и меняет ширину."""
    cx = [x0 + w * k for k in (.2, .5, .8)]
    ww = [64, 118, 82]
    names = ['Save', 'Share a link', 'Delete']
    seq = [(0, 0), (.24, 0), (.33, 1), (.57, 1), (.66, 2), (.88, 2), (1, 0)]
    xs = [(t, round(cx[k] - ww[k] / 2, 1)) for t, k in seq]
    out = f'<rect x="{xs[0][1]}" y="{y0}" width="{ww[0]}" height="32" rx="11" fill="{c["text"]}">{anim("x", xs, a)}{anim("width", [(t, ww[k]) for t, k in seq], a)}</rect>'
    icons = ['M-6 -7h12v14l-6-4.5-6 4.5z', 'M-5 -2v8h10v-8M0 2v-10M-4 -4l4-4 4 4', 'M-7 -5h14M-5 -5l1 12h8l1-12M-2.5 -5v-2.5h5v2.5']
    for k in range(3):
        op = [(0, int(k == 0)), (.22, int(k == 0)), (.25, 0), (.32, 0), (.35, int(k == 1)), (.55, int(k == 1)), (.58, 0), (.65, 0), (.68, int(k == 2)), (.86, int(k == 2)), (.9, 0), (.97, 0), (1, int(k == 0))]
        out += (f'<text x="{cx[k]}" y="{y0 + 21}" text-anchor="middle" font-size="13.5" font-weight="600" fill="{c["bg"]}" opacity="{int(k == 0)}">{anim("opacity", op, a)}{names[k]}</text>'
                f'<circle cx="{cx[k]}" cy="{y0 + 66}" r="22" fill="{c["off"]}"/>'
                f'<path transform="translate({cx[k]} {y0 + 66})" d="{icons[k]}" fill="none" stroke="{c["text"]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    return out


def window(c, a, x0, y0, w, h):
    """Окно тянут к краю: тень растёт, окно закрепляется, строки текста уступают место."""
    ww = 168
    free, dock = (x0 + 112, y0 + 26), (x0 + w - ww - 9, y0 + 9)
    k = [0, .22, .42, .78, .95, 1]
    pos = [free, free, dock, dock, free, free]
    wy, wh = [free[1], free[1], dock[1], dock[1], free[1], free[1]], [84, 84, h - 18, h - 18, 84, 84]
    v = 0 if a else 2  # без движения показываем закреплённое окно
    uid = 'a' if a else 's'

    def at(name, vals):
        return anim(name, list(zip(k, vals)), a)
    dx = [p[0] for p in pos]
    glow = list(zip([0, .2, .36, .46, 1], [0, .12, .6, 0, 0]))
    lines = ''.join(
        f'<rect x="{x0 + 20}" y="{y0 + 24 + n * 22}" width="{(full if a else short)}" height="9" rx="4.5" fill="{c["text"]}" fill-opacity="{.5 if n == 0 else .18}">{at("width", [full, full, short, short, full, full])}</rect>'
        for n, (full, short) in enumerate([(150, 150), (400, 226), (370, 210), (408, 232), (300, 170)]))
    dots = ''.join(
        f'<circle cx="{dx[v] + 18 + n * 17}" cy="{wy[v] + 19}" r="5.5" fill="{col}">{at("cx", [x + 18 + n * 17 for x in dx])}{at("cy", [y + 19 for y in wy])}</circle>'
        for n, col in enumerate(['#f4706c', '#f2bd58', '#58c98a']))
    body = ''.join(
        f'<rect x="{dx[v] + 14}" y="{wy[v] + oy}" width="{bw}" height="9" rx="4.5" fill="{c["text"]}" fill-opacity=".2">{at("x", [x + 14 for x in dx])}{at("y", [y + oy for y in wy])}</rect>'
        for oy, bw in ((38, 128), (56, 92)))
    return f'''
    <clipPath id="dk{uid}"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="20"/></clipPath>
    <radialGradient id="gl{uid}"><stop offset="0" stop-color="{c["acc"]}"/><stop offset=".45" stop-color="{c["acc"]}" stop-opacity=".4"/><stop offset="1" stop-color="{c["acc"]}" stop-opacity="0"/></radialGradient>
    <rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="20" fill="{c["panel"]}" fill-opacity="{c["card_op"]}" stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    <g clip-path="url(#dk{uid})">{lines}
    <ellipse cx="{x0 + w}" cy="{y0 + h / 2}" rx="120" ry="{h / 2 + 10}" fill="url(#gl{uid})" opacity="0">{anim("opacity", glow, a)}</ellipse></g>
    <rect x="{dx[v]}" y="{wy[v]}" width="{ww}" height="{wh[v]}" rx="15" fill="{c["hl"]}" stroke="{c["panel_line"]}" stroke-opacity=".14" filter="url(#sh)">{at("x", dx)}{at("y", wy)}{at("height", wh)}</rect>
    {dots}{body}'''


def panel(c, a):
    px, py, pw = 690, 56, 530
    x0 = px + 34
    iw = pw - 68
    return f'''
    <rect x="{px}" y="{py}" width="{pw}" height="428" rx="28" fill="{c["panel"]}" fill-opacity="{c["panel_op"]}" stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    {fields(c, a, x0, py + 30, iw)}
    <line x1="{x0}" x2="{x0 + iw}" y1="{py + 112}" y2="{py + 112}" stroke="{c["divider"]}"/>
    {tooltip(c, a, x0, py + 132, iw)}
    <line x1="{x0}" x2="{x0 + iw}" y1="{py + 242}" y2="{py + 242}" stroke="{c["divider"]}"/>
    {window(c, a, x0, py + 264, iw, 138)}'''


def card(t):
    c = THEMES[t]
    b1, b2, b3 = c['blobs']
    lw = 400
    lh = round(lw * 100 / 296)
    lx, ly = 64, 70

    def comp_line(names):
        out = []
        for i, n in enumerate(names):
            out.append((f'<tspan fill="{c["acc"]}" dx="9">•</tspan><tspan dx="9">{n}</tspan>') if i else f'<tspan>{n}</tspan>')
        return ''.join(out)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="Parz UI 1.3 beta: five new components, including windows, dialogs and tooltips. npm i @carparkteam/parz-ui@next">
  <title>Parz UI 1.3 beta</title>
  <style>
    .parz-main,.parz-ui,.parz-credit{{fill:currentColor}}
    .parz-credit{{opacity:.5}}
    .parz-ui{{opacity:.82}}
    .mark-accent{{stroke:{c["acc"]}}}
    .still{{display:none}}
    @media (prefers-reduced-motion: reduce){{ .live{{display:none}} .still{{display:inline}} }}
  </style>
  <defs>
    <clipPath id="r"><rect width="{W}" height="{H}" rx="28"/></clipPath>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
    <filter id="sh" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="{c["shadow"]}" flood-opacity="{c["shadow_op"]}"/></filter>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="{c["dots"]}" opacity="{c["dots_op"]}"/></pattern>
    <radialGradient id="fade" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="m"><rect width="{W}" height="{H}" fill="url(#fade)"/></mask>
  </defs>
  <g clip-path="url(#r)" font-family="{FONT}">
    <rect width="{W}" height="{H}" fill="{c["bg"]}"/>
    <g filter="url(#blur)" opacity="{c["blob_op"]}">
      <ellipse cx="320" cy="380" rx="240" ry="160" fill="{b1}"/>
      <ellipse cx="980" cy="160" rx="260" ry="170" fill="{b3}"/>
      <ellipse cx="900" cy="470" rx="220" ry="110" fill="{b2}"/>
    </g>
    <rect width="{W}" height="{H}" fill="url(#dots)" mask="url(#m)"/>

    <svg x="{lx}" y="{ly}" width="{lw}" height="{lh}" viewBox="0 0 296 100" style="color:{c["text"]}">
      {logo_inner()}
    </svg>
    <text x="{lx + lw + 12}" y="{ly + lh * .6}" font-size="28" font-weight="700" letter-spacing="-.5" fill="{c["acc"]}">1.3 beta</text>

    <text x="{lx + 4}" y="280" font-size="38" font-weight="700" letter-spacing="-1" fill="{c["text"]}">Five new components:</text>
    <text x="{lx + 4}" y="324" font-size="38" font-weight="700" letter-spacing="-1" fill="{c["text"]}">meet <tspan fill="{c["acc"]}">Parz Window</tspan></text>
    <text x="{lx + 4}" y="364" font-size="15" font-weight="500" fill="{c["sub"]}">{comp_line(NEW)}</text>
    <text x="{lx + 4}" y="388" font-size="15" font-weight="500" fill="{c["sub"]}">Drag, resize and pin windows right into your page</text>
    <rect x="{lx + 4}" y="422" width="330" height="38" rx="12" fill="{c["code_bg"]}" fill-opacity="{c["code_op"]}" stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    <text x="{lx + 20}" y="446" font-family="{MONO}" font-size="14" fill="{c["text"]}"><tspan fill="{c["acc"]}">$</tspan> npm i @carparkteam/parz-ui@next</text>
    <text x="{lx + 4}" y="488" font-size="13" fill="{c["mut"]}">1.3.0-beta.0 · a regular install still gives you 1.2.0.</text>

    <g class="live">{panel(c, True)}
    </g>
    <g class="still">{panel(c, False)}
    </g>
  </g>
  <rect x=".5" y=".5" width="{W - 1}" height="{H - 1}" rx="27.5" fill="none" stroke="{c["line"]}"/>
</svg>
'''


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for t in THEMES:
        p = os.path.join(OUT, f'beta-1.3-{t}.svg')
        open(p, 'w', encoding='utf8', newline='\n').write(card(t))
        print(p, os.path.getsize(p))
