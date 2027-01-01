# Από τις ακατέργαστες εικόνες του ylika.c στα αρχεία του παιχνιδιού (yl/). Χρήση: ylika.py <φάκελος 1024 ή 2048> <φάκελος μικρών> <yl>
# ylX_<N>.webp: τρεις γκρι εικόνες δίπλα δίπλα (κλίση u, κλίση v, ύψος). *_d: χρώμα. *_n: R, G κανονική, B ύψος, όπως οι παλιές του εδάφους
import sys,os,numpy as np
from PIL import Image
big,small,out=sys.argv[1:4]; os.makedirs(out,exist_ok=True); tot=0
def sv(im,f,**k):
    global tot; im.save(f'{out}/{f}',**k); tot+=os.path.getsize(f'{out}/{f}')
for i in range(8):
    a=Image.open(f'{big}/t{i}.pgm'); sv(a,f'y{i}_{a.height}.webp',quality=80,method=6)
    a=Image.open(f'{small}/t{i}.pgm'); sv(a,f'y{i}_{a.height}.webp',quality=82,method=6)
def nrm(f,k):
    a=np.asarray(Image.open(f)).astype(float); n=a.shape[0]; gx,gy,h=(a[:,i*n:(i+1)*n] for i in range(3)); return Image.fromarray(np.clip(np.stack([127.5-(gx-127.5)*k,127.5-(gy-127.5)*k,h],-1)+.5,0,255).astype('uint8'))
for n,k in [('earth',.62),('paving',.85),('gravel',.8),('traces',.9)]:
    for d in (big,small):
        if n=='traces' and d==small: continue
        a=nrm(f'{d}/{n}_n.pgm',k)
        if n in('gravel','traces') and a.width>1024: a=a.resize((1024,1024),Image.LANCZOS)
        w=a.width; sv(a,f'{n}_n{w}.jpg',quality=84,subsampling=0,optimize=True)
        if n!='traces':
            c=Image.open(f'{d}/{n}_d.ppm'); c=c if c.width==w else c.resize((w,w),Image.LANCZOS); sv(c,f'{n}_d{w}.webp',quality=80,method=6)
print(round(tot/1e6,2),'MB')
