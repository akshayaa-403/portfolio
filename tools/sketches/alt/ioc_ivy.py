from ioc_common import *

def iv2():
    s=Sketch('ivy-slack-agent-2','iv2','A question a person answered once goes up on the wall',
      'A row of nails holds paper cards, the answers the bot already knows. Beside them is a spike of closed tickets on a desk. The top ticket has been ticked as approved and now hangs, coloured, on the last nail with the other answers.',8,seed=22)
    G=330; NY=104; NX=[250+i*74 for i in range(6)]
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    def card(x,y,a=0): return s.pts(s.rect(x-31,y-10,62,54,a,(x,y)),.4)
    for i,x in enumerate(NX[:5]):
        a=s.r.uniform(-5,5); P=card(x,NY,a)
        s.el('wt',s.fillpoly(P)+s.poly(P,1.5,.2))
        s.el('m',''.join(s.line(rot((x-18,NY+12+10*k),a,(x,NY)),rot((x+(16 if k<2 else 2),NY+12+10*k),a,(x,NY)),0,.3) for k in range(3)))
    for x in NX: s.el('s',s.circ((x,NY),3.4,open=False,w=.1))
    X=NX[5]
    s.g('gh','opacity="0"'); s.el('md',s.poly(s.rect(X-31,NY-10,62,54),0,.2)); s.end()
    S=(140,G-8)
    s.el('k',s.line(S,(140,198),0,0))
    s.el('w',s.circ((140,G-4),42,9,w=.3,open=False))
    s.el('k',s.line(S,(140,198),0,0))
    for k,y in enumerate([G-22,G-32,G-42]):
        a=s.r.uniform(-8,8); Q=[rot((x,y+(v*.22)),a,(140,y)) for x,v in [(112,-6),(168,-8),(170,36),(110,38)]]
        s.el('wt',s.fillpoly(s.pts(Q,.4))+s.poly(s.pts(Q,.3),1,.2))
    s.el('k',s.line((140,G-44),(140,198),0,0))
    s.g('cd'); P=card(X,NY,0)
    s.el('af',s.fillpoly(P)); s.el('b',s.circ((X,NY),4,open=False,w=0))
    s.end()
    s.raw('<g class="iv2-cd2">'); s.last=None
    drawon(s,'tk',s.cr([(X-14,NY+18),(X-4,NY+29),(X+16,NY+6)]),'bk',2.8,3.3,1.3,1.35,' style="stroke-width:3.6"')
    s.end()
    s.text(140,368,'closed tickets',28)
    s.text(436,196,'what it can answer',28)
    s.g('tc'); s.el('md',s.cr([(lerp(140,X,u),lerp(206,NY,u)-140*math.sin(math.pi*u)**.5) for u in [i/16 for i in range(1,16)]])); s.end()
    s.bake('tc',lambda t:f"opacity:{int(t<1.3 or t>=5.4)}")
    top=(140,G-54); tip=(140,206)
    def cf(t):
        if t<1.3: return tr()+';opacity:1'
        if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
        if t<2.0: return tr(top[0]-X,top[1]-NY,0,1,.22)+f';opacity:{round(seg(t,1.6,1.9,lin),2):g}'
        if t<2.8:
            u=seg(t,2.0,2.5); v=seg(t,2.4,2.8,eo); return tr(140-X,lerp(top[1],tip[1],u)-NY,0,1,lerp(.22,1,v))+';opacity:1'
        if t<3.5: return tr(140-X,tip[1]-NY)+';opacity:1'
        if t<4.6:
            u=seg(t,3.5,4.6,lin); x=lerp(140,X,u); y=lerp(tip[1],NY,u)-140*math.sin(math.pi*u)**.5
            return tr(x-X,y-NY,-10*math.sin(math.pi*u))+';opacity:1'
        return tr(0,0,damp(t-4.6,12,.8,2.6) if t<7.2 else 0)+';opacity:1'
    s.bake('cd',cf,f'{X}px {NY}px')
    s.bake('cd2',cf,f'{X}px {NY}px')
    s.bake('gh',lambda t:f"opacity:{int(1.6<=t<4.6)}")
    s.save()

def iv3():
    s=Sketch('ivy-slack-agent-3','iv3','A rare filler word outweighs the subject',
      'The question “my vpn keeps dropping” is written on a strip of paper above a pair of scales. The word vpn has dropped as a weight into the left pan, and keeps, a bigger weight because it is rarer, into the right pan, labelled BluetoothIssue. The scales tip toward BluetoothIssue, the wrong answer.',8,seed=33)
    P=(340,168); HL=160; G=354; K=7
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    s.el('k',s.line((340,G),(340,P[1]+6),0,.3)+s.line((292,G-1),(388,G),0,.2))
    strip=s.pts([(150,34),(530,30),(532,82),(152,84)],.5)
    s.el('w',s.fillpoly(strip)); s.el('t',s.poly(strip,2,.3))
    x0=340-21*13.2/2
    s.text(x0,66,'my vpn keeps dropping',22,'','start','xn')
    wx={'vpn':x0+4.5*13.2,'keeps':x0+9.5*13.2}
    s.el('m',s.line((x0+3*13.2,72),(x0+6*13.2,73),0,.2)+s.line((x0+7*13.2,72),(x0+12*13.2,73),0,.2))
    end=lambda th,sd:rot((P[0]+sd*HL,P[1]),th,P)
    E0={sd:end(K,sd) for sd in(-1,1)}
    B=[rot(q,K,P) for q in [(P[0]-HL,P[1]-3),(P[0]+HL,P[1]-3),(P[0]+HL,P[1]+4),(P[0]-HL,P[1]+4)]]
    s.g('bm'); s.el('w',s.fillpoly(B)); s.el('k',s.poly(s.pts(B,.3),2,.2)); s.end()
    s.el('s',s.circ(P,5,open=False,w=.1))
    s.el('s',s.fillpoly([(P[0]-9,P[1]+16),(P[0],P[1]+2),(P[0]+9,P[1]+16)]))
    def weight(c,W,H,word,hot):
        x,y=c
        Q=s.pts([(x-W/2,y),(x+W/2,y),(x+W*.36,y-H),(x-W*.36,y-H)],.4)
        s.el('w',s.circ((x,y-H-7),8,6,open=False,w=.2))
        s.el('af' if hot else 's',s.fillpoly(Q))
        s.text(x,y-H/2+6,word,18,'','middle','xnb')
    W={'vpn':(56,36),'keeps':(80,48)}
    for sd,word,lab in [(-1,'vpn','a vpn answer'),(1,'keeps','BluetoothIssue')]:
        e=E0[sd]; c=f'p{sd+1}'
        s.g(c); s.el('t',s.line(e,(e[0]-44,e[1]+96),0,.1)+s.line(e,(e[0]+44,e[1]+96),0,.1))
        s.el('w',s.cr(s.pts([(e[0]-50,e[1]+94),(e[0]-30,e[1]+110),(e[0],e[1]+114),(e[0]+30,e[1]+110),(e[0]+50,e[1]+94)],.4))+f"L{n(e[0]-50)} {n(e[1]+94)}Z")
        if word=='keeps': s.text(e[0],e[1]+136,lab,17,'','middle','xn')
        else: s.text(e[0],e[1]+140,lab,27)
        s.g('w'+word); weight((e[0],e[1]+106),*W[word],word,word=='keeps'); s.end()
        s.end()
    s.text(560,124,'rarer, so heavier',26,'','middle','xm',rot=-4)
    s.el('m',s.curve([(560,134),(566,160),(548,186)],.3))
    drops={'vpn':(2.0,-1),'keeps':(3.4,1)}
    def th(t):
        if t<1.3: return K
        if t<1.7: return K*(1-seg(t,1.3,1.7))
        if t<2.45: return 0
        if t<3.85: return -6*(1-math.exp(-4*(t-2.45))*math.cos(8*(t-2.45)))
        a=-6*(1-math.exp(-4*1.4)*math.cos(8*1.4))
        if t<7.4: return a+(K-a)*(1-math.exp(-3.2*(t-3.85))*math.cos(7*(t-3.85)))
        return K
    s.bake('bm',lambda t:tr(0,0,th(t)-K),f'{P[0]}px {P[1]}px')
    def poff(sd,t):
        e=end(th(t),sd); return e[0]-E0[sd][0],e[1]-E0[sd][1]
    for sd in(-1,1): s.bake(f'p{sd+1}',lambda t,sd=sd:tr(*poff(sd,t)))
    for word,(t0,sd) in drops.items():
        e=E0[sd]; base=(e[0],e[1]+106); start=(wx[word],80+W[word][1])
        def wf(t,t0=t0,sd=sd,base=base,start=start):
            if t<1.3: return tr()+';opacity:1'
            if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
            px,py=poff(sd,t)
            if t<t0: return tr(start[0]-base[0]-px,start[1]-base[1]-py)+';opacity:0'
            if t<t0+.45:
                u=(t-t0)/.45; x=lerp(start[0],base[0],eio(u)); y=lerp(start[1],base[1],ei(u))
                return tr(x-base[0]-px,y-base[1]-py)+';opacity:1'
            if t<t0+.65:
                q=1-(t-t0-.45)/.2; return tr(0,0,0,1+.14*q,1-.16*q)+';opacity:1'
            return tr()+';opacity:1'
        s.bake('w'+word,wf,'50% 100%')
    s.save()

def iv4():
    s=Sketch('ivy-slack-agent-4','iv4','The model writes the reply, only code stamps it done',
      'A reply card lies on a desk. A pen has written four lines on it and stopped. Below the lines is a box the pen left alone. A rubber stamp beside the card, labelled code, has stamped that box with a coloured tick.',8,seed=44)
    C=(270,207); A=-3
    R=lambda p:rot(p,A,C)
    card=s.pts([R(p) for p in [(120,96),(420,96),(420,318),(120,318)]],.4)
    s.el('w',s.fillpoly(card)); s.el('k',s.poly(card,3,.3))
    rows=[(136,384),(166,376),(196,384),(226,246)]
    paths=[]
    for k,(y,x1) in enumerate(rows):
        pts=[R((x,y+3.2*math.sin(x/6.5+k))) for x in range(148,x1+1,6)]
        paths.append(pts)
    times=[(1.8,2.3),(2.4,2.9),(3.0,3.5),(3.6,4.0)]
    for k,pts in enumerate(paths):
        drawon(s,f'l{k}',s.cr(pts),'t',*times[k],1.3,1.6)
    bx=[R(p) for p in [(300,250),(396,250),(396,298),(300,298)]]
    s.el('md',s.poly(bx,0,.2))
    s.g('mk'); M=s.pts([R(p) for p in [(306,256),(390,256),(390,292),(306,292)]],1)
    s.el('af',s.fillpoly(M)); s.el('bk',s.cr([R((332,274)),R((344,284)),R((366,262))]),'','style="stroke-width:4"'); s.end()
    s.bake('mk',lambda t:f"opacity:{1 if t<1.3 else (round(1-seg(t,1.3,1.6,lin),2) if t<1.6 else int(t>=5.35))}")
    def penshape(tip):
        a=math.radians(-58); d=(math.cos(a),math.sin(a)); m=(-d[1],d[0])
        P=lambda u,v:(tip[0]+u*d[0]+v*m[0],tip[1]+u*d[1]+v*m[1])
        s.el('s',s.fillpoly([P(0,0),P(16,-6),P(16,6)]))
        s.el('w',s.fillpoly([P(16,-8),P(140,-8),P(146,-4),P(146,4),P(140,8),P(16,8)]))
        s.el('k',s.poly([P(16,-8),P(140,-8),P(146,0),P(140,8),P(16,8)],1,.2))
        s.el('t',s.line(P(100,-8),P(100,8),0,0)+s.line(P(40,9),P(92,13),0,0))
    end=paths[3][-1]
    s.g('pn'); penshape(end); s.end()
    s.text(500,92,'the model',30)
    def pos(t):
        if t<1.3: return end
        if t<1.75: u=seg(t,1.3,1.75); return mix(end,paths[0][0],u)
        for k,(a,b) in enumerate(times):
            if t<a: u=seg(t,a-.1,a); return mix(paths[k-1][-1],paths[k][0],u) if k else paths[0][0]
            if t<b:
                pts=paths[k]; f=(t-a)/(b-a)*(len(pts)-1); i=int(f); return mix(pts[i],pts[min(i+1,len(pts)-1)],f-i)
        return end
    def pf(t):
        p=pos(t); lift=-8 if 1.3<=t<1.75 or any(b<=t<b+.1 for _,b in times[:3]) else 0
        return tr(p[0]-end[0],p[1]-end[1]+lift)
    s.bake('pn',pf)
    B0=(560,326); tgt=R((348,274))
    s.g('st')
    x,y=B0; Z=lambda Q:[(x+u*1.25,y+v*1.25) for u,v in Q]
    s.el('s',s.fillpoly(s.pts(Z([(-34,0),(34,0),(34,-9),(-34,-9)]),.3)))
    for Q in([(-30,-9),(30,-9),(28,-36),(-28,-36)],[(-7,-36),(7,-36),(6,-70),(-6,-70)]):
        s.el('w',s.fillpoly(s.pts(Z(Q),.3))); s.el('k',s.poly(s.pts(Z(Q),.3),1,.2))
    s.el('w',s.circ((x,y-105),18,open=False,w=.3))
    s.end()
    s.text(604,176,'code',30,'','start')
    dx,dy=tgt[0]-B0[0],tgt[1]+18-B0[1]
    def sf(t):
        if t<4.4: return tr()
        if t<4.7: return tr(0,-50*seg(t,4.4,4.7,eo))
        if t<5.2: u=seg(t,4.7,5.2); return tr(dx*u,lerp(-50,dy-60,u)-30*math.sin(math.pi*u))
        if t<5.35: return tr(dx,dy-60+60*ei((t-5.2)/.15))
        if t<5.55: q=1-(t-5.35)/.2; return tr(dx,dy,0,1+.06*q,1-.12*q)
        if t<5.9: return tr(dx,dy-60*seg(t,5.55,5.9,eo))
        if t<6.5: u=seg(t,5.9,6.5); return tr(dx*(1-u),lerp(dy-60,-30,u)-20*math.sin(math.pi*u))
        if t<6.75: return tr(0,-30*(1-seg(t,6.5,6.75,ei)))
        return tr()
    s.bake('st',sf,'50% 100%')
    s.save()

def tag(s,h,a=0,c=None,W=44,H=62):
    c=c or h; x,y=h
    P=[(x-W/2+8,y-12),(x+W/2-8,y-12),(x+W/2,y-2),(x+W/2,y+H-12),(x-W/2,y+H-12),(x-W/2,y-2)]
    return [rot(p,a,c) for p in P]

def iv5():
    s=Sketch('ivy-slack-agent-5','iv5','The specific intent keeps the shared phrasing',
      'Two pegs on a rail. The left peg, the catch-all, is crowded with paper tags. The right peg, the specific one, holds only two. One coloured tag was strung between both pegs; the left end has let go, and it now hangs from the specific peg.',8,seed=55)
    Lp=(214,104); Rp=(452,104); Ls=140
    s.el('k',s.line((100,92),(600,93),0,.4))
    for k in range(11):
        a=lerp(-40,40,k/10)+s.r.uniform(-4,4); Lk=s.r.uniform(30,86)
        h=rot((Lp[0],Lp[1]+Lk),a,Lp)
        s.el('t',s.line(Lp,h,0,.1))
        T=s.pts(tag(s,h,a,h,38,52),.4)
        s.el('wt',s.fillpoly(T)+s.poly(T,1,.2)); s.el('s',s.circ(h,2.2,open=False,w=0))
    for a,Lk in((-30,44),(27,36)):
        h=rot((Rp[0],Rp[1]+Lk),a,Rp); s.el('t',s.line(Rp,h,0,.1))
        T=s.pts(tag(s,h,a,h,38,52),.4); s.el('wt',s.fillpoly(T)+s.poly(T,1,.2)); s.el('s',s.circ(h,2.2,open=False,w=0))
    for p in(Lp,Rp): s.el('s',s.circ(p,7,open=False,w=.2))
    H=(Rp[0],Rp[1]+Ls)
    Vh=rot(H,52,Rp)
    s.g('ls','opacity="0"'); s.el('at',s.line(Lp,Vh,0,.2)); s.end()
    s.g('sw'); s.el('at',s.line(Rp,H,0,.2))
    s.g('tl'); T=s.pts(tag(s,H,0,H,50,70),.4); s.el('af',s.fillpoly(T)); s.el('b',s.circ(H,3.5,open=False,w=0)); s.end()
    s.end()
    s.text(214,262,'catch-all',30)
    s.text(540,168,'specific',30,'','start')
    def th(t):
        if t<1.6: return 0
        if t<3.6: return 52
        if t<7.6: return damp(t-3.6,52,1.25,1.25)
        return 0
    def tl(t):
        if 1.6<=t<3.6: return -52
        if 3.6<=t<7.6: return -th(t)*math.exp(-5*(t-3.6))
        return 0
    op=lambda t:1 if t<1.3 else (round(1-seg(t,1.3,1.55,lin),2) if t<1.6 else round(seg(t,1.6,1.85,lin),2))
    s.bake('sw',lambda t:tr(0,0,th(t))+f';opacity:{op(t):g}',f'{Rp[0]}px {Rp[1]}px')
    s.bake('tl',lambda t:tr(0,0,tl(t)),f'{H[0]}px {H[1]}px')
    s.bake('ls',lambda t:f"opacity:{round(seg(t,1.6,1.85,lin),2) if 1.6<=t<3.6 else 0:g}")
    s.save()

if __name__=='__main__':
    iv2(); iv3(); iv4(); iv5()
