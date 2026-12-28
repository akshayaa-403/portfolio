import sys
sys.dont_write_bytecode = True
from sk4_boot import *

def unroll():
    s = Sketch('harmonic-mandala-2', 'hm2', 'The waves view is the same ring, cut open and laid flat',
      'On the left, seven thin wavy rings sit one inside another, and the fourth is only a dotted circle. On the right, seven lanes run across, and on the middle lane lies a coloured wave: the missing ring, cut open and straightened, with the same number of peaks.', 8, seed=51)
    M = (130, 190); A = (262, 190); R3 = 62; L = 2*math.pi*R3; amp = 6; lobes = 9
    for i in range(7):
        if i != 3: s.el('m', wave_ring(s, M, 14+16*i, 6+2*i, 1.6, i*.7))
    s.el('md', s.circ(M, R3, open=False, w=.2))
    for i in range(7):
        if i != 3: s.el('md', s.line((A[0], 190+(i-3)*36), (652, 190+(i-3)*36+1), 0, .2))
    K = 12; N = 48
    def pts(p, cc=None):
        P = []; sf = p*L; Cc = cc or (A[0]+sf, A[1]-R3)
        for k in range(N+1):
            sk = L*k/N; wv = amp*math.sin(lobes*2*math.pi*sk/L)
            if cc is None and sk <= sf: x, y, nx, ny = A[0]+sk, A[1], 0, -1
            else:
                ph = (sk-(0 if cc else sf))/R3; x, y = Cc[0]+R3*math.sin(ph), Cc[1]+R3*math.cos(ph); nx, ny = -math.sin(ph), -math.cos(ph)
            P.append((x+wv*nx, y+wv*ny))
        return P
    s.g('rg', 'opacity="0"'); s.el('a', s.cr(pts(0, M)[:-1], True)); s.end()
    for j in range(1, K+1):
        s.el('a', s.cr(pts(j/K)), f'v{j}', '' if j == K else 'opacity="0"')
    s.text(130, 346, 'mandala', 32)
    s.text(457, 346, 'waves', 32)
    def uv(t):
        if t < 1.5: return 1
        if t < 2.7: return 1-eio((t-1.5)/1.2)
        if t < 4.9: return 0
        if t < 6.4: return eio((t-4.9)/1.5)
        return 1
    def rg(t):
        dx, dy = A[0]-M[0], A[1]-R3-M[1]
        if t < 2.7 or t >= 4.9: return tr(dx, dy)
        if t < 3.3: u = eio((t-2.7)/.6); return tr(dx*(1-u), dy*(1-u)-30*math.sin(math.pi*u))
        if t < 4.3: return tr()
        u = eio((t-4.3)/.6); return tr(dx*u, dy*u-30*math.sin(math.pi*u))
    for j in range(1, K+1): s.bake(f'v{j}', lambda t, j=j: f"opacity:{int(round(uv(t)*K) == j and uv(t) > 0)}")
    s.bake('rg', lambda t: rg(t)+f";opacity:{int(round(uv(t)*K) == 0)}")
    s.save()

def stamp():
    s = Sketch('harmonic-mandala-3', 'hm3', 'With nothing to measure, the same song always prints the same mandala',
      'A rubber stamp hangs over a sheet of paper. Three coloured prints of the same small ring pattern sit in a row, each above the same scribbled song title, all exactly alike. The words same song are written underneath.', 7, seed=53)
    Pp = [(40, 194), (640, 190), (648, 330), (34, 334)]
    s.el('b', s.fillpoly(Pp)); s.el('k', s.poly(Pp, 3, .4))
    title = [(-48, 0), (-34, -6), (-20, 2), (-4, -7), (12, 1), (28, -6), (46, 0)]
    def print_at(x):
        c = (x, 252)
        s.el('at', ''.join(wave_ring(s, c, r, nl, 2.2, ph) for r, nl, ph in [(12, 6, 0), (24, 8, .5), (36, 10, 1.1)]))
        s.el('m', s.cr([(x+a, 304+b) for a, b in title]))
    print_at(150); print_at(340)
    s.g('p3'); print_at(530); s.end()
    s.text(340, 370, 'same song', 32)
    s.g('sp')
    s.el('w', s.circ((530, 46), 20, 15, open=False, w=.3))
    N = [(521, 60), (539, 60), (539, 92), (521, 92)]
    s.el('b', s.fillpoly(N)); s.el('k', s.poly(N, 1.5, .2))
    Bk = [(482, 92), (578, 92), (578, 124), (482, 124)]
    s.el('b', s.fillpoly(Bk)); s.el('k', s.poly(Bk, 3, .3))
    s.el('af', s.fillpoly(s.pts([(490, 124), (570, 124), (570, 134), (490, 134)], .3)))
    s.end()
    def sp(t):
        if t < 2.0: return tr()
        if t < 2.5: return tr(0, 128*ei((t-2.0)/.5))
        if t < 2.7: q = math.sin(math.pi*(t-2.5)/.2); return tr(0, 128, 0, 1+.04*q, 1-.08*q)
        if t < 3.5: return tr(0, 128*(1-eo((t-2.7)/.8)))
        return tr()
    s.bake('sp', sp, '50% 100%')
    s.bake('p3', lambda t: f"opacity:{int(t < 1.3 or t >= 2.6)}")
    s.save()

def forks():
    s = Sketch('harmonic-mandala-4', 'hm4', 'A ring answers 528 hertz and stays quiet at 600',
      'Two tuning forks stand on small blocks, both humming. Beside the left one, labelled 528 hz, a ring has swelled into a coloured wave. Beside the right one, labelled 600 hz, the same kind of ring stays thin and grey.', 8, seed=57)
    for side, fx in enumerate((150, 470)):
        Bs = [(fx-44, 300), (fx+44, 300), (fx+44, 328), (fx-44, 328)]
        s.el('b', s.fillpoly(Bs)); s.el('k', s.poly(Bs, 3, .3))
        s.el('dk', s.line((fx, 300), (fx, 256), 0, .1))
        s.el('k', s.curve([(fx-14, 104), (fx-14, 170), (fx-14, 236), (fx-8, 251), (fx, 256), (fx+8, 251), (fx+14, 236), (fx+14, 170), (fx+14, 104)], .3))
        for v in range(3):
            s.g(f'h{side}v{v}', '' if v == 0 else 'opacity="0"')
            d = ''
            for sg in (-1, 1):
                for k in range(3):
                    x = fx+sg*(26+9*k)+s.j(1.2); r = 16-2*k+s.j(1.5)
                    d += s.curve([(x-sg*2, 116+k*4+s.j(1)), (x+sg*3, 134+s.j(1)), (x-sg*2, 152-k*4+s.j(1))], .2)
            s.el('t', d)
            s.end()
        c = (fx+112, 186)
        if side == 0:
            for k in range(5):
                a = lerp(1.4, 9, k/4)
                s.el('a' if k >= 2 else 'm', wave_ring(s, c, 44, 9, a, .4), f'l{k}', '' if k == 4 else 'opacity="0"')
        else:
            s.el('m', wave_ring(s, c, 44, 9, 1.4, .4))
        s.text(fx+50, 364, ['528 hz', '600 hz'][side], 32)
    def on(side, t): return t < 1.5 or t >= (2.2 if side == 0 else 4.4)
    for side in range(2):
        for v in range(3):
            s.bake(f'h{side}v{v}', lambda t, side=side, v=v: f"opacity:{int(on(side, t) and int(t*10) % 3 == v)}")
    def lv(t):
        if t < 1.5: return 4
        if t < 2.5: return 0
        if t < 3.3: return round(4*eio((t-2.5)/.8))
        return 4
    for k in range(5): s.bake(f'l{k}', lambda t, k=k: f"opacity:{int(lv(t) == k)}")
    s.save()

def where():
    s = Sketch('harmonic-mandala-5', 'hm5', 'Nobody says where the preview comes from, so the rings keep to the tempo',
      'A long strip of tape stands for the whole song, with three dotted outlines on it where a short clip might belong. Above it hovers the short coloured clip, the thirty-second preview, with the words where and a question mark. Under the tape, evenly spaced ticks mark the tempo.', 7.5, seed=59)
    T0, T1 = 236, 280
    s.el('b', s.fillpoly([(30, T0), (650, T0), (656, T1), (24, T1)]))
    s.el('k', s.line((30, T0), (650, T0+1), 3, .4)+s.line((24, T1), (656, T1+1), 3, .4))
    s.el('k', s.line((30, T0), (24, T1), 0, 0)+s.line((650, T0), (656, T1), 0, 0))
    s.el('m', s.curve([(x, (T0+T1)/2+(3+6*abs(math.sin(x/70)))*math.sin(x*.32)) for x in range(44, 640, 8)], .3))
    for cx in (150, 340, 520):
        s.el('md', s.fillpoly([(cx-45, T0-10), (cx+45, T0-10), (cx+45, T1+10), (cx-45, T1+10)]))
    s.el('t', ''.join(s.line((x, 298), (x, 310), 0, 0) for x in range(46, 646, 31)))
    s.text(612, 340, 'tempo', 32)
    s.g('cl')
    C = [(297, 110), (387, 110), (383, 150), (293, 150)]
    s.el('b', s.fillpoly(C)); s.el('a', s.poly(C, 2, .3))
    s.el('at', s.curve([(x, 130+(4+8*abs(math.sin(x/23)))*math.sin(x*.5)) for x in range(302, 380, 5)], .3))
    s.text(340, 88, 'where?', 34)
    s.end()
    def X(t):
        if t < 1.3: return 340, 0
        if t < 2.3: u = (t-1.3)/1.0; return lerp(340, 150, eio(u)), -1
        if t < 3.0: return 150, 0
        if t < 4.3: u = (t-3.0)/1.3; return lerp(150, 520, eio(u)), 1
        if t < 5.0: return 520, 0
        if t < 6.1: u = (t-5.0)/1.1; return lerp(520, 340, eio(u)), -1
        return 340, 0
    def cl(t):
        x, d = X(t); dy = 0; r = 0
        for a in (2.35, 4.35):
            if a <= t < a+.6: dy = 44*math.sin(math.pi*(t-a)/.6)
        if d:
            for a, b in ((1.3, 2.3), (3.0, 4.3), (5.0, 6.1)):
                if a <= t < b: r = 4*d*math.sin(math.pi*(t-a)/(b-a))
        return tr(x-340, dy, r)
    s.bake('cl', cl, '50% 100%')
    s.save()

if __name__ == '__main__':
    unroll(); stamp(); forks(); where()
