# Το εικονίδιο του μισοκαμένου φύλλου: κείμενο από το φύλλο του στυλίστα, καμένες άκρες, και στο περιθώριο ένα «ο» ανοιχτό από πάνω. Τρέχει μία φορά, από τη ρίζα
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy.ndimage import gaussian_filter
im=Image.open('items.webp').convert('RGBA'); S=4; W=160*S; rs=np.random.RandomState(9); c,r=148%12,148//12
pg=im.crop((c*160,r*160,c*160+160,r*160+160)).resize((W,W),Image.LANCZOS).crop((36*S,20*S,116*S,112*S)); w,h=int(98*S),int(124*S); base=Image.new('RGBA',(w,h),(206,184,138,255)); t=pg.resize((int(w*.74),int(h*.92)),Image.LANCZOS); base.alpha_composite(t,(int(w*.26),int(h*.03)))
d=ImageDraw.Draw(base); ink=(112,34,22,235); d.line([(w*.25,0),(w*.25,h)],fill=(120,50,34,120),width=3)
cx,cy,R=w*.125,h*.30,w*.085; d.arc([cx-R,cy-R*1.1,cx+R,cy+R*1.1],-58,238,fill=ink,width=12) # το ανοιχτό «ο»
for k in range(4): y=h*(.45+.07*k); x=np.linspace(w*.04,w*.22,40); d.line([(a,y+np.sin(a*.33+k)*5+np.sin(a*.12)*3) for a in x],fill=ink,width=5)
a=np.array(base).astype(float); Y,X=np.mgrid[0:h,0:w]; n=gaussian_filter(rs.normal(size=(h,w)),14); n/=n.std(); n2=gaussian_filter(rs.normal(size=(h,w)),4); n2/=n2.std()
e=np.minimum.reduce([X+14*n+8,(h-Y)*1.0+22*n-10,(w-X)*1.0+20*n,Y*1.2+16*n+10,((w-X)*.72+(h-Y)*.75)-w*.40+34*n])+5*n2 # το κάτω δεξιά κομμάτι κάηκε
al=np.clip(e/3,0,1); bn=np.exp(-np.clip(e,0,None)/26); br=np.exp(-np.clip(e,0,None)/62); a[...,:3]*=(1-.55*br)[...,None]*np.array([1,.93,.80]); a[...,:3]=a[...,:3]*(1-bn[...,None])+np.array([22,14,10])*bn[...,None]; g=np.exp(-((e-5)/3.2)**2)*(n2>.35); a[...,:3]=a[...,:3]*(1-g[...,None])+np.array([226,104,30])*g[...,None]; a[...,:3]*=(1+.05*n)[...,None]; a[...,3]*=al
L=Image.fromarray(a.clip(0,255).astype('uint8')).rotate(9,expand=True,resample=Image.BICUBIC); cv=Image.new('RGBA',(W,W)); p=((W-L.width)//2,(W-L.height)//2); sh=Image.new('RGBA',L.size,(10,6,4,0)); sh.putalpha(L.split()[3].point(lambda v:int(v*.5))); cv.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)),(max(0,p[0]+10),max(0,p[1]+14))); cv.alpha_composite(L,(max(0,p[0]),max(0,p[1])))
o=cv.resize((160,160),Image.LANCZOS); im.paste(o,(9*160,14*160)); im.save('items.webp',quality=95,method=6); o.resize((480,480),Image.LANCZOS).save('/tmp/led.png')
