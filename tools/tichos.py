# Τοίχοι και δάπεδα για κατώγια, αποθήκες και δεξαμενή. Χρήση: tichos.py <φάκελος tx με stone_wall, old_stone_wall, monastery_stone_floor (Poly Haven, CC0, 2K jpg)> <godot_cellar_art (Arnklit, CC0), αντίγραφο git> <yl>
# ti0 αργολιθοδομή, ti1 παλιός τοίχος με ασβέστη στους αρμούς, ti2 πλάκες δαπέδου: _d χρώμα με ψημένη σκιά στους αρμούς, _n κλίση x, κλίση y, ύψος. ti_h.png: ύψη 256 για την πραγματική γεωμετρία
# cella.bin: η κολόνα. Επικεφαλίδα: πλήθος, μετά για κάθε κομμάτι [τρίγωνα], θέσεις int16 (χιλιοστά), κανονικές int8, σκιά uint8 ανά κορυφή τριγώνου
import sys,io,struct,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
Image.MAX_IMAGE_PIXELS=None
S,C,out=sys.argv[1:4]; L=lambda n,k,m='RGB':np.asarray(Image.open(f'{S}/{n}_{k}.jpg').convert(m)).astype(float)/255
H=[]
for i,(n,ao,cv) in enumerate([('stone_wall',1.5,5.0),('old_stone_wall',1.2,4.0),('monastery_stone_floor',1.3,4.0)]):
    d,h,nr,arm=L(n,'diff'),L(n,'disp','L'),L(n,'nor_gl'),L(n,'arm'); lo,hi=np.percentile(h,[1,99]); h=np.clip((h-lo)/(hi-lo),0,1)
    w=lambda s:G(h,s,mode='wrap'); cav=np.clip(.5+cv*(h-w(18))*.5+cv*(h-w(60))*.35,0,1) # κοιλότητες σε δύο κλίμακες: το χείλος της πέτρας πιάνει φως, ο αρμός χάνεται
    lin=d**2.2; lin/=lin.mean((0,1),keepdims=True)**.35*1.0; sh=(arm[...,:1]**ao)*(.30+.95*cav[...,None]**1.1); lin=lin*sh; lin*=.30/lin.mean(); c=np.clip(lin,0,1)**(1/2.2)
    nb=np.stack([nr[...,0],nr[...,1],h],-1)
    for s in(1024,512):
        r=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((s,s),Image.LANCZOS)
        r(c).save(f'{out}/ti{i}_d{s}.webp',quality=84,method=6); r(nb).save(f'{out}/ti{i}_n{s}.webp',quality=90,method=6)
    H.append(np.asarray(Image.fromarray((G(h,3,mode='wrap')*255).astype('uint8')).resize((256,256),Image.LANCZOS)))
Image.fromarray(np.concatenate(H)).save(f'{out}/ti_h.png',optimize=True)
git=lambda p:subprocess.run(['git','-C',C,'show','HEAD:'+p],capture_output=True).stdout
def obj(p,ao):
    v,t,n,F=[],[],[],[]
    for l in git(p).decode().split('\n'):
        a=l.split()
        if not a: continue
        if a[0]=='v': v.append(list(map(float,a[1:4])))
        elif a[0]=='vt': t.append(list(map(float,a[1:3])))
        elif a[0]=='vn': n.append(list(map(float,a[1:4])))
        elif a[0]=='f':
            q=[tuple(int(x or 0)-1 for x in (b+'//').split('/')[:3]) for b in a[1:]]
            for k in range(1,len(q)-1): F.append([q[0],q[k],q[k+1]])
    F=np.array(F); v,t,n=map(np.array,(v,t,n)); im=np.asarray(Image.open(io.BytesIO(git(ao))).convert('L').resize((1024,1024)))/255.
    uv=t[F[...,1]]; A=im[np.clip(((1-uv[...,1])*1023).astype(int),0,1023),np.clip((uv[...,0]*1023).astype(int),0,1023)]
    return v[F[...,0]],n[F[...,2]],A,uv
P=[]; p,n,a,_=obj('Pillar/Pillar.obj','Pillar/pillar_ao.png'); P.append((p,n,a))
b=struct.pack('<I',len(P))
for p,n,a in P: b+=struct.pack('<I',len(p)); print(len(p),p.min((0,1)).round(2),p.max((0,1)).round(2))
for p,n,a in P: b+=np.clip(p*1000,-32767,32767).astype('<i2').tobytes()
for p,n,a in P: b+=(np.clip(n,-1,1)*127).astype('i1').tobytes()+np.clip(a*255,0,255).astype('u1').tobytes()
open(f'{out}/cella.bin','wb').write(b); print(len(b))
