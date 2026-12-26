from pen import *

def dart(s, tip, a, hot=False, L=46):
    d=(math.cos(math.radians(a)),math.sin(math.radians(a))); m=(-d[1],d[0])
    P=lambda u,v:(tip[0]+u*d[0]+v*m[0],tip[1]+u*d[1]+v*m[1])
    s.el('t',s.line(P(0,0),P(L,0),0,.2))
    s.el('af' if hot else 's',s.fillpoly([P(5,-2.6),P(15,-3.2),P(17,0),P(15,3.2),P(5,2.6),P(3,0)]))
    for k in (1,-1):
        s.el('af' if hot else 'wt',s.fillpoly([P(L-15,0),P(L-1,11*k),P(L+3,11*k),P(L+1,0)]))
    s.el('t',s.curve([P(-1,-6),P(-3,0),P(-1,6)],.2))

def quant():
    s=Sketch('quantamental-screener','qs','Luck can beat the market too',
      'A string marked the market is pinned across a wall. One coloured dart, the screener’s picks, is stuck high above it. Fourteen grey darts thrown at random also land, most of them above the string too, and one of them is exactly as high as the coloured dart.',7,seed=3)
    S=254; G=356; top=104
    s.el('t',s.poly([(36,34),(650,36),(648,320),(38,318)],5,.5))
    s.el('t',s.curve([(64,S-2),(240,S+5),(450,S+6),(642,S)],.4))
    s.el('s',s.circ((64,S-2),4.5,open=False,w=.2)+s.circ((642,S),4.5,open=False,w=.2))
    s.text(76,S+36,'the market',30,anchor='start')
    s.el('t',s.line((20,G),(664,G+1),0,.5))
    dart(s,(150,top),148,True)
    s.text(120,176,'my picks',28,'','middle','xa',rot=-5)
    hs=[196,150,226,276,172,236,top,130,212,288,184,160,240,206]
    order=[3,9,0,6,12,2,7,13,4,10,1,5,8,11]; T0=2.1
    for i,y in enumerate(hs):
        x=262+i*27.5+s.j(2); a=148+s.r.uniform(-12,12)
        s.g(f'd{i}'); dart(s,(x,y),a); s.end()
        Ti=T0+order[i]*.25
        def f(t,x=x,y=y,Ti=Ti):
            if t<1.4: return tr()+';opacity:1'
            if t<1.95:
                u=seg(t,1.4,1.9,ei); return tr(0,(G-8-y)*u,50*u)+f';opacity:{int(t<1.9)}'
            if t<Ti: return tr()+';opacity:0'
            if t<Ti+.2:
                u=eo((t-Ti)/.2); return tr(-150*(1-u),70*(1-u)-30*math.sin(math.pi*u))+';opacity:1'
            if t<Ti+.47:
                u=(t-Ti-.2)/.27; return tr(0,0,6*math.sin(u*3*math.pi)*(1-u))+';opacity:1'
            return tr()+';opacity:1'
        s.bake(f'd{i}',f,f'{n(x)}px {n(y)}px')
        if y==top: hx=x
    s.g('lv'); s.el('md',s.line((178,top),(hx-12,top),0,.3)); s.text((178+hx)/2,top-22,'1 in 14',30); s.end()
    s.bake('lv',lambda t:f"opacity:{int(t<1.4 or t>=5.95)}")
    s.save()

def ants():
    s=Sketch('anttodo','an','Trails the ants keep using become the network',
      'Seven tiny houses on bare ground. Ants walk between them. The trails they keep walking have become solid coloured lines that join every house, with one extra loop, while trails tried only once are fading dots.',8,seed=11)
    H=dict(A=(128,250),B=(250,320),C=(232,150),D=(384,232),E=(560,128),F=(400,82),K=(560,300))
    kept=['AB','AC','BD','CD','DE','DF','DK']; tried=['AD','BK','CF','FE','EK','BC']
    bends={}
    def path(e):
        a,b=H[e[0]],H[e[1]]; L=math.hypot(b[0]-a[0],b[1]-a[1]); nx,ny=-(b[1]-a[1])/L,(b[0]-a[0])/L
        k=bends.setdefault(e,s.r.choice([-1,1])*s.r.uniform(.05,.1))*L
        return s.curve([a]+[(lerp(a[0],b[0],u)+nx*k*math.sin(math.pi*u),lerp(a[1],b[1],u)+ny*k*math.sin(math.pi*u)) for u in(.25,.5,.75)]+[b],.6)
    P={e:path(e) for e in kept+tried}
    for e in tried: s.el('md',P[e])
    for e in kept: s.el('md',P[e])
    for i,e in enumerate(kept):
        s.el('a5',P[e],f'w{i}'); t0=[2.3,2.6,3.0,2.8,3.3,3.9,3.6][i]
        s.bake(f'w{i}',lambda t,t0=t0:f"opacity:{1 if t<1.3 else round(max(1-seg(t,1.3,1.8,lambda x:x),.35*(t>=t0)+.3*(t>=t0+.7)+.35*(t>=t0+1.4)),2):g}")
    ant=lambda d:f'<path class="an-leg" d="{d}"/><path class="an-ant" d="{d}"/>'
    s.raw(ant(''.join(P[e] for e in kept)))
    s.g('tr','opacity="0"'); s.raw(ant(''.join(P[e] for e in tried))); s.end()
    s.show('tr',(1.8,4.6),fade=.4)
    s.xcss=[".an-ant{fill:none;stroke:var(--ink,#222);stroke-width:5.6;stroke-linecap:round;stroke-dasharray:0 5.5 0 5.5 0 49}",
            ".an-leg{fill:none;stroke:var(--ink,#222);stroke-width:13;stroke-dasharray:1.2 2.6 1.2 2.6 1.2 51.2;stroke-dashoffset:-.6}"]
    s.css.append(".an-ant,.an-leg{animation:an-walk 8s steps(120) infinite;animation-play-state:var(--play,running)}")
    s.kf.append("@keyframes an-walk{to{stroke-dashoffset:-240}}")
    for x,y in H.values():
        w,h=11,10
        s.el('b',s.circ((x,y),w+9,h+7,open=False))
        s.el('w',s.fillpoly([(x-w,y+h),(x-w,y-h*.2),(x+w,y-h*.2),(x+w,y+h)]))
        s.el('s',s.fillpoly([(x-w-4,y-h*.15),(x+s.j(.8),y-h-9),(x+w+4,y-h*.15)]))
    s.text(150,170,'walked often',30,'','middle','xa',rot=-8)
    s.text(420,366,'evaporates',28,'','middle','xm',rot=-3)
    s.save()

def pulse():
    s=Sketch('pulse-map','pm','The guess is sealed before the drop falls',
      'A sealed envelope stands on a lab bench beside a dish of beating heart tissue. A dropper hangs over the dish with one drop on its tip, not yet fallen. When the drop lands, the tissue squeezes less.',8,seed=5)
    G=334; c=(430,296); rx,ry=124,30
    s.el('k',s.line((40,G),(650,G+1),0,.5))
    s.el('w',f"M{c[0]-rx} {c[1]}L{c[0]-rx+2} {c[1]+12}C{c[0]-rx+8} {c[1]+44} {c[0]+rx-8} {c[1]+44} {c[0]+rx-2} {c[1]+12}L{c[0]+rx} {c[1]}Z")
    s.el('w',s.circ(c,rx,ry,w=.6,open=False))
    T=[(c[0]+78*math.cos(a),c[1]+2+15*math.sin(a)+s.j(1)) for a in [i*math.pi/7 for i in range(14)]]
    s.g('ts'); s.el('w',s.cr(T,True))
    s.el('t',''.join(s.curve([(c[0]-60,c[1]+3+dy*1.3),(c[0],c[1]+3+dy),(c[0]+60,c[1]+3+dy*1.3)],.4) for dy in(-6,0,6))); s.end()
    s.g('bm','opacity="0"'); s.el('t',s.curve([(c[0]-90,c[1]-6),(c[0]-95,c[1]+3),(c[0]-90,c[1]+12)],.2)+s.curve([(c[0]+90,c[1]-6),(c[0]+95,c[1]+3),(c[0]+90,c[1]+12)],.2)); s.end()
    def amp(t): return .2 if t<3.45 else (.07 if t<7.4 else 0)
    def k(t):
        u=t%1; A=amp(t)
        return A*(eo(u/.16) if u<.16 else (1-eio((u-.16)/.4) if u<.56 else 0))
    s.bake('ts',lambda t:f"transform:scale({1-k(t):.3f},{1+k(t)*.6:.3f})",'center')
    s.bake('bm',lambda t:f"opacity:{int(k(t)>.1)}")
    x=c[0]; s.el('s',s.cr(s.pts([(x-8,92),(x-11,70),(x,56),(x+11,70),(x+8,92)],.3),True))
    s.el('k',s.line((x-6,92),(x-4,182),0,.2)+s.line((x+6,92),(x+4,182),0,.2)+s.line((x-4,182),(x-1,192),0,0)+s.line((x+4,182),(x+1,192),0,0))
    s.g('d'); s.el('s',s.cr([(x,193),(x+5,203),(x,209),(x-5,203)],True)); s.end()
    def drop(t):
        if t<2.4: return tr()+';opacity:1'
        if t<3.0: return tr(0,3*seg(t,2.4,3.0),0,1,1+.25*seg(t,2.4,3.0))+';opacity:1'
        if t<3.4: return tr(0,3+88*ei((t-3.0)/.4))+';opacity:1'
        if t<6.2: return tr()+';opacity:0'
        u=seg(t,6.2,7.6,eo); return tr(0,-6*(1-u),0,u,u)+';opacity:1'
    s.bake('d',drop,'50% 0')
    s.g('r','opacity="0"'); s.el('t',s.circ((x,c[1]+2),16,4,w=.2)+s.circ((x,c[1]+2),30,8,w=.2)); s.end(); s.show('r',(3.4,3.9))
    E=s.rect(112,G-74,112,72,-5,(168,G)); s.el('w',s.fillpoly(E)); s.el('k',s.poly(E,3,.4))
    m=mix(mix(E[0],E[1],.5),mix(E[3],E[2],.5),.55)
    s.el('t',s.line(E[0],m,0,.2)+s.line(E[1],m,0,.2))
    s.el('af',s.circ(m,9,open=False,w=.3))
    s.text(160,236,'sealed first',30,rot=-4)
    s.save()

def arteza():
    s=Sketch('arteza','ar','Each painting sells once, in a conversation',
      'A gallery wall with framed paintings on nails. One nail is empty, with a dotted outline where a painting hung. That painting now sits inside a chat bubble, and a reply bubble below it is still typing. There is no till anywhere.',7.5,seed=8)
    s.el('t',s.line((30,58),(470,60),0,.4))
    def frame(x,y,w,h,ink='k'):
        s.el('w',s.fillpoly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]))
        s.el(ink,s.poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],3,.4))
        s.el('t',s.poly([(x+9,y+9),(x+w-9,y+9),(x+w-9,y+h-9),(x+9,y+h-9)],1.5,.3))
    def hang(nx,ny,x,y,w):
        s.el('s',s.circ((nx,ny),3.5,open=False,w=.1)); s.el('t',s.line((x+10,y),(nx,ny),0,.1)+s.line((nx,ny),(x+w-10,y),0,.1))
    hang(105,92,52,150,106); frame(52,150,106,128)
    s.el('t',s.hatch([(64,162),(146,162),(146,266),(64,266)],-40,7))
    hang(390,90,350,138,80); frame(350,138,80,64)
    s.el('t',s.curve([(362,186),(380,170),(398,182),(418,164)],.4))
    bx,by,bw,bh=222,124,86,108
    s.el('s',s.circ((265,86),3.5,open=False,w=.1))
    s.g('ol'); s.el('md',s.poly([(bx,by),(bx+bw,by),(bx+bw,by+bh),(bx,by+bh)],0,.3)); s.text(265,by+bh+40,'sold once',30); s.end()
    s.g('wi','opacity="0"'); s.el('t',s.line((bx+10,by),(265,86),0,.1)+s.line((265,86),(bx+bw-10,by),0,.1)); s.end()
    c1=(548,150)
    s.g('r1'); B=[(470,70),(630,66),(636,226),(500,232),(470,262),(478,230),(466,228)]
    s.el('w',s.cr(s.pts(B,.6),True)); s.end()
    pw,ph=bw,bh; px,py=c1[0]-pw/2,c1[1]-ph/2+4
    s.g('p'); frame(px,py,pw,ph)
    s.el('af',s.cr(s.pts([(c1[0],py+22),(c1[0]+17,py+40),(c1[0]+5,py+56),(c1[0]-15,py+50),(c1[0]-13,py+30)],.6),True))
    s.el('at',s.line((c1[0]-1,py+56),(c1[0]-4,py+ph-18),0,.4)); s.end()
    s.g('r2'); s.el('w',s.cr(s.pts([(520,280),(626,276),(630,330),(640,350),(612,334),(524,336)],.5),True)); s.end()
    for i in range(3):
        s.g(f'q{i}'); s.el('dk',s.dots([(552+i*22,306)])); s.end()
    dx,dy=265-c1[0],by+bh/2-(py+ph/2)
    def pf(t):
        if t<1.5: return tr()+';opacity:1'
        if t<1.9: return tr()+f';opacity:{round(1-seg(t,1.5,1.7,lambda x:x),2):g}'
        if t<3.0: return tr(dx,dy)+';opacity:1'
        if t<3.5: return tr(dx,dy-14*eo((t-3)/.5))+';opacity:1'
        u=seg(t,3.5,4.5,eio)
        return tr(dx*(1-u),(dy-14)*(1-u)-80*math.sin(math.pi*u))+';opacity:1'
    s.bake('p',pf,'center')
    s.bake('ol',lambda t:f"opacity:{int(t<1.9 or t>=3.0)}")
    s.bake('wi',lambda t:f"opacity:{int(1.9<=t<3.0)}")
    s.bake('r1',lambda t:tr() if t<1.5 or t>=3.85 else (tr(0,0,0,*(2*[max(.01,1-seg(t,1.5,1.8))])) if t<1.8 else (tr(0,0,0,.01,.01) if t<3.5 else tr(0,0,0,*(2*[max(.01,back((t-3.5)/.35))])))),'0% 100%')
    s.bake('r2',lambda t:tr() if t<1.5 or t>=5.25 else (tr(0,0,0,*(2*[max(.01,1-seg(t,1.5,1.8))])) if t<1.8 else (tr(0,0,0,.01,.01) if t<4.9 else tr(0,0,0,*(2*[max(.01,back((t-4.9)/.35))])))),'100% 100%')
    for i in range(3):
        a=5.3+.2*i; s.bake(f'q{i}',lambda t,a=a:f"opacity:{int(t<1.5 or t>=a)}")
    s.save()

if __name__=='__main__':
    quant(); ants(); pulse(); arteza()
