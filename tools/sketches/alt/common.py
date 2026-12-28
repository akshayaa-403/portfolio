import sys, os, math
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import pen
from pen import *
pen.OUT = HERE

def rawp(s, style, d, cls='', attr=''):
    s.used.add(style); s.last = None
    c = f"{s.pre}-{style}" + (f" {s.pre}-{cls}" if cls else '')
    s.body.append(f'<path class="{c}"{" " + attr if attr else ""} d="{d}"/>')

def onoff(s, cls, fn):
    s.bake(cls, lambda t: f"opacity:{int(bool(fn(t)))}")

def house(s, x, y, w=11, h=10):
    s.el('b', s.circ((x, y), w + 9, h + 7, open=False))
    s.el('w', s.fillpoly([(x - w, y + h), (x - w, y - h * .2), (x + w, y - h * .2), (x + w, y + h)]))
    s.el('s', s.fillpoly([(x - w - 4, y - h * .15), (x + s.j(.8), y - h - 9), (x + w + 4, y - h * .15)]))

def plen(P):
    return sum(math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) for i in range(len(P) - 1))

def arc(t, a, b, e=eio):
    return seg(t, a, b, e)
