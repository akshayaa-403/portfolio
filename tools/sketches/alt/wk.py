from common import *

def wk2():
    s = Sketch('wikipedia-summarizer-2', 'wk2', 'The editors’ lead becomes the answer key',
      'A Wikipedia page has had its opening section torn off along a jagged line. The torn strip, its lines in colour, now lies to the right as the answer key, while the rest of the page, the body, stays where it was for the algorithms to summarise.', 7, seed=82)
    X0, X1, TOP, CUT, BOT = 70, 290, 50, 132, 330
    zig = [(x, CUT + (4 if i % 2 else -4)) for i, x in enumerate(range(X1, X0 - 1, -11))]
    body = list(reversed(zig)) + [(X1, BOT), (X0, BOT)]
    s.el('w', s.fillpoly(body)); s.el('k', s.cr(zig) + s.line((X1, CUT), (X1 + 1, BOT), 3, .3) + s.line((X1, BOT), (X0, BOT + 1), 3, .3) + s.line((X0, BOT), (X0, CUT), 3, .3))
    s.el('m', ''.join(s.line((X0 + 16, y), (X1 - 16 - (60 if j % 5 == 4 else 0), y + 1), 0, .4) for j, y in enumerate(range(152, 320, 15))))
    dx, dy = 330, 70
    sh = lambda P: [(x + dx, y + dy) for x, y in P]
    slip = [(X0, TOP), (X1, TOP)] + zig
    s.g('sl')
    s.el('w', s.fillpoly(sh(slip))); s.el('k', s.line(*sh([(X0, TOP), (X1, TOP)]), 3, .3) + s.line(*sh([(X1, TOP), (X1, CUT)]), 0, .3) + s.line(*sh([(X0, CUT), (X0, TOP)]), 0, .3)); s.el('t', s.cr(sh(zig)))
    s.el('at', ''.join(s.line(*sh([(X0 + 16, y), (X1 - 16 - (50 if y == 112 else 0), y)]), 0, .4) for y in (74, 93, 112)))
    s.text(X0 + dx + 4, TOP + dy - 14, 'the lead', 28, '', 'start')
    s.end()
    s.g('ak'); s.text(510, 256, 'answer key', 32); s.end()
    def f(t):
        if t < 1.2: return tr()
        if t < 2.0: u = seg(t, 1.2, 2.0); return tr(-dx * u, -dy * u - 40 * math.sin(math.pi * u))
        if t < 3.0: return tr(-dx, -dy)
        if t < 3.35: q = seg(t, 3.0, 3.35); return tr(-dx, -dy - 8 * q, -4 * q)
        if t < 4.35: u = seg(t, 3.35, 4.35); return tr(-dx * (1 - u), (-dy - 8) * (1 - u) - 30 * math.sin(math.pi * u), -4 * (1 - u))
        if t < 4.75: q = (t - 4.35) / .4; return tr(0, 0, 2 * math.sin(q * 2 * math.pi) * (1 - q))
        return tr()
    s.bake('sl', f, 'center')
    onoff(s, 'ak', lambda t: t < 1.2 or t >= 4.5)
    s.save()

def card(s, x, y, w, h, wins, tab, tabx):
    out = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    d = s.fillpoly(out) + ''.join(s.fillpoly([(a, b), (a, b2), (a2, b2), (a2, b)]) for a, b, a2, b2 in wins)
    s.el('w', d, '', 'fill-rule="evenodd" style="stroke:none"')
    s.el('k', s.poly(out, 3, .3))
    s.el('t', ''.join(s.poly([(a, b), (a2, b), (a2, b2), (a, b2)], 1.5, .2) for a, b, a2, b2 in wins))
    T = [(tabx, y), (tabx, y - 20), (tabx + 76, y - 20), (tabx + 76, y)]
    s.el('w', s.fillpoly(T)); s.el('k', s.line(T[0], T[1], 0, .2) + s.line(T[1], T[2], 2, .2) + s.line(T[2], T[3], 0, .2))
    s.text(tabx + 38, y - 5, tab, 14, '', 'middle', 'xn')

def wk3():
    s = Sketch('wikipedia-summarizer-3', 'wk3', 'Two methods, one summary',
      'An article page lies under two stencil cards, one tabbed TextRank and one tabbed centroid. Each card has windows cut where its method picked a sentence. Laid one on the other, every window lines up, so the same four coloured sentences show through: the two methods chose the same summary.', 7.5, seed=83)
    PX0, PX1, Y0 = 240, 440, 50
    rows = [66 + 22 * i for i in range(13)]
    s.el('w', s.fillpoly([(PX0, Y0), (PX1, Y0), (PX1, 340), (PX0, 340)])); s.el('t', s.poly([(PX0, Y0), (PX1, Y0), (PX1, 340), (PX0, 340)], 3, .3))
    L = [s.r.choice([0, 0, 20, 40]) for _ in rows]
    s.el('m', ''.join(s.line((PX0 + 12, y), (PX1 - 12 - L[i], y), 0, .3) for i, y in enumerate(rows)))
    pick = [1, 4, 7, 10]
    s.g('pk'); s.el('a', ''.join(s.line((276, rows[i]), (404 - L[i] * .6, rows[i]), 0, .3) for i in pick)); s.end()
    wins = [(270, rows[i] - 8, 410, rows[i] + 8) for i in pick]
    s.g('ca'); card(s, 262, 36, 156, 316, wins, 'TextRank', 264); s.end()
    s.g('cb'); card(s, 262, 36, 156, 316, wins, 'centroid', 340); s.end()
    s.g('lb'); s.text(564, 196, 'the same', 32); s.text(564, 230, 'sentences', 32); s.end()
    def ca(t):
        if t < 1.2: return tr()
        if t < 1.8: return tr(-230 * seg(t, 1.2, 1.8))
        if t < 2.4: return tr(-230)
        if t < 3.1: return tr(-230 * (1 - seg(t, 2.4, 3.1)))
        return tr()
    def cb(t):
        if t < 1.2: return tr()
        if t < 1.8: return tr(230 * seg(t, 1.2, 1.8))
        if t < 3.5: return tr(230)
        if t < 4.3: return tr(230 * (1 - back((t - 3.5) / .8)))
        return tr()
    s.bake('ca', ca); s.bake('cb', cb)
    onoff(s, 'pk', lambda t: t < 1.25 or t >= 3.1)
    onoff(s, 'lb', lambda t: t < 1.2 or t >= 4.6)
    s.save()

def wk4():
    s = Sketch('wikipedia-summarizer-4', 'wk4', 'A sentence that says it again stays out',
      'Sentence strips drop one by one into a tray that holds 150 words. The third strip carries the same coloured mark as the first one already inside, so it bounces off and lies outside the tray, while different sentences fill the tray instead.', 8, seed=84)
    BX0, BX1, BB, BT = 250, 450, 322, 196
    s.el('k', s.line((30, BB + 1), (664, BB + 2), 0, .4))
    s.el('k', s.line((BX0, BT), (BX0 + 2, BB), 3, .2) + s.line((BX1, BT), (BX1 - 1, BB), 3, .2))
    s.text(350, 358, '150 words', 30)
    slots = [298, 274, 250, 226]; W, H = 180, 22
    def squig(x, y, seed, st):
        r = random.Random(seed); P = [(x + 12 + 13 * i, y + 11 + r.uniform(-5, 5)) for i in range(13)]
        s.el(st, s.cr(P))
    def strip(cls, P, x, y, seed, st):
        s.g(cls); s.el('wt', s.fillpoly(s.pts(P, .3))); squig(x, y, seed, st); s.end()
    order = [(1.8, 0, 7, 'at'), (2.6, 1, 11, 'm'), (4.9, 2, 13, 'm'), (5.7, 3, 17, 'm')]
    for k, (a, sl, seed, st) in enumerate(order):
        x, y = 260, slots[sl]; strip(f's{k}', s.rect(x, y, W, H), x, y, seed, st)
    dpos = (474, BB - H - 8); da = -5
    s.g('du'); s.el('wt', s.fillpoly(s.pts(s.rect(dpos[0], dpos[1], W, H, da), .3)))
    s.raw(f'<g transform="rotate({da} {n(dpos[0] + W / 2)} {n(dpos[1] + H / 2)})">'); squig(dpos[0], dpos[1], 7, 'at'); s.raw('</g>'); s.end()
    s.g('lb'); s.text(566, 270, 'said already', 30); s.end()
    def path(t, a, Y):
        dx0, dy0 = 40 - 260, 60 - Y
        if t < a + .45: u = seg(t, a, a + .45); return lerp(dx0, 0, u), lerp(dy0, 136 - Y, u) - 20 * math.sin(math.pi * u), 0
        if t < a + .7: u = ei((t - a - .45) / .25); return 0, (136 - Y) * (1 - u), 0
        if t < a + .82: return 0, 0, 1
        return 0, 0, 0
    def op(t, a):
        if t < 1.2: return 1
        if t < 1.6: return round(1 - seg(t, 1.2, 1.6, lambda q: q), 2)
        if t < a: return 0
        return round(min(1, (t - a) / .15), 2)
    for k, (a, sl, seed, st) in enumerate(order):
        Y = slots[sl]
        def f(t, a=a, Y=Y):
            if t < 1.6: return tr() + f';opacity:{op(t, a):g}'
            if t < a: return tr(40 - 260, 60 - Y) + ';opacity:0'
            x, y, q = path(t, a, Y); return tr(x, y, 0, 1 + .04 * q, 1 - .12 * q) + f';opacity:{op(t, a):g}'
        s.bake(f's{k}', f, 'center')
    A = 3.4; ox, oy = 260 - dpos[0], slots[2] - dpos[1]
    def fd(t):
        if t < 1.6: return tr() + f';opacity:{op(t, A):g}'
        if t < A: return tr(40 - 260 + ox, 60 - slots[2] + oy, -da) + ';opacity:0'
        if t < A + .7:
            x, y, q = path(t, A, slots[2]); return tr(x + ox, y + oy, -da) + f';opacity:{op(t, A):g}'
        if t < A + 1.3:
            u = seg(t, A + .7, A + 1.3); return tr(ox * (1 - u), oy * (1 - u) - 70 * math.sin(math.pi * u), -da * (1 - u) + 30 * math.sin(math.pi * u)) + ';opacity:1'
        if t < A + 1.42: return tr(0, 0, 0, 1.04, .88) + ';opacity:1'
        return tr() + ';opacity:1'
    s.bake('du', fd, 'center')
    onoff(s, 'lb', lambda t: t < 1.2 or t >= A + 1.5)
    s.save()

def wk5():
    s = Sketch('wikipedia-summarizer-5', 'wk5', 'A sentence that points back cannot open',
      'Four sentence strips make a summary. One begins The sultanate was to control, and a coloured hook on its left points up at the sentence before it. When it was first, the hook pointed at an empty dotted space, so now it sits second, under a sentence that comes before it.', 7, seed=85)
    X0, X1, Hh = 214, 544, 38
    slots = [134, 182, 230, 278]
    def strip(cls, y, body):
        s.g(cls); s.el('wt', s.fillpoly(s.pts([(X0, y), (X1, y), (X1, y + Hh), (X0, y + Hh)], .3))); body(y); s.end()
    def squig(seed):
        def b(y):
            r = random.Random(seed); s.el('m', s.cr([(X0 + 18 + 24 * i, y + 19 + r.uniform(-5, 5)) for i in range(13 if seed % 2 else 11)]))
        return b
    s.g('em', 'opacity="0"'); s.el('md', s.poly([(X0, 86), (X1, 86), (X1, 86 + Hh), (X0, 86 + Hh)], 0, .2)); s.end()
    strip('sa', slots[0], squig(3))
    strip('sb', slots[2], squig(4))
    strip('sc', slots[3], squig(5))
    def hb(y):
        s.text(X0 + 16, y + 25, 'The sultanate was to control…', 16, '', 'start', 'xn')
        m = y + Hh / 2; up = m - 48
        s.el('a', s.curve([(X0 - 2, m), (X0 - 26, m - 6), (X0 - 34, m - 26), (X0 - 22, up + 4), (X0 - 6, up)], .3))
        s.el('a', s.line((X0 - 14, up - 7), (X0 - 4, up), 0, 0) + s.line((X0 - 14, up + 7), (X0 - 4, up), 0, 0))
        s.text(X0 - 42, m - 8, 'points back', 28, '', 'end')
    strip('sh', slots[1], hb)
    def H(t):
        if t < 1.2: return tr()
        if t < 1.8: u = seg(t, 1.2, 1.8); return tr(70 * math.sin(math.pi * u), -48 * u)
        if t < 3.4: return tr(0, -48)
        if t < 4.2: u = seg(t, 3.4, 4.2); return tr(70 * math.sin(math.pi * u), -48 * (1 - u))
        return tr()
    def A(t):
        if t < 1.2: return tr()
        if t < 1.8: return tr(0, 48 * seg(t, 1.2, 1.8))
        if t < 3.4: return tr(0, 48)
        if t < 4.2: return tr(0, 48 * (1 - seg(t, 3.4, 4.2)))
        return tr()
    s.bake('sh', H); s.bake('sa', A)
    onoff(s, 'em', lambda t: 1.9 <= t < 3.4)
    s.save()

if __name__ == '__main__':
    wk2(); wk3(); wk4(); wk5()
