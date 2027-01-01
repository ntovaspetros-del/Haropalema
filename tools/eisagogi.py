# Η μουσική της γκραβούρας: πρωτότυπη σύνθεση για κρουστά, χαμηλό δοξάρι και λύρα, γραμμένη πάνω στα δευτερόλεπτα της αφήγησης (AFI0 στο prologos.js).
# 0 μακρινά χτυπήματα · 8 δεύτερη φωνή · 19 ξύλα και λύρα · 26 η Πόλη · 33 στρώσεις που πυκνώνουν · 44.7 ο στρατός · 49.1 σιωπή · 50 τα μνήματα · 56 μακρινά πάλι · 66 τίποτα
# Κάθε χτύπημα υπολογίζεται ξεχωριστά (τρόποι ταλάντωσης δέρματος), κανένα δεν επαναλαμβάνεται ίδιο. Από τη ρίζα: python3 tools/eisagogi.py
import sys,os,numpy as np,subprocess
sys.argv=[sys.argv[0]]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
SR=44100; R=np.random.default_rng(1819); L=70.0; N=int(L*SR)
def flt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
M=[(1,0),(1.594,1),(2.136,2),(2.296,0),(2.653,3),(2.918,1),(3.156,4),(3.5,2),(3.6,0),(4.06,3),(4.6,1),(5.13,2)] # λόγοι κυκλικής μεμβράνης
def skin(f0,v,pos,ring,T,slap=.3,body=.5,glide=.10):
    """v δύναμη 0..1, pos 0 κέντρο ως 1 χείλος: αλλάζει ποιοι τρόποι μιλάνε"""
    n=int(T*SR); t=np.arange(n)/SR; x=np.zeros(n); f0=f0*R.uniform(.985,1.015)
    for i,(r,m) in enumerate(M):
        a=(1-.55*pos if m==0 else pos**(.5*m)*1.15)/(1+.42*i)*(.25+.75*v**(.25*i+.3)); d=ring/(1+.62*i)*(1.25 if m==1 else 1); ph=2*np.pi*np.cumsum(f0*r*(1+glide*v*np.exp(-t/.030)))/SR; x+=a*np.sin(ph+R.uniform(0,.6))*np.exp(-t/d)
    nz=R.normal(size=n); x+=slap*v**1.3*(flt(nz,[260,1500],'band')*np.exp(-t/.016)*2.2+flt(nz,[1800,6000],'band')*np.exp(-t/.005)*1.1)
    x+=body*v*flt(nz,[90,210],'band')*np.exp(-t/.07)*1.6; x*=np.minimum(1,t/.0012)*np.minimum(1,(T-t)/.06); return x*v
def daouli(v,big=0): return skin([62,54,71][big],v,R.uniform(.05,.28),.34,1.5,.42,.9) # κόπανος
def vitsa(v): # λεπτή βέργα στο ψηλό δέρμα
    return skin(R.choice([168,176]),v,R.uniform(.55,.9),.085,.35,1.15,.15,.04)*.8
def defi(v,k=0,edge=0): x=skin([96,118,84][k],v,.8 if edge else R.uniform(.25,.5),.42 if not edge else .13,1.3 if not edge else .5,.5 if not edge else 1.0,.25,.05); return x
def xylo(v,k=0): # στεγνό ξύλο
    n=int(.16*SR); t=np.arange(n)/SR; f=[930,1180,760][k]*R.uniform(.97,1.03); x=sum(a*np.sin(2*np.pi*f*r*t+R.uniform(0,3))*np.exp(-t/d) for r,a,d in((1,1,.018),(2.57,.6,.010),(4.9,.35,.005))); x+=flt(R.normal(size=n),2500,'high')*np.exp(-t/.0035)*.7; return x*v*.55
dry=np.zeros((N+SR*4,2)); wet=np.zeros((N+SR*4,2)); STOP=[]
def put(x,t,g,pan=0,far=0):
    """far 0 μπροστά, 1 πίσω από τα βουνά: χάνονται τα ψηλά, μένει ο χώρος"""
    if far>0: x=flt(x,2600*(1-far)**1.5+340,o=1); g*=1-.52*far
    i=int(t*SR); a=(np.clip(pan,-1,1)+1)*np.pi/4; d=int(abs(pan)*.00042*SR); l=np.r_[np.zeros(d if pan>0 else 0),x]; r=np.r_[np.zeros(d if pan<0 else 0),x]
    for y,c,k in((l,0,np.cos(a)),(r,1,np.sin(a))): y=y[:len(dry)-i]; dry[i:i+len(y),c]+=y*k*g*(1-.45*far); wet[i:i+len(y),c]+=y*k*g*(.20+.55*far)
h=lambda s=.010: R.normal()*s
def roll(f,t0,t1,r0,r1,v0,v1,g,pan,far=0): # τρέμουλο με δύο χέρια που δεν είναι ίδια
    t=t0;k=0
    while t<t1: u=(t-t0)/(t1-t0); put(f((v0+(v1-v0)*u**1.6)*R.uniform(.82,1.08)*(1 if k%2 else .9)),t+h(.004),g,pan+(.08 if k%2 else -.08),far); t+=1/(r0+(r1-r0)*u); k+=1
def all9(t,v,g=1.): # όλοι μαζί, με τα μικρά λάθη των χεριών
    for f,pan,k in((lambda:daouli(v,1),-.12,1.),(lambda:daouli(v*.96,0),.35,.9),(lambda:daouli(v*.93,2),-.62,.85),(lambda:defi(v,2),.7,.8),(lambda:defi(v*.9,0),-.8,.75),(lambda:vitsa(v),.15,.7),(lambda:xylo(v,2),-.35,.6)): put(f(),t+abs(h(.007)),g*k,pan)
# ---------- δοξάρια
def bow(fs,T,att=2.,rough=.12,cut=900,trem=0):
    """χαμηλό δοξάρι: fs=[(χρόνος, Hz)]. rough: πόση τρίχα ακούγεται"""
    n=int(T*SR); t=np.arange(n)/SR; f=np.interp(t,[a for a,_ in fs],[b for _,b in fs]); f*=1+.0022*np.sin(2*np.pi*.23*t+R.uniform(0,6))+.0025*flt(R.normal(size=n),6)*6; x=np.zeros(n)
    for d in(-.0019,0,.0023): p=np.cumsum(f*(1+d))/SR+R.random(); x+=(p%1)*2-1
    x=flt(x,cut)*.8+.55*flt(x,[240,420],'band')+.3*flt(x,[620,980],'band'); nz=flt(R.normal(size=n),[500,2600],'band'); x/=np.abs(x).max(); x+=rough*nz*(.5+.5*np.abs(np.sin(np.pi*np.cumsum(f)/SR))); e=np.minimum(1,t/att)**1.5*np.minimum(1,(T-t)/att)**1.2*(.84+.16*np.sin(2*np.pi*.11*t+R.uniform(0,6)))
    if trem: e*=.55+.45*np.abs(np.sin(2*np.pi*trem*t+.6*np.sin(2*np.pi*.4*t)))
    return x*e
def lyra(notes,T,g=1): # λύρα με γλιστρήματα ανάμεσα στις νότες
    n=int(T*SR); t=np.arange(n)/SR; f=np.zeros(n); e=np.ones(n); p=notes[0][1]
    for i,(a,b) in enumerate(notes): s=int(a*SR); z=int((notes[i+1][0] if i+1<len(notes) else T)*SR); q=t[s:z]-a; f[s:z]=b+(p-b)*np.exp(-q/.055); e[s:z]=1-.45*np.exp(-q/.06); p=b
    hzv=146.83*2**(f/12)*(1+.006*np.sin(2*np.pi*5.1*t)*np.clip(t/1.2,0,1)); ph=np.cumsum(hzv)/SR; x=((ph%1)*2-1)+.4*(((ph*1.003)%1)*2-1); x=.3*flt(x,3200,o=1)+flt(x,[420,640],'band',1)+.7*flt(x,[960,1300],'band',1)+.05*flt(R.normal(size=n),[1500,4500],'band')*2; x*=e*np.minimum(1,t/.25)*np.minimum(1,(T-t)/.7); return x/np.abs(x).max()*g
D1,A1,D2=36.71,55.0,73.42
# ---------- Α 0–8: μόνα, πίσω από τα βουνά
for t,v,p,k in((1.15,.62,-.55,1),(4.05,.70,.45,0),(4.52,.34,.45,0),(6.55,.74,-.35,1)): put(daouli(v,k),t,.95,p,.80)
# ---------- Β 8–19: δεύτερη φωνή απαντά. Κύκλοι που δεν έχουν ίδιο μάκρος
for t,v in((8.15,.80),(10.55,.74),(12.60,.82),(14.95,.78),(16.55,.84),(18.10,.72)): put(daouli(v,1),t+h(),.95,-.25,.58)
for t,v,e in((8.95,.45,0),(9.32,.30,1),(11.45,.5,0),(13.2,.36,1),(13.52,.55,0),(15.7,.42,1),(15.98,.34,1),(16.26,.56,0),(17.35,.46,0),(17.62,.34,1),(17.89,.38,1),(18.52,.55,0)): put(defi(v,0,e),t+h(.014),1.0,.55,.42)
put(bow([(0,D2),(9,D2),(18,D2*.998)],18.5,4.5,.07,520),9.2,.15,-.1); put(bow([(0,D1*2),(17,D1*2)],15,5,.05,300),11.5,.11,.25)
# ---------- Γ 19–26: ξύλα που μπλέκονται, λίγη λύρα, τρέμουλο και κόψιμο
for c0,ps in((19.15,(0,3,5,8,10)),(21.05,(0,2,5,7,10,11)),(23.05,(0,3,4,7,9,10,12))):
    for q in ps: put(xylo(R.uniform(.34,.62),q%3),c0+q*.155+h(.009),.75,.62 if q%2 else -.5,.18)
for t,v,k in((19.15,.8,1),(20.55,.5,0),(21.05,.84,1),(22.15,.55,0),(23.05,.88,1),(24.0,.6,0),(24.45,.7,2)): put(daouli(v,k),t+h(),.95,-.2 if k==1 else .3,.36)
for t,v,e in((19.77,.4,1),(20.24,.5,0),(21.82,.46,1),(22.6,.5,0),(22.75,.36,1),(23.7,.5,1),(24.14,.55,0)): put(defi(v,2,e),t+h(.012),.9,.7,.25)
put(lyra([(0,7),(1.0,8),(1.55,7),(2.3,5),(2.75,3.9),(3.5,1)],4.6),19.9,.082,-.35,.25)
roll(lambda v:daouli(v,0),24.75,25.55,9,17,.25,.95,.62,.05,.12); roll(vitsa,24.95,25.55,11,19,.2,.8,.5,-.4,.1); all9(25.58,.95,.82); STOP.append((25.72,26.38))
# ---------- Δ 26.4–32.6: η Πόλη. Βαριά και αργά, μισό τόνο πάνω από τον ισοκράτη
put(bow([(0,D2),(6,D2),(18,D2)],22.4,1.6,.12,620),26.5,.19,-.3); put(bow([(0,D2*2**(1/12)),(3.5,D2*2**(1/12)),(6,D2*2**(.6/12)),(18,D2*2**(1/12))],22,3.4,.16,700,0),27.1,.115,.4); put(bow([(0,D1*2**(0)),(20,D1)],22,2.5,.05,240),26.5,.16,0)
for t,v in((26.45,.96),(28.55,.90),(30.5,.95),(31.9,.86)): put(daouli(v,1),t+h(.006),1.1,-.15,.10); put(daouli(v*.8,2),t+.012+abs(h(.01)),.8,.5,.16)
for t,v,k in((27.5,.5,0),(27.78,.62,0),(29.45,.5,2),(29.72,.4,2),(29.99,.66,0),(31.2,.55,2),(31.44,.5,0),(32.35,.6,0),(32.57,.7,2)): put(defi(v,k,0),t+h(.012),.9,.68 if k else -.7,.14)
for t in(28.0,28.14,30.28,30.9,31.04,31.18,32.1,32.24): put(xylo(R.uniform(.35,.6),int(R.integers(3))),t+h(.008),.7,R.choice([-.6,.6]),.08)
# ---------- Ε 32.8–48.95: οι στρώσεις πυκνώνουν, ο παλμός κονταίνει από .86 σε .50 δευτερόλεπτα
t=32.85; beats=[]
while t<48.7:
    u=(t-32.85)/(48.95-32.85); d=.86-.37*u**.85; beats.append((t,d,u)); t+=d
HOLES=((37.72,38.42),(42.25,42.86)); hole=lambda t: any(a-.02<t<b for a,b in HOLES)
acc=[0]; i=0; C=[5,4,6,5,3,4,5,3,4,3,3,2,2,2]; 
for c in C: i+=c; acc.append(i)
for i,(t,d,u) in enumerate(beats):
    lead=i in acc; sub=2 if u<.22 else 3 if u<.48 else 4 if u<.76 else 6; w=.62+.38*u
    if not hole(t):
        put(daouli((.95 if lead else .58+.18*u)*R.uniform(.93,1.03),1),t+h(.006),1.1,-.12,.08*(1-u))
        if lead: put(daouli(.9*w,2),t+abs(h(.009)),.9,.5,.06); put(defi(.85*w,2),t+abs(h(.010)),.8,-.68,.06)
        if lead and u>.55: all9(t,.72+.2*u,.42)
    for k in range(1,sub):
        s=t+k*d/sub
        if hole(s): continue
        a=(k+i)%3; p=.35+.62*u
        if R.random()<p: put(defi(R.uniform(.34,.62)*w,0 if a else 2,int(a==1)),s+h(.008),.85,-.66 if a else .66,.10*(1-u))
        if R.random()<p*.85: put(xylo(R.uniform(.3,.66)*w,a),s+h(.007),.72,.8 if k%2 else -.4,.06)
        if u>.3 and R.random()<p*.62: put(vitsa(R.uniform(.35,.7)*w),s+h(.006),.66,.22,.04)
        if u>.42 and (k*2==sub or R.random()<.25*u): put(daouli(R.uniform(.42,.68)*w,0),s+h(.007),.92,.38,.04)
for (a,b) in HOLES: roll(lambda v:daouli(v,0),a-.95,a-.10,8,19,.25,.92,.62,.2,.03); roll(vitsa,a-.7,a-.10,12,22,.2,.85,.5,-.45); all9(a-.07,.93,.78); STOP.append((a+.10,b-.02)); all9(b,.86,.72)
roll(lambda v:daouli(v,2),46.6,48.72,7,20,.25,.95,.55,-.55); roll(lambda v:daouli(v,0),47.1,48.72,8,22,.2,1.,.6,.5); roll(vitsa,47.5,48.72,13,25,.2,.95,.55,.05); roll(lambda v:defi(v,2,1),47.3,48.7,10,20,.2,.8,.5,.8)
for t,v in((44.72,.95),(46.05,.92),(47.25,.95),(48.2,.97)): all9(t,v,.78)
for t,v in((48.72,.9),(48.97,1.)): all9(t,v,1.12)
put(bow([(0,D2),(4,D2*2**(1/12)),(8,D2*2**(2.2/12))],8.5,3,.22,1100,5.5),40.4,.13,.55); put(lyra([(0,1),(1.3,0),(2.1,1),(3.0,-2),(3.7,1)],4.9),35.2,.055,-.5,.3)
STOP.append((49.10,50.15))
# ---------- Ζ 50–55: τα μνήματα. Δέρμα που τρίβεται, δύο δοξάρια που δεν συμφωνούν
def rub(T,f0,f1): n=int(T*SR); t=np.arange(n)/SR; f=np.interp(t,[0,T*.6,T],[f0,f1,f0*.9])*(1+.03*np.sin(2*np.pi*3.1*t)+.05*flt(R.normal(size=n),9)*5); p=np.cumsum(f)/SR; x=np.maximum(0,np.sin(2*np.pi*p))**5*(1+.6*flt(R.normal(size=n),30)*4); x=flt(x-x.mean(),[90,760],'band'); x+=.12*flt(R.normal(size=n),[700,2200],'band')*np.sin(np.pi*t/T); x*=np.sin(np.pi*t/T)**1.4; return x/np.abs(x).max()
put(rub(3.3,104,151),50.5,.20,-.5,.15); put(rub(2.7,139,96),52.6,.15,.6,.3); put(bow([(0,D2*.997),(12,D2*.99)],13.8,1.9,.20,540),50.4,.15,-.3); put(bow([(0,D2*2**(1.12/12)),(5,D2*2**(.55/12)),(9,D2*2**(.1/12))],9,2.4,.24,800),51.2,.10,.45); put(bow([(0,A1*2**(6.9/12)*2),(5,A1*2**(6.4/12)*2)],5,2.2,.5,1400),51.6,.022,.1)
put(daouli(.8,1),52.55,.9,0,.45)
# ---------- Η 56–66: μακρινά πάλι, όλο και πιο αραιά
for t,v,p,k in((56.3,.7,-.4,1),(56.78,.36,-.4,1),(59.1,.62,.45,0),(62.35,.52,-.2,1)): put(daouli(v,k),t,.8,p,.82)
for t,v in((57.6,.34),(60.4,.28)): put(defi(v,0,0),t,.8,.5,.7)
put(lyra([(0,1),(1.1,0),(2.2,-2)],3.6),57.9,.040,.35,.55)
# ---------- χώρος: κοντός και σκοτεινός. Οι σιωπές κόβουν και την ουρά
ir=np.zeros((int(1.25*SR),2)); t=np.arange(len(ir))/SR
for c in(0,1):
    q=flt(R.normal(size=len(t)),2100,o=1)*np.exp(-t/.21)*.5
    for _ in range(9): q[int(R.uniform(.009,.075)*SR)]+=R.choice([-1,1])*R.uniform(2,5)
    q=flt(flt(q,2600),95,'high'); ir[:,c]=q/np.sqrt((q**2).sum())
w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in(0,1)],1); m=dry+.95*w; g=np.ones(len(m))
for a,b in STOP: A,B=int(a*SR),int(b*SR); f=int(.11*SR); g[A:A+f]*=np.linspace(1,0,f)**2; g[A+f:B]=0; k=int(.03*SR); g[B:B+k]*=np.linspace(0,1,k)
m=(m*g[:,None])[:N]; F=int(3.5*SR); e=int(66*SR); m[e-F:e]*=(np.linspace(1,0,F)**1.3)[:,None]; m[e:]=0
m=np.stack([flt(m[:,c],34,'high') for c in(0,1)],1); m=m-.28*np.stack([flt(m[:,c],[170,330],'band',1) for c in(0,1)],1)
G=np.interp(np.arange(len(m))/SR,[0,18,24,32,44,49.1,49.6,50.2,66],[5.5,5,3,2.5,1,0,0,6.5,6.5]); m*=(10**(G/20))[:,None] # τα μακρινά να ακούγονται και σε μικρό ηχείο
Q=np.abs(m).max(); m=m+.34*np.stack([flt(np.tanh(5*m[:,c]/Q)*Q/5,[190,1100],'band',1) for c in(0,1)],1)
pk=np.percentile(np.abs(m[int(44*SR):int(49.1*SR)]),99.7); m=np.tanh(m/pk*.92)*.86
for a,b in((0,8),(8,19),(19,25.6),(26.4,32.6),(33,37.6),(38.5,42),(43,44.6),(44.7,49.1),(49.25,50.1),(50.2,55.5),(56,65)): s=m[int(a*SR):int(b*SR)]; print(f'{a:5}–{b:5}  rms {20*np.log10(np.sqrt((s**2).mean())+1e-9):6.1f} dB  κορυφή {20*np.log10(np.abs(s).max()+1e-9):6.1f}')
m=m[:int(66.2*SR)]; subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k','music_eisagogi.mp3'],input=(m*32767).astype('<i2').tobytes(),check=True); print(os.path.getsize('music_eisagogi.mp3'))
