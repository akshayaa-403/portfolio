from common import *

def ry(R, x):
    for (a, b) in zip(R, R[1:]):
        if a[0] <= x <= b[0]: return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))
    return R[-1][1]

def plank(s, A, B, style, th=10, over=12):
    L = math.hypot(B[0] - A[0], B[1] - A[1]); u = ((B[0] - A[0]) / L, (B[1] - A[1]) / L); nm = (u[1], -u[0])
    a = (A[0] - u[0] * over, A[1] - u[1] * over); b = (B[0] + u[0] * over, B[1] + u[1] * over)
    P = [a, b, (b[0] + nm[0] * th, b[1] + nm[1] * th), (a[0] + nm[0] * th, a[1] + nm[1] * th)]
    s.el(style, s.fillpoly(s.pts(P, .3)))
    if style == 'w': s.el('k', s.poly(P, 2, .3))

def qs2():
    s = Sketch('quantamental-screener-2', 'qs2', 'A month saw a bounce, a year saw the fall',
      'A ridge of ground falls steeply from the left to a low dip, then rises a little at the right. A short plank laid on the last rise, marked 21 days, tilts upward. A long coloured plank laid from the top of the ridge to the foot of that rise, marked 12 months, tilts steeply down.', 7.5, seed=52)
    R = [(56, 90), (110, 111), (170, 150), (240, 206), (320, 262), (400, 296), (452, 306), (502, 296), (540, 272), (566, 254), (604, 234), (648, 210)]
    s.el('k', s.curve(R, .3))
    s.el('m', s.hatch(R + [(x, y + 28) for x, y in reversed(R)], -58, 13))
    A, M, B = (74, ry(R, 74) - 2), (566, ry(R, 566) - 2), (640, ry(R, 640) - 2)
    ang = math.degrees(math.atan2(M[1] - A[1], M[0] - A[0])); ang2 = math.degrees(math.atan2(B[1] - M[1], B[0] - M[0]))
    s.g('sp'); plank(s, M, B, 'w', over=8); s.text(596, 200, '21 days', 30, rot=ang2); s.end()
    s.g('lp'); plank(s, A, M, 'af'); s.text(300, 146, '12 months', 32, '', 'middle', 'xa', rot=ang); s.end()
    def drop(on):
        def f(t):
            if t < 1.2: return tr() + ';opacity:1'
            if t < 1.6: u = seg(t, 1.2, 1.6); return tr(0, -70 * u) + f';opacity:{round(1 - u, 2):g}'
            if t < on: return tr(0, -90) + ';opacity:0'
            if t < on + .5: u = ei((t - on) / .5); return tr(0, -90 * (1 - u)) + f';opacity:{round(min(1, (t - on) / .15), 2):g}'
            if t < on + .9: u = (t - on - .5) / .4; return tr(0, 0, 2.2 * math.sin(u * 2 * math.pi) * (1 - u)) + ';opacity:1'
            return tr() + ';opacity:1'
        return f
    s.bake('sp', drop(1.8), f'{n(M[0])}px {n(M[1])}px')
    s.bake('lp', drop(3.8), f'{n(M[0])}px {n(M[1])}px')
    s.save()

def qs3():
    s = Sketch('quantamental-screener-3', 'qs3', 'First place with nothing from the news',
      'Four cups stand on a shelf above a funnel that runs into a glass. Three cups have tipped their share into the glass, one a lot and two a little. The fourth cup, the news, is tipped too but is empty, and only a dotted line falls from it. Its glass, marked DELL, is still the fullest in a row of glasses.', 7.5, seed=53)
    G = 342; SH = 112
    s.el('k', s.line((40, G), (664, G + 1), 0, .5))
    s.el('k', s.line((44, SH), (330, SH + 1), 0, .3))
    s.el('t', s.line((60, SH + 1), (74, SH + 16), 0, 0) + s.line((310, SH + 1), (296, SH + 16), 0, 0))
    gx, gw, gt = 225, 58, 240
    def glass(x, w, lvl, cls):
        top = G - (G - gt) * lvl
        s.g(cls); s.el('t', s.line((x - w / 2 + 3, top), (x + w / 2 - 3, top), 0, .2)); s.el('m', s.hatch([(x - w / 2 + 2, top), (x + w / 2 - 2, top), (x + w / 2 - 2, G - 2), (x - w / 2 + 2, G - 2)], 0, 9, 3, .2)); s.end()
        s.el('k', s.curve([(x - w / 2, gt), (x - w / 2 + 2, G)], .3) + s.curve([(x + w / 2, gt), (x + w / 2 - 2, G)], .3) + s.line((x - w / 2 + 2, G), (x + w / 2 - 2, G), 0, 0))
    glass(gx, gw, .85, 'wa')
    for i, (x, l) in enumerate([(420, .7), (500, .58), (580, .47)]): glass(x, 46, l, '')
    s.el('k', s.line((96, 182), (214, 238), 0, .3) + s.line((354, 182), (236, 238), 0, .3) + s.line((214, 238), (215, 254), 0, 0) + s.line((236, 238), (235, 254), 0, 0))
    s.el('t', s.curve([(96, 182), (225, 174), (354, 182)], .3) + s.curve([(96, 182), (225, 190), (354, 182)], .3))
    cups = [70, 136, 202, 268]
    pours = [(1.8, 2.9, 2.05, 2.65, 0, .6), (3.0, 3.8, 3.25, 3.55, .6, .72), (3.9, 4.7, 4.15, 4.45, .72, .85)]
    def cup(cx, i):
        P = [(cx - 13, SH), (cx + 13, SH), (cx + 16, SH - 40), (cx - 16, SH - 40)]
        s.g(f'c{i}')
        if i < 3:
            s.g(f'l{i}', 'opacity="0"'); s.el('wf', s.fillpoly([(cx - 10, SH - 2), (cx + 10, SH - 2), (cx + 12, SH - [26, 12, 11][i]), (cx - 12, SH - [26, 12, 11][i])])); s.end()
        if i == 3: s.el('b', s.fillpoly(P))
        s.el('a' if i == 3 else 'k', s.line(P[3], P[0], 2, .3) + s.line(P[0], P[1], 2, .3) + s.line(P[1], P[2], 2, .3) + s.curve([(cx - 15, SH - 33), (cx - 28, SH - 29), (cx - 27, SH - 14), (cx - 14, SH - 9)], .2))
        s.end()
    for i, cx in enumerate(cups): cup(cx, i)
    s.body[[k for k, b in enumerate(s.body) if 'qs3-c3' in b][0]] = f'<g class="qs3-c3" transform="rotate(70 {cups[3] + 13} {SH})">'
    def tilt(t, a, b):
        return 70 * (seg(t, a, a + .25) - seg(t, b - .25, b))
    for i, (a, b, s0, s1, w0, w1) in enumerate(pours):
        cx = cups[i]
        s.bake(f'c{i}', lambda t, a=a, b=b: tr(0, 0, tilt(t, a, b)), f'{cx + 13}px {SH}px')
        onoff(s, f'l{i}', lambda t, s0=s0: 1.4 <= t < s0 + .15)
        lip = rot((cx + 16, SH - 40), 70, (cx + 13, SH))
        s.g(f'p{i}', 'opacity="0"'); rawp(s, 'st', s.curve([lip, (lip[0] + 4, lip[1] + 30), (lip[0] + 5, 196)], .3), '', f'style="stroke-width:{[7, 3, 3][i]}"'); s.end()
        onoff(s, f'p{i}', lambda t, s0=s0, s1=s1: s0 <= t < s1)
    s.bake('c3', lambda t: tr(0, 0, 70 if t < 1.2 else (70 * (1 - seg(t, 1.2, 1.5)) if t < 4.9 else 70 * seg(t, 4.9, 5.2))), f'{cups[3] + 13}px {SH}px')
    lip = rot((cups[3] + 16, SH - 40), 70, (cups[3] + 13, SH))
    s.g('dr'); s.el('da', s.curve([(lip[0], lip[1] + 10), (lip[0] + 3, lip[1] + 36), (lip[0] + 4, 176)], .3)); s.end()
    onoff(s, 'dr', lambda t: t < 1.2 or t >= 5.5)
    def lvl(t):
        if t < 1.2: return .85
        if t < 1.6: return .85 * (1 - seg(t, 1.2, 1.6))
        v = 0
        for (a, b, s0, s1, w0, w1) in pours:
            if t >= s0: v = lerp(w0, w1, seg(t, s0, s1, lambda q: q))
        return v
    s.bake('wa', lambda t: f"transform:scale(1,{max(.001, lvl(t) / .85):.3f})", '50% 100%')
    s.text(gx, 370, 'DELL', 20, '', 'middle', 'xn')
    s.text(330, 50, 'no news', 30, '', 'middle', 'xa', rot=-4)
    s.xcss = [".qs3-wf{fill:var(--ink-muted,#667);stroke:none}",
              ".qs3-aw{fill:var(--bg,#fff);stroke:var(--accent,#094e94);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}",
              ".qs3-st{fill:none;stroke:var(--ink-muted,#667);stroke-linecap:round}"]
    s.save()

def qs4():
    s = Sketch('quantamental-screener-4', 'qs4', 'It read a dictionary, not the news',
      'A newspaper clipping with the headline Faces Growth Concerns. A magnifying glass has passed over it. Above Growth it found a plus 1.6. Above Concerns, where the glass now rests, there is only a question mark, because the word is not in its dictionary.', 7, seed=54)
    P = [(64, 70), (506, 66), (510, 316), (68, 320)]
    s.el('w', s.fillpoly(P)); s.el('k', s.poly(P, 3, .4))
    s.text(92, 196, 'Faces Growth Concerns', 30, '', 'start', 'xn')
    s.el('m', ''.join(s.line((92, y), (480 - (120 if j == 4 else 0), y + 1), 0, .4) for j, y in enumerate(range(234, 306, 17))))
    gw, cn = (92 + 9 * 18, 186), (92 + 17 * 18, 186)
    s.g('pl'); s.text(gw[0], 126, '+1.6', 28, '', 'middle', 'xa'); s.end()
    s.g('qm'); s.text(cn[0], 132, '?', 48, '', 'middle', 'xm'); s.end()
    s.g('lb'); s.text(592, 110, 'not in its', 28); s.text(592, 138, 'dictionary', 28); s.end()
    c = cn
    s.g('ln')
    s.el('w', s.circ(c, 44, open=False, w=.3), '', 'style="fill:none"')
    s.el('t', s.curve([(c[0] - 30, c[1] - 14), (c[0] - 23, c[1] - 27), (c[0] - 10, c[1] - 33)], .2))
    hp = lambda r: (c[0] + r * math.cos(math.radians(40)), c[1] + r * math.sin(math.radians(40)))
    s.el('dk', s.line(hp(44), hp(58), 0, 0))
    a, b = hp(56), hp(116); d = (b[0] - a[0], b[1] - a[1]); L = math.hypot(*d); m = (-d[1] / L * 8, d[0] / L * 8)
    s.el('s', s.fillpoly([(a[0] + m[0], a[1] + m[1]), (b[0] + m[0] * 1.2, b[1] + m[1] * 1.2), (b[0] - m[0] * 1.2, b[1] - m[1] * 1.2), (a[0] - m[0], a[1] - m[1])]))
    s.end()
    dx = gw[0] - cn[0]
    def lens(t):
        if t < 1.4: return tr()
        if t < 2.2: u = seg(t, 1.4, 2.2); return tr(dx * u, -26 * math.sin(math.pi * u), 0, 1 + .06 * math.sin(math.pi * u), 1 + .06 * math.sin(math.pi * u))
        if t < 3.8: return tr(dx)
        if t < 4.6: u = seg(t, 3.8, 4.6); return tr(dx * (1 - u), -26 * math.sin(math.pi * u), 0, 1 + .06 * math.sin(math.pi * u), 1 + .06 * math.sin(math.pi * u))
        return tr()
    s.bake('ln', lens, f'{n(c[0])}px {n(c[1])}px')
    def pop(t, at):
        if 1.3 <= t < at: return tr(0, 0, 0, .01, .01) + ';opacity:0'
        if at <= t < at + .3: k = max(.01, back((t - at) / .3)); return tr(0, 0, 0, k, k) + ';opacity:1'
        return tr() + ';opacity:1'
    s.bake('pl', lambda t: pop(t, 2.5), 'center')
    s.bake('qm', lambda t: pop(t, 4.8), 'center')
    onoff(s, 'lb', lambda t: t < 1.3 or t >= 5.2)
    s.save()

def stamp(s, c):
    x, y = c
    q = lambda P: [(x + u * 1.4, y + v * 1.4) for u, v in P]
    s.el('s', s.fillpoly(s.pts(q([(-24, 0), (24, 0), (22, -10), (-22, -10)]), .2)))
    s.el('w', s.fillpoly(s.pts(q([(-15, -10), (15, -10), (12, -28), (-12, -28)]), .2)))
    s.el('k', s.line(q([(0, -28)])[0], q([(0, -46)])[0], 0, 0))
    s.el('w', s.circ(q([(0, -56)])[0], 15, open=False, w=.2))

def qs5():
    s = Sketch('quantamental-screener-5', 'qs5', 'Every past day was read with today’s news',
      'A row of daily pages lies on a table, the newest one on the right marked today. A rubber stamp has carried today’s headline back along the row and pressed the same coloured headline onto every older page. It rests on the oldest.', 8, seed=55)
    T = 222
    s.el('k', s.line((30, T + 30), (660, T + 31), 0, .5))
    xs = [90, 180, 270, 360, 450, 570]
    def sheet(x):
        return [(x - 42, T + 18), (x + 42, T + 18), (x + 33, T - 30), (x - 33, T - 30)]
    for x in xs:
        P = sheet(x); s.el('w', s.fillpoly(P)); s.el('t', s.poly(P, 2, .3))
    def mark(x, cls):
        s.g(cls); s.el('a5', s.line((x - 22, T - 16), (x + 21, T - 16), 0, .3)); s.el('at', s.line((x - 25, T - 3), (x + 25, T - 3), 0, .3) + s.line((x - 27, T + 8), (x + 12, T + 8), 0, .3)); s.end()
    for i, x in enumerate(xs): mark(x, f'm{i}' if i < 5 else '')
    s.text(570, T + 66, 'today', 30)
    s.text(180, T + 66, 'the past', 30, '', 'middle', 'xm')
    hop = [(2.8, 3.3), (3.6, 4.1), (4.4, 4.9), (5.2, 5.7), (6.0, 6.5)]
    for k, (a, b) in enumerate(hop):
        i = 4 - k; onoff(s, f'm{i}', lambda t, b=b: t < 1.2 or t >= b + .05)
    rest = (xs[0], T - 26)
    s.g('st'); stamp(s, rest); s.end()
    def pos(t):
        if t < 1.5: return xs[0], 0, 0
        if t < 2.3: u = seg(t, 1.5, 2.3); return lerp(xs[0], xs[5], u), -110 * math.sin(math.pi * u), 0
        if t < 2.8: return xs[5], 0, seg(t, 2.3, 2.45, lambda q: q) - seg(t, 2.45, 2.6, lambda q: q)
        for k, (a, b) in enumerate(hop):
            x0, x1 = xs[5 - k], xs[4 - k]
            if t < b: u = seg(t, a, b); return lerp(x0, x1, u), -54 * math.sin(math.pi * u), 0
            nxt = hop[k + 1][0] if k < 4 else 99
            if t < nxt: return x1, 0, (1 if t < b + .1 else 0)
        return xs[0], 0, 0
    def f(t):
        x, y, q = pos(t); return tr(x - xs[0], y, 0, 1 + .1 * q, 1 - .14 * q)
    s.bake('st', f, '50% 100%')
    s.save()

if __name__ == '__main__':
    qs2(); qs3(); qs4(); qs5()
