"""Собирает баннеры README (.github/banner-dark.svg и banner-light.svg).
Слева — логотип, слоган, все компоненты и команда установки; справа — «живая» панель с мини-версиями избранных компонентов,
которые сами двигаются (SMIL). При prefers-reduced-motion показывается такая же панель без движения.
Логотип берётся из private-site/public/brand/parz-ui-light.svg (он нарисован кривыми, без шрифтов) — только читаем.
Запуск из папки parz-ui:  python scripts/banner.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(ROOT, 'private-site', 'public', 'brand', 'parz-ui-light.svg')
OUT = os.path.join(ROOT, '.github')

W, H = 1280, 540
FONT = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
EASE = '.32 .72 0 1'   # мягкий выход, как в компонентах
DUR = 8                # длина одного круга анимации, с

THEMES = {
    'dark': dict(hl='#34343c', ring='#15161d', bg='#09090b', line='#1f1f23', text='#f4f4f5', sub='#a1a1aa', mut='#71717a', acc='#6ee7a0', on_acc='#04130a',
                 dots='#ffffff', dots_op='.05', blobs=['#1f7a52', '#2b3f8f', '#5b2a7a'], blob_op='.5',
                 panel='#ffffff', panel_op='.035', panel_line='#ffffff', panel_line_op='.08',
                 track='#1c1c21', pill='#ffffff', pill_on='#000000', fg='#9a9aa3', knob='#ffffff', off='#2a2a30',
                 card='#ffffff', card_op='.04', divider='#26262c', red='#ff4d5e', code_bg='#ffffff', code_op='.06', shadow='#000000', shadow_op='.45'),
    'light': dict(hl='#ffffff', ring='#f7f8fb', bg='#f6f7f9', line='#e4e4e7', text='#16161b', sub='#3f3f46', mut='#71717a', acc='#16a067', on_acc='#ffffff',
                  dots='#000000', dots_op='.06', blobs=['#9de8c4', '#b9c8ff', '#e2c4f2'], blob_op='.65',
                  panel='#ffffff', panel_op='.6', panel_line='#000000', panel_line_op='.07',
                  track='#e6e7ec', pill='#ffffff', pill_on='#111114', fg='#6b6b75', knob='#ffffff', off='#d9dae1',
                  card='#ffffff', card_op='.85', divider='#e2e3ea', red='#ff4d5e', code_bg='#000000', code_op='.05', shadow='#000000', shadow_op='.14'),
}

COMPONENTS = [
    ['Menu', 'Tabs', 'Title Tabs', 'Pager', 'Toggle', 'Checkbox', 'Button'],
    ['Slider', 'Range', 'Ruler', 'Days', 'Color Picker', 'Avatar', 'Expander'],
    ['Number Flow', 'Progress', 'Badge', 'Video', 'AnimoLogo'],
]


def logo_inner():
    s = open(LOGO, encoding='utf8').read()
    return s[s.index('</style>') + len('</style>'):s.rindex('</svg>')].strip()


def anim(attr, frames, anim_on, extra=''):
    """frames: [(доля круга 0..1, значение)]. Между кадрами — мягкая кривая; при anim_on=False ничего не добавляем."""
    if not anim_on:
        return ''
    kt = ';'.join(f'{t:.4f}' for t, _ in frames)
    vals = ';'.join(str(v) for _, v in frames)
    splines = ';'.join([EASE] * (len(frames) - 1))
    return (f'<animate attributeName="{attr}" dur="{DUR}s" repeatCount="indefinite" keyTimes="{kt}" values="{vals}" '
            f'calcMode="spline" keySplines="{splines}"{extra}/>')


def move(frames, anim_on):
    """Сдвиг группы: [(доля круга, dx, dy)]."""
    if not anim_on:
        return ''
    return (f'<animateTransform attributeName="transform" type="translate" dur="{DUR}s" repeatCount="indefinite" calcMode="spline" '
            f'keyTimes="{";".join(f"{t:.4f}" for t, _, _ in frames)}" values="{";".join(f"{x} {y}" for _, x, y in frames)}" '
            f'keySplines="{";".join([EASE] * (len(frames) - 1))}"/>')


def steps(v):
    """Три состояния по кругу: 0 → 1 → 2 → 0. Общий ритм у Title Tabs и Pager — они едут вместе."""
    return [(0, v[0]), (.22, v[0]), (.32, v[1]), (.54, v[1]), (.64, v[2]), (.86, v[2]), (.97, v[0]), (1, v[0])]


PAGES = [('Today', 12, '#34d399', '#0f766e'), ('Music', 8, '#8b7cf6', '#4c3fb5'), ('Trips', 5, '#fb923c', '#c2413a')]


def titletabs(c, a, x0, y0, w):
    """Parz Title Tabs: кружок меняет цвет, заголовки едут вместе со страницами."""
    s, slot = 'a' if a else 's', 148
    cols = [p[2] for p in PAGES]
    out = ''
    for i, (name, n, _, _) in enumerate(PAGES):
        op = steps([1 if k == i else .32 for k in range(3)])
        # число рядом с названием — в том же тексте, поэтому не зависит от ширины шрифта
        out += (f'<text x="{x0 + 42 + i * slot}" y="{y0 + 26}" font-size="28" font-weight="700" letter-spacing="-.5" fill="{c["text"]}" opacity="{1 if i == 0 else .32}">'
                f'{anim("opacity", op, a)}{name}<tspan dx="5" font-size="13" font-weight="600" letter-spacing="0" fill="{c["mut"]}">{n}</tspan></text>')
    return f'''
    <linearGradient id="ttf{s}" gradientUnits="userSpaceOnUse" x1="{x0 + 36}" x2="{x0 + w}" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".02" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="ttm{s}" maskUnits="userSpaceOnUse" x="{x0 + 36}" y="{y0 - 6}" width="{w - 36}" height="48"><rect x="{x0 + 36}" y="{y0 - 6}" width="{w - 36}" height="48" fill="url(#ttf{s})"/></mask>
    <circle cx="{x0 + 15}" cy="{y0 + 17}" r="15" fill="{cols[0]}">{anim("fill", steps(cols), a)}</circle>
    <circle cx="{x0 + 15}" cy="{y0 + 17}" r="5" fill="#ffffff"/>
    <g mask="url(#ttm{s})"><g>{move([(t, v, 0) for t, v in steps([0, -slot, -slot * 2])], a)}{out}</g></g>'''


def pager(c, a, x0, y0, w):
    """Parz Pager: страница по центру, соседние выглядывают по краям, точка вытягивается у текущей."""
    s = 'a' if a else 's'
    pw, h, gap = 350, 82, 12
    left = x0 + (w - pw) / 2
    cards = grads = ''
    for i in range(-1, 4):
        _, _, c1, c2 = PAGES[i % 3]
        x = left + i * (pw + gap)
        cards += (f'<rect x="{x}" y="{y0}" width="{pw}" height="{h}" rx="20" fill="url(#pg{s}{i % 3})"/>'
                  f'<circle cx="{x + pw - 46}" cy="{y0 + 30}" r="15" fill="#ffffff" fill-opacity=".9"/>'
                  f'<path d="M{x} {y0 + h - 22} q{pw * .25} -34 {pw * .5} -8 t{pw * .5} -6 v16 a20 20 0 0 1 -20 20 h-{pw - 40} a20 20 0 0 1 -20 -20 z" fill="#ffffff" fill-opacity=".22"/>')
    for i, (_, _, c1, c2) in enumerate(PAGES):
        grads += f'<linearGradient id="pg{s}{i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
    # точки: у текущей ширина 20, у остальных 6
    dots, dw, dx0 = '', [[20 if k == i else 6 for i in range(3)] for k in range(3)], x0 + w / 2 - 22
    for i in range(3):
        xs = [dx0 + sum(dw[k][:i]) + 6 * i for k in range(3)]
        ws = [dw[k][i] for k in range(3)]
        ops = [1 if k == i else .3 for k in range(3)]
        dots += (f'<rect x="{xs[0]}" y="{y0 + h + 10}" width="{ws[0]}" height="6" rx="3" fill="{c["text"]}" opacity="{ops[0]}">'
                 f'{anim("x", steps(xs), a)}{anim("width", steps(ws), a)}{anim("opacity", steps(ops), a)}</rect>')
    return f'''
    {grads}
    <clipPath id="pgc{s}"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="20"/></clipPath>
    <g clip-path="url(#pgc{s})"><g>{move([(t, v, 0) for t, v in steps([0, -(pw + gap), -(pw + gap) * 2])], a)}{cards}</g></g>
    {dots}'''


def days(c, a, x0, y0, w):
    """Parz Days: карточка стоит по центру, под ней едет лента дней; края гаснут."""
    s, h, step = 'a' if a else 's', 58, 66
    cx = x0 + w / 2
    names = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
    cells = ''
    for k in range(-6, 8):
        d, x = 17 + k, cx + k * step
        # 17 ноября 2026 — вторник
        cells += (f'<text x="{x}" y="{y0 + 22}" text-anchor="middle" font-size="11" font-weight="600" fill="{c["mut"]}">{names[(1 + k) % 7]}</text>'
                  f'<text x="{x}" y="{y0 + 44}" text-anchor="middle" font-size="18" font-weight="700" fill="{c["text"]}">{d}</text>')
    fr = [(0, 0), (.12, 0), (.24, -2), (.46, -2), (.58, 1), (.78, 1), (.9, 0), (1, 0)]
    return f'''
    <linearGradient id="dyf{s}" gradientUnits="userSpaceOnUse" x1="{x0}" x2="{x0 + w}" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="dym{s}" maskUnits="userSpaceOnUse" x="{x0}" y="{y0}" width="{w}" height="{h}"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="url(#dyf{s})"/></mask>
    <rect x="{cx - 27}" y="{y0}" width="54" height="{h}" rx="17" fill="{c["acc"]}" fill-opacity=".18" stroke="{c["acc"]}" stroke-opacity=".6"/>
    <g mask="url(#dym{s})"><g>{move([(t, v * step, 0) for t, v in fr], a)}{cells}</g></g>'''


def avatars(c, a, x0, y0):
    """Parz Avatar Group: стопка раздвигается и собирается обратно."""
    people = [('AM', '#3b6fd8'), ('KS', '#c2410c'), ('LT', '#7c3aed'), ('+3', c['off'])]
    r, near, wide = 21, 35, 50
    out = ''
    for i, (ini, col) in enumerate(people):
        d = i * (wide - near)
        x = x0 + r + i * near
        out += (f'<g>{move([(0, 0, 0), (.3, 0, 0), (.4, d, 0), (.66, d, 0), (.77, 0, 0), (1, 0, 0)], a)}'
                f'<circle cx="{x}" cy="{y0}" r="{r}" fill="{col}" stroke="{c["ring"]}" stroke-width="3"/>'
                f'<text x="{x}" y="{y0 + 4.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="{c["text"] if ini == "+3" else "#ffffff"}">{ini}</text></g>')
    # статус — слева снизу у первого: справа его закрыл бы сосед
    return out + f'<circle cx="{x0 + 6}" cy="{y0 + 15}" r="6" fill="{c["acc"]}" stroke="{c["ring"]}" stroke-width="2.5"/>'


def ruler(c, a, x0, y0, w):
    """Parz Ruler и Parz Number Flow: шкала едет под указателем, последняя цифра перелистывается вместе с ней."""
    s, gap = 'a' if a else 's', 13
    cx, ty = x0 + w / 2, y0 + 56
    ticks = ''.join(f'<rect x="{cx + k * gap - 1}" y="{ty - (11 if (72 + k) % 5 == 0 else 7)}" width="2" height="{22 if (72 + k) % 5 == 0 else 14}" rx="1" '
                    f'fill="{c["text"]}" fill-opacity="{.7 if (72 + k) % 5 == 0 else .35}"/>' for k in range(-14, 15))
    vals = [72, 75, 71]  # значение = 72 + сдвиг в засечках
    tm = [0, .16, .3, .48, .62, .84, .96, 1]
    idx = [0, 0, 1, 1, 2, 2, 0, 0]
    shift = [(t, -(vals[i] - 72) * gap, 0) for t, i in zip(tm, idx)]
    digits = ''
    for d in range(3):
        # больше — новая цифра снизу, старая уходит вверх; меньше — наоборот
        if d == 0:    # 72: вверх, когда растёт до 75; возвращается снизу после 71
            fr = [(0, 0), (.16, 0), (.3, -34), (.5, -34), (.501, 34), (.84, 34), (.96, 0), (1, 0)]
        elif d == 1:  # 75: снизу, уходит вниз, когда число падает до 71
            fr = [(0, 34), (.16, 34), (.3, 0), (.48, 0), (.62, 34), (1, 34)]
        else:         # 71: сверху, уходит вверх, когда число снова растёт
            fr = [(0, -34), (.48, -34), (.62, 0), (.84, 0), (.96, -34), (1, -34)]
        op = [(t, 1 if v == 0 else 0) for t, v in fr]
        digits += (f'<g opacity="{1 if d == 0 else 0}">{anim("opacity", op, a)}<g>{move([(t, 0, v) for t, v in fr], a)}'
                   f'<text x="{cx}" y="{y0 + 28}" font-size="30" font-weight="700" fill="{c["text"]}">{str(vals[d])[1]}</text></g></g>')
    return f'''
    <clipPath id="nfc{s}"><rect x="{cx - 40}" y="{y0}" width="80" height="35"/></clipPath>
    <g clip-path="url(#nfc{s})"><text x="{cx}" y="{y0 + 28}" text-anchor="end" font-size="30" font-weight="700" fill="{c["text"]}">7</text>{digits}</g>
    <linearGradient id="rlf{s}" gradientUnits="userSpaceOnUse" x1="{x0}" x2="{x0 + w}" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="rlm{s}" maskUnits="userSpaceOnUse" x="{x0}" y="{ty - 14}" width="{w}" height="28"><rect x="{x0}" y="{ty - 14}" width="{w}" height="28" fill="url(#rlf{s})"/></mask>
    <g mask="url(#rlm{s})"><g>{move(shift, a)}{ticks}</g></g>
    <rect x="{cx - 2}" y="{ty - 15}" width="4" height="30" rx="2" fill="{c["red"]}"/>'''


def menu(c, a, x0, y0, w):
    """Parz Menu: подсветка каплей перетекает между пунктами — передний край уходит первым, хвост догоняет."""
    s, h, pad = 'a' if a else 's', 54, 5
    bw = w - h - 10
    iw = (bw - pad * 2) / 4
    L = [x0 + pad + i * iw for i in range(4)]
    # (время, левый край, правый край)
    fr = [(0, L[0], L[0] + iw), (.18, L[0], L[0] + iw), (.23, L[0] + 12, L[2] + iw - 16), (.3, L[2], L[2] + iw), (.5, L[2], L[2] + iw),
          (.55, L[2] + 10, L[3] + iw - 6), (.61, L[3], L[3] + iw), (.82, L[3], L[3] + iw), (.88, L[0] + 16, L[3] + iw - 12), (.96, L[0], L[0] + iw), (1, L[0], L[0] + iw)]
    on = {0: [(0, 1), (.18, 1), (.27, .45), (.86, .45), (.95, 1), (1, 1)],
          2: [(0, .45), (.2, .45), (.29, 1), (.5, 1), (.58, .45), (1, .45)],
          3: [(0, .45), (.52, .45), (.6, 1), (.82, 1), (.9, .45), (1, .45)]}
    icons = [('M-8 -1 L0 -8 L8 -1 V8 H3 V3 H-3 V8 H-8 Z', 'Home'),
             ('M-7 -7 H-1.5 V-1.5 H-7 Z M1.5 -7 H7 V-1.5 H1.5 Z M-7 1.5 H-1.5 V7 H-7 Z M1.5 1.5 H7 V7 H1.5 Z', 'Catalog'),
             ('M0 7 C-9 1 -8 -7 -3.5 -7 C-1.5 -7 -.5 -6 0 -4.5 C.5 -6 1.5 -7 3.5 -7 C8 -7 9 1 0 7 Z', 'Saved'),
             ('M-3.5 -4 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0 M-7 8 c0 -8 14 -8 14 0', 'Profile')]
    items = ''
    for i, (d, name) in enumerate(icons):
        mx = L[i] + iw / 2
        items += (f'<g opacity="{1 if i == 0 else .45}">{anim("opacity", on[i], a) if i in on else ""}'
                  f'<path transform="translate({mx} {y0 + 20})" d="{d}" fill="none" stroke="{c["text"]}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>'
                  f'<text x="{mx}" y="{y0 + 43}" text-anchor="middle" font-size="10.5" font-weight="600" fill="{c["text"]}">{name}</text></g>')
    sx = x0 + w - h / 2
    sy = y0 + h / 2
    bx = L[2] + iw / 2 + 13
    return f'''
    <rect x="{x0}" y="{y0}" width="{bw}" height="{h}" rx="{h / 2}" fill="{c["track"]}"/>
    <rect x="{L[0]}" y="{y0 + pad}" width="{iw}" height="{h - pad * 2}" rx="{h / 2 - pad}" fill="{c["hl"]}" filter="url(#sh)">{anim("x", [(t, round(l, 1)) for t, l, _ in fr], a)}{anim("width", [(t, round(r - l, 1)) for t, l, r in fr], a)}</rect>
    {items}
    <circle cx="{bx}" cy="{y0 + 13}" r="7.5" fill="{c["red"]}"/><text x="{bx}" y="{y0 + 16.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff">3</text>
    <circle cx="{sx}" cy="{sy}" r="{h / 2}" fill="{c["track"]}"/>
    <path d="M{sx - 8} {sy - 1.5} a6.5 6.5 0 1 0 13 0 a6.5 6.5 0 1 0 -13 0 M{sx + 3.5} {sy + 3.5} l5 5" fill="none" stroke="{c["text"]}" stroke-width="1.9" stroke-linecap="round"/>'''


def panel(c, a):
    """Наше избранное (FEATURED на сайте): Title Tabs + Pager, Days, Avatar, Ruler + Number Flow, Menu."""
    px, py, pw = 690, 56, 530
    x0, iw = px + 34, pw - 68
    return f'''
    <rect x="{px}" y="{py}" width="{pw}" height="428" rx="28" fill="{c["panel"]}" fill-opacity="{c["panel_op"]}" stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    {titletabs(c, a, x0, py + 24, iw)}
    {pager(c, a, x0, py + 72, iw)}
    {days(c, a, x0, py + 190, iw)}
    {avatars(c, a, x0, py + 302)}
    {ruler(c, a, x0 + 226, py + 264, iw - 226)}
    {menu(c, a, x0, py + 352, iw)}'''


def banner(t):
    c = THEMES[t]
    b1, b2, b3 = c['blobs']
    lw = 470
    lh = round(lw * 100 / 296)
    lx, ly = 64, 96
    def comp_line(names):
        out = []
        for i, n in enumerate(names):
            out.append((f'<tspan fill="{c["acc"]}" dx="9">•</tspan><tspan dx="9">{n}</tspan>') if i else f'<tspan>{n}</tspan>')
        return ''.join(out)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="Parz UI — React components with liquid motion. © 2026 CarPark Team &amp; Dev.CarPark">
  <title>Parz UI — React components with liquid motion</title>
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
      <ellipse cx="300" cy="200" rx="240" ry="170" fill="{b1}">
        <animateTransform attributeName="transform" type="translate" values="0 0; 60 -20; -30 25; 0 0" dur="18s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>
      </ellipse>
      <ellipse cx="960" cy="220" rx="260" ry="170" fill="{b2}">
        <animateTransform attributeName="transform" type="translate" values="0 0; -50 20; 40 -15; 0 0" dur="21s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>
      </ellipse>
      <ellipse cx="640" cy="470" rx="220" ry="120" fill="{b3}">
        <animateTransform attributeName="transform" type="translate" values="0 0; 30 -25; -40 10; 0 0" dur="24s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>
      </ellipse>
    </g>
    <rect width="{W}" height="{H}" fill="url(#dots)" mask="url(#m)"/>

    <svg x="{lx}" y="{ly}" width="{lw}" height="{lh}" viewBox="0 0 296 100" style="color:{c["text"]}">
      {logo_inner()}
    </svg>
    <text x="{lx + 4}" y="318" font-size="38" font-weight="700" letter-spacing="-1" fill="{c["text"]}">React components</text>
    <text x="{lx + 4}" y="362" font-size="38" font-weight="700" letter-spacing="-1" fill="{c["text"]}">with <tspan fill="{c["acc"]}">liquid motion</tspan></text>
    {''.join(f'<text x="{lx + 4}" y="{396 + i * 23}" font-size="14.5" font-weight="500" fill="{c["sub"]}">{comp_line(row)}</text>' for i, row in enumerate(COMPONENTS))}
    <rect x="{lx + 4}" y="460" width="270" height="38" rx="12" fill="{c["code_bg"]}" fill-opacity="{c["code_op"]}" stroke="{c["panel_line"]}" stroke-opacity="{c["panel_line_op"]}"/>
    <text x="{lx + 20}" y="484" font-family="{MONO}" font-size="14" fill="{c["text"]}"><tspan fill="{c["acc"]}">$</tspan> npm i @carparkteam/parz-ui</text>
    <text x="{W - 60}" y="{H - 22}" text-anchor="end" font-size="12" fill="{c["mut"]}">© 2026 CarPark Team &amp; Dev.CarPark</text>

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
        p = os.path.join(OUT, f'banner-{t}.svg')
        open(p, 'w', encoding='utf8', newline='\n').write(banner(t))
        print(p, os.path.getsize(p))
