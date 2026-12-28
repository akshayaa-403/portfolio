import sys
sys.dont_write_bytecode = True
from sk4_boot import *

def still():
    s = Sketch('arteza-2', 'az2', 'Grow the wall about the right point and the card lands in the middle',
      'A wall of gilt frames has grown so large that only parts of them fit the picture, and a polaroid holding a painting now sits in the middle. A coloured pin to its right marks the one point on the wall that never moved. A dotted line runs from the pin, through a small dotted outline where the polaroid began, to where it ended up.', 7.5, seed=12)
    O = (560, 215); k = 2.2; T = (340, 195)
    F = lambda p: (O[0]+(p[0]-O[0])*k, O[1]+(p[1]-O[1])*k)
    C = (O[0]+(T[0]-O[0])/k, O[1]+(T[1]-O[1])/k)
    s.el('md', s.line(O, (397, T[1]+2.6), 0, .3))
    gw, gh = 110/k, 135/k
    s.el('md', s.poly([(C[0]-gw/2, C[1]-gh/2), (C[0]+gw/2, C[1]-gh/2), (C[0]+gw/2, C[1]+gh/2), (C[0]-gw/2, C[1]+gh/2)], 0, .2))
    s.g('wl')
    for (a, b), cont in [(((360, 150), (420, 230)), 'h'), (((440, 110), (500, 160)), 'c'), (((500, 240), (550, 290)), 'c'), (((410, 250), (470, 290)), 'h')]:
        A, B = F(a), F(b)
        frame(s, A[0], A[1], B[0], B[1], inset=13)
        if cont == 'h': s.el('m', s.hatch([(A[0]+22, A[1]+22), (B[0]-22, A[1]+22), (B[0]-22, B[1]-22), (A[0]+22, B[1]-22)], -40, 9))
        else: s.el('m', s.curve([(A[0]+28, B[1]-36), (A[0]+(B[0]-A[0])*.4, B[1]-60), (A[0]+(B[0]-A[0])*.6, B[1]-44), (B[0]-28, B[1]-70)], .5))
    x0, y0, x1, y1 = T[0]-55, T[1]-67.5, T[0]+55, T[1]+67.5
    s.el('b', s.fillpoly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
    s.el('k', s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 3, .4))
    W = [(x0+10, y0+10), (x1-10, y0+10), (x1-10, y1-34), (x0+10, y1-34)]
    s.el('t', s.poly(W, 1.5, .3))
    s.g('pt')
    s.el('t', s.hatch(W, -40, 7))
    hill = [(x0+10, y1-60), (T[0]-20, y1-82), (T[0]+12, y1-66), (x1-10, y1-88), (x1-10, y1-34), (x0+10, y1-34)]
    s.el('b', s.fillpoly(hill)); s.el('k', s.curve(hill[:4], .4))
    s.el('w', s.circ((T[0]+20, y0+38), 13, open=False, w=.3))
    s.end()
    s.end()
    s.el('af', s.circ(O, 6.5, open=False, w=.2))
    s.el('t', s.curve([(O[0]+3, O[1]+5), (O[0]+8, O[1]+22)], .2))
    s.text(612, 262, 'still point', 30, rot=-4)
    s.xcss = ['.az2-wl *{vector-effect:non-scaling-stroke}']
    s0 = 1/k
    def sc(t):
        if t < 1.5: return 1, 1
        if t < 1.8: return 1, round(1-seg(t, 1.5, 1.75, lambda x: x), 2)
        if t < 2.6: return s0, 1
        if t < 5.2: return lerp(s0, 1, eio((t-2.6)/2.6)), 1
        return 1, 1
    s.bake('wl', lambda t: (lambda v, o: tr(0, 0, 0, v, v)+f';opacity:{o:g}')(*sc(t)), '560px 215px')
    s.bake('pt', lambda t: f"opacity:{int(sc(t)[0] > .72)}")
    s.save()

def slider():
    s = Sketch('arteza-3', 'az3', 'One painting stretches the price slider for all the rest',
      'A slider track runs across the picture. At its left end a crowd of paintings leans in a tight stack, and a few more stand close by. Then the track is empty almost all the way to its far end, where one coloured gilt landscape stands alone beside the slider’s right handle.', 7.5, seed=7)
    Y = 268; X0, X1 = 52, 632
    s.el('k', s.line((X0, Y), (X1, Y+1), 0, .4))
    s.el('t', s.line((X0, Y+7), (X1, Y+8), 0, .3))
    items = []
    s.g('st')
    for i in range(9):
        x = 54+i*1.4; h = 62+s.r.uniform(-6, 10); a = -14+i*2
        P = s.rect(x, Y-2-h, 34, h, a, (x, Y-2))
        s.el('b', s.fillpoly(P)); s.el('t', s.poly(P, 2, .25))
    P = s.rect(64, Y-70, 44, 66, 9, (64, Y-4))
    s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2, .3))
    s.el('m', s.hatch(s.rect(71, Y-62, 30, 50, 9, (64, Y-4)), -45, 6))
    s.end()
    items.append(('st', 66))
    for j, (x, w, h) in enumerate([(128, 20, 30), (150, 16, 24), (172, 22, 34), (196, 16, 22), (214, 20, 28)]):
        s.g(f'i{j}')
        P = [(x-w/2, Y-3-h), (x+w/2, Y-3-h), (x+w/2, Y-3), (x-w/2, Y-3)]
        s.el('b', s.fillpoly(P)); s.el('t', s.poly(P, 1.5, .2))
        s.end(); items.append((f'i{j}', x))
    s.g('lone')
    lx0, lx1, ly0, ly1 = 560, 618, 166, 262
    s.el('b', s.fillpoly([(lx0, ly0), (lx1, ly0), (lx1, ly1), (lx0, ly1)]))
    s.el('a', s.poly([(lx0, ly0), (lx1, ly0), (lx1, ly1), (lx0, ly1)], 3, .4))
    s.el('at', s.poly([(lx0+8, ly0+8), (lx1-8, ly0+8), (lx1-8, ly1-8), (lx0+8, ly1-8)], 1.5, .3))
    s.el('af', s.circ((lx0+38, ly0+30), 9, open=False, w=.3))
    s.el('at', s.curve([(lx0+12, ly1-30), (lx0+26, ly1-44), (lx0+38, ly1-36), (lx1-12, ly1-52)], .3)+s.curve([(lx0+12, ly1-16), (lx0+30, ly1-24), (lx1-12, ly1-20)], .3))
    s.end(); items.append(('lone', 589))
    s.el('w', s.circ((X0, Y+3), 9, open=False, w=.2))
    s.g('th'); s.el('w', s.circ((X1, Y+3), 9, open=False, w=.2)); s.end()
    s.text(92, 156, '62 of 106', 30)
    s.text(589, 136, 'the dearest', 30)
    def tx(t):
        if t < 1.2: return X1
        if t < 4.6: return lerp(X1, 80, eio((t-1.2)/3.4))
        if t < 6.4: return 80
        if t < 7.0: return lerp(80, X1, eio((t-6.4)/.6))
        return X1
    s.bake('th', lambda t: tr(tx(t)-X1, 0))
    for cls, x in items:
        s.bake(cls, lambda t, x=x: f"opacity:{1 if tx(t) > x else .22:g}")
    s.save()

def turned():
    s = Sketch('arteza-4', 'az4', 'The photograph decides which way the frame stands',
      'A tall frame holds a tall painting of a vase of flowers, filling it edge to edge. Behind it, a dotted wide frame shows how the listing first drew it, on its side. Beside it the listed size, 36 by 24, is struck through in colour and corrected to 24 by 36.', 7, seed=9)
    C = (262, 192)
    s.el('md', s.poly([(C[0]-104, C[1]-74), (C[0]+104, C[1]-74), (C[0]+104, C[1]+74), (C[0]-104, C[1]+74)], 0, .3))
    s.g('bd', 'opacity="0"')
    for xa, xb in [(C[0]-90, C[0]-40), (C[0]+40, C[0]+90)]:
        s.el('m', s.hatch([(xa, C[1]-60), (xb, C[1]-60), (xb, C[1]+60), (xa, C[1]+60)], 50, 9))
    s.end()
    s.g('fr')
    x0, x1, y0, y1 = C[0]-74, C[0]+74, C[1]-104, C[1]+104
    s.el('b', s.fillpoly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
    s.el('k', s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 3, .4))
    s.el('t', s.poly([(x0+14, y0+14), (x1-14, y0+14), (x1-14, y1-14), (x0+14, y1-14)], 1.5, .3))
    s.end()
    s.g('ph')
    px0, px1, py0, py1 = C[0]-58, C[0]+58, C[1]-88, C[1]+88
    s.el('t', s.hatch([(px0, py0), (px1, py0), (px1, py1), (px0, py1)], -35, 8, 3))
    V = [(C[0]-22, py1-8), (C[0]-30, py1-50), (C[0]-14, py1-78), (C[0]-10, py1-96), (C[0]+10, py1-96), (C[0]+14, py1-78), (C[0]+30, py1-50), (C[0]+22, py1-8)]
    s.el('b', s.fillpoly(V)); s.el('k', s.cr(s.pts(V, .5), True))
    for (ex, ey) in [(C[0]-30, py0+30), (C[0]+4, py0+14), (C[0]+34, py0+38)]:
        s.el('t', s.curve([(C[0]+(ex-C[0])*.2, py1-96), ((C[0]+ex)/2, (py1-96+ey)/2+6), (ex, ey+10)], .4))
        s.el('w', s.circ((ex, ey), 11, open=False, w=.3))
    s.end()
    s.text(505, 168, '36 × 24', 34, cls='o')
    s.g('sk'); s.el('a', s.line((452, 158), (560, 150), 0, .3)); s.end()
    s.g('nw'); s.text(510, 232, '24 × 36', 34, fill='xa', rot=-3); s.end()
    def st(t):
        if t < 1.3: return 0
        if t < 3.0: return 1
        if t < 4.0: return 2
        return 3
    def fr(t):
        if t < 1.3 or t >= 4.0: return tr()
        if t < 3.0: return tr(0, 0, 90)
        u = (t-3.0)/1.0; return tr(0, 0, 90*(1-back(u)))
    def ph(t):
        if t < 1.3 or t >= 4.0: return tr()
        if t < 3.0: return tr(0, 0, 0, 2/3, 2/3)
        v = lerp(2/3, 1, eio((t-3.0)/1.0)); return tr(0, 0, 0, v, v)
    s.bake('fr', fr, '50% 50%')
    s.bake('ph', ph, '262px 192px')
    s.bake('bd', lambda t: f"opacity:{int(1.3 <= t < 3.0)}")
    s.bake('sk', lambda t: f"opacity:{int(t < 1.3 or t >= 4.3)}")
    s.bake('nw', lambda t: f"opacity:{int(t < 1.3 or t >= 4.6)}")
    s.xcss = ['.az4-fr *,.az4-ph *{vector-effect:non-scaling-stroke}']
    s.save()

def bend():
    s = Sketch('arteza-5', 'az5', 'One number bends the row of paintings into a drum or a bowl',
      'Seven small framed paintings stand on a coloured curve that dips in the middle, so the row has become a bowl: the end paintings are near and large, the middle one is far and small. A word beneath names the shape, bowl.', 8, seed=4)
    H, Fc, sp, cw, ch, base = 330, 420, 80, 50, 64, 214
    def geo(b, i):
        st = math.radians(20*b); th = i*st
        if abs(st) < 1e-4: x, z = sp*i, 0
        else: r = sp/st; x, z = r*math.sin(th), r*(1-math.cos(th))
        p = Fc/(Fc+z); return 340+x*p, H+(base-H)*p, p, math.cos(th)
    NL = 15; levels = [-1+2*j/(NL-1) for j in range(NL)]
    q = lambda b: min(range(NL), key=lambda j: abs(levels[j]-b))
    for j, b in enumerate(levels):
        P = [geo(b, i)[:2] for i in [x/2 for x in range(-7, 8)]]
        s.el('a', s.cr(P), f'v{j}', '' if j == 0 else 'opacity="0"')
    order = [3, -3, 2, -2, 1, -1, 0]
    for i in order:
        rx = 340+sp*i
        s.g(f'c{i+3}')
        P = [(rx-cw/2, base-ch), (rx+cw/2, base-ch), (rx+cw/2, base), (rx-cw/2, base)]
        s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2.5, .3))
        s.el('t', s.hatch([(rx-cw/2+8, base-ch+8), (rx+cw/2-8, base-ch+8), (rx+cw/2-8, base-8), (rx-cw/2+8, base-8)], -40 if i % 2 else 40, 7))
        s.end()
    for k, w in enumerate(['bowl', 'row', 'drum']):
        s.g(f'w{k}', '' if k == 0 else 'opacity="0"'); s.text(340, 262, w, 34); s.end()
    def bv(t):
        if t < 1.5: return -1
        if t < 2.7: return lerp(-1, 0, eio((t-1.5)/1.2))
        if t < 3.5: return 0
        if t < 4.7: return lerp(0, 1, eio((t-3.5)/1.2))
        if t < 5.9: return 1
        if t < 6.8: return lerp(1, -1, eio((t-5.9)/.9))
        return -1
    for i in range(-3, 4):
        rx = 340+sp*i
        def f(t, i=i, rx=rx):
            x, y, p, c = geo(levels[q(bv(t))], i)
            return tr(x-rx, y-base, 0, c*p, p)
        x, y, p, c = geo(-1, i)
        s.body = [ln.replace(f'class="az5-c{i+3}"', f'class="az5-c{i+3}" transform="translate({n(x)} {n(y)}) scale({c*p:.3f} {p:.3f}) translate({n(-rx)} {-base})"') for ln in s.body]
        s.bake(f'c{i+3}', f, '50% 100%')
    for j in range(NL): s.bake(f'v{j}', lambda t, j=j: f"opacity:{int(q(bv(t)) == j)}")
    def wd(t):
        b = bv(t); return 0 if b < -.5 else (1 if b < .5 else 2)
    for k in range(3): s.bake(f'w{k}', lambda t, k=k: f"opacity:{int(wd(t) == k)}")
    s.xcss = ['.az5-c0 *,.az5-c1 *,.az5-c2 *,.az5-c3 *,.az5-c4 *,.az5-c5 *,.az5-c6 *{vector-effect:non-scaling-stroke}']
    s.save()

if __name__ == '__main__':
    still(); slider(); turned(); bend()
