# Το εικονίδιο του κατάστιχου, από κομμάτια του φύλλου του στυλίστα. Τρέχει μία φορά, από τον φάκελο του παιχνιδιού.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
rs=np.random.RandomState(4); im=Image.open('items.webp').convert('RGBA'); S=4; W=160*S
def cell(n): c,r=n%12,n//12; return im.crop((c*160,r*160,c*160+160,r*160+160))
def warp(img,dst):
    w,h=img.size; A=[]; B=[]
    for (x,y),(u,v) in zip(dst,[(0,0),(w,0),(w,h),(0,h)]): A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
    return img.transform((W,W),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC)
pg=cell(148).resize((W,W),Image.LANCZOS).crop((36*S,20*S,116*S,112*S)); q=lambda *p:[(x*S,y*S) for x,y in p]
L=q((26,44),(80,34),(84,118),(14,128)); R=q((80,34),(134,44),(148,126),(84,118)); cv=Image.new('RGBA',(W,W)); d=ImageDraw.Draw(cv)
cover=q((21,46),(80,38),(140,46),(156,134),(88,128),(82,132),(76,128),(5,137)); d.polygon(cover,fill=(58,34,20,255)); d.line(cover+[cover[0]],fill=(24,13,8,255),width=6)
no=np.array(Image.fromarray((rs.normal(0,40,(W//4,W//4))+128).clip(0,255).astype('uint8')).resize((W,W),Image.BICUBIC)).astype(float)-128
for k in range(7,0,-1): # στοίβα από φύλλα
    g=200-k*9 if k%2 else 172-k*8; col=(g,int(g*.86),int(g*.62),255)
    d.polygon([(x-(k*.5*S if i in(0,3) else 0),y+k*S) for i,(x,y) in enumerate(L)],fill=col); d.polygon([(x+(k*.5*S if i in(1,2) else 0),y+k*S) for i,(x,y) in enumerate(R)],fill=col)
for Q in(L,R): m=Image.new('L',(W,W)); ImageDraw.Draw(m).polygon(Q,fill=255); base=Image.new('RGBA',(W,W),(203,178,128,255)); base.alpha_composite(warp(pg,Q)); cv.paste(base,(0,0),m)
d=ImageDraw.Draw(cv); lp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
for Q in(L,R): # στήλες
    for t in(.12,.86): d.line([lp(Q[0],Q[1],t),lp(Q[3],Q[2],t)],fill=(120,50,34,150),width=3)
a=np.array(cv).astype(float); X=np.arange(W)[None,:]/S; Y=np.arange(W)[:,None]/S; sp=80+(Y-34)*.047; dd=np.abs(X-sp)
sh=(1-.55*np.exp(-dd/5)-.10*np.exp(-((dd-60)/16)**2)+.10*np.exp(-((dd-26)/14)**2))*np.where(X<sp,.93,1.03); a[...,:3]=a[...,:3]*sh[...,None]+no[...,None]*.10; cv=Image.fromarray(a.clip(0,255).astype('uint8'))
def put(i,x,y,s,rot=0):
    i=i.resize((int(i.width*S*s),int(i.height*S*s)),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC); h=Image.new('RGBA',i.size,(12,8,5,0)); h.putalpha(i.split()[3].point(lambda v:int(v*.5))); cv.alpha_composite(h.filter(ImageFilter.GaussianBlur(6)),(int((x+2)*S),int((y+3)*S))); cv.alpha_composite(i,(int(x*S),int(y*S)))
salt=cell(135).crop((14,116,80,158)); put(cell(138),60,8,.60); put(salt,2,112,.62); put(salt,112,116,.42)
out=cv.resize((160,160),Image.LANCZOS); im.paste(out,(8*160,14*160)); im.save('items.webp',quality=95,method=6); out.resize((480,480),Image.LANCZOS).save('/tmp/led.png')
