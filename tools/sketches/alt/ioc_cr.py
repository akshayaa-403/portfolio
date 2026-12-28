from ioc_common import *

def ltag(x,y,W=50,H=66):
    return [(x-W/2+9,y-10),(x+W/2-9,y-10),(x+W/2,y),(x+W/2,y+H-10),(x-W/2,y+H-10),(x-W/2,y)]

def cr2():
    s=Sketch('ask-the-crm-2','cr2','A real number under the wrong label still passes',
      'A summary slip reads “we won 34”. On the wall, tags hang on labelled hooks; the hook labelled won holds a different tag, and the tag reading 34 hangs on another hook. A magnifying glass has found that 34 and a coloured tick on the slip says it passes.',7.5,seed=72)
    C=(170,236); A=-4
    sl=s.pts([rot(p,A,C) for p in [(60,170),(284,170),(284,304),(60,304)]],.4)
    s.el('w',s.fillpoly(sl)); s.el('k',s.poly(sl,3,.3))
    s.el('m',s.line(rot((80,200),A,C),rot((250,200),A,C),0,.3)+s.line(rot((80,280),A,C),rot((196,280),A,C),0,.3))
    s.text(82,250,'we won 34',24,'','start','xn',rot=A)
    n34=rot((82+7.5*14.4,242),A,(82,250))
    s.el('k',s.line((330,72),(652,73),0,.4))
    HX=[372,452,532,612]
    for i,x in enumerate(HX):
        if i==1: s.text(x,58,'won',20,'','middle','xn')
        else: s.el('m',s.line((x-18,52),(x+14+s.j(3),52),0,.6))
        s.el('k',s.cr([(x,73),(x,94),(x+5,100),(x+11,94)]))
        s.el('t',s.line((x+2,98),(x,112),0,0))
        T=s.pts(ltag(x,118),.4); s.el('wt',s.fillpoly(T)+s.poly(T,1,.2)); s.el('s',s.circ((x,112),2.4,open=False,w=0))
        if i==2: s.text(x,156,'34',24,'','middle','xn')
        else: s.el('m',s.line((x-12,146),(x+12,147),0,.6)+s.line((x-10,160),(x+8,160),0,.6))
    L=(532,150)
    s.g('tc'); s.el('md',s.cr([(lerp(n34[0],L[0],u),lerp(n34[1],L[1],u)-110*math.sin(math.pi*u)) for u in [i/14 for i in range(1,14)]])); s.end()
    s.g('ln'); s.el('k',s.circ(L,30,open=False,w=.3),'','style="stroke-width:3.4"')
    s.el('dk',s.line((L[0]+22,L[1]+22),(L[0]+50,L[1]+52),0,0),'','style="stroke-width:9"'); s.end()
    tk=[rot(p,A,C) for p in [(226,240),(236,252),(258,224)]]
    drawon(s,'tk',s.cr(tk),'a',4.9,5.25,1.3,1.5,' style="stroke-width:4"')
    s.g('ps'); s.text(214,342,'passes',32,'','middle','xa',rot=-4); s.end()
    s.show('ps',(0,1.3),(5.3,99))
    s.bake('tc',lambda t:f"opacity:{int(t<1.3 or t>=5.3)}")
    stops=[(1.3,n34),(1.8,n34),(2.1,n34),(2.9,(372,150)),(3.2,(372,150)),(3.6,(452,150)),(4.1,(452,150)),(4.5,L)]
    def lf(t):
        if t<1.3: p=L
        elif t<1.8: p=mix(L,n34,seg(t,1.3,1.8))
        elif t>=4.5: b=math.exp(-8*(t-4.5))*math.sin((t-4.5)*22)*4; p=(L[0],L[1]-b)
        else:
            for (a,pa),(b_,pb) in zip(stops,stops[1:]):
                if a<=t<b_:
                    u=seg(t,a,b_); p=mix(pa,pb,u)
                    if pa==n34 and pb!=n34: p=(p[0],p[1]-110*math.sin(math.pi*u)*0)
                    break
        return tr(p[0]-L[0],p[1]-L[1])
    s.bake('ln',lf)
    s.save()

def teapot(s,c,a,sc=1.45):
    Z=lambda P:place([(x*sc,y*sc) for x,y in P],c,a)
    body=[(46*math.cos(q),4+30*math.sin(q)) for q in [i*math.pi/9 for i in range(18)]]
    s.el('k',s.cr(s.pts(Z([(-40,-8),(-60,-12),(-64,8),(-44,20)]),.3)),'','style="stroke-width:5"')
    s.el('w',s.cr(s.pts(Z([(38,4),(58,-8),(74,-24),(70,-26),(52,-12),(36,-6)]),.3),True))
    s.el('w',s.cr(s.pts(Z(body),.4),True))
    s.el('w',s.cr(s.pts(Z([(-22,-22),(0,-34),(22,-22)]),.2))+'Z')
    s.el('s',s.circ(Z([(0,-38)])[0],6,open=False,w=.1))

def cr3():
    s=Sketch('ask-the-crm-3','cr3','When the free tier runs dry, the empty cups wait for tomorrow',
      'A teapot marked 500 a day pours along a row of eight cups and runs dry over the sixth, with a last drip. The empty cups are not marked wrong; a coloured dotted bracket under them says tomorrow, and a moon hangs above.',8,seed=73)
    G=330; X=[150+58*k for k in range(8)]
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    cup=lambda x:[(x-18,296),(x+18,296),(x+13,G),(x-13,G)]
    lvl=lambda x,top:[(x-16.5,top),(x+16.5,top),(x+13,G-2),(x-13,G-2)]
    for k,x in enumerate(X):
        Q=s.pts(cup(x),.3)
        s.el('w',s.fillpoly(Q)); s.el('k',s.poly(Q,1.5,.2)); s.el('t',s.cr([(x+17,302),(x+26,306),(x+24,318),(x+15,322)]))
        if k<5: s.el('t',s.hatch(lvl(x,303),-50,6,1))
        if k==5:
            s.g('p6'); s.el('t',s.hatch(lvl(x,322),-50,6,1)); s.end()
        if k>=5:
            s.g(f'f{k}','opacity="0"'); s.el('t',s.hatch(lvl(x,303),-50,6,1)); s.end()
    ak=38; SC=1.45; tipL=(74*SC,-24*SC)
    def ctr(x,a,dy=0): tp=rot(tipL,a); return (x-tp[0],254-tp[1]+dy)
    Ck=ctr(X[5],ak)
    s.g('pt'); teapot(s,Ck,ak); s.text(Ck[0],Ck[1]+12,'500 a day',26,'','middle','x',rot=ak); s.end()
    for k in range(5,8):
        s.g(f'sm{k}','opacity="0"'); s.el('t',s.line((X[k],258),(X[k]+1,300),0,.3)); s.end()
    s.g('dp'); s.el('s',s.cr([(X[5],262),(X[5]+4,270),(X[5],274),(X[5]-4,270)],True)); s.end()
    s.g('mn'); s.el('s',"M606 44C596 52 596 70 608 76C592 80 580 68 582 56C584 46 596 40 606 44Z"); s.end()
    s.g('sn','opacity="0"'); c=(596,60); s.el('t',s.circ(c,10,open=False,w=.2)+''.join(s.line((c[0]+14*math.cos(q),c[1]+14*math.sin(q)),(c[0]+20*math.cos(q),c[1]+20*math.sin(q)),0,0) for q in [i*math.pi/4 for i in range(8)])); s.end()
    s.g('st','opacity="0"'); s.el('m',s.curve([(Ck[0]-6,200),(Ck[0]-12,186),(Ck[0]-4,172),(Ck[0]-10,158)],.4)+s.curve([(Ck[0]+10,200),(Ck[0]+4,184),(Ck[0]+12,170)],.4)); s.end()
    s.g('tm'); s.el('da',s.line((X[5]-22,346),(X[7]+22,347),0,.3)); s.text((X[5]+X[7])/2,374,'tomorrow',30,'','middle','xa'); s.end()
    P0=[2.3+.7*j for j in range(3)]
    def potstate(t):
        up=(Ck[0],196)
        if t<1.6: return Ck,ak
        if t<2.0: u=seg(t,1.6,2.0); return mix(Ck,up,u),lerp(ak,0,u)
        if t<2.3: u=seg(t,2.0,2.3); return mix(up,ctr(X[5],ak),u),lerp(0,ak,u)
        for j in range(3):
            a=P0[j]
            if t<a+.45: return ctr(X[5+j],ak),ak
            if j<2 and t<a+.7:
                u=seg(t,a+.45,a+.7); return mix(ctr(X[5+j],ak),ctr(X[6+j],ak),u),ak-14*math.sin(math.pi*u)
        e=ctr(X[7],ak); upE=(e[0],196)
        if t<4.5: return e,ak
        if t<4.9: u=seg(t,4.5,4.9); return mix(e,upE,u),lerp(ak,0,u)
        if t<5.7: return upE,0
        return Ck,ak
    def pf(t):
        c,a=potstate(t); op=1 if not 5.7<=t<6.0 else round(abs(1-2*seg(t,5.7,6.0,lin)),2)
        return pose(Ck,ak,c,a,f';opacity:{op:g}')
    s.bake('pt',pf,f'{n(Ck[0])}px {n(Ck[1])}px')
    for j,k in enumerate(range(5,8)):
        a=P0[j]
        s.show(f'sm{k}',(a,a+.45))
        def ff(t,a=a):
            if t<a or t>=6.0: return tr(0,0,0,1,.01)+';opacity:0'
            if t<a+.45: return tr(0,0,0,1,max(.01,seg(t,a,a+.45,lin)))+';opacity:1'
            if t<5.7: return tr()+';opacity:1'
            return tr()+f';opacity:{round(1-seg(t,5.7,5.95,lin),2):g}'
        s.bake(f'f{k}',ff,'50% 100%')
    s.bake('p6',lambda t:f"opacity:{int(t<P0[0]+.1 or t>=5.85)}")
    s.show('dp',(0,1.3),(6.0,99))
    s.show('tm',(0,1.3),(6.0,99))
    s.show('mn',(0,1.45),(5.85,99))
    s.show('sn',(1.45,5.85))
    s.show('st',(1.8,2.4))
    s.save()

def cr4():
    s=Sketch('ask-the-crm-4','cr4','Light can get in to read the ledger, a pencil cannot',
      'An open ledger lies inside a glass case on a table. A desk lamp shines a coloured beam through the glass onto its pages. A pencil above the case has tried to write in it and bounced off the lid, leaving small marks where it struck.',7.5,seed=74)
    G=330
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    lp=[(350,244),(430,258),(430,318),(350,304)]; rp=[(430,258),(510,244),(510,304),(430,318)]
    for P in(lp,rp):
        Q=s.pts(P,.3); s.el('w',s.fillpoly(Q)); s.el('k',s.poly(Q,1.5,.2))
    s.el('m',''.join(s.line((358,262+12*j),(420,274+12*j),0,.3) for j in range(3))+''.join(s.line((440,274+12*j),(500,262+12*j),0,.3) for j in range(3)))
    s.g('bm'); beam=[(266,186),(292,166),(508,250),(424,322)]
    s.el('at',s.hatch(beam,-28,7,2,.3)); s.end()
    s.el('t',s.poly([(300,150),(560,150),(560,G),(300,G)],2,.3))
    s.el('t',s.line((300,150),(330,124),1,.2)+s.line((560,150),(590,124),1,.2)+s.line((330,124),(590,124),1,.2)+s.line((590,124),(590,304),1,.2)+s.line((590,304),(560,G),0,.2))
    s.el('m',s.line((322,200),(346,174),0,.2)+s.line((330,214),(362,180),0,.2)+s.line((520,300),(540,278),0,.2))
    s.el('w',s.fillpoly([(112,320),(188,320),(192,G),(108,G)])); s.el('k',s.poly([(112,320),(188,320),(192,G),(108,G)],1,.2))
    s.el('k',s.line((150,320),(196,214),0,.3)+s.line((196,214),(252,160),0,.3))
    s.el('s',s.circ((196,214),5,open=False,w=0))
    sh=[(232,132),(262,118),(298,172),(258,190)]
    s.el('w',s.fillpoly(s.pts(sh,.3))); s.el('k',s.poly(s.pts(sh,.3),1,.2))
    tip=(570,98); ang=-38
    d=(math.cos(math.radians(ang)),math.sin(math.radians(ang))); m=(-d[1],d[0])
    P=lambda u,v:(tip[0]+u*d[0]+v*m[0],tip[1]+u*d[1]+v*m[1])
    s.g('pc')
    s.el('w',s.fillpoly([P(16,-7),P(96,-7),P(96,7),P(16,7)])); s.el('k',s.poly([P(16,-7),P(96,-7),P(96,7),P(16,7)],1,.2))
    s.el('w',s.fillpoly([P(0,0),P(16,-7),P(16,7)])); s.el('k',s.poly([P(0,0),P(16,-7),P(16,7)],1,.2))
    s.el('s',s.fillpoly([P(0,0),P(6,-2.6),P(6,2.6)]))
    s.el('t',s.line(P(16,0),P(96,0),0,0))
    s.el('w',s.fillpoly([P(96,-7),P(112,-7),P(112,7),P(96,7)])); s.el('k',s.poly([P(96,-7),P(112,-7),P(112,7),P(96,7)],1,.2))
    s.end()
    hit=(540,136); dx,dy=hit[0]-tip[0],hit[1]-tip[1]
    s.g('hm'); s.el('t',''.join(s.line((hit[0]+10*math.cos(q),hit[1]+10*math.sin(q)),(hit[0]+20*math.cos(q),hit[1]+20*math.sin(q)),0,0) for q in(-2.6,-2.0,-1.3))); s.end()
    s.text(445,368,'read only',30)
    def pf(t):
        for a,sp in((2.9,1),(4.5,.7)):
            if a-.4<=t<a: return tr(d[0]*14*seg(t,a-.4,a),d[1]*14*seg(t,a-.4,a))
            if a<=t<a+.22*sp: u=ei((t-a)/(.22*sp)); return tr(lerp(d[0]*14,dx,u),lerp(d[1]*14,dy,u))
            if a+.22*sp<=t<a+.22*sp+.6*sp:
                u=eo((t-a-.22*sp)/(.6*sp)); return tr(dx*(1-u),dy*(1-u),5*math.sin(u*math.pi)*sp)
        return tr()
    s.bake('pc',pf,f'{tip[0]}px {tip[1]}px')
    s.bake('hm',lambda t:f"opacity:{int(t<1.3 or 3.12<=t<3.45 or t>=4.65)}")
    s.bake('bm',lambda t:f"opacity:{0 if 1.3<=t<1.8 else (int(int((t-1.8)*10)%3!=1) if t<2.2 else 1)}")
    s.save()

def cr5():
    s=Sketch('ask-the-crm-5','cr5','Sixty was part of the label, not a result',
      'Five summary cards stand in a rack, each mentioning 60 days. Small coloured flags, the checker’s false alarms, have fallen from the cards onto the table, because the 60 in each card is underlined as part of a label, not a result.',8,seed=75)
    G=330
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    XS=[92+108*k for k in range(5)]
    for k,x in enumerate(XS):
        a=s.r.uniform(-2,2); c=(x+46,250)
        Q=s.pts([rot(p,a,c) for p in [(x,118),(x+92,118),(x+92,300),(x,300)]],.4)
        s.el('w',s.fillpoly(Q)); s.el('k',s.poly(Q,1.5,.2))
        s.el('m',s.line((x+12,146),(x+78-s.r.uniform(0,20),147),0,.3)+s.line((x+12,224),(x+80,225),0,.3)+s.line((x+12,248),(x+64,249),0,.3))
        s.text(x+46,196,'60 days',18,'','middle','xn')
        drawon(s,f'u{k}',s.line((x+8,206),(x+84,207),0,.3),'m',4.3+.1*k,4.65+.1*k,1.3,1.6)
    R=s.pts([(76,290),(624,290),(624,316),(76,316)],.3)
    s.el('w',s.fillpoly(R)); s.el('k',s.poly(R,2,.3)); s.el('t',s.line((84,298),(616,299),0,.2))
    s.el('k',s.line((96,316),(92,G),0,0)+s.line((604,316),(608,G),0,0))
    FL=[(0,0),(0,-56),(0,-56),(34,-46),(0,-36)]
    TS=[1.8+.3*k for k in range(5)]; TF=[5.0+.1*k for k in range(5)]
    s.text(350,82,'a label, not a result',32)
    for k,x in enumerate(XS):
        up=(x+19,190); fa=-58+s.r.uniform(-8,8); fl=(x+76+s.r.uniform(-6,6),348+s.r.uniform(-2,2))
        s.g(f'g{k}')
        s.el('t',s.line(place([FL[0]],fl,fa)[0],place([FL[1]],fl,fa)[0],0,0))
        s.el('af',s.fillpoly(place(FL[2:],fl,fa)))
        s.end()
        def f(t,k=k,up=up,fa=fa,fl=fl):
            a,b=TS[k],TF[k]
            if t<1.3: return tr()+';opacity:1'
            if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
            if t<a: return pose(fl,fa,(up[0],up[1]-30),0,';opacity:0')
            if t<a+.12: return pose(fl,fa,(up[0],up[1]-30*(1-ei((t-a)/.12))),0,';opacity:1')
            if t<b: return pose(fl,fa,up,damp(t-a-.12,8,.3,8) if t<a+.9 else 0,';opacity:1')
            if t<b+.45:
                u=(t-b)/.45; return pose(fl,fa,(lerp(up[0],fl[0],u),lerp(up[1],fl[1],ei(u))),fa*eio(u),';opacity:1')
            if t<b+.6: return pose(fl,fa,(fl[0],fl[1]-5*math.sin(math.pi*(t-b-.45)/.15)),fa,';opacity:1')
            return tr()+';opacity:1'
        s.bake(f'g{k}',f,f'{n(fl[0])}px {n(fl[1])}px')
    s.save()

if __name__=='__main__':
    cr2(); cr3(); cr4(); cr5()
