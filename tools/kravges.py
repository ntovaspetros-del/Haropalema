# Οι κραυγές των ψυχών: πέντε θέσεις των 4,5 δευτερολέπτων σε ένα αρχείο. 0 άντρας, 1 γυναίκα, 2 πολλοί μαζί, 3 μακρινός θρήνος, 4 ανακούφιση. Από τη ρίζα: python3 tools/kravges.py
import numpy as np, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=32000; L=int(4.5*SR); rng=np.random.default_rng(1819)
bp=lambda x,a,b,o=2: sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2: sosfilt(butter(o,f,fs=SR,output='sos'),x)
hp=lambda x,f,o=2: sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
VOW=dict(a=(820,1250,2700,3500),o=(480,860,2500,3300),e=(560,1850,2600,3500),u=(340,720,2300,3100),i=(300,2250,3000,3700))
def voice(T,f0,curve,v0,v1,rough,breath,scale=1.):
    n=int(T*SR); t=np.arange(n)/SR; u=t/T; f=f0*np.interp(u,np.linspace(0,1,len(curve)),curve); jit=lp(rng.normal(size=n),18); jit/=np.abs(jit).max(); fl=lp(rng.normal(size=n),70); fl/=np.abs(fl).max()
    f=f*(1+.022*jit+.016*np.sin(2*np.pi*5.6*t+rng.uniform(0,6))*np.clip(u*4,0,1)+rough*.05*fl); ph=np.cumsum(f)/SR; g=(ph%1); src=np.where(g<.62,np.sin(np.pi*g/.62)**2,0); src=np.diff(src,prepend=0); src/=np.abs(src).max()
    src*=1-rough*.55*((ph*.5%1)<.5); src=src+breath*.22*rng.normal(size=n)*(.4+.6*(g<.6)); y=np.zeros(n)
    for k,(a,b,w) in enumerate(zip(VOW[v0],VOW[v1],(1,.75,.42,.28))): a,b=a*scale,b*scale; y+=w*((1-u)*bp(src,a*.90,a*1.11)+u*bp(src,b*.90,b*1.11))
    y=np.tanh((1.4+2.4*rough)*y/np.abs(y).max()); y*=np.minimum(1,t/.05)*np.clip((T-t)/(.45*T),0,1)**.8; return y/np.abs(y).max()
ir=rng.normal(size=int(3.4*SR))*np.exp(-np.arange(int(3.4*SR))/SR/.75); ir=lp(hp(ir,220),3600); ir/=np.sqrt((ir**2).sum())
def space(x,wet,echo):
    y=np.zeros(L); y[:min(L,len(x))]=x[:L]; e=y.copy(); d=int(.37*SR); q=y
    for k in range(6): q=np.concatenate([np.zeros(d),lp(q,2600-260*k)[:-d]])*echo; e+=q
    r=fftconvolve(e,ir)[:L]; z=.55*e+wet*r/np.abs(r).max(); z*=np.clip((L-np.arange(L))/(.5*SR),0,1); return z/np.abs(z).max()*.9
def mix(*P):
    y=np.zeros(L)
    for t0,g,x in P: i=int(t0*SR); m=min(len(x),L-i); y[i:i+m]+=g*x[:m]
    return y
S=[space(voice(1.7,250,[.8,1.5,1.75,1.6,.9,.55],'a','o',.8,.7),.75,.50),
   space(mix((0,1,voice(1.9,520,[.75,1.35,1.6,1.7,1.35,.7],'e','a',.45,.8,1.14)),(.05,.35,voice(1.8,262,[.8,1.4,1.6,1.7,1.3,.7],'a','a',.9,.5))),.85,.52),
   space(mix(*[(rng.uniform(0,.9),rng.uniform(.5,1),voice(rng.uniform(1.1,2.1),rng.choice([170,205,240,310,430,510,570]),[.8,rng.uniform(1.1,1.6),rng.uniform(1.2,1.9),rng.uniform(.6,1.1),.5],rng.choice(list('aoe')),rng.choice(list('aou')),rng.uniform(.3,1),rng.uniform(.4,1),rng.uniform(.94,1.16))) for _ in range(13)]),.9,.45),
   space(mix((0,.8,voice(2.8,330,[.9,1.1,1.0,1.19,1.12,.84,.75],'u','o',.12,1.0,1.08)),(.5,.6,voice(2.7,247,[.9,1.0,1.06,1.0,.8],'o','u',.15,1.0))),1.5,.55),
   space(mix(*[(.22*i,.8,voice(2.4,f,[.94,1.,1.02,1.,.97],'a','o',.02,.8,1.08)) for i,f in enumerate((220,277.2,330,440,554.4))]),1.3,.40)]
x=np.concatenate(S); p=(np.clip(x,-1,1)*32767).astype('<i2'); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k','kravges.mp3'],input=p.tobytes(),check=True); print(len(x)/SR)
