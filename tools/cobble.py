import re
s=open('src/tex.py').read(); i=s.index('# λεπτομέρεια υλικών'); exec(s[:i].replace("'../'","''").replace("f'../","f'"))
rng=np.random.default_rng(1760); n=1024; e,ix=voro(n,340); wob=fbm(n,40,4); k=np.clip((e-2.5-wob*2.5)/13,0,1); dome=np.sqrt(1-(1-k)**2)
g=fbm(n,20,7,.7); tone=rng.random(20000)[ix%20000].astype(np.float32); cols=np.stack([C(c) for c in('8a7f6a','776d5b','968b75','6b6353','857259')])[(ix*7)%5]
h=dome+g*.16+tone*.12; col=cols*(.72+.5*tone)[...,None]*(.68+.6*g)[...,None]; dirt=C('4a3d2a')*(.6+.8*fbm(n,14,6)[...,None]); m=np.clip(k*5,0,1)[...,None]; col=dirt*(1-m)+col*m*(.6+.4*dome[...,None])
save('cobble',col,cv2.GaussianBlur(h.astype(np.float32),(0,0),1.1),3.4,86)
