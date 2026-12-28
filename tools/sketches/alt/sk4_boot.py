import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import pen
from pen import *
pen.OUT = os.path.dirname(os.path.abspath(__file__))

def drawon(s, cls, style, d, off=0):
    s.used.add(style); s.last = None
    s.body.append(f'<path class="{s.pre}-{style} {s.pre}-{cls}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="{off:g}" d="{d}"/>')

def frame(s, x0, y0, x1, y1, ink='k', inset=9, fill='b'):
    P = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    s.el(fill, s.fillpoly(P)); s.el(ink, s.poly(P, 3, .4))
    if inset: s.el('t' if ink == 'k' else 'at', s.poly([(x0+inset, y0+inset), (x1-inset, y0+inset), (x1-inset, y1-inset), (x0+inset, y1-inset)], 1.5, .3))

def wave_ring(s, c, R, nl, a, ph=0, step=7.5):
    k = max(40, int(2*math.pi*R/step)); P = []
    for i in range(k):
        q = 2*math.pi*i/k; r = R + a*math.sin(nl*q + ph)
        P.append((c[0] + r*math.cos(q), c[1] + r*math.sin(q)))
    return s.cr(P, True)
