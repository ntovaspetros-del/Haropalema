# Δάπεδα όλου του κόσμου: χώμα, χαλίκι, χορτάρι. Συνθέτει υφές Poly Haven (CC0) και τις φέρνει στους παλιούς μέσους όρους, ώστε να μένει το ίδιο φως. Χρήση: dapedo.py <φάκελος με τις υφές>
import sys,numpy as np
from PIL import Image
S=sys.argv[1]; rng=np.random.default_rng(1819)
def noise(n,f0,f1):
    k=np.fft.fftfreq(n)*n; r=np.hypot(*np.meshgrid(k,k)); a=np.where((r>=f0)&(r<=f1),1/np.maximum(r,1)**1.1,0); x=np.fft.ifft2(a*np.exp(2j*np.pi*rng.random((n,n)))).real; x-=x.mean(); return x/x.std()
def lay(k,n,rep,roll=0):
    m=n//rep
    def g(t,mode='RGB'): return np.tile(np.asarray(Image.open(f'{S}/{k}_{t}.jpg').convert('RGB').resize((m,m),Image.LANCZOS)).astype(float),(rep,rep,1))[:n,:n]
    def fit(x): return x if x.shape[0]==n else np.pad(x,((0,n-x.shape[0]),(0,n-x.shape[1]),(0,0)),'wrap')
    c,nr,h,ao=[fit(g(t)) for t in('diff','nor_gl','disp','ao')]; h=h[...,0]; lo,hi=np.percentile(h,[1,99]); h=np.clip((h-lo)/(hi-lo+1e-6),0,1); c=c*(.55+.45*ao[...,:1]/255); r=lambda x:np.roll(x,(roll,roll//2),(0,1)); return r(c),r((nr[...,:2]-128)),r(h)
def tone(c,t): m=c.mean((0,1)); return c-m+t # φέρνει το χρώμα κοντά, κρατά την αντίθεση
def mix(A,B,mask,w=.22): # περνά μέσα από τα ανάγλυφα
    k=np.clip((mask+(B[2]-A[2])*.55)/w*.5+.5,0,1)[...,None]; return A[0]*(1-k)+B[0]*k,A[1]*(1-k)+B[1]*k,(A[2][...,None]*(1-k)+B[2][...,None]*k)[...,0]
def out(L,nm,mean,std,nst,hm,hs,sizes):
    c,n,h=L; c=(c-c.mean((0,1)))/c.std()*std+np.array(mean); n=n/n.std()*nst+128; h=(h-h.mean())/h.std()*hs+hm
    for s in sizes:
        f=lambda x:Image.fromarray(x.clip(0,255).astype('uint8')).resize((s,s),Image.LANCZOS)
        f(c).save(f'yl/{nm}_d{s}.webp',quality=80,method=6); f(np.concatenate([n,h[...,None]],2)).save(f'yl/{nm}_n{s}.webp',quality=86,method=6)
n=2048; a=lay('e_trail2',n,2); a=(tone(a[0],[104,86,66]),a[1]*1.2,a[2]*.6)
b=lay('mud',n,3,170); b=(tone(b[0]*.8,[98,80,60]),b[1],b[2]); c=lay('e_floor',n,2,400); c=(tone(c[0],[96,83,66]),c[1],c[2])
x=mix(a,b,noise(n,2,14)*.55-.10); x=mix(x,c,noise(n,2,10)*.6-.42)
out(x,'ge',[97,81,63],15,17,128,46,(2048,1024))
n=1024; a=lay('grav',n,2); b=lay('peb',n,3,90); c=lay('e_river',n,2,300)
x=mix((tone(a[0],[112,98,82]),a[1],a[2]),(tone(c[0],[104,96,84]),c[1],c[2]),noise(n,2,9)*.5); x=mix(x,(tone(b[0]*.9,[108,100,90]),b[1],b[2]),noise(n,2,12)*.5-.38)
out(x,'gv',[109,98,83],22,24,80,52,(1024,))
n=2048; a=lay('g_forest',n,3); b=lay('g_mudleaf',n,3,200); c=lay('leaf',n,4,90); l=lambda c,k:c.mean(2,keepdims=True)*(1-k)+c*k
a=(tone(l(a[0],.9),[78,80,42]),a[1],a[2]); b=(tone(l(b[0],.7)*.9,[70,68,38]),b[1],b[2]); c=(tone(l(c[0],.45)*.7,[78,64,40]),c[1],c[2])
x=mix(a,b,noise(n,2,12)*.5-.05); x=mix(x,c,noise(n,3,16)*.5-.50)
out(x,'gr',[74,74,41],17,21,165,34,(2048,1024))
