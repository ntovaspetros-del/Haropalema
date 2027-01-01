# Κύμα της λιμνοθάλασσας, 256x256, χωρίς ραφές: κόκκινο και πράσινο η κλίση της επιφάνειας, μπλε τα ήσυχα και τα ζωντανά μέρη. python3 tools/kymata.py
import numpy as np
from PIL import Image
N=256; r=np.random.default_rng(1819); y,x=np.mgrid[0:N,0:N]/N; sx=np.zeros((N,N)); sy=np.zeros((N,N))
for i in range(90):  # λίγα μακριά, πολλά ψιλά, γύρω από τον άνεμο
    k=2+18*r.random()**1.5; a=r.normal(.45,.75); kx,ky=round(k*np.cos(a)),round(k*np.sin(a)); K=np.hypot(kx,ky)
    if K<1: continue
    p=r.random()*6.283; A=K**-1.05; c=np.cos(6.283185*(kx*x+ky*y)+p)*A; sx+=c*kx; sy+=c*ky
s=max(sx.std(),sy.std())*3.1; B=np.zeros((N,N))
for i in range(40):
    kx,ky=r.integers(-5,6,2); K=np.hypot(kx,ky)
    if K<1: continue
    B+=np.cos(6.283185*(kx*x+ky*y)+r.random()*6.283)/K**1.3
B=(B-B.min())/(B.max()-B.min())
im=np.stack([np.clip(sx/s*.5+.5,0,1),np.clip(sy/s*.5+.5,0,1),B],-1); Image.fromarray((im*255).round().astype('uint8')).save('yl/kyma.png',optimize=True)
