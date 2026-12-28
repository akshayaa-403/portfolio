from ioc_common import *

def ob2():
    s=Sketch('outbound-pipeline-2','ob2','The calls piled up and the chart said zero',
      'A pile of call slips grows on a desk, one slip per batch of calls. Beside it, a chart on a clipboard titled completed draws a neat, flat bar at zero for every batch. The zero was a bug, and the chart drew it anyway.',8,seed=62)
    G=334
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    N=8; T=[1.8+.48*i for i in range(N)]
    for i in range(N):
        y=G-14-13*i; dx=s.r.uniform(-7,7)
        Q=s.pts([(80+dx,y),(206+dx,y-8),(240+dx,y+9),(114+dx,y+17)],.4)
        s.g(f'sl{i}'); s.el('wt',s.fillpoly(Q)+s.poly(Q,1.5,.2))
        h=handset_pts((160+dx,y+4),.3,-8); s.el('s',s.cr(h,True)); s.end()
        def f(t,i=i):
            if t<1.3: return tr()+';opacity:1'
            if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
            if t<T[i]: return tr(0,-140)+';opacity:0'
            if t<T[i]+.3: return tr(0,-140*(1-ei((t-T[i])/.3)))+';opacity:1'
            if t<T[i]+.45: q=1-(t-T[i]-.3)/.15; return tr(0,0,0,1+.08*q,1-.3*q)+';opacity:1'
            return tr()+';opacity:1'
        s.bake(f'sl{i}',f,'50% 100%')
    s.text(160,372,'calls',30)
    B=s.pts([(372,62),(624,60),(626,330),(370,332)],.4)
    s.el('w',s.fillpoly(B)); s.el('k',s.poly(B,3,.3))
    s.el('wt',s.fillpoly([(388,84),(608,82),(609,316),(389,317)])+s.poly([(388,84),(608,82),(609,316),(389,317)],1,.2))
    s.el('s',s.fillpoly(s.pts([(462,50),(534,50),(530,76),(466,76)],.3)))
    s.text(498,124,'completed',30)
    s.el('md',s.line((424,186),(592,186),0,.3)+s.line((424,236),(592,236),0,.3))
    s.el('k',s.line((420,144),(420,286),0,.3)+s.line((420,286),(596,287),0,.3))
    s.text(406,294,'0',30,'','end','xa')
    for i in range(N):
        x=432+20*i
        s.g(f'z{i}'); s.el('af',s.fillpoly([(x,281),(x+14,281),(x+14,286),(x,286)])); s.end()
        s.bake(f'z{i}',lambda t,i=i:f"opacity:{1 if t<1.3 else (round(1-seg(t,1.3,1.55,lin),2) if t<1.6 else int(t>=T[i]+.3))}")
    s.save()

def ob3():
    s=Sketch('outbound-pipeline-3','ob3','The rewrite asks before it pitches',
      'Two call scripts side by side. The first, marked before, is a long list of lines with its one question at the very bottom. The rewrite, marked after, opens with a coloured question, leaves a dotted gap to listen, asks one more and only then makes a short offer.',7.5,seed=63)
    def sheet(x0,a):
        c=(x0+105,200); P=s.pts([rot(p,a,c) for p in [(x0,70),(x0+210,70),(x0+210,330),(x0,330)]],.4)
        s.el('w',s.fillpoly(P)); s.el('k',s.poly(P,3,.3)); return lambda p:rot(p,a,c)
    RL=sheet(92,-2); RR=sheet(386,2)
    s.text(196,50,'before',30); s.text(492,50,'after',30)
    T=lambda k:(1.8+.42*k,1.8+.42*k+.34)
    def row_line(R,x0,y,w,k,cls,style='t'):
        pts=[R((x,y+3*math.sin(x/6.3+k))) for x in range(int(x0),int(x0+w)+1,6)]
        drawon(s,cls,s.cr(pts),style,*T(k),1.3,1.6)
    def row_q(R,x0,y,k,cls,hot):
        sc=.8 if hot else .62; bx,by=x0+10,y+12
        P=[R((bx+px*sc,by+py*sc)) for px,py in [(-12,-38),(-9,-50),(2,-54),(12,-48),(12,-37),(3,-28),(0,-22),(0,-14)]]
        drawon(s,cls,s.cr(P),'a' if hot else 'k',*T(k),1.3,1.6)
        s.g(cls+'d'); s.el('af' if hot else 's',s.circ(R((bx,by-4*sc)),3*sc/.62,open=False,w=.1)); s.end()
        s.show(cls+'d',(0,1.3),(T(k)[1],99))
    Y=lambda k:112+32*k
    widths=[150,168,120,160,140,96]
    for k,w in enumerate(widths):
        if k>0: s.g(f'bl{k}'); s.el('s',s.circ(RL((120,Y(k))),2.4,open=False,w=.1)); s.end(); s.show(f'bl{k}',(0,1.3),(T(k)[0],99))
        row_line(RL,118 if k==0 else 132,Y(k),w,k,f'L{k}')
    row_q(RL,118,Y(6),6,'Lq',False)
    row_q(RR,412,Y(0)+4,0,'Rq0',True)
    for k in(1,3):
        s.g(f'Rd{k}'); s.el('md',s.cr([RR((x,Y(k)+3*math.sin(x/7))) for x in range(440,560,8)])); s.end()
        s.show(f'Rd{k}',(0,1.3),(T(k)[0],99))
    row_q(RR,412,Y(2),2,'Rq2',False)
    row_line(RR,412,Y(4),96,4,'R4')
    s.save()

def ob4():
    s=Sketch('outbound-pipeline-4','ob4','Anything with an @ looked like an email, even a logo',
      'A horseshoe magnet hangs over a web page lying on the floor. It has picked up an envelope. A dotted line shows where a small framed picture, the logo file named logo@2x.png, was lifted too and then dropped into a wire bin.',8,seed=64)
    G=354; D=150
    s.el('k',s.line((40,G),(660,G+1),0,.5))
    pg=s.pts([(150,316),(430,308),(446,350),(160,352)],.4)
    s.el('w',s.fillpoly(pg)); s.el('k',s.poly(pg,3,.3))
    s.el('m',s.line((176,330),(250,328),0,.3)+s.line((394,320),(426,319),0,.3)+s.line((180,342),(230,341),0,.3))
    BK=[(498,248),(604,248),(588,350),(514,350)]
    pc=(552,256); pa=14
    s.g('pic')
    F=place([(-28,-22),(28,-22),(28,22),(-28,22)],pc,pa)
    s.el('b',s.fillpoly(F)); s.el('a',s.poly(s.pts(F,.3),2,.2))
    s.el('af',s.fillpoly(place([(-18,12),(-6,-6),(2,4),(10,-10),(19,12)],pc,pa)))
    s.end()
    s.el('k',s.line(BK[0],BK[1],2,.3)+s.line(BK[1],BK[2],0,.3)+s.line(BK[2],BK[3],0,.3)+s.line(BK[3],BK[0],0,.3))
    s.el('t',''.join(s.line(mix(BK[0],BK[1],u),mix(BK[3],BK[2],u),0,.2) for u in(.2,.4,.6,.8))+s.line(mix(BK[0],BK[3],.5),mix(BK[1],BK[2],.5),0,.2))
    s.g('lb'); s.text(486,240,'logo@2x.png',17,'','end','xn'); s.end()
    att=(340,174)
    def M(t):
        if t<1.6: return 0
        if t<2.3: return D*seg(t,1.6,2.3)
        if t<2.5: return D
        if t<3.3: return D*(1-seg(t,2.5,3.3))
        return 0
    arc=lambda u:(lerp(att[0],pc[0],u),lerp(att[1],pc[1],u)-60*math.sin(math.pi*u))
    s.g('tc'); s.el('md',s.cr([arc(u) for u in [i/12 for i in range(1,12)]])); s.end()
    s.g('mg')
    s.el('k',s.line((300,-300),(300,46),0,0))
    U=[(245,150)]+[(300-55*math.cos(q),100-55*math.sin(q)) for q in [i*math.pi/10 for i in range(11)]]+[(355,150),(325,150)]+[(300+25*math.cos(q),102-25*math.sin(q)) for q in [i*math.pi/8 for i in range(9)]]+[(275,150)]
    s.el('w',s.fillpoly(s.pts(U,.3))); s.el('k',s.poly(s.pts(U,.3),1,.2))
    s.el('s',s.fillpoly([(245,136),(275,136),(275,150),(245,150)])+s.fillpoly([(325,136),(355,136),(355,150),(325,150)]))
    s.g('en')
    E=s.pts([(226,152),(292,152),(292,194),(226,194)],.4)
    s.el('w',s.fillpoly(E)); s.el('k',s.poly(E,2,.2)); s.el('t',s.cr([(228,154),(259,178),(290,154)]))
    s.end()
    s.end()
    s.text(420,92,'anything with an @',28,'','start',rot=-3)
    s.bake('mg',lambda t:tr(0,M(t)))
    s.bake('en',lambda t:tr()+(f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}' if 1.3<=t<1.6 else (f';opacity:{round(seg(t,1.6,1.8,lin),2):g}' if 1.6<=t<2.35 else ';opacity:1')))
    def pf(t):
        if t<1.3: return tr()+';opacity:1'
        if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
        if t<2.35: return pose(pc,pa,(att[0],att[1]+D),0,f';opacity:{round(seg(t,1.6,1.8,lin),2):g}')
        if t<4.3: return pose(pc,pa,(att[0],att[1]+M(t)),0,';opacity:1')
        if t<4.7: return pose(pc,pa,att,7*math.sin((t-4.3)*30)*(t-4.3)/.4,';opacity:1')
        if t<5.2:
            u=(t-4.7)/.5; x,_=arc(eio(u)); y=lerp(att[1],pc[1],ei(u))-60*math.sin(math.pi*u)*(1-u)
            return pose(pc,pa,(x,y),pa*u+40*math.sin(math.pi*u),';opacity:1')
        if t<5.4: q=1-(t-5.2)/.2; return pose(pc,pa,(pc[0],pc[1]+4*q),pa,';opacity:1')
        return tr()+';opacity:1'
    s.bake('pic',pf,f'{pc[0]}px {pc[1]}px')
    s.bake('tc',lambda t:f"opacity:{int(t<1.3 or t>=5.4)}")
    s.bake('lb',lambda t:f"opacity:{int(t<1.3 or t>=5.4)}")
    s.save()

def ob5():
    s=Sketch('outbound-pipeline-5','ob5','The direct line was two pages past the listing',
      'A flip pad of three pages: the listing, the home page and the contact page. Each page gives one line to a lead card beside it: a front desk number, an email, and from the contact page a coloured direct number. The pad is open at the contact page.',8,seed=65)
    X0,Y0,W,H=100,100,230,232
    back=s.pts([(X0+6,Y0+4),(X0+W+6,Y0+4),(X0+W+6,Y0+H+6),(X0+6,Y0+H+6)],.3)
    s.el('s',s.fillpoly(back))
    rows=[(132,262,'ph'),(132,262,'at'),(132,262,'ph')]
    names=['listing','home page','contact page']
    for k in (2,1,0):
        s.g(f'pg{k}')
        P=s.pts([(X0,Y0),(X0+W,Y0),(X0+W,Y0+H),(X0,Y0+H)],.4)
        s.el('w',s.fillpoly(P)); s.el('k',s.poly(P,2,.3))
        s.text(X0+20,Y0+46,names[k],30,'','start')
        for j in range(3 if k<2 else 2):
            s.el('m',s.line((X0+22,Y0+80+22*j),(X0+W-30-s.r.uniform(0,60),Y0+80+22*j),0,.3))
        hot=k==2; y=Y0+H-50
        if rows[k][2]=='ph': s.el('af' if hot else 's',s.cr(handset_pts((X0+40,y),.26),True))
        else: s.text(X0+40,y+8,'@',26,'','middle','xn')
        s.el('a' if hot else 'k',s.curve([(X0+64+i*12,y+3*math.sin(i*1.3)) for i in range(10)],.4))
        s.end()
    for i in range(9): s.el('k',s.circ((X0+20+24*i,Y0),6,9,w=.2))
    for k in(0,1):
        s.g(f'st{k}'); Q=[(X0+8+6*k,Y0-6),(X0+W-8+6*k,Y0-6),(X0+W-14+6*k,Y0-20-8*k),(X0+14+6*k,Y0-20-8*k)]
        s.el('wt',s.fillpoly(Q)+s.poly(Q,1,.2)); s.end()
    C=s.pts([(410,118),(624,124),(620,292),(406,286)],.4)
    s.el('w',s.fillpoly(C)); s.el('k',s.poly(C,3,.3)); s.el('t',s.line((412,148),(622,153),0,.3))
    ry=[186,226,266]
    for j,y in enumerate(ry): s.el('md',s.line((470,y+2),(600,y+4),0,.3))
    src=(X0+40,Y0+H-50)
    for j,y in enumerate(ry):
        s.g(f'r{j}'); hot=j==2; c=(442,y)
        if j!=1: s.el('af' if hot else 's',s.cr(handset_pts(c,.26),True))
        else: s.text(c[0],c[1]+8,'@',26,'','middle','xn')
        s.el('a' if hot else 'k',s.curve([(466+i*13,y+3*math.sin(i*1.3+j)) for i in range(10)],.4))
        s.end()
    TF=[1.9,3.3,4.7]
    for j,y in enumerate(ry):
        dx,dy=src[0]-442,src[1]-y
        def f(t,j=j,dx=dx,dy=dy):
            a=TF[j]
            if t<1.3: return tr()+';opacity:1'
            if t<1.6: return tr()+f';opacity:{round(1-seg(t,1.3,1.55,lin),2):g}'
            if t<a: return tr(dx,dy)+';opacity:0'
            if t<a+.6: u=seg(t,a,a+.6); return tr(dx*(1-u),dy*(1-u)-50*math.sin(math.pi*u))+';opacity:1'
            return tr()+';opacity:1'
        s.bake(f'r{j}',f)
    for k in(0,1):
        a=2.7+1.4*k
        def pf(t,a=a):
            if t<1.6: return tr(0,0,0,1,.02)+';opacity:0'
            if t<a: return tr()+f';opacity:{round(seg(t,1.6,1.8,lin),2):g}'
            if t<a+.4: return tr(0,0,0,1,max(.02,1-ei((t-a)/.4)))+';opacity:1'
            return tr(0,0,0,1,.02)+';opacity:0'
        s.bake(f'pg{k}',pf,f'{X0+W/2}px {Y0}px')
        s.bake(f'st{k}',lambda t,a=a:f"opacity:{int(t<1.6 or t>=a+.4)}")
    for k in(0,1): s.body=[b.replace(f'class="ob5-pg{k}"',f'class="ob5-pg{k}" opacity="0"') for b in s.body]
    s.save()

if __name__=='__main__':
    ob2(); ob3(); ob4(); ob5()
