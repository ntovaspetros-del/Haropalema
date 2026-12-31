# Το τζίνι του Ρετζέπ: σμιλεύεται με αποστάσεις (SDF), γίνεται πλέγμα, και γράφεται στο tzini_m.js. Τρέχει από τη ρίζα: python3 tools/tzini.py
import numpy as np, base64, json
from skimage.measure import marching_cubes
import fast_simplification as fs
rng=np.random.default_rng(1819)
V=lambda *a: np.array(a,float)
def cap(p,a,b,ra,rb):
    a,b=V(*a),V(*b); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(p,c,r): q=(p-V(*c))/V(*r); k=np.linalg.norm(q,axis=-1); return (k-1)*min(r)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
G=rng.uniform(-1,1,(33,33,33))
def noise(p,f,o=0):
    q=(p*f+o)%32; i=q.astype(int); u=q-i; u=u*u*(3-2*u); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): r=r+G[i[...,0]+dx,i[...,1]+dy,i[...,2]+dz]*(u[...,0] if dx else 1-u[...,0])*(u[...,1] if dy else 1-u[...,1])*(u[...,2] if dz else 1-u[...,2])
    return r
def chain(p,pts,k=.05):
    d=None
    for (a,ra),(b,rb) in zip(pts,pts[1:]): c=cap(p,a,b,ra,rb); d=c if d is None else smin(d,c,k)
    return d
sx=lambda p: np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
def torso(p):
    q=sx(p); d=chain(p,[((0,-2.6,-.55),.10),((0,-1.9,-.30),.24),((0,-1.15,-.10),.34),((0,-.55,0),.42)],.25)
    d=smin(d,ell(p,(0,.12,.0),(.80,.72,.50)),.22)                       # κλουβί
    d=smin(d,cap(q,(.10,.62,-.08),(1.02,.66,-.10),.30,.27),.18)           # ώμοι
    d=smin(d,ell(q,(.42,.34,.34),(.36,.24,.17)),.09)                     # στήθος
    d=smin(d,ell(q,(1.10,.58,-.08),(.33,.36,.33)),.10)
    d=smin(d,cap(q,(.07,.72,.36),(.92,.80,.10),.055,.05),.05)             # κλείδες
    d=smin(d,chain(p,[((0,.62,-.05),.33),((0,1.02,.20),.25),((0,1.30,.42),.22)],.1),.14)
    for i in range(3): d=smin(d,cap(q,(.10,.78,.36),(.20,1.28,.44-.1*i),.035,.03),.05) # τένοντες στον λαιμό
    rib=np.sin((p[...,1]*13-np.abs(p[...,0])*4.5+p[...,2]*2)); band=np.clip((.28-p[...,1])*3,0,1)*np.clip((p[...,1]+.75)*3,0,1)
    d=d-.030*rib*band*np.clip(q[...,0]*3,0.1,1)
    d=smax(d,-ell(p,(0,-.72,.42),(.30,.46,.22)),.12)                     # ρουφηγμένη κοιλιά
    for i in range(12): y=.95-.22*i; z=-.42 if y>-.5 else -.42+(-.5-y)*.02-.10*(-.5-y); d=smin(d,cap(p,(0,y,z-.02),(0,y+.10,z-.20),.07,.015),.05) # αγκάθια στη ράχη
    fr=np.clip((-1.0-p[...,1])*.9,0,1); return d-.012*noise(p,9)-.02*noise(p,4)-fr*.12*noise(p*V(1,.35,1),4.5,7)
def skull(p):
    q=sx(p); d=ell(p,(0,.10,-.10),(.29,.27,.36)); d=smin(d,chain(p,[((0,.06,.10),.235),((0,-.03,.48),.155),((0,-.075,.86),.120)],.08),.10)
    d=smin(d,cap(q,(.10,.235,.14),(.265,.17,.04),.062,.075),.045)          # φρύδι
    d=smin(d,cap(q,(.24,.02,.02),(.13,-.06,.42),.060,.040),.05)           # ζυγωματικό
    d=smin(d,cap(p,(0,.17,.25),(0,.045,.88),.045,.050),.05)
    d=smax(d,-ell(q,(.178,.115,.235),(.082,.062,.105)),.03)               # κόγχες
    d=smax(d,-ell(q,(.052,-.005,.965),(.028,.050,.070)),.015)
    d=smax(d,-cap(q,(.155,-.01,.30),(.09,-.03,.72),.030,.020),.03)
    d=smax(d,-ell(p,(0,-.20,.52),(.105,.085,.46)),.03)
    d=d+.007*np.sin(p[...,2]*46+q[...,0]*20)*np.clip((p[...,2]-.4)*4,0,1)*np.clip(p[...,1]*8+.6,0,1)
    d=smin(d,cap(p,(0,.0,-.3),(0,-.28,-.42),.18,.20),.10)
    # κέρατα: ανοίγουν πίσω και γυρίζουν μπροστά
    P=[((.17,.27,-.10),.100),((.36,.46,-.28),.090),((.60,.52,-.46),.076),((.82,.42,-.46),.062),((.93,.22,-.28),.046),((.90,.06,-.04),.028),((.82,.02,.10),.008)]
    h=chain(q,P,.05); a=np.linalg.norm(q-V(.17,.27,-.10),axis=-1); h=h-.010*np.sin(a*52); d=smin(d,h,.03)
    for i in range(7):                                                  # δόντια πάνω
        z=.92-.085*i; x=.050+.075*min(1,i*.33); L=(.19 if i==1 else .115-.008*i); d=np.minimum(d,cap(q,(x,-.10,z),(x*.94,-.12-L,z+.02),.024,.003))
    return d-.006*noise(p,14)
def jaw(p): # άξονας στο (0,0,0), εκεί που ενώνεται
    q=sx(p); d=chain(q,[((.20,.03,.0),.060),((.185,-.12,.12),.062),((.11,-.13,.55),.046),((.030,-.10,.88),.050)],.04); d=smin(d,ell(p,(0,-.13,.86),(.060,.050,.080)),.04); d=smin(d,ell(p,(0,-.10,.40),(.10,.022,.34)),.04)
    for i in range(7): z=.88-.090*i; x=.040+.105*min(1,i*.3); L=(.17 if i==1 else .10-.007*i); d=np.minimum(d,cap(q,(x,-.10,z),(x*.96,-.08+L,z+.025),.022,.003))
    return d-.005*noise(p,14)
def upper(p): # ώμος στο 0, αγκώνας στο -1.25
    d=chain(p,[((0,.04,0),.24),((.02,-.35,0),.205),((0,-.80,0),.145),((0,-1.25,0),.135)],.12); d=smin(d,ell(p,(0,-.44,.115),(.125,.33,.115)),.07); d=smin(d,ell(p,(.02,-.50,-.125),(.12,.36,.10)),.07); d=smin(d,ell(p,(0,-1.27,-.09),(.075,.09,.09)),.05)
    return d-.010*np.sin(p[...,0]*30+p[...,1]*7+3*noise(p,3))*np.clip(1-abs(p[...,1]+.6),0,1)-.010*noise(p,8)
def fore(p): # αγκώνας στο 0, καρπός στο -1.30, παλάμη και τέσσερα μακριά δάχτυλα
    d=chain(p,[((0,.02,0),.140),((.03,-.32,.02),.168),((0,-.85,0),.098),((0,-1.28,0),.088)],.1); d=smin(d,cap(p,(-.09,-.2,.06),(-.03,-.95,.05),.075,.035),.05)
    for i in range(5): y=-.25-.17*i; d=smin(d,cap(p,(.03,y,-.12),(.05,y-.10,-.27+.02*i),.045,.006),.03)
    d=smin(d,ell(p,(0,-1.47,.02),(.185,.20,.085)),.07)
    F=[(-.150,-1.60,1.00),(-.052,-1.66,1.12),(.050,-1.65,1.08),(.148,-1.57,.92)]
    for x,y,L in F:
        s=x*.9; a=(x,y,.02); b=(x+s*.45,y-.30*L,-.02); c=(x+s*.75,y-.56*L,.13); e=(x+s*.8,y-.74*L,.30); g=(x+s*.75,y-1.02*L,.53)
        d=smin(d,chain(p,[(a,.060),(b,.050),(c,.046),(e,.036)],.02),.035); d=smin(d,ell(p,b,(.062,.062,.062)),.02); d=smin(d,ell(p,c,(.056,.056,.056)),.02); d=np.minimum(d,chain(p,[(e,.036),((e[0],e[1]-.14*L,e[2]+.10),.026),(g,.002)],.01))
    a,b,c,g=(.17,-1.42,.05),(.34,-1.56,.16),(.38,-1.74,.32),(.36,-1.98,.50); d=smin(d,chain(p,[(a,.066),(b,.052),(c,.040)],.02),.04); d=np.minimum(d,cap(p,c,g,.036,.002)); return d-.006*noise(p,12)
def mesh(f,lo,hi,h,tri):
    lo,hi=V(*lo),V(*hi); n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+np.arange(n[i])*h for i in range(3)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=np.concatenate([f(P[i:i+24]) for i in range(0,n[0],24)])
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+lo; t=t[:,::-1]
    if len(t)>tri: v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),1-tri/len(t))
    v=v.astype(float); e=.012; N=np.stack([f(v+V(*(e*(np.arange(3)==i))))-f(v-V(*(e*(np.arange(3)==i)))) for i in range(3)],-1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a); flip=(fn*N[t[:,0]]).sum(1)<0; t[flip]=t[flip][:,::-1]
    # σκίαση στις κοιλότητες, αλάτι στις ράχες που κοιτούν πάνω, φλέβες που φέγγουν
    ao=np.ones(len(v)); 
    for k,s in((.05,.45),(.12,.35),(.26,.30)): ao-=s*np.clip(1-f(v+N*k)/k,0,1)
    ao=np.clip(ao,.12,1); salt=np.clip((N[:,1]-.15)*1.4+noise(v,6)*1.3-.55,0,1)*np.clip(ao*1.6-.5,0,1); base=np.array([.150,.128,.175])*(1+.35*noise(v,3)[:,None]); col=base*(.25+.75*ao[:,None]); col=col*(1-salt[:,None])+np.array([.70,.69,.66])*salt[:,None]
    ve=np.abs(noise(v*V(1,.5,1),2.6,3)+.35*noise(v,7,9)); gl=np.clip(1-ve/.045,0,1)*np.clip(ao*1.5-.3,0,1)*(1-salt)
    print(f.__name__,len(v),len(t)); return v,N,col,gl,t
def teeth(v,col,m): col[m]=np.array([.78,.72,.56])
out={}
for f,lo,hi,h,tri in((torso,(-1.7,-2.9,-1.1),(1.7,1.6,1.0),.030,15000),(skull,(-1.1,-.75,-.75),(1.1,.75,1.15),.0165,15000),(jaw,(-.35,-.3,-.15),(.35,.2,1.05),.0125,5000),(upper,(-.4,-1.5,-.4),(.4,.4,.4),.019,3600),(fore,(-.5,-3.0,-.5),(.7,.3,.75),.0185,9000)):
    v,N,c,gl,t=mesh(f,lo,hi,h,tri)
    if f is skull: # δόντια και κέρατα στο χρώμα του κόκαλου
        a=np.abs(v[:,0]); m=(v[:,1]<-.125)&(v[:,2]>.30)&(a<.16); c[m]=[.74,.66,.48]; gl[m]=0; m=(a>.24)&((v[:,1]>.30)|(a>.42)); c[m]=c[m]*.4+np.array([.20,.165,.13]); gl[m]=0
        m=np.linalg.norm((np.stack([a,v[:,1],v[:,2]],-1)-V(.178,.115,.235))/V(.09,.07,.11),axis=1)<1.02; c[m]*=.2
    if f is jaw: m=v[:,1]>-.055; m&=v[:,2]>.28; c[m]=[.74,.66,.48]; gl[m]=0
    if f is fore: m=(v[:,2]>.36)&(v[:,1]<-1.8); c[m]=c[m]*.3+np.array([.03,.045,.07]); gl[m]=.10
    s=float(np.abs(v).max()); b=lambda a,d: base64.b64encode(np.ascontiguousarray(a.astype(d)).tobytes()).decode()
    out[f.__name__]=dict(s=round(s,5),v=b(np.round(v/s*32767),'<i2'),n=b(np.round(N*127),'i1'),c=b(np.round(np.clip(np.concatenate([c,gl[:,None]],1),0,1)*255),'u1'),t=b(t,'<u2'))
    np.savez(f'/tmp/tz/{f.__name__}.npz',v=v,t=t,c=c)
# ---------- ο Χάρος: μοβ βελούδο, χρυσά σιρίτια, καλπάκι με φτερό. Ένα κομμάτι, σβήνει χαμηλά
def harilis(p):
    q=sx(p); y=p[...,1]; an=np.arctan2(p[...,0],p[...,2]); fold=.030*np.sin(an*13+y*2.5)*np.clip(-y*.9+.1,0,1)
    r=np.hypot(p[...,0],p[...,2]*1.18); R=.20+.34*np.clip(-y,0,2)**1.1+.03*np.exp(-((y-.05)/.12)**2); d=(np.maximum(r-R+fold,np.maximum(y-.55,-y-1.75)))*.72
    d=smin(d,cap(q,(.05,.50,-.01),(.30,.46,-.02),.13,.105),.08)                           # ώμοι
    sl=cap(q,(.33,.42,.0),(.46,.02,.26),.10,.20); sl=smax(sl,-cap(q,(.44,.08,.23),(.50,-.12,.36),.13,.20),.02); d=smin(d,sl,.05) # φαρδιά μανίκια
    d=np.minimum(d,chain(q,[((.43,.10,.22),.035),((.44,.02,.40),.030),((.42,.0,.47),.036)],.02))
    for i in range(4): x=.375+.030*i; d=np.minimum(d,chain(p if 0 else q,[((x,.0,.47),.016),((x,-.02,.57),.014),((x-.01,-.09,.61),.010)],.01))
    d=smin(d,cap(q,(.0,.56,.0),(.17,.66,-.06),.05,.05),.05)                               # γιακάς
    h=p-V(0,.84,.05); hq=sx(h); s=ell(h,(0,.05,-.02),(.150,.165,.175)); s=smin(s,ell(h,(0,-.085,.055),(.092,.085,.095)),.05); s=smin(s,cap(hq,(.10,-.005,.075),(.115,-.015,.0),.026,.022),.03)
    s=smax(s,-ell(hq,(.058,.022,.150),(.040,.036,.060)),.012); s=smax(s,-ell(h,(0,-.045,.165),(.018,.030,.040)),.008); s=smax(s,-cap(h,(-.045,-.098,.150),(.045,-.098,.150),.006,.006),.006)
    d=np.minimum(d,s); hat=np.maximum(np.hypot(h[...,0],h[...,2]+.02)-(.158+.075*np.clip((h[...,1]-.10)/.34,0,1)),np.maximum(h[...,1]-.44,.10-h[...,1])); d=np.minimum(d,smin(hat,np.maximum(np.abs(np.hypot(h[...,0],h[...,2]+.02)-.170)-.026,np.abs(h[...,1]-.13)-.045),.02))
    d=np.minimum(d,chain(p,[((.17,1.02,.08),.012),((.26,1.36,.02),.034),((.20,1.66,-.16),.050),((.04,1.78,-.36),.030),((-.08,1.70,-.50),.006)],.03)) # φτερό
    fr=np.clip((-1.05-y)*1.5,0,1); return d-fr*.10*noise(p*V(1,.4,1),6,3)
v,N,c,gl,t=mesh(harilis,(-.85,-1.85,-.7),(.85,1.9,.85),.0155,20000); a=np.abs(v[:,0]); y=v[:,1]; h=v-V(0,.84,.05); hr=np.linalg.norm(h*V(1,.9,.9),axis=1); lum=np.clip(c.max(1)/.30,.12,1)[:,None]
sk=(hr<.205)&(h[:,1]<.105)&(y>.66); hd=(a>.34)&(v[:,2]>.385)&(y<.12); hat=(h[:,1]>=.075)&~sk&(y<1.31)&(np.hypot(v[:,0],v[:,2]-.03)<.26); fea=(y>.98)&~hat&~sk; an=np.arctan2(v[:,0],v[:,2])
br=(np.sin(v[:,0]*34+np.sin(y*30)*1.2)*np.sin(y*34+np.cos(v[:,0]*28))>.62); col=np.array([.36,.045,.50])*lum; col[br]=(np.array([.62,.16,.72])*lum)[br]
front=(v[:,2]>.05)&(a<.050+.012*np.sin(y*40)); cuff=(a>.40)&(np.abs(v[:,2]-.33+.25*(y+.05))<.040)&(y<.30); hem=(np.abs(np.sin(y*3.6+.5))<.05)&(y<-.2); sash=(np.abs(y-.06)<.075)&(a<.33); gold=np.array([.80,.52,.14])*lum; g=front|cuff|hem; col[g]=gold[g]; col[sash]=(np.array([.85,.16,.55])*lum)[sash]
bone=np.array([.80,.75,.62])*lum; col[sk|hd]=bone[sk|hd]; eye=(np.linalg.norm((np.stack([a,h[:,1],h[:,2]],1)-V(.058,.022,.135))/V(.040,.036,.05),axis=1)<1.0); col[eye&sk]=[.02,.0,.03]; col[hat]=(np.array([.20,.02,.30])*lum)[hat]; band=hat&(h[:,1]<.18); col[band]=gold[band]; col[fea]=(np.array([.78,.20,.88])*np.clip(lum,.4,1))[fea]
gl=np.zeros(len(v)); gl[g|band]=.22; gl[fea]=.35; gl[eye&sk]=0
s=float(np.abs(v).max()); b=lambda a,d: base64.b64encode(np.ascontiguousarray(a.astype(d)).tobytes()).decode(); out['harilis']=dict(s=round(s,5),v=b(np.round(v/s*32767),'<i2'),n=b(np.round(N*127),'i1'),c=b(np.round(np.clip(np.concatenate([col,gl[:,None]],1),0,1)*255),'u1'),t=b(t,'<u2'))
open('tzini_m.js','w').write('// φτιάχνεται από το tools/tzini.py. Μην το αλλάζεις με το χέρι\nconst TZM='+json.dumps(out,separators=(',',':'))+';\n')
