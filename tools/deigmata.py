# Δείγματα από τα εγκεκριμένα αποθετήρια (AUDIO_RESOURCES.md). Κατεβαίνει μόνο το αρχείο που ζητιέται, μία φορά, έξω από το παιχνίδι.
import os,subprocess,numpy as np
from scipy.signal import butter,sosfilt
from functools import lru_cache
SR=44100; HOME=os.environ.get('HAR_AUDIO',os.path.expanduser('~/.cache/haropalema_audio'))
REPO={'vcsl':'sgossner/VCSL','meta':'facebookincubator/Meta-open-sound','hal':'mayerwin/halloween-soundboard','zom':'zees-games/game-zombie-zone','grim':'blackopsrepl/grim-delver'}
def path(repo,p):
    d=os.path.join(HOME,REPO[repo].split('/')[1]); f=os.path.join(HOME,'f',repo,p)
    if os.path.exists(f): return f
    if not os.path.isdir(d): os.makedirs(HOME,exist_ok=True); subprocess.run(['git','clone','-q','--depth','1','--filter=blob:none','--no-checkout','https://github.com/'+REPO[repo],d],check=True)
    b=subprocess.run(['git','-C',d,'show','HEAD:'+p],stdout=subprocess.PIPE,check=True).stdout; os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'wb').write(b); return f
@lru_cache(None)
def load(repo,p,rate=1.):
    """μονοφωνικό float. rate<1: πιο χαμηλό και πιο αργό"""
    r=subprocess.run(['ffmpeg','-loglevel','error','-i',path(repo,p),'-f','f32le','-ac','1','-ar',str(int(round(SR/rate))),'-'],stdout=subprocess.PIPE,check=True).stdout; x=np.frombuffer(r,'<f4').astype(float); return x
flt=lambda x,f,k='low',o=2: sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def trim(x,db=-46,pre=.004):
    a=np.abs(x); k=int(.004*SR); e=np.sqrt(np.convolve(a**2,np.ones(k)/k,'same')); i=np.where(e>e.max()*10**(db/20))[0]; return x[max(0,i[0]-int(pre*SR)):i[-1]+1] if len(i) else x
def fade(x,a=.002,b=.03): n=len(x); i=min(n//2,int(a*SR)); j=min(n//2,int(b*SR)); x=x.copy(); x[:i]*=np.linspace(0,1,i); x[n-j:]*=np.linspace(1,0,j)**1.5; return x
nrm=lambda x,p=1.: x*p/max(1e-9,np.abs(x).max())
VC='Membranophones/Struck Membranophones/'; VI='Idiophones/Struck Idiophones/'
