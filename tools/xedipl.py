# Δεύτερο βήμα: ξεδίπλωμα. Σώμα και κεφάλι μοιράζονται ένα φύλλο. Κάθε υλικό κόβεται χωριστά, ώστε οι ραφές του φύλλου να πέφτουν εκεί που αλλάζει το ρούχο.
#   python3 xedipl.py <φάκελος> kK     k.s.raw -> k.u.raw (ίδια μορφή, και στο τέλος u,v ανά κορυφή σε 16 bit)
import os,sys,numpy as np,xatlas
D,keys=sys.argv[1],sys.argv[2]; SKIN=0; HD=int(sys.argv[3]) if len(sys.argv)>3 else 2048
def rd(k):
    b=open(f'{D}/{k}.s.raw','rb').read(); n,ni=np.frombuffer(b,'<i4',2); bb=np.frombuffer(b,'<f4',6,8); Q=np.frombuffer(b,'<u2',n*3,32).reshape(-1,3); O=np.frombuffer(b,'u1',n*12,32+n*6).reshape(-1,12); X=np.frombuffer(b,'<u4',ni,32+n*18).reshape(-1,3); return b[:32],bb,Q,O,X,bb[:3]+Q/65535*(bb[3:]-bb[:3])
def smo(X,f,n,it): # μέσος όρος πάνω στο πλέγμα, για να μη γίνεται ψηφιδωτό το όριο
    for _ in range(it):
        s=np.zeros(n); c=np.zeros(n)
        for j in range(3): np.add.at(s,X[:,j],f); np.add.at(c,X[:,j],1)
        f=(s/np.maximum(c,1))[X].mean(1)
    return f
KP={}; ONE=not any(k.isupper() for k in keys); MINA=float(os.environ.get('MINA','.0016')); A=xatlas.Atlas(); G=[]; co=xatlas.ChartOptions(); co.max_iterations=8; co.normal_deviation_weight=.55; co.roundness_weight=.01; co.straightness_weight=1.; co.normal_seam_weight=.2; co.max_cost=float(__import__('os').environ.get('MC','24'))
for k in keys:
    H,bb,Q,O,X,P=rd(k); mt=O[:,7]; ao=O[:,3]/255.; tm=np.array([np.bincount(t,minlength=11).argmax() for t in mt[X]]); ta=ao[X].mean(1); ta=smo(X,ta,len(P),12); cy=P[X].mean(1); head=k.isupper()
    # πυκνότητα: πρόσωπο και χέρια πολύ, κρυφές επιφάνειες λίγο
    sk=smo(X,((tm==0)|(tm==10)).astype(float),len(P),6)>.5; c=cy
    if head: dens=np.where(sk&(c[:,2]>-.005)&(c[:,1]>1.56),2,np.where(c[:,1]<1.5,3,1))
    elif ONE: # τέρατα και ζώα, σώμα και κεφάλι μαζί: πιο πυκνό μόνο το κεφάλι
        bn=np.where(O[:,10]>127,O[:,8],O[:,9]); hd=smo(X,(bn[X]==2).sum(1)/3.,len(P),6)>.5; dens=np.where(ta<.26,3,np.where(hd,1,0))
    else: # κέντημα πυκνό, γιδόμαλλο αραιό
        C=O[:,4:7].astype(float)[X].mean(1); ke=smo(X,((C[:,0]>1.9*C[:,2])&(C[:,0]>70)&(tm==1)&(cy[:,1]>1.1)).astype(float),len(P),6)>.5; fu=smo(X,((tm==5)&(cy[:,1]>.3)).astype(float),len(P),10)>.5
        dens=np.where(sk,1,np.where(ta<.30,3,np.where(ke,4,np.where(fu,5,0))))
        mm=(mt[X]==4).sum(1)>=2; dens=np.where(mm,6,dens) # αλυσίδες και πόρπες: λεπτές, θέλουν δικό τους κομμάτι
    S={0:1.,1:1.5,2:2.4,3:.42,4:1.45,5:.78,6:1.6}; DN6=1.6; cls=dens*16
    # οι πιέτες και οι τούφες θα έσπαγαν το φύλλο σε χιλιάδες κομμάτια. Το ξεδίπλωμα γίνεται πάνω σε λείο σώμα, το ψήσιμο πάνω στο αληθινό
    PS=P.copy(); f=np.where(mt==4,.04,np.where(np.isin(mt,(0,10)),.10 if not head else .22,.55))[:,None]
    for _ in range(int(os.environ.get('IT','40'))):
        s0=np.zeros_like(PS); c0=np.zeros(len(PS))
        for i,j in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)): np.add.at(s0,X[:,i],PS[X[:,j]]); np.add.at(c0,X[:,i],1)
        PS+=f*(s0/np.maximum(c0,1)[:,None]-PS)
    fn=np.cross(PS[X[:,1]]-PS[X[:,0]],PS[X[:,2]]-PS[X[:,0]]); NS=np.zeros_like(PS)
    for j in range(3): np.add.at(NS,X[:,j],fn)
    NS/=np.linalg.norm(NS,axis=1)[:,None]+1e-12
    # μικρά νησάκια υλικού μένουν στον γείτονα: εξομάλυνση πάνω στο πλέγμα
    E={}; 
    for i,t in enumerate(X):
        for a,b in((0,1),(1,2),(2,0)): E.setdefault((min(t[a],t[b]),max(t[a],t[b])),[]).append(i)
    nb=[[] for _ in X]
    for v in E.values():
        if len(v)==2: nb[v[0]].append(v[1]); nb[v[1]].append(v[0])
    for it in range(14):
        c2=cls.copy()
        for i,L in enumerate(nb):
            if len(L)>1:
                u=[cls[j] for j in L]
                m=max(set(u),key=u.count)
                if u.count(m)>=2 and cls[i]!=96 and m!=96: c2[i]=m
        cls=c2
    KP[k]=(P,PS,X); 
    for c in np.unique(cls):
        ti=np.where(cls==c)[0]; T=X[ti]; u,inv=np.unique(T,return_inverse=True); A.add_mesh((PS[u]*S[c>>4]).astype('f4'),inv.reshape(-1,3).astype('u4'),NS[u].astype('f4')); G.append((k,ti,S[c>>4]))
po=xatlas.PackOptions(); po.padding=2; A.generate(co,po,False); lab={k:np.zeros(len(KP[k][2]),int) for k in keys}; dn={k:np.zeros(len(KP[k][2])) for k in keys}; base=0
from scipy.sparse import coo_matrix,csr_matrix; from scipy.sparse.linalg import spsolve; from scipy.sparse.csgraph import connected_components as cc
for g,(k,ti,sc) in enumerate(G):
    vm,ix,uv=A[g]; n=len(vm); _,l=cc(coo_matrix((np.ones(ix.size),(ix.ravel(),np.roll(ix,1,1).ravel())),(n,n))); lab[k][ti]=l[ix[:,0]]+base; base+=l.max()+1; dn[k][ti]=sc
out=[]; B=xatlas.Atlas(); CH=[]
for k in keys:
    P,PS,X=KP[k]; L=lab[k]; area=lambda Q,T: np.linalg.norm(np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]),axis=1)/2; aS=area(PS,X)+1e-12
    E={}
    for i,t in enumerate(X):
        for a,b in((0,1),(1,2),(2,0)): E.setdefault((min(t[a],t[b]),max(t[a],t[b])),[]).append(i)
    pr=np.array([v for v in E.values() if len(v)==2]); el=np.array([np.linalg.norm(PS[e[0]]-PS[e[1]]) for e,v in E.items() if len(v)==2])
    # τα ψίχουλα ενώνονται με τον γείτονα που έχουν το μακρύτερο σύνορο
    def crumbs(L,lim):
        ids,L=np.unique(L,return_inverse=True); n=len(ids); ar=np.bincount(L,area(P,X)*dn[k]**2); nt=np.bincount(L); met=np.bincount(L,dn[k]==DN6)>nt*.5; N=[{} for _ in range(n)]; to=np.arange(n)
        for (i,j),e in zip(pr,el):
            a,b=L[i],L[j]
            if a!=b: N[a][b]=N[a].get(b,0)+e; N[b][a]=N[b].get(a,0)+e
        import heapq; hp=[(ar[i],i) for i in range(n)]; heapq.heapify(hp); dead=np.zeros(n,bool)
        while hp:
            w,q=heapq.heappop(hp)
            if dead[q] or w!=ar[q] or not N[q]: continue
            same=[z for z in N[q] if met[z]==met[q]]
            if ar[q]>=(lim if not met[q] else .0009) and nt[q]>=(24 if not met[q] else 8): continue
            if not same and met[q] and ar[q]>.00005: continue
            m=max(same or N[q],key=N[q].get); dead[q]=1; to[q]=m; ar[m]+=ar[q]; nt[m]+=nt[q]
            for z,e in N[q].items():
                del N[z][q]
                if z!=m: N[z][m]=N[z].get(m,0)+e; N[m][z]=N[m].get(z,0)+e
            heapq.heappush(hp,(ar[m],m))
        while (to[to]!=to).any(): to=to[to]
        return to[L]
    L=crumbs(L,MINA)
    if k.isupper(): # το πρόσωπο μένει ένα κομμάτι, χωρίς ραφή στη μέση
        f=dn[k]==2.5; L[f]=L.max()+1; n=len(P); I=X[f]; _,l=cc(coo_matrix((np.ones(I.size),(I.ravel(),np.roll(I,1,1).ravel())),(n,n))); L[f]+=l[I[:,0]]
        L=crumbs(L,MINA)
    ids,L=np.unique(L,return_inverse=True); bad=0
    def lscm(T,Q):
        u,t=np.unique(T,return_inverse=True); t=t.reshape(-1,3); n=len(u); q=Q[u]; e1=q[t[:,1]]-q[t[:,0]]; e2=q[t[:,2]]-q[t[:,0]]; l1=np.linalg.norm(e1,axis=1)+1e-9; X1=e1/l1[:,None]; nn=np.cross(e1,e2); A2=np.linalg.norm(nn,axis=1)+1e-12; Y1=np.cross(nn/A2[:,None],X1); x=np.c_[np.zeros(len(t)),l1,(e2*X1).sum(1)]; y=np.c_[np.zeros(len(t)),np.zeros(len(t)),(e2*Y1).sum(1)]
        md=np.median(A2); z=A2<md*.02; h=np.sqrt(md*.02) # τρίγωνα σχεδόν μηδενικά: λογαριάζονται ισόπλευρα, αλλιώς πετούν τις κορυφές τους μακριά
        x[z]=[0,h,h/2]; y[z]=[0,0,h*.866]; A2=np.where(z,h*h*.866,A2)
        wr=np.c_[x[:,2]-x[:,1],x[:,0]-x[:,2],x[:,1]-x[:,0]]/np.sqrt(A2)[:,None]; wi=np.c_[y[:,2]-y[:,1],y[:,0]-y[:,2],y[:,1]-y[:,0]]/np.sqrt(A2)[:,None]; m=len(t); r=np.repeat(np.arange(m),3); c=t.ravel(); Mr=csr_matrix((wr.ravel(),(r,c)),(m,n)); Mi=csr_matrix((wi.ravel(),(r,c)),(m,n))
        from scipy.sparse import bmat,identity
        AA=bmat([[Mr,-Mi],[Mi,Mr]]).tocsr(); i0=np.argmax(((q-q[0])**2).sum(1)); i1=np.argmax(((q-q[i0])**2).sum(1)); d=np.linalg.norm(q[i0]-q[i1]); fx=np.array([i0,i1,i0+n,i1+n]); fv=np.array([0,d,0,0.]); fr=np.setdiff1d(np.arange(2*n),fx); rh=-AA[:,fx]@fv; Af=AA[:,fr]; sol=np.zeros(2*n); sol[fx]=fv; sol[fr]=spsolve((Af.T@Af+1e-10*identity(len(fr))).tocsc(),Af.T@rh); uv=np.c_[sol[:n],sol[n:]]
        return u,t,uv
    def arap(T,Q,uv,it=40): # μετά τη σύμμορφη λύση: όσο γίνεται ίσο μέγεθος παντού, ώστε μύτη και μάτια να μη μικραίνουν
        from scipy.sparse.linalg import splu
        u,t=np.unique(T,return_inverse=True); t=t.reshape(-1,3); n=len(u); q=Q[u]; e1=q[t[:,1]]-q[t[:,0]]; e2=q[t[:,2]]-q[t[:,0]]; l1=np.linalg.norm(e1,axis=1)+1e-9; X1=e1/l1[:,None]; nn=np.cross(e1,e2); A2=np.linalg.norm(nn,axis=1)+1e-12; Y1=np.cross(nn/A2[:,None],X1); x=np.stack([np.c_[np.zeros(len(t)),np.zeros(len(t))],np.c_[l1,np.zeros(len(t))],np.c_[(e2*X1).sum(1),(e2*Y1).sum(1)]],1)
        W=np.zeros((len(t),3))
        for i in range(3): a=x[:,(i+1)%3]-x[:,i]; b=x[:,(i+2)%3]-x[:,i]; W[:,(i+1)%3]=np.clip((a*b).sum(1)/(np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0])+1e-12),.08,8)
        I=t; J=np.roll(t,-1,1); w=W; # ακμή i->i+1 έχει απέναντι γωνία i+2
        w=np.stack([W[:,(i+0)%3] for i in range(3)],1); L_=coo_matrix((np.r_[w.ravel(),w.ravel()],(np.r_[I.ravel(),J.ravel()],np.r_[J.ravel(),I.ravel()])),(n,n)).tocsr(); L_=L_.maximum(L_.T); Lp=coo_matrix((np.r_[w.ravel(),w.ravel(),-w.ravel(),-w.ravel()],(np.r_[I.ravel(),J.ravel(),I.ravel(),J.ravel()],np.r_[I.ravel(),J.ravel(),J.ravel(),I.ravel()])),(n,n)).tocsc()
        Lp=Lp+coo_matrix(([1e-3],([0],[0])),(n,n)).tocsc(); F=splu(Lp); ex=np.roll(x,-1,1)-x
        for _ in range(it):
            eu=uv[J]-uv[I]; S_=np.einsum('ti,tia,tib->tab',w,eu,ex); c=S_[:,0,0]+S_[:,1,1]; d=S_[:,1,0]-S_[:,0,1]; h=np.hypot(c,d)+1e-15; c/=h; d/=h; re=np.stack([ex[...,0]*c[:,None]-ex[...,1]*d[:,None],ex[...,0]*d[:,None]+ex[...,1]*c[:,None]],-1)*w[...,None]
            b=np.zeros((n,2)); np.add.at(b,J.ravel(),re.reshape(-1,2)); np.add.at(b,I.ravel(),-re.reshape(-1,2)); uv=F.solve(b)
        return uv
    sg=lambda uv,t: np.cross(np.c_[uv[t[:,1]]-uv[t[:,0]],np.zeros(len(t))],np.c_[uv[t[:,2]]-uv[t[:,0]],np.zeros(len(t))])[:,2]/2
    st=list(range(len(ids))); nx=len(ids)
    while st:
        c=st.pop(); ti=np.where(L==c)[0]; u,t,uv=lscm(X[ti],PS); a=sg(uv,t); a3=area(P,X[ti]); 
        pc=lambda: (P[u]-P[u].mean(0))@np.linalg.svd(P[u]-P[u].mean(0),full_matrices=False)[2][:2].T
        if len(u)>3 and (np.ptp(uv,axis=0).min()<1e-3*np.ptp(uv,axis=0).max() or not np.isfinite(uv).all()) or len(ti)<12: uv=pc(); uv=uv+np.random.default_rng(1).normal(size=uv.shape)*1e-5; a=np.abs(sg(uv,t))+1e-12
        if a.sum()<0: uv[:,0]*=-1; a=-a
        if len(ti)>60:
            v0=uv*np.sqrt(a3.sum()/np.abs(a).sum()); v1=arap(X[ti],P,v0); a1=sg(v1,t)
            if np.isfinite(v1).all() and a3[a1<=0].sum()<max(.03*a3.sum(),1.5*a3[a<=0].sum()): uv,a=v1,a1
        ar=a/a.sum()/(a3/a3.sum()+1e-15); fl=a3[a<=0].sum()/a3.sum(); 
        if (fl>.06 or np.prod(np.ptp(uv,axis=0))>7*np.abs(a).sum()) and len(ti)>60: # πολύ τεντωμένο: κόβεται στα δύο στον μακρύ του άξονα
            ce=PS[X[ti]].mean(1); ce=ce-ce.mean(0); ax=np.linalg.svd(ce,full_matrices=False)[2][0]; h=ce@ax>0; ok=0
            for side in(0,1):
                tj=ti[h==side]; n=len(P); I=X[tj]; _,l=cc(coo_matrix((np.ones(I.size),(I.ravel(),np.roll(I,1,1).ravel())),(n,n))); 
                for q in np.unique(l[I[:,0]]): L[tj[l[I[:,0]]==q]]=nx; st.append(nx); nx+=1
            continue
        bad+=fl*a3.sum(); uv=uv*np.sqrt((a3*dn[k][ti]**2).sum()/np.abs(a).sum()); uv-=uv.min(0); q3=np.linalg.norm(np.ptp(P[u],axis=0))*dn[k][ti].max()
        if np.ptp(uv,axis=0).max()>2.2*q3: uv=pc()*dn[k][ti].max(); uv-=uv.min(0)
        CH.append((k,u,t,uv))
    print(k,'κομμάτια',len(np.unique(L)),'διπλωμένη επιφάνεια %.2f%%'%(100*bad/area(P,X).sum()))
if os.environ.get('CHP'): import pickle; pickle.dump(CH,open(D+'/ch.pkl','wb'))
# στοίβαγμα: κάθε κομμάτι δοκιμάζεται σε οκτώ στροφές και μπαίνει στη χαμηλότερη ελεύθερη θέση
from scipy.signal import fftconvolve; from PIL import Image,ImageDraw
RS=512; PAD=2; AR=sum(np.abs(sg(uv,t)).sum() for _,u,t,uv in CH); CH.sort(key=lambda c:-np.prod(np.ptp(c[3],axis=0)))
def shape(uv,t,K):
    q=uv*K; q=q-q.min(0); w,h=(np.ceil(q.max(0)).astype(int)+2*PAD+1); im=Image.new('1',(int(w),int(h))); d=ImageDraw.Draw(im)
    for f in t: d.polygon([tuple(q[i]+PAD) for i in f],fill=1,outline=1)
    m=np.array(im); z=m.copy()
    for dx in range(-PAD,PAD+1):
        for dy in range(-PAD,PAD+1):
            if dx*dx+dy*dy<=PAD*PAD+1: z|=np.roll(np.roll(m,dx,1),dy,0)
    return q+PAD,z
def pack(K):
    occ=np.zeros((RS,RS),'f4'); res=[]
    for k,u,t,uv in CH:
        best=None; big=np.ptp(uv*K,axis=0).max()
        for an in (np.arange(8)*np.pi/8 if big>14 else [0]):
            c,s_=np.cos(an),np.sin(an); q,z=shape(uv@np.array([[c,s_],[-s_,c]]),t,K); h,w=z.shape
            if h>RS or w>RS: continue
            f=fftconvolve(occ,z[::-1,::-1].astype('f4'),'valid')<.5
            if not f.any(): continue
            y,x=np.nonzero(f); sc=np.maximum(y+h,(x+w))*4+y+x; i=sc.argmin(); 
            if best is None or sc[i]<best[0]: best=(sc[i],x[i],y[i],q,z)
        if best is None: return None
        _,x,y,q,z=best; occ[y:y+z.shape[0],x:x+z.shape[1]]+=z; res.append((q+[x,y])/RS)
    return res
f=float(os.environ.get('FILL','.57'))
while 1:
    R9=pack(np.sqrt(f*RS*RS/AR))
    if R9: break
    print('δεν χώρεσε',f); f-=.03
print('φύλλο: γεμάτο %.0f%%'%(100*f),'κομμάτια',len(CH),'εικονοστοιχεία ανά χιλιοστό στα 2K: %.2f'%(np.sqrt(f/AR)*2048/1000))
out={k:[[],[],[],0] for k in keys}
for (k,u,t,_),uv in zip(CH,R9):
    vm=np.arange(len(u)); ix=t; o=out[k]; o[0].append(u[vm]); o[1].append(uv); o[2].append(ix+o[3]); o[3]+=len(vm)
for k in keys:
    H,bb,Q,O,X,P=rd(k); src=np.concatenate(out[k][0]); uv=np.concatenate(out[k][1]); I=np.concatenate(out[k][2]).reshape(-1)
    h=bytearray(H); h[0:4]=np.int32(len(src)).tobytes(); h[4:8]=np.int32(len(I)).tobytes(); open(f'{D}/{k}.u.raw','wb').write(bytes(h)+Q[src].tobytes()+O[src].tobytes()+I.astype('<u4').tobytes()+np.clip(np.round(uv*65535),0,65535).astype('<u2').tobytes()); print(k,len(Q),'->',len(src),'κορυφές,',len(I)//3,'τρίγωνα')
