import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import pen
from pen import *
pen.OUT = os.path.dirname(os.path.abspath(__file__))

def lin(x): return x

def drawon(s, cls, d, style, t0, t1, w0, w1, extra=''):
    s.used.add(style); s.last = None
    s.body.append(f'<path class="{s.pre}-{style} {s.pre}-{cls}" pathLength="1"{extra} d="{d}"/>')
    def f(t):
        if t < w0: o, op = 0, 1
        elif t < w1: o, op = 0, round(1 - seg(t, w0, w1, lin), 2)
        elif t < t0: o, op = 1, 1
        else: o, op = 1 - seg(t, t0, t1, lin), 1
        return f"stroke-dasharray:1;stroke-dashoffset:{o:.3f};opacity:{op:g}"
    s.bake(cls, f)

def damp(tau, amp, period, k):
    return amp * math.exp(-k * tau) * math.cos(2 * math.pi * tau / period)

def qmark(s, c, sc, style='k', dot='s'):
    x, y = c
    P = [(x - 12*sc, y - 38*sc), (x - 9*sc, y - 50*sc), (x + 2*sc, y - 54*sc), (x + 12*sc, y - 48*sc), (x + 12*sc, y - 37*sc), (x + 3*sc, y - 28*sc), (x, y - 22*sc), (x, y - 14*sc)]
    return s.cr(P), s.circ((x, y - 4*sc), 3.5*sc, open=False, w=.1)

def handset_pts(c, sc=1, a=0):
    L=[(-64,-2),(-40,-11),(0,-13),(40,-11),(64,-2),(68,11),(58,18),(36,15),(32,4),(0,0),(-32,4),(-36,15),(-58,18),(-68,11)]
    return [rot((c[0]+x*sc,c[1]+y*sc),a,c) for x,y in L]

def pose(cF, aF, c, a, extra=''):
    return tr(c[0]-cF[0], c[1]-cF[1], a-aF) + extra

def place(P, c, a):
    return [rot((c[0]+x, c[1]+y), a, c) for x, y in P]
