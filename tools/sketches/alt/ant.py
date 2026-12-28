from common import *

def bent(s, pts, k=.07):
    out = []
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        q = s.r.choice([-1, 1]) * s.r.uniform(.03, k) * L
        out += [a, ((a[0] + b[0]) / 2 + nx * q, (a[1] + b[1]) / 2 + ny * q)]
    return out + [pts[-1]]

def ant2():
    s = Sketch('anttodo-2', 'ant2', 'Fewer ants, a leaner network',
      'The same eight places are drawn twice. On the left, one ant per place has walked, and their trails together already make a tangle of thirteen links. On the right, a third as many ants have walked, and their trails make a lean coloured network that still joins all eight.', 7.5, seed=62)
    N = [(40, 90), (120, 54), (210, 100), (64, 196), (156, 166), (240, 222), (54, 292), (180, 282)]
    left = [[0, 1, 2], [0, 4, 5], [2, 5, 7], [3, 7], [1, 3, 6], [4, 6], [2, 4, 3], [0, 3]]
    right = [[0, 1, 2], [5, 4, 1], [7, 6, 3, 4]]
    ants = []
    for ox, routes, st in ((48, left, 'k'), (378, right, 'a')):
        P = [(x + ox, y) for x, y in N]
        for r in routes:
            pp = bent(s, [P[i] for i in r]); d = s.curve(pp, .5)
            rawp(s, st, d, 'tr', 'pathLength="1" style="stroke-dasharray:1 1"')
            ants.append((d, 5.5 / plen(pp)))
        for x, y in P:
            s.el('b', s.circ((x, y), 11, open=False, w=.1)); s.el('s', s.circ((x, y), 5.5, open=False, w=.1))
    for d, g in ants:
        rawp(s, 'ant', d, 'an', f'pathLength="1" style="stroke-dasharray:0 2 0 {g:.4f} 0 {g:.4f};stroke-dashoffset:-1"')
    s.text(176, 352, 'one ant per place', 30)
    s.text(506, 352, 'a third as many', 30, '', 'middle', 'xa')
    def u(t):
        if t < 1.6: return 1
        if t < 1.8: return 0
        return seg(t, 1.8, 4.8)
    def op(t):
        if t < 1.2: return 1
        if t < 1.6: return round(1 - seg(t, 1.2, 1.6, lambda q: q), 2)
        return 0 if t < 1.8 else 1
    s.bake('tr', lambda t: f"stroke-dashoffset:{n2(1 - u(t))};opacity:{op(t):g}")
    s.bake('an', lambda t: f"stroke-dashoffset:{n2(-u(t))};opacity:{op(t):g}")
    s.xcss = [".ant2-ant{fill:none;stroke:var(--ink,#222);stroke-width:5.6;stroke-linecap:round}"]
    s.save()

def coil(s, A, B, k, r):
    dx, dy = B[0] - A[0], B[1] - A[1]; d = math.hypot(dx, dy); u = (dx / d, dy / d); p = (-u[1], u[0])
    if k == 0: return s.line(A, B, 0, .2)
    P = []
    for i in range(k * 10 + 1):
        q = i / (k * 10); w = 2 * math.pi * k * q
        P.append((A[0] + dx * q + u[0] * r * .9 * (math.cos(w) - 1) + p[0] * r * math.sin(w),
                  A[1] + dy * q + u[1] * r * .9 * (math.cos(w) - 1) + p[1] * r * math.sin(w)))
    return s.cr(P)

def ant3():
    s = Sketch('anttodo-3', 'ant3', 'Water costs extra, unless a bridge is close',
      'A river runs down the middle with a bridge across its upper part. A coloured link runs straight from a house on the left, over the bridge, to a house on the right, and stays straight. A second link from the same house crosses open water further down, and over the water it is wound into a long spring, because every stretch over water counts extra.', 7.5, seed=63)
    xl = lambda y: 316 + 20 * math.sin(y / 55)
    xr = lambda y: xl(y) + 96
    ys = list(range(-6, 392, 28))
    s.el('k', s.curve([(xl(y), y) for y in ys], .4) + s.curve([(xr(y), y) for y in ys], .4))
    for x, y in [(350, 186), (300, 290), (330, 36)]:
        x = xl(y) + (x - 286)
        s.el('m', s.curve([(x - 10, y), (x - 5, y - 3), (x, y), (x + 5, y - 3), (x + 10, y)], .2))
    A, C, B = (150, 182), (604, 96), (604, 304)
    def cross(P, Q, f):
        lo, hi = 0, 1
        for _ in range(40):
            m = (lo + hi) / 2; x, y = lerp(P[0], Q[0], m), lerp(P[1], Q[1], m)
            if (x < f(y)): lo = m
            else: hi = m
        return lo
    c1, c2 = cross(A, C, xl), cross(A, C, xr)
    e1, e2 = mix(A, C, c1 - .04), mix(A, C, c2 + .04)
    L = math.hypot(e2[0] - e1[0], e2[1] - e1[1]); u = ((e2[0] - e1[0]) / L, (e2[1] - e1[1]) / L); p = (-u[1], u[0])
    off = lambda q, o: (q[0] + p[0] * o, q[1] + p[1] * o)
    s.el('b', s.fillpoly([off(e1, -12), off(e2, -12), off(e2, 12), off(e1, 12)]))
    s.el('k', s.line(off(e1, -12), off(e2, -12), 3, .2) + s.line(off(e1, 12), off(e2, 12), 3, .2))
    s.el('t', ''.join(s.line(off(mix(e1, e2, i / 9), -12), off(mix(e1, e2, i / 9), 12), 0, .1) for i in range(1, 9)))
    s.el('a', s.line(A, C, 0, .4))
    s.el('k', s.line(C, B, 0, .5))
    w1, w2 = mix(A, B, cross(A, B, xl)), mix(A, B, cross(A, B, xr))
    s.el('t', s.line(A, w1, 0, .3) + s.line(w2, B, 0, .3))
    levels = [(0, 0), (3, 6), (6, 9), (9, 12), (12, 14)]
    for i, (k, r) in enumerate(levels):
        s.g(f'k{i}', '' if i == 4 else 'opacity="0"'); s.el('t', coil(s, w1, w2, k, r)); s.end()
    def lvl(t):
        if t < 1.2: return 4
        if t < 1.8: return round(4 * (1 - seg(t, 1.2, 1.8)))
        if t < 2.6: return 0
        if t < 4.2: return round(4 * seg(t, 2.6, 4.2))
        return 4
    for i in range(5): onoff(s, f'k{i}', lambda t, i=i: lvl(t) == i)
    for h in (A, B, C): house(s, *h)
    s.text(470, 74, 'bridge', 30)
    s.text(560, 348, 'over water, costs extra', 28, '', 'middle', 'x', rot=0)
    s.save()

def ant4():
    s = Sketch('anttodo-4', 'ant4', 'A loop keeps the trip going when a link is blocked',
      'Ants walk a trail of small houses. A branch has fallen across the short way along the bottom. The network has a loop, so the ants carry on around its coloured upper side and reach the far house anyway.', 7.5, seed=64)
    H = dict(X=(86, 318), A=(214, 282), B=(222, 112), C=(426, 104), D=(430, 276), Z=(596, 300), Y=(594, 74))
    E = ['XA', 'AB', 'BC', 'CD', 'DA', 'DZ', 'CY']
    bends = {}
    def path(e):
        a, b = H[e[0]], H[e[1]]; L = math.hypot(b[0] - a[0], b[1] - a[1]); nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        k = bends.setdefault(e, s.r.choice([-1, 1]) * s.r.uniform(.03, .06)) * L
        return [a] + [(lerp(a[0], b[0], q) + nx * k * math.sin(math.pi * q), lerp(a[1], b[1], q) + ny * k * math.sin(math.pi * q)) for q in (.25, .5, .75)] + [b]
    P = {e: path(e) for e in E}
    for e in E: s.el('a' if e in ('AB', 'BC', 'CD') else 'k', s.cr(s.pts(P[e], .4)))
    rev = lambda L: list(reversed(L))
    direct = P['XA'] + rev(P['DA'])[1:] + P['DZ'][1:]
    detour = P['XA'] + P['AB'][1:] + P['BC'][1:] + P['CD'][1:] + P['DZ'][1:]
    s.g('pd', 'opacity="0"'); rawp(s, 'ant', s.cr(direct)); s.end()
    s.g('pt'); rawp(s, 'ant', s.cr(detour)); s.end()
    for h in H.values(): house(s, *h)
    bx, by = 322, 282
    s.g('br')
    s.el('dk', s.curve([(bx - 62, by - 44), (bx - 24, by - 16), (bx + 8, by + 10), (bx + 56, by + 40)], .4))
    tw = [((bx - 30, by - 20), (bx - 18, by - 52)), ((bx + 2, by + 6), (bx + 40, by - 8)), ((bx + 18, by + 18), (bx + 6, by + 50))]
    for p0, p1 in tw: s.el('t', s.curve([p0, mix(p0, p1, .5), p1], .4))
    for (x, y, a) in [(bx - 66, by - 50, 215), (bx - 16, by - 60, -80), (bx + 48, by - 12, -20), (bx + 6, by + 58, 100), (bx + 64, by + 46, 30), (bx - 44, by - 26, 160)]:
        s.el('s', s.cr([rot((x + dx, y + dy), a, (x, y)) for dx, dy in [(-11, 0), (0, -5), (11, 0), (0, 5)]], True))
    s.end()
    def br(t):
        if t < 1.2: return tr() + ';opacity:1'
        if t < 1.6: q = seg(t, 1.2, 1.6); return tr(0, -24 * q) + f';opacity:{round(1 - q, 2):g}'
        if t < 3.4: return tr(0, -260) + ';opacity:0'
        if t < 3.85: q = ei((t - 3.4) / .45); return tr(0, -260 * (1 - q), -50 * (1 - q)) + ';opacity:1'
        if t < 4.2: q = (t - 3.85) / .35; return tr(0, -7 * math.sin(math.pi * q) * (1 - q), 6 * math.sin(q * 2 * math.pi) * (1 - q)) + ';opacity:1'
        return tr() + ';opacity:1'
    s.bake('br', br, 'center')
    onoff(s, 'pd', lambda t: 1.6 <= t < 3.85)
    onoff(s, 'pt', lambda t: t < 1.2 or t >= 4.3)
    s.text(324, 74, 'a loop', 32, '', 'middle', 'xa', rot=-3)
    s.css.append(".ant4-ant{animation:ant4-walk 7.5s steps(112) infinite;animation-play-state:var(--play,running)}")
    s.kf.append("@keyframes ant4-walk{to{stroke-dashoffset:-240}}")
    s.xcss = [".ant4-ant{fill:none;stroke:var(--ink,#222);stroke-width:5.6;stroke-linecap:round;stroke-dasharray:0 5.5 0 5.5 0 49}"]
    s.save()

def ant5():
    s = Sketch('anttodo-5', 'ant5', 'The rail passes some places, the ants join them all',
      'A railway runs across the ground past three of eight houses, each with a small platform, and a coloured train stops at them in turn. Thin ant trails join every one of the eight houses, including the five the railway never reaches.', 7.5, seed=65)
    ty = lambda x: 246 - .05 * (x - 100) + 9 * math.sin(x / 90)
    xs = list(range(-30, 731, 30))
    s.el('t', s.curve([(x, ty(x) - 5) for x in xs], .2) + s.curve([(x, ty(x) + 5) for x in xs], .2))
    s.el('k', ''.join(s.line((x, ty(x) - 9), (x, ty(x) + 9), 0, 0) for x in range(10, 680, 22)))
    st = [170, 360, 540]
    R = [(x, ty(x) - 60) for x in st]
    O = [(96, 92), (282, 74), (612, 92), (250, 330), (486, 326)]
    H = R + O
    E = [(3, 0), (3, 4), (4, 1), (0, 6), (1, 2), (2, 5), (2, 7), (6, 7), (4, 5)]
    for a, b in E:
        s.el('m', s.curve(bent(s, [H[a], H[b]], .05), .4))
    for x, y in R: s.el('dk', s.line((x - 18, y + 40), (x + 18, y + 40), 0, .1))
    for h in H: house(s, *h)
    x0 = st[0]
    s.g('tn')
    y0 = ty(x0) - 7
    s.el('af', s.fillpoly(s.pts([(x0 - 26, y0 + 2), (x0 + 22, y0 + 2), (x0 + 28, y0 - 6), (x0 + 26, y0 - 22), (x0 - 26, y0 - 22)], .3)))
    s.el('b', s.fillpoly([(x0 - 18, y0 - 17), (x0 - 8, y0 - 17), (x0 - 8, y0 - 9), (x0 - 18, y0 - 9)]) + s.fillpoly([(x0 + 2, y0 - 17), (x0 + 12, y0 - 17), (x0 + 12, y0 - 9), (x0 + 2, y0 - 9)]))
    s.el('s', s.circ((x0 - 15, y0 + 5), 3.5, open=False, w=0) + s.circ((x0 + 13, y0 + 5), 3.5, open=False, w=0))
    s.end()
    def px(t):
        if t < 1.2: return st[0]
        if t < 2.2: return lerp(st[0], st[1], seg(t, 1.2, 2.2))
        if t < 2.9: return st[1]
        if t < 3.9: return lerp(st[1], st[2], seg(t, 2.9, 3.9))
        if t < 4.6: return st[2]
        if t < 5.6: return lerp(st[2], 770, seg(t, 4.6, 5.6, ei))
        if t < 6.8: return lerp(-90, st[0], seg(t, 5.6, 6.8, eo))
        return st[0]
    def f(t):
        sl = lambda x: math.degrees(math.atan2(ty(x + 4) - ty(x - 4), 8))
        x = px(t); return tr(x - x0, ty(x) - ty(x0), sl(x) - sl(x0))
    s.bake('tn', f, f'{n(x0)}px {n(ty(x0))}px')
    s.text(84, ty(84) + 44, 'rail', 30)
    s.text(372, 360, 'ant trails', 30, '', 'middle', 'xm')
    s.save()

if __name__ == '__main__':
    ant2(); ant3(); ant4(); ant5()
