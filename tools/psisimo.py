# Δένει το ψήσιμο: γεμίζει τα κενά γύρω από κάθε κομμάτι, μικραίνει σωστά (χρώμα σε γραμμικό φως, normal ξανακανονικοποιημένα και ό,τι χάνεται γίνεται τραχύτητα) και γράφει .webp
#   python3 psisimo.py <φάκελος> <πλευρά ψησίματος> <όνομα> <πλευρές: 2048,512> <έξοδος>
import sys,numpy as np; from PIL import Image
D,R,nm,sizes,out=sys.argv[1],int(sys.argv[2]),sys.argv[3],[int(s) for s in sys.argv[4].split(',')],sys.argv[5]
rd=lambda n,r: np.fromfile(f'{D}/{n}.rgb','u1').reshape(r,r,3)
a,n,o=rd('p_a',R),rd('p_n',R),rd('p_o',R); m=(o[...,2]>0).astype('f4'); ao=np.fromfile(f'{D}/p_ao.rgb','u1'); r=int((len(ao)/3)**.5); ao=ao.reshape(r,r,3); am=(ao[...,2]>0).astype('f4'); ao=ao[...,0].astype('f4')/255
def half(x,w): # μέσος όρος με βάρος μόνο όσα ζωγραφίστηκαν
    W=w[0::2,0::2]+w[1::2,0::2]+w[0::2,1::2]+w[1::2,1::2]; x=x*w[...,None]; s=x[0::2,0::2]+x[1::2,0::2]+x[0::2,1::2]+x[1::2,1::2]; return s/np.maximum(W,1e-6)[...,None],np.minimum(W,1.)*(W>0)
def fill(x,w): # πυραμίδα: τα κενά παίρνουν το χρώμα του κοντινότερου κομματιού, ώστε να μη ξεβάφει από μακριά
    L=[(x,w)]
    while L[-1][0].shape[0]>1: L.append(half(*L[-1]))
    y=L[-1][0]
    for x,w in L[-2::-1]: y=np.repeat(np.repeat(y,2,0),2,1); k=(w>0)[...,None]; y=np.where(k,x,y)
    return y
lin=lambda s: np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4); srg=lambda l: np.where(l<=.0031308,l*12.92,1.055*np.maximum(l,0)**(1/2.4)-.055)
# η κάλυψη λίγο θολή, χωρίς να ανακατεύει γειτονικά κομμάτια
def blur(x,w):
    X=x*w; W=w.copy()
    for ax in(0,1): X=(np.roll(X,1,ax)+2*X+np.roll(X,-1,ax))/4; W=(np.roll(W,1,ax)+2*W+np.roll(W,-1,ax))/4
    return X/np.maximum(W,1e-6)
for _ in range(3): ao=np.where(am>0,blur(ao,am),0)
ao=fill(ao[...,None],am)[...,0]
A=lin(a.astype('f4')/255); N=n.astype('f4')/127.5-1.0039; O=o.astype('f4')/255; s=R; w=m; sz=sorted(sizes,reverse=True)
while 1:
    if s in sizes:
        l=np.linalg.norm(N,axis=-1); ro=np.clip(np.sqrt(O[...,1]**2+np.clip(1-l,0,.5)*.55),0,1); NN=N/np.maximum(l,1e-6)[...,None]
        q=ao
        while q.shape[0]>s: q=(q[0::2,0::2]+q[1::2,0::2]+q[0::2,1::2]+q[1::2,1::2])/4
        if q.shape[0]<s: q=np.asarray(Image.fromarray(q).resize((s,s),Image.BICUBIC))
        sv=lambda x,k,ql: Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(f'{out}/{nm}_{k}{s}.webp',quality=ql,method=6)
        sv(srg(fill(A,w)),'a',88 if s>600 else 90); sv(fill(NN,w)*.5+.50196,'n',90 if s>1100 else 80 if s>600 else 84); sv(np.stack([q,fill(ro[...,None],w)[...,0],fill(O[...,:1],w)[...,0]],-1),'o',84)
    if s<=sz[-1]: break
    B=[half(x,w) for x in(A,N,O)]; A,N,O=[b[0] for b in B]; w=B[0][1]; s//=2
