// Κάτοικοι: κοινό κορμί, άλλη φορεσιά. 0 χανιτζής, 1 βαρκάρης, 2 δάσκαλος, 3 πραματευτού, 4 πνιγμένος διβαράς, 7 Ασήμω, 8 Τάσος, 9 Παπαρρηγόπουλος
static TL int VAR;
static void folk(V p){int q=VAR,wm=q==3||q==5||q==7,dr=q==4,gh=q==6;float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);
 const int sk=gh?0x9a9e90:q==5?0xa67c60:dr?0x66756a:wm?0xb98a68:0xa87855,hair[]={0x8d887c,0x5a5248,0x77726a,0x2a1d16,0x2c3a22,0xa8a49a,0xc4c4b8,0x6e655c,0x2e1d12,0x1f1611},top[]={0x4b2a20,0x26323f,0x1f2227,0x5a1f26,0x3f4238,0x1d1c20,0xa39c86,0x451a22,0x5b3a20,0x232833},sh=gh?0x8f8872:dr?0x5c6256:q==7?0x451a22:0xbdb5a0,low[]={0x2a2c33,0x222a36,0x1c1e23,0x2c3340,0x2f342f,0x1b1b1f,0x9c957f,0x33161d,0x2b2622,0x1f242e};
 float belly=q==0?1.22f:q==7?1.12f:q==2?.94f:1;V z=v(p.x,p.y,p.z/.76f);
 U(cap(z,v(0,1.02f,0),v(0,1.16f,.0f),.150f*belly,.150f*belly)*.8f,BODY,sh,CLOTH,0);U(cap(z,v(0,1.18f,0),v(0,1.35f,-.01f),.15f*(q==0?1.1f:1),wm?.152f:.172f)*.8f,BODY,top[q],CLOTH,.03f);U(cap(a,v(0,1.415f,-.01f),v(wm?.125f:.15f,1.42f,-.012f),.062f,.055f),BODY,top[q],CLOTH,.05f);
 if(wm)U(ell(a,v(.062f,1.29f,.085f),v(.07f,.065f,.055f)),BODY,top[q],CLOTH,.03f);
 if(q!=2&&q!=5)PAINT(mx(mx(fabsf(p.x)-.05f-.03f*ss(1.2f,1.42f,p.y),-p.z),mx(1.1f-p.y,p.y-1.47f)),dr?0x5f6a5c:0xc4bca8,CLOTH);
 {float r=len(v(p.x,0,p.z/.76f));int c[]={0x6a2320,0x7a2a22,0x4a1518,0xa07a35,0x4c4636,0x2b2624,0x15151a,0x2a1218,0x7c1f22,0x4a2a16};U(mx(fabsf(p.y-1.05f)-.045f,r-.166f*belly-.004f*sinf(p.y*150))*.8f,BODY,c[q],CLOTH,.008f);}
 // κάτω: βράκα, ράσο ή φουστάνι
 if(q==2||q==9||wm||gh){float t=cl((1.08f-p.y)/1.02f,0,1),r=len(v(p.x,0,p.z/.88f)),th=atan2f(p.z,p.x),R=mix(.15f,wm?.36f:.27f,powf(t,.8f))+.018f*t*sinf(th*(wm?15:9)+p.y*3);skirtT=t*.8f;U(mx((r-R)*.65f,mx(p.y-1.08f,.05f-p.y)),100,low[q],CLOTH,.01f);CUT(mx((r-R+.045f)*.65f,p.y-.5f),.01f);
  if(wm){PAINT(mx(fabsf(p.y-.14f)-.03f,.1f-r),q==5?0x2a2526:q==7?0x26121a:0x8c3b2a,CLOTH);PAINT(mx(mx(fabsf(p.x)-.12f-.05f*t,-p.z),mx(p.y-1.03f,.3f-p.y)),q==5?0x4b4640:q==7?0xc2b79c:0x9a9078,CLOTH);}}
 else{U(ell(a,v(.09f,.78f,0),v(.135f,.27f,.15f))*.85f-.007f*sinf(atan2f(a.z,a.x-.09f)*9),l,low[q],CLOTH,.04f);U(ell(p,v(0,.93f,0),v(.165f*belly,.12f,.135f*belly)),HIP,low[q],CLOTH,.05f);}
 if(q==0){float r=len(v(p.x,0,p.z/.76f));U(mx(mx(fabsf(r-.2f*belly)-.012f,fabsf(p.x)-.17f),mx(-p.z,mx(p.y-1.2f,.56f-p.y)))*.7f,HIP,0xa89c80,CLOTH,.01f);}
 U(cap(a,v(.095f,.95f,0),v(.095f,.52f,.006f),.08f,.058f),l,q<2||dr?low[q]:q==5||gh?0x3a3833:0x8d8672,CLOTH,.02f);U(cap(a,v(.095f,.52f,.006f),v(.095f,.1f,-.012f),.054f,.036f),k,dr?0x5c6a5e:q==2||wm||gh?0x57534a:0xb2a992,CLOTH,.02f);U(cap(a,v(.095f,.045f,-.05f),v(.1f,.04f,.14f),.042f,.044f),k,dr?0x55645a:0x33211a,LEATHER,.02f);
 {V s=arm(p,v(wm?.15f:.175f,1.42f,-.012f));float t=cl(-s.y/.45f,0,1),th=atan2f(s.z,s.x),R=(q==2||gh?.064f:.06f)+(q==2||gh?.06f:.02f)*t*t+.006f*sinf(th*5+s.y*14);float d=mx(len(v(s.x,0,s.z))-R,mx((q==1||q==0?-.36f:-.47f)-s.y,s.y-.01f))*.8f;int c=q==2||q==9||wm||gh?top[q]:sh;U(mn(d,len(s)-.06f),A,c,CLOTH,.03f);if(rec){L[np].d=d+.09f*(1-ss(.5f,.9f,t));L[np].b=E;L[np].c=c;L[np].m=CLOTH;np++;}
  {int hc=gh?0x0c0d12:sk;U(cap(s,v(0,-.26f,0),v(0,-.55f,.006f),.043f,.029f),E,hc,SKIN,.004f);hand(s,-.56f,dr||gh?1.25f:.98f,E,hc,SKIN,dr||gh,gh?0x0c0d12:0x7e7a62);if(gh)PAINT(s.y+.36f+.06f*sinf(th*7),0x0e0f15,CLOTH);}}
 if(q==9){ // ταξιδιωτική κάπα ανοιχτή μπροστά, πουγκί με έγγραφα, λαβή πιστολιού που μόλις φαίνεται
  float r2=len(v(p.x*.9f,0,p.z)),th=atan2f(p.x,p.z),t=cl((1.46f-p.y)/1.2f,0,1),R=mix(.165f,.36f,powf(t,.75f))+.02f*t*sinf(th*9+p.y*3);float d=mx(fabsf(r2-R)-.019f,mx((.62f+.25f*t-fabsf(th))*r2,mx(p.y-1.46f,.2f-p.y)))*.6f;U(mx(d,1.f-p.y),BODY,0x15171b,CLOTH,.01f);U(mx(d,p.y-1.02f),HIP,0x15171b,CLOTH,.01f);
  U(mx(fabsf(len(v(p.x*.92f,0,p.z+.012f))-.105f-.05f*cl((1.5f-p.y)/.08f,0,1))-.014f,mx((.45f-fabsf(th))*.15f,fabsf(p.y-1.475f)-.045f))*.7f,BODY,0x22262d,CLOTH,.01f);U(cap(p,v(-.07f,1.435f,.14f),v(.07f,1.435f,.14f),.007f,.007f),BODY,0x9a7a3c,METAL,.002f);
  U(box(p,v(.125f,.93f,.15f),v(.058f,.07f,.028f),.014f),HIP,0x5a3418,LEATHER,.004f);U(box(p,v(.125f,.965f,.168f),v(.062f,.036f,.018f),.01f),HIP,0x46260f,LEATHER,.003f);PAINT(len(sub(p,v(.125f,.94f,.186f)))-.011f,0xa07c3a,METAL);PAINT(mx(fabsf(p.y-1.05f)-.05f,len(v(p.x,0,p.z/.76f))-.19f),0x4a2a16,LEATHER);
  U(cap(p,v(-.1f,1.06f,.135f),v(-.125f,1.13f,.15f),.014f,.017f),BODY,0x3a2012,LEATHER,.004f);U(len(sub(p,v(-.128f,1.142f,.153f)))-.02f,BODY,0x8d7a4c,METAL,.003f);}
 // κεφάλι
 if(!dr&&!gh){YNG=0;FEM=wm&&q!=5;NOBROW=0;face(p,sk,wm?0x2a1c14:hair[q],wm&&q!=5?0x9a5a48:0x7f4a3a,q==5?.6f:q==0||wm?0:.2f);}else{
 U(cap(p,v(0,1.45f,-.012f),v(0,1.58f,0),.056f,.05f),HEAD,sk,SKIN,.03f);U(ell(p,v(0,1.7f,-.008f),v(.078f,.098f,.094f)),HEAD,sk,SKIN,.02f);U(ell(p,v(0,1.622f,.03f),v(wm?.046f:.054f,.05f,.058f)),HEAD,sk,SKIN,.04f);U(ell(a,v(.045f,1.665f,.06f),v(.026f,.02f,.026f)),HEAD,sk,SKIN,.025f);
 U(cap(a,v(0,1.708f,.08f),v(.05f,1.71f,.063f),.013f,.011f),HEAD,sk,SKIN,.02f);CUT(ell(a,v(.032f,1.69f,.098f),v(.022f,.014f,.02f)),.014f);if(!dr&&!gh){U(len(sub(a,v(.031f,1.689f,.0715f)))-.0135f,HEAD,0x9a917f,BONE,.005f);PAINT(len(sub(a,v(.031f,1.687f,.087f)))-.0095f,0x140e0a,BONE);}else PAINT(ell(a,v(.032f,1.69f,.09f),v(.025f,.017f,.03f)),0x0a0e0b,SKIN);
 U(cap(p,v(0,1.70f,.087f),v(0,1.655f,.112f),.0095f,wm?.011f:.0145f),HEAD,sk,SKIN,.014f);U(cap(p,v(-.018f,1.609f,.086f),v(.018f,1.609f,.086f),.008f,.008f),HEAD,dr?0x39443a:0x7f4a3a,SKIN,.008f);U(ell(a,v(.079f,1.675f,-.004f),v(.01f,.026f,.017f)),HEAD,sk,SKIN,.006f);
 }
 if(!wm){U(cap(a,v(.004f,1.634f,.1f),v(.05f,1.62f,.08f),.0135f,.009f),HEAD,hair[q],FUR,.004f);if(dr||gh)U(cap(a,v(.014f,1.72f,.089f),v(.052f,1.724f,.067f),.0095f,.007f),HEAD,hair[q],FUR,.003f);}
 float st=.006f*sinf(atan2f(p.x,-p.z)*26+p.y*18);
 if(q!=0&&q!=8&&q!=9&&!wm){float n=q==1?.02f:0;if(q!=5)U(ell(p,v(0,1.585f,.045f),v(.062f,.05f+n,.058f))-st,HEAD,hair[q],FUR,.015f);if(q==2)U(cap(p,v(0,1.57f,.075f),v(0,1.42f,.11f),.045f,.02f)-st,HEAD,hair[q],FUR,.03f);if(gh){for(int i=-2;i<3;i++)U(cap(p,v(i*.02f,1.57f,.08f),v(i*.034f,1.27f-.05f*(i&1),.15f),.02f,.006f)-st*.5f,HEAD,hair[q],FUR,.012f);PAINT(mx(fabsf(p.x+.006f*sinf(p.y*60))-.017f-.02f*ss(1.6f,1.4f,p.y),mx(p.y-1.612f,.05f-p.z)),0x0c0d14,FUR);PAINT(mx(fabsf(ax-.034f)-.006f,mx(fabsf(p.y-1.645f)-.045f,.03f-p.z)),0x0c0d14,SKIN);}if(dr)for(int i=-2;i<3;i++)U(cap(p,v(i*.022f,1.57f,.085f),v(i*.035f,1.4f-.03f*(i&1),.12f),.017f,.008f)-st*.5f,HEAD,i&1?0x3d4a24:hair[q],FUR,.01f);}
 U(mx(ell(p,v(0,1.695f,-.022f),v(.088f,.098f,.094f))-st,p.z-.025f),HEAD,hair[q],FUR,.01f);if(q==8||q==9)U(mx(ell(p,v(0,1.722f,-.006f),v(.09f,.094f,.1f))-st*1.6f-.006f*N(p,30),1.752f+.022f*sinf(p.x*24+.6f)-p.y),HEAD,hair[q],FUR,.006f);
 if(q==0||q==1){V h=rx(sub(p,v(0,1.76f,-.012f)),-.1f);float R=mix(.09f,q?.08f:.075f,cl(h.y/.08f,0,1));U(mx(len(v(h.x,0,h.z))-R,mx(-.012f-h.y,h.y-(q?.05f:.085f)))-.006f,HEAD,q?0x2a2f3a:0x74191c,CLOTH,0);if(q)U(len(v(len(v(h.x,0,h.z))-.092f,h.y-.005f,0))-.016f,HEAD,0x6d6552,CLOTH,.004f);}
 if(q==2){V h=sub(p,v(0,1.765f,-.012f));float r=len(v(h.x,0,h.z));U(mx(r-mix(.088f,.1f,cl(h.y/.16f,0,1)),mx(-.01f-h.y,h.y-.16f))-.004f,HEAD,0x15161a,CLOTH,0);float r2=len(v(p.x,0,p.z/.9f)),th=atan2f(p.x,p.z);U(mx(fabsf(r2-.2f-.07f*cl((1.44f-p.y),0,1)-.01f*sinf(th*8))-.013f,mx((.45f-fabsf(th))*r2,mx(p.y-1.46f,.22f-p.y)))*.6f,BODY,0x17191e,CLOTH,.012f);}
 if(wm||gh){const int kc=q==5?0x141417:gh?0xaca58e:q==7?0xddd8ca:0xb7ab8d;U(mx(ell(p,v(0,1.7f,-.016f),v(.1f,.112f,.108f)),p.z-.045f-.15f*fabsf(p.y-1.7f))-.004f*sinf(p.y*60),HEAD,kc,CLOTH,.01f);U(cap(p,v(0,1.66f,-.08f),v(0,1.3f,-.15f),.075f,.09f)-.006f*sinf(p.x*70),BODY,kc,CLOTH,.03f);if(q==5){float r2=len(v(p.x*.9f,0,p.z)),tt=cl((1.47f-p.y)/.4f,0,1);U(mx(fabsf(r2-mix(.14f,.25f,tt)-.008f*sinf(atan2f(p.x,p.z)*9)-.012f)-.02f,mx(p.y-1.47f,1.12f+.05f*fabsf(p.x)*4-p.y))*.6f,BODY,0x18181c,CLOTH,.015f);PAINT(mx(fabsf(p.y-1.735f)-.003f-.002f*N(p,60),.06f-p.z),0x7d5a45,SKIN);}if(gh){float r2=len(v(p.x*.86f,0,p.z)),t2=atan2f(p.x,p.z),tt=cl((1.47f-p.y)/.8f,0,1);U(mx(fabsf(r2-mix(.17f,.26f,tt)-.018f*tt*sinf(t2*7+p.y*6))-.011f,mx(p.y-1.48f,.82f+.12f*tri(t2*1.1f)+.06f*N(v(t2*4,0,0),2)-p.y))*.6f,BODY,0xb3ac96,CLOTH,.012f);for(int i=0;i<4;i++){float y=1.36f-i*.17f+.05f*p.x;PAINT(mx(fabsf(p.y-y)-.007f,.1f-r2),0x5e553f,LEATHER);}STAIN(N(p,7)-.0f>.34f?-.001f:1,0x23232a,CLOTH);}}
 if(dr){ // πλατύγυρο ψάθινο, δίχτυ στους ώμους, μύδια
  V h=rx(sub(p,v(0,1.755f,-.01f)),-.14f);float r=len(v(h.x,0,h.z)),th=atan2f(h.x,h.z);U(mx(fabsf(h.y+.10f*(r-.1f)+.012f*sinf(th*3)+.006f*sinf(r*130))-.009f,r-.235f-.025f*sinf(th*5)-.02f*sinf(th*11))*.7f,HEAD,0x6b6440,CLOTH,.006f);U(mx(r-mix(.1f,.075f,cl(h.y/.09f,0,1)),mx(-.01f-h.y,h.y-.085f))-.006f,HEAD,0x6b6440,CLOTH,.01f);
  float r2=len(v(p.x*.86f,0,p.z)),t2=atan2f(p.x,p.z),tt=cl((1.47f-p.y)/.75f,0,1),R=mix(.17f,.27f,tt)+.02f*tt*sinf(t2*8+p.y*7),g=mn(1+tri((t2*3.2f+p.y*8)),1+tri((t2*3.2f-p.y*8)));U(mx(fabsf(r2-R)-.012f,mx(p.y-1.49f,.78f+.1f*tri(t2*1.3f)+.05f*N(v(t2*4,0,0),2)-p.y))*.6f+(g>.42f?.02f:0),BODY,0x5a5638,CLOTH,.01f);
  for(int i=0;i<14;i++){float h1=hs(i,5,1),h2=hs(i,7,3),h3=hs(i,2,9);V c=v((h1-.5f)*.4f,1.2f+.25f*h2,.1f+.06f*h3);U(ell(rz(sub(p,c),h1*6),v(0,0,0),v(.014f,.028f,.017f)),BODY,0x14171b,BONE,.004f);}
  STAIN(N(p,11)>.5f?-.001f:1,0x34452f,SKIN);}
 CUT(p.y,0);
}
// αρουραίος: κοιτά προς +z. big: η Ποντικομάνα
static void rat(V p,int big){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),f=SD(p,X1,X2);const int fu=big?0x17151a:0x4a3b2e,fd=big?0x0f0e12:0x392c22,pk=big?0x7d5a56:0x9a6e64;
 float st=(big?.010f:.006f)*sinf(p.z*70+sinf(p.x*40)*2+p.y*30)*N(p,14);
 U(ell(p,v(0,.27f,-.2f),v(big?.2f:.165f,.18f,.25f))-st,HIP,fu,FUR,0);U(ell(p,v(0,.25f,.1f),v(.13f,.14f,.23f))-st,BODY,fu,FUR,.09f);if(big)U(ell(p,v(0,.33f,.05f),v(.12f,.13f,.2f))-st*1.6f,BODY,fd,FUR,.06f);U(ell(p,v(0,.27f,.31f),v(.085f,.09f,.12f))-st*.7f,HEAD,fu,FUR,.07f);
 U(cap(p,v(0,.265f,.38f),v(0,.225f,.56f),.062f,.026f)-st*.3f,HEAD,fd,FUR,.05f);U(ell(p,v(0,.226f,.588f),v(.02f,.016f,.014f)),HEAD,pk,SKIN,.008f);
 U(mx(ell(a,v(.082f,.362f,.27f),v(.05f,.058f,.014f)),-(ell(a,v(.082f,.366f,.285f),v(.036f,.043f,.012f)))),HEAD,pk,SKIN,.008f);
 U(cap(p,v(0,.21f,.4f),v(0,.182f,.5f),.036f,.016f),HEAD,fd,FUR,.012f);CUT(ell(p,v(0,.204f,.51f),v(.026f,.012f,.075f)),.006f);
 U(cap(a,v(.0095f,.212f,.55f),v(.009f,.168f,.556f),.0095f,.006f),HEAD,0xb39a3e,BONE,.001f);U(cap(a,v(.008f,.186f,.51f),v(.007f,.216f,.528f),.008f,.005f),HEAD,0xb39a3e,BONE,.001f);
 PAINT(len(sub(a,v(.052f,.292f,.405f)))-.018f,0x050404,BONE);
 U(cap(a,v(.09f,.23f,-.24f),v(.15f,.13f,-.16f),.085f,.045f)-st,l,fu,FUR,.05f);U(cap(a,v(.15f,.13f,-.16f),v(.14f,.05f,-.27f),.034f,.02f),k,fd,FUR,.02f);U(cap(a,v(.14f,.022f,-.27f),v(.155f,.018f,-.13f),.02f,.018f),k,pk,SKIN,.012f);for(int i=-1;i<2;i++)U(cap(a,v(.155f+i*.012f,.018f,-.13f),v(.16f+i*.024f,.012f,-.075f),.009f,.005f),k,pk,SKIN,.006f);
 U(cap(a,v(.08f,.21f,.18f),v(.105f,.1f,.2f),.052f,.026f)-st,f,fu,FUR,.04f);U(cap(a,v(.105f,.1f,.2f),v(.1f,.022f,.235f),.022f,.014f),f,pk,SKIN,.015f);for(int i=-1;i<2;i++)U(cap(a,v(.1f+i*.008f,.018f,.24f),v(.1f+i*.022f,.01f,.285f),.009f,.005f),f,pk,SKIN,.006f);
 {float w=.003f*sinf(p.z*120);U(cap(p,v(0,.24f,-.42f),v(0,.09f,-.68f),.034f,.024f)-w,X3,pk,SKIN,.03f);U(cap(p,v(0,.09f,-.68f),v(0,.03f,-1.0f),.024f,.016f)-w,X3,pk,SKIN,.01f);U(cap(p,v(0,.03f,-1.0f),v(.03f,.022f,-1.42f),.016f,.006f)-w,X4,pk,SKIN,.01f);}
 if(big){V w[4]={{.09f,.42f,-.18f},{-.07f,.45f,-.05f},{.02f,.455f,-.3f},{-.13f,.36f,-.26f}};for(int i=0;i<4;i++){float d=ell(p,w[i],v(.05f,.05f,.075f))+.012f*N(p,30);PAINT(d,0x7a2320,SKIN);PAINT(d+.022f,0xa8843f,SKIN);}}
 else PAINT(p.y-.16f+.02f*N(p,20),0x6b5a48,FUR);
 CUT(p.y,0);
}
static void rt0(V p){rat(p,0);}static void rt1(V p){rat(p,1);}static void fk5(V p){VAR=5;folk(p);}static void fk6(V p){VAR=6;folk(p);}
static void fk0(V p){VAR=0;folk(p);}static void fk1(V p){VAR=1;folk(p);}static void fk2(V p){VAR=2;folk(p);}static void fk3(V p){VAR=3;folk(p);}static void fk4(V p){VAR=4;folk(p);}
