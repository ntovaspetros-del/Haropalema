# Παλιές σανίδες και ψάθα για τη βιβλιοθήκη υλικών (yl/y8_*, yl/y9_*). Χρήση: sanida.py <φάκελος με τις CC0 υφές του Poly Haven (p-wood, p-wood-2)> <yl>
# y8: οκτώ λωρίδες, μία σανίδα η καθεμία, τα νερά κατά μήκος του u. y9: καλαμένια ψάθα πλεγμένη δύο πάνω δύο κάτω, 32 λουρίδες στο πλακίδιο
# Κάθε αρχείο: τρεις γκρι εικόνες δίπλα δίπλα (κλίση u, κλίση v, ύψος μαζί με τον τόνο), όπως οι υπόλοιπες του ylika.py
import sys,io,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, gaussian_filter1d as G1, zoom
S,out=sys.argv[1:3]; N=1024; R=np.random.default_rng(1819)
def get(d,n,k): return np.asarray(Image.open(io.BytesIO(subprocess.run(['git','-C',f'{S}/{d}','show',f'HEAD:{n}/2k/{n}_{k}_2k.jpg'],capture_output=True).stdout)).convert('RGB')).astype(float)/255
def strips(d,n,vert): # κάθε σανίδα της υφής ίσια, με το μάκρος στον άξονα 1
    a,h=get(d,n,'diff'),get(d,n,'disp')[...,0]; a=a@[.3,.59,.11]
    if vert: a,h=np.rot90(a),np.rot90(h)
    p=a.mean(1); q=p-G1(p,40,mode='wrap'); cut=[]
    for i in np.argsort(q):
        if q[i]>-.045: break
        if all(min(abs(i-c),len(q)-abs(i-c))>110 for c in cut): cut.append(int(i))
    cut.sort(); return [(a[x+9:y-9],h[x+9:y-9]) for x,y in zip(cut,cut[1:]) if y-x>120]
A=strips('p-wood','brown_planks_03',1); B=strips('p-wood','brown_planks_09',0); C=strips('p-wood-2','old_planks_02',1); print(len(A),len(B),len(C))
W=N//8; L=[]
for i,(a,h) in enumerate([A[1],B[0],C[1],B[2],A[3],B[1],C[3],A[5]]):
    r=lambda x:np.asarray(Image.fromarray(x.astype('float32')).resize((N,W),Image.LANCZOS)); a,h=r(a),r(h)
    lo=a-G(a,(14,40),mode=('nearest','wrap')); lo/=lo.std(); big=G(a,(14,40),mode=('nearest','wrap')); big=(big-big.mean())/max(big.std(),1e-3)
    t=.56+.105*np.clip(lo,-3,2)+.045*big
    # νερά: δαχτυλίδια που ξεδιπλώνονται γύρω από έναν ή δύο ρόζους
    x=np.arange(N)[None]/N; y=(np.arange(W)[:,None]+.5)/W-.5; cen=R.uniform(-.25,.25); d=y-cen+.05*np.sin(2*np.pi*(x+R.random()))+.03*np.sin(4*np.pi*(x+R.random())); kn=np.zeros((W,N))
    for _ in range(1+i%2):
        kx,ky=R.random(),R.uniform(-.28,.28); dx=(x-kx+.5)%1-.5; r2=(dx*8)**2+((y-ky)*1.0)**2; d=d+np.sign(y-ky+1e-6)*.16*np.exp(-r2*26)*1.0; kn=np.maximum(kn,np.exp(-r2*260))
    rg=np.sin(2*np.pi*(np.abs(d)**.8*13+.35*G1(R.standard_normal((1,N)),60,axis=1,mode='wrap')*8)); t+=.060*np.clip(rg,-1,.6)
    t-=.34*kn; h=(t-.5)*.5
    # ραγάδες κατά μήκος
    for _ in range(R.integers(5,9)):
        c,l,w,yy=R.random()*N,R.uniform(60,420),R.uniform(.7,2.1),R.uniform(.08,.92)*W; u=((np.arange(N)-c+N/2)%N-N/2)/l; e=np.clip(1-np.abs(u)*2,0,1)**.6; path=yy+G1(R.standard_normal(N),26,mode='wrap')*9+6*u
        g=np.exp(-((np.arange(W)[:,None]-path[None])/(w*(.35+e[None])))**2)*(e[None]>0)*np.minimum(1,e[None]*1.6); t-=.42*g; h-=.55*g
    ed=np.minimum(np.arange(W),W-1-np.arange(W))[:,None]; f=np.exp(-(ed/5.)); t-=.14*f; h-=.25*f; L.append((np.clip(t,0.02,1),h))
def save(t,h,k,f,mode):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k if mode=='w' else np.gradient(h,axis=0)*2*k
    s=lambda g:np.clip(127.5+127*np.tanh(g),0,255); im=np.concatenate([s(gx),s(gy),np.clip(t*255,0,255)],1).astype('uint8')
    for n in(1024,512):
        q=Image.fromarray(im); q=q if n==N else Image.fromarray(np.concatenate([np.asarray(q.crop((i*N,0,i*N+N,N)).resize((n,n),Image.LANCZOS)) for i in range(3)],1)); q.save(f'{out}/{f}_{n}.webp',quality=82,method=6)
pl=[h for _,h in L]; H=np.concatenate(pl); T=np.concatenate([t for t,_ in L]); save(T,H,2.2,'y8','w')
# ψάθα
n=32; c=N//n; Y,X=np.mgrid[0:N,0:N]; I,J=Y//c,X//c; fy,fx=(Y%c+.5)/c-.5,(X%c+.5)/c-.5; over=((I+J)%4)<2 # δύο πάνω, δύο κάτω
def strand(a,b,al,ac,ph): # τόνος και ύψος μιας λουρίδας: ίνες κατά μήκος, καμπύλη στο πλάτος
    tone=R.normal(0,.085,n)[a]; fib=G(R.standard_normal((N,N)),(0.7,14) if ph else (14,0.7),mode='wrap'); fib/=fib.std(); return .62+tone+.050*fib, .5*np.sqrt(np.clip(1-(ac*2.02)**2,0,1))+.02*fib
tH,hH=strand(I,J,fx,fy,1); tV,hV=strand(J,I,fy,fx,0)
pH=((J+I)%4+fx+.5)/2; pV=((I+J-2)%4+fy+.5)/2 # θέση μέσα στο πέρασμα 0..1
bH,bV=np.sin(np.pi*np.clip(pH,0,1))**.5,np.sin(np.pi*np.clip(pV,0,1))**.5
h=np.where(over,hH*(.45+.55*bH),hV*(.45+.55*bV)); t=np.where(over,tH,tV)*(.42+.62*np.clip(h*2,0,1)); w=G(R.standard_normal((N,N)),90,mode='wrap'); t*=1+.10*w/w.std()
save(np.clip(t,0.02,1),G(h,.8,mode='wrap'),3.0,'y9','w')
