# Οι ψίθυροι, το χτύπημα στην πόρτα και η φωνή του πατέρα στον πρόλογο. Οι ψίθυροι δεν λένε τίποτα σε καμία γλώσσα: συλλαβές στην τύχη, κομμένες, γυρισμένες ανάποδα και ανακατεμένες, με αέρα στη θέση των χορδών.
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
def asafeis(T,k,den=1.): # μία φωνή που δεν ξεχωρίζεις τι λέει
    C=['s','f','th','sh','h','k','t','p','v','z','l','r','m','n','ts','ks','st']; V=['a','e','i','o','u','ou','ai','ei']; x=np.zeros(0)
    while len(x)<T*SR*2.2: x=np.r_[x,say(' '.join(''.join(G.choice(C)+G.choice(V) for _ in range(G.integers(1,4))) for _ in range(6)),int(G.integers(25,60)),int(G.integers(120,175)),30)]
    x=whisper(x); out=np.zeros(int(T*SR)); at=0
    while at<len(out)-int(.06*SR): # κομμάτια 70–190 ms, τα μισά ανάποδα, με ανάσες ανάμεσα
        n=int(G.uniform(.07,.19)*SR); o=int(G.integers(0,len(x)-n)); g=x[o:o+n].copy(); g=g[::-1] if G.random()<.5 else g; r=np.sqrt((g**2).mean())+1e-4; g*=min(4,.10/r)*G.uniform(.5,1); e=int(.018*SR); g[:e]*=np.linspace(0,1,e); g[-e:]*=np.linspace(1,0,e); m=min(n,len(out)-at); out[at:at+m]+=g[:m]; at+=int(n*.82)+(int(G.uniform(.10,.38)*SR) if G.random()<.26/den else 0)
    out=flt(out,[420,7200],'band'); return out
def skia(T,k): y=asafeis(T,k); z=asafeis(T,k+1); d=int(.07*SR); y[d:]+=.45*z[:-d]; t=np.arange(len(y))/SR; return y*np.minimum(1,t/.10)*np.minimum(1,(T-t)/.22)
for k,T in (('q',2.1),('0',1.7),('1',2.0),('2',1.5),('3',1.5),('4',1.2),('5',1.3),('6',1.9),('7',1.6)):
    y=skia(T,0) if k!='7' else asafeis(T,0)*np.minimum(1,np.arange(int(T*SR))/SR/.1); put(k,y if k=='7' else room(y,.10 if k=='q' else .20,.14,5200))
T=14.; b=sum(np.roll(asafeis(T,q,.8),int(G.integers(0,int(T*SR))))*g for q,g in enumerate((1,.8,.65,.55))); f=int(.5*SR); b[:f]=b[:f]*np.linspace(0,1,f)+b[-f:]*np.linspace(1,0,f); b=b[:-f]; buf9=b/np.abs(b).max()
out.append(buf9*.8); pos['b']=[round(at/SR,3),round(len(buf9)/SR,3)]; at+=len(buf9); out.append(np.zeros(int(.12*SR))); at+=int(.12*SR)
# η γροθιά στην πόρτα: σανίδες που τρέμουν, σύρτης, αέρας της κάμαρης. Το δυνατότερο χτύπημα όλου του προλόγου
def porta(v,T=1.5):
    t=np.arange(int(T*SR))/SR; x=sum(a*np.sin(2*np.pi*f*(1+.05*v*np.exp(-t/.02))*t+G.uniform(0,2))*np.exp(-t/d) for f,a,d in((58,1.,.16),(97,.95,.13),(146,.8,.10),(221,.6,.07),(318,.5,.05),(467,.4,.035),(690,.3,.022),(1130,.22,.012))); n=G.normal(size=len(t)); x+=1.3*flt(n,[500,3800],'band')*np.exp(-t/.009)+1.1*flt(n,230,'low')*np.exp(-t/.05)*3
    for o in (.045,.083,.131,.196,.28): # ο σύρτης χοροπηδά στα σίδερα
        u=np.maximum(0,t-o); x+=v*(t>=o)*.20*np.exp(-o*4)*(sum(np.sin(2*np.pi*f*u)*np.exp(-u/.03) for f in(1480,2310,3720))+1.5*flt(n,[1500,5200],'band')*np.exp(-u/.008))
    return np.tanh(1.5*x/np.abs(x).max()*(.6+.6*v))
k1=porta(1.); k1=np.r_[k1,np.zeros(int(.3*SR))]; w=porta(.9); d=int(.155*SR); k1[d:d+len(w)]+=w[:len(k1)-d]*.9; put('k',np.tanh(1.3*room(k1,.16,.16,2400)))
q1=flt(porta(.25,.5),900,'low'); put('p',room(q1,.10,.10,1500))
def call(t): # πιο αργό και πιο βαθύ, βραχνό, από μακριά
    x=say(t,30,92,58); x=resample(x,int(len(x)*1.16)); n=whisper(x); m=min(len(x),len(n)); y=.8*flt(x[:m],[180,2400],'band')+.55*n[:m]; return y
put('c',room(np.r_[call('Γιέ μου!'),np.zeros(int(.35*SR)),call('Γύρνα!')],.5,.45,2200))
z=np.concatenate(out); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','psithyroi.mp3'],input=(z*32767).clip(-32767,32767).astype('<i2').tobytes(),check=True); print(str(pos).replace(' ',''),len(z)/SR,os.path.getsize('psithyroi.mp3'))
