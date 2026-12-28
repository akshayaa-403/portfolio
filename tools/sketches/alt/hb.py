import sys
sys.dont_write_bytecode = True
from sk4_boot import *

def rounded():
    s = Sketch('habita-2', 'hb2', 'Rounded to the nearest quarter, the task starts inside the meeting',
      'A strip of morning hours with quarter-hour ticks. Two hatched meetings from the phone’s calendar sit on it, the second ending at 10:50, and a solid block of our own sits at noon. A coloured half-hour block has landed at 10:45, so its first five minutes overlap the end of the meeting.', 7.5, seed=14)
    X = lambda h: 50+(h-9)*180
    L0, L1 = 186, 248
    s.el('k', s.line((X(9)-14, L1), (X(12.35), L1+1), 0, .4))
    for q in range(14):
        h = 9+q/4; s.el('t', s.line((X(h), L1), (X(h), L1+(13 if q % 4 == 0 else 6)), 0, .1))
    for a, b in [(9, 9.5), (9.75, 10+50/60)]:
        P = [(X(a)+1, L0), (X(b)-1, L0), (X(b)-1, L1-2), (X(a)+1, L1-2)]
        s.el('b', s.fillpoly(P)); s.el('m', s.hatch(P, -45, 8)); s.el('t', s.poly(P, 1.5, .3))
    s.el('s', s.fillpoly(s.pts([(X(12)+1, L0), (X(12.35), L0), (X(12.35), L1-2), (X(12)+1, L1-2)], .4)))
    s.g('nb')
    P = [(X(10.75)+1, L0+4), (X(11.25)-1, L0+4), (X(11.25)-1, L1-2), (X(10.75)+1, L1-2)]
    s.el('af', s.fillpoly(s.pts(P, .4)))
    s.end()
    xe = X(10+50/60)
    s.el('t', s.line((xe-1, L0-8), (xe-1, L1-2), 0, .2))
    s.text(xe+4, L0-20, '10:50', 30)
    s.g('lb'); s.text(X(10.75)-6, L1+46, '10:45', 30, fill='xa'); s.end()
    tries = [X(9)-X(10.75), X(9.5)-X(10.75), 0]; up = -128
    def nb(t):
        if t < 1.4: return tr()+';opacity:1'
        if t < 1.7: return tr()+f';opacity:{round(1-seg(t, 1.4, 1.65, lambda x: x), 2):g}'
        if t < 2.2: return tr(tries[0], up)+';opacity:1'
        if t < 2.7:
            u = eio((t-2.2)/.5); return tr(lerp(tries[0], tries[1], u), up-30*math.sin(math.pi*u))+';opacity:1'
        if t < 2.95: return tr(tries[1], up)+';opacity:1'
        if t < 3.85:
            u = eio((t-2.95)/.9); return tr(lerp(tries[1], 0, u), up-46*math.sin(math.pi*u))+';opacity:1'
        if t < 4.0: return tr(0, up)+';opacity:1'
        if t < 4.32: return tr(0, up*(1-ei((t-4.0)/.32)))+';opacity:1'
        if t < 4.52:
            q = 1-(t-4.32)/.2; return tr(0, 0, 0, 1+.1*q, 1-.16*q)+';opacity:1'
        return tr()+';opacity:1'
    s.bake('nb', nb, '50% 100%')
    s.bake('lb', lambda t: f"opacity:{int(t < 1.4 or t >= 4.65)}")
    s.save()

def mailbox():
    s = Sketch('habita-3', 'hb3', 'The event is in the box, but nobody has seen the flag go up',
      'A mailbox on a post with calendar written on its side. A card with an hour block marked on it sticks halfway out of the slot. The mailbox’s flag is down. A dotted coloured arc and a dotted flag show where it would stand if the card were marked to be collected, with the words flag up and a question mark.', 7, seed=19)
    G = 334
    s.el('k', s.line((60, G), (620, G+1), 0, .5))
    s.el('k', s.line((326, 210), (326, G), 0, .3)+s.line((344, 210), (344, G), 0, .3))
    s.g('cd')
    cx0, cx1, cy0, cy1 = 96, 236, 128, 196
    s.el('b', s.fillpoly([(cx0, cy0), (cx1, cy0), (cx1, cy1), (cx0, cy1)]))
    s.el('k', s.poly([(cx0, cy0), (cx1, cy0), (cx1, cy1), (cx0, cy1)], 2, .3))
    s.el('t', ''.join(s.line((cx0+12+20*i, cy0+10), (cx0+12+20*i, cy1-10), 0, .1) for i in range(6)))
    s.el('s', s.fillpoly([(cx0+32, cy0+18), (cx0+52, cy0+18), (cx0+52, cy0+40), (cx0+32, cy0+40)]))
    s.end()
    bx0, bx1, by0, by1 = 204, 470, 112, 210
    top = [(bx0, by1-2)]+[(bx0+34-34*math.cos(math.radians(a)), by0+34-34*math.sin(math.radians(a))) for a in range(0, 91, 15)]+[(bx1-34+34*math.cos(math.radians(a)), by0+34-34*math.sin(math.radians(a))) for a in range(90, -1, -15)]+[(bx1, by1-2)]
    B = top+[(bx1, by1), (bx0, by1)]
    s.el('b', s.fillpoly(B)); s.el('k', s.cr(s.pts(top, .4))+s.line((bx0-3, by1), (bx1+3, by1+1), 0, .3))
    s.el('t', s.line((bx0+16, by0+24), (bx0+16, by1-6), 0, .2))
    s.text(268, 182, 'calendar', 32)
    pv = (436, 172)
    s.el('w', s.fillpoly([(pv[0], pv[1]-3.5), (378, pv[1]-3.5), (378, pv[1]+3.5), (pv[0], pv[1]+3.5)]))
    s.el('w', s.fillpoly(s.pts([(350, pv[1]-14), (382, pv[1]-14), (382, pv[1]+12), (350, pv[1]+12)], .3)))
    s.el('s', s.circ(pv, 4.5, open=False, w=.1))
    arc = [(pv[0]+72*math.cos(math.radians(a)), pv[1]+72*math.sin(math.radians(a))) for a in range(196, 271, 6)]
    for k in range(4):
        s.g(f'a{k}'); s.el('da', s.cr(arc[k*3:k*3+4])); s.end()
    s.g('fl')
    s.el('da', s.line(pv, (pv[0], pv[1]-100), 0, .1))
    s.el('da', s.poly([(pv[0], pv[1]-104), (pv[0]+34, pv[1]-104), (pv[0]+34, pv[1]-76), (pv[0], pv[1]-76)], 0, .2))
    s.text(pv[0]+112, pv[1]-104, 'flag up?', 34)
    s.end()
    def cd(t):
        if t < 1.2: return tr()+';opacity:1'
        if t < 1.5: return tr()+f';opacity:{round(1-seg(t, 1.2, 1.45, lambda x: x), 2):g}'
        if t < 1.7: return tr(-130, 0)+';opacity:0'
        if t < 2.6: return tr(-130*(1-eo((t-1.7)/.9)), 0)+';opacity:1'
        if t < 2.8: return tr(3*math.sin(math.pi*(t-2.6)/.2), 0)+';opacity:1'
        return tr()+';opacity:1'
    s.bake('cd', cd)
    for k in range(4): s.bake(f'a{k}', lambda t, k=k: f"opacity:{int(t < 1.2 or t >= 3.4+.25*k)}")
    s.bake('fl', lambda t: f"opacity:{int(t < 1.2 or t >= 4.5)}")
    s.save()

def beside():
    s = Sketch('habita-4', 'hb4', 'Two blocks on one hour sit side by side, so the clash stays in sight',
      'A day column marked in hours. At ten, two blocks share the hour, each half as wide as the column: an ink one on the left and a coloured one on the right. Lower down, a single block at noon has the column to itself.', 7.5, seed=23)
    Y = lambda h: 40+(h-9)*72
    xl, xr = 250, 446
    s.el('k', s.line((xl-12, Y(8.6)), (xl-11, Y(13.4)), 0, .3))
    for q in range(17): h = 9+q/4; s.el('t', s.line((xl-12, Y(h)), (xl-12-(12 if q % 4 == 0 else 6), Y(h)), 0, .1))
    s.el('m', ''.join(s.line((xl, Y(h)), (xr, Y(h)+1), 0, .3) for h in (9, 10, 11, 12, 13)))
    mid = (xl+xr)/2
    s.g('ga')
    P = [(xl+4, Y(10)+3), (mid-3, Y(10)+3), (mid-3, Y(11)-3), (xl+4, Y(11)-3)]
    s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2, .3))
    s.el('t', s.line((xl+16, Y(10)+20), (mid-24, Y(10)+20), 0, .3))
    s.end()
    s.g('gb')
    s.el('af', s.fillpoly(s.pts([(mid+3, Y(10)+3), (xr-4, Y(10)+3), (xr-4, Y(11)-3), (mid+3, Y(11)-3)], .4)))
    s.end()
    P = [(xl+4, Y(12)+3), (xr-4, Y(12)+3), (xr-4, Y(12.75)-3), (xl+4, Y(12.75)-3)]
    s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2, .3))
    s.el('t', s.line((xl+16, Y(12)+20), (xl+110, Y(12)+20), 0, .3))
    s.text(560, Y(10.5)+8, 'same hour', 32, rot=-4)
    def A(t):
        if 1.4 <= t < 3.0: return tr(0, 0, 0, 2.03, 1)
        if 3.0 <= t < 3.4: v = lerp(2.03, 1, eo((t-3.0)/.4)); return tr(0, 0, 0, v, 1)
        return tr()
    def B(t):
        if t < 1.4: return tr()+';opacity:1'
        if t < 2.0: return tr(0, -100, 0, 2.03, 1)+';opacity:0'
        if t < 2.4: return tr(0, -100, 0, 2.03, 1)+';opacity:1'
        if t < 3.0: return tr(0, -100*(1-ei((t-2.4)/.6)), 0, 2.03, 1)+';opacity:1'
        if t < 3.4:
            u = eo((t-3.0)/.4); q = 1-u
            return tr(0, 0, 0, lerp(2.03, 1, u), 1-.12*math.sin(math.pi*u))+';opacity:1'
        return tr()+';opacity:1'
    s.bake('ga', A, '0% 50%')
    s.bake('gb', B, '100% 100%')
    s.xcss = ['.hb4-ga *,.hb4-gb *{vector-effect:non-scaling-stroke}']
    s.save()

def renamed():
    s = Sketch('habita-5', 'hb5', 'A name changed in the calendar is lost the next time the block moves',
      'Two day columns side by side, the app on the left and the phone’s calendar on the right. The block and its calendar event have both moved down to eleven, and the event shows its old name. At ten, a dotted outline is left behind, holding a new name in coloured handwriting that did not come along.', 7.5, seed=29)
    Y = lambda h: 76+(h-9)*72
    cols = [(110, 250), (380, 560)]
    s.el('k', s.poly([(380, 70), (560, 70), (560, 340), (380, 340)], 3, .4))
    s.el('w', s.circ((430, 70), 7, open=False, w=.2)+s.circ((510, 70), 7, open=False, w=.2))
    s.el('k', s.line((110, 70), (110, 340), 0, .3)+s.line((250, 70), (250, 340), 0, .3))
    for a, b in cols:
        s.el('m', ''.join(s.line((a+2, Y(h)), (b-2, Y(h)+1), 0, .3) for h in (10, 11, 12, 13)))
    s.text(180, 50, 'habita', 32)
    s.text(470, 40, 'calendar', 32)
    s.g('gh', '')
    s.el('md', s.poly([(394, Y(10)+4), (546, Y(10)+4), (546, Y(11)-4), (394, Y(11)-4)], 0, .2))
    s.el('da', s.curve([(404, Y(10)+44), (420, Y(10)+32), (436, Y(10)+48), (454, Y(10)+31), (472, Y(10)+47), (490, Y(10)+32), (510, Y(10)+44), (528, Y(10)+34)], .5))
    s.end()
    s.g('hb')
    s.el('s', s.fillpoly(s.pts([(122, Y(11)+4), (238, Y(11)+4), (238, Y(12)-4), (122, Y(12)-4)], .4)))
    s.end()
    s.g('ev')
    P = [(394, Y(11)+4), (546, Y(11)+4), (546, Y(12)-4), (394, Y(12)-4)]
    s.el('b', s.fillpoly(P)); s.el('k', s.poly(P, 2, .3))
    s.el('k', s.curve([(406, Y(11)+22), (420, Y(11)+16), (436, Y(11)+24), (452, Y(11)+17), (470, Y(11)+23), (490, Y(11)+18)], .4))
    s.g('nw', 'opacity="0"')
    s.el('a', s.line((400, Y(11)+21), (498, Y(11)+19), 0, .3))
    drawon(s, 'nwl', 'a', s.curve([(404, Y(11)+46), (416, Y(11)+38), (428, Y(11)+48), (442, Y(11)+37), (456, Y(11)+47), (470, Y(11)+38), (486, Y(11)+46)], .5))
    s.end()
    s.end()
    def hb(t):
        if t < 1.3 or t >= 5.0: return tr()
        if t < 4.2: return tr(0, -72)
        return tr(0, -72*(1-eio((t-4.2)/.8)))
    def ev(t):
        if t < 1.3 or t >= 5.15: return tr()
        if t < 4.35: return tr(0, -72)
        return tr(0, -72*(1-eio((t-4.35)/.8)))
    s.bake('hb', hb); s.bake('ev', ev)
    s.bake('gh', lambda t: f"opacity:{int(t < 1.3 or t >= 4.4)}")
    s.bake('nw', lambda t: f"opacity:{int(1.9 <= t < 4.35)}")
    s.bake('nwl', lambda t: f"stroke-dashoffset:{1-seg(t, 2.2, 3.1, lambda x: x):.2f}")
    s.save()

if __name__ == '__main__':
    rounded(); mailbox(); beside(); renamed()
