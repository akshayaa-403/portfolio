import sys
sys.dont_write_bytecode = True
from sk4_boot import *

def jar():
    s = Sketch('notes-2', 'nt2', 'When the store is full, the next card falls out and nothing says so',
      'A glass jar labelled full is packed with cards up to its rim. One coloured card lies flat on the table beside it. A dotted line shows its fall: it landed on top of the pile, tipped over the rim and slid off, and nothing else has moved.', 7, seed=31)
    G = 318
    s.el('k', s.line((60, G), (620, G+1), 0, .5))
    y = 304; i = 0
    while y > 96:
        w = 96 if y > 128 else 72
        P = s.rect(310-w/2+s.j(2), y, w, 11, s.r.uniform(-4, 4))
        s.el('b', s.fillpoly(P)); s.el('t', s.poly(P, 1, .2))
        y -= 13; i += 1
    J = [(264, 90), (262, 112), (246, 130), (243, 200), (245, 300), (256, 316), (364, 316), (375, 300), (377, 200), (374, 130), (358, 112), (356, 90)]
    s.el('k', s.curve(J, .4))
    s.el('k', s.line((256, 90), (272, 90), 0, .1)+s.line((348, 90), (364, 90), 0, .1))
    L = [(272, 196), (348, 194), (349, 236), (271, 238)]
    s.el('b', s.fillpoly(L)); s.el('t', s.poly(L, 2, .3))
    s.text(310, 226, 'full', 32)
    s.g('tr'); s.el('md', s.curve([(318, 50), (322, 82), (352, 96), (392, 120), (424, 200), (446, 292)], .3)); s.end()
    s.g('cd')
    s.el('af', s.fillpoly(s.pts(s.rect(420, G-13, 66, 12, 3), .3)))
    s.end()
    def cd(t):
        if t < 1.3: return tr()+';opacity:1'
        if t < 1.6: return tr()+f';opacity:{round(1-seg(t, 1.3, 1.55, lambda x: x), 2):g}'
        if t < 1.9: return tr(-136, -264, -8)+';opacity:1'
        if t < 2.35:
            u = ei((t-1.9)/.45); return tr(-136+2*u, -264+42*u, -8+4*u)+';opacity:1'
        if t < 2.5: return tr(-134, -222, -4+3*math.sin(math.pi*(t-2.35)/.15))+';opacity:1'
        if t < 2.9:
            u = ei((t-2.5)/.4); return tr(-134+52*u, -222+16*u, -4+36*u)+';opacity:1'
        if t < 3.35:
            u = ei((t-2.9)/.45); return tr(-82*(1-u), -206*(1-u), 32+(0-32)*u+20*math.sin(math.pi*u))+';opacity:1'
        if t < 3.55:
            q = 1-(t-3.35)/.2; return tr(0, 0, 0, 1+.1*q, 1-.3*q)+';opacity:1'
        return tr()+';opacity:1'
    s.bake('cd', cd, '50% 50%')
    s.bake('tr', lambda t: f"opacity:{int(t < 1.3 or t >= 3.9)}")
    s.save()

def board(s, x0, y0, cards, ink='k'):
    W, H = 210, 180
    P = [(x0, y0), (x0+W, y0), (x0+W, y0+H), (x0, y0+H)]
    s.el('b', s.fillpoly(P)); s.el(ink, s.poly(P, 3, .4))
    s.el('t' if ink == 'k' else 'at', s.poly([(x0+9, y0+9), (x0+W-9, y0+9), (x0+W-9, y0+H-9), (x0+9, y0+H-9)], 1.5, .3))
    for cx, cy, a in cards:
        C = s.rect(x0+cx, y0+cy, 54, 42, a)
        s.el('b', s.fillpoly(C)); s.el('t', s.poly(C, 1.5, .25))
        s.el('m', s.curve([(x0+cx+9, y0+cy+24), (x0+cx+20, y0+cy+19), (x0+cx+32, y0+cy+26), (x0+cx+44, y0+cy+20)], .4))
        s.el('dk', s.dots([(x0+cx+27, y0+cy+8)]))

def imported():
    s = Sketch('notes-3', 'nt3', 'An imported board that differs lands beside the old one',
      'Two pinboards hang side by side. The left one holds four pinned cards. The right one, outlined in colour and marked imported, holds the same four cards and one more. Nothing on the left board has been touched.', 7.5, seed=37)
    cards = [(22, 24, -4), (92, 30, 3), (40, 98, 2), (126, 104, -3)]
    board(s, 80, 104, cards)
    s.g('nb')
    board(s, 390, 104, cards+[(150, 30, 5)], 'a')
    s.end()
    s.g('lb'); s.text(495, 334, '(imported)', 32, fill='xa'); s.end()
    def nb(t):
        if t < 1.3: return tr()+';opacity:1'
        if t < 1.6: return tr()+f';opacity:{round(1-seg(t, 1.3, 1.55, lambda x: x), 2):g}'
        if t < 1.9: return tr(-310, -300)+';opacity:0'
        if t < 2.6: return tr(-310, -300+284*ei((t-1.9)/.7))+';opacity:1'
        if t < 2.75: return tr(-310, -16-6*math.sin(math.pi*(t-2.6)/.15))+';opacity:1'
        if t < 3.3: return tr(-310, -16)+';opacity:1'
        if t < 4.3:
            u = eio((t-3.3)/1.0); return tr(-310*(1-u), -16*(1-u)-46*math.sin(math.pi*u))+';opacity:1'
        if t < 4.5:
            q = 1-(t-4.3)/.2; return tr(0, 0, 0, 1+.03*q, 1-.05*q)+';opacity:1'
        return tr()+';opacity:1'
    s.bake('nb', nb, '50% 100%')
    s.bake('lb', lambda t: f"opacity:{int(t < 1.3 or t >= 4.6)}")
    s.save()

def reload():
    s = Sketch('notes-4', 'nt4', 'A new version waits instead of swapping in under a page being written',
      'An open notebook lies on a table. A line of writing on the right page is half finished, with a pen resting at its end. Above the notebook, a fresh page hangs waiting, with the word reload beside it in colour, and does not come down.', 7.5, seed=41)
    G = 300
    s.el('k', s.line((70, G), (620, G+1), 0, .5))
    Lp = [(120, 226), (330, 238), (330, 292), (110, 284)]; Rp = [(330, 238), (540, 226), (550, 284), (330, 292)]
    for P in (Lp, Rp): s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2, .3))
    s.el('m', ''.join(s.curve([(138+6*k, 244+13*k), (180, 244+13*k), (230, 248+13*k), (300-20*(k == 2), 251+13*k)], .5) for k in range(3)))
    pts = [(352, 258), (372, 253), (392, 259), (414, 252), (436, 258), (458, 251), (480, 257), (502, 250), (520, 255)]
    pts = s.pts(pts, .4)
    drawon(s, 'wr', 'k', s.cr(pts), .45)
    s.xcss = ['.nt4-wr{stroke-width:2.4}']
    cum = [0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1]+math.hypot(b[0]-a[0], b[1]-a[1]))
    def at(f):
        d = f*cum[-1]
        for i in range(len(pts)-1):
            if cum[i+1] >= d: u = (d-cum[i])/(cum[i+1]-cum[i]); return mix(pts[i], pts[i+1], u)
        return pts[-1]
    K = at(.55)
    s.g('pn')
    a = math.radians(-30); d = (math.cos(a), math.sin(a)); m = (-d[1], d[0])
    Pt = lambda u, v: (K[0]+u*d[0]+v*m[0], K[1]+u*d[1]+v*m[1])
    body = [Pt(14, -5), Pt(100, -5), Pt(100, 5), Pt(14, 5)]
    s.el('b', s.fillpoly(body)); s.el('k', s.poly(body, 1, .2))
    s.el('s', s.fillpoly([Pt(0, 0), Pt(14, -5), Pt(14, 5)]))
    s.el('s', s.fillpoly([Pt(68, -6), Pt(102, -6), Pt(102, 6), Pt(68, 6)]))
    s.end()
    s.g('sh')
    S = s.rect(392, 70, 112, 82, -4)
    s.el('b', s.fillpoly(S)); s.el('k', s.poly(S, 2, .3))
    s.el('m', ''.join(s.line(rot((406, 96+16*k), -4, (448, 111)), rot((488-14*(k == 2), 96+16*k), -4, (448, 111)), 0, .3) for k in range(3)))
    s.end()
    s.g('rl')
    s.el('md', s.line((404, 162), (404, 214), 0, .1)+s.line((498, 156), (500, 208), 0, .1))
    s.text(586, 112, 'reload', 34, fill='xa', rot=-4)
    s.end()
    def f(t):
        if t < 1.2: return .55
        if t < 1.5: return 0
        if t < 5.0: return .55*(t-1.5)/3.5
        return .55
    s.bake('wr', lambda t: f"stroke-dashoffset:{1-f(t):.3f}")
    s.bake('pn', lambda t: (lambda p: tr(p[0]-K[0], p[1]-K[1]))(at(f(t))))
    def sh(t):
        if t < 1.2: return tr()+';opacity:1'
        if t < 2.0: return tr(0, -150)+';opacity:0'
        if t < 2.8: return tr(0, -150*(1-eo((t-2.0)/.8)))+';opacity:1'
        if t < 3.1: return tr(0, -7*math.sin(math.pi*(t-2.8)/.3))+';opacity:1'
        return tr()+';opacity:1'
    s.bake('sh', sh)
    s.bake('rl', lambda t: f"opacity:{int(t < 1.2 or t >= 3.3)}")
    s.save()

def hourglass():
    s = Sketch('notes-5', 'nt5', 'A timer that was running when the tab closed comes back paused',
      'Inside a browser tab, an hourglass lies on its side, its coloured sand resting in both bulbs, with the word paused above it. A dotted outline shows where it stood upright and running before the tab was closed.', 8, seed=43)
    K = [(0, 25), (.1, 30), (.25, 27), (.4, 12), (.47, 4), (.5, 3)]
    def w(v):
        v = 1-v if v > .5 else v
        for (a, wa), (b, wb) in zip(K, K[1:]):
            if v <= b: return lerp(wa, wb, (v-a)/(b-a))
        return 3
    Yv = lambda v: 290-110*v
    vs = [i/40 for i in range(41)]
    left = [(335-w(v), Yv(v)) for v in vs]; right = [(335+w(v), Yv(v)) for v in vs]
    def glass(st):
        s.el(st, s.curve(left[::2], .3)+s.curve(right[::2], .3))
    def plates(st, fill):
        for y0 in (180, 290):
            P = [(298, y0), (372, y0), (372, y0+10), (298, y0+10)] if y0 == 290 else [(298, y0-10), (372, y0-10), (372, y0), (298, y0)]
            if fill: s.el('b', s.fillpoly(P))
            s.el(st, s.poly(P, 2, .2) if st != 'md' else s.fillpoly(P))
    def band(v0, v1, peak=None):
        V = [v0+(v1-v0)*i/12 for i in range(13)]
        P = [(335-w(v)+1.5, Yv(v)) for v in V]+([(335, Yv(peak))] if peak else [])+[(335+w(v)-1.5, Yv(v)) for v in V[::-1]]
        return s.fillpoly(P)
    pg = [(150, 92), (150, 74), (160, 62), (282, 62), (292, 74), (292, 92), (530, 92), (530, 324), (150, 324)]
    s.g('pg'); s.el('b', s.fillpoly(pg)); s.el('k', s.poly(pg, 2, .4)); s.el('t', s.line((166, 300), (514, 301), 0, .3)); s.end()
    s.g('ab'); s.el('m', s.cr(s.pts([(178, 106), (500, 106), (508, 114), (500, 122), (178, 122), (170, 114)], .3), True)); s.end()
    s.g('pd', 'opacity="0"'); s.el('md', s.fillpoly(pg)); s.end()
    s.el('m', s.cr(s.pts([(296, 92), (296, 76), (306, 66), (410, 66), (420, 76), (420, 92)], .3)))
    s.g('xx'); s.el('t', s.line((262, 70), (274, 82), 0, 0)+s.line((274, 70), (262, 82), 0, 0)); s.end()
    s.g('gs'); glass('md'); plates('md', False); s.end()
    s.g('hg')
    s.raw('<g transform="rotate(90 370 300)">'); s.last = None
    plates('k', True)
    s.el('t', s.line((300, 180), (300, 290), 0, .2)+s.line((370, 180), (370, 290), 0, .2))
    glass('k')
    for k, (top, mound, peak) in enumerate([(.8, .1, .2), (.76, .13, .23), (.72, .16, .26)]):
        s.g(f'u{k}', 'opacity="0"'); s.el('af', band(.53, top)+band(.005, mound, peak)); s.end()
    s.g('sm', 'opacity="0"'); s.el('at', s.line((335, Yv(.5)), (335, Yv(.2)), 0, 0)); s.end()
    s.raw('</g>'); s.last = None
    s.end()
    def settled(v0, v1, level):
        V = [v0+(v1-v0)*i/16 for i in range(17)]
        P = [(670-Yv(v), 265+w(v)-1.5) for v in V if 265+w(v)-1.5 > level]
        return s.fillpoly([(P[0][0], level)]+P+[(P[-1][0], level)])
    s.g('ss'); s.el('af', settled(.01, .49, 281)+settled(.51, .99, 285)); s.end()
    s.g('lb'); s.text(440, 206, 'paused', 34); s.end()
    def hg(t):
        if t < 1.4: return tr()+';opacity:1'
        if t < 3.5: return tr(0, 0, -90)+';opacity:1'
        if t < 4.7: return tr(0, 0, -90)+';opacity:0'
        if t < 5.0: return tr(0, 0, -90)+';opacity:1'
        if t < 5.45: return tr(0, 0, -90*(1-ei((t-5.0)/.45)))+';opacity:1'
        if t < 5.65: return tr(0, 0, -4*math.sin(math.pi*(t-5.45)/.2))+';opacity:1'
        return tr()+';opacity:1'
    s.bake('hg', hg, '370px 300px')
    def stage(t):
        if t < 1.4 or t >= 5.45: return -1
        if t < 2.3: return 0
        if t < 2.9: return 1
        return 2
    for k in range(3): s.bake(f'u{k}', lambda t, k=k: f"opacity:{int(stage(t) == k)}")
    s.bake('sm', lambda t: f"opacity:{int(1.4 <= t < 3.5)}")
    s.bake('ss', lambda t: f"opacity:{int(t < 1.4 or t >= 5.45)}")
    s.bake('pg', lambda t: f"opacity:{int(not 3.5 <= t < 4.7)}")
    s.bake('pd', lambda t: f"opacity:{int(3.5 <= t < 4.7)}")
    s.bake('ab', lambda t: f"opacity:{int(not 3.5 <= t < 4.7)}")
    s.bake('xx', lambda t: f"opacity:{int(not 3.5 <= t < 4.7)}")
    s.bake('gs', lambda t: f"opacity:{int(not 3.5 <= t < 4.7)}")
    s.bake('lb', lambda t: f"opacity:{int(t < 1.4 or t >= 5.8)}")
    s.save()

if __name__ == '__main__':
    jar(); imported(); reload(); hourglass()
