# Η γκραβούρα του προλόγου: σβήνει τρεις επιγραφές της αρχικής εικόνας και τις ξαναγράφει όπως λέγονταν το 1819 (Μισολόγγι, Ανατολικό, Ζάκυνθος).
# Βγάζει δύο στρώσεις: χαράξεις μόνο (gravoura_g.webp) και όλη η εικόνα (gravoura.webp). python3 tools/gravoura.py <αρχική εικόνα> <alegreya-italic.ttf>
import sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
im=cv2.imread(sys.argv[1]); h,w=im.shape[:2]; mask=np.zeros((h,w),np.uint8)
for x0,y0,x1,y1 in [(624,396,732,426),(778,458,904,492),(318,736,420,770)]:
    g=cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY); mask[y0:y1,x0:x1]=cv2.dilate((g>62).astype(np.uint8)*255,np.ones((4,4),np.uint8))
im=cv2.inpaint(im,mask,4,cv2.INPAINT_TELEA); p=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB))
K=4; L=Image.new('L',(w*K,h*K),0); d=ImageDraw.Draw(L)
def put(t,cx,cy,size,rot):
    f=ImageFont.truetype(sys.argv[2],int(size*K)); W=sum(f.getlength(c) for c in t)+(len(t)-1)*1.3*K; q=Image.new('L',(int(W)+80,int(size*K*2)),0); e=ImageDraw.Draw(q); x=40
    for c in t: e.text((x,size*K*.3),c,font=f,fill=255); x+=f.getlength(c)+1.3*K
    q=q.rotate(rot,Image.BICUBIC,expand=True); L.paste(q,(int(cx*K-q.width/2),int(cy*K-q.height/2)),q)
put('Ανατολικό',679,411,20,2); put('Μισολόγγι',841,474,23,2); put('Ζάκυνθος',370,755,21,1)
A=L.resize((w,h),Image.LANCZOS); sh=A.filter(ImageFilter.GaussianBlur(5)).point(lambda v:min(190,v*3)); p=Image.composite(Image.new('RGB',(w,h),(4,7,10)),p,sh)
rng=np.random.default_rng(1819); a=np.asarray(A).astype(float)*(.80+.14*cv2.GaussianBlur(rng.random((h,w)),(3,3),0)); p=Image.composite(Image.new('RGB',(w,h),(186,172,154)),p,Image.fromarray(a.clip(0,255).astype(np.uint8)))
p.save('gravoura.webp',quality=80,method=6)
b=np.asarray(p).astype(float); g=b.mean(2); lo=cv2.GaussianBlur(g,(0,0),7); k=np.clip((g-lo*1.15-10)/46,0,1)**1.1
Image.fromarray((np.array([176,188,198])*k[...,None]).clip(0,255).astype(np.uint8)).save('gravoura_g.webp',quality=62,method=6); p.save('/tmp/map/full.png')
