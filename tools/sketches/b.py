from pen import *

def habita():
    s=Sketch('habita','hb','Someday becomes a block once it has an hour',
      'On the left, a tray split into four boxes holds task cards, with a dotted gap where one card was. On the right, a day runs from a sun to a moon, marked in hours. The missing card has landed on the day as a coloured block at ten, between two blocks already there.',7.5,seed=6)
    T=(70,96,170,150)
    s.el('w',s.fillpoly([(T[0],T[1]),(T[0]+T[2],T[1]),(T[0]+T[2],T[1]+T[3]),(T[0],T[1]+T[3])]))
    s.el('k',s.poly([(T[0],T[1]),(T[0]+T[2],T[1]),(T[0]+T[2],T[1]+T[3]),(T[0],T[1]+T[3])],4,.4))
    s.el('k',s.line((T[0]+T[2]/2,T[1]),(T[0]+T[2]/2,T[1]+T[3]),3,.3)+s.line((T[0],T[1]+T[3]/2),(T[0]+T[2],T[1]+T[3]/2),3,.3))
    for x,y in [(88,130),(104,138),(92,206),(182,206),(198,214)]:
        s.el('t',s.poly(s.rect(x,y,34,26,s.r.uniform(-6,6)),1.5,.2))
    s.text(155,282,'someday',30)
    Y=300; X0=300; hw=40
    s.el('k',s.line((X0,Y),(X0+8*hw,Y+1),0,.4))
    for h in range(9): s.el('t',s.line((X0+h*hw,Y),(X0+h*hw,Y+(10 if h%2==0 else 6)),0,.1))
    sun=(272,Y-4); s.el('t',s.circ(sun,8,open=False,w=.2)+''.join(s.line((sun[0]+12*math.cos(a),sun[1]+12*math.sin(a)),(sun[0]+17*math.cos(a),sun[1]+17*math.sin(a)),0,0) for a in [i*math.pi/4 for i in range(8)]))
    s.el('s',f"M651 {Y-16}C643 {Y-10} 643 {Y+2} 652 {Y+6}C640 {Y+8} 632 {Y-2} 636 {Y-10}C639 {Y-16} 646 {Y-18} 651 {Y-16}Z")
    bh=34
    for a,b in [(0,1.5),(3,4.5),(6,7)]:
        x1,x2=X0+a*hw,X0+b*hw; s.el('wt',s.fillpoly([(x1+1,Y-bh),(x2-1,Y-bh),(x2-1,Y-1),(x1+1,Y-1)]))
    cx=X0+2*hw; gx,gy=172,112
    s.g('gh'); s.el('md',s.poly([(gx,gy),(gx+hw,gy),(gx+hw,gy+bh),(gx,gy+bh)],0,.2)); s.end()
    s.g('c'); s.el('af',s.fillpoly(s.pts([(cx+1,Y-bh),(cx+hw-1,Y-bh),(cx+hw-1,Y-1),(cx+1,Y-1)],.4))); s.end()
    s.g('lb'); s.text(cx+hw/2,Y+44,'at ten',30,'','middle','xa'); s.end()
    dx,dy=gx-(cx+1),gy-(Y-bh)
    def cf(t):
        if t<1.4: return tr()+';opacity:1'
        if t<1.8: return tr()+f';opacity:{round(1-seg(t,1.4,1.65,lambda x:x),2):g}'
        if t<2.8: return tr(dx,dy)+';opacity:1'
        if t<3.3: return tr(dx,dy-30*eo((t-2.8)/.5))+';opacity:1'
        if t<4.3:
            u=eio((t-3.3)/1); return tr(dx*(1-u),lerp(dy-30,-80,u)-40*math.sin(math.pi*u))+';opacity:1'
        if t<4.45: return tr(0,-80)+';opacity:1'
        if t<4.75: return tr(0,-80*(1-ei((t-4.45)/.3)))+';opacity:1'
        if t<4.95:
            u=(t-4.75)/.2; q=1-u; return tr(0,0,0,1+.16*q,1-.2*q)+';opacity:1'
        return tr()+';opacity:1'
    s.bake('c',cf,'50% 100%')
    s.bake('gh',lambda t:f"opacity:{int(t<1.8 or t>=2.8)}")
    s.bake('lb',lambda t:f"opacity:{int(t<1.4 or t>=5.0)}")
    s.save()

def handset(s,c,a):
    L=[(-64,-2),(-40,-11),(0,-13),(40,-11),(64,-2),(68,11),(58,18),(36,15),(32,4),(0,0),(-32,4),(-36,15),(-58,18),(-68,11)]
    s.el('s',s.cr(s.pts([rot((c[0]+x,c[1]+y),a,c) for x,y in L],.3),True))
    return rot((c[0]-60,c[1]+14),a,c)

def coil(s,A,B,k=13,r=7,sag=30):
    d=math.hypot(B[0]-A[0],B[1]-A[1]) or 1; ux,uy=(B[0]-A[0])/d,(B[1]-A[1])/d; px,py=-uy,ux
    if py<0: px,py=-px,-py
    P=[]
    for i in range(k*8+1):
        u=i/(k*8); w=2*math.pi*k*u; b=sag*math.sin(math.pi*u)
        P.append((A[0]+(B[0]-A[0])*u+ux*r*.9*math.cos(w)+px*(r*math.sin(w)+b),A[1]+(B[1]-A[1])*u+uy*r*.9*math.cos(w)+py*(r*math.sin(w)+b)))
    return s.cr(P)

def outbound():
    s=Sketch('outbound-pipeline','ob','From a pin on a map to someone picking up',
      'A folded map lies on the ground with a few pins in it. A telephone line runs from one coloured pin across the floor to a desk phone. The phone’s handset has been lifted high off its cradle by someone out of view, and a small hello comes from it.',7.5,seed=9)
    M=[(40,300),(236,284),(268,346),(66,362)]
    s.el('w',s.fillpoly(M)); s.el('k',s.poly(M,3,.4))
    s.el('t',s.line(mix(M[0],M[1],.33),mix(M[3],M[2],.33),0,.3)+s.line(mix(M[0],M[1],.66),mix(M[3],M[2],.66),0,.3)+s.line(mix(M[0],M[3],.5),mix(M[1],M[2],.5),0,.3))
    s.el('m',s.curve([(64,322),(110,312),(150,330),(214,316),(250,330)],1)+s.curve([(90,350),(126,334),(180,300),(222,292)],1))
    for x,y in [(84,310),(132,342),(206,300)]:
        s.el('t',s.line((x,y),(x-3,y-22),0,0)); s.el('s',s.circ((x-3,y-26),5.5,open=False,w=.1))
    P=(170,326); s.el('t',s.line(P,(P[0]-4,P[1]-30),0,0)); s.el('af',s.circ((P[0]-4,P[1]-36),8,open=False,w=.2))
    s.el('k',s.curve([P,(230,360),(330,354),(410,364),(470,350),(486,328)],.6))
    s.text(110,262,'a pin',30,'','middle','xa',rot=-4)
    s.g('ph')
    Bs=[(474,336),(612,336),(596,262),(490,262)]
    s.el('w',s.cr(s.pts([Bs[0],Bs[1],(608,300),Bs[2],(543,256),Bs[3],(478,300)],.4),True))
    s.el('t',s.circ((543,302),18,open=False,w=.3)); s.el('dk',s.dots([(543+11*math.cos(a),302+11*math.sin(a)) for a in [i*math.pi/4.5+.4 for i in range(8)]]))
    s.el('s',s.fillpoly([(494,262),(504,248),(514,262)])+s.fillpoly([(572,262),(582,248),(592,262)]))
    rest,up=((543,244),0),((556,104),-16)
    N=6; poses=[]
    for i in range(N+1):
        u=eo(i/N); c=mix(rest[0],up[0],u); a=lerp(rest[1],up[1],u)
        s.g(f'h{i}','opacity="0"' if i<N else ''); e=handset(s,c,a)
        s.el('t',coil(s,(482,318),e,12,6,lerp(10,26,u))); s.end()
    s.end()
    s.g('rg','opacity="0"'); s.el('t',s.curve([(456,236),(446,250),(450,266)],.2)+s.curve([(440,226),(426,250),(432,276)],.2)+s.curve([(630,236),(640,250),(636,266)],.2)+s.curve([(646,226),(660,250),(654,276)],.2)); s.end()
    s.g('hi'); s.text(600,62,'hello?',32); s.end()
    def pose(t):
        if t<1.4: return N
        if t<1.8: return round(N*(1-ei((t-1.4)/.4)))
        if t<4.4: return 0
        if t<5.0: return round(N*(t-4.4)/.6)
        return N
    for i in range(N+1): s.bake(f'h{i}',lambda t,i=i:f"opacity:{int(pose(t)==i)}")
    s.bake('ph',lambda t:tr(0,0,(3 if int(t*7.5)%2 else -3) if 2.6<=t<4.4 and (t-2.6)%.9<.6 else 0),'50% 100%')
    s.bake('rg',lambda t:f"opacity:{int(2.6<=t<4.4 and (t-2.6)%.9<.6)}")
    s.bake('hi',lambda t:f"opacity:{int(t<1.4 or t>=5.1)}")
    s.save()

def ivy():
    s=Sketch('ivy-slack-agent','iv','A question drops a level until someone can take it',
      'A question mark slides along three sloping shelves called intents, notes and a model. Each shelf has holes cut in known shapes, and the question fits none of them, so it drops off the end to the next. It ends in an in-tray on a desk beside a steaming mug.',8,seed=12)
    shelves=[((150,96),(400,108),[(238,'o'),(312,'s')]),((440,170),(180,186),[(360,'v'),(268,'o')]),((140,252),(430,266),[(236,'s'),(334,'v')])]
    def yat(sh,x):
        (a,b,_)=sh; return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]))
    for sh in shelves:
        a,b,ns=sh; lo,hi=sorted([a,b]); top=[lo]
        for x,k in sorted(ns):
            y=yat(sh,x)
            if k=='o': top+=[(x-10,y)]+[(x-10*math.cos(q),y+10*math.sin(q)) for q in [i*math.pi/6 for i in range(1,6)]]+[(x+10,y)]
            elif k=='s': top+=[(x-9,y),(x-9,y+11),(x+9,y+11),(x+9,y)]
            else: top+=[(x-11,y),(x,y+12),(x+11,y)]
        top+=[hi]
        s.el('w','M'+'L'.join(f"{n(x)} {n(y)}" for x,y in s.pts(top,.3))+f"L{n(hi[0])} {n(hi[1]+14)}L{n(lo[0])} {n(lo[1]+14)}Z")
    s.text(140,112,'intents',30,'','end',rot=3)
    s.text(452,190,'notes',30,'','start',rot=-3)
    s.text(130,270,'a model',30,'','end',rot=3)
    tray=[(458,316),(568,316),(560,340),(466,340)]
    s.el('w',s.fillpoly(tray)); s.el('k',s.poly(tray,3,.3)); s.el('t',s.line((462,328),(564,328),0,.2))
    s.el('k',s.line((420,341),(668,342),0,.4))
    s.el('w',s.cr(s.pts([(600,300),(634,300),(632,340),(602,340)],.3),True)); s.el('k',s.curve([(633,310),(648,314),(646,328),(632,332)],.3))
    s.el('m',s.curve([(610,292),(605,280),(613,268),(608,256)],.5)+s.curve([(624,292),(619,278),(627,266),(622,252)],.5))
    def path(t):
        K=[]
        def slide(sh,x0,x1,t0,t1):
            xs=sorted([x for x,_ in sh[2]],reverse=x1<x0); pts=[x0]+xs+[x1]; ts=[t0]
            step=(t1-t0)/(len(pts)-1)
            for i in range(1,len(pts)):
                a=ts[-1]; last=i==len(pts)-1
                K.append(('m',sh,pts[i-1],pts[i],a,a+step*(1 if last else .62)))
                if not last: K.append(('p',sh,pts[i],pts[i],a+step*.62,a+step))
                ts.append(a+step)
        slide(shelves[0],170,400,1.7,3.1); K.append(('f',(400,108),(420,yat(shelves[1],420)),3.1,3.45))
        slide(shelves[1],420,180,3.45,4.75); K.append(('f',(180,186),(160,yat(shelves[2],160)),4.75,5.1))
        slide(shelves[2],160,430,5.1,6.3); K.append(('f',(430,266),(512,334),6.3,6.7))
        for k in K:
            if k[-2]<=t<k[-1]:
                u=(t-k[-2])/(k[-1]-k[-2])
                if k[0]=='m': x=lerp(k[2],k[3],eio(u)); return x,yat(k[1],x),0
                if k[0]=='p': return k[2],yat(k[1],k[2]),7*math.sin(u*2*math.pi)
                return lerp(k[1][0],k[2][0],u),lerp(k[1][1],k[2][1],ei(u))-14*math.sin(math.pi*u)*(1-u),0
        return 512,334,0
    tr_=[path(1.7+i*.1)[:2] for i in range(50)]
    s.el('md',s.cr([(x,y-24) for x,y in tr_]))
    F=(512,334)
    s.g('q'); s.el('a',s.cr([(F[0]-12,F[1]-38),(F[0]-9,F[1]-50),(F[0]+2,F[1]-54),(F[0]+12,F[1]-48),(F[0]+12,F[1]-37),(F[0]+3,F[1]-28),(F[0],F[1]-22),(F[0],F[1]-14)]),'w8')
    s.el('af',s.circ((F[0],F[1]-4),4,open=False,w=.1)); s.end()
    s.xcss=['.iv-w8{stroke-width:7}']
    def qf(t):
        if t<1.2: return tr()+';opacity:1'
        if t<1.5: return tr()+f';opacity:{round(1-seg(t,1.2,1.4,lambda x:x),2):g}'
        x,y,r=path(max(t,1.7)); return tr(x-F[0],y-F[1],r)+f';opacity:{round(seg(t,1.5,1.7,lambda x:x),2):g}'
    s.bake('q',qf,'50% 100%')
    s.save()

def crm():
    s=Sketch('ask-the-crm','ac','A number with no slot does not get through',
      'Coins stamped with numbers roll down a rail. Under the rail are three trapdoors, one for each number in the data, and each coin has dropped through its own door into a tube. The last coin, stamped 41, has no door. It rolled past every one and is stopped at the end of the rail.',7.5,seed=14)
    A,B=(60,104),(570,176); r=17
    ang=math.degrees(math.atan2(B[1]-A[1],B[0]-A[0]))
    ry=lambda x:lerp(A[1],B[1],(x-A[0])/(B[0]-A[0]))
    doors=[(200,'12'),(320,'250'),(440,'7')]; hw=22
    xs=[A[0]]
    for x,_ in doors: xs+=[x-hw,x+hw]
    xs+=[B[0]]
    s.el('k',''.join(s.line((xs[i],ry(xs[i])),(xs[i+1],ry(xs[i+1])),0,.3) for i in range(0,len(xs),2)))
    s.el('s',s.fillpoly([(B[0]-2,ry(B[0])+2),(B[0]+12,ry(B[0])+2),(B[0]+12,ry(B[0])-30),(B[0]-2,ry(B[0])-28)]))
    nx,ny=math.sin(math.radians(ang)),-math.cos(math.radians(ang))
    on=lambda x:(x+nx*r,ry(x)+ny*r)
    bot=346
    for i,(x,v) in enumerate(doors):
        y=ry(x); s.el('t',s.line((x-hw+1,y+4),(x-hw+1,bot),0,.3)+s.line((x+hw-1,y+4),(x+hw-1,bot),0,.3)+s.line((x-hw-4,bot),(x+hw+4,bot),0,.2))
        s.text(x,y-30,v,20,'','middle','xn')
        s.g(f'f{i}'); s.el('k',s.line((x-hw,y),(x+hw,ry(x+hw)),0,0)); s.end()
    s.text(320,374,'in the data',30)
    def coin(cls,c,v,hot=False):
        s.g(cls); s.el('af' if hot else 'w',s.circ(c,r,open=False,w=.2)); s.text(c[0],c[1]+5.5,v,15 if len(v)<3 else 13,'','middle','xnb' if hot else 'xn'); s.end()
    S0=on(A[0]+r)
    def roll(x0,x1,t0,t1,t):
        u=seg(t,t0,t1,lambda q:q*q*(1.6-.6*q)); x=lerp(x0,x1,u); D=x1-x0; turns=round(D/(2*math.pi*r))
        return x,360*turns*(x-x0)/D if D else 0
    plan=[(1.6,2.2),(2.4,3.3),(3.3,4.5)]
    for i,(x,v) in enumerate(doors):
        F=(x,bot-r-2); t0,t1=plan[i]
        def f(t,x=x,F=F,t0=t0,t1=t1):
            if t<1.2: return tr()+';opacity:1'
            if t<1.5: return tr()+f';opacity:{round(1-seg(t,1.2,1.4,lambda q:q),2):g}'
            if t<t0: return tr(S0[0]-F[0],S0[1]-F[1])+';opacity:0'
            if t<t1:
                px,a=roll(S0[0],x,t0,t1,t); p=on(px); return tr(p[0]-F[0],p[1]-F[1],a)+';opacity:1'
            if t<t1+.4:
                p=on(x); u=ei((t-t1)/.4); return tr(lerp(p[0],F[0],u)-F[0],lerp(p[1],F[1],u)-F[1])+';opacity:1'
            return tr()+';opacity:1'
        s.bake(f'c{i}',f,'center')
        s.bake(f'f{i}',lambda t,t1=t1:tr(0,0,70*(seg(t,t1-.06,t1+.02)-seg(t,t1+.35,t1+.55))),f'{n(x-hw)}px {n(ry(x-hw))}px')
    E=on(B[0]-2-r); t0,t1=4.6,5.9
    def f41(t):
        if t<1.2: return tr()+';opacity:1'
        if t<1.5: return tr()+f';opacity:{round(1-seg(t,1.2,1.4,lambda q:q),2):g}'
        if t<t0: return tr(S0[0]-E[0],S0[1]-E[1])+';opacity:0'
        if t<t1:
            px,a=roll(S0[0],B[0]-2-r,t0,t1,t); p=on(px); return tr(p[0]-E[0],p[1]-E[1],a)+';opacity:1'
        b=8*math.sin(math.pi*seg(t,t1,t1+.3,lambda q:q)); p=on(B[0]-2-r-b); return tr(p[0]-E[0],p[1]-E[1],-math.degrees(b/r))+';opacity:1'
    for i,(x,v) in enumerate(doors): coin(f'c{i}',(x,bot-r-2),v)
    coin('c41',E,'41',True); s.bake('c41',f41,'center')
    s.g('no'); s.text(560,226,'not in it',30,'','middle','xa',rot=-4); s.end()
    s.bake('no',lambda t:f"opacity:{int(t<1.2 or t>=6.3)}")
    s.save()

if __name__=='__main__':
    habita(); outbound(); ivy(); crm()
