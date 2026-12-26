from pen import *

def wiki():
    s=Sketch('wikipedia-summarizer','ws','Change the article and the winner changes',
      'Five paper strips hang from a line, each as long as a summary’s score. Four are summaries made by algorithms, and the longest of those four is coloured. The fifth, the editors’ own summary, is solid and longer than all of them. When the article beside them changes, the strips change length and a different algorithm wins, but the editors’ strip stays the longest.',7.5,seed=21)
    SC=[[.393,.305,.263,.400,.709],[.314,.269,.204,.317,.474],[.255,.222,.181,.188,.380]]
    WIN=[3,3,0]; names=['penguin','black hole','roman empire']
    Y=64; K=330; xs=[290,358,426,494,590]; w=46
    s.el('t',s.curve([(248,Y-6),(420,Y),(648,Y-4)],.3))
    s.el('s',s.circ((248,Y-6),4,open=False,w=.1)+s.circ((648,Y-4),4,open=False,w=.1))
    def st(t):
        if t<1.6: return 0,0,0
        if t<2.0: return 0,1,eio((t-1.6)/.4)
        if t<3.6: return 1,1,0
        if t<4.0: return 1,2,eio((t-3.6)/.4)
        if t<5.8: return 2,2,0
        if t<6.2: return 2,0,eio((t-5.8)/.4)
        return 0,0,0
    for i,x in enumerate(xs):
        h=SC[0][i]*K; P=[(x-w/2,Y),(x+w/2,Y)]+[(x+w/2-k*w/6,Y+h+(3 if k%2 else -2)) for k in range(7)]
        s.g(f's{i}')
        Q=s.fillpoly(s.pts(P,.3))
        s.el('s' if i==4 else 'wt',Q,'','vector-effect="non-scaling-stroke"')
        if i<4: s.el('af',Q,f'a{i}',('' if i==WIN[0] else 'opacity="0" ')+'vector-effect="non-scaling-stroke"')
        s.end()
        s.el('s',s.fillpoly([(x-4,Y-9),(x+4,Y-9),(x+3,Y+12),(x-3,Y+12)]))
        def f(t,i=i):
            a,b,u=st(t); v=lerp(SC[a][i],SC[b][i],u)/SC[0][i]; return f"transform:scale(1,{v:.3f})"
        s.bake(f's{i}',f,'50% 0')
        if i<4:
            s.bake(f'a{i}',lambda t,i=i:(lambda a,b,u:f"opacity:{int(WIN[a if u<.5 else b]==i)}")(*st(t)))
    s.text(590,30,'editors',30)
    s.g('pg')
    pg=[(60,96),(200,98),(198,286),(62,284)]
    s.el('w',s.fillpoly(pg)); s.el('k',s.poly(pg,3,.3))
    s.el('m',''.join(s.line((78,y),(182-(40 if j==8 else 0),y+1),0,.4) for j,y in enumerate(range(158,272,14))))
    s.end()
    for k,nm in enumerate(names):
        s.g(f'n{k}','' if k==0 else 'opacity="0"'); s.text(130,136,nm,28 if k<2 else 25); s.end()
    def flip(t):
        for a in (1.6,3.6,5.8):
            if a<=t<a+.4: return tr(0,0,0,max(.02,abs(math.cos(math.pi*(t-a)/.4))),1)
        return tr()
    s.bake('pg',flip,'50% 50%')
    def nm(k):
        return lambda t:(lambda a,b,u:f"opacity:{int((a if u<.5 else b)==k)}")(*st(t))
    for k in range(3): s.bake(f'n{k}',nm(k))
    s.save()

def ring(s,c,R,nl,a,ph=0):
    k=max(40,int(2*math.pi*R/7.5)); P=[]
    for i in range(k):
        q=2*math.pi*i/k; r=R+a*math.sin(nl*q+ph)
        P.append((c[0]+r*math.cos(q),c[1]+r*math.sin(q)))
    return s.cr(P,True)

def mandala():
    s=Sketch('harmonic-mandala','hm','A ring may touch its neighbour, never cross it',
      'Seven thin wavy rings sit one inside another. Six are quiet and grey. The fourth has swelled into a coloured wave whose peaks just touch the rings on either side of it, and go no further.',8,seed=31)
    c=(340,192); R=[24+23*i for i in range(7)]; act=3
    for i,r in enumerate(R):
        if i!=act: s.el('m',ring(s,c,r,6+2*i,1.6,i*.7))
    s.el('s',s.circ(c,3,open=False,w=0))
    N=5; amax=R[act+1]-R[act]-1.5
    for k in range(N+1):
        a=lerp(1.6,amax,k/N)
        s.el('a' if k>=2 else 'm',ring(s,c,R[act],9,a,.3),f'v{k}','opacity="0"' if k<N else '')
    def lvl(t):
        if t<1.4: return N
        if t<2.0: return round(N*(1-eio((t-1.4)/.6)))
        if t<3.0: return 0
        if t<5.0:
            u=(t-3)/2; return max(0,min(N,round(N*(eio(u)+.12*math.sin(u*6*math.pi)*(1-u)))))
        return N
    for k in range(N+1): s.bake(f'v{k}',lambda t,k=k:f"opacity:{int(lvl(t)==k)}")
    s.text(560,72,'touch, never cross',30,'','middle','x',rot=-6)
    s.el('t',s.curve([(520,86),(500,108),(470,122)],.4))
    s.save()

def notes():
    s=Sketch('notes','nt','Everything still works with nothing plugged in',
      'A table holds a note card on a stand, a tear-off calendar, a kitchen timer and an open book. A fresh line has just been written on the card. The table’s cable runs across the floor to a plug lying loose, short of the wall socket.',7,seed=41)
    G=336; T=212
    s.el('k',s.line((40,G),(664,G+1),0,.5))
    top=[(110,T),(580,T+1),(580,T+12),(110,T+12)]
    s.el('w',s.fillpoly(top)); s.el('k',s.poly(top,3,.3))
    s.el('k',s.line((128,T+12),(130,G),0,.4)+s.line((562,T+12),(560,G),0,.4))
    cc=(192,T); cd=s.rect(140,T-80,100,80,-9,cc)
    s.el('w',s.fillpoly(cd)); s.el('k',s.poly(cd,3,.3))
    s.el('t',s.line(rot((224,T-80),-9,cc),rot((240,T-64),-9,cc),0,0))
    s.el('t',s.line(rot((152,T-62),-9,cc),rot((214,T-62),-9,cc),0,.4))
    s.el('m',s.curve([rot(p,-9,cc) for p in [(154,T-44),(168,T-49),(184,T-42),(202,T-48),(224,T-43)]],.6))
    s.g('wr'); s.raw(f'<path class="nt-k nt-wr" pathLength="1" d="{s.curve([rot(p,-9,cc) for p in [(154,T-24),(164,T-31),(174,T-22),(186,T-30),(196,T-21),(208,T-30),(222,T-23)]],.4)}"/>'); s.end()
    s.used.add('k')
    cl=[(276,132),(340,132),(340,T),(276,T)]
    s.el('w',s.fillpoly(cl)); s.el('k',s.poly(cl,3,.3)); s.el('s',s.fillpoly([(276,132),(340,132),(340,146),(276,146)]))
    s.el('t',''.join(s.line((286+12*i,160),(286+12*i,200),0,.2) for i in range(5))+''.join(s.line((282,160+13*j),(334,160+13*j),0,.2) for j in range(4)))
    tc=(408,176)
    s.el('k',s.line((388,198),(382,T),0,0)+s.line((428,198),(434,T),0,0))
    s.el('w',s.circ(tc,28,open=False,w=.3)); s.el('s',s.fillpoly([(402,148),(414,148),(413,140),(403,140)]))
    s.el('t',''.join(s.line((tc[0]+21*math.cos(a),tc[1]+21*math.sin(a)),(tc[0]+25*math.cos(a),tc[1]+25*math.sin(a)),0,0) for a in [i*math.pi/6 for i in range(12)]))
    s.el('k',s.line(tc,(tc[0]+12,tc[1]-12),0,0))
    s.el('w',s.cr(s.pts([(468,T-2),(500,192),(524,T-6),(548,192),(576,T-2)],.4))+s.cr(s.pts([(576,T-2),(548,T+0),(524,T-2),(500,T+0),(468,T-2)],.2)))
    s.el('t',s.line((524,T-6),(524,T-2),0,0)+s.curve([(482,T-6),(500,200),(516,T-8)],.3)+s.curve([(532,T-8),(548,200),(566,T-6)],.3))
    s.el('k',s.curve([(560,T+12),(574,268),(560,320),(586,G-8),(606,G-10)],.5))
    pl=[(606,G-22),(634,G-22),(636,G),(606,G)]
    s.el('af',s.fillpoly(pl)); s.el('a',s.line((636,G-16),(648,G-16),0,0)+s.line((636,G-6),(648,G-6),0,0))
    so=[(640,232),(664,232),(664,262),(640,262)]
    s.el('k',s.poly(so,2,.2)); s.el('dk',s.dots([(648,242),(656,242)]))
    s.el('md',s.curve([(648,G-22),(654,300),(652,272)],.3))
    s.xcss=['.nt-wr{stroke-width:2.2}']
    def wr(t):
        if t<1.4: return "stroke-dasharray:1;stroke-dashoffset:0;opacity:1"
        if t<1.8: return f"stroke-dasharray:1;stroke-dashoffset:0;opacity:{round(1-seg(t,1.4,1.7,lambda x:x),2):g}"
        if t<2.4: return "stroke-dasharray:1;stroke-dashoffset:1;opacity:1"
        return f"stroke-dasharray:1;stroke-dashoffset:{1-seg(t,2.4,4.2,lambda x:x):.3f};opacity:1"
    s.bake('wr',wr)
    s.save()

if __name__=='__main__':
    wiki(); mandala(); notes()
