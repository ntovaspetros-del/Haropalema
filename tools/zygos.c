// Ο Ζυγός. β ληστής (και με καριοφίλι, και δαιμονισμένος), σ ο Στραβο-Λιάς, ν ο Νικόλας ο αγγελιοφόρος, τ ο Μήτρος ο τσοπάνης, υ βρυκόλακας του βουνού, γ αγριόσκυλο
static TL int ZW;
static void vounisios(V p){int q=ZW;float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);
 const int skn[]={0x9a6c4a,0x8d6244,0xa9785a,0xa07152},har[]={0x1b1410,0x221a15,0x3a2618,0x9b958a},shr[]={0x9d937c,0xa79c84,0xb9ae96,0xaea48b},vst[]={0x3b2a1f,0x4a1a17,0x26364a,0x4a4034},sk=skn[q],ha=har[q],sh=shr[q],vs=vst[q],blk=0x15110f;
 const float wd[]={1.06f,1.20f,.95f,1.02f};float w=wd[q],tb=atan2f(p.x,p.z),r=len(v(p.x,0,p.z/.76f));V z=v(p.x,p.y,p.z/.76f);float bel=q==1?1.10f:1;
 // κορμός και ανοιχτό πουκάμισο
 U(cap(z,v(0,1.02f,0),v(0,1.15f,0),.143f*w*bel,.143f*w*bel)*.8f,BODY,sh,CLOTH,0);U(cap(z,v(0,1.17f,0),v(0,1.34f,-.01f),.143f*w,.161f*w)*.8f,BODY,sh,CLOTH,.03f);U(cap(a,v(0,1.413f,-.01f),v(.146f*w,1.42f,-.012f),.061f,.056f),BODY,sh,CLOTH,.05f);
 {float o=.020f+.05f*ss(1.24f,1.44f,p.y);PAINT(mx(mx(ax-o,-p.z),mx(1.25f-p.y,p.y-1.47f)),sk,SKIN);}
 // γιλέκο, ανοιχτό μπροστά
 {float R=.163f*w+.012f*ss(1.1f,1.3f,p.y),op=.42f+.10f*sinf(p.y*9);U(mx(mx(fabsf(r-R)-.012f,(op-fabsf(tb))*r),mx(p.y-1.45f,1.085f-p.y))*.7f,BODY,vs,q==0?LEATHER:CLOTH,.008f);if(q==1||q==2)PAINT(mx(mx(fabsf(fabsf(tb)-op-.10f)-.045f,.13f-r),mx(p.y-1.43f,1.11f-p.y)),q==1?0x9a7a38:0x7d3030,CLOTH);}
 // ζωνάρι και σελάχι
 {int bc[]={0x5a2320,0x2a1a14,0x6a2a22,0x4c3823};U(mx(fabsf(p.y-1.068f)-.046f,r-.160f*w*bel-.005f*sinf(p.y*140+tb*2))*.8f,BODY,bc[q],CLOTH,.008f);if(q<2){U(mx(mx(fabsf(p.y-1.07f)-.040f,r-.178f*w*bel),.04f-p.z)*.8f,BODY,0x4a2a16,LEATHER,.005f);for(int i=0;i<(q?2:1);i++){V g=v((i?-1:1)*p.x-.03f,p.y-1.11f,p.z-.158f*w);U(cap(g,v(.05f,-.03f,0),v(-.05f,.06f,.012f),.017f,.015f),BODY,0x3a2012,LEATHER,0);U(ell(g,v(-.06f,.075f,.014f),v(.022f,.020f,.020f)),BODY,0x9a8a5a,METAL,0);U(cap(g,v(-.02f,-.03f,.004f),v(.08f,.07f,.006f),.012f,.011f),BODY,0x85817a,METAL,0);}}}
 // κάτω: φουστανέλα λερωμένη, ή βράκα στον τσοπάνη
 if(q!=3){float t=cl((1.05f-p.y)/.44f,0,1),r2=len(v(p.x,0,p.z)),th=atan2f(p.z,p.x),R=mix(.146f*w,.345f*(q==2?.92f:1),powf(t,.8f)),wv=tb*24/6.2832f+.3f*sinf(tb*5);R+=.026f*(.25f+t)*tri(wv)*ss(0,.25f,t);skirtT=t;float hem=(q==2?.63f:.585f)+.03f*N(v(tb*3,q,0),2)+.008f*sinf(tb*9);U(mx((r2-R)*.62f,mx(p.y-1.05f,hem-p.y)),100,q==2?0xb4a98f:0x8f8468,CLOTH,.01f);PAINT(mx(fabsf(tri(wv)+1)-.35f,mx(p.y-1.02f,.17f-r2)),0x655b45,CLOTH);STAIN(mx(N(v(p.x,p.y,p.z),7)>.38f?-.01f:.02f,mx(p.y-.86f,.2f-r2)),q==2?0x7a4a34:0x6b5a40,CLOTH);CUT(mx((r2-R+.062f)*.6f,p.y-.84f),.01f);(void)th;}
 else{U(ell(a,v(.092f,.77f,0),v(.122f,.265f,.138f))*.85f-.007f*sinf(atan2f(a.z,a.x-.09f)*8+p.y*4),l,0x2f2b27,CLOTH,.04f);U(ell(p,v(0,.93f,0),v(.152f,.115f,.127f)),HIP,0x2f2b27,CLOTH,.05f);}
 U(cap(a,v(.095f,.95f,0),v(.095f,.52f,.006f),.081f,.058f),l,q==3?0x2f2b27:0x8d836b,CLOTH,.02f);U(cap(a,v(.095f,.52f,.006f),v(.095f,.10f,-.012f),.053f,.036f),k,q==2?0xa79c84:0x6d6049,CLOTH,.02f);U(ell(a,v(.097f,.38f,-.024f),v(.048f,.115f,.049f)),k,q==2?0xa79c84:0x6d6049,CLOTH,.03f);for(int i=0;i<4;i++)PAINT(mx(fabsf(p.y-.16f-i*.075f+.3f*(a.x-.095f)*(i&1?1:-1))-.007f,p.y-.46f),0x2c1c13,LEATHER);
 U(cap(a,v(.096f,.045f,-.05f),v(.101f,.040f,.120f),.042f,.043f),k,0x3a2215,LEATHER,.02f);U(cap(a,v(.1f,.046f,.13f),v(.1f,.080f,.175f),.030f,.013f),k,0x3a2215,LEATHER,.02f);
 // χέρια
 {V s=arm(p,v(.168f*mix(1,w,.7f),1.418f,-.012f));float t=cl(-s.y/.46f,0,1),th=atan2f(s.z,s.x),R=.057f+.030f*t*t+.005f*sinf(th*5+s.y*14),end=q==0?-.36f:-.45f;float d=mx(len(v(s.x,0,s.z))-R,mx(end-s.y-.01f*sinf(th*4),s.y-.01f))*.78f;U(mn(d,len(s)-.058f),A,sh,CLOTH,.03f);if(rec){L[np].d=d+.09f*(1-ss(.5f,.9f,t));L[np].b=E;L[np].c=sh;L[np].m=CLOTH;np++;}CUT(mx(len(v(s.x,0,s.z))-R+.026f,mx(-.52f-s.y,s.y+.33f)),.005f);
  U(cap(s,v(0,-.26f,0),v(0,-.40f,.004f),.044f,.042f),E,sk,SKIN,.004f);U(cap(s,v(0,-.40f,.004f),v(0,-.555f,.006f),.042f,.029f),E,sk,SKIN,.01f);hand(s,-.562f,q==1?1.08f:1.f,E,sk,SKIN,0,0);if(q!=3){U(ell(s,v(.01f,-.04f,0),v(.072f,.066f,.072f)),A,vs,q==0?LEATHER:CLOTH,.012f);}if(q==2&&p.x>0)STAIN(mx(fabsf(s.y+.36f)-.05f,N(s,30)*.02f+.002f),0x7d1a1c,CLOTH);}
 // κάπες: γίδινη στον Λιά, τσοπάνικη στον Μήτρο
 if(q==1||q==3){float t=cl((1.45f-p.y)/.9f,0,1),r3=len(v(p.x,0,p.z)),b=atan2f(p.x,-p.z),R=mix(.182f*w,q==3?.40f:.36f,powf(t,.75f))+.022f*t*sinf(b*8+.8f*sinf(p.y*5))+.009f*N(p,38),wo=(q==3?1.95f:1.45f)-.1f*t;float d=mx(fabsf(r3-R)-.015f,mx((fabsf(b)-wo)*r3,mx(p.y-1.455f,(q==3?.34f:.62f)+.05f*tri(b*3.1f)+.02f*N(p,24)-p.y)))*.6f;skirtT=0;U(d,p.y>1.02f?BODY:HIP,q==3?0x5f564a:0x2a211b,FUR,0);U(cap(a,v(0,1.468f,-.078f),v(.15f*w,1.462f,-.02f),.040f,.032f)-.012f*N(p,45),BODY,q==3?0x6d6356:0x3a2e24,FUR,.02f);}
 // κεφάλι
 YNG=q==2;face(p,sk,ha,0x80503c,q==1?.55f:q==2?.35f:q==3?.4f:.2f);YNG=0;float ta=atan2f(p.x,-p.z),n=.007f*sinf(ta*24+p.y*18);
 U(mx(ell(p,v(0,1.697f,-.021f),v(.091f,.101f,.098f))-n,mx(p.z-.030f,1.60f-p.y)),HEAD,ha,FUR,.006f);
 if(q!=3)U(cap(p,v(0,1.65f,-.085f),v(0,q==1?1.46f:1.52f,-.112f),.050f,.030f)-n,q==1?BODY:HEAD,ha,FUR,.03f);
 if(q==0||q==1){U(ell(p,v(0,1.596f,.048f),v(.061f,.050f,.056f))-n*.8f-.005f*N(p,60),HEAD,ha,FUR,.010f);U(ell(a,v(.060f,1.640f,.022f),v(.017f,.042f,.030f))-n*.5f,HEAD,ha,FUR,.012f);if(q==1)U(cap(p,v(0,1.565f,.082f),v(.01f,1.47f,.105f),.036f,.012f)-n,HEAD,ha,FUR,.012f);PAINT(mx(ell(p,v(0,1.612f,.108f),v(.018f,.005f,.02f)),-1),0x6d4034,SKIN);}
 if(q==3){U(ell(p,v(0,1.592f,.050f),v(.062f,.058f,.056f))-n-.005f*N(p,60),HEAD,ha,FUR,.010f);U(ell(a,v(.060f,1.640f,.024f),v(.018f,.044f,.030f))-n*.5f,HEAD,ha,FUR,.012f);U(cap(p,v(0,1.565f,.084f),v(0,1.49f,.096f),.040f,.018f)-n,HEAD,ha,FUR,.014f);PAINT(mx(ell(p,v(0,1.612f,.108f),v(.018f,.005f,.02f)),-1),0x6d4034,SKIN);}
 if(q!=2){U(cap(a,v(.004f,1.634f,.106f),v(.046f,1.621f,.087f),.0155f,.0115f),HEAD,ha,FUR,.004f);U(cap(a,v(.046f,1.621f,.087f),v(.080f,q==1?1.640f:1.612f,.058f),.0115f,.005f),HEAD,ha,FUR,.004f);U(cap(a,v(.013f,1.720f,.091f),v(.054f,1.722f,.068f),.0105f,.0075f),HEAD,ha,FUR,.003f);}
 else{U(cap(a,v(.004f,1.632f,.104f),v(.034f,1.625f,.092f),.0065f,.0045f),HEAD,ha,FUR,.003f);STAIN(mx(ell(p,v(-.035f,1.735f,.085f),v(.028f,.008f,.03f))+.008f*N(p,70),-1),0x6d1c1a,SKIN);}
 if(q==1){ // μάτι δεμένο με πανί, σημάδι ως το μάγουλο. Αριστερό του: +x
  V e=sub(p,v(.032f,1.690f,.078f));U(ell(e,v(0,0,0),v(.026f,.022f,.014f)),HEAD,0x17120f,LEATHER,.002f);float yb=1.690f+(p.x-.032f)*-.30f+(p.z<0?.02f:0);U(mx(fabsf(p.y-yb-.004f)-.0065f,ell(p,v(0,1.697f,-.012f),v(.0935f,.106f,.108f))),HEAD,0x17120f,LEATHER,.002f);PAINT(mx(fabsf(p.x-.050f-.25f*(1.66f-p.y))-.0035f,mx(fabsf(p.y-1.645f)-.030f,-p.z)),0x5e2a22,SKIN);}
 // μαντίλι, φέσι, σκούφος
 if(q==0){U(mx(ell(p,v(0,1.728f,-.014f),v(.100f,.090f,.107f))-.004f*sinf(p.y*90+ta*3),1.735f+.10f*p.z-p.y),HEAD,0x3a1a18,CLOTH,.004f);U(mx(fabsf(p.y-1.740f-.10f*p.z)-.018f,ell(p,v(0,1.735f,-.012f),v(.105f,.10f,.112f))),HEAD,0x4c2320,CLOTH,.006f);U(len(sub(p,v(-.070f,1.735f,-.085f)))-.022f,HEAD,0x4c2320,CLOTH,.008f);U(cap(p,v(-.075f,1.73f,-.09f),v(-.105f,1.60f,-.125f),.015f,.020f),HEAD,0x3a1a18,CLOTH,.006f);}
 if(q==1||q==2){V h=rz(rx(sub(p,v(q==1?.012f:-.010f,1.768f,-.016f)),-.16f),q==1?.10f:-.10f);float R=mix(.090f,.072f,cl(h.y/.10f,0,1));U(mx(len(v(h.x,0,h.z))-R,mx(-.012f-h.y,h.y-.095f))-.004f,HEAD,q==1?0x3f1012:0x6d1a1b,CLOTH,0);U(cap(h,v(0,.098f,0),v(-.05f,.085f,-.05f),.006f,.006f),HEAD,blk,FUR,0);U(cap(h,v(-.05f,.085f,-.05f),v(-.062f,-.04f,-.095f),.009f,.018f)-.002f*sinf(p.y*200),HEAD,blk,FUR,.004f);}
 if(q==3){V h=rx(sub(p,v(0,1.752f,-.014f)),-.10f);U(mx(ell(h,v(0,-.01f,0),v(.102f,.112f,.108f))-.006f*N(p,55),-h.y-.012f),HEAD,0x2b2520,FUR,.003f);U(mx(fabsf(h.y-.002f)-.020f,ell(h,v(0,0,0),v(.108f,.2f,.113f))),HEAD,0x3a332b,FUR,.005f);}
 CUT(p.y,0);
}
static void z0(V p){ZW=0;vounisios(p);}static void z1(V p){ZW=1;vounisios(p);}static void z2(V p){ZW=2;vounisios(p);}static void z3(V p){ZW=3;vounisios(p);}
// ο βρυκόλακας του βουνού: πρησμένος, σαβανωμένος, με χώμα και ρίζες πάνω του
static void vounov(V p){vryk(p);float ax=fabsf(p.x);V a=v(ax,p.y,p.z);const int sk=0x5d5f56,sh=0x8d8570;
 U(ell(p,v(0,1.20f,.03f),v(.175f,.20f,.150f))-.006f*N(p,14),BODY,sk,SKIN,.05f);U(ell(a,v(.15f,1.40f,-.01f),v(.085f,.075f,.085f)),BODY,sk,SKIN,.04f);U(cap(p,v(0,1.40f,-.07f),v(0,1.20f,-.11f),.10f,.09f),BODY,sk,SKIN,.05f);
 {float r=len(v(p.x*.86f,0,p.z)),th=atan2f(p.x,p.z),t=cl((1.50f-p.y)/.75f,0,1),R=mix(.165f,.245f,t)+.012f*sinf(th*8+p.y*6),h=.84f+.13f*tri(th*1.4f+.2f)+.07f*N(v(th*4,2,0),2);float d=mx(mx(fabsf(r-R)-.013f,-(p.x*.9f+p.y-1.22f)-.06f*tri(p.x*7)),mx(p.y-1.50f,h-p.y))*.6f;U(d,BODY,sh,CLOTH,.012f);STAIN(mx(N(p,8)>.15f?-.01f:.02f,mx(d-.02f,-1)),0x5b4a35,CLOTH);}
 for(int i=0;i<5;i++){float y=1.02f+i*.085f;U(cap(p,v(-.15f+.02f*(i&1),y,.13f),v(.13f,y+.05f*((i&1)?1:-1),.15f),.0075f,.0065f)-.002f*N(p,40),BODY,0x33261a,FUR,.004f);}
 U(cap(p,v(.05f,1.40f,.13f),v(.02f,1.60f,.215f),.010f,.006f),BODY,0x33261a,FUR,.006f);}
// αγριόσκυλο: ψηλά πόδια, πλευρά που φαίνονται, κομμένο αυτί
static TL int FOX;
static void skylos(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),f=SD(p,X1,X2);const int fu=FOX?0xa8521f:0x5a4a38,fd=FOX?0x4a2413:0x33291f,lt=FOX?0xd8c6a6:0x7d6b52;float n=(FOX?.6f:1)*(.007f*N(p,38)+.005f*N(p,75)),hk=(FOX?0:.014f)*ss(.60f,.72f,p.y)*(1+tri(p.z*26))*.5f;
 U(ell(p,v(0,.565f,.17f),v(.105f,.150f,.200f))-n,BODY,fu,FUR,0);U(ell(p,v(0,.595f,-.06f),v(.082f,.100f,.200f))-n+.004f*sinf(p.z*70)*ss(.03f,.07f,ax),BODY,fu,FUR,.06f);U(ell(p,v(0,.590f,-.27f),v(.090f,.115f,.130f))-n,HIP,fu,FUR,.06f);U(cap(p,v(0,.665f,.20f),v(0,.690f,-.25f),.040f,.034f)-n-hk,BODY,fd,FUR,.03f);PAINT(mx(p.y-.50f,p.z*0-1),lt,FUR);
 U(cap(p,v(0,.62f,.28f),v(0,.755f,.42f),.082f,.062f)-n-hk,HEAD,fu,FUR,.05f);
 // κεφάλι
 U(ell(p,v(0,.785f,.475f),v(.066f,.064f,.078f))-n*.5f,HEAD,fu,FUR,.03f);U(cap(p,v(0,.765f,.52f),v(0,.735f,.645f),.042f,.027f)-n*.2f,HEAD,fu,FUR,.02f);U(cap(p,v(0,.725f,.52f),v(0,.703f,.625f),.026f,.017f),HEAD,fd,FUR,.008f);U(ell(p,v(0,.752f,.668f),v(.015f,.012f,.012f)),HEAD,0x0d0b0a,LEATHER,.004f);CUT(mx(cap(p,v(0,.722f,.56f),v(0,.716f,.66f),.007f,.007f),-1),.004f);PAINT(mx(cap(p,v(0,.722f,.55f),v(0,.716f,.66f),.014f,.014f),-1),0x5a1a1a,SKIN);for(int i=0;i<4;i++)U(cap(a,v(.018f,.730f,.575f+i*.020f),v(.017f,.712f,.578f+i*.020f),.0048f,.0018f),HEAD,0xc7bd9f,BONE,0);
 {V e=sub(a,v(.042f,.835f,.455f));float cut=FOX?-.012f:p.x<0?.03f:0;U(mx(cap(e,v(0,0,0),v(.022f,.075f-cut,-.012f),.026f,.006f),-(e.z+.03f)*.6f),HEAD,fd,FUR,.006f);}U(cap(a,v(.012f,.822f,.530f),v(.046f,.815f,.505f),.012f,.010f),HEAD,fd,FUR,.01f);PAINT(len(sub(a,v(.034f,.798f,.538f)))-.011f,0x0d0a08,BONE);
 // πόδια
 U(cap(a,v(.075f,.53f,.20f),v(.082f,.30f,.17f),.050f,.030f)-n,f,fu,FUR,.03f);U(cap(a,v(.082f,.30f,.17f),v(.082f,.055f,.20f),.026f,.019f)-n*.4f,f,fd,FUR,.01f);U(ell(a,v(.082f,.024f,.225f),v(.028f,.024f,.042f)),f,fd,FUR,.012f);
 U(cap(a,v(.070f,.55f,-.29f),v(.085f,.34f,-.24f),.070f,.038f)-n,l,fu,FUR,.03f);U(cap(a,v(.085f,.34f,-.24f),v(.085f,.21f,-.37f),.034f,.022f)-n*.5f,k,fd,FUR,.01f);U(cap(a,v(.085f,.21f,-.37f),v(.085f,.05f,-.325f),.021f,.018f),k,fd,FUR,.01f);U(ell(a,v(.085f,.024f,-.300f),v(.027f,.024f,.042f)),k,fd,FUR,.012f);
 if(FOX){U(cap(p,v(0,.61f,-.37f),v(0,.50f,-.58f),.030f,.070f)-n*2,X3,fu,FUR,.03f);U(cap(p,v(0,.50f,-.58f),v(0,.40f,-.86f),.070f,.018f)-n*2,X4,fu,FUR,.03f);PAINT(mx(p.z+.76f,-1),0xe2d6bd,FUR);PAINT(mx(ell(p,v(0,.70f,.58f),v(.05f,.035f,.10f)),-1),lt,FUR);}else{U(cap(p,v(0,.63f,-.37f),v(0,.50f,-.56f),.030f,.034f)-n*1.5f,X3,fu,FUR,.02f);U(cap(p,v(0,.50f,-.56f),v(0,.36f,-.70f),.034f,.012f)-n*1.5f,X4,fd,FUR,.02f);STAIN(N(p,9)>.5f?-.001f:1,fd,FUR);}CUT(p.y,0);
}

#include "zoa.c"
