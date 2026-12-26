import math, random, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/assets/diagrams/sketches")
FPS = 15
STYLES = {'k','t','m','md','a','at','af','s','w','wt','b','bk','dk','da','b2','a5','x','xa','xb','xm','xn','xnb'}
def n(v):
    s = f"{v:.1f}"; s = s[:-2] if s.endswith('.0') else s
    return '0' if s == '-0' else s
def rot(p, a, c=(0,0)):
    a = math.radians(a); x, y = p[0]-c[0], p[1]-c[1]
    return (c[0]+x*math.cos(a)-y*math.sin(a), c[1]+x*math.sin(a)+y*math.cos(a))
def lerp(a,b,t): return a+(b-a)*t
def mix(p,q,t): return (lerp(p[0],q[0],t), lerp(p[1],q[1],t))
def eo(t): return 1-(1-t)**2.4
def ei(t): return t*t
def eio(t): return (1-math.cos(math.pi*t))/2
def back(t): s=1.5; t-=1; return t*t*((s+1)*t+s)+1
def seg(t, a, b, e=eio): return e(max(0,min(1,(t-a)/(b-a))))

class Sketch:
    def __init__(s, id, pre, title, desc, dur, seed=1):
        s.id,s.pre,s.title,s.desc,s.dur = id,pre,title,desc,dur
        s.r = random.Random(seed); s.body=[]; s.css=[]; s.kf=[]; s.used=set(); s.last=None; s.defs=[]
    def el(s, st, d, cls='', attr=''):
        s.used.add(st)
        c = f"{s.pre}-{st}" + (f" {s.pre}-{cls}" if cls else '')
        key=(c,attr)
        if s.last==key and not cls and not attr and st in('k','t','m'):
            s.body[-1]=s.body[-1][:-3]+d+'"/>'
        else: s.body.append(f'<path class="{c}"{" "+attr if attr else ""} d="{d}"/>')
        s.last=key
    def g(s, cls='', attr=''):
        assert cls not in STYLES, cls
        s.last=None
        s.body.append('<g'+(f' class="{s.pre}-{cls}"' if cls else '')+(' '+attr if attr else '')+'>')
    def end(s): s.last=None; s.body.append('</g>')
    def raw(s,x): s.last=None; s.body.append(x)
    def text(s, x, y, t, size=27, cls='', anchor='middle', fill='x', rot=0):
        s.used.add(fill); s.last=None
        tr=f' transform="rotate({rot} {n(x)} {n(y)})"' if rot else ''
        c=f'{s.pre}-{fill}'+(f' {s.pre}-{cls}' if cls else '')
        s.body.append(f'<text class="{c}" x="{n(x)}" y="{n(y)}" font-size="{size}" text-anchor="{anchor}"{tr}>{t}</text>')
    def j(s,a): return s.r.gauss(0,a)
    def cr(s, pts, closed=False):
        P=[(round(x*10),round(y*10)) for x,y in pts]; m=len(P)
        def f(v): t=f"{v/10:.1f}"; t=t[:-2] if t.endswith('.0') else t; return ('-' if t[0]=='-' and t!='-0' else '')+t.lstrip('-').lstrip('0') if t.lstrip('-').lstrip('0') else '0'
        def J(*v):
            o=''
            for q in v: w=f(q); o+=w if (not o or w[0]=='-') else ' '+w
            return o
        d='M'+J(*P[0])
        if m==2: return d+'l'+J(P[1][0]-P[0][0],P[1][1]-P[0][1])
        for i in range(m if closed else m-1):
            g=lambda k: P[k%m] if closed else P[max(0,min(m-1,k))]
            a,b,c,e=g(i-1),g(i),g(i+1),g(i+2)
            d+='c'+J(round((c[0]-a[0])/6),round((c[1]-a[1])/6),c[0]-b[0]-round((e[0]-b[0])/6),c[1]-b[1]-round((e[1]-b[1])/6),c[0]-b[0],c[1]-b[1])
        return d+('Z' if closed else '')
    def pts(s, pts, w=.7): return [(x+s.j(w),y+s.j(w)) for x,y in pts]
    def curve(s, pts, w=.7, closed=False): return s.cr(s.pts(pts,w),closed)
    def line(s, a, b, over=0, w=.8):
        L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L
        a=(a[0]-ux*over*s.r.uniform(.5,1.3),a[1]-uy*over*s.r.uniform(.5,1.3)); b=(b[0]+ux*over*s.r.uniform(.5,1.3),b[1]+uy*over*s.r.uniform(.5,1.3))
        k=max(1,int(L/70)); P=[a]+[(lerp(a[0],b[0],i/(k+1))+s.j(w)*-uy, lerp(a[1],b[1],i/(k+1))+s.j(w)*ux) for i in range(1,k+1)]+[b]
        return s.cr(P)
    def poly(s, P, over=3, w=.8): return ''.join(s.line(P[i],P[(i+1)%len(P)],over,w) for i in range(len(P)))
    def fillpoly(s, P): return 'M'+'L'.join(f"{n(x)} {n(y)}" for x,y in P)+'Z'
    def rect(s,x,y,w,h,a=0,c=None):
        c=c or (x+w/2,y+h/2); return [rot(p,a,c) for p in((x,y),(x+w,y),(x+w,y+h),(x,y+h))]
    def circ(s, c, rx, ry=None, w=.5, open=True, a0=-70):
        ry=ry or rx; k=max(8,int((rx+ry)/6)); P=[]
        for i in range(k+(2 if open else 0)):
            a=math.radians(a0+360*i/k); f=1+(.05*i/k if open else 0)
            P.append((c[0]+rx*f*math.cos(a)+s.j(w), c[1]+ry*f*math.sin(a)+s.j(w)))
        return s.cr(P, not open)
    def hatch(s, P, ang=-50, gap=6, inset=1.5, w=.5):
        Q=[rot(p,-ang) for p in P]; y=min(q[1] for q in Q)+gap*.6; d=''
        while y<max(q[1] for q in Q):
            xs=[]
            for i in range(len(Q)):
                a,b=Q[i],Q[(i+1)%len(Q)]
                if (a[1]<=y)!=(b[1]<=y): xs.append(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
            xs.sort()
            for i in range(0,len(xs)-1,2):
                a,b=xs[i]+inset+abs(s.j(1.2)),xs[i+1]-inset-abs(s.j(1.2))
                if b-a>3: d+=s.cr([rot((a,y+s.j(w)),ang),rot((b,y+s.j(w)),ang)])
            y+=gap*s.r.uniform(.8,1.2)
        return d
    def dots(s, P, r=1.3):
        return ''.join(f"M{n(x)} {n(y)}h.01" for x,y in P)
    def bake(s, cls, fn, origin=None, step=True, extra='', dur=None):
        assert cls not in STYLES, cls
        D=dur or s.dur; N=round(D*FPS); fr=[]; prev=None
        for i in range(N):
            v=fn(i/FPS)
            if v!=prev: fr.append((i,v)); prev=v
        last=fn((N-1)/FPS) if step else fn(0)
        nm=f"{s.pre}-{cls}"
        ks=''.join(f"{n2(i/N*100)}%{{{v}}}" for i,v in fr)+f"to{{{last}}}"
        s.kf.append(f"@keyframes {nm}{{{ks}}}")
        o=(f"transform-box:fill-box;transform-origin:{origin};" if origin and 'px' not in origin else (f"transform-origin:{origin};" if origin else ''))
        s.css.append(f".{nm}{{{o}animation:{nm} {D}s {'step-end' if step else 'linear'} infinite;animation-play-state:var(--play,running)}}")
    def smooth(s, cls, frm, to, dur=None, origin=None):
        nm=f"{s.pre}-{cls}"; s.kf.append(f"@keyframes {nm}{{from{{{frm}}}to{{{to}}}}}")
        o=f"transform-origin:{origin};" if origin else ''
        s.css.append(f".{nm}{{{o}animation:{nm} {dur or s.dur}s linear infinite;animation-play-state:var(--play,running)}}")
    def show(s, cls, *spans, fade=0):
        def f(t):
            o=0
            for a,b in spans:
                o=max(o, min(seg(t,a,a+fade,lambda x:x) if fade and a>0 else float(t>=a-1e-6), 1-(seg(t,b-fade,b,lambda x:x) if fade and b<s.dur else float(t>=b-1e-6))))
            return f"opacity:{round(o,2):g}"
        s.bake(cls,f)
    def save(s):
        p=s.pre; I,A,M,B='var(--ink,#222)','var(--accent,#094e94)','var(--ink-muted,#667)','var(--bg,#fff)'
        R="stroke-linecap:round;stroke-linejoin:round;"
        st=dict(k=f"fill:none;stroke:{I};stroke-width:3;{R}", t=f"fill:none;stroke:{I};stroke-width:1.8;{R}", m=f"fill:none;stroke:{M};stroke-width:1.8;{R}",
          md=f"fill:none;stroke:{M};stroke-width:3;stroke-dasharray:0 8;{R}", a=f"fill:none;stroke:{A};stroke-width:3;{R}", at=f"fill:none;stroke:{A};stroke-width:1.8;{R}",
          af=f"fill:{A};stroke:{A};stroke-width:3;{R}", s=f"fill:{I};stroke:{I};stroke-width:1.8;{R}", w=f"fill:{B};stroke:{I};stroke-width:3;{R}", wt=f"fill:{B};stroke:{I};stroke-width:1.8;{R}",
          b=f"fill:{B};stroke:none", bk=f"fill:none;stroke:{B};stroke-width:2.4;{R}", dk=f"fill:none;stroke:{I};stroke-width:3.4;{R}", da=f"fill:none;stroke:{A};stroke-width:3;stroke-dasharray:0 8;{R}",
          b2=f"fill:none;stroke:{B};stroke-width:4;{R}", a5=f"fill:none;stroke:{A};stroke-width:4;{R}", x=f"fill:{I};font-family:Caveat,cursive;font-weight:600", xa=f"fill:{A};font-family:Caveat,cursive;font-weight:600", xb=f"fill:{B};font-family:Caveat,cursive;font-weight:700", xm=f"fill:{M};font-family:Caveat,cursive;font-weight:600", xn=f"fill:{I};font-family:'IBM Plex Mono',monospace;font-weight:500", xnb=f"fill:{B};font-family:'IBM Plex Mono',monospace;font-weight:600")
        css=''.join(f".{p}-{k}{{{st[k]}}}" for k in st if k in s.used)+''.join(getattr(s,'xcss',[]))
        css+="@media (prefers-reduced-motion:no-preference){"+''.join(s.css)+''.join(s.kf)+"}"
        svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 380" role="img" aria-labelledby="{p}-title {p}-desc">\n<title id="{p}-title">{s.title}</title>\n<desc id="{p}-desc">{s.desc}</desc>\n<style>{css}</style>\n'
             +(f"<defs>{''.join(s.defs)}</defs>\n" if s.defs else '')+'\n'.join(s.body)+'\n</svg>\n')
        os.makedirs(OUT,exist_ok=True)
        open(f"{OUT}/{s.id}.svg",'w',encoding='utf-8',newline='\n').write(svg)
        print(s.id, round(len(svg)/1024,1),'KB')
def n2(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def tr(x=0,y=0,r=0,sx=1,sy=1):
    o=f"transform:translate({n(x)}px,{n(y)}px)"
    if abs(r)>.05: o+=f" rotate({n(r)}deg)"
    if abs(sx-1)>.004 or abs(sy-1)>.004: o+=f" scale({sx:.2f},{sy:.2f})"
    return o
