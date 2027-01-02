# Πρωτότυπη μουσική του παιχνιδιού. Όλα παίζονται σε κυκλικό χρόνο, ώστε κάθε κομμάτι να επαναλαμβάνεται χωρίς ραφή.
import numpy as np, subprocess, sys
from scipy.signal import lfilter, butter, sosfilt, iirpeak
from functools import lru_cache
SR=44100; D3=146.832; rng=np.random.default_rng(1826)
hz=lambda s:D3*2**(s/12)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,min(f,20000),fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def peak(x,f,q,g): b,a=iirpeak(f,q,fs=SR); return x+g*lfilter(b,a,x)
class Song:
    def __init__(s,L): s.n=int(L*SR); s.dry=np.zeros((s.n,2)); s.wet=np.zeros((s.n,2)); s.gate=np.zeros((s.n,2))
    def put(s,x,t,g=1,pan=0,rev=.3,gate=0):
        i=(int(t*SR)+np.arange(len(x)))%s.n; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
        st=np.stack([x*l,x*r],1)*g
        for a,k in((s.dry,1),(s.wet,rev),(s.gate,gate)):
            if k: np.add.at(a,i,st*k) if len(x)>s.n else a.__setitem__(i,a[i]+st*k)
    def space(s,x,T,dark,pre=.02,cut=None):
        n=min(s.n,int(T*1.6*SR)); t=np.arange(n)/SR; out=np.zeros_like(x)
        for c in(0,1):
            ir=rng.normal(size=n)*np.exp(-6.9*t/T); ir=.65*lp(ir,dark)+.35*lp(ir,dark*.35)
            if cut: ir=rng.normal(size=n)*np.exp(-2.2*t/cut)*(t<cut); ir=lp(ir,dark)
            ir=np.roll(ir,int(pre*SR)); ir[:int(pre*SR)]=0; ir/=np.sqrt((ir**2).sum()); k=np.zeros(s.n); k[:n]=ir
            out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c])*np.fft.rfft(k),s.n)
        return out
    def mix(s,T=3.4,dark=4200,wet=1.,rms=.115):
        m=s.dry+wet*s.space(s.wet,T,dark)+.9*s.space(s.gate,.3,6500,.004,.24)
        F=np.fft.rfft(m,axis=0); f=np.fft.rfftfreq(s.n,1/SR); F*=(1/(1+(38/np.maximum(f,1e-3))**6))[:,None]*(1-.0*f)[:,None]; m=np.fft.irfft(F,s.n,axis=0)
        for _ in range(2): m*=rms/np.sqrt((m**2).mean()); m=np.tanh(m*1.25)/1.25
        return m*min(1,.92/np.abs(m).max())
# ---------- όργανα
@lru_cache(None)
def pluck(sm,bright=.5,dur=3.2,var=0):
    """λαούτο: διπλή χορδή με νύχι"""
    n=int(dur*SR); out=np.zeros(n)
    for det in(-.055,.06):
        f=hz(sm+det); N=SR/f-.5; Ni=int(N); fr=N-Ni; ex=np.zeros(n); b=rng.uniform(-1,1,Ni+1); b=lp(b,2200+6500*bright,1); p=max(2,int(Ni*.13)); b=b-np.roll(b,p); ex[:Ni+1]=b
        g=.9968-.0022*max(0,sm/24); a=np.zeros(Ni+3); a[0]=1; w=.5; a[Ni]=-g*(1-fr)*w; a[Ni+1]=-g*((1-fr)*w+fr*w); a[Ni+2]=-g*fr*w; out+=lfilter([1],a,ex)
    out=peak(peak(peak(out,115,3,.5),235,4,.7),480,5,.4); out[:260]+=hp(rng.normal(size=260),2500,1)*np.linspace(1,0,260)*.35*bright
    out*=np.minimum(1,(n-np.arange(n))/(SR*.08)); return out/np.abs(out).max()
def bowed(notes,T,bright=1.,vib=.011):
    """λύρα: notes=[(χρόνος, νότα, στολίδι)], συνεχές δοξάρι με γλιστρήματα"""
    n=int(T*SR); t=np.arange(n)/SR; f=np.zeros(n); amp=np.zeros(n)+1; prev=notes[0][1]
    for i,(s0,sm,orn) in enumerate(notes):
        a=int(s0*SR); e=int((notes[i+1][0] if i+1<len(notes) else T)*SR); k=t[a:e]-s0; g=sm+(prev-sm)*np.exp(-k/.035)
        if orn: g=g+orn*((k>.09)&(k<.16)) + orn*((k>.24)&(k<.30))
        g=g+12*np.log2(1+vib*np.sin(2*np.pi*(5.3+.4*np.sin(k))*k)*np.clip((k-.22)/.5,0,1)); f[a:e]=g; amp[a:e]*=1-.38*np.exp(-k/.045) ; prev=sm
    f=lp(f-f[0],38,1)+f[0]; ph=np.cumsum(hz(f)/SR); x=(ph%1)*2-1; x=.7*x+.3*(((ph*1.0035)%1)*2-1); x=lp(x,5200*bright,1)
    x=.35*x+.9*bp(x,430,640,1)+.8*bp(x,980,1350,1)+.45*bp(x,2300,3100,1)+bp(rng.normal(size=n),1800,5200,1)*.05*(1+.5*np.sin(ph*2*np.pi))
    env=np.minimum(1,t/.14)*np.minimum(1,(T-t)/.35)*(.86+.14*np.sin(2*np.pi*.35*t+1)); x*=amp*env; return x/np.abs(x).max()
def voices(sms,T,vow='o',att=1.6):
    """ισοκράτημα: ανδρικές φωνές χωρίς λόγια"""
    n=int(T*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for sm in sms:
        for _ in range(4): d=rng.normal()*.07; ph=np.cumsum(hz(sm+d+.09*np.sin(2*np.pi*(rng.uniform(4.2,5.2))*t+rng.uniform(0,6))+.05*np.sin(2*np.pi*rng.uniform(.2,.5)*t))/SR)+rng.random(); x+=(ph%1)*2-1
    x=lp(x,3000,1); F={'o':((380,1.),(720,.55),(2500,.1)),'a':((640,1.),(1080,.7),(2550,.22)),'u':((310,1.),(600,.3),(2300,.05))}[vow]; y=sum(g*bp(x,c*.86,c*1.16,1) for c,g in F)+.10*lp(x,260,1)
    y*=np.minimum(1,t/att)**1.4*np.minimum(1,(T-t)/att); return y/np.abs(y).max()
def pipe(sm,T):
    """γκάιντα: καλάμι σε χαμηλό κράτημα"""
    n=int(T*SR); t=np.arange(n)/SR; ph=np.cumsum(hz(sm+.03*np.sin(2*np.pi*.7*t))/SR); x=((ph%1)<.22)*1.-.22; x=.5*x+.8*bp(x,700,1100,1)+.5*bp(x,1700,2300,1); x=lp(x,3600,1); x*=np.minimum(1,t/1.2)*np.minimum(1,(T-t)/1.2); return x/np.abs(x).max()
@lru_cache(None)
def daouli(v=0):
    t=np.arange(int(.9*SR))/SR; f=[66,78,58][v]+70*np.exp(-t/.028); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.24)+.35*np.sin(2*np.pi*np.cumsum(f*1.62)/SR)*np.exp(-t/.09); x+=.5*lp(rng.normal(size=len(t)),900)*np.exp(-t/.016); x=np.tanh(1.8*x); return x/np.abs(x).max()
@lru_cache(None)
def stick(v=0): t=np.arange(int(.16*SR))/SR; x=bp(rng.normal(size=len(t)),900+300*v,3800)*np.exp(-t/.02)+.4*np.sin(2*np.pi*(410+40*v)*t)*np.exp(-t/.018); return x/np.abs(x).max()
@lru_cache(None)
def tek(v=0): t=np.arange(int(.12*SR))/SR; x=hp(rng.normal(size=len(t)),4200)*np.exp(-t/(.012+.012*v)); return x/np.abs(x).max()
@lru_cache(None)
def snare(): t=np.arange(int(.3*SR))/SR; x=.8*hp(rng.normal(size=len(t)),900)*np.exp(-t/.07)+.9*np.sin(2*np.pi*(175+70*np.exp(-t/.015))*t)*np.exp(-t/.07); x=np.tanh(1.5*x); return x/np.abs(x).max()
# ---------- ηχογραφημένα κρουστά και χορδή μέσα στα ίδια κομμάτια (organa.py). Οι νότες, οι χρόνοι και οι εντάσεις δεν αλλάζουν, μόνο το σώμα του ήχου
import os
sys.path.insert(0,os.path.join(os.getcwd(),'tools')); import organa as OG
_d,_s,_t,_n,_p=daouli,stick,tek,snare,pluck
def _mx(a,ka,b,kb,T): n=max(len(a),len(b)); y=np.zeros(n); y[:len(a)]+=ka*a; y[:len(b)]+=kb*b; y=y[:int(T*SR)]; k=min(len(y),int(.06*SR)); y[-k:]*=np.linspace(1,0,k); return y/np.abs(y).max()
def daouli(v=0): return _mx(_mx(OG.dec(OG.big(OG.R.uniform(.55,.95),[1.22,1.42,1.10][v]),.26),1.,OG.dec(OG.frame(.8,'L',0,[.72,.84,.66][v]),.16),.55,.9),1.,_d(v),.45,.9)
def stick(v=0): return _mx(OG.dec(OG.rope(OG.R.uniform(.5,.95),0,1.05+.12*v),.045),1.,_s(v),.35,.2)
def tek(v=0): return _mx(OG.flt(OG.dec(OG.frame(OG.R.uniform(.3,.9),'S',1,1.9),.03+.02*v),1400,'high'),1.,_t(v),.45,.14)
def snare(): return _mx(OG.dec(OG.rope(OG.R.uniform(.6,.95),1,1.),.10),1.,_n(),.4,.32)
def pluck(sm,bright=.5,dur=3.2,var=0):
    if not -14<=sm<=22: return _p(sm,bright,dur,var)
    x=OG.strum(50+sm,3 if bright>.5 else 2); x=x*np.exp(-np.arange(len(x))/SR/1.6); x=peak(peak(x,115,3,.4),235,4,.5); n=int(dur*SR); return _mx(x[:n],.62,_p(sm,bright,dur,var),.62,dur)
@lru_cache(None)
def bass(sm,dur=.24,op=1.):
    """dark wave μπάσο με chorus"""
    sm=sm+12 # να ακούγεται και σε μικρά ηχεία
    n=int((dur+.09)*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for d in(-.07,.06): ph=np.cumsum(np.full(n,hz(sm+d))/SR); x+=.6*((ph%1)*2-1)+.4*np.sign(np.sin(2*np.pi*ph))
    k=np.exp(-t/(.10*op)); y=lp(x,1500*op)*k+lp(x,380)*(1-k)+.35*np.sin(2*np.pi*hz(sm)*t); y*=np.minimum(1,t/.003)*np.where(t<dur,1,np.exp(-(t-dur)/.02)); return y/np.abs(y).max()
def bell(sm,T=7): t=np.arange(int(T*SR))/SR; x=sum(a*np.sin(2*np.pi*hz(sm)*r*t+p)*np.exp(-t/d) for r,a,d,p in((.5,.5,3.2,0),(1,1,2.4,1),(1.19,.6,1.8,2),(1.56,.4,1.3,0),(2.0,.5,1.,3),(2.67,.25,.6,1),(3.4,.15,.35,2))); x*=np.minimum(1,t/.002)*np.minimum(1,(T-t)/.3); return x/np.abs(x).max()
def pad(sms,T,cut=900):
    n=int(T*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for s in sms:
        for d in(-.11,.0,.12): x+=((np.cumsum(hz(s+d+.03*np.sin(2*np.pi*.3*t+d*50))/SR)+rng.random())%1)*2-1
    x=lp(x,cut); x*=np.minimum(1,t/(T*.3))*np.minimum(1,(T-t)/(T*.3)); return x/np.abs(x).max()
def horn(sm,T): n=int(T*SR); t=np.arange(n)/SR; ph=np.cumsum(hz(sm-1.2*np.exp(-t/.09))/SR); x=(ph%1)*2-1; k=np.clip(t/.25,0,1)*np.exp(-t/(T*.8)); x=lp(x,300)*(1-k)+lp(x,1300)*k; x=np.tanh(2*x)*np.minimum(1,t/.05)*np.minimum(1,(T-t)/.2); return x/np.abs(x).max()
def tremolo(S,sm,t,T,g,pan,rate=.092,rev=.4):
    k=0
    while k<T: S.put(pluck(sm,.42,.5),t+k+rng.normal()*.005,g*(.45+.55*np.sin(np.pi*min(1,k/T+.1)))*(1 if int(k/rate)%2 else .8),pan,rev); k+=rate

# ---------- 1. εξερεύνηση: αργό, ελεύθερο λαούτο πάνω σε ισοκράτημα, λύρα από μακριά
def explore():
    b=60/63; B=4*b; S=Song(24*B)
    for i,(c,v) in enumerate([((-12,-5),'u'),((-12,-5),'o'),((-11,-4),'o'),((-12,-5),'u'),((-7,0),'o'),((-12,-5),'o')]): S.put(voices(c,4*B+3.2,v),i*4*B-1.4,.40,0,.8)
    for i in range(3): S.put(pipe(-12,8*B+1.5),i*8*B-.7,.055,.15,.6)
    for i,c in enumerate([(0,7),(1,8),(-2,5),(0,4),(5,12),(0,7)]): S.put(pad(c,4*B+4,620),i*4*B-2,.17,-.2,.7)
    P=[ # (μέτρο, [(χτύπος, νότα, ένταση)]) σε χιτζάζ του Ρε
     (0,[(0,-12,.9),(1.5,0,.6),(2,1,.6),(2.5,4,.8)]),(1,[(0,5,.7),(.5,4,.6),(1,1,.7),(2,0,.9)]),
     (3,[(0,-5,.7),(.75,0,.5),(1.5,4,.7),(2,5,.6),(2.5,7,.9)]),(4,[(1,8,.7),(1.5,7,.6),(2,5,.6),(2.5,4,.8)]),(5,[(0,5,.6),(.33,4,.5),(.66,1,.6),(1,0,.9),(2.5,-12,.6)]),
     (7,[(0,-11,.8),(1,1,.6),(1.5,5,.6),(2,8,.8),(3,7,.6)]),(8,[(0,5,.7),(1,4,.6),(2,1,.8)]),(9,[(0,0,.9),(2,-5,.5),(3,-12,.7)]),
     (11,[(0,7,.7),(.5,10,.6),(1,8,.7),(1.5,7,.6),(2.5,12,.9)]),(12,[(1,10,.6),(1.33,8,.5),(1.66,7,.6),(2,5,.6),(3,4,.8)]),(13,[(0,1,.6),(.5,4,.6),(1,1,.6),(1.5,0,.9)]),
     (16,[(0,-7,.8),(1,5,.6),(1.5,9,.6),(2,12,.8)]),(17,[(0,10,.6),(1,9,.6),(2,5,.8)]),(18,[(0,-12,.8),(1.5,7,.6),(2,8,.6),(3,4,.8)]),(19,[(0,5,.5),(.5,1,.6),(1,0,.9)]),
     (22,[(0,4,.6),(.5,5,.5),(1,7,.7),(2,1,.7),(3,0,.9)])]
    for bar,ns in P:
        for q,n,v in ns: S.put(pluck(n,.38+.25*v),bar*B+q*b+rng.normal()*.012,.50*v,-.22,.55); (n<-2) and S.put(pluck(n+12,.3),bar*B+q*b+.022,.16*v,-.1,.5)
    for bar,n,T in((1.55,0,1.6*b),(5.3,0,1.1*b),(9.05,0,1.7*b),(13.45,0,2.1*b),(19.3,0,2.4*b)): tremolo(S,n,bar*B,T,.30,-.25)
    L=[(6,[(0,7,0),(2*b,8,1),(3*b,7,0),(4*b,5,0),(5*b,4,1),(6.5*b,1,0),(7*b,0,0)],10*b),(14,[(0,12,1),(1.5*b,10,0),(2*b,8,0),(3*b,7,1),(5*b,8,0),(5.5*b,7,0),(6*b,4,0),(7*b,5,1),(8*b,4,0),(9*b,1,0),(9.5*b,0,0)],12*b),(20,[(0,0,0),(1*b,4,0),(2*b,5,1),(3*b,7,0),(4*b,8,1),(5.5*b,7,0),(6*b,4,0),(7*b,1,0),(8*b,0,0)],11*b)]
    for bar,ns,T in L: S.put(bowed(ns,T,.75),bar*B,.20,.38,1.); S.put(bowed([(a,n-12,0) for a,n,o in ns],T,.5),bar*B+.03,.07,.5,1.)
    for bar in(2,10,18): S.put(bell(-12),bar*B,.17,.5,1.)
    for bar in range(24):
        if bar%2==0: S.put(daouli(2),bar*B,.30,0,.5)
        if bar%4==3: S.put(daouli(0),bar*B+3*b,.17,.1,.6); S.put(daouli(2),bar*B+3.5*b,.22,-.1,.6)
        if 8<=bar<16 or bar>=20:
            r=[-24,-24,-23,-24][bar%4] if bar<16 else -24
            for q in range(8): S.put(bass(r,.30,.55),bar*B+q*b/2,.105*(1 if q%2==0 else .7),0,.12)
    n=S.n; t=np.arange(n)/SR; w=bp(rng.normal(size=n),240,900,1)*(.5+.5*np.sin(2*np.pi*3*t/(n/SR)))**2; S.put(w/np.abs(w).max(),0,.09,-.3,.3)
    return S.mix(4.6,3600,1.05,.115),S.n

# ---------- 2. μάχη: 7/8 (3+2+2) νταούλι και μπάσο που δεν σταματά
def battle():
    e=.196; B=7*e; S=Song(32*B); root=[0,0,1,0,0,0,5,1]; ac=(0,3,5)
    for bar in range(32):
        t=bar*B; r=root[bar//2%8]; dense=bar>=8
        for a in ac: S.put(daouli(0 if a==0 else 1),t+a*e,.74 if a==0 else .40,0,.16)
        for q in range(7): S.put(stick(q%2),t+q*e,(.20 if q in(2,4,6) else .11),.25,.25); S.put(bass(-24+r,e*.82,.9 if q in ac else .55),t+q*e,.36 if q in ac else .26,0,.05); (q!=3) and S.put(bass(-12+r+(7 if q==6 else 0),e*.4,.8),t+(q+.5)*e,.10,.1,.1)
        if dense: S.put(snare(),t+3*e,.30,0,.10,.55)
        if bar>=16:
            for q in range(14): S.put(tek(q%4==3),t+q*e/2,.055+.03*(q%2==0),-.35,.1)
        if bar%8==7: [S.put(daouli(k%3),t+(4+k*.5)*e,.34+.06*k,(-1)**k*.3,.2) for k in range(6)]
    M=[[(0,0),(1,1),(2,4),(3,5),(4,4),(5,1),(6,0)],[(0,4),(1,5),(2,7),(3,8),(4,7),(5,5),(6,4)],[(0,7),(1,8),(2,7),(3,5),(4,4),(5,5),(6,1)],[(0,0),(1.5,1),(2,0),(3,-2),(4,0),(5,0)],[(0,12),(1,10),(2,8),(3,7),(4,8),(5,7),(6,5)],[(0,4),(.5,5),(1,4),(2,1),(3,4),(4,1),(5,0)]]
    for i,m in enumerate([0,3,1,3,0,3,2,5, 0,1,2,3,0,1,4,5, 1,2,4,5,1,2,4,3, 4,2,4,5,1,4,2,3]):
        for q,n in M[m]: S.put(pluck(n,.62,1.1),i*B+q*e+rng.normal()*.004,.40 if q in ac else .30,-.28,.18); i>=16 and S.put(pluck(n+12,.7,.8),i*B+q*e+.012,.13,-.45,.25)
    for i,c in enumerate([(0,7,12),(1,8,13),(0,4,12),(5,8,13)]*2): S.put(pad(c,4*B+1.2,1100),i*4*B-.6,.13,.1,.5)
    for i,v in((8,'o'),(16,'a'),(24,'a')): S.put(voices((-12,-5,0) if v=='o' else (0,7),4*B+.8,v,.5),i*B,.22,0,.7); S.put(voices((-11,-4,1),4*B+.8,v,.5),(i+4)*B,.24,0,.7)
    for bar,ns in((16,[(0,7,1),(3,8,0),(5,7,0),(7,5,1),(10,4,0),(12,5,0),(14,7,1),(17,4,0),(19,1,0),(21,0,0)]),(24,[(0,12,1),(3,10,0),(5,8,0),(7,10,1),(10,8,0),(12,7,0),(14,8,1),(17,7,0),(19,5,0),(21,4,1),(24,1,0),(26,0,0)])): S.put(bowed([(a*e,n,o) for a,n,o in ns],(28 if bar==16 else 34)*e,1.1),bar*B,.27,.4,.45)
    return S.mix(2.,5200,.9,.135),S.n

# ---------- 3. bosses: 9/8 (2+2+2+3), χορωδία, κόρνα, καμπάνα
def boss():
    e=.172; B=9*e; S=Song(40*B); ac=(0,2,4,6); root=[0,0,0,1,0,0,-2,1]
    for bar in range(40):
        t=bar*B; r=root[bar%8]; br=16<=bar<20
        if not br:
            for a in ac: S.put(daouli([0,1,1,2][a//2]),t+a*e,.80 if a in(0,6) else .46,(0,-.2,.2,0)[a//2],.18)
            S.put(daouli(1),t+8*e,.34,.2,.2); S.put(snare(),t+4*e,.36,0,.1,.7); bar>=8 and S.put(snare(),t+7*e,.24,0,.1,.5)
            for q in range(18): S.put(tek(q%6==4),t+q*e/2,.06+.04*(q%2==0),(-.4,.4)[q%2],.1)
        for q in range(9): S.put(bass(-24+r+(12 if q in(3,7) else 0),e*.85,1.1 if q in ac else .6),t+q*e,(.40 if q in ac else .28)*(.45 if br else 1),0,.05)
        for q in range(9): S.put(stick(q%2),t+q*e,.13 if q in ac else .08,.3,.25)
        if bar%8==7: [S.put(daouli(k%3),t+(4.5+k*.5)*e,.36+.05*k,(-1)**k*.4,.2) for k in range(9)]
        # παγωμένο άρπισμα dark wave
        if bar>=4:
            for q in range(9): n=[0,7,12,13,12,7,8,7,4][q]+(1 if r==1 and q in(0,2) else 0); S.put(pluck(n+12,.75,.9),t+q*e,.085,.5,.5); S.put(pluck(n+12,.6,.7),t+(q+1.5)*e,.045,-.55,.6)
    for i in range(10): c=[(-12,-5,0),(-11,-4,1),(-12,-5,4),(-14,-7,-2)][i%4]; S.put(voices(c,4*B+.9,'a' if i%2 else 'o',.35),i*4*B-.1,.36 if i!=4 else .5,0,.65); S.put(voices([x+12 for x in c[:2]],4*B+.9,'a',.5),i*4*B,.17 if i>4 else .08,.1,.8); S.put(pad((c[0]+12,c[1]+12,c[2]+12),4*B+1,1300),i*4*B-.4,.13,-.1,.4)
    for bar in(0,8,20,28,36): S.put(horn(-24,5*e*2.2),bar*B,.40,-.25,.5); S.put(horn(-23 if bar in(8,28) else -17,4*e*2.2),(bar+2)*B,.32,.25,.5); S.put(bell(-12),bar*B,.24,.5,.8)
    for bar in(16,17,18,19): S.put(bell(0,5),bar*B,.13,-.4,.8); tremolo(S,[0,1,4,1][bar-16],bar*B,7.5*e,.40,-.2,.075,.4)
    M=[[(0,0),(1,0),(2,4),(3,5),(4,7),(5,5),(6,4),(7,1),(8,0)],[(0,8),(1,7),(2,5),(3,7),(4,5),(5,4),(6,5),(7,4),(8,1)],[(0,12),(1,10),(2,8),(3,10),(4,8),(5,7),(6,8),(6.5,7),(7,5),(8,4)],[(0,4),(1,1),(2,4),(3,1),(4,0),(6,-2),(7,0)]]
    for bar in list(range(4,16))+list(range(20,40)):
        for q,n in M[[0,3,1,3,0,1,2,3][bar%8]]: S.put(pluck(n,.7,1.),bar*B+q*e+rng.normal()*.003,.38 if q in ac else .28,-.3,.18); S.put(pluck(n-12,.5,1.),bar*B+q*e,.18,-.15,.12)
    for bar,ns in((8,[(0,12,1),(4,13,0),(6,12,0),(9,10,1),(13,8,0),(15,7,0),(18,8,1),(22,10,0),(24,8,0),(27,7,1)]),(24,[(0,7,1),(4,8,0),(6,10,0),(9,12,1),(15,13,0),(18,12,1),(22,10,0),(24,8,0),(27,7,1),(31,4,0),(33,1,0)]),(32,[(0,12,1),(6,15,0),(9,13,1),(13,12,0),(15,10,0),(18,12,1),(24,8,0),(27,7,0),(31,4,1),(36,5,0),(40,4,0),(42,1,0),(45,0,0)])): S.put(bowed([(a*e,n,o) for a,n,o in ns],(ns[-1][0]+7)*e,1.2),bar*B,.30,.38,.45); S.put(bowed([(a*e,n-12,0) for a,n,o in ns],(ns[-1][0]+7)*e,.9),bar*B+.02,.12,.55,.5)
    return S.mix(2.6,5200,.95,.15),S.n
# ---------- 4. πόλη: αργά τρία τέταρτα, λαούτο και λύρα στο σούρουπο
def town():
    b=60/78; B=3*b; S=Song(28*B); prog=[(0,7,12),(-2,5,10),(3,10,15),(-5,2,7),(0,7,12),(5,12,15),(-2,5,10)]
    for bar in range(28):
        c=prog[bar//2%7]; t=bar*B
        for q,k,v in((0,0,.8),(.5,1,.45),(1,2,.6),(1.5,1,.45),(2,2,.55),(2.5,1,.4)): S.put(pluck(c[k]-(12 if k==0 else 0),.35+.2*v,2.6),t+q*b+rng.normal()*.008,.40*v,-.25,.4)
        S.put(daouli(2),t,.17,0,.4); bar%2 and S.put(daouli(0),t+2*b,.09,.1,.4); [S.put(tek(1),t+q*b,.028,.35,.3) for q in(1,2,2.5)]
        if bar%2==0: S.put(pad([c[0]-12,c[1]-12,c[2]-12],2*B+1.6,700),t-.6,.15,.15,.6); S.put(bass(c[0]-24,.9,.5),t,.10,0,.1); S.put(bass(c[0]-24,.6,.5),t+B,.07,0,.1)
    M=[(4,[(0,7,0),(2,10,1),(3,12,0),(5,10,0),(6,8,1),(8,7,0),(9,5,0),(11,3,0),(12,2,1),(14,0,0)],18),(12,[(0,12,1),(2,14,0),(3,15,0),(5,14,0),(6,12,1),(8,10,0),(9,7,1),(12,8,0),(14,7,0),(15,5,0),(17,3,0),(18,2,0)],21),(20,[(0,3,0),(1,5,0),(2,7,1),(5,8,0),(6,7,0),(8,5,1),(9,3,0),(11,2,0),(12,0,1),(15,-2,0),(16,0,0)],20)]
    for bar,ns,T in M: S.put(bowed([(a*b,n,o) for a,n,o in ns],T*b,.7),bar*B,.24,.35,.7); S.put(bowed([(a*b,n-12,0) for a,n,o in ns],T*b,.5),bar*B+.03,.07,.5,.7)
    for bar in(1,10,18,26): S.put(voices((-12,-5),5*B,'u'),bar*B-1,.13,0,.8)
    S.put(bell(-5),9*B,.09,.5,1.); S.put(bell(-5),9*B+2*b,.06,.5,1.); return S.mix(3.2,3800,1.,.105),S.n
# ---------- 5. σχολή: ηπειρώτικη πεντατονική, φλογέρα και αραιό λαούτο. Κανένα τύμπανο, πολλή σιωπή
def flute(notes,T,breath=.05):
    """φλογέρα: notes=[(χρόνος, νότα, στολίδι)], γλιστρήματα από κάτω και ανάσα"""
    n=int(T*SR); t=np.arange(n)/SR; f=np.zeros(n); amp=np.zeros(n)
    for i,(s0,sm,orn) in enumerate(notes):
        e1=notes[i+1][0] if i+1<len(notes) else T; a=int(s0*SR); e=int(e1*SR); k=t[a:e]-s0; g=sm-(1.1 if orn<0 else .35)*np.exp(-k/.06)
        if orn>0: g=g+orn*((k>.06)&(k<.13))
        f[a:e]=g+.14*np.sin(2*np.pi*4.6*k)*np.clip((k-.45)/.7,0,1); amp[a:e]=np.clip(.45+k/.12,0,1)*(1-.35*np.clip(k/max(.3,e1-s0),0,1))
    f=lp(f-f[0],30,1)+f[0]; amp=lp(amp,14,1); ph=2*np.pi*np.cumsum(hz(f))/SR; x=np.sin(ph)+.20*np.sin(2*ph+.4)+.07*np.sin(3*ph)+.02*np.sin(4*ph)
    b=bp(rng.normal(size=n),900,4200,1); x=x*amp+breath*b*amp*(1.2+np.sin(ph))*2; x*=np.minimum(1,t/.10)*np.minimum(1,(T-t)/.5); return lp(x/np.abs(x).max(),5200,1)
@lru_cache(None)
def santouri(sm,T=3.6):
    """σαντούρι με μαλακή μπαγκέτα"""
    t=np.arange(int(T*SR))/SR; x=np.zeros(len(t))
    for d in(-.035,.0,.04):
        for r,a in((1,1.),(2.003,.42),(3.01,.20),(4.03,.09),(5.06,.04)): x+=a*np.sin(2*np.pi*hz(sm+d)*r*t+r)*np.exp(-t*(1.1+.75*r))
    x[:500]+=lp(rng.normal(size=500),1800)*np.linspace(1,0,500)*.25; x*=np.minimum(1,t/.004)*np.minimum(1,(T-t)/.3); return x/np.abs(x).max()
def scholi():
    b=60/54; B=4*b; S=Song(18*B); C=[(0,7,12),(0,7,15),(-2,5,12),(0,7,12),(3,10,15),(-2,5,10),(-5,2,7),(0,7,12),(0,7,12)]
    for i,c in enumerate(C):
        t=i*2*B; S.put(pad([x-12 for x in c],2*B+3,520),t-1.4,.17,.1,.7); S.put(voices((c[0]-12,c[0]-5),2*B+2.6,'u',1.8),t-1.2,.11,0,.9); S.put(pluck(c[0]-12,.28,3.2),t+rng.normal()*.01,.36,-.18,.5); S.put(pluck(c[1]-12,.25,3.),t+2*b,.20,-.12,.5)
        for q,k,v in((1.5,2,.6),(4,1,.5),(5.5,2,.55),(6.5,0,.35)): S.put(pluck(c[k],.26+.1*v,2.8),t+q*b+rng.normal()*.016,.30*v,-.25,.6)
    for bar,ns in((1,[(2,12),(2.5,15),(3,17)]),(3,[(1,19),(2,17),(3,15)]),(5,[(2,12),(3,10)]),(7,[(1,12),(1.5,15),(2.5,12)]),(9,[(0,15),(1,17),(2.5,22)]),(11,[(1,17),(2,15)]),(13,[(1,14),(2,12),(3,7)]),(15,[(0,12),(1,15),(2,19),(3,24)]),(17,[(1,19),(2,12)])):
        for q,n in ns: S.put(santouri(n),bar*B+q*b+rng.normal()*.014,.13,.42,.9)
    F=[(2,[(0,12,-1),(1.5,15,0),(2,17,2),(4,15,0),(4.5,12,0),(5,10,0),(6,12,-1)],9),(6,[(0,19,-1),(2,17,0),(2.5,15,0),(3,17,2),(5,12,0),(6,10,0),(6.5,7,0),(7,12,-1)],10),(11,[(0,15,-1),(1,17,0),(2,19,2),(3.5,22,0),(4,19,0),(5.5,17,0),(6,15,2),(7.5,12,0),(8,10,0),(9,12,-1)],12),(16,[(0,7,-1),(1,10,0),(2,12,2),(4,10,0),(4.5,7,0),(5,5,0),(6,0,-1)],9)]
    for bar,ns,T in F: S.put(flute([(a*b,n,o) for a,n,o in ns],T*b),bar*B+rng.normal()*.02,.145,.18,1.)
    for bar in(0,8): S.put(bell(0,6),bar*B,.045,-.4,1.)
    return S.mix(3.6,3400,1.05,.092),S.n
# ---------- 6. Στραβο-Λιάς: το θέμα των bosses σε κωμικό βάδισμα. Χοντρό μπάσο, τσιμπητό λαούτο, κλαρίνο που φαλτσάρει, παύσεις εκεί που περιμένεις χτύπημα
def lias():
    b=60/112; B=2*b; S=Song(40*B); M=[[(0,0),(.5,0),(1,4),(1.5,5)],[(0,7),(.5,5),(1,4),(1.5,1)],[(0,0),(1,-5)],[(0,8),(.5,7),(1,5),(1.5,7)],[(0,5),(.5,4),(1,5),(1.33,4),(1.66,1)],[(0,12),(.5,10),(1,8),(1.5,10)],[(0,8),(.33,7),(.66,8),(1,5),(1.5,4)],[(0,1),(.25,0),(1,0)]]
    order=[0,1,2,2,0,1,4,7, 3,4,5,6,3,1,4,7, 0,1,5,6,3,4,1,7]; root=[0,0,0,0,0,-2,1,0]
    for bar in range(40):
        t=bar*B; r=root[bar%8]; stop=bar in(7,23,31); sad=24<=bar<32
        if not stop and not sad:
            S.put(bass(-24+r,.16,1.2),t,.52,0,.06); S.put(horn(-24+r,.42),t,.20,-.2,.15); S.put(bass(-17+r,.13,1.1),t+b,.40,0,.06); S.put(horn(-17+r,.36),t+b,.15,.2,.15)
            for q in(.5,1.5): S.put(pluck(4+r,.55,.35),t+q*b,.22,-.35,.12); S.put(pluck(7+r,.55,.35),t+q*b+.006,.18,-.3,.12); S.put(stick(1),t+q*b,.16,.35,.2)
            S.put(daouli(1),t,.34,0,.15); S.put(tek(1),t+b,.09,.3,.15); bar%4==3 and [S.put(stick(k%2),t+b+k*b/4,.13+.03*k,.4,.2) for k in range(4)]
        if bar<24 and not stop:
            for q,n in M[order[bar]]: S.put(pluck(n,.7,.5),t+q*b+rng.normal()*.004,.46,-.15,.15); S.put(pluck(n+12,.7,.4),t+q*b+.01,.17,-.05,.2)
    # το κλαρίνο αρχίζει περήφανο, ανεβαίνει ψηλά και σπάει
    def kl(bar,ns,T,g=.27): S.put(flute([(a*b,n,o) for a,n,o in ns],T*b,.03),bar*B,g,.3,.4)
    kl(8,[(0,12,1),(1,12,1),(2,16,0),(2.5,17,0),(3,19,2),(4,17,0),(4.5,16,0),(5,13,0),(6,12,1),(8,20,2),(9,19,0),(9.5,17,0),(10,16,1),(11,13,0),(12,12,-1)],14)
    kl(16,[(0,12,1),(1,16,0),(2,19,1),(3,20,0),(4,24,2),(5.5,22,0),(6,20,1),(7,19,0),(8,17,1),(9,16,0),(10,18.4,-1),(11,19,0),(12,25,2),(13,18.5,-1)],14.5)
    # οκτώ μέτρα στα σοβαρά: το ίδιο θέμα αργά, με λύρα. Ύστερα ξαναθυμάται ποιος είναι
    S.put(bowed([(0,0,0),(2*b,4,1),(4*b,5,0),(5*b,7,1),(8*b,5,0),(9*b,4,0),(10*b,1,1),(12*b,0,0)],15*b,.8),24*B,.34,.1,.8); S.put(voices((-12,-5),16*b,'u',.8),24*B,.26,0,.8); [S.put(pluck(n,.3,2.2),(24+k*2)*B,.34,-.2,.5) for k,n in enumerate((-12,-11,-5,-12))]
    for k in range(6): S.put(daouli(k%3),31*B+(k*.33)*b,.24+.07*k,(-1)**k*.3,.2)
    for bar in range(32,40):
        for q,n in M[[0,1,5,6,3,4,1,7][bar-32]]: S.put(pluck(n,.75,.5),bar*B+q*b,.48,-.15,.15); S.put(pluck(n+12,.75,.4),bar*B+q*b+.008,.24,.1,.2)
    kl(32,[(0,12,1),(1,16,0),(1.5,17,0),(2,19,1),(3,17,0),(4,24,2),(5,22,0),(6,20,1),(8,19,0),(9,20,0),(10,17,1),(11,16,0),(12,13,0),(13,12,-1),(14,11.4,-1)],15.5,.30)
    return S.mix(1.5,5200,.7,.12),S.n
# ---------- 7. πριν τον όρκο: το θέμα της εξερεύνησης χαμηλωμένο. Ισοκράτημα, σήμαντρο από μακριά, σφυγμός, και η φράση μένει μισή ώσπου να τολμήσει
def orkos():
    b=60/52; B=4*b; S=Song(18*B)
    for i,(c,v) in enumerate([((-24,-12),'u'),((-24,-12,-5),'u'),((-23,-11,-4),'o'),((-24,-12,-5),'u'),((-19,-7,0),'o'),((-24,-12,-5),'o')]): S.put(voices(c,3*B+3,v,2.2),i*3*B-1.4,.36 if i else .26,0,.95); S.put(pad([c[0]+12,c[-1]+(12 if i==0 else 0)],3*B+3,420),i*3*B-1.5,.14,-.2,.7)
    for bar in range(18): # σφυγμός: δυο χτύποι και σιωπή
        S.put(daouli(2),bar*B,.26 if bar%3 else .34,0,.45); S.put(daouli(2),bar*B+.42*b,.13,0,.45)
        if bar%6 in(2,5): [S.put(stick(0),bar*B+q*b,g,.55,1.) for q,g in((2,.10),(2.5,.07),(2.75,.06),(3,.10),(3.5,.05))]
    P=[(0,[(0,-12,.8),(2,0,.6),(3,1,.6)]),(1,[(0,4,.8),(2,5,.6)]),(2,[(0,4,.6),(1,1,.7)]),(4,[(0,-12,.8),(1.5,0,.6),(2,1,.6),(2.5,4,.8)]),(5,[(0,5,.7),(.5,4,.6),(1,1,.7),(2,0,.9)]),(7,[(0,-11,.8),(1.5,5,.6),(2,8,.8)]),(8,[(0,7,.7),(2,5,.6),(3,4,.7)]),(10,[(0,-12,.9),(1,4,.6),(2,7,.8),(3,8,.7)]),(11,[(0,7,.9)]),(13,[(0,-7,.8),(1,5,.6),(2,12,.8)]),(14,[(0,10,.6),(1,8,.6),(2,7,.8)]),(16,[(0,4,.6),(1,1,.7),(2,0,.9)])]
    for bar,ns in P:
        for q,n,v in ns: S.put(pluck(n-12 if n>-10 else n,.26+.2*v,3.2),bar*B+q*b+rng.normal()*.014,.46*v,-.2,.6); n>3 and S.put(pluck(n,.25,2.6),bar*B+q*b+.02,.13*v,-.05,.7)
    for bar,ns,T in((6,[(0,0,0),(2*b,1,0),(4*b,4,1),(7*b,1,0),(8*b,0,0)],11*b),(12,[(0,7,0),(2*b,8,1),(4*b,7,0),(5*b,5,0),(6*b,4,1),(9*b,5,0),(10*b,4,0),(12*b,1,0),(14*b,0,0)],17*b)): S.put(bowed([(a,n-12,o) for a,n,o in ns],T,.55),bar*B,.24,.3,1.); bar>9 and S.put(bowed(ns,T,.6),bar*B+.03,.10,.45,1.)
    for bar in(0,6,12): S.put(bell(-12,8),bar*B,.17,.5,1.)
    for bar in(9,15): S.put(bell(-11,8),bar*B+2*b,.08,-.5,1.)
    return S.mix(5.4,3000,1.05,.105),S.n
# ---------- 8. το προαύλιο του ξωκλησιού: μισός τόνος που τρίζει στο βάθος, ανάποδες καμπάνες, τύμπανα που δεν βρίσκουν ρυθμό
def teleti():
    b=60/44; S=Song(66*b); n=S.n; t=np.arange(n)/SR; L=n/SR; q=lambda f: round(f*L)/L # ακέραιοι κύκλοι, για να μην ακούγεται η ένωση
    x=np.zeros(n)
    for sm,g,k in((-24,1.,3),(-23.86,.8,5),(-23,.34,2),(-12,.35,4),(-5.9,.16,3)): x+=g*(np.sin(2*np.pi*q(hz(sm))*t)+.34*np.sin(2*np.pi*q(hz(sm)*2)*t+1)+.12*np.sin(2*np.pi*q(hz(sm)*3)*t+2))*(.62+.38*np.sin(2*np.pi*k*t/L+k))
    S.put(np.tanh(x)/2,0,.30,0,.25); w=lp(rng.normal(size=n),240)*(.5+.5*np.sin(2*np.pi*4*t/L))**2; S.put(w/np.abs(w).max(),0,.12,.3,.3)
    for t0,c,T,v in((2,(-24,-17.9),15,'u'),(15,(-23,-12,-11),16,'o'),(30,(-24,-18,-12.9),15,'u'),(43,(-24,-13,-12,-6),18,'o')): S.put(voices(c,T*b,v,4.),t0*b,.34,0,1.)
    for t0,v,g in((0,2,.60),(.62,2,.24),(7,0,.34),(11.5,2,.52),(12.1,1,.22),(12.45,1,.16),(19,2,.56),(26.4,0,.30),(27,2,.46),(33,2,.60),(33.62,2,.24),(38.8,1,.24),(39.1,1,.20),(39.4,0,.28),(46,2,.54),(52.5,2,.42),(53.1,0,.22),(58,2,.58),(61.2,1,.16),(61.7,1,.14)): S.put(daouli(v),t0*b,g,(v-1)*.25,.85)
    for t0,sm,g,p in((9,-12,.17,-.5),(23,-5.8,.12,.5),(36,-13,.17,-.3),(49,-6,.13,.6),(60,-11,.12,-.6)): B1=bell(sm,6); S.put(B1[::-1]*np.linspace(0,1,len(B1))**1.5,t0*b-3,g,p,1.); S.put(bell(sm-12,8),t0*b+3,g*.9,-p,1.)
    for t0,sm in((5,1),(5.8,-5),(14,6),(17.5,0),(18.2,1),(29,-5),(29.9,-11),(41,6),(41.7,7),(42.6,1),(55,0),(56,-6),(56.9,-11)): S.put(santouri(sm),t0*b+rng.normal()*.02,.15,.45 if sm>0 else -.45,1.)
    for t0,ns,T in((20,[(0,-11,0),(3*b,-12,0),(6*b,-6,0),(8*b,-11,0)],11*b),(47,[(0,-12,0),(4*b,-11,0),(6*b,-5.7,0),(8*b,-6,0),(11*b,-12,0)],14*b)): S.put(bowed(ns,T,.4,.006),t0*b,.21,.35,1.); S.put(bowed([(a,m+.35,o) for a,m,o in ns],T,.35,.02),t0*b+.4,.10,-.45,1.)
    return S.mix(6.,2700,1.15,.105),S.n
# ---------- 9. Οι ανοιγμένοι τάφοι: το πρώτο, ήσυχο θέμα με τις μισές νότες. Ο υπόλοιπος χώρος είναι του αέρα
def tafoi():
    b=60/56; B=4*b; S=Song(24*B)
    for i,(c,v,g) in enumerate([((-12,-5),'u',.20),(None,'',0),((-14,-7),'u',.18),((-12,-5),'o',.16),(None,'',0),((-11,-4),'u',.17)]): c and S.put(voices(c,4*B+3,v,2.4),i*4*B-1.4,g,0,.95)
    for i,c in enumerate([(0,7),(1,5),(-2,5),(0,7),(5,9),(0,7)]): S.put(pad(c,4*B+4,440),i*4*B-2,.12,-.15,.7)
    P=[(0,[(0,-12,.8),(1.5,0,.5),(2,1,.5),(2.5,4,.7)]),(1,[(0,5,.6),(1,4,.5),(2,1,.6),(3,0,.8)]),(4,[(0,-5,.6),(1.5,4,.6),(2.5,7,.8)]),(5,[(0,8,.6),(1,7,.5),(2,4,.7)]),(6,[(0,1,.5),(1,0,.8)]),(9,[(0,-7,.7),(1.5,5,.6),(2.5,8,.7)]),(10,[(0,7,.6),(1.5,4,.6),(3,1,.6)]),(11,[(0,0,.8)]),(14,[(0,-12,.7),(2,7,.6),(2.5,10,.5),(3,8,.6)]),(15,[(0,7,.7),(2,5,.5),(3,4,.6)]),(18,[(0,-14,.7),(1.5,5,.5),(2.5,4,.6)]),(19,[(0,1,.6),(1.5,0,.8)]),(22,[(0,4,.5),(1,1,.6),(2,0,.7)])]
    for bar,ns in P:
        for q,n,v in ns: S.put(pluck(n,.27+.22*v,3.2),bar*B+q*b+rng.normal()*.018,.46*v,-.22,.65); n<-2 and S.put(pluck(n+12,.25,2.6),bar*B+q*b+.022,.13*v,-.1,.6)
    for bar,ns,T in((7,[(0,7,0),(3*b,8,1),(4*b,7,0),(6*b,5,0),(7*b,4,0),(9*b,1,0),(10*b,0,0)],14*b),(16,[(0,12,0),(2*b,10,0),(4*b,8,1),(5*b,7,0),(8*b,4,0)],12*b),(20,[(0,0,0),(2*b,-2,0),(4*b,1,1),(7*b,0,0)],11*b)): S.put(bowed(ns,T,.55),bar*B,.17,.38,1.); S.put(bowed([(a,n-12,0) for a,n,o in ns],T,.4),bar*B+.03,.07,.5,1.)
    S.put(flute([(0,12,-1),(2*b,13,0),(3*b,12,0),(5*b,7,0)],9*b,.09),12*B,.075,-.4,1.)
    for bar in(3,13): S.put(bell(-12,8),bar*B+b,.09,.5,1.)
    for bar in(8,17,23): S.put(daouli(2),bar*B,.17,0,.8); S.put(daouli(2),bar*B+.5*b,.07,0,.8)
    return S.mix(5.,3200,1.1,.09),S.n
# ---------- 10. Όσοι σηκώθηκαν: η μάχη στο κοιμητήρι. Καρδιά που χάνει χτύπους, δοξάρια που σφίγγουν ημιτόνιο με ημιτόνιο, και το ψαλίδι του ράφτη
def snip(v=0): t=np.arange(int(.34*SR))/SR; e=lambda a,d: np.where(t>=a,np.exp(-np.maximum(t-a,0)/d),0); x=hp(rng.normal(size=len(t)),3200)*(.5*e(0,.030)+1.0*e(.105+.02*v,.016)); x+=sum(g*np.sin(2*np.pi*f*t+f)*(e(0,.05)*.3+e(.105+.02*v,.07)) for f,g in((3170,.35),(4630,.28),(6210,.2),(7480,.12))); return x/np.abs(x).max()
def scrape(sm,T,up=0): # δοξάρι πίσω από τον καβαλάρη
    n=int(T*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for d in(-.6,-.21,0,.33,.9,1.05): ph=np.cumsum(hz(sm+d+up*(t/T)**2+.10*np.sin(2*np.pi*(6.2+d)*t+d*9)))/SR; x+=(ph%1)*2-1
    x=.5*bp(x,900,2600,1)+.6*bp(x,2600,5200,1)+.18*hp(rng.normal(size=n),2500); x*=(.55+.45*np.sin(2*np.pi*(9+5*t/T)*t))*(t/T)**1.6*np.minimum(1,(T-t)/.05); return x/np.abs(x).max()
def nekroi():
    e=60/152/2*1.0; B=11*e*1.0; S=Song(32*B); n=S.n; t=np.arange(n)/SR; L=n/SR; q=lambda f: round(f*L)/L # 11/8: το πόδι δεν βρίσκει πού να πατήσει
    x=np.zeros(n)
    for sm,g,k in((-24,1.,4),(-23.8,.7,7),(-23,.5,3),(-18,.22,5)): x+=g*(np.sin(2*np.pi*q(hz(sm))*t)+.45*np.sin(2*np.pi*q(hz(sm)*2)*t+1)+.2*np.sin(2*np.pi*q(hz(sm)*3)*t+2))*(.6+.4*np.sin(2*np.pi*k*t/L+k))
    S.put(np.tanh(1.4*x)/1.4,0,.26,0,.2)
    root=[0,0,1,0,-2,0,1,6]; ac=(0,3,7)
    for bar in range(32):
        T0=bar*B; r=root[bar//2%8]; thin=bar in(0,1,14,15); hot=bar>=16
        for a,v,g in((0,2,.86),(3,0,.44),(7,2,.62)):
            if thin and a: continue
            S.put(daouli(v),T0+a*e,g,(v-1)*.12,.38)
        if not thin:
            for a in(0,1,3,4,5,7,8,9,10): S.put(bass(-24+r+(1 if a in(5,10) else 0),e*.8,.55 if a in ac else .35),T0+a*e,.40 if a in ac else .22,0,.05)
            for a in range(11): S.put(tek(1 if a%4==3 else 0),T0+a*e,.05+.035*(a in ac),.4,.3)
        if hot and not thin: S.put(snare(),T0+7*e,.26,0,.25,.5); bar%4==3 and [S.put(daouli(k%3),T0+(8+k*.5)*e,.36+.05*k,(-1)**k*.35,.3) for k in range(6)]
    for t0,sm,g,p in((0,1,.24,-.6),(1.7,1,.30,.6),(5.5,0,.20,.2),(9.2,1,.24,-.5),(14.1,1,.32,.5),(14.9,0,.26,-.6),(15.4,1,.34,.1),(20.3,1,.22,.6),(25.6,0,.24,-.4),(29.2,1,.28,.3)): S.put(snip(sm),t0*B,g,p,.9)
    for t0,sm,T,up,g,p in((1.,19,1.,1,.20,-.5),(3.,18,1.,3,.18,.5),(6.,19,2.,1,.24,0),(10.,13,2.,6,.20,-.4),(13.,24,1.,-12,.20,.4),(15.,19,1.,5,.34,0),(18.,25,2.,1,.20,.5),(22.,18,2.,7,.24,-.5),(26.,25,2.,1,.24,.3),(30.,24,2.,6,.34,0)): S.put(scrape(sm,T*B,up),t0*B,g,p,.6)
    for i,c in enumerate([(0,1,6),(1,2,7),(-1,0,6),(1,6,7)]*2): S.put(pad((c[0]-12,c[1],c[2]),4*B+1.2,820 if i<4 else 1300),i*4*B-.6,.15,(-1)**i*.2,.6)
    for t0,c,T,v,g in((2,(-24,-12,-11),6,'u',.24),(8,(-23,-12,-6),6,'o',.26),(16,(-12,-11,-6,1),4,'a',.30),(20,(-13,-12,-5.5,0),4,'a',.30),(24,(-12,-11,0,1),4,'a',.32),(28,(-11,-6,1,2),4,'a',.36)): S.put(voices(c,T*B,v,.9),t0*B,g,0,.9)
    M=[[(0,1),(1,0),(3,6),(4,7),(5,6),(7,1),(9,0)],[(0,12),(3,13),(4,12),(7,7),(8,6),(10,7)],[(0,-5),(1,-6),(3,0),(7,1),(8,2),(9,1)],[(0,13),(1,12),(2,13),(3,18),(7,13),(8,12),(9,6),(10,1)]]
    for bar,m in((4,0),(5,2),(8,1),(9,0),(12,3),(16,0),(17,3),(18,0),(19,1),(20,3),(21,2),(22,1),(24,3),(25,1),(26,3),(27,0),(28,3),(29,3),(30,1)):
        for a,nn in M[m]: S.put(pluck(nn,.7,.9),bar*B+a*e+rng.normal()*.004,.34,-.3,.35); S.put(pluck(nn-12,.45,1.2),bar*B+a*e,.18,.3,.3)
    for t0,sm in((0,-11),(8,-12),(16,-11),(23,-6),(24,-12)): S.put(bell(sm,7),t0*B,.20,.3 if sm>-12 else -.3,1.)
    for t0,sm,T in((7,-12,2.4),(15,-11,2.4),(23,-12,2.6),(31,-6,1.6)): S.put(horn(sm,T),t0*B,.26,0,.7); S.put(horn(sm+1,T),t0*B+.05,.17,-.3,.7)
    return S.mix(3.4,4600,1.0,.13),S.n
# ---------- 11. Το Βασιλάδι: μάχη πάνω σε σανίδες. Πέντε χτύποι σαν βαρέλι που κυλά, γκάιντα στο αρμυρό, κόρνα στην ομίχλη, αλυσίδες
def chain(v=0): t=np.arange(int(.42*SR))/SR; x=np.zeros(len(t)); [x.__iadd__(np.where(t>=a,np.exp(-np.maximum(t-a,0)/.045),0)*sum(np.sin(2*np.pi*f*(1+.02*k)*t+k) for f in(1730,2510,3890,5320))) for k,a in enumerate((0,.05,.085,.15,.21,.24+.03*v))]; x=hp(x,1200)+.2*hp(rng.normal(size=len(t)),3000)*np.exp(-t/.09); return x/np.abs(x).max()
def creakw(v=0): n=int(.9*SR); t=np.arange(n)/SR; f=95+60*np.sin(2*np.pi*(.6+.2*v)*t+v); ph=np.cumsum(f)/SR; x=((ph%1)<.12)*1.-.12; x=bp(x,380,1100,1)+.6*bp(x,1500,2400,1); x*=np.sin(np.pi*t/.9)**1.5; return x/np.abs(x).max()
def vasmaxi():
    e=60/138/2*1.18; B=10*e; S=Song(32*B); root=[0,0,-2,0,0,1,-2,0]; ac=(0,3,6,8)
    for bar in range(32):
        T0=bar*B; r=root[bar//2%8]; lull=bar in(0,16); hot=bar>=8
        for a,v,g in((0,2,.84),(3,0,.50),(6,2,.66),(8,1,.42)):
            if lull and a: continue
            S.put(daouli(v),T0+a*e,g,(v-1)*.15,.30)
        if lull: S.put(chain(1),T0+5*e,.22,.4,.8); S.put(creakw(bar),T0+2*e,.20,-.4,.6); continue
        for a in range(10): S.put(stick(a%2),T0+a*e,.16 if a in ac else .08,.3,.25); S.put(bass(-24+r+(7 if a==8 else 0),e*.8,.85 if a in ac else .5),T0+a*e,.38 if a in ac else .22,0,.05)
        S.put(snare(),T0+6*e,.28 if hot else .14,0,.12,.5)
        if bar%4==1: S.put(chain(bar%2),T0+8*e,.15,.5,.6)
        if bar%8==5: S.put(creakw(bar%3),T0+3*e,.13,-.5,.6)
        if bar%8==7: [S.put(daouli(k%3),T0+(6+k*.5)*e,.34+.05*k,(-1)**k*.35,.25) for k in range(8)]
    for t0,T,g in((1,7,.12),(8,8,.16),(17,7,.15),(24,8,.19)): S.put(pipe(-12,T*B),t0*B,g,-.2,.5); S.put(pipe(-5,T*B),t0*B,g*.7,.2,.5)
    M=[[(0,0),(1,1),(2,0),(3,4),(4,5),(6,4),(7,1),(8,0)],[(0,7),(1,5),(2,4),(3,5),(5,4),(6,1),(8,0),(9,-2)],[(0,12),(1,10),(2,8),(3,10),(4,8),(6,7),(7,5),(8,4)],[(0,7),(2,8),(3,7),(4,5),(5,4),(6,5),(8,1),(9,0)]]
    for bar,m in((1,0),(2,0),(3,1),(4,0),(5,1),(6,3),(7,1),(9,0),(10,1),(11,3),(13,2),(14,3),(15,1),(18,0),(19,1),(20,2),(21,3),(22,2),(23,1),(25,2),(26,3),(27,2),(28,2),(29,3),(30,1),(31,0)):
        for a,n in M[m]: S.put(pluck(n,.66,1.),bar*B+a*e+rng.normal()*.004,.36 if a in ac else .28,-.3,.2); bar>=17 and S.put(pluck(n+12,.7,.7),bar*B+a*e+.01,.12,.45,.25)
    for bar,ns,L in((8,[(0,12,0),(3,13,1),(6,12,0),(10,10,0),(13,8,1),(16,7,0),(20,8,0),(23,7,1),(26,5,0),(30,4,0),(33,1,1),(36,0,0)],40),(24,[(0,19,0),(3,20,1),(6,19,0),(10,17,0),(13,16,1),(16,13,0),(20,12,0),(23,13,1),(26,12,0),(30,10,0),(33,8,1),(36,7,0),(40,8,0),(43,7,1),(46,5,0),(50,4,0),(56,1,1),(60,0,0)],70)): S.put(bowed([(a*e,n,o) for a,n,o in ns],L*e,1.1),bar*B,.27,.35,.45)
    for t0,sm,T,g in((0,-24,4.,.34),(7.4,-24,2.6,.24),(12,-17,2.6,.22),(16,-24,4.4,.38),(23.4,-23,2.6,.26),(28,-17,2.6,.24)): S.put(horn(sm,T),t0*B,g,-.1,1.); S.put(horn(sm+.12,T),t0*B+.09,g*.6,.4,1.)
    for i,c in enumerate([(0,7,12),(-2,5,10),(0,7,13),(-2,5,8)]*2): S.put(pad(c,4*B+1.2,900 if i<4 else 1300),i*4*B-.6,.12,(-1)**i*.2,.5)
    for t0,c in((12,(-12,-5,0)),(20,(-12,-5,0)),(24,(-14,-7,-2)),(28,(-12,-5,1))): S.put(voices(c,4*B+.6,'o' if t0<20 else 'a',.6),t0*B,.24,0,.7)
    for t0 in(0,16): S.put(bell(-7,7),t0*B+e,.16,.5,1.)
    return S.mix(2.4,5000,.95,.132),S.n
# ---------- 12. Η ανάβαση στον Άη-Συμιό: κρουστά μπροστά, βαρύ ρυθμικό ριφ σε χιτζάζ, ζουρνάς από πάνω. Πρωτότυπο
def riff(sm,T,mute=0): n=int((T+.05)*SR); t=np.arange(n)/SR; f=220*2**(sm/12); x=sum(((f*r*d*t+p)%1)*2-1 for r,d,p in((1,1,0),(1,1.006,.3),(1.4983,.997,.6),(2,1.003,.1))); x=np.tanh(5.5*lp(x,3200 if not mute else 1500)/2.2); x=hp(lp(x,4300 if not mute else 2100),75); e=np.exp(-t/.075) if mute else np.minimum(1,t/.004)*np.exp(-t/(T*1.5)); e=e*np.clip((T+.05-t)/.04,0,1); return x*e/np.abs(x*e).max()
def toumb(v=0): t=np.arange(int(.34*SR))/SR; f=[78,196,340][v]; x=np.sin(2*np.pi*np.cumsum(f*(1+.7*np.exp(-t/.018)))/SR)*np.exp(-t/[.13,.06,.035][v])+[.12,.45,.8][v]*bp(rng.normal(size=len(t)),[300,1400,2400][v],[1200,5200,8000][v])*np.exp(-t/[.012,.020,.028][v]); return x/np.abs(x).max()
def crash9(): t=np.arange(int(2.2*SR))/SR; x=hp(rng.normal(size=len(t)),2600)*np.exp(-t/.55)+.3*sum(np.sin(2*np.pi*f*t+k) for k,f in enumerate((2210,3170,4410,5630)))*np.exp(-t/.4); return x/np.abs(x).max()
def anavasi():
    e=60/134/4; B=16*e; S=Song(40*B); H=[0,1,4,5,7,8,11,12]; dum=(0,6,8,11,14); tek=(2,4,7,10,12,15)
    brk=lambda b: b in(0,1,20,21); full=lambda b: b>=8 and not brk(b)
    R=[[(0,0,1),(1,0,1),(2,0,1),(3,1,0),(6,0,1),(7,0,1),(8,4,0),(10,1,1),(11,0,1),(12,0,1),(14,1,0)],[(0,0,1),(1,0,1),(2,0,1),(3,1,0),(6,0,1),(7,0,1),(8,5,0),(10,4,0),(12,1,0),(14,0,1),(15,0,1)],[(0,-2,0),(3,-2,1),(4,-2,1),(6,0,0),(8,1,0),(11,1,1),(12,4,0),(14,1,0)],[(0,0,0),(4,0,1),(5,0,1),(6,0,1),(7,0,1),(8,0,1),(9,0,1),(10,0,1),(11,0,1),(12,1,0),(14,-1,0)]]
    for b in range(40):
        T0=b*B
        for a in dum: S.put(daouli(2 if a in(0,8) else 1),T0+a*e,.92 if a==0 else .62,(a%3-1)*.15,.22); S.put(toumb(0),T0+a*e,.42,.1,.1)
        for a in tek: S.put(toumb(1+(a%4==0)),T0+a*e+rng.normal()*.002,.30 if a%4 else .40,.35 if a%2 else -.3,.18)
        if b>=2 and not b in(20,): 
            for a in range(16): S.put(toumb(2),T0+a*e,.10+.07*(a%4==2),.45,.12)
        if full(b): S.put(snare(),T0+4*e,.52,0,.18,.6); S.put(snare(),T0+12*e,.56,0,.18,.6)
        if b in(2,8,16,22,24,32): S.put(crash9(),T0,.24,.3,.5)
        if b%8==7: [S.put(daouli(k%3),T0+(8+k)*e,.40+.06*k,(-1)**k*.45,.28) for k in range(8)]
        if b%8==3: [S.put(toumb(1),T0+(12+k*.5)*e,.24+.03*k,(-1)**k*.5,.2) for k in range(8)]
        if b>=4 and not brk(b):
            m=R[b%4] if b<32 else R[(b*3+2)%4]
            for i,(a,n,mu) in enumerate(m):
                L=((m[i+1][0] if i+1<len(m) else 16)-a)*e; 
                for pan in(-.62,.62): S.put(riff(-29+n,L*.92,mu),T0+a*e+(.006 if pan>0 else 0),.25 if mu else .29,pan,.05)
                S.put(bass(-29+n,L*.8,.9),T0+a*e,.46,0,.03)
        elif b in(1,2,3,21): [S.put(pluck(n-12,.8,1.2),T0+a*e,.38,-.2,.3) for a,n,_ in R[b%2]]
        if b>=24 and b%2==0 and not brk(b): [S.put(chain(k%2),T0+(4+k*8)*e,.10,(-1)**k*.6,.4) for k in range(2)]
    zl=[(0,12,0),(4,13,1),(8,12,0),(10,11,1),(12,8,1),(16,7,0),(22,8,1),(24,7,0),(26,5,0),(28,4,1),(32,5,0),(36,7,0),(38,8,1),(40,7,0),(42,5,0),(44,4,0),(48,1,1),(56,0,0)]; zh=[(0,16,0),(3,17,1),(6,19,0),(12,20,1),(16,19,0),(20,17,0),(22,16,1),(24,13,1),(32,12,0),(36,13,1),(38,16,0),(40,17,0),(44,16,1),(48,13,1),(52,12,0)]
    for b,ns,g in((8,zl,.24),(12,zl,.26),(16,zh,.27),(24,zl,.25),(28,zh,.27),(32,zh,.28),(36,zl,.28)): 
        for det,p,gg in((0,.18,1.),(.12,-.35,.55)): S.put(bowed([(a*e,n+det,o) for a,n,o in ns],62*e,1.7),b*B+(0 if p>0 else .012),g*gg,p,.35)
    for b in(4,8,16,20,24,32): S.put(horn(-29,3.2),b*B,.30,-.1,.7); S.put(horn(-22,3.0),b*B+.03,.16,.3,.7)
    for b,c in((16,(-17,-10,-5)),(18,(-19,-12,-7)),(20,(-17,-10,-5)),(32,(-17,-10,-5)),(34,(-16,-9,-4)),(36,(-17,-10,-5)),(38,(-19,-12,-7))): S.put(voices(c,2*B+.4,'a',.55),b*B,.26,0,.6)
    return S.mix(1.8,7000,.95,.16),S.n
# ---------- 13. Η ομίχλη πριν από το Βασιλάδι: καμία μελωδία. Βόμβος που φουσκώνει, ξύλα που τρίζουν, ψίθυροι ανάποδα, μια καμπάνα που δεν κουρδίζει
def rev(x): return x[::-1]
def whisper(T,k): n=int(T*SR); t=np.arange(n)/SR; x=rng.normal(size=n); e=np.clip(np.sin(2*np.pi*(2.3+.6*np.sin(t*.9+k))*t+k)*.6+np.sin(2*np.pi*5.1*t+2*k)*.5,0,1)**1.4; x=bp(x,1300+300*(k%3),2600+500*(k%2))*.7+hp(x,5200)*.35; x=lp(x,7500)*e*np.sin(np.pi*np.clip(t/T,0,1)); return x/np.abs(x).max()
def heartb(): t=np.arange(int(.62*SR))/SR; x=sum(a*np.where(t>=o,np.sin(2*np.pi*(46+34*np.exp(-np.maximum(t-o,0)/.03))*(t-o))*np.exp(-np.maximum(t-o,0)/.085),0) for o,a in((0,1.),(.27,.72))); return x/np.abs(x).max()
def omichli():
    B=2.; S=Song(32*B); n=S.n; t=np.arange(n)/SR; L=n/SR; q=lambda f: round(f*L)/L; x=np.zeros(n)
    for sm,g,k in((-26,1.,2),(-25.7,.8,3),(-25,.55,5),(-20,.25,4),(-19.6,.22,7)): x+=g*(np.sin(2*np.pi*q(hz(sm))*t)+.5*np.sin(2*np.pi*q(hz(sm)*2)*t+k)+.28*np.sin(2*np.pi*q(hz(sm)*3)*t+2*k)+.16*np.sin(2*np.pi*q(hz(sm)*5)*t))*(.55+.45*np.sin(2*np.pi*k*t/L+k))
    S.put(np.tanh(1.8*x)/1.8,0,.40,0,.25); a=bp(rng.normal(size=n),180,520)*(.5+.5*np.sin(2*np.pi*8*t/L))**2; S.put(a/np.abs(a).max(),0,.20,.1,.5)
    for t0,k,T,g,p in((1,0,2.6,.10,-.8),(5.5,1,3.2,.13,.8),(9,2,2.2,.12,-.6),(12.5,3,3.4,.15,.7),(16.2,4,2.8,.15,-.8),(20,5,3.6,.17,.5),(24.5,6,2.6,.17,-.7),(27.5,7,3.6,.20,.8)): S.put(rev(whisper(T,k)),t0*B,g,p,.7); S.put(whisper(T*.8,k+3),t0*B+.7,g*.6,-p,.5)
    for t0,sm,T,up,g,p in((3.,25,2.6,.6,.10,.6),(7.5,30,2.2,-1.5,.09,-.7),(11.,26,3.2,1.,.13,.3),(15.,31,1.8,-6,.13,-.4),(18.6,25,3.,.7,.14,.7),(22.6,32,2.4,-3,.14,-.6),(26.,27,3.4,1.4,.17,.2),(30.,33,1.8,-9,.17,-.3)): S.put(scrape(sm,T*B,up),t0*B,g,p,.8)
    for t0,c,T,v,g in((4,(-24,-18,-17),5,'u',.20),(13,(-23,-17,-12,-11),6,'u',.24),(21,(-18,-17,-12.5,-11),6,'o',.28),(27,(-17,-12,-11.5,-6),5,'a',.28)): S.put(voices(c,T*B,v,2.2),t0*B,g,0,1.)
    for t0,sm,g in((2,-13,.22),(10,-13.4,.24),(19,-12.7,.24),(25,-19.3,.22)): S.put(bell(sm,7),t0*B,g,.5,1.); S.put(rev(bell(sm+.6,4))*.7,t0*B-3.6 if t0>2 else 0,g*.5,-.5,.8)
    for t0,k,g in((6,0,.24),(14.4,1,.26),(17.3,2,.22),(23.2,1,.28),(29,0,.28)): S.put(creakw(k),t0*B,g,(-1)**k*.6,.6)
    for i in range(24,32): S.put(heartb(),i*B,.30+.05*(i-24),0,.2); S.put(heartb(),(i+.5)*B,.26+.05*(i-24),0,.2) if i>27 else None
    return S.mix(3.6,3800,1.05,.120),S.n
# ---------- 14. Ο Ρετζέπ και το τζίνι: επτά και οκτώ χτύποι που σπρώχνονται, ζουρνάδες ξεκούρδιστοι μισό τόνο, χορωδία που ουρλιάζει, και τρεις φορές σιωπή με βροντή
def boomx(): n=int(3.2*SR); t=np.arange(n)/SR; x=lp(rng.normal(size=n),1500)*np.exp(-t/.10)*1.4+lp(rng.normal(size=n),170)*np.exp(-t/.9)*6+np.sin(2*np.pi*np.cumsum(30+50*np.exp(-t/.06))/SR)*np.exp(-t/.5); return np.tanh(x)/np.abs(np.tanh(x)).max()
def shriek(T,k): n=int(T*SR); t=np.arange(n)/SR; f=(520+130*k)*(1+.35*np.clip(t/T,0,1))*(1+.035*np.sin(2*np.pi*7.3*t)+.02*lp(rng.normal(size=n),30)*8); ph=np.cumsum(f)/SR; x=np.tanh(3*(((ph%1)*2-1)+.7*(((ph*1.059)%1)*2-1))); x=bp(x,700,3400)+.25*hp(rng.normal(size=n),2500); x*=np.minimum(1,t/.05)*np.exp(-t/(T*.7))*np.minimum(1,(T-t)/.1); return x/np.abs(x).max()
def kick9(): t=np.arange(int(.30*SR))/SR; x=np.sin(2*np.pi*np.cumsum(46+150*np.exp(-t/.022))/SR)*np.exp(-t/.11)+.4*hp(rng.normal(size=len(t)),2500)*np.exp(-t/.004); x=np.tanh(2.2*x); return x/np.abs(x).max()
def acid(sm,T,k,ac=0): n=int(T*SR); t=np.arange(n)/SR; f=hz(sm); x=((f*t)%1)*2-1+.6*np.sign(np.sin(2*np.pi*f*.5*t)); fc=180+(1500+900*ac)*k*np.exp(-t/(.05+.04*k)); y=lp(x,240)*.7+bp(x,max(120,fc.mean()*.55),min(9000,fc.mean()*1.35))*1.7+lp(x,900)*np.exp(-t/.03); y=np.tanh(2.6*y/np.abs(y).max()); return y*np.minimum(1,t/.002)*np.clip((T-t)/.012,0,1)
def stab(sms,T=.22): n=int(T*SR); t=np.arange(n)/SR; x=sum(((hz(sm)*d*t+p)%1)*2-1 for sm in sms for d,p in((1,0),(1.007,.3),(.993,.7))); x=lp(x,3400)*np.exp(-t/.07)*np.minimum(1,t/.002)*np.clip((T-t)/.02,0,1); return x/np.abs(x).max()
def chopv(sm,T,k): # κομμένη γυναικεία φωνή: δύο φωνήεντα που αλλάζουν μέσα στη νότα
    n=int(T*SR); t=np.arange(n)/SR; f=hz(sm)*(1+.012*np.sin(2*np.pi*5.8*t)*np.clip(t*5,0,1)-.05*np.exp(-t/.03)); ph=np.cumsum(f)/SR; x=(((ph%1)*2-1)+.35*rng.normal(size=n)*.4); A,B9=[((880,1250,2900),(420,2200,3000)),((500,900,2700),(880,1250,2900)),((330,2500,3300),(880,1250,2900))][k%3]; u=np.clip(t/T*1.6,0,1); y=sum(bp(x,c*.88,c*1.13)*(1-u)*g for c,g in zip(A,(1,.8,.45)))+sum(bp(x,c*.88,c*1.13)*u*g for c,g in zip(B9,(1,.8,.45))); y=y*np.minimum(1,t/.008)*np.clip((T-t)/.03,0,1); return y/np.abs(y).max()
# ηλεκτρονικό σπασμένο 4/4 στα 156, με μπάσο που δαγκώνει και κομμένες φωνές, και πάνω του ζουρνάς, νταούλι και τρομάρα. Δική μας μελωδία σε χιτζάζ
def tzini():
    e=60/156/4; B=16*e; S=Song(48*B); root=[0,0,1,0,-2,-2,1,-1]; K=(0,3,10); K2=(0,6,10,11); SN=(4,12); BL=[0,0,12,0,1,0,12,-2,0,0,13,12,0,7,4,1]
    for bar in range(48):
        T0=bar*B; r=root[bar//2%8]; gap=bar in(15,31); thin=bar<4 or 24<=bar<28; hot=bar>=8 and not thin; mad=bar>=32
        if gap: S.put(boomx(),T0,.62,0,.6); S.put(rev(voices((-12,-11,-6,0),B*.8,'a',.3)),T0+B*.15,.30,0,.6); [S.put(chopv(12+(k%3),e*.9,k),T0+(8+k)*e,.10+.03*k,(-1)**k*.6,.4) for k in range(8)]; continue
        for a in (K2 if bar%2 else K): S.put(kick9(),T0+a*e,.80,0,.05)
        if not thin:
            for a in SN: S.put(snare(),T0+a*e,.52,0,.18,.6)
            for a,g in((7,.12),(9,.16),(15,.14)): S.put(snare(),T0+a*e,g,.15,.1,.4)
        for a in range(16): S.put(tek(a%4==2),T0+a*e+(.012 if a%2 else 0),.07+.06*(a%4==2),.35,.15)
        for a in range(16):
            if a in(3,8) and bar%2: continue
            S.put(acid(-24+r+BL[a],e*(.92 if a%3 else 1.5),(.35 if thin else .55)+.45*np.sin(np.pi*(bar%8)/8),a%4==0),T0+a*e,.30 if not thin else .22,0,.05)
        if hot: [S.put(stab((r-12,r-5,r,r+(1 if r else 4))),T0+a*e,.17,p,.35) for a,p in((0,-.4),(3,.4),(6,-.4),(11,.4))]
        if bar%2==0: S.put(daouli(0),T0,.55,0,.35); S.put(daouli(2),T0+6*e,.32,.3,.3)
        if bar%2==1: S.put(daouli(1),T0+10*e,.34,-.3,.3)
        if mad: [S.put(riff(-24+r+d,e*2.6,0),T0+a*e,.16,p,.12) for a,d in((0,0),(6,1),(10,0),(13,4)) for p in(-.6,.6)]
        if bar%8==7: [S.put(snare(),T0+(8+k*.5)*e,.16+.022*k,(-1)**k*.2,.15,.5) for k in range(16)]
        if bar%8==3: S.put(chain(bar%2),T0+8*e,.18,.6,.6)
    V=[(0,12,1.6,0),(3,12,.9,1),(6,13,1.6,2),(8,12,.9,0),(10,16,2.6,1),(14,12,1.2,2)]
    for bar in(4,5,6,8,10,12,14,17,19,21,23,25,26,27,32,34,36,38,40,42,44,46): [S.put(chopv(nn+(12 if bar>=32 and k%2 else 0)+(1 if bar%8==6 else 0),l*e,q+bar),bar*B+a*e,.17,(-1)**k*.5,.35) for k,(a,nn,l,q) in enumerate(V)]
    M=[[(0,12,3),(3,13,3),(6,16,2),(8,17,4),(12,16,2),(14,13,2)],[(0,12,2),(2,10,2),(4,12,4),(8,13,2),(10,12,2),(12,8,4)],[(0,19,3),(3,20,1),(4,19,4),(8,17,2),(10,16,2),(12,13,4)],[(0,24,4),(4,25,2),(6,24,2),(8,20,2),(10,19,2),(12,17,2),(14,16,2)]]
    for bar,m in((8,0),(9,1),(10,0),(11,2),(12,0),(13,1),(14,2),(16,2),(17,3),(18,2),(19,1),(20,3),(21,2),(22,3),(23,0),(32,3),(33,2),(34,3),(35,1),(36,2),(37,3),(38,2),(39,0),(40,3),(41,2),(42,3),(43,1),(44,2),(45,3),(46,3),(47,2)):
        for a,nn,l in M[m]: S.put(pipe(nn,l*e*.95),bar*B+a*e,.17,-.4,.35); bar>=16 and S.put(pipe(nn+(1.04 if bar>=32 else 12),l*e*.9),bar*B+a*e+.016,.09,.45,.35)
    for i,c in enumerate([(-24,-12,-5,0),(-23,-11,-4,1),(-26,-14,-7,-2),(-23,-11,-5,1)]*3): S.put(voices(c,4*B,'a' if i>=8 else 'o',.25),i*4*B,(.13+.012*i) if i not in(3,7) else .08,0,.7)
    for t0,k,g,p in((0,0,.18,-.6),(7,1,.18,.6),(16,2,.24,0),(24,0,.20,-.7),(28,1,.22,.5),(32,3,.26,.2),(40,2,.24,-.4),(47,1,.24,0)): S.put(shriek(B*1.3,k),t0*B,g,p,.6)
    for t0,sm,T,up,g,p in((2,19,2,7,.20,.5),(14,24,1.,9,.26,0),(26,24,2.,13,.24,-.2),(30,18,1.,12,.26,.5),(46,25,2.,-12,.22,.3)): S.put(scrape(sm,T*B,up),t0*B,g,p,.6)
    for t0,sm in((0,-24),(8,-24),(16,-23),(32,-24),(40,-23)): S.put(horn(sm,3.),t0*B,.30,-.2,.8); S.put(horn(sm+1.03,3.),t0*B+.04,.20,.3,.8); S.put(crash9(),t0*B,.30,.2,.6)
    return S.mix(2.0,6500,1.12,.150),S.n
# ---------- 15. Μετά: η βροχή σταμάτησε. Μια φλογέρα, λίγο σαντούρι, μακριά η καμπάνα της πόλης
def telos():
    B=4.6; S=Song(12*B); n=S.n; t=np.arange(n)/SR; L=n/SR; w=bp(rng.normal(size=n),240,900)*(.55+.45*np.sin(2*np.pi*3*t/L))**2; S.put(w/np.abs(w).max(),0,.045,.2,.4)
    for i,c in enumerate([(-24,-12,-5),(-24,-9,-5),(-26,-14,-7),(-19,-12,-4),(-24,-12,-5),(-16,-9,-4)]): S.put(pad(c,2*B+1.6,620),i*2*B-.8,.20,(-1)**i*.2,.7); S.put(voices(tuple(x+12 for x in c[:2]),2*B+1.,'u',2.4),i*2*B-.3,.07,0,1.)
    S.put(flute([(0,7,0),(1.2,8,1),(2.0,7,0),(3.4,5,0),(4.4,3,-1),(5.2,2,0),(6.6,0,0)],2.1*B,.07),1*B,.26,-.1,.8)
    S.put(flute([(0,0,0),(1.0,2,0),(1.8,3,1),(3.0,5,0),(4.0,7,-1),(5.6,3,0),(6.6,2,0),(7.6,0,0)],2.2*B,.07),4*B,.26,.1,.8)
    S.put(flute([(0,12,0),(1.6,10,1),(2.4,8,0),(3.2,7,0),(5.0,5,0),(5.8,3,1),(6.8,2,-1),(8.0,0,0)],2.4*B,.07),7.4*B,.24,0,.9)
    for t0,sm,g in((0,0,.16),(.9,7,.12),(2.0,3,.14),(3.2,-5,.14),(3.9,2,.12),(5.0,7,.13),(6.2,8,.11),(6.9,3,.14),(8.1,0,.14),(9.3,-4,.12),(10.0,2,.12),(10.7,7,.12),(11.3,0,.12)): S.put(santouri(sm),t0*B,g,.35,.8)
    for t0 in(0,4,8): S.put(bell(-7,7),t0*B,.10,-.6,1.4)
    return S.mix(4.2,3600,1.,.085),S.n
# ---------- 16. μάχη Β: βαρύ τσάμικο, έξι όγδοα. Δύο νταούλια που απαντούν, κόρνα, αντρικές φωνές, λύρα στο δεύτερο μισό
def battle2():
    e=.212; B=6*e; S=Song(40*B); root=[0,0,1,0,5,0,-2,0]; ac=(0,3,4)
    for bar in range(40):
        t=bar*B; r=root[bar//2%8]; br=bar in(16,17); hot=bar>=18
        S.put(daouli(0),t,.95,0,.22); S.put(daouli(2),t+.012,.55,0,.2)
        if br: S.put(daouli(1),t+3*e,.40,.3,.5); S.put(horn(-24+r,B*1.1),t,.34,0,.7); continue
        S.put(daouli(1),t+3*e,.70,-.25,.2); S.put(daouli(1),t+4*e,.56,.25,.2); hot and S.put(daouli(2),t+2*e,.34,.1,.2)
        bar>=4 and S.put(snare(),t+3*e,.36,0,.12,.65); hot and S.put(snare(),t+5.5*e,.17,.2,.1,.4)
        for q in range(12): S.put(stick(q%2),t+q*e/2,(.20 if q in(0,6,8) else .09 if q%2==0 else .055),.3,.22)
        for q in range(6): S.put(bass(-24+r,e*.86,1.05 if q in ac else .6),t+q*e,.44 if q in ac else .28,0,.05); hot and q%2 and S.put(bass(-12+r,e*.4,.9),t+q*e,.12,.15,.1)
        if bar%8==7: [S.put(daouli(k%3),t+(3+k*.5)*e,.42+.07*k,(-1)**k*.35,.2) for k in range(6)]
        if bar%8==3: [S.put(snare(),t+(4.5+k*.25)*e,.14+.03*k,.1,.1,.4) for k in range(6)]
    M=[[(0,0),(1,1),(1.5,4),(3,5),(4,4),(5,1)],[(0,7),(1.5,8),(2,7),(3,5),(4,7),(5,4)],[(0,12),(1,10),(2,8),(3,7),(4,8),(5,5)],[(0,4),(1,5),(1.5,4),(3,1),(4,0)],[(0,12),(1,13),(2,12),(3,10),(4,8),(5,7)],[(0,5),(1,7),(1.5,5),(3,4),(4,1),(5,-2)]]
    for bar,m in zip([b for b in range(2,40) if b not in(16,17)],[0,3,0,1,3,5,0,1,2,1,3,5,2,3]+[4,1,2,3,4,2,1,5]*3):
        t=bar*B
        for q,n in M[m]: S.put(pluck(n,.72,1.1),t+q*e+rng.normal()*.004,.46 if q in ac else .33,-.3,.16); S.put(pluck(n-12,.55,1.),t+q*e+.006,.24,-.12,.12); bar>=18 and S.put(pluck(n+12,.75,.8),t+q*e+.012,.15,.42,.25)
    for i,c in enumerate([(-12,-5,0),(-11,-4,1),(-7,0,5),(-14,-7,-2),(-12,-5,0),(-12,-5,4),(-11,-4,1),(-7,0,5),(-14,-7,-2),(-12,-5,0)]): S.put(voices(c,4*B+.7,'o' if i<4 else 'a',.3),i*4*B-.1,.20+.022*i if i<8 else .36,0,.6); S.put(pad(tuple(x+12 for x in c),4*B+1.2,1000 if i<4 else 1500),i*4*B-.5,.12,(-1)**i*.15,.5)
    for bar,sm,T in((0,-24,2.4),(8,-24,2.),(12,-19,1.8),(18,-24,2.6),(22,-23,2.),(26,-19,2.),(30,-26,2.),(34,-24,2.6),(38,-17,1.6)): S.put(horn(sm,T*B),bar*B,.40,-.2,.5); S.put(horn(sm+7,T*B*.9),bar*B+.03,.20,.25,.5)
    for bar,ns in((20,[(0,12,1),(3,13,0),(4,12,0),(6,10,1),(9,8,0),(10,7,0),(12,8,1),(15,10,0),(16,8,0),(18,7,1),(21,5,0),(22,4,0),(24,5,0),(27,4,1),(28,1,0),(30,0,0)]),(30,[(0,19,1),(3,20,0),(4,19,0),(6,17,0),(9,16,1),(12,17,0),(15,16,0),(16,13,0),(18,12,1),(24,13,1),(27,12,0),(28,10,0),(30,8,1),(33,7,0),(36,5,0),(39,4,0),(42,1,1),(46,0,0)])): L=ns[-1][0]+7; S.put(bowed([(a*e,n,o) for a,n,o in ns],L*e,1.15),bar*B,.30,.33,.4); S.put(bowed([(a*e,n-12,0) for a,n,o in ns],L*e,.8),bar*B+.02,.13,.5,.4)
    for bar in(0,18): S.put(bell(-12,6),bar*B,.20,.5,.9)
    return S.mix(2.2,5600,.95,.152),S.n
# ---------- 17. μάχη Γ: γρήγορα δύο τέταρτα, καλπασμός. Ζουρνάδες πάνω σε ρολάρισμα, το λαούτο δεν σταματά ποτέ
def battle3():
    e=.110; B=8*e; S=Song(64*B); root=[0,0,0,1,0,0,5,1]; ac=(0,3,6)
    def zur(ns,T):
        x=bowed(ns,T,1.6,.016); x=np.tanh(2.6*(.5*x+.9*bp(x,900,1500,1)+.7*bp(x,2400,3600,1))); return x/np.abs(x).max()
    for bar in range(64):
        t=bar*B; r=root[bar//2%8]; br=32<=bar<36; hot=bar>=16; top=bar>=36
        if br:
            S.put(daouli(0),t,.60,0,.5); [S.put(snare(),t+q*e,.07+.10*((bar-32)*8+q)/32,(-1)**q*.15,.1,.3) for q in range(8)]; S.put(bass(-24+r,B*.9,.5),t,.30,0,.1); continue
        for a,g,v in((0,.90,0),(3,.58,1),(6,.66,1)): S.put(daouli(v),t+a*e,g,(0,-.2,.2)[v if a!=6 else 2],.16)
        top and S.put(daouli(2),t+4*e,.40,0,.16)
        hot and S.put(snare(),t+4*e,.40,0,.1,.6)
        for q in range(8): S.put(stick(q%2),t+q*e,.18 if q in ac else .085,.3,.2); S.put(bass(-24+r+(12 if q==7 else 0),e*.8,1.1 if q in ac else .6),t+q*e,.42 if q in ac else .25,0,.05); hot and S.put(tek(q%4==2),t+(q+.5)*e,.05,-.4,.1)
        if bar%8==7: [S.put(daouli(k%3),t+(4+k*.5)*e,.36+.06*k,(-1)**k*.4,.2) for k in range(8)]
    M=[[(0,0),(1,0),(2,1),(3,4),(4,5),(5,4),(6,1),(7,0)],[(0,7),(1,7),(2,8),(3,7),(4,5),(5,4),(6,5),(7,7)],[(0,12),(1,12),(2,10),(3,8),(4,10),(5,8),(6,7),(7,5)],[(0,4),(1,5),(2,4),(3,1),(4,0),(5,1),(6,4),(7,1)],[(0,12),(1,13),(2,12),(3,10),(4,8),(5,7),(6,8),(7,7)],[(0,5),(1,4),(2,1),(3,0),(4,-2),(5,0),(6,1),(7,0)]]
    order=[0,0,3,5,0,0,1,3, 1,2,1,3,1,2,3,5, 0,1,2,1,4,2,1,5, 1,4,2,3,1,4,3,5]; 
    for bar in range(64):
        if 32<=bar<36: tremolo(S,[0,1,4,1][bar-32],bar*B,B,.40,-.2,e/2,.3); continue
        for q,n in M[order[bar%32]]: S.put(pluck(n,.74,.8),bar*B+q*e+rng.normal()*.003,.40 if q in ac else .28,-.3,.15); bar>=36 and S.put(pluck(n+12,.78,.6),bar*B+q*e+.008,.15,.4,.2)
    for i in range(8):
        c=[(-12,-5,0),(-12,-5,1),(-11,-4,1),(-7,0,5)][i%4]; S.put(pad(tuple(x+12 for x in c),8*B+1.,1200+120*i),i*8*B-.5,.12,(-1)**i*.2,.5); i in(2,3,5,6,7) and S.put(voices(c,8*B+.5,'a',.3),i*8*B,.22+.02*i,0,.6)
    for bar,ns in((16,[(0,12,1),(6,13,0),(8,12,0),(14,10,0),(16,8,1),(22,10,0),(24,8,0),(28,7,1),(32,8,0),(38,7,0),(40,5,0),(44,4,1),(48,5,0),(52,4,0),(56,1,1),(60,0,0)]),(36,[(0,19,1),(6,20,0),(8,19,0),(12,17,0),(16,19,1),(24,16,0),(28,17,0),(32,16,1),(38,13,0),(40,12,0),(48,13,1),(54,12,0),(56,10,0),(60,8,0),(64,7,1),(72,8,0),(76,10,0),(80,12,1),(88,13,0),(92,12,0),(96,10,1),(102,8,0),(104,7,0),(112,5,0),(116,4,1),(120,1,0),(124,0,0)]),(54,[(0,12,1),(8,13,0),(12,12,0),(16,16,1),(24,13,0),(28,12,0),(32,10,1),(40,8,0),(44,7,0),(48,4,1),(56,1,0),(60,0,0)])): L=ns[-1][0]+8; S.put(zur([(a*e,n,o) for a,n,o in ns],L*e),bar*B,.20,.28,.4); S.put(zur([(a*e,n-.06,0) for a,n,o in ns],L*e),bar*B+.018,.12,-.35,.4)
    for bar,sm in((0,-24),(16,-24),(24,-23),(36,-24),(44,-19),(52,-23),(60,-24)): S.put(horn(sm,2.2*B),bar*B,.38,-.15,.5)
    S.put(bell(-12,5),36*B,.18,.5,.8); return S.mix(1.9,5800,.9,.152),S.n
if __name__=='__main__':
    pre=int(.5*SR)
    pick=sys.argv[1:]
    for name,fn in(('town',town),('explore',explore),('battle',battle),('boss',boss),('scholi',scholi),('lias',lias),('orkos',orkos),('teleti',teleti),('tafoi',tafoi),('nekroi',nekroi),('vasmaxi',vasmaxi),('anavasi',anavasi),('omichli',omichli),('tzini',tzini),('telos',telos),('battle2',battle2),('battle3',battle3)):
        if pick and name not in pick: continue
        m,n=fn(); x=np.concatenate([m[-pre:],m,m[:pre]]); p=(np.clip(x,-1,1)*32767).astype('<i2')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'music_{name}.mp3'],input=p.tobytes(),check=True); print(name,'loop',n/SR)
        np.save(f'/tmp/{name}.npy',m.astype(np.float32))
