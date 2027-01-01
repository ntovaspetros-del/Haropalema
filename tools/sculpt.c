// Σμίλεμα χαρακτήρων: πεδία απόστασης -> πλέγμα με χρώμα, υλικό, σκίαση και βάρη σκελετού
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define v(a,b,c) ((V){a,b,c})
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;} static inline float mix(float a,float b,float t){return a+(b-a)*t;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*7u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffff)/65535.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define H(i,j,k) hs(x+i,y+j,z+k)
return mix(mix(mix(H(0,0,0),H(1,0,0),a),mix(H(0,1,0),H(1,1,0),a),b),mix(mix(H(0,0,1),H(1,0,1),a),mix(H(0,1,1),H(1,1,1),a),b),c)*2-1;}
static inline float N(V p,float s){return ns(v(p.x*s+50,p.y*s+50,p.z*s+50));}
enum{SKIN,CLOTH,LEATHER,STONE,METAL,FUR,BONE,SCALE,EYE=10};
enum{HIP,BODY,HEAD,AL,AR,EL,ER,LL,LR,KL,KR,X1,X2,X3,X4};
#ifndef TL
#define TL
#endif // στο ψήσιμο κάθε νήμα έχει τα δικά του (psisimo.h)
static TL float D;static TL int rec,np,npt;static TL struct{float d;int b,c,m;float e;}L[200],PT[60];static TL float skirtT;
static inline float smin(float a,float b,float k){if(k<=0)return mn(a,b);float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}
static void U(float d,int b,int c,int m,float k){if(rec){L[np].d=d;L[np].b=b;L[np].c=c;L[np].m=m;np++;}D=smin(D,d,k);}
static void CUT(float d,float k){D=-smin(-D,d,k);}
static void PAINT(float d,int c,int m){if(rec){PT[npt].d=d;PT[npt].c=c;PT[npt].m=m;PT[npt].e=0;npt++;}}
static void STAIN(float d,int c,int m){if(rec){PAINT(d,c,m);PT[npt-1].e=1;}} // λεκές: στο πλέγμα ό,τι και η PAINT, στις υφές παίρνει μαλακή άκρη και ποτίζει το υλικό
static float cap(V p,V a,V b,float ra,float rb){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(v(pa.x-ba.x*h,pa.y-ba.y*h,pa.z-ba.z*h))-mix(ra,rb,h);}
static float ell(V p,V c,V r){V q=sub(p,c);V a=v(q.x/r.x,q.y/r.y,q.z/r.z);float k0=len(a);V b=v(a.x/r.x,a.y/r.y,a.z/r.z);float k1=len(b);return k1<1e-5?-mn(r.x,mn(r.y,r.z)):k0*(k0-1)/k1;}
static float box(V p,V c,V h,float r){V q=sub(p,c);float x=fabsf(q.x)-h.x+r,y=fabsf(q.y)-h.y+r,z=fabsf(q.z)-h.z+r;return len(v(mx(x,0),mx(y,0),mx(z,0)))+mn(mx(x,mx(y,z)),0)-r;}
static V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,c*p.y-s*p.z,s*p.y+c*p.z);} static V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
#define ANG .95f
// τοπικός χώρος χεριού: ώμος στην αρχή, κατά μήκος του -Y. το x γίνεται πάντα «προς τα έξω»
static TL V ARM7;static TL float HY7,HS7;static TL int HC7; // ώμος, καρπός και μέγεθος χεριού, για το ψήσιμο
static V arm(V p,V sh){if(rec)ARM7=sh;V q=v(fabsf(p.x)-sh.x,p.y-sh.y,p.z-sh.z);return rz(q,-ANG);}
static float tri(float x){x=x-floorf(x);return fabsf(x*2-1)*2-1;}
static int SD(V p,int l,int r){return p.x>0?l:r;}
static void hand(V q,float y,float s,int b,int c,int m,int claw,int cc){if(rec){HY7=y;HS7=s;HC7=claw;}U(ell(q,v(0,y-.045f*s,.004f),v(.024f*s,.05f*s,.036f*s)),b,c,m,.02f);
 for(int i=0;i<4;i++){float z=(-.027f+i*.018f)*s;V a=v(0,y-.08f*s,z),e=v(-.012f*s,y-.125f*s,z*1.15f+.004f);U(cap(q,a,e,.0115f*s,.0095f*s),b,c,m,.008f);if(claw)U(cap(q,e,v(-.045f*s,y-.215f*s,z*1.5f+.012f),.011f*s,.006f),b,cc,BONE,.004f);else U(cap(q,e,v(-.04f*s,y-.13f*s,z*1.05f+.004f),.0095f*s,.009f*s),b,c,m,.006f);}
 U(cap(q,v(-.005f,y-.03f*s,.03f*s),v(-.03f*s,y-.075f*s,.052f*s),.013f*s,.01f*s),b,c,m,.01f);}

#include "face.c"
static void hero(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0xb07c57,wh=0xd9d2c0,red=0x6e1418,blk=0x15110f,gold=0x8f6c34,wool=0x2c241e;
 V z=v(p.x,p.y,p.z/.74f);
 U(cap(z,v(0,1.02f,0),v(0,1.12f,0),.148f,.142f)*.8f,BODY,0x5c2a1a,CLOTH,0);U(cap(z,v(0,1.16f,0),v(0,1.34f,-.01f),.148f,.176f)*.8f,BODY,red,CLOTH,.03f);
 U(cap(a,v(0,1.415f,-.01f),v(.15f,1.425f,-.012f),.062f,.056f),BODY,red,CLOTH,.05f);U(ell(a,v(.07f,1.32f,.085f),v(.085f,.075f,.05f)),BODY,red,CLOTH,.04f);
 {float t=atan2f(p.x,p.z);float vn=.022f+.052f*ss(1.14f,1.44f,p.y);PAINT(mx(mx(ax-vn,-p.z),mx(1.12f-p.y,p.y-1.47f)),wh,CLOTH);PAINT(mx(mx(fabsf(ax-vn-.013f)-.013f,-p.z),mx(1.12f-p.y,p.y-1.46f)),gold,CLOTH);PAINT(mx(mx(fabsf(ax-vn-.046f)-.0075f,-p.z),mx(1.13f-p.y,p.y-1.43f)),gold,CLOTH);PAINT(mx(mx(fabsf(p.y-1.150f)-.010f,-p.z),mx(vn-ax,ax-.17f)),gold,CLOTH);(void)t;}
 // ζώνη και κουμπούρες
 {float r=len(v(p.x,0,p.z/.74f));U(mx(fabsf(p.y-1.085f)-.035f,r-.163f-.004f*sinf(p.y*160))*.8f,BODY,0x3b2114,LEATHER,.008f);V q=v(p.x-.02f,p.y-1.12f,p.z-.135f);U(cap(q,v(.05f,-.03f,0),v(-.05f,.06f,.012f),.018f,.016f),BODY,0x4a2a16,LEATHER,0);U(ell(q,v(-.06f,.075f,.014f),v(.024f,.022f,.022f)),BODY,gold,METAL,0);U(cap(q,v(-.02f,-.03f,.004f),v(.085f,.075f,.006f),.013f,.012f),BODY,0x9a9486,METAL,0);}
 // φουστανέλα: πέφτει από τη ζώνη, δεν ανοίγει σαν ομπρέλα. Πτυχές άνισες, πιο βαθιές προς τα κάτω
 {float t=cl((1.07f-p.y)/.50f,0,1),r=len(v(p.x,0,p.z/.90f)),th=atan2f(p.z,p.x),R=mix(.150f,.262f,powf(t,.72f)),w=th*26/6.2832f+.55f*sinf(th*3+1)+.25f*sinf(th*7);float pl=.5f+.5f*tri(w);R+=.026f*(.2f+t)*(pl*pl*1.5f-.5f)*ss(0,.3f,t)+.016f*t*sinf(th*3+.6f);float d=(r-R)*.60f;d=mx(d,mx(p.y-1.07f,.575f+.010f*sinf(th*5)+.006f*tri(w)-p.y));skirtT=t;U(d,100,wh,CLOTH,.01f);PAINT(mx(mx(fabsf(tri(w)+1)-.30f,p.y-1.02f),mx(fabsf(r-R)-.045f,.54f-p.y)),0xb4ac98,CLOTH);CUT(mx((r-R+.04f)*.6f,p.y-.80f),.01f);}
 // πόδια
 U(cap(a,v(.095f,.96f,0),v(.095f,.52f,.006f),.088f,.056f),l,wh,CLOTH,.0f);U(cap(a,v(.095f,.52f,.006f),v(.095f,.1f,-.012f),.054f,.036f),k,0xc9c1ad,CLOTH,.02f);U(ell(a,v(.097f,.38f,-.026f),v(.05f,.12f,.05f)),k,0xc9c1ad,CLOTH,.03f);{float q=len(v(ax-.095f,0,p.z));U(mx(q-.061f,fabsf(p.y-.475f)-.016f),k,blk,CLOTH,.004f);}
 U(cap(a,v(.095f,.045f,-.05f),v(.1f,.042f,.12f),.041f,.047f),k,0x55190f,LEATHER,.02f);U(cap(a,v(.1f,.05f,.13f),v(.1f,.105f,.205f),.034f,.012f),k,0x55190f,LEATHER,.02f);U(len(sub(a,v(.1f,.105f,.165f)))-.046f-.012f*N(p,70),k,blk,FUR,0);CUT(p.y-.0f,0);
 // χέρια
 {V q=arm(p,v(.178f,1.425f,-.012f));float th=atan2f(q.z,q.x),t=cl(-q.y/.42f,0,1);V c=q;float R=.062f+.062f*t*t+.012f*t*sinf(th*6+q.y*9)+.007f*sinf(q.y*42+th*2)*ss(0,.3f,t);float d=mx(len(v(c.x,0,c.z))-R,mx(-.45f-c.y-.012f*sinf(th*3),c.y-.01f))*.75f;U(mn(d,len(q)-.062f),t>.68f?E:A,q.y>-.11f?red:wh,CLOTH,.03f);if(rec&&t>.45f){L[np-1].b=A;L[np-1].e=0;L[np].d=d+.10f*(1-ss(.45f,.95f,t));L[np].b=E;L[np].c=wh;L[np].m=CLOTH;np++;}CUT(mx(len(v(c.x,0,c.z))-R+.032f,mx(-.5f-c.y,c.y+.33f)),.006f);
  U(cap(q,v(0,-.27f,0),v(0,-.56f,.006f),.044f,.029f),E,sk,SKIN,0);hand(q,-.565f,1,E,sk,SKIN,0,0);U(ell(q,v(.012f,-.045f,0),v(.082f,.09f,.082f)),A,red,CLOTH,.012f);PAINT(mx(fabsf(len(v(q.x-.012f,q.y+.045f,q.z))-.083f)-.02f,mx(fabsf(q.y+.085f)-.014f,-1)),gold,CLOTH);}
 // κεφάλι
 YNG=FEM=NOBROW=0;face(p,sk,blk,0x85503f,.15f);
 U(cap(a,v(.003f,1.6335f,.1030f),v(.030f,1.6265f,.0950f),.0100f,.0088f),HEAD,blk,FUR,.003f);U(cap(a,v(.030f,1.6265f,.0950f),v(.060f,1.6260f,.0730f),.0088f,.0058f),HEAD,blk,FUR,.004f);U(cap(a,v(.060f,1.6260f,.0730f),v(.080f,1.6430f,.0580f),.0058f,.0026f),HEAD,blk,FUR,.004f);
 {float st=.006f*sinf(atan2f(p.x,-p.z)*26+p.y*18);float d=ell(p,v(0,1.695f,-.022f),v(.09f,.1f,.095f))-st;d=mx(d,p.z-.03f);U(d,HEAD,blk,FUR,.01f);U(cap(a,v(.045f,1.65f,-.075f),v(.055f,1.475f,-.105f),.046f,.028f)-st,HEAD,blk,FUR,.03f);U(cap(p,v(0,1.65f,-.085f),v(0,1.45f,-.115f),.046f,.032f)-st,HEAD,blk,FUR,.03f);}
 {V q=rx(sub(p,v(0,1.765f,-.012f)),-.12f);float R=mix(.09f,.073f,cl(q.y/.11f,0,1));U(mx(len(v(q.x,0,q.z))-R,mx(-.012f-q.y,q.y-.105f))-.004f,HEAD,0x7f1519,CLOTH,0);U(cap(q,v(0,.108f,0),v(.05f,.1f,-.055f),.009f,.01f),HEAD,blk,FUR,0);U(cap(q,v(.05f,.1f,-.055f),v(.062f,-.1f,-.115f),.0105f,.024f)-.003f*sinf(atan2f(q.x-.06f,q.z+.1f)*7),HEAD,blk,FUR,.004f);}
 // κάπα από γιδόμαλλο: κάθεται στους ώμους σαν ζυγός, με ραμμένο γιακά, και δένει μπροστά με κιουστέκι
 {float t=cl((1.40f-p.y)/.84f,0,1),r=len(v(p.x,0,p.z*(p.z<0?1.04f:1))),th=atan2f(p.x,-p.z),fo=sinf(th*6.f+.9f*sinf(p.y*3.1f)+1.f)+.45f*sinf(th*11.f-p.y*2.f),R=mix(.206f,.375f,powf(t,.85f))+.034f*t*fo+.004f*N(p,46);float w=1.50f-.16f*t;float hem=.555f+.016f*sinf(th*4.f)+.012f*N(p,60);
  float d=mx(fabsf(r-R)-.011f,mx((fabsf(th)-w)*r,mx(p.y-1.40f,hem-p.y)))*.62f;U(d,X1,wool,FUR,0);
  // ζυγός: από τον λαιμό ως πάνω από τον ώμο, κομμένος μπροστά
  float yk=cap(a,v(0,1.452f,-.052f),v(.168f,1.422f,-.026f),.076f,.086f)-.004f*N(p,46);float back=ell(p,v(0,1.37f,-.075f),v(.200f,.125f,.125f))-.004f*N(p,46);float m=smin(yk,back,.05f);m=mx(m,p.z-.030f-.020f*ss(1.40f,1.47f,p.y));m=mx(m,1.335f-p.y);U(m,BODY,wool,FUR,.045f);
  {float rr=len(v(p.x*.86f,0,p.z+.030f)),q=mx(fabsf(rr-.098f+.05f*(p.y-1.50f))-.015f,mx(fabsf(p.y-1.497f)-.032f,p.z-.045f));U(q*.8f-.004f*N(p,46),BODY,0x3a3026,FUR,.018f);}
  // ούγια στο άνοιγμα και στον ζυγό
  PAINT(mx(fabsf(fabsf(th)-w+.030f)*r-.012f,mx(p.y-1.35f,mx(fabsf(r-R)-.03f,.50f-p.y))),0x5a1a1c,CLOTH);
  // κιουστέκι: δύο ασημένιες πόρπες και τρεις αλυσίδες
  U(ell(a,v(.118f,1.415f,.066f),v(.021f,.021f,.012f)),BODY,0xb9b4a4,METAL,0);U(ell(a,v(.118f,1.415f,.078f),v(.008f,.008f,.007f)),BODY,0x7a1a1e,METAL,.004f);
  for(int i=0;i<3;i++){float sg=.018f+.022f*i,u=cl(ax/.110f,0,1),yy=1.412f-sg*(1-u*u);float zz=.162f-.005f*i-.090f*u*u;V c=v(p.x,p.y-yy,p.z-zz);float e=mx(len(v(0,c.y,c.z))-.0062f-.0016f*sinf(p.x*300),ax-.112f);U(e*.6f,BODY,0xa8a292,METAL,0);}}
}
static void vryk(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0x66705c,dk=0x4a5244,rag=0x3a3027;float mo=N(p,9);
 U(cap(p,v(0,.93f,-.01f),v(0,1.16f,-.035f),.088f,.075f),BODY,dk,SKIN,0);U(ell(p,v(0,1.29f,.005f),v(.15f,.17f,.115f))+.0085f*sinf(p.y*88-ax*22)*ss(.04f,.09f,p.z+ax*.3f),BODY,sk,SKIN,.05f);U(cap(a,v(0,1.42f,.045f),v(.15f,1.415f,.02f),.05f,.045f),BODY,sk,SKIN,.045f);U(cap(a,v(.015f,1.39f,.115f),v(.15f,1.42f,.065f),.013f,.013f),BODY,sk,SKIN,.015f);for(int i=0;i<7;i++)U(len(sub(p,v(0,1.02f+i*.065f,-.09f-.045f*sinf(i*.5f))))-.02f,BODY,sk,SKIN,.02f);
 U(ell(p,v(0,.93f,0),v(.125f,.085f,.09f)),HIP,dk,SKIN,.04f);U(cap(a,v(.09f,.9f,0),v(.1f,.48f,.03f),.068f,.042f),l,dk,SKIN,.02f);U(len(sub(a,v(.1f,.48f,.04f)))-.047f,k,sk,SKIN,.02f);U(cap(a,v(.1f,.48f,.03f),v(.1f,.09f,-.01f),.042f,.027f),k,dk,SKIN,.02f);U(cap(a,v(.1f,.035f,-.045f),v(.108f,.026f,.13f),.033f,.03f),k,dk,SKIN,.03f);
 {float r=len(v(p.x,0,p.z)),th=atan2f(p.z,p.x),t=cl((1.02f-p.y)/.62f,0,1),R=mix(.125f,.25f,t)+.02f*t*sinf(th*7+p.y*4)+.012f*t*sinf(th*13);skirtT=t*.8f;float hem=.44f+.13f*tri(th*1.3f+.2f)+.07f*N(v(th*3,0,0),2);float d=mx(fabsf(r-R)-.014f,mx(p.y-1.03f,hem-p.y))*.6f;U(d,100,rag,CLOTH,.012f);}
 {float d=ell(p,v(.03f,1.34f,-.01f),v(.2f,.17f,.16f))-.01f*sinf(p.x*40+p.y*25);d=mx(fabsf(d)-.012f,mx(-(p.x*.55f+p.y-1.33f)-.05f*tri(p.x*8),p.y-1.47f))*.7f;U(d,BODY,0x47392d,CLOTH,.01f);}
 {V q=arm(p,v(.18f,1.405f,.02f));U(cap(q,v(0,0,0),v(0,-.33f,0),.05f,.032f),A,sk,SKIN,.03f);U(ell(q,v(.008f,-.17f,0),v(.036f,.09f,.038f)),A,sk,SKIN,.02f);U(cap(q,v(0,-.33f,0),v(0,-.64f,.01f),.036f,.023f),E,sk,SKIN,.015f);hand(q,-.65f,1.25f,E,dk,SKIN,1,0xa39b80);}
 U(cap(p,v(0,1.42f,.05f),v(0,1.55f,.12f),.045f,.042f),HEAD,sk,SKIN,.03f);U(ell(p,v(0,1.66f,.135f),v(.079f,.093f,.096f)),HEAD,sk,SKIN,.02f);U(ell(p,v(0,1.565f,.185f),v(.047f,.05f,.048f)),HEAD,sk,SKIN,.03f);U(ell(a,v(.052f,1.63f,.195f),v(.022f,.014f,.028f)),HEAD,sk,SKIN,.02f);U(cap(a,v(0,1.677f,.222f),v(.055f,1.68f,.2f),.017f,.012f),HEAD,dk,SKIN,.018f);CUT(ell(a,v(.034f,1.65f,.238f),v(.024f,.018f,.026f)),.015f);CUT(ell(p,v(0,1.615f,.24f),v(.014f,.017f,.02f)),.01f);CUT(ell(p,v(0,1.572f,.235f),v(.034f,.032f,.04f)),.01f);PAINT(ell(p,v(0,1.572f,.215f),v(.036f,.034f,.05f)),0x1c0706,SKIN);PAINT(ell(a,v(.034f,1.65f,.23f),v(.026f,.02f,.03f)),0x120d0a,SKIN);
 for(int i=-2;i<3;i++){U(cap(p,v(i*.013f,1.602f,.222f),v(i*.013f,1.58f,.226f),.0075f,.004f),HEAD,0xb3aa8b,BONE,0);U(cap(p,v(i*.012f,1.538f,.218f),v(i*.012f,1.556f,.222f),.0075f,.004f),HEAD,0xb3aa8b,BONE,0);}
 {float th=atan2f(p.x,-(p.z-.13f));float d=mx(ell(p,v(0,1.67f,.12f),v(.09f,.095f,.1f))-.008f*sinf(th*18),mx(p.z-.15f,.05f*tri(th*2.2f)-.02f+1.62f-p.y));U(d,HEAD,0x1d1a16,FUR,0);for(int i=-2;i<3;i++)U(cap(p,v(i*.032f,1.66f,.05f-.0f*i),v(i*.045f,1.4f+.03f*(i&1),-.0f),.02f,.0095f),HEAD,0x1d1a16,FUR,.01f);}
 STAIN(mo>.42f&&p.y>.3f?-.001f:1,0x3d3a30,SKIN);STAIN(N(p,17)>.62f?-.001f:1,0x4c1c18,SKIN);CUT(p.y,0);
}
static void kali(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int f=0x33251c,f2=0x241a14,sk=0x6b4632;float fr=.012f*N(p,34)+.008f*N(p,70);
 U(ell(p,v(0,.5f,-.005f),v(.155f,.17f,.15f))-fr,BODY,f,FUR,0);U(ell(p,v(0,.47f,.07f),v(.12f,.115f,.1f)),BODY,sk,SKIN,.03f);U(ell(p,v(0,.67f,.01f),v(.165f,.12f,.12f))-fr,BODY,f,FUR,.06f);for(int i=0;i<6;i++)U(cap(p,v(0,.5f+i*.055f,-.13f+.0f*i),v(0,.55f+i*.06f,-.215f+.008f*i),.028f,.006f),BODY,f2,FUR,.015f);
 U(cap(a,v(.095f,.42f,0),v(.125f,.25f,.07f),.078f,.05f)-fr,l,f,FUR,.03f);U(cap(a,v(.125f,.25f,.07f),v(.13f,.11f,-.03f),.046f,.026f)-fr*.6f,k,f,FUR,.02f);U(cap(a,v(.13f,.11f,-.03f),v(.13f,.04f,.01f),.025f,.034f),k,f2,FUR,.015f);U(cap(a,v(.13f,.028f,.0f),v(.135f,.022f,.06f),.034f,.026f),k,0x14100d,BONE,.006f);
 {V T[5]={{0,.42f,-.12f},{0,.36f,-.28f},{.04f,.42f,-.42f},{.06f,.56f,-.47f},{.05f,.66f,-.42f}};for(int i=0;i<4;i++)U(cap(p,T[i],T[i+1],.024f-.003f*i,.02f-.003f*i),HIP,f2,SKIN,.01f);U(ell(p,v(.045f,.69f,-.4f),v(.03f,.05f,.03f))-fr,HIP,f2,FUR,.01f);}
 {V q=arm(p,v(.15f,.7f,.01f));U(cap(q,v(0,0,0),v(0,-.23f,0),.052f,.034f)-fr,A,f,FUR,.04f);U(cap(q,v(0,-.23f,0),v(0,-.44f,.01f),.036f,.025f)-fr*.5f,E,f,FUR,.015f);hand(q,-.44f,1.05f,E,sk,SKIN,1,0xb8ad8c);}
 V h=sub(p,v(0,.78f,.09f));V b=v(fabsf(h.x),h.y,h.z);U(cap(h,v(0,-.05f,-.04f),v(0,.06f,0),.07f,.075f)-fr,HEAD,f,FUR,.04f);U(ell(h,v(0,.12f,.02f),v(.118f,.108f,.115f)),HEAD,sk,SKIN,.02f);U(ell(h,v(0,.045f,.07f),v(.092f,.055f,.085f)),HEAD,sk,SKIN,.04f);U(cap(b,v(0,.155f,.125f),v(.075f,.175f,.095f),.022f,.018f),HEAD,sk,SKIN,.02f);U(cap(h,v(0,.125f,.13f),v(0,.075f,.225f),.02f,.03f),HEAD,0x7b4b36,SKIN,.02f);U(cap(h,v(0,.075f,.225f),v(0,.045f,.235f),.024f,.016f),HEAD,0x7b4b36,SKIN,.015f);
 CUT(ell(b,v(.047f,.128f,.142f),v(.027f,.02f,.026f)),.012f);PAINT(ell(b,v(.047f,.128f,.135f),v(.03f,.022f,.03f)),0x130b08,SKIN);{V m=h;m.y-=.028f+b.x*b.x*5;CUT(ell(m,v(0,0,.15f),v(.078f,.02f,.05f)),.008f);PAINT(ell(m,v(0,0,.13f),v(.082f,.024f,.06f)),0x240a08,SKIN);for(int i=-3;i<4;i++)U(cap(m,v(i*.02f,(i&1)?.018f:-.018f,.142f-fabsf(i)*.007f),v(i*.02f,(i&1)?-.008f:.008f,.148f-fabsf(i)*.007f),.01f,.005f),HEAD,0xc4ba96,BONE,0);}
 {V e=sub(b,v(.105f,.13f,0));e=rz(e,-.5f);float d=ell(e,v(.13f,0,-.01f),v(.15f,.055f,.028f));U(d,HEAD,sk,SKIN,.025f);CUT(ell(e,v(.13f,.0f,.022f),v(.115f,.036f,.02f)),.01f);}
 U(cap(b,v(.055f,.2f,.035f),v(.095f,.285f,.02f),.026f,.019f),HEAD,0x8c8164,BONE,.012f);U(cap(b,v(.095f,.285f,.02f),v(.075f,.37f,.05f),.019f,.007f),HEAD,0x8c8164,BONE,.008f);U(ell(h,v(0,.2f,-.03f),v(.075f,.045f,.1f))-fr*1.6f,HEAD,f2,FUR,.02f);STAIN(N(p,14)>.5f?-.001f:1,0x3f2c21,FUR);CUT(p.y,0);
}
static void lamia(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0x8fa595,sc=0x1f4b40,dr=0x173b3c,gold=0x84642f;
 V z=v(p.x,p.y,p.z/.78f);U(cap(z,v(0,1.02f,0),v(0,1.14f,0),.105f,.088f)*.85f,BODY,sk,SKIN,0);U(cap(z,v(0,1.14f,0),v(0,1.32f,0),.09f,.125f)*.85f,BODY,sk,SKIN,.03f);U(cap(a,v(0,1.39f,-.005f),v(.13f,1.395f,-.008f),.045f,.04f),BODY,sk,SKIN,.045f);U(ell(a,v(.06f,1.275f,.075f),v(.062f,.062f,.055f)),BODY,dr,CLOTH,.022f);
 PAINT(mx(1.2f+.03f*sinf(p.x*30)-p.y,p.y-1.33f+.25f*(ax-.06f)*(ax-.06f)*10),dr,CLOTH);{float r=len(v(p.x,0,p.z/.78f));U(mx(fabsf(p.y-1.0f+.04f*cosf(atan2f(p.x,p.z)))-.022f,r-.132f)*.8f,BODY,gold,METAL,.004f);}
 {float r=len(v(p.x,0,p.z)),th=atan2f(p.z,p.x),t=cl((1.0f-p.y)/.55f,0,1),R=mix(.125f,.25f,t)+.022f*t*sinf(th*9);skirtT=0;U(mx(fabsf(r-R)-.013f,mx(p.y-1.01f,.52f+.1f*tri(th*1.1f)-p.y))*.6f,HIP,dr,CLOTH,.01f);}
 {V T[9]={{0,.98f,0},{0,.62f,.05f},{0,.27f,0},{.05f,.135f,-.3f},{.3f,.12f,-.62f},{.2f,.1f,-.98f},{-.12f,.085f,-1.2f},{-.42f,.07f,-1.1f},{-.5f,.05f,-.86f}};float R[9]={.118f,.148f,.145f,.13f,.112f,.09f,.066f,.042f,.014f};int B[8]={HIP,HIP,X1,X1,X2,X2,X3,X3};for(int i=0;i<8;i++){float d=cap(p,T[i],T[i+1],R[i],R[i+1]);U(d,B[i],sc,SCALE,i?.05f:.02f);}PAINT(mx(p.y-.045f,.2f-len(v(p.x,0,p.z-1))),0x8a9a72,SCALE);PAINT(N(v(p.x,p.y*.5f,p.z),13)>.25f?mx(p.y-.9f,.03f-p.y):1,0x31705a,SCALE);}
 {V q=arm(p,v(.15f,1.385f,-.005f));U(cap(q,v(0,0,0),v(0,-.27f,0),.041f,.031f),A,sk,SKIN,.03f);U(cap(q,v(0,-.27f,0),v(0,-.52f,.006f),.032f,.021f),E,sk,SKIN,.015f);U(mx(len(v(q.x,0,q.z))-.036f,fabsf(q.y+.45f)-.03f),E,gold,METAL,.004f);hand(q,-.525f,.98f,E,sk,SKIN,1,0x26231d);}
 U(cap(p,v(0,1.4f,-.008f),v(0,1.56f,.002f),.038f,.036f),HEAD,sk,SKIN,.03f);U(mx(fabsf(len(v(p.x,0,p.z-.012f))-.062f)-.014f,fabsf(p.y-1.425f+p.z*.25f)-.013f),BODY,gold,METAL,.004f);U(ell(p,v(0,1.665f,0),v(.068f,.09f,.082f)),HEAD,0xa3b6a5,SKIN,.02f);U(ell(p,v(0,1.6f,.03f),v(.042f,.045f,.05f)),HEAD,0xa3b6a5,SKIN,.035f);U(ell(a,v(.038f,1.64f,.055f),v(.022f,.016f,.022f)),HEAD,0xa3b6a5,SKIN,.02f);U(cap(p,v(0,1.67f,.075f),v(0,1.632f,.093f),.0075f,.0095f),HEAD,0xa3b6a5,SKIN,.012f);CUT(ell(a,v(.028f,1.66f,.086f),v(.018f,.012f,.014f)),.01f);PAINT(ell(a,v(.028f,1.66f,.08f),v(.022f,.016f,.03f)),0x141b17,SKIN);U(cap(a,v(0,1.605f,.079f),v(.017f,1.606f,.073f),.0085f,.006f),HEAD,0x4b1320,SKIN,.005f);
 {float th=atan2f(p.x,-p.z);float st=.009f*sinf(th*15+p.y*11+2*N(p,5));U(mx(ell(p,v(0,1.685f,-.018f),v(.084f,.092f,.092f))-st,mx(p.z-.045f-.5f*(p.y-1.7f),-1)),HEAD,0x14100e,FUR,.006f);U(cap(a,v(.055f,1.66f,-.05f),v(.12f,1.2f,-.12f),.045f,.036f)-st,HEAD,0x14100e,FUR,.03f);U(cap(p,v(0,1.66f,-.07f),v(0,1.05f,-.15f),.06f,.045f)-st,HEAD,0x14100e,FUR,.04f);U(cap(a,v(.072f,1.65f,.01f),v(.1f,1.3f,.085f),.02f,.012f)-st*.5f,HEAD,0x14100e,FUR,.015f);}
 CUT(p.y-.0f,0);
}
static void haros(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int A=SD(p,AL,AR),E=SD(p,EL,ER);const int rb=0x17181b,rb2=0x1f2126,bn=0x8b8672;
 {float t=cl((1.35f-p.y)/1.35f,0,1),r=len(v(p.x,0,p.z/.85f)),th=atan2f(p.z,p.x),w=th*11+1.3f*sinf(p.y*3+th*2);float R=mix(.2f,.62f,powf(t,1.25f))+.055f*powf(t,.7f)*sinf(w)+.025f*t*sinf(th*23+p.y*2);float hem=.03f+.09f*(1+tri(th*2.1f))+.05f*N(v(th*4,0,0),2);U(mx((r-R)*.55f,mx(p.y-1.36f,(hem-p.y)*.7f)),HIP,rb,CLOTH,0);CUT(mx((r-R+.06f)*.55f,p.y-.55f),.01f);}
 {V z=v(p.x,p.y,p.z/.72f);U(cap(z,v(0,1.2f,0),v(0,1.45f,0),.17f,.215f)*.8f,BODY,rb2,CLOTH,.06f);U(cap(a,v(0,1.55f,-.02f),v(.2f,1.54f,-.02f),.085f,.075f),BODY,rb2,CLOTH,.06f);}
 // μανδύας με κουρελιασμένες άκρες
 {float r=len(v(p.x*.82f,0,p.z)),th=atan2f(p.x,p.z),t=cl((1.66f-p.y)/.6f,0,1),R=mix(.12f,.33f,powf(t,.6f))+.022f*t*sinf(th*10+p.y*6);float o=fabsf(th)<.5f?.35f:0;float d=mx(fabsf(r-R)-.016f,mx(p.y-1.66f,1.2f+.12f*tri(th*1.75f)+.05f*N(v(th*6,0,0),2)+o-p.y))*.6f;U(d,BODY,0x24262b,CLOTH,.03f);}
 {float r=len(v(p.x,0,p.z/.8f));float c=fabsf(p.y-1.18f+.05f*cosf(atan2f(p.x,p.z)));U(mx(c-.024f,r-.235f-.01f*sinf(atan2f(p.x,p.z)*26))*.75f,BODY,0x5d5232,METAL,.004f);}
 {V q=arm(p,v(.24f,1.53f,-.02f));float t=cl(-q.y/.6f,0,1),th=atan2f(q.z,q.x),r=len(v(q.x,0,q.z)),R=.078f+.125f*t*t+.016f*t*sinf(th*6+q.y*7);float d=mx(r-R,mx(-.6f-.07f*tri(th*1.4f)-q.y,q.y-.02f))*.65f;U(mn(d,len(q)-.078f),A,rb2,CLOTH,.04f);if(rec){L[np].d=d+.11f*(1-ss(.45f,.85f,t));L[np].b=E;L[np].c=rb2;L[np].m=CLOTH;np++;}CUT(mx(r-R+.028f,mx(-.8f-q.y,q.y+.36f)),.006f);U(cap(q,v(.008f,-.3f,.012f),v(.004f,-.66f,.014f),.02f,.018f),E,bn,BONE,0);U(cap(q,v(-.008f,-.3f,-.016f),v(-.004f,-.66f,-.01f),.017f,.015f),E,bn,BONE,0);hand(q,-.67f,1.3f,E,bn,BONE,0,0);}
 V h=sub(p,v(0,1.64f,.02f));V b=v(fabsf(h.x),h.y,h.z);U(cap(h,v(0,-.12f,-.02f),v(0,.06f,0),.04f,.038f),HEAD,bn,BONE,.01f);U(ell(h,v(0,.175f,.015f),v(.083f,.096f,.1f)),HEAD,bn,BONE,.01f);U(ell(h,v(0,.07f,.065f),v(.05f,.045f,.05f)),HEAD,bn,BONE,.03f);U(ell(b,v(.06f,.115f,.075f),v(.026f,.014f,.034f)),HEAD,bn,BONE,.015f);U(cap(b,v(.0f,.182f,.105f),v(.055f,.185f,.085f),.015f,.012f),HEAD,bn,BONE,.015f);CUT(ell(b,v(.036f,.15f,.118f),v(.026f,.024f,.036f)),.008f);CUT(ell(h,v(0,.108f,.125f),v(.013f,.021f,.03f)),.006f);PAINT(ell(b,v(.036f,.15f,.105f),v(.028f,.026f,.04f)),0x050506,BONE);PAINT(ell(h,v(0,.108f,.115f),v(.015f,.022f,.03f)),0x070606,BONE);
 U(cap(b,v(0,.02f,.1f),v(.05f,.05f,.03f),.018f,.018f),HEAD,bn,BONE,.01f);{float s=mx(fabsf(h.y-.056f)-.02f,.085f-h.z);PAINT(mx(s,fabsf(tri(h.x*38)+1)-.38f),0x0d0c0a,BONE);PAINT(mx(fabsf(h.y-.055f)-.005f,.08f-h.z),0x0a0908,BONE);}
 {V q=rx(sub(h,v(0,.16f,-.025f)),.12f);float th=atan2f(q.x,-q.z);float d=ell(q,v(0,.0f,.012f),v(.142f,.195f,.205f))-.008f*sinf(q.y*28+fabsf(q.x)*18);d=mx(fabsf(d)-.013f,-.17f-q.y);V o=sub(q,v(0,-.05f,.235f));float open=ell(o,v(0,0,0),v(.1f,.165f,.105f));d=mx(d*.8f,-open);U(d,HEAD,rb2,CLOTH,0);U(cap(q,v(0,.14f,-.08f),v(0,.07f,-.29f),.07f,.018f)-.006f*sinf(th*6),HEAD,rb2,CLOTH,.05f);U(cap(a,v(.09f,1.6f,.05f),v(.17f,1.56f,-.02f),.05f,.05f),BODY,rb2,CLOTH,.04f);}
}
#ifdef KHANI
#include "folkfn.c"
static void fa(V p){VAR=7;folk(p);}static void ff(V p){VAR=8;folk(p);}static void fp(V p){VAR=9;folk(p);}
#include "makris.c"
#endif
#ifdef DYO
#include "dyo.c"
#endif
#ifdef MPAR
#include "mparouti.c"
#endif
#ifdef ZYG
#include "zygos.c"
#ifdef ZYG2
#include "zygos2.c"
#endif
#endif
#ifdef MATH
#include "mathites.c"
#endif
#ifndef FINE
#define FINE .52f
#endif
static void (*F)(V);static float ev(V p){D=1e3;F(p);return D;}
int main(int c,char**g){
#ifdef SET
 SET
#else
 const int NM=7;const char*nm="kvclxKX";void(*fs[])(V)={hero,vryk,kali,lamia,haros,hero,haros};float st[]={.0172f,.0205f,.0178f,.0205f,.0225f,.0066f,.0100f};V lo[]={{-.8f,-.04f,-.62f},{-.95f,-.04f,-.4f},{-.75f,-.04f,-.55f},{-.8f,-.04f,-1.35f},{-1.05f,-.04f,-.72f},{-.24f,1.487f,-.26f},{-.3f,1.60f,-.42f}},hi[]={{.8f,1.575f,.55f},{.95f,1.86f,.42f},{.75f,1.22f,.5f},{.8f,1.86f,.4f},{1.05f,1.70f,.72f},{.24f,1.98f,.22f},{.3f,2.1f,.34f}};
#endif
 for(int m=0;m<NM;m++){F=fs[m];float s=st[m]*(st[m]<.0095f?.42f:FINE);if(c>1&&!strchr(g[1],nm[m]))continue;int nx=(hi[m].x-lo[m].x)/s,ny=(hi[m].y-lo[m].y)/s,nz=(hi[m].z-lo[m].z)/s;float*d=malloc(4L*nx*ny*nz);int*id=malloc(4L*nx*ny*nz);
#define I(x,y,z) ((long)(z)*ny*nx+(y)*nx+(x))
 rec=0;for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){d[I(x,y,z)]=ev(v(lo[m].x+x*s,lo[m].y+y*s,lo[m].z+z*s));id[I(x,y,z)]=-1;}
 int nv=0,ni=0;V*P=malloc(sizeof(V)*900000);int*T=malloc(4L*6000000);
 for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){float q[8];int ms=0;for(int i=0;i<8;i++){q[i]=d[I(x+(i&1),y+(i>>1&1),z+(i>>2))];if(q[i]<0)ms|=1<<i;}if(!ms||ms==255)continue;float sx=0,sy=0,sz=0;int n=0;for(int i=0;i<8;i++)for(int b=0;b<3;b++){int j=i|1<<b;if(j==i)continue;if((q[i]<0)==(q[j]<0))continue;float t=q[i]/(q[i]-q[j]);sx+=(i&1)+(b==0?t:0);sy+=(i>>1&1)+(b==1?t:0);sz+=(i>>2)+(b==2?t:0);n++;}id[I(x,y,z)]=nv;P[nv++]=v(lo[m].x+(x+sx/n)*s,lo[m].y+(y+sy/n)*s,lo[m].z+(z+sz/n)*s);}
 for(int z=1;z<nz-1;z++)for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){float a=d[I(x,y,z)];int e[3]={(int)(d[I(x+1,y,z)]<0),(int)(d[I(x,y+1,z)]<0),(int)(d[I(x,y,z+1)]<0)};int in=a<0;for(int b=0;b<3;b++){if(e[b]==in)continue;int A,B,C,E;if(b==0){A=id[I(x,y-1,z-1)];B=id[I(x,y,z-1)];C=id[I(x,y,z)];E=id[I(x,y-1,z)];}else if(b==1){A=id[I(x-1,y,z-1)];B=id[I(x-1,y,z)];C=id[I(x,y,z)];E=id[I(x,y,z-1)];}else{A=id[I(x-1,y-1,z)];B=id[I(x,y-1,z)];C=id[I(x,y,z)];E=id[I(x-1,y,z)];}if(A<0||B<0||C<0||E<0)continue;int o[6]={A,B,C,A,C,E};if(!in){o[1]=C;o[2]=B;o[4]=E;o[5]=C;}memcpy(T+ni,o,24);ni+=6;}}
 char fn[32];sprintf(fn,"%c.raw",nm[m]);FILE*f=fopen(fn,"wb");float hd[6]={lo[m].x,lo[m].y,lo[m].z,hi[m].x,hi[m].y,hi[m].z};fwrite(&nv,4,1,f);fwrite(&ni,4,1,f);fwrite(hd,4,6,f);
 unsigned char*O=malloc(nv*12);unsigned short*Q=malloc(nv*6);
 for(int i=0;i<nv;i++){V p=P[i];float h=s*.45f;V n;for(int it=0;it<2;it++){rec=0;n=v(ev(v(p.x+h,p.y,p.z))-ev(v(p.x-h,p.y,p.z)),ev(v(p.x,p.y+h,p.z))-ev(v(p.x,p.y-h,p.z)),ev(v(p.x,p.y,p.z+h))-ev(v(p.x,p.y,p.z-h)));float l=len(n)+1e-9f;if(!it){float e=cl(ev(p)/(l/(2*h)),-s*.4f,s*.4f);p.x-=n.x/l*e;p.y-=n.y/l*e;p.z-=n.z/l*e;}else n=v(n.x/l,n.y/l,n.z/l);}
  float ao=0,w=1,ws=0;for(int j=1;j<6;j++){float t=.014f*j*j;ao+=w*cl(ev(v(p.x+n.x*t,p.y+n.y*t,p.z+n.z*t))/t,0,1);ws+=w;w*=.8f;}ao=ao/ws;
  np=npt=0;rec=1;skirtT=0;ev(p);rec=0;float bw[16]={0},cr=0,cgr=0,cb=0,cw=0,bd=1e9;int mt=0;for(int j=0;j<np;j++)if(L[j].d<bd){bd=L[j].d;mt=L[j].m;}
  for(int j=0;j<np;j++){float e=L[j].d-bd,W=expf(-e*70);int b=L[j].b;if(b==100){float lw=.62f*skirtT*ss(0,.13f,fabsf(p.x));bw[HIP]+=W*(1-lw);bw[p.x>0?LL:LR]+=W*lw;}else bw[b]+=W;float K=expf(-e*800);cr+=K*(L[j].c>>16);cgr+=K*(L[j].c>>8&255);cb+=K*(L[j].c&255);cw+=K;}
  cr/=cw;cgr/=cw;cb/=cw;for(int j=0;j<npt;j++)if(PT[j].d<.0016f){float k=1-ss(-.0016f,.0016f,PT[j].d);cr=mix(cr,PT[j].c>>16,k);cgr=mix(cgr,PT[j].c>>8&255,k);cb=mix(cb,PT[j].c&255,k);if(k>.5f)mt=PT[j].m;}
  int b0=0,b1=0;for(int j=1;j<16;j++)if(bw[j]>bw[b0])b0=j;b1=b0?0:1;for(int j=0;j<16;j++)if(j!=b0&&bw[j]>bw[b1])b1=j;float wt=bw[b0]/(bw[b0]+bw[b1]);
  Q[i*3]=(p.x-hd[0])/(hd[3]-hd[0])*65535;Q[i*3+1]=cl((p.y-hd[1])/(hd[4]-hd[1]),0,1)*65535;Q[i*3+2]=(p.z-hd[2])/(hd[5]-hd[2])*65535;float vr=1+.07f*N(p,6);unsigned char*o=O+i*12;o[0]=(signed char)(n.x*127);o[1]=(signed char)(n.y*127);o[2]=(signed char)(n.z*127);o[3]=cl(ao,0,1)*255;o[4]=cl(cr*vr,0,255);o[5]=cl(cgr*vr,0,255);o[6]=cl(cb*vr,0,255);o[7]=mt;o[8]=b0;o[9]=b1;o[10]=wt*255;o[11]=0;}
 fwrite(Q,6,nv,f);fwrite(O,12,nv,f);fwrite(T,4,ni,f);fclose(f);printf("%c verts %d tris %d\n",nm[m],nv,ni/3);}
}
