# Η μουσική της γκραβούρας στον πρόλογο (prologos.js, AFI0). Πρωτότυπη, γραμμένη πάνω στους χρόνους της αφήγησης: δεν επαναλαμβάνεται, τελειώνει μόνη της.
# Ένα βαθύ, ακίνητο βουητό από κάτω σε όλη τη διάρκεια. Νταούλια, μεγάλα ντέφια και ξύλα που πλησιάζουν, με ηχογραφημένο σώμα (organa.py). Κορύφωση στο «Στα δερβένια στέλνει στρατό», απότομη σιωπή, κι ύστερα κάτι που δεν είναι στρατός.
# Από τη ρίζα: python3 tools/eisagogi.py
import numpy as np, subprocess, os
src=open(os.path.join(os.path.dirname(__file__),'music.py'),encoding='utf8').read(); exec(src[:src.index('# ---------- 1. εξερεύνηση')])
rng=np.random.default_rng(1819); L=71.0; N=int(L*SR); B=.8; T0=1.0 # χτύπος .8, δεκαπέντε μέτρα των τεσσάρων: από το 1.0 ως το 49.0
dry=np.zeros((N,2)); wet=np.zeros((N,2)); hall=np.zeros((N,2)); nrm=lambda x:x/np.abs(x).max()
MODES=((1,1.),(1.59,.62),(2.14,.42),(2.30,.30),(2.65,.26),(2.92,.20),(3.16,.16),(3.60,.12),(4.15,.08))
def skin(f0,T,vel,edge,dur=1.5,beat=900,nz=.5,glide=.10):
    """δέρμα: τρόποι ταλάντωσης κυκλικής μεμβράνης, ελαφρά ανισότητα στο τέντωμα, το χτύπημα ανεβάζει για λίγο τον τόνο"""
    t=np.arange(int(dur*SR))/SR; x=np.zeros(len(t)); g=1+glide*vel*np.exp(-t/.045); ph=2*np.pi*np.cumsum(g)/SR
    for i,(r,a) in enumerate(MODES):
        d=T/(r**1.15)*rng.uniform(.85,1.15); a=a*(edge**(.5*i) if edge<1 else 1+.25*i*(edge-1))*rng.uniform(.75,1.25)*(.45+.55*vel if i else 1); s=rng.uniform(.002,.007)
        x+=a*np.exp(-t/d)*(np.sin(ph*f0*r*(1-s)+rng.uniform(0,.5))+.6*np.sin(ph*f0*r*(1+s)+rng.uniform(0,.5)))
    b=rng.normal(size=len(t)); x=nrm(x)+nz*vel*(1.0*lp(b,beat*(.6+.8*vel))*np.exp(-t/.011)*3+.25*bp(b,1500,5200)*np.exp(-t/.006)*(.3+vel)); x*=np.minimum(1,t/.0012); return nrm(np.tanh(1.3*x))
def doum(v): # νταούλι, χοντρό κόπανο
    x=skin(rng.choice([56.,58.5])*rng.uniform(.985,1.015),.46,v,1.05,1.9,850,.75,.16); t=np.arange(len(x))/SR; return nrm(x+1.1*bp(x,140,420,1)+.3*v*bp(rng.normal(size=len(x)),240,620)*np.exp(-t/.03))
def verga(v): # το ψηλό δέρμα με τη βέργα
    x=skin(rng.uniform(186,198),.075,v,1.5,.4,2600,.9,.05); t=np.arange(len(x))/SR; return nrm(x+.55*hp(rng.normal(size=len(x)),2300)*np.exp(-t/.013)+.16*hp(rng.normal(size=len(x)),3200)*np.exp(-t/.05))
def _h(a,b,k): n=max(len(a),len(b)); y=np.zeros(n); y[:len(a)]+=a; y[:len(b)]+=k*b; return nrm(y)
def defi(v,rim=0): # μεγάλο ντέφι: μέση ή στεφάνι
    return skin(rng.uniform(208,222),.085,v,1.7,.5,3000,.55,.03) if rim else skin(rng.uniform(88,93),.34,v,.95,1.5,1300,.34,.07)
def xyla(v,k=0): # ξύλο πάνω σε ξύλο
    t=np.arange(int(.22*SR))/SR; f=(880,1190)[k]*rng.uniform(.985,1.015); x=sum(a*np.sin(2*np.pi*f*r*t+rng.uniform(0,1))*np.exp(-t/d) for r,a,d in((1,1,.026),(2.41,.6,.014),(3.9,.35,.008),(5.6,.2,.005)))+.8*bp(rng.normal(size=len(t)),1200,6500)*np.exp(-t/.005); return nrm(x)
import organa as OG
_do,_ve,_de,_xy=doum,verga,defi,xyla
doum=lambda v:_h(OG.doumS(v),_do(v),.55)
verga=lambda v:_h(OG.vergaS(v),_ve(v),.35)
defi=lambda v,rim=0:_h(OG.defiS(v,rim),_de(v,rim),.45)
xyla=lambda v,k=0:_h(OG.xylaS(v,k),_xy(v,k),.30)
def put(x,t,g,pan,far):
    """far 0 μπροστά σου, 1 πίσω από τα βουνά: χάνει τα ψηλά, χαμηλώνει, έρχεται από τον χώρο"""
    x=x+(.9+2.6*far)*bp(x,170,950,1)
    if far>0: x=lp(x,9500*(1-far)**1.7+760,1); x=x*(1-.45*far)
    i=max(0,int(t*SR)); x=x[:max(0,N-i)]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); dl,dr=(0,int(.0006*abs(pan)*SR))[::1 if pan<0 else -1]
    for d,k,c in((dl,l,0),(dr,r,1)):
        y=x[:max(0,N-i-d)]*k*g; dry[i+d:i+d+len(y),c]+=y*(1-.5*far); wet[i+d:i+d+len(y),c]+=y*(.16+.5*far); hall[i+d:i+d+len(y),c]+=y*.55*far**1.5
# κάθε παίκτης: θέση, δική του βιασύνη, δικό του χέρι
PL={'D1':(doum,-.18,.000),'D2':(doum,.30,.006),'D3':(doum,-.62,-.004),'V1':(verga,-.34,-.003),'V2':(verga,.46,.005),'F1':(defi,.66,.004),'F2':(defi,-.78,.007),'R1':(lambda v:defi(v,1),.58,0),'X1':(xyla,-.9,-.002),'X2':(lambda v:xyla(v,1),.86,.003)}
drift={k:0. for k in PL}
def hit(p,bar,beat,v,far,g=1.,tight=1.):
    f,pan,lag=PL[p]; drift[p]=.8*drift[p]+rng.normal()*.0035; t=T0+(bar-1)*4*B+(beat-1)*B+lag+drift[p]*tight+rng.normal()*.0045*tight; v=float(np.clip(v*rng.uniform(.9,1.09),.05,1)); put(f(v),t,g*v**1.5*{'D':1.,'V':.34,'F':.62,'R':.30,'X':.26}[p[0]],pan+rng.normal()*.03,far)
def roll(p,bar,a,b,n,v0,v1,far,g=1.):
    for i in range(n): u=i/(n-1); hit(p,bar,a+(b-a)*(u**.9),(v0+(v1-v0)*u**1.5)*(1 if i%2 else .86),far,g)
far=lambda bar:float(np.interp(bar,[1,4,7,9,12,14,15],[.94,.84,.74,.55,.27,.08,0]))
F=far
# 1-3: ένα νταούλι, μόνο του, πολύ μακριά. Ύστερα η απάντησή του
hit('D1',1,1,.62,F(1),1.5); hit('D1',2,1,.66,F(2),1.5); hit('D2',2,3.5,.34,.97,1.2); hit('D1',3,1,.70,F(3),1.5); hit('D1',3,1.5,.36,F(3),1.3); hit('D2',3,4,.42,.95,1.3)
# 4-6, Γιάννενα: μπαίνει το μεγάλο ντέφι. Μια κοφτή μπαταρία και κενό
for b in(4,5): hit('D1',b,1,.72,F(b),1.45); hit('F1',b,2.5,.5,F(b)); hit('F1',b,3,.36,F(b)); hit('D2',b,4,.48,F(b),1.3)
hit('X1',5,2,.5,.8); hit('X1',5,4.5,.42,.8); hit('D1',6,1,.76,F(6),1.45); hit('F1',6,1.75,.42,F(6)); hit('F2',6,2.5,.5,F(6)); roll('V1',6,3,3.92,9,.22,.8,.62,1.2); hit('D1',6,4,.86,.66,1.5)
# 7-8, ο όρκος: μόνο ξύλα και στεφάνια, χαμηλά, σαν να μην πρέπει ν' ακουστούν
for b,P in((7,((1,'X1',.5),(1.75,'X2',.36),(2.5,'X1',.44),(3.25,'R1',.4),(4,'X2',.5))),(8,((1,'X1',.52),(1.5,'R1',.3),(1.75,'X2',.4),(2.5,'X1',.46),(3,'R1',.34),(3.25,'X2',.44),(3.75,'X1',.36),(4,'X2',.52),(4.5,'R1',.42)))):
    for a,p,v in P: hit(p,b,a,v,.5,1.05)
    hit('D1',b,1,.45,.84,1.3)
hit('D3',8,4,.55,.8,1.4); hit('D3',8,4.5,.66,.76,1.4)
# 9-10, η Πόλη: δύο νταούλια μαζί, όγδοα από κάτω
for b in(9,10):
    for p in('D1','D2'): hit(p,b,1,.84,F(b),1.25); hit(p,b,1.5,.5,F(b),1.1); hit(p,b,3,.7,F(b),1.2)
    for i in range(8): hit('F1' if i%2 else 'F2',b,1+i*.5,(.56,.3,.4,.34,.52,.3,.46,.4)[i],F(b))
    for a in((2,3.75) if b==9 else(2,2.75,3.75,4.25)): hit('V1',b,a,.52,F(b))
roll('V2',10,4.25,4.97,7,.3,.85,.4,1.3)
# 11-12, η Αυτοκρατορία: τρίηχα στο ντέφι πάνω σε ίσια ξύλα, τα χαμηλά αλλάζουν θέση σε κάθε μέτρο
for b,dd in((11,(1,2.5,3.5)),(12,(1,1.75,3,4.25))):
    for a in dd: hit('D1',b,a,.86 if a==1 else .66,F(b),1.15); hit('D3',b,a,.7 if a==1 else .45,F(b),1.1)
    hit('D2',b,2 if b==11 else 2.5,.55,F(b),1.1); hit('D2',b,4,.66,F(b),1.1)
    for i in range(12): hit('F1' if i%3 else 'F2',b,1+i/3,(.6,.32,.38)[i%3],F(b),.95)
    for i in range(8): hit('X1' if i%2 else 'X2',b,1+i*.5,.42 if i%2 else .55,F(b))
    for a in((2,3,4.5) if b==11 else(1.5,2,2.75,3.5,4,4.5,4.75)): hit('V1',b,a,.6,F(b))
# 13: όλοι μαζί τρεις φορές, ύστερα μισό μέτρο τίποτα
for a,v in((1,.92),(1.75,.8),(2.5,.95)):
    for p in('D1','D2','D3','F1','F2','V1','V2'): hit(p,13,a,v,F(13),1.05,.6)
for i in range(6): hit('X1' if i%2 else 'X2',13,3.25+i*.25,.3+.07*i,.2)
roll('V1',13,4.25,4.96,8,.3,.9,.15,1.3)
# 14: δέκατα έκτα μοιρασμένα ανάμεσα σε δύο βέργες, χαμηλά σε ζευγάρια
for a in(1,1.25,2.5,3,3.25,4.5): hit('D1',14,a,.92 if a%1==0 else .7,F(14),1.05); hit('D3',14,a+.0,.72,F(14),1.)
for a in(2,2.25,3.75,4,4.75): hit('D2',14,a,.74,F(14),1.05)
ac=(1,.4,.5,.75,.42,.5,.9,.45,.8,.4,.55,.7,.5,.85,.55,.9)
for i in range(16): hit('V1' if i%2==0 else 'V2',14,1+i*.25,.34+.5*ac[i],F(14),1.05); hit('X1' if i%4<2 else 'X2',14,1+i*.25,.30+.25*ac[(i+5)%16],F(14))
for i in range(12): hit('F1' if i%2 else 'F2',14,1+i/3,.62 if i%3==0 else .42,F(14))
# 15: η κορύφωση. Χτυπήματα όλων που στενεύουν, μια μπαταρία, ένα τελευταίο, σιωπή
AL=('D1','D2','D3','F1','F2','V1','V2','X1','X2')
for a,v in((1,1),(1.75,.86),(2.25,.92),(2.75,.96),(3,1)):
    for p in AL: hit(p,15,a,v,0,1.08,.5)
for i in range(13): hit('V1' if i%2 else 'V2',15,1+i*.1667,.45+.03*i,0,1.05)
roll('V1',15,3.1,3.96,17,.3,1,0,1.35); roll('V2',15,3.14,3.97,16,.3,1,0,1.3); roll('D2',15,3.25,3.95,9,.4,.95,0,.9); roll('F2',15,3.2,3.95,10,.4,.9,0,1.)
for p in AL: hit(p,15,4,1,0,1.3,.35)
CUT=T0+(14*4+3)*B # 48.2
# ---------- χώρος: κοντός, σκούρος. Για τα μακρινά, μια ράχη που απαντά
def conv(x,ir):
    M=N+len(ir); return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N] for c in(0,1)],1)
def room(T,dark): n=int(T*1.4*SR); t=np.arange(n)/SR; q=np.stack([lp(rng.normal(size=n)*np.exp(-6.9*t/T),dark) for _ in(0,1)],1); q[:int(.012*SR)]*=.2; return q/np.sqrt((q**2).sum(0))
val=np.zeros((int(1.9*SR),2)); 
for d,g,c in((.34,.5,0),(.47,.42,1),(.83,.24,1),(1.02,.2,0),(1.5,.1,0)): i=int(d*SR); k=int(.11*SR); val[i:i+k,c]+=g*lp(rng.normal(size=k)*np.hanning(k),900)/np.sqrt(k*.06)
bus=lambda: dry+.85*conv(wet,room(.75,2300))+.6*conv(hall,val)
def after():
    # μετά τη σιωπή: όχι στρατός. Ένα ντέφι που δεν βρίσκει τον χτύπο του, κι ένα νταούλι που φεύγει
    for t,v,f in((51.15,.42,.45),(51.62,.26,.5),(54.35,.36,.5),(54.78,.2,.55)): put(defi(v),t,.62*v**1.5*1.7,.1,f)
    for t,v,f in((57.3,.55,.9),(60.6,.46,.94),(63.9,.36,.97)): put(doum(v),t,1.4*v**1.5,-.2,f)
# ---------- δοξάρια, χαμηλά. Ρε και φρύγιο μι ύφεση, με μόρια που δεν κάθονται
def cello(sm,T,g,t,pan,att=2.5,rel=1.2,br=.5,wob=.05,cutoff=None):
    n=int(T*SR); k=np.arange(n)/SR; f=sm+wob*lp(rng.normal(size=n),.9,1)*60+.03*np.sin(2*np.pi*(4.4+.5*np.sin(k*.7))*k); x=np.zeros(n)
    for d in(-.045,.0,.05): ph=np.cumsum(hz(f+d))/SR+rng.random(); x+=(ph%1)*2-1
    x=lp(x,1500*br+260,1); x=.8*x+.8*bp(x,95,150,1)+.55*bp(x,210,300,1)+.25*bp(x,480,700,1)+bp(rng.normal(size=n),900,3600,1)*.05*br; x=nrm(x)*np.minimum(1,k/att)**1.3*(np.minimum(1,(T-k)/rel))*(.82+.18*np.sin(2*np.pi*.17*k+t))
    if cutoff: x[int((cutoff-t)*SR):]*=0
    i=int(t*SR); x=x[:N-i]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); s=np.stack([x*l,x*r],1)*g; dry[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*.35
# ---------- λύρα: τρία σπασμένα μοτίβα. Δεν καταλήγουν
def lyra(notes,T,t,g,pan,br=.6):
    x=lp(bowed(notes,T,br,.009),3000,1); i=int(t*SR); x=x[:N-i]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); s=np.stack([x*l,x*r],1)*g; dry[i:i+len(x)]+=s*.7; wet[i:i+len(x)]+=s*.7
def LY(k):
    if k: return lyra([(0,-5,0),(1.9,-4,1),(2.9,-5.3,0),(4.0,-8,0)],6.4,58.2,.048,.15,.5)
    lyra([(0,-5,0),(1.5,-4,1),(2.4,-5,0)],4.2,10.9,.050,.3); lyra([(0,0,0),(1.7,1,0),(2.3,-.15,0),(3.1,-2,0)],5.0,20.6,.055,-.3); lyra([(0,1,0),(1.1,.4,0),(1.9,-4,0)],3.6,30.2,.05,.25,.7)
for sm,T,g,t,pan,br in((-24,20,.10,6.5,-.2,.25),(-12,12.5,.06,14,.35,.3),(-24,23,.13,25.6,-.15,.4),(-23,9.6,.055,29.8,.4,.35),(-17,13,.07,33,.5,.45),(-12,9.6,.08,39.4,-.5,.6),(-11,6.6,.075,42.6,.45,.7),(-5.5,3.4,.06,45.8,.0,.8)):
    T=min(T,CUT-t) if t+T>CUT-.6 or t>25 and t+T>44 else T; cello(sm,T,g,t,pan,min(3,T*.45),.05 if abs(t+T-CUT)<.01 else 2.,br)
# ---------- το βουητό: χαμηλό ρε με γείτονα μισό τόνο πιο πάνω που μπαίνει και βγαίνει, δοξάρι σε μέταλλο παιγμένο πολύ αργά, δέρμα που κυλά στο βάθος
def drone(T0d,T,env,g=1.,dark=0.):
    n=int(T*SR); t=np.arange(n)/SR; sl=lambda f,p: .5+.5*np.sin(2*np.pi*f*t+p); y=np.zeros((n,2)); e=np.interp(t,[a for a,_ in env],[b for _,b in env])
    for f,a,q,w in ((36.71,1.,0,.05),(36.95,.8,1,.043),(55.0,.42,2,.037),(73.42,.62,3,.061),(73.9,.5,4,.047),(77.78,.34,5,.029),(110.0,.26,1.5,.053),(146.8,.17,2.5,.041),(155.6,.10,.7,.033),(220.0,.055,3.3,.071)):
        ph=2*np.pi*np.cumsum(f*(1+.0016*np.sin(2*np.pi*w*1.7*t+q)))/SR; x=sum(np.sin(k*ph+q*k)/k**1.15 for k in range(1,9)); x*=a*(.55+.45*sl(w,q)); pn=.5+.42*np.sin(q*2.1); y[:,0]+=x*np.cos(pn*np.pi/2); y[:,1]+=x*np.sin(pn*np.pi/2)
    c=560*(1-.45*dark); lo=flt2(y,c*.55); hi=flt2(y,c*2.1)-lo; op=(.18+.82*(e/max(1e-6,e.max()))**1.6)[:,None]; y=lo+.75*hi*op
    def lay(p,rate,gain,lo_,hi_,pan): # μακρύ δείγμα, αργό, χωρίς αρχή
        x=load('vcsl',p,rate); x=x[int(.25*SR):]; k=int(1.2*SR); x=x[:len(x)-int(.1*SR)]; z=np.zeros(n); at=0; i=0
        while at<n: q=x[::-1] if i%2 else x; q=q*np.minimum(1,np.arange(len(q))/k)*np.minimum(1,(len(q)-np.arange(len(q)))/k); m_=min(n-at,len(q)); z[at:at+m_]+=q[:m_]; at+=max(1,len(q)-k); i+=1
        z=flt(z,[lo_,hi_],'band'); z*=gain/np.sqrt((z**2).mean()); return np.stack([z*np.cos((pan+1)*np.pi/4),z*np.sin((pan+1)*np.pi/4)],1)
    rm=np.sqrt((y**2).mean()); y/=rm
    y+=lay(VI+'Vibraphone/Bowed/Vibes_bowed_A2_rr1_Main.wav',.3337,.30,90,900,-.5)*(.4+.6*sl(.031,1))[:,None]*op+lay(VI+'Suspended Cymbal 1/susCymb1_bow_7.wav',.20,.20,160,1500,.6)*(.3+.7*sl(.023,3))[:,None]*op
    y+=lay(VC+'Bass Drum 2/bassdrum_roll_pp.wav',.62,.34,28,300,.1)*(.35+.65*sl(.047,2))[:,None]
    air=flt(rng.normal(size=n),[180,620],'band'); air/=np.sqrt((air**2).mean()); y+=.13*(air*(.3+.7*sl(.083,.5)))[:,None]
    y*=e[:,None]*g*.165; i=int(T0d*SR); m_=min(N-i,n); dry[i:i+m_]+=y[:m_]; wet[i:i+m_]+=.22*y[:m_]
def flt2(y,f): return np.stack([flt(flt(y[:,c],f),f) for c in(0,1)],1)
from deigmata import load,flt,VC,VI
drone(0,CUT+.25,[(0,0),(1.6,.75),(4.5,1.),(7.4,.62),(10.5,.9),(16,.7),(19,.5),(25,.55),(28,1.05),(33,.85),(41,1.15),(CUT-1.2,1.5),(CUT+.05,1.5),(CUT+.25,1.2)])
LY(0)
i=int((CUT+.30)*SR); j=int(.34*SR); cut=np.ones(N); cut[i:i+j]=np.linspace(1,0,j)**1.5; cut[i+j:]=0; pre=bus()*cut[:,None]; dry[:]=0; wet[:]=0; hall[:]=0 # η ουρά κόβεται: αληθινή σιωπή
after()
# κάτι άλλο: δύο κοντινοί τόνοι που τρίβονται, γυαλί στο δοξάρι
for sm,g,p in((-24,.085,0),(-22.9,.05,-.5),(1.0,.014,.6),(1.55,.012,-.65),(8.4,.006,.2)): cello(sm,7.0 if sm<0 else 5.4,g,49.5 if sm<0 else 50.2,p,2.2,2.6,.3 if sm<0 else .8,.09)
cello(-24,10.5,.055,56.2,-.1,3,4,.2)
drone(49.4,17.5,[(0,0),(1.6,.85),(4.6,.95),(6.6,.55),(11,.6),(14,.32),(17.5,0)],1.,.5)
LY(1); m=pre+bus(); m*=(10**(np.interp(np.arange(N)/SR,[0,24,26.5,38,41.5,45.6],[0,-.5,-2.5,-2.5,-1.5,1.5])/20))[:,None]; m=hp(m.T,32).T; lo=lp(m.T,120).T; q=np.abs(lo)/np.abs(lo).max(); m=m-lo+np.tanh(lo*1.6)/1.6*.92+.55*lp(hp((np.sign(lo)*q**.55*np.abs(lo).max()*.5).T,210),950).T # αρμονικές του νταουλιού, για μικρά ηχεία
m/=np.abs(m).max(); m=np.tanh(1.5*m)/np.tanh(1.5)*.94; m[-int(2*SR):]*=np.linspace(1,0,int(2*SR))[:,None]
if os.environ.get('WAV'): import scipy.io.wavfile as W; W.write(os.environ['WAV'],SR,(m*32767).astype('<i2'))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k','music_eisagogi.mp3'],input=(m*32767).astype('<i2').tobytes(),check=True)
for a in range(0,int(L),3): q=m[a*SR:(a+3)*SR]; print(a,round(20*np.log10(np.sqrt((q**2).mean())+1e-6),1),round(20*np.log10(np.abs(q).max()+1e-6),1))
print('σιωπή',20*np.log10(np.abs(m[int(48.95*SR):int(49.35*SR)]).max()+1e-9),os.path.getsize('music_eisagogi.mp3'))
