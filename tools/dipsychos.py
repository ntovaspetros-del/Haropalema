# Η φωνή του Δίψυχου: η ίδια φράση ειπωμένη από δύο φωνές ταυτόχρονα, μία ανθρώπινη και μία από κάτω της. Θέλει pip install espeakng-loader. Από τη ρίζα: python3 tools/dipsychos.py
import ctypes as C, numpy as np, subprocess, os, espeakng_loader as L
from scipy.signal import butter,sosfilt,fftconvolve,resample
lib=C.CDLL(L.get_library_path()); buf=[]; CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
def cb(w,n,e):
    if w and n>0: buf.append(np.ctypeslib.as_array(w,shape=(n,)).copy())
    return 0
cbf=CB(cb); SR=lib.espeak_Initialize(1,0,os.path.dirname(L.get_data_path()).encode() if not os.path.exists(L.get_data_path()+'/phontab') else L.get_data_path().encode(),0); print('ρυθμός',SR); lib.espeak_SetSynthCallback(cbf); print('φωνή',lib.espeak_SetVoiceByName(b'el'))
def say(t,pitch,rate,rng):
    buf.clear(); lib.espeak_SetParameter(1,rate,0); lib.espeak_SetParameter(3,pitch,0); lib.espeak_SetParameter(4,rng,0); s=t.encode()+b'\0'; lib.espeak_Synth(s,len(s),0,0,0,1,None,None); lib.espeak_Synchronize(); x=np.concatenate(buf).astype(float); a=np.where(np.abs(x)>200)[0]; x=x[a[0]:a[-1]]; return x/np.abs(x).max()
T='Ποιον απ τους δυό μας, θα σκοτώσεις, Ρωμιέ;'
bpf=lambda x,a,b,o=2: sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x); lpf=lambda x,f,o=2: sosfilt(butter(o,f,fs=SR,output='sos'),x); hpf=lambda x,f,o=2: sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
a=say(T,34,128,42); b=say(T,8,122,20); n=int(len(a)*1.02); A=resample(a,n); 
def low(x,k): y=resample(x,int(len(x)*k)); return y
b=low(b,1.32); b=resample(b,len(b)) # πιο βαθιά και πιο αργή
def fit(x,m): # ίδια διάρκεια χωρίς αλλαγή ύψους: παράθυρα που ξαναπατούν το ένα πάνω στο άλλο
    w=int(.046*SR); h=w//4; r=(len(x)-w)/max(1,(m-w)); y=np.zeros(m+w); z=np.zeros(m+w); W=np.hanning(w); p=0
    for o in range(0,m-w,h):
        i=int(o*r); best=i; 
        if o: q=y[o:o+w//2]; c=[(np.dot(q,x[j:j+w//2]) if j+w<len(x) else -1e9,j) for j in range(max(0,i-120),min(len(x)-w,i+120),6)]; best=max(c)[1] if c else i
        s=x[best:best+w]; y[o:o+len(s)]+=s*W[:len(s)]; z[o:o+len(s)]+=W[:len(s)]
    return (y/np.maximum(z,.3))[:m]
M=int(3.3*SR); A=fit(A,M); B=fit(b,M); t=np.arange(M)/SR; rng=np.random.default_rng(1819)
A=bpf(A,140,5200)+.18*np.tanh(4*bpf(A,900,3200)); B=np.tanh(2.6*lpf(B,2600)/np.abs(B).max())*(1+.25*np.sin(2*np.pi*31*t)); W=hpf(rng.normal(size=M),1800)*np.abs(lpf(np.abs(A),18))*.9 # ψίθυρος πάνω στις ίδιες συλλαβές
y=.62*A/np.abs(A).max()+.85*B/np.abs(B).max()+.20*W/np.abs(W).max(); N=int(5.6*SR); z=np.zeros(N); z[:M]=y; d=int(.31*SR); e=z.copy(); q=z
for k in range(5): q=np.concatenate([np.zeros(d),lpf(q,2300-250*k)[:-d]])*.24; e+=q
ir=rng.normal(size=int(2.8*SR))*np.exp(-np.arange(int(2.8*SR))/SR/.55); ir=lpf(hpf(ir,200),3200); r=fftconvolve(e,ir)[:N]; o=.9*e+.17*r/np.abs(r).max(); o*=np.clip((N-np.arange(N))/(.6*SR),0,1); o/=np.abs(o).max()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','dipsychos.mp3'],input=(o*.92*32767).astype('<i2').tobytes(),check=True); print('διάρκεια',len(a)/SR,len(b)/SR,N/SR)
