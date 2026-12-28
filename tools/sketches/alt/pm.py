from common import *

def dish(s, c, rx, ry, cls):
    s.el('w', f"M{n(c[0] - rx)} {n(c[1])}L{n(c[0] - rx + 2)} {n(c[1] + 10)}C{n(c[0] - rx + 8)} {n(c[1] + 34)} {n(c[0] + rx - 8)} {n(c[1] + 34)} {n(c[0] + rx - 2)} {n(c[1] + 10)}L{n(c[0] + rx)} {n(c[1])}Z")
    s.el('w', s.circ(c, rx, ry, w=.5, open=False))
    T = [(c[0] + rx * .62 * math.cos(a), c[1] + 2 + ry * .5 * math.sin(a) + s.j(.8)) for a in [i * math.pi / 7 for i in range(14)]]
    s.g(cls, f'transform="translate({n(c[0])} {n(c[1] + 2)}) scale(.8 1.12) translate({n(-c[0])} {n(-c[1] - 2)})"' if cls == 'ts' else ''); s.el('w', s.cr(T, True))
    s.el('t', ''.join(s.curve([(c[0] - rx * .48, c[1] + 2 + dy * 1.3), (c[0], c[1] + 2 + dy), (c[0] + rx * .48, c[1] + 2 + dy * 1.3)], .3) for dy in (-4, 0, 4))); s.end()

def pm2():
    s = Sketch('pulse-map-2', 'pm2', 'Each squeeze writes one peak',
      'A dish of heart tissue sits above a felt pen resting on a strip of paper. The paper runs to the left under the pen. Each time the tissue squeezes, the pen rises, so the coloured line on the paper has one peak for every beat.', 7.5, seed=72)
    X0, BY, A, v, P = 520, 290, 56, 60, 2.5
    def k(t):
        q = (t + .25) % P
        if q < .25: return eo(q / .25)
        if q < 1.0: return 1 - eio((q - .25) / .75)
        return 0
    s.defs.append('<clipPath id="pm2-c1"><rect x="46" y="190" width="474" height="140"/></clipPath><clipPath id="pm2-c2"><rect x="46" y="190" width="556" height="140"/></clipPath>')
    s.el('t', s.line((40, 222), (606, 223), 0, .3) + s.line((40, 318), (606, 319), 0, .3))
    s.raw('<g clip-path="url(#pm2-c2)">'); s.g('mv')
    s.el('m', ''.join(s.line((x, 318), (x, 310), 0, 0) for x in range(46, 604 + 456, 30))); s.end(); s.raw('</g>')
    s.raw('<g clip-path="url(#pm2-c1)">'); s.g('mv')
    pts = []
    x = 40
    while x <= X0 + 460:
        kk = k((x - X0) / v); pts.append((x, BY - A * kk)); x += 4 if kk > .01 else 12
    s.el('a', s.curve(pts, .2)); s.end(); s.raw('</g>')
    s.bake('mv', lambda t: tr(-v * t))
    dish(s, (X0, 66), 76, 18, 'ts')
    s.bake('ts', lambda t: f"transform:scale({1 - .2 * k(t):.3f},{1 + .12 * k(t):.3f})", 'center')
    s.g('pn', f'transform="translate(0 {-A})"')
    s.el('w', s.fillpoly(s.pts([(X0 - 9, 190), (X0 + 9, 190), (X0 + 9, BY - 26), (X0 - 9, BY - 26)], .2)))
    s.el('k', s.poly([(X0 - 9, 190), (X0 + 9, 190), (X0 + 9, BY - 26), (X0 - 9, BY - 26)], 2, .2))
    s.el('s', s.fillpoly([(X0 - 10, 178), (X0 + 10, 178), (X0 + 10, 208), (X0 - 10, 208)]))
    s.el('s', s.fillpoly([(X0 - 9, BY - 26), (X0 + 9, BY - 26), (X0 + 2, BY - 2), (X0 - 2, BY - 2)]))
    s.end()
    s.bake('pn', lambda t: tr(0, -A * k(t)))
    s.text(300, 360, 'each squeeze, one peak', 30)
    s.save()

def pm3():
    s = Sketch('pulse-map-3', 'pm3', 'Drift moves everything, a beat moves one place',
      'A microscope slide covered in a grid of dots has slid to the right, every dot together, and a dotted outline shows where it was. Inside it one small patch of dots, coloured, has pulled in toward its centre on its own. Only that patch counts as the beat.', 7.5, seed=73)
    R = [(130, 96), (510, 94), (512, 286), (132, 288)]
    s.g('gh'); s.el('md', s.poly(R, 0, .2)); s.end()
    s.g('sl', 'transform="translate(34 0)"')
    s.el('w', s.fillpoly(R)); s.el('k', s.poly(R, 4, .3))
    s.el('m', s.cr(s.pts([(200, 150), (300, 120), (420, 140), (468, 210), (400, 262), (260, 256), (176, 222)], 3), True))
    c = (338, 200); grid = [(156 + 32 * i, 116 + 32 * j) for i in range(11) for j in range(6)]
    near = [p for p in grid if math.hypot(p[0] - c[0], p[1] - c[1]) < 60]
    s.el('dt', s.dots([p for p in grid if p not in near]))
    for f in range(3):
        s.g(f'p{f}', '' if f == 2 else 'opacity="0"')
        s.el('dt' if f == 0 else 'dq', s.dots([(p[0] + (c[0] - p[0]) * .42 * f / 2, p[1] + (c[1] - p[1]) * .42 * f / 2) for p in near]))
        s.end()
    s.end()
    s.g('dr')
    s.el('m', s.line((150, 322), (226, 322), 0, .2) + s.line((216, 314), (227, 322), 0, 0) + s.line((216, 330), (227, 322), 0, 0))
    s.text(268, 332, 'drift', 30, '', 'start', 'xm'); s.end()
    s.xcss = ['.pm3-dt{fill:none;stroke:var(--ink,#222);stroke-width:6;stroke-linecap:round}', '.pm3-dq{fill:none;stroke:var(--accent,#094e94);stroke-width:8;stroke-linecap:round}']
    s.g('bt'); s.text(c[0] + 34, 70, 'the beat', 32, '', 'middle', 'xa'); s.end()
    def D(t):
        if t < 1.2: return 1
        if t < 1.6: return 1 - seg(t, 1.2, 1.6)
        if t < 2.4: return 0
        if t < 3.8: return seg(t, 2.4, 3.8)
        return 1
    def C(t):
        if t < 1.2: return 2
        if t < 1.6: return round(2 * (1 - seg(t, 1.2, 1.6)))
        if t < 4.4: return 0
        if t < 4.7: return round(2 * seg(t, 4.4, 4.7, eo))
        return 2
    s.bake('sl', lambda t: tr(34 * D(t)))
    for f in range(3): onoff(s, f'p{f}', lambda t, f=f: C(t) == f)
    onoff(s, 'gh', lambda t: D(t) > .5)
    onoff(s, 'dr', lambda t: D(t) > .5)
    onoff(s, 'bt', lambda t: C(t) == 2)
    s.save()

def pm4():
    s = Sketch('pulse-map-4', 'pm4', 'One peak counted twice',
      'A slow trace with five beats in twenty seconds lies above a ruler. A reading line has swept along it, leaving a tally mark over each peak. The fourth beat has a double top, so it got two marks, and the extra one is coloured.', 7.5, seed=74)
    BY = 236; peaks = [(120, 92, 13), (228, 92, 13), (336, 92, 13), (438, 92, 12), (468, 62, 11), (572, 92, 13)]
    pts = []; x = 50
    while x <= 630:
        y = BY - sum(h * math.exp(-((x - c) / w) ** 2) for c, h, w in peaks)
        pts.append((x, y)); x += 3 if y < BY - 2 else 10
    s.el('k', s.curve(pts, .2))
    s.el('t', s.line((50, 290), (612, 291), 0, .2) + ''.join(s.line((50 + 28 * i, 290), (50 + 28 * i, 290 + (12 if i % 5 == 0 else 6)), 0, 0) for i in range(21)))
    s.text(612, 334, '20 seconds', 28, '', 'end')
    xs = [c for c, h, w in peaks]
    for i, c in enumerate(xs):
        s.g(f'm{i}'); s.el('a' if i == 4 else 'k', s.line((c - 4, 128), (c + 4, 102), 0, .2)); s.end()
    s.g('lb'); s.text(500, 86, 'counted twice', 30, '', 'start', 'xa'); s.end()
    S0, S1 = 1.8, 5.4; L0, L1 = 50, 620
    tx = lambda c: S0 + (c - L0) / (L1 - L0) * (S1 - S0)
    for i, c in enumerate(xs): onoff(s, f'm{i}', lambda t, c=c: t < 1.2 or t >= tx(c))
    onoff(s, 'lb', lambda t: t < 1.2 or t >= tx(xs[4]) + .3)
    s.g('cu'); s.el('md', s.line((L1, 136), (L1, 282), 0, 0)); s.el('s', s.fillpoly([(L1 - 7, 302), (L1 + 7, 302), (L1, 290)])); s.end()
    def cu(t):
        if t < 1.2: return tr() + ';opacity:1'
        if t < 1.5: return tr() + f';opacity:{round(1 - seg(t, 1.2, 1.5, lambda q: q), 2):g}'
        if t < S0: return tr(L0 - L1) + f';opacity:{round(seg(t, 1.5, S0, lambda q: q), 2):g}'
        if t < S1: return tr(lerp(L0, L1, (t - S0) / (S1 - S0)) - L1) + ';opacity:1'
        return tr() + ';opacity:1'
    s.bake('cu', cu)
    s.save()

def pm5():
    s = Sketch('pulse-map-5', 'pm5', 'A few far weights cancel fifteen small ones',
      'A plank balances on a point. On its right sit fifteen small weights close to the middle, the tissues that beat faster. On its left sit two near the middle and three coloured ones far out at the end, the few pairs miscounted. The plank stays level, so the change is not detected.', 8, seed=75)
    pv = (400, 216)
    s.el('k', s.line((300, 268), (500, 269), 0, .3))
    s.el('w', s.fillpoly(s.pts([pv, (424, 266), (376, 266)], .3)))
    s.el('k', s.poly([pv, (424, 266), (376, 266)], 2, .3))
    groups = [(1.8, 25, 4, 'wt'), (2.25, 45, 5, 'wt'), (2.7, 65, 4, 'wt'), (3.15, 85, 2, 'wt'), (3.8, -28, 1, 'wt'), (4.1, -50, 1, 'wt'), (4.6, -197, 1, 'af'), (5.0, -230, 1, 'af'), (5.4, -250, 1, 'af')]
    s.g('bm')
    P = [(136, 208), (516, 208), (516, 216), (136, 216)]
    s.el('w', s.fillpoly(P)); s.el('k', s.poly(P, 3, .2))
    for gi, (t0, off, cnt, st) in enumerate(groups):
        s.g(f'g{gi}')
        for b in range(cnt):
            x = pv[0] + off; y = 207 - 13 * b
            s.el(st, s.fillpoly(s.pts([(x - 7, y), (x + 7, y), (x + 7, y - 11), (x - 7, y - 11)], .3)))
        s.end()
    s.end()
    K = 9 / 755
    def torque(t):
        if t < 1.6: return 0
        return sum(off * cnt for t0, off, cnt, st in groups if t >= t0 + .3)
    N = round(8 * FPS); th = [0.0] * N; ang, vel = 0.0, 0.0; w, z = 2 * math.pi * 1.4, .32
    for i in range(N):
        t = i / FPS
        if t < 1.6: ang, vel = 0.0, 0.0
        else:
            for _ in range(10):
                dt = 1 / FPS / 10; acc = -w * w * (ang - K * torque(t)) - 2 * z * w * vel; vel += acc * dt; ang += vel * dt
        th[i] = ang if t < 7.4 else 0.0
    s.bake('bm', lambda t: tr(0, 0, th[min(N - 1, round(t * FPS))]), f'{pv[0]}px {pv[1]}px')
    for gi, (t0, off, cnt, st) in enumerate(groups):
        def f(t, t0=t0):
            if t < 1.2: return tr() + ';opacity:1'
            if t < 1.6: return tr() + f';opacity:{round(1 - seg(t, 1.2, 1.6, lambda q: q), 2):g}'
            if t < t0: return tr(0, -80) + ';opacity:0'
            if t < t0 + .3: return tr(0, -80 * (1 - ei((t - t0) / .3))) + ';opacity:1'
            return tr() + ';opacity:1'
        s.bake(f'g{gi}', f)
    s.text(474, 116, 'faster in 15 of 20', 30)
    s.text(196, 252, 'a few pairs', 30, '', 'middle', 'xa', rot=-3)
    s.text(400, 310, 'not detected', 30)
    s.save()

if __name__ == '__main__':
    pm2(); pm3(); pm4(); pm5()
