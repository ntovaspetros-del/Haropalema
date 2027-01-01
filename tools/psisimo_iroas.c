// Ο ήρωας. Χρώματα και σχήματα από το hero() του sculpt.c. Εδώ μπαίνει το υλικό: τι ύφασμα, πού ράφτηκε, τι το έφθειρε.
#include "psisimo.h"
#define STEP 1.f
static const int SKC=0xb07c57;
static V GL,GD; // χρυσή κλωστή, φως και σκιά
static V warpP(V p,float a,float s){return v(p.x+a*N(p,s),p.y+a*N(v(p.y,p.z,p.x),s),p.z+a*N(v(p.z,p.x,p.y),s));}
static void wool(M*m,V p,float s,float t,float fz){ // κετσές: πυκνό, σχεδόν χωρίς ύφανση, με χνούδι
 float f=N(v(p.x,p.y*.7f,p.z),900)*.5f+N(p,420)*.5f;m->h+=.00022f*fz*f+.00012f*twill(s,t,.0042f);tone(m,1+.13f*fz*f+.06f*(twill(s,t,.0042f)-.5f));m->ro=.95f;m->me=0;}
static void linen(M*m,V p,float s,float t,float pt,float k){ // λινό και βαμβακερό του αργαλειού: άνισες κλωστές
 float ws=s+.0010f*N(v(t*7,s*40,1),6),wt=t+.0010f*N(v(s*7,t*40,4),6),w=weave(ws,wt,pt);float sl=N(v(s*25,t*620,2),1)*.5f+N(v(s*620,t*25,7),1)*.5f;m->h+=.00030f*k*(w-.5f)+.00016f*k*sl;tone(m,1+.16f*k*(w-.55f)+.10f*k*sl);m->ro=.90f;m->me=0;}
static void tsalaka(M*m,V p,float s,float k){float r=rdg(warpP(p,.012f,18),s,3);r=ss(.62f,.88f,r);float r2=fbm(p,s*.7f,2);m->h+=k*(.0011f*r+.0016f*r2);tone(m,1+.07f*(r-.3f)*mn(k,1.5f));}
static void dirt(M*m,V p,float a,int c){float n=ss(-.25f,.55f,fbm(p,16,4)+.25f*N(p,110));wash(m,rgb(c),a*(.35f+.65f*n));}
static void gold(M*m,float d,float w,float al){float u=d/w;if(u<1.15f)cord(m,cl(u,0,1),al,.0052f,GL,GD,.0013f);else{tone(m,1-.35f*gs(u-1.15f,.55f));}}
static void kentima(M*m,float s,float t,float L,float A,float w){float al,d=vine(s,t,L,A,&al);if(d<w*2.4f)gold(m,d,w,al);}

static void hair(M*m,V p,float a,float b,int c0,int c1,float k){ // τρίχα: a εγκάρσια, b κατά μήκος (μέτρα)
 float w=a+.0022f*N(v(a*60,b*22,1),1)+.0010f*sinf(b*90+a*300),s=N(v(w*900,b*26,3),1)*.55f+N(v(w*2100,b*40,9),1)*.45f,l=ss(-.1f,.75f,N(v(w*260,b*14,5),1));m->h+=k*(.0007f*s+.0010f*(l-.5f));V c=mv(rgb(c0),rgb(c1),cl(.42f+.55f*s+.35f*(l-.5f),0,1));m->r=c.x;m->g=c.y;m->b=c.z;m->ro=.52f-.10f*s;m->me=0;}

static void skinF(M*m,V p,Q*q,int lip){ // πρόσωπο
 float ax=fabsf(p.x),fz=ss(.005f,.05f,p.z);V a=v(ax,p.y,p.z);V b=rgb(SKC);m->ro=.52f;m->me=0;
 // ζώνες: το μέτωπο κιτρινίζει, το μάγουλο κοκκινίζει, το σαγόνι σκουραίνει από τα γένια
 V red=rgb(0xa8503a),yel=rgb(0xbd8a5e),blu=rgb(0x6f5a4c),brn=rgb(0x8a5b3e);float mo=fbm(p,38,4),m2=fbm(v(p.y,p.x,p.z),85,3);
 b=mv(b,yel,.45f*ss(1.70f,1.745f,p.y)*fz);b=mv(b,brn,cl(.22f+.55f*mo,0,.6f));
 float rn=gs(len(sub(p,v(0,1.656f,.113f))),.021f),rc=gs(len(v((ax-.047f)*1.0f,(p.y-1.660f)*1.25f,(p.z-.072f)*.8f)),.026f),re=gs(len(sub(a,v(.082f,1.675f,-.004f))),.024f),rk=gs(len(sub(p,v(0,1.590f,.082f))),.016f),ru=gs(len(v(ax-.033f,(p.y-1.674f)*2.2f,0)),.018f)*fz;
 b=mv(b,red,cl(.62f*rn+.50f*rc+.55f*re+.22f*rk,0,.75f)*(.72f+.5f*m2));b=mv(b,rgb(0x7d4a3e),.34f*ru);
 {float vn=ss(.90f,.985f,1-fabsf(N(warpP(p,.004f,120),210)));b=mv(b,rgb(0x8c2f28),vn*.34f*cl(rn*1.2f+rc,0,1));} // σπασμένα αγγεία
 // αξύριστος τριών ημερών
 float jaw=ss(1.640f,1.618f,p.y-.55f*mx(0,.055f-ax)*0-.9f*mx(0,ax-.050f))*ss(1.535f,1.565f,p.y)*ss(-.02f,.02f,p.z),mst=gs(p.y-1.632f,.010f)*ss(.034f,.022f,ax)*fz;float be=cl(mx(jaw,mst*.8f),0,1)*(1-.85f*gs(len(v(ax,(p.y-1.611f)*1.6f,0)),.019f));
 b=mv(b,blu,.38f*be*(.8f+.5f*mo));{float id,d=cell(v(p.x,p.y*.62f,p.z),620,&id,0);float s=(1-ss(.18f,.40f,d))*(id>.28f);b=mv(b,rgb(0x1c1512),s*be*.80f);m->h+=.00012f*s*be;}
 // πόροι και ψιλό πλέγμα του δέρματος
 {float big=cl(.45f+1.1f*rn+.8f*rc+.25f*fz,0,1.5f),ed,d=cell(p,430,0,&ed);float po=1-ss(.10f,.46f,d);m->h-=.00021f*big*po;b=mul(b,1-.17f*po*big);m->h+=.00007f*(ss(0,.16f,ed)-.5f);m->h+=.00022f*fbm(p,260,2);m->ro+=.05f*po-.09f*rn-.05f*ss(1.70f,1.73f,p.y)*fz;}
 {float id,d=cell(p,46,&id,0);if(id>.80f)b=mv(b,rgb(0x6b3d26),.42f*(1-ss(.05f,.105f+.05f*id,d)));} // φακίδες του ήλιου
 m->r=b.x;m->g=b.y;m->b=b.z;
 // ρυτίδες. Ο θόρυβος παίρνει το p.x με το πρόσημό του, ώστε οι δύο πλευρές να μην είναι ίδιες
 if(p.z>-.01f){float wx=.0016f*N(p,70),wy=.0015f*N(v(p.x,p.y*.3f,p.z),55);V rd=v(.80f,.60f,.55f);float x=ax+wx,y=p.y+wy,t;
  for(int i=0;i<3;i++){float yy=1.7335f+.0074f*i+.0030f*cosf(ax*52+i)-.06f*ax*ax*20*.1f,f=ss(.052f-.006f*i,.030f,ax+.010f*N(p,40))*fz;crease(m,p.y+2.1f*wy-yy,.00115f,.00075f*f*(.55f+.45f*N(v(p.x,i,0),60)+.3f),rd);}
  {float d=seg2(x,y,.0065f,1.7120f,.0088f,1.7290f,&t);crease(m,d,.00115f,.00095f*fz*(1-t*.6f),rd);}
  for(int i=0;i<4;i++){float an=-.62f+.40f*i,d=seg2(x,y,.0520f,1.6885f+.0020f*i-.003f,.0520f+.017f*cosf(an),1.6885f+.0020f*i-.003f+.017f*sinf(an),&t);crease(m,d,.0009f,.00060f*(1-t*t)*ss(-.02f,.02f,p.z),rd);}
  {float yy=1.6775f-.0046f*cosf((ax-.032f)*95),f=ss(.013f,.020f,ax)*ss(.054f,.044f,ax)*fz;crease(m,p.y-yy+wy*.6f,.0011f,.00062f*f,rd);crease(m,p.y-yy+.0052f+wy*.6f,.0012f,.00042f*f,rd);}
  {float d=mn(seg2(x,y,.0180f,1.6575f,.0268f,1.6400f,&t),seg2(x,y,.0268f,1.6400f,.0315f,1.6130f,0));crease(m,d,.0017f,.00130f*fz,rd);}
  {float d=seg2(x,y,.0235f,1.6080f,.0268f,1.5930f,&t);crease(m,d,.0012f,.00060f*fz*(1-t),rd);}
  for(int i=0;i<3;i++){float d=seg2(x,y,.0300f+.007f*i,1.6560f-.004f*i,.0420f+.007f*i,1.6330f-.003f*i,&t);crease(m,d,.0012f,.00030f*fz*sinf(t*3.1f),rd);}
  crease(m,p.y-1.6005f+.9f*ax*ax*12+wy,.0013f,.00055f*ss(.020f,.010f,ax)*fz,rd);}
 if(p.y<1.57f)for(int i=0;i<3;i++){float yy=1.553f-.019f*i+.010f*cosf(ax*26)+.0014f*N(p,60);crease(m,p.y-yy,.0013f,.00055f*fz,v(.80f,.64f,.58f));}
 if(p.y<1.56f){dirt(m,p,.24f*ss(1.56f,1.47f,p.y),0x4a3324);}
 dirt(m,v(p.x+3,p.y,p.z),.09f+.06f*q->cc,0x5b3f2b);
 // βλέφαρα: υγρή ροζ γραμμή στην άκρη, βλεφαρίδες
 if(q->j==36||q->j==37){V e=sub(a,v(.0315f,1.6875f,.0680f));float r=len(e);if(q->d2<.0012f){wash(m,rgb(q->j==37?0x9a5a4c:0x3a241b),.75f*(1-ss(.0002f,.0012f,q->d2)));m->ro=.35f;}if(q->j==36)crease(m,e.y-.0098f+.9f*sq(e.x)*18,.0009f,.0006f,v(.7f,.52f,.48f));}
 float lm=1-ss(.80f,1.06f,sqrtf(sq(ax/.0228f)+sq((p.y-1.6113f)/(p.y>1.6113f?.0098f:.0118f))));lm*=ss(.060f,.075f,p.z);if(lm>0){V L=mv(rgb(0x85503f),rgb(0x8f4638),.5f+.5f*mo);float s=N(v(p.x*900,p.y*60,1),1),cr=ss(.55f,.95f,1-fabsf(N(v(p.x*420,p.y*35,5),1)));L=mul(L,1+.10f*s-.20f*cr);wash(m,L,.85f*lm);m->h-=.00030f*cr*lm;m->ro=mix(m->ro,.40f+.1f*cr,lm);}
 if(q->pt==9){wash(m,rgb(0x1d0d09),.92f);m->ro=.8f;} if(q->pt==10){wash(m,rgb(0x2a120d),.9f);m->h-=.0006f;} if(q->pt==8)wash(m,rgb(0x18100c),.85f);
}
static void matiF(M*m,V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z),c=sub(a,v(.0312f,1.6873f,.0843f));float r=sqrtf(c.x*c.x+c.y*c.y),f=atan2f(c.y,c.x);V w=rgb(0xcfc4b2);w=mv(w,rgb(0xa5705f),cl(ss(.0085f,.0165f,r)*.75f,0,1));float vn=ss(.88f,.97f,1-fabsf(N(v(f*3,r*260,p.x>0),2.2f)));w=mv(w,rgb(0x9a3a30),vn*.38f*ss(.0078f,.014f,r));
 if(r<.0076f){float s=N(v(cosf(f)*7,sinf(f)*7,r*90),1.6f)*.5f+N(v(cosf(f)*16,sinf(f)*16,r*60),1.7f)*.5f;V i=mv(rgb(0x2e1a0c),rgb(0x7a4c22),cl(.45f+.75f*s+.35f*gs(r-.0044f,.0012f),0,1));i=mv(i,rgb(0x0e0805),ss(.0060f,.0073f,r));i=mv(i,rgb(0x030202),1-ss(.0029f,.0035f,r));w=mv(i,w,ss(.0070f,.0077f,r));}
 w=mul(w,1-.30f*ss(.0015f,.0062f,c.y));m->r=w.x;m->g=w.y;m->b=w.z;m->ro=.16f;m->me=0;}
static void xeri(M*m,V p,V s,Q*q){ // χέρι και πήχης. s: τοπικός χώρος, x προς τα έξω (ράχη), -y προς τα δάχτυλα
 V b=rgb(SKC),red=rgb(0xa4523b);float mo=fbm(p,42,4);b=mv(b,rgb(0x84573b),cl(.28f+.6f*mo,0,.65f));m->ro=.58f;m->me=0;float bk=ss(-.004f,.012f,s.x+.012f);float Y=-s.y-.565f; // από τον καρπό
 float kn=0,wr=0;for(int i=0;i<4;i++){float z=-.027f+i*.018f;V k=v(.012f,-.645f,z),k2=v(-.006f,-.690f,z*1.15f+.004f);float d=len(sub(s,k)),e=len(sub(s,k2));kn+=gs(d,.0095f)*bk+.9f*gs(e,.0085f);wr+=gs(e,.0080f)+.45f*gs(d,.008f)*bk;
  V tp=v(-.041f,-.7035f,z*1.05f+.004f);V n=sub(s,tp);float u=n.z/.0062f,w=n.x/.0078f,r=u*u+w*w;if(s.y<-.6985f&&r<1.25f){float a=1-ss(.85f,1.1f,r);wash(m,rgb(0xb98f74),0);b=mv(b,mv(rgb(0xb88c70),rgb(0x8a6650),ss(.3f,.9f,-w)),a);b=mv(b,rgb(0x2b1c13),.8f*a*ss(.55f,.95f,-w));m->h+=.0005f*a-.0006f*gs(r-1.05f,.14f);m->ro=mix(m->ro,.36f,a);}}
 b=mv(b,red,cl(.55f*kn,0,.62f));
 {float ve=ss(.84f,.97f,1-fabsf(N(v(s.y*.55f,s.z*1.1f,2+.2f*s.x),46)))*bk*ss(-.03f,.02f,Y)*ss(.085f,.05f,Y)+.6f*ss(.88f,.98f,1-fabsf(N(v(s.y*.35f,s.z*1.3f,6),40)))*ss(.02f,-.04f,Y);m->h+=.00085f*ve;b=mv(b,rgb(0x6d5a50),.22f*ve);}
 m->r=b.x;m->g=b.y;m->b=b.z;
 {float l=sinf((s.y+.0012f*N(p,90))*TAU/.0042f);m->h+=.00022f*wr*l;tone(m,1+.10f*cl(wr,0,1)*l);}
 {float ed,d=cell(p,330,0,&ed);float po=1-ss(.10f,.45f,d);m->h-=.00013f*po;m->h+=.00012f*(ss(0,.2f,ed)-.5f);tone(m,1-.09f*po);m->h+=.00025f*fbm(p,230,2);}
 for(int i=0;i<2;i++)crease(m,s.y+.556f+.0065f*i+.0012f*N(p,70),.0011f,.00050f,v(.8f,.65f,.6f)); // καρπός
 {float id,d=cell(v(s.z,s.y*.30f,s.x),330,&id,0);wash(m,rgb(0x1f1611),(id>.60f)*(1-ss(.10f,.24f,d))*.40f*bk*ss(.02f,-.03f,Y));}
 dirt(m,p,.16f+.35f*q->cc+.20f*ss(.06f,.11f,Y),0x3d2a1c);}

static M detail(V p,Q*q){M m={0,.5f,.5f,.5f,.8f,0};int j=q->j,pt=q->pt;float ax=fabsf(p.x);V a=v(ax,p.y,p.z);if(q->np==63&&j>17)j--;else if(q->np==63&&j==17)j=16;
#define SET(c) do{V _c=rgb(c);m.r=_c.x;m.g=_c.y;m.b=_c.z;}while(0)
 float wear=cl(q->cv*1.5f,0,1),cav=q->cc;
 if(j<=3||j==28||(j==16)){ // γιλέκο, πουκάμισο, μανίκι
  V s=arm(p,v(.178f,1.425f,-.012f));int sl=j==16||j==28;int shirt=j==16&&s.y<=-.11f||(!sl&&p.z>0&&p.y>1.12f&&ax<.022f+.052f*ss(1.14f,1.44f,p.y)+.0005f);float th=atan2f(p.x,p.z),S=sl?atan2f(s.z,s.x)*.07f:th*.17f,T=sl?-s.y:p.y;
  if(j==0&&pt<0){ // ζωνάρι κάτω από τη ζώνη
   SET(0x5c2a1a);float st=fr(T/.016f);if(st<.22f)SET(0x8d6a35);else if(st<.34f)SET(0x1f1a1c);m.h+=.0009f*sinf(T*TAU/.0165f+1.2f*sinf(th*3));linen(&m,p,S,T,.0040f,.8f);dirt(&m,p,.2f+.3f*cav,0x2e2018);return m;}
  if(shirt){SET(0xd6cdb8);linen(&m,p,S,T,.0042f,1);tsalaka(&m,p,sl?34:46,sl?1.35f:.6f);
   if(sl){seam(&m,(fabsf(atan2f(s.z,-s.x))<.9f?atan2f(s.z,-s.x):9)*.07f,T,rgb(0xa89c84),-1,.9f);float c=T-.445f; // μανικέτι: στρίφωμα και ψιλό κέντημα στο χέρι
    m.h+=.0008f*ss(-.026f,-.022f,c);stitch(&m,c+.0245f,S,rgb(0x9b8d72),1);{float z=c+.0365f,k=fabsf(fr(S/.0135f)*2-1)*.0095f-.00475f;float d=mn(fabsf(z-k),fabsf(z+k))*.72f;wash(&m,rgb(0x5e1b1c),.85f*(1-ss(.0008f,.0016f,d))*(fabsf(z)<.0062f));m.h+=.0005f*(1-ss(.0008f,.0016f,d))*(fabsf(z)<.0062f);}
    dirt(&m,p,.42f*ss(.34f,.455f,T)+.20f*gs(T-.29f,.05f)+.20f*cav,0x6b5138);}
   else{float d=ax;seam(&m,mx(d-.001f,0),T,rgb(0x9b8d72),1,.8f);for(int i=0;i<4;i++){V c=v(0,1.185f+.062f*i,0);float r=sqrtf(p.x*p.x+sq(p.y-c.y));if(r<.0052f){wash(&m,rgb(0x6f5a3c),1-ss(.0044f,.0052f,r));m.h+=.0014f*sqrtf(mx(0,1-sq(r/.0052f)))-.0012f*gs(r,.0011f);}}dirt(&m,p,.28f*ss(1.34f,1.46f,p.y)+.2f*cav,0x7a5c3c);}
   wash(&m,rgb(0xb59a68),.20f*ss(0,.5f,fbm(p,11,3)));return m;}
  // κόκκινη τσόχα
  SET(0x5c1519);{float f=fbm(p,20,4);wash(&m,rgb(0x743029),cl(.14f+.50f*f,0,.45f));wash(&m,rgb(0x360d11),cl(-.9f*f,0,.45f));}wool(&m,p,S,T,1);tsalaka(&m,p,30,.45f);wash(&m,rgb(0x8a5245),.40f*wear+.10f*ss(.1f,.5f,N(p,130)));
  if(!sl){float vn=.022f+.052f*ss(1.14f,1.44f,p.y),e=ax-vn;
   if(p.z>0){if(e>0&&e<.0258f&&p.y>1.12f)braid(&m,(e-.0095f)/.0090f,p.y,.0085f,GL,GD,.0019f);else{tone(&m,1-.4f*gs(mx(fabsf(e-.0095f)-.0090f,0),.0016f));
     if(fabsf(e-.040f)<.0038f)cord(&m,(e-.040f)/.0034f,p.y,.0062f,GL,GD,.0017f);else if(fabsf(e-.0275f)<.0030f)cord(&m,(e-.0275f)/.0022f,p.y,.0048f,GL,GD,.0010f);
     else if(e>.054f&&ax<.172f&&p.y>1.165f&&p.y<1.43f)kentima(&m,e-.080f,p.y-.01f,.070f,.027f,.0015f);}
    if(pt==3&&e>.0258f)braid(&m,(p.y-1.150f)/.0095f,S,.0085f,GL,GD,.0017f);}
   else if(p.y<1.165f&&p.y>1.135f)braid(&m,(p.y-1.150f)/.0095f,S,.0085f,GL,GD,.0017f);
   {float d=p.z+.012f;if(ax>.11f&&p.y<1.36f)seam(&m,d,p.y,rgb(0x2a0a0c),1,1);}if(p.z<0)seam(&m,p.x,p.y,rgb(0x2a0a0c),1,1);}
  else{if(j==28){V c=v(s.x-.012f,s.y+.045f,s.z);float f=atan2f(c.z,c.x)*.083f,y=s.y;if(y<-.066f&&y>-.104f){braid(&m,(y+.085f)/.0100f,f,.0085f,GL,GD,.0019f);float u=(y+.0995f)/.0026f;if(fabsf(u)<1)cord(&m,u,f,.0048f,GL,GD,.0010f);}else if(y>=-.066f)kentima(&m,y+.040f,f,.0652f,.025f,.0015f);}
   else if(s.y>-.11f&&s.y<-.098f)cord(&m,(s.y+.104f)/.0055f,S,.006f,GL,GD,.0014f);}
  dirt(&m,p,.08f+.30f*cav,0x2b1512);return m;}
 if(j==4){ // ζώνη: δέρμα χαραγμένο στο χέρι
  float th=atan2f(p.x,p.z),S=th*.166f,y=p.y-1.085f;SET(0x44271a);float f=fbm(p,30,4);wash(&m,rgb(0x6a3f24),cl(.25f+.8f*f,0,.55f));float ed,d=cell(p,260,0,&ed);m.h+=.00018f*ss(0,.25f,ed);tone(&m,.90f+.14f*ss(0,.25f,ed));m.ro=.50f;
  {float cr=ss(.90f,.985f,1-fabsf(N(v(S*60,p.y*200,3),1)));m.h-=.0006f*cr;tone(&m,1-.35f*cr);}for(int i=-1;i<2;i+=2){float e=y-.0255f*i;m.h-=.0008f*gs(e,.0013f);tone(&m,1-.5f*gs(e,.0013f));stitch(&m,y-.0305f*i,S,rgb(0xb39a6a),1.1f);}
  {float u=(fr(S/.026f)-.5f)*.026f,r=sqrtf(u*u+y*y),g=mn(fabsf(r-.0092f),mn(fabsf(r-.0048f),fabsf(fabsf(u)+fabsf(y)-.0160f)*.707f));m.h-=.0009f*(1-ss(.0006f,.0017f,g));tone(&m,1-.45f*(1-ss(.0006f,.0017f,g)));if(r<.0026f){wash(&m,rgb(0xa9873f),1-ss(.0020f,.0026f,r));m.h+=.0009f;m.me=.7f;m.ro=.42f;}}
  wash(&m,rgb(0x8a5a36),.55f*wear*ss(.022f,.034f,fabsf(y)));m.ro=mix(m.ro,.34f,.5f*wear);dirt(&m,p,.25f*cav,0x1a100a);return m;}
 if(j==5){SET(0x4a2a16);V c=sub(p,v(.02f,1.12f,.135f));float al=c.x*-.74f+c.y*.67f,ac=c.x*.67f+c.y*.74f,g=N(v(al*12,ac*190,c.z*190),1),g2=N(v(al*30,ac*520,c.z*520),1);tone(&m,1+.28f*g+.14f*g2);m.h+=.0002f*g+.0001f*g2;m.ro=.42f;float a2=vine(ac,al,.030f,.014f,&al);wash(&m,rgb(0xc2bba8),.8f*(1-ss(.0007f,.0014f,a2)));m.me=.5f*(1-ss(.0007f,.0014f,a2));return m;}
 if(j==6||j==7||(j>=57)){ // μέταλλα
  SET(j==6?0xa07c3e:j==7?0x8f8a7e:j==58?0x6e1519:0xb4afa0);m.me=j==58?0:j>=59?.45f:.62f;m.ro=j==58?.18f:.36f;float f=fbm(p,70,3);m.ro+=.16f*f;m.h+=.0002f*N(p,210);
  if(j==57){float r=sqrtf(sq(ax-.118f)+sq(p.y-1.415f)),t=atan2f(p.y-1.415f,ax-.118f),pe=fabsf(fr(t*10/TAU)-.5f)*2;float g=mn(fabsf(r-.0195f),fabsf(r-.0112f));m.h-=.0006f*(1-ss(.0005f,.0013f,g));tone(&m,1-.5f*(1-ss(.0005f,.0013f,g)));if(r>.0112f&&r<.0195f){m.h+=.0008f*(1-pe*pe);tone(&m,.62f+.5f*(1-pe));}}
  if(j>=59){float l=fr(p.x/.0092f),e=fabsf(l-.5f)*2;int o=((int)floorf(p.x/.0092f))&1;m.h-=.0009f*ss(.76f,1,e);tone(&m,1.25f-.70f*ss(.80f,1,e));if(o)tone(&m,.80f);else tone(&m,1-.35f*gs(e,.20f));}
  if(j==7){float c=(p.x-.02f)*.67f+(p.y-1.12f)*.74f;float g=fabsf(fr(c/.011f)-.5f)*.011f;m.h-=.0004f*(1-ss(.0004f,.0012f,g));tone(&m,1-.35f*(1-ss(.0004f,.0012f,g)));}
  wash(&m,rgb(j==6?0x4c3616:0x2f2b26),cl(.75f*cav+.18f*ss(0,.5f,f),0,.8f));tone(&m,1+.25f*wear);return m;}
 if(j==8){ // φουστανέλα
  float th=atan2f(p.z,p.x),w=th*26/TAU+.55f*sinf(th*3+1)+.25f*sinf(th*7),f=fr(w),r=sqrtf(p.x*p.x+p.z*p.z/.81f),cw=TAU*r/26;float val=(f-.5f)*cw,cre=(f<.5f?f:f-1)*cw,hem=.575f+.010f*sinf(th*5)+.006f*tri(w),dh=p.y-hem;int in=q->n.x*p.x+q->n.z*p.z<0;int id=floorf(w);
  SET(0xd9d0bb);{float k=hs(id,3,1);wash(&m,rgb(0xc7b996),.30f*k);}linen(&m,p,val,p.y,.0042f,1);
  if(!in){seam(&m,val,p.y,rgb(0x9f927a),-1,1.1f);m.h+=.0010f*gs(cre,.0024f);tone(&m,1+.05f*gs(cre,.003f));wash(&m,rgb(0x9a835c),.30f*gs(cre,.0028f)*ss(.35f,0,dh)*(.5f+N(p,50)));
   {float g=ss(.86f,1.05f,p.y);m.h+=.0012f*g*sinf(val*TAU/.011f+3*N(p,20));tone(&m,1+.08f*g*sinf(val*TAU/.011f+3*N(p,20)));}
   tsalaka(&m,v(p.x,p.y*.45f,p.z),30,1.1f);{float z=rdg(v(p.x*1.1f,p.y*3.0f,p.z*1.1f),9,2);m.h+=.0010f*ss(.62f,.86f,z)*ss(.05f,.2f,dh);}
   if(id==9||id==10){/* μπάλωμα */float u=val+(id==9?.0f:.0f),y=dh-.175f;if(id==9&&fabsf(y)<.034f){float e=mx(fabsf(u)-.022f,fabsf(y)-.030f);if(e<0){SET(0xb9a985);m.h+=.0009f;linen(&m,p,(u+y)*.71f,(u-y)*.71f,.0052f,1.3f);}float al=fabsf(u)>.0205f?y:u;float c=dash(al,e+.0030f,.0080f,.0042f,.0016f);wash(&m,rgb(0x5b3a28),c*.9f);m.h+=.0007f*c-.0007f*gs(e,.0014f);}}}
  m.h+=.0011f*ss(.0235f,.0205f,dh);stitch(&m,dh-.0185f,val,rgb(0x9b8d72),1.1f);m.h-=.0006f*gs(dh-.0225f,.0015f);tone(&m,1-.25f*gs(dh-.0225f,.0014f));
  {float st=.5f+.5f*N(v(th*9,0,3),1.4f),d=ss(.05f+.17f*st,0,dh);float n=ss(-.35f,.5f,fbm(p,22,4));wash(&m,rgb(0x6b5238),.72f*d*(.35f+.65f*n));wash(&m,rgb(0x43301f),.55f*ss(.035f,0,dh)*n);float id2,c=cell(p,95,&id2,0);wash(&m,rgb(0x4a3422),(id2>.72f)*(1-ss(.10f,.26f,c))*.6f*ss(.28f,.02f,dh));}
  wash(&m,rgb(0xa98d5c),.26f*ss(.05f,.5f,fbm(p,7,3)));wash(&m,rgb(0x5f4a33),.34f*cav);if(in){tone(&m,.8f);dirt(&m,p,.3f,0x5f4a33);}return m;}
 if(j>=9&&j<=11){ // περισκελίδα και κάλτσα: πλεκτό
  float th=atan2f(ax-.095f,p.z),S=th*.052f;SET(j==9?0xd2c8b1:0xc4b99f);if(j==9){linen(&m,p,S,p.y,.0042f,1);tsalaka(&m,p,40,1);}else{float P=.0062f,u=fr(S/P)-.5f,zz=fr(p.y/.0056f+fabsf(u)*1.1f);float k=(1-sq(zz*2-1))*(1-sq(u*2)*.55f);m.h+=.00070f*k;tone(&m,.78f+.30f*k);m.ro=.95f;float g=ss(.24f,.10f,p.y);m.h+=.0016f*g*sinf((p.y+.004f*N(p,30))*TAU/.018f);tsalaka(&m,p,44,.5f);
   seam(&m,(th>0?th-3.14159f:th+3.14159f)*.052f,p.y,rgb(0x8d7f63),-1,.8f);{float e=fabsf(fabsf(th-1.57f)*.052f);/* έξω πλευρά: κεντημένο ρεπάνι */if(p.y>.16f&&p.y<.44f&&e<.014f){float y=p.y,k2=fabsf(fr(y/.020f)*2-1)*.008f;float d=fabsf(e-k2)*.8f;wash(&m,rgb(0x35201c),.85f*(1-ss(.0009f,.0018f,d)));m.h+=.0006f*(1-ss(.0009f,.0018f,d));}}}
  dirt(&m,p,.62f*ss(.26f,.06f,p.y)+.25f*cav+.12f,0x5c452f);return m;}
 if(j==12){float S=atan2f(ax-.095f,p.z)*.061f,y=p.y-.475f;SET(0x17120f);linen(&m,p,S,p.y,.0034f,1.2f);float d=fabsf(y-(fabsf(fr(S/.014f)*2-1)-.5f)*.014f)*.72f;wash(&m,rgb(0x7a1c1e),.9f*(1-ss(.0010f,.0020f,d)));m.h+=.0007f*(1-ss(.0010f,.0020f,d));if(fabsf(y)>.0105f)cord(&m,(fabsf(y)-.0135f)/.0026f,S,.005f,GL,GD,.0010f);dirt(&m,p,.2f,0x3b2c20);return m;}
 if(j==13||j==14){ // τσαρούχι
  SET(0x4a1811);float f=fbm(p,34,4);wash(&m,rgb(0x67301f),cl(.20f+.7f*f,0,.55f));wash(&m,rgb(0x2a0c08),cl(-.7f*f,0,.4f));float ed;cell(p,300,0,&ed);m.h+=.00016f*ss(0,.25f,ed);tone(&m,.92f+.11f*ss(0,.25f,ed));m.ro=.46f+.15f*f;
  float X=ax-.097f;if(p.y<.0165f){SET(0x35241a);m.ro=.85f;m.h-=.0006f;tone(&m,1+.25f*N(v(p.x*30,p.y*420,p.z*30),1));m.h+=.0003f*N(v(p.x*30,p.y*420,p.z*30),1);}else{float al=fabsf(X)>.03f?p.z:p.x;stitch(&m,p.y-.0215f,al,rgb(0xc6b283),1.2f);}m.h-=.0009f*gs(p.y-.0165f,.0014f);tone(&m,1-.6f*gs(p.y-.0165f,.0014f));
  if(p.y>.03f&&p.z>-.02f)seam(&m,X-.0f,p.z,rgb(0xb79f6d),1,1.1f);{float c=ss(.80f,.96f,1-fabsf(N(v(p.x*8,p.y*9,(p.z+.35f*fabsf(X))*62),1)))*gs(p.z-.055f,.035f)*ss(.03f,.05f,p.y);m.h-=.0009f*c;tone(&m,1-.35f*c);} // τσακίσεις στο λύγισμα
  {float d=fabsf(sqrtf(sq(X)+sq(p.z+.02f))-.055f);if(p.y>.03f)stitch(&m,d,atan2f(X,p.z+.02f)*.055f,rgb(0xb79f6d),1);}
  wash(&m,rgb(0x825642),.52f*wear);{float sc=ss(.93f,.99f,1-fabsf(N(v(p.x*60,p.y*260,p.z*35),1)));wash(&m,rgb(0xa87a5c),.45f*sc*ss(.02f,.12f,p.z));}wash(&m,rgb(0x8a7355),cl(.50f*ss(.055f,.0f,p.y)+.35f*cav,0,.75f)*(.5f+.5f*ss(-.3f,.4f,fbm(p,50,3))));return m;}
 if(j==15){V c=sub(a,v(.1f,.105f,.165f));V n=nrm(c);float id;cell(mul(n,1),14,&id,0);hair(&m,p,atan2f(n.x,n.z)*.046f+id*.02f,n.y*.046f,0x0f0c0b,0x3a2b24,1.6f);m.ro=.92f;dirt(&m,p,.2f,0x4a3a2a);return m;}
 if(j>=17&&j<=27){xeri(&m,p,arm(p,v(.178f,1.425f,-.012f)),q);return m;}
 if(j==35){matiF(&m,p);return m;}
 if(j>=29&&j<=42){skinF(&m,p,q,j==40||j==41);return m;}
 if(j==43||j==44){float sl=ss(.016f,.05f,ax);V g=rgb(SKC);hair(&m,p,(p.y-.5f*ax*(1-1.9f*sl)),ax,0x0d0a08,0x3b2a20,.9f);return m;}
 if(j>=45&&j<=47){hair(&m,p,p.y+.30f*ax-(ax>.06f?1.0f*(ax-.06f):0),ax,0x0e0a08,0x4a3424,1.1f);m.ro=.45f;return m;}
 if(j>=48&&j<=50){float t=atan2f(p.x,-p.z);hair(&m,p,t*.09f,p.y,0x0c0a09,0x3a2a20,1.4f);dirt(&m,p,.08f,0x4a3a2a);return m;}
 if(j==51){ // φέσι
  V c=rx(sub(p,v(0,1.765f,-.012f)),-.12f);float t=atan2f(c.x,c.z),S=t*.085f,r=sqrtf(c.x*c.x+c.z*c.z);int top=c.y>.1f&&r<.066f;SET(0x64161a);float f=fbm(p,24,4);wash(&m,rgb(0x7f332b),cl(.14f+.6f*f,0,.45f));wash(&m,rgb(0x3c0c10),cl(-.8f*f,0,.5f));wool(&m,p,top?c.x:S,top?c.z:c.y,1.25f);m.h+=.0012f*fbm(p,26,2);
  if(!top){float y=c.y+.012f;m.h-=.0008f*gs(y-.0155f,.0016f);stitch(&m,y-.0115f,S,rgb(0x3c0b0e),1);wash(&m,rgb(0x2f0d0d),.55f*ss(.030f,.004f,y+.006f*N(p,40)));wash(&m,rgb(0x8a6a58),.07f*gs(y-.034f-.010f*N(p,24),.006f));m.h+=.0010f*ss(.72f,.9f,rdg(v(p.x,p.y*2.2f,p.z),15,2));}else{m.h-=.0006f*gs(r-.060f,.0016f);float sp=fabsf(fr(t*12/TAU)-.5f)*TAU*r/12;m.h-=.0003f*gs(sp,.0012f);}
  wash(&m,rgb(0x91584b),.42f*wear);dirt(&m,p,.08f+.2f*cav,0x2a1210);return m;}
 if(j==52||j==53){hair(&m,p,atan2f(p.x-.06f,p.z+.1f)*.018f,p.y,0x0b0909,0x2e2530,1.5f);if(p.y>1.835f&&p.y<1.846f)cord(&m,(p.y-1.8405f)/.0055f,p.x+p.z,.005f,GL,GD,.0012f);m.ro=.62f;return m;}
 if(j==54||j==55||j==56){ // κάπα: γιδόμαλλο, χοντρή ύφανση, χνουδωτό
  float th=atan2f(p.x,-p.z),r=sqrtf(p.x*p.x+p.z*p.z),S=th*mix(.20f,.36f,cl((1.4f-p.y)/.84f,0,1)),T=p.y;int ck=j==54;if(j!=54){S=p.x;T=fabsf(q->n.y)>.6f?p.z:p.y;}
  SET(j==56?0x332a21:0x281f19);float f=fbm(p,13,4);wash(&m,rgb(0x42362b),cl(.22f+.8f*f,0,.5f));
  {float w=S+.0035f*N(v(S*40,T*26,2),1),tf=N(v(w*330,T*58,1),1)*.5f+N(v(w*780,T*95,8),1)*.5f,lk=ss(-.1f,.6f,N(v(w*120,T*24,4),1));float wv=twill(S*.9f,T,.0088f);m.h+=.0009f*tf+.0011f*(lk-.5f)+.0005f*wv;tone(&m,1+.34f*tf+.16f*(wv-.5f)+.16f*(lk-.5f));wash(&m,rgb(0x8d7a66),.38f*ss(.52f,.9f,tf));wash(&m,rgb(0x120d0a),.45f*ss(.35f,.85f,-tf));m.ro=.96f;}
  if(pt==11){SET(0x5a1a1c);wool(&m,p,S,T,1);float w=1.50f-.16f*cl((1.40f-p.y)/.84f,0,1),e=(w-.030f-fabsf(th))*r;{float k=(fabsf(fr(T/.019f)*2-1)-.5f)*.0125f,d=fabsf(e-k)*.66f;if(d<.0030f)gold(&m,d,.0017f,T);}wash(&m,rgb(0x2b1512),.25f*ss(-.1f,.5f,f));m.ro=.9f;}
  if(ck){V tc=rgb(0x7a6748);if(pt!=11){float ds[3]={th*r,(th-.86f)*r,(th+.86f)*r};for(int i=0;i<3;i++)if(fabsf(ds[i])<.03f){float d=ds[i];m.h-=.0019f*gs(d,.0026f);tone(&m,1-.45f*gs(d,.0026f));/* χοντρή λοξή βελονιά που δένει τα φύλλα */float c=dash(T+d*.55f,0,.0165f,.0f,.0028f)*(fabsf(d)<.0085f);wash(&m,tc,c*.9f);m.h+=.0015f*c;}}
   float hem=.555f+.016f*sinf(th*4.f),y=p.y-hem;m.h-=.0012f*gs(y-.030f,.0022f);{float c=dash(S,y-.026f,.0150f,.0078f,.0024f);wash(&m,tc,c*.85f);m.h+=.0013f*c;}{float n=ss(-.3f,.5f,fbm(p,19,4));wash(&m,rgb(0x7a654a),.60f*ss(.19f+.08f*N(v(th*8,0,1),1),0,y)*n);wash(&m,rgb(0x55412c),.5f*ss(.05f,0,y)*n);}
   if(T>.80f&&T<.90f&&th>.28f&&th<.56f&&q->n.z<0){float u=(th-.42f)*r,y2=T-.85f,e=mx(fabsf(u)-.038f,fabsf(y2)-.036f)+.002f*N(p,60);if(e<0){SET(0x4a3a2c);m.h+=.0014f;float wv=weave(u,y2,.0065f);m.h+=.0006f*wv;tone(&m,.72f+.5f*wv);}float al=fabsf(u)>.036f?y2:u,c=dash(al,e+.0035f,.012f,.0070f,.0023f);wash(&m,tc,c*.9f);m.h+=.0012f*c-.0009f*gs(e,.002f);}}
  if(j==55){float e=p.z-.030f-.020f*ss(1.40f,1.47f,p.y);if(e>-.020f){float al=ax-p.y;float c=dash(al,e+.010f,.0140f,.0075f,.0023f);wash(&m,rgb(0x75634a),c*.8f);m.h+=.0012f*c;}float b=p.y-1.335f;{float c=dash(S,b-.011f,.0150f,.0078f,.0023f);wash(&m,rgb(0x75634a),c*.8f);m.h+=.0012f*c;}wash(&m,rgb(0x6b5a47),.30f*wear+.15f*ss(0,.5f,f));}
  if(j==56)for(int i=0;i<4;i++)stitch(&m,p.y-1.476f-.0135f*i,atan2f(p.x,p.z)*.1f,rgb(0x8f7a58),1.3f);
  dirt(&m,p,.10f+.25f*cav,0x1a130e);return m;}
 return m;}
static void setup(){GL=rgb(0xa9823c);GD=rgb(0x46300f);F=hero;}
static int kindOf(int j,int np){if(np==63&&j>=17)j=j==17?16:j-1;if(j==35)return 10;return L[j].m;}
#include "psisimo_main.h"
