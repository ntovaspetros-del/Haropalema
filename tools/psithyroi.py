# Οι ψίθυροι και η φωνή του πατέρα στον πρόλογο. Από τη συνθετική φωνή κρατιέται μόνο το σχήμα του στόματος (LPC) και στη θέση των χορδών μπαίνει αέρας.
# Θέλει pip install espeakng-loader scipy. Από τη ρίζα: python3 tools/psithyroi.py. Τυπώνει τις θέσεις για το VO9 στο prologos.js
import ctypes as C, numpy as np, subprocess, os, espeakng_loader as L
from scipy.signal import butter,sosfilt,fftconvolve,resample,lfilter
from scipy.linalg import solve_toeplitz
lib=C.CDLL(L.get_library_path()); buf=[]; CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
def cb(w,n,e):
    if w and n>0: buf.append(np.ctypeslib.as_array(w,shape=(n,)).copy())
    return 0
cbf=CB(cb); SR=lib.espeak_Initialize(1,0,os.path.dirname(L.get_data_path()).encode() if not os.path.exists(L.get_data_path()+'/phontab') else L.get_data_path().encode(),0); lib.espeak_SetSynthCallback(cbf); lib.espeak_SetVoiceByName(b'el')
def say(t,pitch,rate,rng):
    buf.clear(); lib.espeak_SetParameter(1,rate,0); lib.espeak_SetParameter(3,pitch,0); lib.espeak_SetParameter(4,rng,0); s=t.encode()+b'\0'; lib.espeak_Synth(s,len(s),0,0,0,1,None,None); lib.espeak_Synchronize(); x=np.concatenate(buf).astype(float); a=np.where(np.abs(x)>200)[0]; x=x[a[0]:a[-1]]; return x/np.abs(x).max()
flt=lambda x,f,k,o=2: sosfilt(butter(o,f,k,fs=SR,output='sos'),x); G=np.random.default_rng(1819)
def whisper(x):
    x=np.append(x[0],x[1:]-.94*x[:-1]); w=int(.026*SR); h=w//4; W=np.hanning(w); y=np.zeros(len(x)+w); n=G.normal(size=len(x)+w)
    for o in range(0,len(x)-w,h):
        f=x[o:o+w]*W; r=np.correlate(f,f,'full')[w-1:w+20]
        if r[0]<1e-7: continue
        r[0]*=1.0006; a=solve_toeplitz(r[:20],-r[1:21]); g=np.sqrt(max(r[0]+np.dot(a,r[1:21]),0)); y[o:o+w]+=lfilter([1],np.r_[1,a],n[o:o+w])*W*g
    y=flt(y,320,'high'); return y/np.abs(y).max()
def room(x,t,wet,lo): ir=G.normal(size=int(3*t*SR))*np.exp(-np.arange(int(3*t*SR))/SR/t); ir=flt(ir,[220,lo],'band'); x=np.r_[x,np.zeros(len(ir))]; r=fftconvolve(x,ir)[:len(x)]; return x/np.abs(x).max()+wet*r/np.abs(r).max()
out=[];pos={};at=0
def put(k,x):
    global at
    e=int(.06*SR); x=x/np.abs(x).max()*.9; x[-e:]*=np.linspace(1,0,e); pos[k]=[round(at/SR,3),round(len(x)/SR,3)]; x=np.r_[x,np.zeros(int(.12*SR))]; out.append(x); at+=len(x)
W=[('q','Εσύ... πώς σε λένε;',38,96),('0','Ακόμα τον φυλάς;',46,118),('1','Μετράει τις ανάσες του.',30,116),('2','Μία δική του.',52,100),('3','Μία δική σου.',40,100),('4','Μας ακούει.',28,108),('5','Μη γυρίσεις.',50,104),('6','Κάποιος είναι απέξω.',36,112),('7','Μα εμείς είμαστε μές',44,118)]
for k,t,p,r in W:
    a=whisper(say(t,p,r,30)); b=whisper(say(t,p+14,int(r*.97),20)); n=max(len(a),len(b)+int(.05*SR)); y=np.zeros(n); y[:len(a)]+=a; y[int(.05*SR):int(.05*SR)+len(b)]+=.35*b
    put(k,y if k=='7' else room(y,.10 if k=='q' else .22,.12,5200))
def call(t): # πιο αργό και πιο βαθύ, βραχνό, από μακριά
    x=say(t,30,92,58); x=resample(x,int(len(x)*1.16)); n=whisper(x); m=min(len(x),len(n)); y=.8*flt(x[:m],[180,2400],'band')+.55*n[:m]; return y
put('c',room(np.r_[call('Γιέ μου!'),np.zeros(int(.35*SR)),call('Γύρνα!')],.5,.45,2200))
z=np.concatenate(out); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','psithyroi.mp3'],input=(z*32767).clip(-32767,32767).astype('<i2').tobytes(),check=True); print(str(pos).replace(' ',''),len(z)/SR,os.path.getsize('psithyroi.mp3'))
