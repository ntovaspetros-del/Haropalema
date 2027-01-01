// Όλοι οι άλλοι. Δεν έχει κώδικα ανά χαρακτήρα: διαβάζει χρώμα, υλικό, κόκαλο και βαφές από το σμίλεμα του καθενός και βάζει πάνω το αντίστοιχο υλικό.
//   -DFNF='"dyofn.c"' ποιο εργαλείο, -DWHO7=... από την ψγραμμή του ψήσιμο (psisimo_oloi.sh): είδος, γυναίκα, ηλικία, γένια, νεκρός, βρομιά
#include "psisimo.h"
#define GENERIC
static struct{int kind;float fem,age,beard,dead,grime,rich;}CH; // kind: 0 άνθρωπος, 1 τέρας, 2 ζώο
static inline V tint(V b,float r,float g,float bl){return v(b.x*r,b.y*g,b.z*bl);} static inline float lum(V a){return a.x*.3f+a.y*.59f+a.z*.11f;}
static V gray(V a,float t){float l=lum(a);return mv(a,v(l,l,l),t);}
static void put(M*m,V c){m->r=c.x;m->g=c.y;m->b=c.z;} static V get(M*m){return v(m->r,m->g,m->b);}
static float warpv(V p,float s){return .0015f*N(p,s);}
// τρίχα χωρίς ξεδίπλωμα: θόρυβος τραβηγμένος κατά τη φορά της
static void tricha(M*m,V p,V f,float k,float fine){V w=warpP(p,.005f,20);float a=dot(w,f);V c=sub(w,mul(f,a*.93f));float s=N(c,780*fine)*.5f+N(c,1500*fine)*.35f+N(c,330*fine)*.35f,l=ss(-.15f,.7f,N(c,190*fine));V b=get(m);
 m->h+=k*(.0006f*s+.0011f*(l-.5f));put(m,mul(b,1+.55f*s+.35f*(l-.5f)));wash(m,mul(gray(b,.35f),2.1f),.35f*ss(.45f,.95f,s));m->ro=.62f-.08f*s;m->me=0;}
static void dermaG(M*m,V p,Q*q,V b,float big){ // δέρμα κορμιού: κηλίδες, πόροι, φλέβες. Στους νεκρούς, σάπισμα
 float mo=fbm(p,36,4),m2=fbm(v(p.z,p.x,p.y),80,3),dd=CH.dead;b=mv(b,tint(b,.72f,.62f,.56f),cl(.20f+.55f*mo,0,.6f));
 b=mv(b,dd>.3f?tint(b,.70f,.60f,.78f):tint(b,1.06f,.72f,.64f),cl(.25f*m2+.35f*q->cv+.10f,0,.5f));
 if(dd>0){b=mv(b,tint(b,.62f,.78f,.58f),dd*.55f*ss(-.1f,.5f,fbm(p,13,4)));float vn=ss(.86f,.975f,1-fabsf(N(warpP(p,.008f,40),46)));b=mv(b,tint(b,.42f,.44f,.62f),dd*.50f*vn);m->h+=.0005f*dd*vn;float id,ed,d=cell(warpP(p,.006f,60),38,&id,&ed);if(id>.70f){float r=1-ss(.16f,.34f+.1f*id,d);b=mv(b,rgb(0x3d1d1a),dd*.75f*r);b=mv(b,rgb(0x6b2a22),dd*.5f*gs(d-.30f,.05f));m->h-=.0014f*dd*r;m->ro-=.25f*r*dd;}}
 put(m,b);{float ed,d=cell(p,340/big,0,&ed),po=1-ss(.10f,.45f,d);m->h-=.00016f*po*big;tone(m,1-.11f*po);m->h+=.00013f*big*(ss(0,.18f,ed)-.5f);m->h+=.00030f*big*fbm(p,200/big,3);}
 float rk=rdg(warpP(p,.01f,24),CH.kind==1?52:80,2);m->h-=.0006f*(CH.kind==1?1.6f:.5f+CH.age*.6f)*ss(.70f,.92f,rk);tone(m,1-.16f*ss(.72f,.92f,rk)*(CH.kind==1?1:.4f));m->ro=.58f-.06f*mo;m->me=0;dirt(m,p,.10f+.25f*q->cc+.25f*CH.grime,0x352618);}
static void xeriG(M*m,V p,Q*q,V b){V s=arm(p,ARM7);float S7=HS7,wy=-HY7;dermaG(m,p,q,b,1);b=get(m);V red=CH.dead>.3f?tint(b,.66f,.55f,.72f):tint(b,1.02f,.58f,.48f);float bk=ss(-.004f,.012f,s.x+.012f),Y=-s.y-wy,wr=0,kn=0;
 for(int i=0;i<4;i++){float z=(-.027f+i*.018f)*S7;V k=v(.012f*S7,HY7-.080f*S7,z),k2=v(-.006f*S7,HY7-.125f*S7,z*1.15f+.004f);float d=len(sub(s,k)),e=len(sub(s,k2));kn+=gs(d,.0095f*S7)*bk+.9f*gs(e,.0085f*S7);wr+=gs(e,.0080f*S7)+.45f*gs(d,.008f*S7)*bk;
  if(!HC7){V n=sub(s,v(-.041f*S7,HY7-.1385f*S7,z*1.05f+.004f));float u=n.z/(.0062f*S7),w=n.x/(.0078f*S7),r=u*u+w*w;if(s.y<HY7-.1335f*S7&&r<1.25f){float a=1-ss(.85f,1.1f,r);b=mv(b,mv(tint(b,1.12f,1.15f,1.12f),tint(b,.8f,.76f,.7f),ss(.3f,.9f,-w)),a);b=mv(b,rgb(0x2b1c13),.75f*a*ss(.55f,.95f,-w));m->h+=.0005f*a-.0006f*gs(r-1.05f,.14f);m->ro=mix(m->ro,.36f,a);}}}
 b=mv(b,red,cl(.5f*kn*(1-CH.fem*.5f),0,.6f));{float ve=ss(.84f,.97f,1-fabsf(N(v(s.y*.55f,s.z*1.1f,2+.2f*s.x),46)))*bk*ss(-.03f,.02f,Y)*ss(.085f,.05f,Y)*(.35f+CH.age);m->h+=.00085f*ve;b=mv(b,tint(b,.62f,.66f,.78f),.30f*ve);}put(m,b);
 {float l=sinf((s.y+.0012f*N(p,90))*TAU/.0042f);m->h+=.00022f*wr*l;tone(m,1+.10f*cl(wr,0,1)*l);}for(int i=0;i<2;i++)crease(m,-s.y-wy+.009f-.0065f*i+.0012f*N(p,70),.0011f,.00045f,v(.8f,.65f,.6f));dirt(m,p,.12f+.25f*q->cc+.2f*CH.grime,0x3d2a1c);}
static void prosopo(M*m,V p,Q*q,V sk){ // ίδια ορόσημα με του ήρωα: όλα τα πρόσωπα βγαίνουν από το face.c
 float ax=fabsf(p.x),fz=ss(.005f,.05f,p.z),G=CH.age,F=CH.fem,dd=CH.dead;V a=v(ax,p.y,p.z);V b=sk;m->ro=.52f;m->me=0;V red=dd>.3f?tint(sk,.72f,.55f,.72f):tint(sk,1.02f,.60f,.50f),yel=tint(sk,1.06f,1.02f,.84f),blu=tint(sk,.56f,.62f,.74f),brn=tint(sk,.70f,.60f,.54f);float mo=fbm(p,38,4),m2=fbm(v(p.y,p.x,p.z),85,3);
 b=mv(b,yel,.4f*ss(1.70f,1.745f,p.y)*fz);b=mv(b,brn,cl(.10f+.14f*G+(.55f-.25f*F)*mo,0,.6f));
 float rn=gs(len(sub(p,v(0,1.656f,.111f))),.020f),rc=gs(len(v(ax-.047f,(p.y-1.660f)*1.25f,(p.z-.072f)*.8f)),.026f),re=gs(len(sub(a,v(.082f,1.675f,-.004f))),.024f),ru=gs(len(v(ax-.033f,(p.y-1.674f)*2.2f,0)),.018f)*fz;
 b=mv(b,red,cl(.50f*rn+(.42f+.15f*F)*rc+.5f*re,0,.7f)*(.72f+.5f*m2));b=mv(b,tint(sk,.58f,.48f,.56f),(.20f+.22f*G+.35f*dd)*ru);
 {float vn=ss(.90f,.985f,1-fabsf(N(warpP(p,.004f,120),210)));b=mv(b,tint(sk,.85f,.32f,.28f),vn*.35f*G*cl(rn*1.2f+rc,0,1));}
 if(dd>0){b=mv(b,tint(b,.66f,.80f,.62f),dd*.5f*ss(-.15f,.5f,fbm(p,16,4)));float vn=ss(.86f,.975f,1-fabsf(N(warpP(p,.006f,60),64)));b=mv(b,tint(b,.40f,.42f,.60f),dd*.5f*vn);m->h+=.0003f*dd*vn;}
 if(CH.beard>0){float jaw=ss(1.640f,1.618f,p.y-.9f*mx(0,ax-.050f))*ss(1.535f,1.565f,p.y)*ss(-.02f,.02f,p.z),mst=gs(p.y-1.632f,.010f)*ss(.034f,.022f,ax)*fz,be=CH.beard*cl(mx(jaw,mst*.8f),0,1)*(1-.85f*gs(len(v(ax,(p.y-1.611f)*1.6f,0)),.019f));b=mv(b,blu,.40f*be*(.8f+.5f*mo));float id,d=cell(v(p.x,p.y*.62f,p.z),620,&id,0),s=(1-ss(.18f,.40f,d))*(id>.28f);b=mv(b,rgb(G>.8f?0x6b655c:0x1c1512),s*be*.75f);m->h+=.00012f*s*be;}
 {float big=cl((.45f+1.1f*rn+.8f*rc+.25f*fz)*(1-.45f*F)*(.5f+.6f*G+.2f),0,1.5f),ed,d=cell(p,430,0,&ed),po=1-ss(.10f,.46f,d);m->h-=.00021f*big*po;b=mul(b,1-.15f*po*big);m->h+=.00006f*(ss(0,.16f,ed)-.5f);m->h+=.00018f*fbm(p,260,2);m->ro+=.05f*po-.08f*rn;}
 {float id,d=cell(p,46,&id,0);if(id>.86f-.14f*G)b=mv(b,tint(sk,.55f,.42f,.34f),(.28f+.25f*G)*(1-ss(.05f,.105f+.05f*id,d)));}
 put(m,b);
 if(p.z>-.01f&&G>0){float wy=.0015f*N(v(p.x,p.y*.3f,p.z),55),x=ax+.0016f*N(p,70),y=p.y+wy,t,K=.35f+.62f*G;V rd=v(1-.22f*K,1-.42f*K,1-.46f*K);
  for(int i=0;i<4;i++){float yy=1.7325f+.0066f*i+.0030f*cosf(ax*52+i),f=ss(.052f-.005f*i,.030f,ax+.010f*N(p,40))*fz*ss(.15f,.6f,G);crease(m,p.y+2.1f*wy-yy,.00115f,.00085f*K*f*(.85f+.45f*N(v(p.x,i,0),60)),mv(v(1,1,1),rd,f));}
  {float d=seg2(x,y,.0065f,1.7120f,.0088f,1.7290f,&t),f=fz*ss(.1f,.5f,G)*(1-F*.5f);crease(m,d,.00115f,.00095f*f*(1-t*.6f),mv(v(1,1,1),rd,f));}
  for(int i=0;i<(G>.75f?5:4);i++){float an=-.72f+.38f*i,d=seg2(x,y,.0520f,1.6855f+.0020f*i,.0520f+(.011f+.009f*G)*cosf(an),1.6855f+.0020f*i+(.011f+.009f*G)*sinf(an),&t),f=ss(-.02f,.02f,p.z)*ss(.1f,.45f,G);crease(m,d,.0009f,.00070f*K*(1-t*t)*f,mv(v(1,1,1),rd,f));}
  {float yy=1.6775f-.0046f*cosf((ax-.032f)*95),f=ss(.013f,.020f,ax)*ss(.054f,.044f,ax)*fz*ss(0,.4f,G);crease(m,p.y-yy+wy*.6f,.0011f,.00066f*K*f,mv(v(1,1,1),rd,f));crease(m,p.y-yy+.0052f+wy*.6f,.0012f,.00050f*K*f,mv(v(1,1,1),rd,f));}
  {float d=mn(seg2(x,y,.0180f,1.6575f,.0268f,1.6400f,&t),seg2(x,y,.0268f,1.6400f,.0315f,1.6130f,0)),f=fz*ss(.1f,.5f,G);crease(m,d,.0017f,.00130f*K*f,mv(v(1,1,1),rd,f));}
  {float d=seg2(x,y,.0235f,1.6080f,.0268f,1.5930f,&t),f=fz*ss(.3f,.8f,G)*(1-t);crease(m,d,.0012f,.00070f*f,mv(v(1,1,1),rd,f));}
  for(int i=0;i<4;i++){float d=seg2(x,y,.0300f+.007f*i,1.6560f-.004f*i,.0420f+.007f*i,1.6330f-.003f*i,&t),f=fz*ss(.5f,1,G);crease(m,d,.0012f,.00060f*f*sinf(t*3.1f),mv(v(1,1,1),rd,f));}
  if(G>.7f)for(int i=-4;i<5;i++){float d=seg2(p.x,p.y,i*.0052f,1.6215f,i*.0066f,1.6285f,&t);crease(m,d,.0008f,.00045f*fz,v(.85f,.72f,.68f));}}
 if(p.y<1.57f)for(int i=0;i<3;i++){float yy=1.553f-.019f*i+.010f*cosf(ax*26)+.0014f*N(p,60),f=fz*ss(.2f,.6f,G);crease(m,p.y-yy,.0013f,.00055f*f,mv(v(1,1,1),v(.80f,.64f,.58f),f));}
 dirt(m,v(p.x+3,p.y,p.z),.05f+.05f*q->cc+.22f*CH.grime+.15f*ss(1.56f,1.47f,p.y),0x4a3526);
 int l1=q->fi+7,l2=q->fi+8;if(q->j==l1||q->j==l2){V e=sub(a,v(.0315f,1.6875f,.0680f));if(q->d2<.0012f){wash(m,q->j==l2?tint(sk,.85f,.52f,.48f):rgb(0x2e1d16),.72f*(1-ss(.0002f,.0012f,q->d2)));m->ro=.35f;}if(q->j==l1)crease(m,e.y-.0098f+.9f*sq(e.x)*18,.0009f,.0005f,v(.74f,.56f,.52f));}
 {float lm=1-ss(.80f,1.06f,sqrtf(sq(ax/(.0228f-.003f*F))+sq((p.y-1.6113f)/(p.y>1.6113f?.0098f:.0118f))));lm*=ss(.060f,.075f,p.z);if(lm>0){V L=dd>.3f?tint(sk,.58f,.46f,.56f):F>0?tint(sk,.98f,.50f,.47f):tint(sk,.84f,.56f,.50f);float s=N(v(p.x*900,p.y*60,1),1),cr=ss(.55f,.95f,1-fabsf(N(v(p.x*420,p.y*35,5),1)))*(.4f+.6f*G);L=mul(L,1+.10f*s-.20f*cr);wash(m,L,.82f*lm);m->h-=.00030f*cr*lm;m->ro=mix(m->ro,.40f+.1f*cr,lm);}}}
static void matiG(M*m,V p,V iris){float ax=fabsf(p.x);V c=sub(v(ax,p.y,p.z),v(.0312f,1.6873f,.0843f));float r=sqrtf(c.x*c.x+c.y*c.y),f=atan2f(c.y,c.x);V w=rgb(CH.dead>.5f?0x9c9a86:0xcfc4b2);w=mv(w,rgb(0xa5705f),cl(ss(.0085f,.0165f,r)*.75f,0,1));float vn=ss(.88f,.97f,1-fabsf(N(v(f*3,r*260,p.x>0),2.2f)));w=mv(w,rgb(0x9a3a30),vn*(.15f+.3f*CH.age)*ss(.0078f,.014f,r));
 if(r<.0076f){float s=N(v(cosf(f)*7,sinf(f)*7,r*90),1.6f)*.5f+N(v(cosf(f)*16,sinf(f)*16,r*60),1.7f)*.5f;V i=mv(mul(iris,.7f),mul(iris,2.6f),cl(.42f+.7f*s+.3f*gs(r-.0044f,.0012f),0,1));i=mv(i,mul(iris,.25f),ss(.0060f,.0073f,r));i=mv(i,rgb(0x030202),1-ss(.0029f,.0035f,r));if(CH.dead>.5f)i=mv(i,rgb(0x8d8f84),.55f);w=mv(i,w,ss(.0070f,.0077f,r));}w=mul(w,1-.30f*ss(.0015f,.0062f,c.y));put(m,w);m->ro=.16f;}
static void dermaT(M*m,V p,Q*q,float S,float T){ // κατεργασμένο δέρμα: κόκκος, ρωγμές, γδαρσίματα, γαζί στην άκρη
 V b=get(m);float f=fbm(p,32,4),ed;wash(m,tint(b,1.5f,1.35f,1.2f),cl(.20f+.7f*f,0,.45f));wash(m,mul(b,.45f),cl(-.7f*f,0,.4f));cell(p,290,0,&ed);m->h+=.00017f*ss(0,.25f,ed);tone(m,.92f+.11f*ss(0,.25f,ed));m->ro=.50f+.14f*f;
 {float cr=ss(.90f,.985f,1-fabsf(N(warpP(p,.004f,60),58)));m->h-=.0005f*cr;tone(m,1-.28f*cr);}{float sc=ss(.94f,.99f,1-fabsf(N(v(p.x*60,p.y*230,p.z*45),1)));wash(m,tint(b,2.2f,2.0f,1.7f),.35f*sc);}
 if(q->pt<0&&q->hem<.05f){stitch(m,q->hem-.0065f,S,rgb(0xb39a6a),1);m->h-=.0006f*gs(q->hem-.0035f,.0013f);}
 if(q->b>=LL&&q->b<=KR&&p.y<.14f){if(p.y<.0165f){put(m,mul(rgb(0x35241a),1+.25f*N(v(p.x*30,p.y*420,p.z*30),1)));m->ro=.85f;}else stitch(m,p.y-.0215f,fabsf(fabsf(p.x)-.097f)>.03f?p.z:p.x,rgb(0xb39a6a),1.1f);m->h-=.0009f*gs(p.y-.0165f,.0014f);tone(m,1-.6f*gs(p.y-.0165f,.0014f));float c=ss(.80f,.96f,1-fabsf(N(v(p.x*8,p.y*9,p.z*62),1)))*gs(p.z-.055f,.035f)*ss(.03f,.05f,p.y);m->h-=.0009f*c;tone(m,1-.35f*c);wash(m,rgb(0x7d6850),cl(.5f*ss(.055f,0,p.y),0,.7f)*(.5f+.5f*ss(-.3f,.4f,f)));}
 wash(m,tint(b,2.0f,1.75f,1.5f),.45f*cl(q->cv*1.5f,0,1));dirt(m,p,.10f+.3f*q->cc+.2f*CH.grime,0x20150d);}
static M detail0(V p,Q*q);
static M detail(V p,Q*q){M m=detail0(p,q);if(q->st>0){float n=.55f+.55f*fbm(p,45,4)+.15f*N(p,160),a=cl(q->st*n*1.25f,0,1);int red=q->sc.x>q->sc.y*2.4f;wash(&m,q->sc,a*(red?.82f:q->m==SKIN?.55f:.60f));m.ro=mix(m.ro,red?.55f:m.ro,a);tone(&m,1-.18f*gs(q->st-.35f,.14f));}return m;} // ο λεκές στεγνώνει πιο σκούρος στην άκρη
static void kentG(M*m,float s,float t,float L,float A,float w,V lt,V dk){float al,d=vine(s,t,L,A,&al),u=d/w;if(u<1.15f)cord(m,cl(u,0,1),al,.0052f,lt,dk,.0011f);else if(u<2.6f)tone(m,1-.32f*gs(u-1.15f,.55f));}
static void romvoi(M*m,float y,float s,float P,float H,V c,float a){float k=fabsf(fr(s/P)*2-1),z=fabsf(y)/H,d=fabsf(z-k)*H*.8f;float in=(1-ss(.0009f,.0019f,d))*(fabsf(y)<H*1.05f);float ce=1-ss(.20f,.32f,z+k);in=mx(in,ce);wash(m,c,a*in);m->h+=.0006f*in;} // ρόμβοι με βούλα στη μέση
static M detail0(V p,Q*q){M m={0,.5f,.5f,.5f,.8f,0};V b=rgb(q->c);put(&m,b);int mt=q->m,B=q->b,ar=B>=AL&&B<=ER;float ax=fabsf(p.x),th,S,T,R;V s={0};
 if(CH.kind!=2&&ar){s=arm(p,ARM7);th=atan2f(s.z,s.x);R=sqrtf(s.x*s.x+s.z*s.z);S=th*mx(.03f,R);T=s.y;}
 else if(CH.kind==0&&((B>=LL&&B<=KR)&&p.y<.56f)){th=atan2f(ax-.095f,p.z);S=th*mx(.035f,sqrtf(sq(ax-.095f)+p.z*p.z));T=p.y;}
 else if(CH.kind==2){th=atan2f(p.x,p.y-.5f);S=th*.14f;T=p.z;}else{th=atan2f(p.x,p.z);S=th*mx(.05f,sqrtf(p.x*p.x+p.z*p.z));T=p.y;}
 if(fabsf(q->n.y)>.82f&&CH.kind!=2&&!ar){S=p.x;T=p.z;}
 float wear=cl(q->cv*1.5f,0,1),cav=q->cc,L0=lum(b),mxc=mx(b.x,mx(b.y,b.z)),mnc=mn(b.x,mn(b.y,b.z)),sat=(mxc-mnc)/(mxc+1e-4f);int au=b.x>b.y&&b.y>b.z*1.9f&&b.x<b.y*2.6f&&L0>.05f&&L0<.42f; // χρυσαφί
 if(mt==EYE){if(CH.kind==0&&q->fi>=0){V ir=rgb(0x3b2414);for(int j=0;j<npt;j++)if(PT[j].m==EYE){ir=rgb(PT[j].c);break;}matiG(&m,p,ir);}else{m.ro=.14f;tone(&m,1+.3f*fbm(p,200,2));}return m;}
 if(mt==SKIN){if(CH.kind==0&&B==HEAD&&q->fi>=0){V sk=rgb(L[q->fi].c);int lp=q->j==q->fi+11||q->j==q->fi+12;prosopo(&m,p,q,lp||q->pt>=0?sk:b);if(q->pt>=0&&len(sub(b,sk))>.01f){float a=b.x+b.y+b.z<.06f?.9f:.75f;wash(&m,b,a*ss(0,.0012f,q->pd));}return m;}
  if(ar&&(B==EL||B==ER)&&CH.kind!=2){xeriG(&m,p,q,b);return m;}
  dermaG(&m,p,q,b,CH.kind==0?1:1.5f);if(CH.kind==2||q->pt>=0)return m;if(CH.kind==0&&p.y<.05f)for(int i=0;i<5;i++){V n=sub(v(ax,p.y,p.z),v(.076f+i*.0195f,.030f,.155f-.0095f*i-i*i*.001f));float r=sq(n.x/.0075f)+sq(n.z/.0070f);if(r<1.1f&&q->n.y>.3f){float a=1-ss(.8f,1.05f,r);wash(&m,tint(b,1.1f,1.1f,1.05f),.6f*a);m.h+=.0005f*a-.0006f*gs(r-1,.12f);}}return m;}
 if(mt==METAL){float f=fbm(p,60,3);m.me=.62f;m.ro=.38f+.18f*f;m.h+=.0003f*N(p,160)+.0006f*fbm(p,40,2);float sc=ss(.95f,.995f,1-fabsf(N(v(p.x*120,p.y*70,p.z*200),1)));m.h-=.0002f*sc;tone(&m,1+.25f*sc);wash(&m,mul(b,.30f),cl(.75f*cav+.22f*ss(0,.5f,f),0,.8f));if(sat<.3f)wash(&m,rgb(0x5a3a24),.45f*CH.grime*ss(.05f,.5f,fbm(p,26,4)));tone(&m,1+.35f*wear);if(q->pt>=0)m.h+=.0006f*ss(0,.0015f,q->pd);return m;}
 if(mt==BONE){float f=fbm(p,40,4);wash(&m,tint(b,.62f,.50f,.36f),cl(.25f+.6f*f+.5f*cav,0,.75f));float cr=ss(.91f,.985f,1-fabsf(N(warpP(p,.004f,70),90)));m.h-=.0005f*cr;tone(&m,1-.45f*cr);float d=cell(p,210,0,0),po=(1-ss(.08f,.30f,d))*ss(0,.4f,f);m.h-=.0004f*po;tone(&m,1-.3f*po);tone(&m,1+.25f*wear);m.ro=.55f;return m;}
 if(mt==SCALE){V w=v(p.x,p.y*.8f,p.z);float id,ed;cell(w,62,&id,&ed);float e=ss(0,.30f,ed);m.h+=.0022f*sqrtf(e)+.0004f*N(p,300);tone(&m,(.45f+.62f*e)*(.82f+.36f*id));wash(&m,tint(b,1.3f,1.9f,1.7f),.28f*ss(.6f,1,id)*e);wash(&m,tint(b,2.0f,2.1f,1.7f),.3f*wear);m.ro=.34f+.3f*(1-e);dirt(&m,p,.2f*ss(.25f,0,p.y),0x3a3324);return m;}
 if(mt==STONE||mt==9){float f=fbm(p,26,5);if(mt==9){V c=v(p.x,p.y*.08f,p.z);float g=N(c,420)*.5f+N(c,900)*.5f;tone(&m,1+.35f*g);m.h+=.0004f*g;}else{tone(&m,1+.5f*f);m.h+=.002f*f;}m.ro=.85f;tone(&m,1+.3f*wear);dirt(&m,p,.3f*cav,0x1a130e);return m;}
 if(mt==FUR){V f=CH.kind==2?nrm(v(0,-.35f,-1)):B==HEAD&&CH.kind==0&&p.z>.06f&&p.y>1.60f&&p.y<1.65f?nrm(v(p.x>0?1:-1,-.35f,-.2f)):B==HEAD&&p.z>.05f&&p.y>1.70f&&ax<.06f&&p.y<1.74f?nrm(v(p.x>0?1:-1,.15f,-.5f)):v(0,-1,0);if(ar&&CH.kind!=2)f=nrm(v(p.x>0?.81f:-.81f,-.58f,0));
  tricha(&m,p,f,CH.kind==2?1.5f:1.2f,CH.kind==2?.55f:B==HEAD?1:.5f);if(CH.kind==2||CH.kind==1){float g=fbm(p,12,4);wash(&m,tint(b,1.45f,1.42f,1.36f),cl(.12f+.7f*g,0,.45f));wash(&m,mul(b,.45f),cl(-.7f*g,0,.45f));dirt(&m,p,.15f+.35f*ss(.28f,.02f,p.y)+.3f*CH.grime,0x4a3a28);}if(CH.dead>.3f)dirt(&m,p,.25f*CH.dead,0x35402c);tone(&m,1-.35f*cav);m.ro=CH.kind==0&&B==HEAD?.50f:.86f;return m;}
 if(mt==LEATHER){dermaT(&m,p,q,S,T);return m;}
 // ύφασμα
 if(q->pt>=0&&au&&q->pd>.0075f&&CH.rich>.3f){V g=rgb(q->bc);put(&m,g);wool(&m,p,S,T,1);V gl=mul(gray(b,.2f),1.3f);kentG(&m,fr(S/.052f)*.052f-.026f,T,.064f,.026f,.0016f,gl,mul(gl,.35f));dirt(&m,p,.1f+.25f*cav,0x241a12);return m;} // πλατιά χρυσή επιφάνεια: κέντημα πάνω στο ύφασμα, όχι μπογιά
 if(q->pt>=0&&au){b=mul(gray(b,.24f),.92f);V lt=mul(b,1.45f),dk=mul(b,.30f);float c=.5f+.5f*sinf((S*1.0f+T*.8f)*TAU/.0046f),e=ss(0,.0022f,q->pd);put(&m,mv(dk,lt,c*.75f+.2f*e));m.h+=.0009f*e+.0004f*c;tone(&m,1-.45f*gs(q->pd,.0010f));m.ro=.50f;m.me=.28f;wash(&m,mul(b,.25f),.35f*cav+.25f*CH.dead*ss(0,.5f,fbm(p,30,3)));return m;}
 if(au&&q->pt<0&&b.x>b.z*5.f){tricha(&m,p,v(0,-1,0),1.0f,.8f);m.ro=.52f;m.me=.25f;return m;}
 b=mul(gray(b,.17f),.94f);put(&m,b);int lin9=L0>.20f&&sat<.72f;float rg=CH.dead;
 {float h=hs(q->c&255,q->c>>8&255,q->c>>16);float f=fbm(p,18+6*h,4);wash(&m,tint(b,1.28f,1.24f,1.18f),cl(.06f+.55f*f,0,.45f));wash(&m,mul(b,.50f),cl(-.8f*f,0,.45f));}
 if(lin9){linen(&m,p,S,T,.0046f,1.5f);tsalaka(&m,ar?p:v(p.x,p.y*.35f,p.z),ar?34:44,ar?.9f:.6f);}else{wool(&m,p,S,T,1);tsalaka(&m,p,30,.6f);wash(&m,tint(b,1.9f,1.75f,1.6f),.30f*wear+.08f*ss(.1f,.5f,N(p,130)));}
 if((B==100||B==HIP||B==LL||B==LR)&&p.y>.45f||B==100||B==HIP){ // πτυχές που πέφτουν από τη μέση
  float w=th*(B==100||B==HIP?23.f:15.f)+1.6f*N(v(th*3,p.y*2.2f,1),1.3f),f=sinf(w)+.45f*sinf(w*2.1f+1.3f),a=ss(.02f,.16f,1.06f-p.y)*.65f+.35f;m.h+=.0021f*a*f;tone(&m,1+.085f*a*f);wash(&m,mul(b,.45f),.28f*a*ss(-.55f,-1.2f,f));}
 V tc=lin9?tint(b,.36f,.32f,.25f):L0<.03f?tint(add3(b,v(.02f,.02f,.02f)),2.6f,2.3f,1.9f):tint(b,.34f,.32f,.32f);
 if(q->pt<0&&B!=HEAD){ // ραφές εκεί που τις βάζει ο ράφτης
  float w=1-ss(.03f,.055f,q->hem)*0;if(ar){float a=atan2f(s.z,-s.x);if(fabsf(a)<.9f)seam(&m,a*mx(.03f,R),T,tc,-1,.9f);}
  else if((B>=LL&&B<=KR)&&p.y<.9f&&B!=100){float a=atan2f(p.z,ax-.095f);if(fabsf(a)<1.2f&&ax>.1f)seam(&m,a*mx(.04f,sqrtf(sq(ax-.095f)+p.z*p.z)),p.y,tc,-1,.9f);}
  else if(B==BODY&&p.y>1.06f){if(ax>.10f&&p.y<1.37f)seam(&m,p.z+.012f,p.y,tc,lin9?-1:1,.9f);if(p.z<-.03f)seam(&m,p.x,p.y,tc,1,.9f);}
  else if(B==100||B==HIP){float g=(fr(th*8/TAU+.25f)-.5f)*TAU/8*mx(.06f,sqrtf(p.x*p.x+p.z*p.z));if(fabsf(g)<.04f)seam(&m,g,p.y,tc,-1,.9f);}w=w;}
 if(q->pt>=0){m.h+=.0006f*ss(0,.0016f,q->pd);tone(&m,1-.40f*gs(q->pd,.0011f));if(rg<.5f)stitch(&m,q->pd-.0042f,S+T,tc,.9f);}
 if(!lin9&&q->pt<0&&CH.kind==0&&B!=HEAD&&B!=100){ // σιρίτι στο άνοιγμα και στο τελείωμα του γιλέκου και του σακακιού
  V el=rgb(q->ec);float h=hs(q->c>>3&255,q->c>>11&255,3);V lt=h>.55f?GL:h>.25f?tint(b,2.6f,2.3f,2.0f):rgb(0x1a1614),dk=h>.55f?GD:mul(lt,.35f);if(lum(lt)-L0<.01f&&L0-lum(lt)<.01f)lt=GL,dk=GD;if(rg>.3f)lt=mul(lt,.55f);
  if(q->pe<.030f&&lum(el)>L0*2.2f){float d=q->pe;if(d<.0098f)braid(&m,(d-.0050f)/.0046f,S+T,.0080f,lt,dk,.0013f);else if(d>.0140f&&d<.0190f)cord(&m,(d-.0165f)/.0022f,S+T,.0050f,lt,dk,.0009f);}
  if(CH.rich>.35f&&rg<.6f&&B==BODY&&q->pe>.024f&&q->pe<.060f&&lum(el)>L0*2.2f)kentG(&m,q->pe-.041f,T,.066f,.025f,.0015f,CH.rich>.6f?GL:lt,CH.rich>.6f?GD:mul(lt,.35f));
  if(B==BODY&&q->hem<.02f&&rg<.3f)braid(&m,(q->hem-.0070f)/.0050f,S,.0080f,lt,dk,.0013f);if(ar&&q->hem<.02f&&rg<.3f)cord(&m,(q->hem-.0060f)/.0035f,S,.0060f,lt,dk,.0010f);}
 if(q->pt<0&&rg<.5f&&CH.kind==0&&B!=HEAD){ // ποδόγυροι και μανικέτια
  float h=hs(q->c&255,7,q->c>>16);V kc=h<.45f?rgb(0x64201d):h<.75f?rgb(0x23324a):rgb(0x2a231e);
  if(lin9&&CH.rich>.22f&&q->hem<.05f&&(ar||CH.fem>0||B==HEAD))romvoi(&m,q->hem-.0320f,S,.0165f,.0080f,kc,.85f);
  if(!lin9&&(B==100||B==HIP)&&CH.rich>.3f&&q->hem<.095f){V lt=CH.rich>.7f?GL:tint(b,2.4f,2.1f,1.8f);if(L0<.02f)lt=CH.rich>.7f?GL:rgb(0x6a5a48);cord(&m,(q->hem-.0250f)/.0026f,S,.005f,lt,mul(lt,.35f),.0010f);cord(&m,(q->hem-.0850f)/.0026f,S,.005f,lt,mul(lt,.35f),.0010f);kentG(&m,q->hem-.055f,S,.066f,.027f,.0016f,lt,mul(lt,.35f));}}
 if(q->hem<.05f){if(rg<.3f){m.h+=.0009f*ss(.0190f,.0165f,q->hem);stitch(&m,q->hem-.0145f,S,tc,1);tone(&m,1-.22f*gs(q->hem-.0178f,.0014f));}else{float t7=N(v(S*900,T*60,1),1);m.h+=.0006f*t7*ss(.022f,0,q->hem);wash(&m,lin9?mul(b,.55f):tint(b,2.2f,2.0f,1.7f),.5f*ss(.018f,0,q->hem)*ss(0,.6f,t7));tone(&m,1-.35f*ss(.008f,0,q->hem));}}
 if(CH.kind!=2){float y=p.y,st=.5f+.5f*N(v(th*9,0,3),1.4f),d=ss(.16f+.34f*st,.02f,y),n=ss(-.35f,.5f,fbm(p,22,4));wash(&m,rgb(0x64503a),(.45f+.3f*CH.grime)*d*(.35f+.65f*n));if(q->hem<.05f)wash(&m,rgb(0x4a3826),.35f*ss(.030f,0,q->hem)*n);}
 if(rg>.3f){wash(&m,rgb(0x3c4a34),.40f*rg*ss(0,.5f,fbm(p,10,4)));wash(&m,rgb(0x2a2018),.35f*rg*ss(.05f,.5f,fbm(v(p.z,p.x,p.y),21,4)));m.ro=mix(m.ro,.72f,.5f*rg);}
 if(lin9)wash(&m,tint(b,.80f,.64f,.40f),.24f*ss(.05f,.5f,fbm(p,8,3)));dirt(&m,p,.06f+.28f*cav+.3f*CH.grime,lin9?0x6b5238:0x241a12);return m;}
static void setup(){const char*e=getenv("WHO7");GL=rgb(0xa9823c);GD=rgb(0x46300f);int k=0;sscanf(e?e:"0 0 .4 .5 0 .2","%d %f %f %f %f %f %f",&k,&CH.fem,&CH.age,&CH.beard,&CH.dead,&CH.grime,&CH.rich);CH.kind=k;}
#include "psisimo_main.h"
