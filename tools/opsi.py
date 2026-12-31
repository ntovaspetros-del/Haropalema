# Τα υλικά της διεπαφής. Κάθε κομμάτι είναι ανάγλυφο: σχεδιάζεται σαν ύψος, και το φως βγάζει το μέταλλο. Τρέχει από τον φάκελο του παιχνιδιού.
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as EDT, zoom
K=4; rng=np.random.RandomState(1819); TAU=math.tau
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)/255
CH,WAL,BRZ,GLD,SLV,IVO,CRM,IND,TEA=map(hexc,('#151513','#30231C','#806143','#B79A62','#A49F91','#E3D8BC','#76272A','#24364C','#244541'))
class Pen: # σχέδιο σε τετραπλή ανάλυση, επιστρέφει μάσκα
    def __init__(s,w,h): s.w,s.h=w,h; s.im=Image.new('L',(w*K,h*K)); s.d=ImageDraw.Draw(s.im)
    def poly(s,P,f=255): s.d.polygon([(x*K,y*K) for x,y in P],fill=f); return s
    def dot(s,x,y,r,f=255): s.d.ellipse([(x-r)*K,(y-r)*K,(x+r)*K,(y+r)*K],fill=f); return s
    def line(s,P,w0,w1=None,f=255):
        w1=w0 if w1 is None else w1; n=len(P)
        for i in range(n-1):
            (x0,y0),(x1,y1)=P[i],P[i+1]; m=max(1,int(math.hypot(x1-x0,y1-y0)*2))
            for j in range(m+1): t=j/m; w=w0+(w1-w0)*((i+t)/(n-1)); s.dot(x0+(x1-x0)*t,y0+(y1-y0)*t,w/2,f)
        return s
    def rect(s,x0,y0,x1,y1,f=255): s.d.rectangle([x0*K,y0*K,x1*K-1,y1*K-1],fill=f); return s
    def leaf(s,x,y,a,L,w,f=255): # φύλλο με μύτη
        P=[]; c,q=math.cos(a),math.sin(a)
        for i in range(25): t=i/24; P.append((t*L,math.sin(math.pi*t**.75)*w/2))
        for i in range(24,-1,-1): t=i/24; P.append((t*L,-math.sin(math.pi*t**.75)*w/2))
        return s.poly([(x+c*u-q*v,y+q*u+c*v) for u,v in P],f)
    def mask(s): return np.asarray(s.im.resize((s.w,s.h),Image.LANCZOS),float)/255
    def raw(s): return np.asarray(s.im,float)/255
def dome(pen,H,r): # στρογγυλή ράχη: η απόσταση από την άκρη γίνεται ύψος
    m=pen.raw(); d=EDT(m>.5)/K; u=np.clip(d/r,0,1); h=H*np.sqrt(np.clip(1-(1-u)**2,0,1)); return np.asarray(Image.fromarray(h.astype('float32')).resize((pen.w,pen.h),Image.LANCZOS),float)
def fbm(h,w,s,o=4,tile=True):
    out=np.zeros((h,w)); a=1; t=0
    for i in range(o): n=rng.normal(size=(h,w)); n=G(n,s/2**i,mode='wrap' if tile else 'reflect'); out+=a*n/n.std(); t+=a; a*=.55
    return out/t
MET={'silver':(hexc('#1d1a15'),hexc('#938c7b'),hexc('#f0e6cd'),hexc('#3a2f1e')),'brass':(hexc('#24180d'),hexc('#97784a'),hexc('#ecd6a0'),hexc('#3a2a16')),'iron':(hexc('#0b0b0a'),hexc('#34322d'),hexc('#8d877a'),hexc('#1c1712'))}
def metal(h,kind='silver',k=1.5,pat=1.,spec=.75):
    D,B,HI,PT=MET[kind]; H_,W_=h.shape; h=h+fbm(H_,W_,1.1,2,False)*.030+fbm(H_,W_,9,3,False)*.10
    gy,gx=np.gradient(h); n=np.stack([-gx*k,-gy*k,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); L=np.array([-.42,-.66,.62]); L/=np.linalg.norm(L); hv=L+np.array([0,0,1]); hv/=np.linalg.norm(hv)
    df=np.clip(n@L,0,1); sp=np.clip(n@hv,0,1)**34; e=1/(1+np.exp(-(n@np.array([-.45,-.85,.1]))*5.2)); tone=np.clip(.06+.62*e*(.55+.45*df)+.30*df**2,0,1)[...,None]
    c=D+(B-D)*np.clip(tone*1.55,0,1)+(HI-B)*np.clip(tone-.62,0,1)*1.0; c=c+(HI-c)*(sp*spec*.62)[...,None]
    ao=np.clip((G(h,3.2)-h)/1.25,0,1)*1.05+np.clip((G(h,9)-h)/4,0,1)*.4; cl=np.clip(fbm(H_,W_,14,3,False)*.5+.1,0,1)*.32; p=np.clip((ao+cl)*pat,0,.92)[...,None]; return c*(1-p)+PT*.62*p
def save(c,a,name,q=90): im=Image.fromarray((np.dstack([np.clip(c,0,1),np.clip(a,0,1)])*255+.5).astype('uint8'),'RGBA'); im.save('ui/'+name+'.webp',quality=q,method=6,alpha_quality=96); return im
def tex(c,name,q=80): Image.fromarray((np.clip(c,0,1)*255+.5).astype('uint8')).save('ui/'+name+'.webp',quality=q,method=6)
# ---------- σχέδια των αργυροχόων: έλικας με φύλλα, ρόδακας, κοκκίδωση, στριφτό σύρμα
def spiral(cx,cy,r0,turns,a0,sg=1,n=60): return [(cx+math.cos(a0+sg*t*turns*TAU)*r0*(1-t)**.85,cy+math.sin(a0+sg*t*turns*TAU)*r0*(1-t)**.85) for t in(i/n for i in range(n+1))]
def scroll(p,q,cx,cy,r,a0,sg,w=3.4,lv=5): # p: σύρμα, q: φύλλα
    S=spiral(cx,cy,r,1.18,a0,sg); p.line(S,w,w*.55); p.dot(*S[-1],w*.95)
    for i in range(lv): j=int(4+i*(40/lv)); x,y=S[j]; x2,y2=S[j+1]; a=math.atan2(y2-y,x2-x); q.leaf(x,y,a-sg*.95,r*.46*(1-j/75),r*.21*(1-j/110))
def petal(q,x,y,a,L,w): # στρογγυλεμένο πέταλο
    P=[]; c,k=math.cos(a),math.sin(a)
    for i in range(41): t=i/40*TAU; u=(1-math.cos(t))/2; v=math.sin(t)*(.35+.65*u); P.append((x+c*u*L-k*v*w/2,y+k*u*L+c*v*w/2))
    q.poly(P)
def rosette(q,p,x,y,r,n=8,a=0): [petal(q,x+math.cos(a+i/n*TAU)*r*.18,y+math.sin(a+i/n*TAU)*r*.18,a+i/n*TAU,r*.82,r*TAU/n*.80) for i in range(n)]; p.dot(x,y,r*.27)
def rope(h,x0,y0,L,w,horiz=True,per=8.): # στριφτό σύρμα, περίοδος που διαιρεί το μήκος
    n=int(L); W=int(w); t=np.arange(n)[None,:]; v=(np.arange(W)+.5)/W*2-1; v=v[:,None]; b=np.sqrt(np.clip(1-v*v,0,1))*(.72+.28*np.cos((t/per+v*.42)*TAU))*w*.55
    if horiz: h[y0:y0+W,x0:x0+n]=np.maximum(h[y0:y0+W,x0:x0+n],b)
    else: h[y0:y0+n,x0:x0+W]=np.maximum(h[y0:y0+n,x0:x0+W],b.T)
def beads(p,x0,y0,x1,y1,st,r): n=max(1,round(math.hypot(x1-x0,y1-y0)/st)); [p.dot(x0+(x1-x0)*(i+.5)/n,y0+(y1-y0)*(i+.5)/n,r) for i in range(n)]
# ---------- 1. πλαίσιο πίνακα, εννέα κομμάτια των 112
def frame():
    N,C=448,112; h=np.zeros((N,N)); p=Pen(N,N)
    for x0,y0,x1,y1 in((C,0,N-C,0),(C,N,N-C,N)): pass
    iron=np.zeros((N,N)); Y,X=np.mgrid[0:N,0:N]; d=np.minimum(np.minimum(X,Y),np.minimum(N-1-X,N-1-Y)).astype(float)
    band=np.clip(d/5,0,1)*3.2-np.clip((d-30)/5,0,1)*2.6; base=metal(band*1.0,'iron',.9,.8,.4); wood=np.array(Image.open('ui/walnut.webp').convert('RGB').resize((N,N)),float)/255; inb=((d>6)&(d<33))[...,None]; base=np.where(inb,wood*.85*(1-.45*np.exp(-((d-6)/3.2)**2)-.55*np.exp(-((d-33)/4)**2))[...,None],base)
    # ασημένιο σύρμα και σειρά από κόκκους σε όλη την πλευρά
    for y in(12,N-12-10): rope(h,0,y,N,10,True,8)
    for x in(12,N-12-10): rope(h,x,0,N,10,False,8)
    b=Pen(N,N); 
    for a in(36.5,N-36.5): beads(b,0,a,N,a,8,2.5); beads(b,a,0,a,N,8,2.5)
    l=Pen(N,N); [l.rect(*r) for r in((33,42,N-33,44),(33,N-44,N-33,N-42),(42,33,44,N-33),(N-44,33,N-42,N-33))]
    hb=dome(b,2.6,2.5)+dome(l,1.2,1.2); aw=np.clip(h/1.2,0,1); ab=np.clip(hb/.8,0,1); ms=metal(h,'silver',1.25); mb=metal(hb,'brass',1.5); outside=d<43.5; c=base; a=np.where(d<34,1.,0.); a=np.maximum(a,np.clip(ab*1.3,0,1)); sh=np.exp(-np.clip(d-34,0,99)/7.)*.62*(d>=34); c=np.where((d>=34)[...,None],0.,c); a=np.maximum(a,sh); c=c*(1-aw[...,None])+ms*aw[...,None]; c=c*(1-ab[...,None])+mb*ab[...,None]
    # γωνιά: έλασμα με λοβούς, δύο έλικες που φυτρώνουν από έναν ρόδακα
    M=C; pl=Pen(M,M); pl.poly([(0,0),(98,0),(100,10),(92,20),(80,24),(70,30),(64,40),(56,44),(52,52),(44,56),(40,64),(30,70),(24,80),(20,92),(10,100),(0,98)]); pl.dot(97,9,7).dot(9,97,7).dot(58,58,10); pl.poly([(44,44),(66,54),(54,66)])
    w,q,g=Pen(M,M),Pen(M,M),Pen(M,M); scroll(w,q,62,19,13.5,math.pi*.95,-1,3.0,5); scroll(w,q,19,62,13.5,-math.pi*.45,1,3.0,5); w.line([(30,30),(38,22),(48,20)],3.2,2.6); w.line([(30,30),(22,38),(20,48)],3.2,2.6); w.line([(75,14),(84,10),(94,9)],2.4,1.2); w.line([(14,75),(10,84),(9,94)],2.4,1.2); q.leaf(76,13,.35,13,6).leaf(13,76,math.pi/2-.35,13,6).leaf(36,36,math.pi/4,24,11); g.dot(58,58,3.4).dot(97,9,2.6).dot(9,97,2.6); rosette(q,g,24,24,15,8,.39)
    hp=dome(pl,3.4,5)+dome(w,3.4,1.9)+dome(q,3.2,3.4)+dome(g,3.6,3); edge=Pen(M,M); edge.im=pl.im.filter(ImageFilter.FIND_EDGES); mp=metal(hp,'silver',1.15,1.15); ap=pl.mask(); shp=np.roll(G(ap,4),(3,3),(0,1))*.75
    for fy in(0,1):
        for fx in(0,1):
            ys=slice(0,M) if not fy else slice(N-M,N); xs=slice(0,M) if not fx else slice(N-M,N); f=lambda z:z[::-1] if fy else z; ff=lambda z:f(z[:,::-1] if fx else z)
            hq=ff(hp); mq=metal(hq,'silver',1.15,1.15); aq=ff(ap)[...,None]; s=ff(shp)[...,None]; o=c[ys,xs]; oa=a[ys,xs][...,None]; na=s+oa*(1-s); o=np.where(na>0,o*oa*(1-s)/np.maximum(na,1e-4),0); oa=na; o=o*(1-aq)+mq*aq; oa=np.maximum(oa,aq); c[ys,xs]=o; a[ys,xs]=oa[...,0]
    return save(c,a,'frame')
# ---------- 2. πλαίσιο κουμπιού, κομμάτια των 40
def button():
    N,C=160,40
    for name,kind,k2 in(('btn','brass','iron'),('btn_on','silver','brass')):
        Y,X=np.mgrid[0:N,0:N].astype(float); cr=17.; # κοίλες γωνιές
        dx=np.minimum(X,N-1-X); dy=np.minimum(Y,N-1-Y); dc=np.hypot(dx-2,dy-2)-cr; d=np.minimum(np.minimum(dx,dy)-2,dc); a_in=np.clip(d+.5,0,1); rail=np.exp(-((d-4)/2.1)**2)*2.8+np.exp(-((d-10)/1.0)**2)*.9; m=metal(rail,kind,1.35,.9); ir=metal(np.clip(d/2.5,0,1)*1.6,k2,1.,.6,.3); w=np.clip(rail/1.0,0,1)[...,None]; c=ir*(1-w)+m*w; a=np.where(d<6.6,1.,np.where(np.abs(d-10)<1.8,np.clip(1-np.abs(np.abs(d-10)-.6)/1.2,0,1),0.))*a_in; a=np.maximum(a,np.exp(-np.clip(d-6.6,0,99)/4.5)*.55*(d>=6.6))
        c=np.where((d>=6.6)[...,None]&(np.abs(d-10)>=1.8)[...,None],0,c); p,q=Pen(N,N),Pen(N,N)
        for x in(8.5,N-8.5):
            for y in(8.5,N-8.5): p.dot(x,y,3.4)
        hq=dome(q,2.2,2)+dome(p,2.2,2); aq=np.clip(q.mask()+p.mask(),0,1)[...,None]; mq=metal(hq,'silver',1.4); a=np.maximum(a*(1-aq[...,0])+aq[...,0],a); c=c*(1-aq)+mq*aq; save(c,a,name)
    Y,X=np.mgrid[0:N,0:N].astype(float); dx=np.minimum(X,N-1-X); dy=np.minimum(Y,N-1-Y); d=np.minimum(np.minimum(dx,dy)-2,np.hypot(dx-2,dy-2)-17.); save(np.zeros((N,N,3)),np.clip(d+.5,0,1),'btn_mask')
# ---------- 3. θήκη αντικειμένου
def slot():
    N=176; Y,X=np.mgrid[0:N,0:N].astype(float); d=np.minimum(np.minimum(X,Y),np.minimum(N-1-X,N-1-Y)); h=np.clip(d/3,0,1)*2-np.clip((d-9)/4,0,1)*2.4; c=metal(h,'iron',1.2,.9,.5); a=np.where(d<13,1,np.exp(-(d-13)/9.)*.75); c=np.where((d>=13)[...,None],0,c); r=np.exp(-((d-7)/1.7)**2)*2.2; w=np.clip(r/1.1,0,1)[...,None]; c=c*(1-w)+metal(r,'silver',1.3)*w; p,q=Pen(N,N),Pen(N,N)
    for sx in(0,1):
        for sy in(0,1):
            f=lambda x,y:((N-x) if sx else x,(N-y) if sy else y); ax=math.pi if sx else 0; ang=lambda t:math.atan2(math.sin(t)*(-1 if sy else 1),math.cos(t)*(-1 if sx else 1)); q.poly([f(0,0),f(27,0),f(25,6),f(18,9),f(12,12),f(9,18),f(6,25),f(0,27)]); p.leaf(*f(4,4),ang(math.pi/4),17,8); p.leaf(*f(9,5),ang(.05),16,5); p.leaf(*f(5,9),ang(math.pi/2-.05),16,5)
    hq=dome(q,2.2,3)+dome(p,2.4,2.2); aq=q.mask()[...,None]; c=c*(1-aq)+metal(hq,'silver',1.3,1.1)*aq; a=np.maximum(a,aq[...,0]); save(c,a,'slot')
# ---------- 4. μενταγιόν: στεφάνι από μαυρισμένο ασήμι για τη ζωή, τα φυσέκια, το χειριστήριο και το κουμπί της σπαθιάς
def medal(side=0): # side 1: θηλύκι προς τα δεξιά, -1: προς τα αριστερά, 0: σκέτο στεφάνι
    H=400; W=452 if side else H; cx=200. if side>=0 else W-200.; cy=200.; f=(lambda x:x) if side>=0 else (lambda x:W-x); Y,X=np.mgrid[0:H,0:W].astype(float); dx,dy=X+.5-cx,Y+.5-cy; A=np.arctan2(dy,dx)
    r0=np.hypot(dx,dy); r=r0+np.clip((r0-150)/40,0,1)*(.45*np.sin(A*3+.7)+.35*np.sin(A*7+2.1)); pol=lambda R,a:(cx+math.cos(a)*R,cy+math.sin(a)*R); jit=lambda s:float(rng.normal()*s)
    disc=np.clip(193-r,0,1); hole=np.clip(142-r,0,1); g1=lambda c,w,h:np.exp(-((r-c)/w)**2)*h
    # χαμηλή βάση, στριφτό σύρμα έξω, βαθύ αυλάκι, στενή λωρίδα με ρόμβους, λείο χείλος που κρατά το γυαλί
    base=np.clip((193-r)/4,0,1)*2.4-np.clip((184.5-r)/2.5,0,1)*1.9+np.clip((158.5-r)/1.6,0,1)*1.5-np.clip((149-r)/1.4,0,1)*.7
    rope_=np.sqrt(np.clip(1-((r-188)/4.6)**2,0,1))*(.66+.34*np.cos(A*72+(r-188)*.55))*3.2; wires=g1(182.2,1.2,1.7)+g1(159,1.4,2.2)+g1(149.4,1.1,1.6)
    w,q,g,z=Pen(W,H),Pen(W,H),Pen(W,H),Pen(W,H); vn=Pen(W,H); m=8; R=170.6 # κληματίδα: οκτώ κύματα με στρογγυλά φύλλα, αρκετά μεγάλα για να φαίνονται στο κινητό
    for i in range(m):
        a0=i/m*TAU+TAU/m*.5; st=TAU/m; w.line([pol(R+7*math.sin(t/30*TAU),a0+t/30*st) for t in range(31)],2.9)
        for t,s in((.25,1),(.75,-1)): # στην κοιλιά κάθε κύματος ένα φύλλο που ακολουθεί την καμπύλη, και δύο ρώγες
            a=a0+(t-.13)*st; P=[]; L=.27*st+jit(.006); wd=6.1+jit(.3); mid=R-3.6*s
            for k in range(41): v=k/40; P.append(pol(mid+wd*math.sin(math.pi*v**.62)*1.,a+v*L))
            for k in range(40,-1,-1): v=k/40; P.append(pol(mid-wd*math.sin(math.pi*v**.62)*1.,a+v*L))
            q.poly(P); vn.line([pol(mid,a+L*(.1+.75*k/12)) for k in range(13)],1.5,.8); [vn.line([pol(mid,a+L*u),pol(mid+n_*wd*.62,a+L*(u+.16))],1.1,.6) for u in(.22,.42,.6) for n_ in(-1,1)]
            for u,k in((.17,3.0),(.215,2.1)): g.dot(*pol(R-7.2*s,a0+(t+u)*st),k)
    for i in range(44): # ρόμβοι και κουκκίδες
        a=i/44*TAU; c_,s_=math.cos(a),math.sin(a); x,y=pol(154.2,a)
        if i%2: z.dot(x,y,1.5)
        else: k=5.4+jit(.35); z.poly([(x+c_*3.7,y+s_*3.7),(x-s_*k,y+c_*k),(x-c_*3.7,y-s_*3.7),(x+s_*k,y-c_*k)])
    h=base+rope_+wires+dome(w,2.5,1.4)+dome(q,3.6,4.2)+dome(g,2.8,2.4)+dome(z,1.7,1.8)-vn.mask()*1.0
    e=Pen(W,H) # χαραγμένα νεύρα στα φύλλα και γρατζουνιές
    for _ in range(26): a=rng.rand()*TAU; R9=150+rng.rand()*40; L=4+rng.rand()*11; b=a+1.2+jit(.5); x,y=pol(R9,a); e.line([(x,y),(x+math.cos(b)*L,y+math.sin(b)*L)],.7,.3)
    h=h-e.mask()*.55; al=disc*(1-hole)
    if side: # θηλύκι ζώνης: έλασμα που στενεύει ως την μπάρα της εμπειρίας, με έναν έλικα στη γωνία
        p,v,u=Pen(W,H),Pen(W,H),Pen(W,H); p.poly([(f(x),y) for x,y in((290,340),(326,330),(341,337),(354,347),(376,350),(398,348),(418,351),(449,353),(449,369),(418,371),(398,374),(376,372),(350,376),(326,381),(300,384),(280,385),(262,383))]); p.dot(f(338),327,11)
        S=spiral(f(338),327,9,1.1,math.pi*.5 if side>0 else math.pi*.5,-1 if side>0 else 1); v.line(S,2.8,1.8); v.dot(*S[-1],2.6); d0=0 if side>0 else math.pi; u.leaf(f(326),361,d0,46,13); u.leaf(f(322),356,d0-side*.42,26,9); u.leaf(f(322),367,d0+side*.30,26,8); u.dot(f(382),361,2.6); u.dot(f(391),361,2)
        hp=dome(p,3.2,4)+dome(v,2.8,1.6)+dome(u,3,3); ap=p.mask(); under=np.clip(1-(r<186),0,1); ap=ap*np.clip((r-187)/1.5,0,1); h=np.where(ap>.02,hp,h); al=np.maximum(al,ap)
    c=metal(h,'silver',1.32,1.45,.8); blk=np.clip(1-(h-G(h,2.6)+.42)/.75,0,1)*np.clip(al,0,1); c=c*(1-.62*blk)[...,None] # οξείδωση στα βαθιά
    wear=np.clip((h-G(h,5))/2.2-.25,0,1)*np.clip(.55+fbm(H,W,26,3,False)*.4,0,1); c=c+(hexc('#e9dcc0')-c)*(wear*.42)[...,None]
    bz=np.sqrt(np.clip(1-((r-145.4)/3.7)**2,0,1))*3.4; bw=np.clip(bz/1.1,0,1)[...,None]; c=c*(1-bw)+metal(bz,'brass',1.2,.9)*bw # μπρούντζινο χείλος
    B,D2,E2=Pen(W,H),Pen(W,H),Pen(W,H) # τέσσερα καρφιά και, στο θηλύκι, ένα δαχτυλίδι
    for i in range(4): x,y=pol(170.6,i/4*TAU+math.pi/4); B.dot(x,y,10.6); D2.dot(x,y,6.6); E2.line([(x-3,y-1.6+jit(1)),(x+3,y+1.6+jit(1))],1.1)
    if side: B.rect(*sorted((f(424),f(432)))[:1],347,sorted((f(424),f(432)))[1],375); D2.rect(sorted((f(426),f(430)))[0],347,sorted((f(426),f(430)))[1],375)
    aq=B.mask()[...,None]; hq=dome(B,2.4,2.4)+dome(D2,3.2,5)-E2.mask()*1.1; sh=(np.roll(G(B.mask(),3),(2,2),(0,1))*.6*(1-aq[...,0])*(al>.5))[...,None]; c=c*(1-sh); c=c*(1-aq)+metal(hq,'brass',1.3,1.)*aq; al=np.maximum(al,aq[...,0])
    ex=np.exp(-np.clip(142-r,0,999)/9.)*.80*(r<=142.5); c=np.where((r<=141.6)[...,None],0,c); al=np.maximum(al,ex); save(c,al,{0:'ring',1:'medal_l',-1:'medal_r'}[side],88)
def ring():
    for s in(0,1,-1): medal(s)
# ---------- 4β. γρανάτης, κεχριμπάρι και το γυαλί που τα σκεπάζει
def gems():
    N=288; Y,X=np.mgrid[0:N,0:N].astype(float); x,y=(X-N/2+.5)/(N/2),(Y-N/2+.5)/(N/2); r=np.hypot(x,y)
    for name,D,M,H,V in(('garnet','#150306','#5e1119','#952a29','#c5543f'),('amber','#1a0d05','#6b3f16','#a87332','#dcae62')):
        D,M,H,V=map(hexc,(D,M,H,V)); f1,f2,f3=fbm(N,N,44,3),fbm(N,N,16,4),fbm(N,N,5,3); veil=np.exp(-((f1+y*.7-x*.4)/.20)**2)*np.clip(.5+f2*.5,0,1); core=np.exp(-(((x-.16)/.55)**2+((y-.42)/.40)**2)); t=.30+.46*core+.10*f1+.075*f2+.13*veil-.34*np.clip((r-.52)/.48,0,1)**1.5
        t=np.clip(t,0,1)[...,None]; c=D+(M-D)*np.clip(t/.38,0,1)+(H-M)*np.clip((t-.38)/.42,0,1); c=c+(V-c)*(np.clip(core*1.1-.72,0,1)*np.clip(.6+f2*.35,0,1)*.42)[...,None]
        s=np.zeros((N,N)); # μικρές φυσαλίδες και σκόνη μέσα στην πέτρα
        for _ in range(26): a,b=rng.rand(2)*N; q=1.0+rng.rand()*1.7; dd=np.hypot(X-a,Y-b); s+=np.exp(-((dd-q)/.7)**2)*.5*rng.rand()
        c=c+(V-c)*np.clip(s*.5,0,.4)[...,None]; c=c*(1-.10*np.clip(-f3-.6,0,1))[...,None]; tex(c,name,88)
    sh=np.clip((r-.60)/.40,0,1)**2.1*.80; an=np.arctan2(y,x); arc=np.exp(-((r-.80)/.050)**2)*np.clip(np.cos((an+2.20)*1.55),0,1)**2*(np.abs(an+2.20)<1.0); win=np.exp(-((r-.68)/.018)**2)*np.clip(np.cos((an+2.35)*2.6),0,1)*(np.abs(an+2.35)<.6)*.35; low=np.exp(-((r-.90)/.030)**2)*np.clip(np.cos((an-.95)*1.5),0,1)**2*(np.abs(an-.95)<1.05)*.30
    br=np.clip(.75+fbm(N,N,9,3,False)*.35,0,1); lt=G((arc*.27+win*.6+low*.75)*br,1.0); a=1-(1-sh)*(1-lt); c=hexc('#f2e2c4')*lt[...,None]/np.maximum(a,1e-3)[...,None]; save(c,a*np.clip((1-r)*N/2+1,0,1),'glass',90)
# ---------- 5. σμάλτο πάνω σε χαραγμένο μέταλλο
def enamel():
    N=288; Y,X=np.mgrid[0:N,0:N].astype(float); c0=N/2; r=np.hypot(X-c0,Y-c0)/c0; A=np.arctan2(Y-c0,X-c0); g=np.sin(A*24+r*5.5)*np.clip(r*2.2,0,1)*.42+np.exp(-((r-.60)/.012)**2)*1.2+np.exp(-((r-.66)/.008)**2)*.8; h=G(g,1.1)*.9; gy,gx=np.gradient(h); l=np.clip(.5-(gx+gy)*.9,0,1); cl=fbm(N,N,20,4)
    for name,D,B,H in(('enamel_crimson','#22080a','#76272a','#b0594f'),('enamel_bronze','#24160c','#8a6338','#d9b271'),('enamel_teal','#0b1a1a','#2d5752','#7fa79c')):
        D,B,H=map(hexc,(D,B,H)); t=np.clip(.30+.42*l+cl*.05-.30*np.clip(r-.55,0,1),0,1)[...,None]; c=D+(B-D)*np.clip(t*1.8,0,1)+(H-B)*np.clip(t-.58,0,1)*1.3; tex(c,name,84)
# ---------- 6. υλικά που επαναλαμβάνονται
def wood(L,W,rs,cx,fr,knots=(),worn=1.): # μία σανίδα με τα νερά κατά μήκος του L. Επιστρέφει ύψος και τόνο, και τα δύο κλείνουν στο μήκος
    g_=np.random.RandomState(rs); v,u=np.mgrid[0:L,0:W].astype(float); nz=lambda s:(lambda q:q/q.std())(G(g_.normal(size=(L,W)),s,mode=('wrap','reflect'))); t=v/L*TAU; x=u-cx*W
    x=x+nz((90,30))*9+nz((34,12))*2.2; d=60+46*np.cos(t+g_.rand()*6)+24*np.cos(2*t+g_.rand()*6); pull=np.zeros((L,W)); kn=np.zeros((L,W)); ks=np.zeros((L,W))
    for ky,kx,kr in knots: # τα νερά ανοίγουν γύρω από τον ρόζο
        dy=(v-ky*L+L/2)%L-L/2; dx=u-kx*W; q=np.hypot(dy/1.35,dx)+nz((14,10))*1.1; e=np.exp(-(q/(kr*2.6))**2); pull+=e*kr*1.5*np.sign(kx-cx+1e-6); kn=np.maximum(kn,np.clip((kr-q)/2.5+.5,0,1)); ks=ks+np.where(q<kr,.5+.5*np.sin(q*1.35),0)
    r=np.sqrt((x-pull)**2+d**2)/fr+nz((60,8))*.10; f=r%1.; ring=np.clip(f/.80,0,1)**1.25*np.clip((1-f)/.16,0,1); strong=.55+.45*np.sin(np.floor(r)*2.4) # όψιμο ξύλο: σκούρο, σκληρό, εξέχει
    fib=nz((38,.7)); fib2=nz((14,.55)); po=G((g_.rand(L,W)>.9925).astype(float),(8,.65),mode=('wrap','reflect')); po=np.clip(po/np.percentile(po,99.6),0,1)*(1-ring*.5); ch=nz((26,40)) # πόροι και μαλακές μαχαιριές από τη ροκάνη
    cr=np.zeros((L,W))
    for _ in range(2): # σκασίματα από την ξηρασία
        y0=g_.rand()*L; ln=L*(.10+.12*g_.rand()); xc=W*(.15+.7*g_.rand()); dy=(v-y0+L/2)%L-L/2; k=np.clip(1-np.abs(dy)/ln,0,1); path=xc+6*np.sin(v/L*TAU*2+y0)+nz((30,60))*1.0; cr=np.maximum(cr,np.exp(-((u-path)/(.5+1.3*k))**2)*np.clip(k*3,0,1))
    h=ring*strong*1.35*worn+fib*.17+fib2*.12-po*1.25+ch*.75*worn-cr*3.6; h=h*(1-kn)+kn*(1.5+ks*.9+fib2*.12); h=h-np.exp(-((kn-.5)/.28)**2)*1.5*(kn>0)
    tone=.52-ring*strong*.30+fib*.040+fib2*.022-po*.24+nz((70,22))*.075-cr*.45; tone=tone*(1-kn)+kn*(.20+.10*ks); return h,tone,g_
def shade(h,tone,warm,wrap=True): # ματ: πλάγιο φως και βάθος στις εσοχές, καμία γυαλάδα
    m='wrap' if wrap else 'nearest'; P=6; H=np.pad(h,P,mode='wrap' if wrap else 'edge'); gy,gx=np.gradient(H); gx,gy=gx[P:-P,P:-P],gy[P:-P,P:-P]; lit=(1+(gx*.60+gy*.72)*.62)/np.sqrt(1+gx*gx+gy*gy); lit=np.clip(lit,.22,1.62)
    ao=np.clip((G(h,2.2,mode=m)-h)/1.7,0,1)*.50+np.clip((G(h,8,mode=m)-h)/3.2,0,1)*.42; t=np.clip(tone,0,1)[...,None]; A,B,C=map(hexc,('#150e08','#4a3423','#977250')); c=A+(B-A)*np.clip(t/.55,0,1)+(C-B)*np.clip((t-.55)/.45,0,1); c=c*warm; return c*(lit*(1-ao))[...,None]
def sanides(): # τρεις φαρδιές, στραβές σανίδες με μεγάλους ρόζους. Τα νερά και οι αρμοί κυλούν γύρω από κάθε ρόζο, όπως το νερό γύρω από πέτρα. 1024, κλείνει γύρω γύρω
    from scipy.ndimage import map_coordinates as MC
    N=1024; g_=np.random.RandomState(23); Y,X=np.mgrid[0:N,0:N].astype(float); nz=lambda sy,sx:(lambda q:q/q.std())(G(g_.normal(size=(N,N)),(sy,sx),mode='wrap')); wr=lambda d:(d+N/2)%N-N/2
    F=Y+nz(70,190)*17+nz(26,80)*3.4; KN=((262,206,40),(748,418,56),(120,700,30),(560,858,47),(905,120,20),(420,560,17)); kn=np.zeros((N,N)); kr=np.zeros((N,N)); ang=np.zeros((N,N)); star=np.zeros((N,N)); push=np.zeros((N,N)); rim=np.zeros((N,N))
    for kx,ky,R in KN:
        dx=wr(X-kx)/1.55; dy=wr(Y-ky); wob=1+.07*np.sin(3*np.arctan2(dy,dx)+kx)+.05*np.sin(5*np.arctan2(dy,dx)+ky); r=np.hypot(dx,dy)/wob; push+=-dy*R*R*1.75/(r*r+R*R*.22)*np.exp(-(r/(R*4.6))**2); m=np.clip((R*.92-r)/3+.5,0,1); kn=np.maximum(kn,m); kr=np.where(r<R*1.1,r,kr); ang=np.where(r<R*1.1,np.arctan2(dy,dx),ang); rim=np.maximum(rim,np.exp(-((r-R*.94)/3.2)**2)); A_=np.arctan2(dy,dx); q=[np.clip(1-np.abs((A_-a0+math.pi)%TAU-math.pi)*r*.42,0,1)*np.clip(1-r/(R*l),0,1)*(r<R) for a0,l in zip(g_.rand(3)*TAU,(.95,.6,.35))]; star=np.maximum(star,np.maximum(np.maximum(q[0],q[1]),q[2]) if R>25 else q[0])
    F=F+push; E=(28,356,640,1052); Fm=(F-28)%N+28; smp=lambda n:MC(n,[Fm%N,X],order=1,mode='wrap'); fib,fib2,soft=smp(nz(.75,46)),smp(nz(.6,16)),smp(nz(16,120)); po=G((g_.rand(N,N)>.994).astype(float),(.65,9),mode='wrap'); po=smp(np.clip(po/np.percentile(po,99.6),0,1)); wav=nz(34,150)
    h=np.zeros((N,N)); t=np.zeros((N,N)); warm=np.ones((N,N,3)); jd=np.full((N,N),99.)
    for i in range(3):
        lo,hi=E[i],E[i+1]; m=(Fm>=lo)&(Fm<hi); c0=(.38,.66,.30)[i]*(hi-lo)+lo; d=80+58*np.cos(X/N*TAU+(.6,2.9,4.6)[i])+26*np.cos(2*X/N*TAU+(1.9,.4,3.1)[i]); rr=np.sqrt((Fm-c0)**2+d**2)/(19,23,17)[i]+wav*.16; f=rr%1.; ring=np.clip(f/.78,0,1)**1.3*np.clip((1-f)/.2,0,1); st=.5+.5*np.sin(np.floor(rr)*2.4+i); h=np.where(m,ring*(.5+.8*st)+(0,.35,-.2)[i],h); t=np.where(m,.50-ring*(.10+.15*st)+(.02,-.05,.0)[i],t); warm=np.where(m[...,None],np.array(((1.0,.97,.94),(.93,.92,.92),(1.0,.95,.90))[i]),warm); jd=np.where(m,np.minimum(Fm-lo,hi-Fm),jd)
    h=h+fib*.15+fib2*.09-po*.85+wav*.9; t=t+fib*.032+fib2*.014-po*.13+soft*.045
    kin=.5+.5*np.sin(kr*.78+np.sin(ang*2)*.8); h=h*(1-kn)+kn*(.6+kin*.7+fib2*.05-star*2.2); t=t*(1-kn)+kn*(.25+.11*kin-star*.16); h=h-rim*1.3; t=t-rim*.10
    cr=np.zeros((N,N)) # δύο τρία σκασίματα που ακολουθούν τα νερά
    for x0,y0,ln in((470,250,150),(80,470,120),(860,770,130)): k=np.clip(1-np.abs(wr(X-x0))/ln,0,1); cr=np.maximum(cr,np.exp(-((wr(Fm-y0)+nz(60,40)*.8)/(.4+1.5*k))**2)*np.clip(k*3,0,1)*(1-kn))
    h=h-cr*2.8-5.2*np.exp(-(jd/2.4)**2)-1.6*np.exp(-(jd/12)**2); t=(t-cr*.32)*(1-.62*np.exp(-(jd/2.2)**2))*(1-.16*np.exp(-(jd/16)**2))
    for x0,y0 in((1000,392),(385,672)): # καρφιά κοντά στους αρμούς, με λίγη σκουριά
        dd=np.hypot(wr(X-x0),wr(Y-y0)); o=np.clip((4.2-dd)/1.4+.5,0,1); h=h-o*3.6; t=t*(1-.7*o); q=np.exp(-(dd/15)**2)*.5; warm=warm*(1-q[...,None]*np.array([.0,.16,.30])); t=t*(1-.25*q)
    tex(shade(h*.92,t,warm),'sanides',82)
def walnut(): # η ίδια καρυδιά, πιο ψιλή και οριζόντια, για κουμπιά και πλαίσιο
    N=512; H0=np.zeros((N,N)); a,b,_=wood(N,N+80,91,.44,8.5,((.33,.72,8),),.8); w=np.clip(np.arange(N)/80,0,1)[None,:]; mix=lambda z:z[:,:N]*w+np.pad(z[:,N:],((0,0),(0,N-80)))*(1-w); a,b=mix(a),mix(b); c=shade(a.T,b.T,np.array([.92,.90,.88])); tex(c,'walnut',84)
def leather():
    N=512; v=rng.rand(900,2)*N; from_=np.full((N,N),1e9); s2=from_.copy(); Y,X=np.mgrid[0:N,0:N].astype(float)
    for x,y in v: dx=np.abs(X-x); dx=np.minimum(dx,N-dx); dy=np.abs(Y-y); dy=np.minimum(dy,N-dy); d=dx*dx+dy*dy; s2=np.where(d<from_,from_,np.minimum(s2,d)); from_=np.minimum(from_,d)
    cr=np.sqrt(s2)-np.sqrt(from_); h=np.clip(cr/3.2,0,1)*1.1+fbm(N,N,1.2,2)*.10; gy,gx=np.gradient(h); l=.5-(gx+gy)*.32; w=fbm(N,N,46,4); t=np.clip((l-.5)*1.7+.44+w*.10,0,1)[...,None]; c=hexc('#0e0a08')+(hexc('#4a3427')-hexc('#0e0a08'))*t; tex(c,'leather',80)
def parchment():
    N=640; f=fbm(N,N,70,5); fi=G(rng.normal(size=(N,N)),(.7,5),mode='wrap')+G(rng.normal(size=(N,N)),(5,.7),mode='wrap'); fi/=fi.std(); s=fbm(N,N,24,3); t=np.clip(.70+f*.15+fi*.024+np.clip(-s-1.1,0,1)*-.18,0,1)[...,None]; c=hexc('#0f0b08')+(hexc('#271d16')-hexc('#0f0b08'))*t; # σκούρα, να μην κουράζει το μάτι
    sp=G((rng.rand(N,N)>.99991).astype(float),1.0,mode='wrap')+G((rng.rand(N,N)>.99997).astype(float),9,mode='wrap')*40; sp/=sp.max(); c=c*(1-.22*sp)[...,None]; tex(c,'parchment',84)
def charti(): # σέπια για τον χάρτη: ίδιο χαρτί με παλιού, αλλά σκούρο ώστε να μη φωνάζει. Τσακίσεις στα τέταρτα, λεκέδες
    N=512; Y,X=np.mgrid[0:N,0:N].astype(float); t=.56+fbm(N,N,60,4,False)*.13+fbm(N,N,9,3,False)*.035; fi=G(rng.normal(size=(N,N)),(.6,4))+G(rng.normal(size=(N,N)),(4,.6)); t+=fi/fi.std()*.018
    for q in(N*.335,N*.665): w1=fbm(N,N,30,2,False)*1.5; t-=np.exp(-((X-q+w1)/1.6)**2)*.12; t+=np.exp(-((X-q+w1-3)/2.2)**2)*.06; t-=np.exp(-((Y-q+w1)/1.6)**2)*.12; t+=np.exp(-((Y-q+w1-3)/2.2)**2)*.06
    for a,b,R in((90,400,38),(410,120,52)): d=np.hypot(X-a,Y-b)+fbm(N,N,14,3,False)*5; t-=np.exp(-((d-R)/3.)**2)*.07+np.clip((R-d)/R,0,1)*.03
    t=np.clip(t,0,1)[...,None]; tex(hexc('#4a3520')+(hexc('#a98b5d')-hexc('#4a3520'))*t,'charti',84)
def cloth():
    N=256; Y,X=np.mgrid[0:N,0:N].astype(float); a=np.sin(X/4*TAU)*np.sign(np.sin(Y/8*TAU+.01)); b=np.sin(Y/4*TAU)*np.sign(np.sin(X/8*TAU+.01)); w=.5+.16*a+.16*b+fbm(N,N,1.,2)*.06+fbm(N,N,30,3)*.06; dm=np.zeros((N,N)); p=Pen(N,N) # δαμασκί: ρόδακες που μόλις φαίνονται
    for x,y in((64,64),(192,192),(64,192),(192,64)): 
        if (x==y): rosette(p,p,x,y,30,8)
        else: [p.leaf(x,y,i/4*TAU+.785,26,12) for i in range(4)]
    dm=p.mask(); t=np.clip(w*(1+.20*dm),0,1)[...,None]; c=hexc('#2a0c0f')+(hexc('#7c2c2f')-hexc('#2a0c0f'))*t; tex(c,'cloth',84)
# ---------- 7. διαχωριστικό, κορώνα τίτλου, ράγα του αρχηγού
def divider():
    W,H=720,72; w,q,g=Pen(W,H),Pen(W,H),Pen(W,H); c=W/2; y=H/2
    for s in(-1,1):
        w.line([(c+s*28,y),(c+s*60,y)],2.6); P=[(c+s*(60+t*2.6),y+math.sin(t/100*TAU*1.5)*8*(1-t/115)) for t in range(0,101)]; w.line(P,3.0,.9); [q.leaf(*P[j],(0 if s>0 else math.pi)+k*s*-.75,27*(1-j/190),11*(1-j/190)) for j,k in((4,1),(18,-1),(34,1),(50,-1),(67,1),(84,-1))]; g.dot(c+s*36,y,3.6); g.dot(*P[-1],2.4)
    rosette(q,g,c,y,24,8,.39); h=dome(w,2.6,1.4)+dome(q,3,2.6)+dome(g,3.2,3); a=np.clip(w.mask()+q.mask()+g.mask(),0,1); m=metal(h,'brass',1.4,.75); sh=np.roll(G(a,2.2),2,0)*.6; al=np.maximum(a,sh); save(m*np.clip(a/np.maximum(al,1e-3),0,1)[...,None],al,'divider')
def bossbar():
    W,H=640,96; w,q,g=Pen(W,H),Pen(W,H),Pen(W,H); Y,X=np.mgrid[0:H,0:W].astype(float); y0,y1=30,66; b=((Y>y0-9)&(Y<y1+9)&(X>70)&(X<W-70)); dd=np.minimum(np.minimum(Y-(y0-9),y1+8-Y),np.minimum(X-70,W-71-X)); h=np.where(b,np.exp(-((dd-3)/2)**2)*2.6+np.exp(-((dd-8)/1.1)**2)*1.1,0); hole=b&(dd>=9.5)
    for s,x in((-1,70),(1,W-70)): f=lambda u:x+s*u; q.poly([(f(-14),12),(f(4),18),(f(22),30),(f(40),44),(f(62),48),(f(40),52),(f(22),66),(f(4),78),(f(-14),84)]); 
    p2,q2,g2=Pen(W,H),Pen(W,H),Pen(W,H)
    for s,x in((-1,70),(1,W-70)): rosette(q2,g2,x+s*3,48,15,8); a0=0 if s>0 else math.pi; q2.leaf(x+s*17,48,a0,40,9); q2.leaf(x+s*14,42,a0-s*.55,18,7); q2.leaf(x+s*14,54,a0+s*.55,18,7); q2.leaf(x-s*5,31,-math.pi/2+s*.2,13,6); q2.leaf(x-s*5,65,math.pi/2-s*.2,13,6)
    m0=metal(h,'silver',1.3); a=np.where(b,1.,0.); a=np.where(hole,np.exp(-(dd-9.5)/5.)*.8,a); c=np.where(hole[...,None],0,m0); aq=q.mask()[...,None]; hq=dome(q,3,4)+dome(q2,2.8,2.6)+dome(g2,3,3); c=c*(1-aq)+metal(hq,'silver',1.2,1.1)*aq; a=np.maximum(a*(1-aq[...,0]),aq[...,0]); save(c,a,'bar')
# ---------- 8. επίτιτλο χειρογράφου: ζωγραφισμένο, με μελάνι, κιννάβαρι, λουλάκι και ώχρα
def headpiece():
    W,H=960,132; S=3; im=Image.new('RGBA',(W*S,H*S)); d=ImageDraw.Draw(im); T=lambda P:[(x*S,y*S) for x,y in P]; INK=(14,10,8,235); RED=(150,58,52,240); BLU=(74,102,136,240); OCH=(176,142,84,240); GRN=(82,112,94,240); LIN=(128,97,67,235)
    def leaf(x,y,a,L,w,c): 
        P=[]; co,si=math.cos(a),math.sin(a)
        for i in range(21): t=i/20; P.append((t*L,math.sin(math.pi*t**.75)*w/2))
        for i in range(20,-1,-1): t=i/20; P.append((t*L,-math.sin(math.pi*t**.75)*w/2))
        Q=T([(x+co*u-si*v,y+si*u+co*v) for u,v in P]); d.polygon(Q,fill=c); d.line(Q+[Q[0]],fill=INK,width=S)
        d.line(T([(x+co*L*.12,y+si*L*.12),(x+co*L*.8,y+si*L*.8)]),fill=INK,width=max(1,S//2))
    for y,w,c in((10,2,LIN),(16,5,RED),(23,1,LIN),(H-23,1,LIN),(H-16,5,RED),(H-10,2,LIN)): d.line(T([(26,y),(W-26,y)]),fill=c,width=w*S)
    for x in(26,W-26): d.line(T([(x,9),(x,H-9)]),fill=LIN,width=2*S)
    m=H/2; n=10; st=(W-120)/n; pr=None
    P=[(60+t*st/24,m+26*math.sin(t/24*math.pi)) for t in range(n*24+1)]; d.line(T(P),fill=INK,width=6*S,joint='curve'); d.line(T(P),fill=OCH,width=3*S+1,joint='curve')
    for i in range(n):
        x=60+(i+.5)*st; s=1 if i%2==0 else -1; cy=m-s*6; col=[RED,BLU][i%2]
        if abs(x-W/2)<st*.6: continue
        S1=spiral(x,cy,19,1.05,s*1.4,-s); d.line(T(S1),fill=INK,width=5*S,joint='curve'); d.line(T(S1),fill=GRN,width=2*S+1,joint='curve')
        for k in range(6): leaf(x+math.cos(k/6*TAU)*3,cy+math.sin(k/6*TAU)*3,k/6*TAU,11,7,col)
        d.ellipse([(x-3)*S,(cy-3)*S,(x+3)*S,(cy+3)*S],fill=OCH,outline=INK,width=S); leaf(x-st*.42,m+s*8,-s*.9,20,9,GRN); leaf(x+st*.40,m+s*8,math.pi+s*.9,20,9,GRN)
    d.ellipse([(W/2-46)*S,(m-46)*S,(W/2+46)*S,(m+46)*S],fill=(24,18,14,255),outline=LIN,width=2*S); d.ellipse([(W/2-40)*S,(m-40)*S,(W/2+40)*S,(m+40)*S],outline=RED,width=3*S)
    for k in range(12): leaf(W/2+math.cos(k/12*TAU)*9,m+math.sin(k/12*TAU)*9,k/12*TAU,27,13,[RED,BLU][k%2])
    d.ellipse([(W/2-9)*S,(m-9)*S,(W/2+9)*S,(m+9)*S],fill=OCH,outline=INK,width=2*S); im=im.resize((W,H),Image.LANCZOS); a=np.asarray(im,float)/255; wear=np.clip(1.02-np.clip(fbm(H,W,5,3,False)-.55,0,1)*.75,0,1); a=a.copy(); a[...,3]*=wear; Image.fromarray((a*255).astype('uint8'),'RGBA').save('ui/epititlo.webp',quality=90,method=6)
if __name__=='__main__':
    F=dict(sanides=sanides,walnut=walnut,leather=leather,parchment=parchment,charti=charti,cloth=cloth,frame=frame,button=button,slot=slot,ring=ring,gems=gems,enamel=enamel,divider=divider,bossbar=bossbar,headpiece=headpiece)
    for k in(sys.argv[1:] or F): rng=np.random.RandomState(1819+len(k)); F[k](); print(k)
