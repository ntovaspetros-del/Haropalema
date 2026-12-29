// Εξαπτέρυγο: σώμα από σφυρήλατο ασήμι, βυζαντινός χιτώνας, πρόσωπο εικόνας με κλειστά μάτια
#define WD 9
static void sera(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int A=SD(p,AL,AR),E=SD(p,EL,ER);const int cr=0x4e0f16,cr2=0x36090f,ag=0x8c9092,ag2=0x5d6265;
 {float t=cl((1.3f-p.y)/1.22f,0,1),r=len(v(p.x,0,p.z/.8f)),th=atan2f(p.z,p.x),R=mix(.165f,.36f,powf(t,1.4f))+.026f*t*sinf(th*14+.6f*sinf(p.y*4))+.012f*t*sinf(th*31);
  U(mx((r-R)*.6f,mx(p.y-1.31f,.12f+.012f*sinf(th*14)-p.y)),HIP,cr,CLOTH,0);
  PAINT(mx(fabsf(p.y-.2f)-.045f,.1f-r),ag2,METAL);PAINT(mx(mx(fabsf(p.x)-.075f,-p.z),p.y-1.2f),ag,METAL);
  PAINT(mx(mx(fabsf(p.x)-.05f,-p.z),mx(p.y-1.2f,.02f*cosf(p.y*52))),cr2,CLOTH);CUT(mx((r-R+.05f)*.6f,p.y-.4f),.01f);}
 {V z=v(p.x,p.y,p.z/.72f);float en=.0045f*sinf(ax*95)*sinf(p.y*80);
  U(cap(z,v(0,1.22f,0),v(0,1.43f,0),.142f,.178f)*.8f-en,BODY,ag,METAL,.02f);U(cap(a,v(0,1.5f,-.01f),v(.17f,1.505f,-.01f),.07f,.062f),BODY,ag,METAL,.05f);
  for(int i=0;i<3;i++)U(ell(a,v(.21f+i*.018f,1.535f-i*.055f,0),v(.082f,.03f,.09f-.006f*i)),A,i&1?ag2:ag,METAL,.004f);
  float rr=len(v(p.x,0,p.z/.72f));U(mx(fabsf(p.y-1.21f)-.03f,rr-.17f-.006f*fabsf(sinf(atan2f(p.x,p.z)*12)))*.7f,BODY,ag2,METAL,.004f);
  float ct=len(v(p.x,p.y-1.4f,0));U(mx(ct-.055f+.006f*sinf(atan2f(p.x,p.y-1.4f)*8),fabsf(p.z-.125f)-.022f),BODY,ag2,METAL,.006f);PAINT(mx(ct-.027f,.1f-p.z),0xa02418,BONE);}
 {V q=arm(p,v(.2f,1.5f,0));U(cap(q,v(0,0,0),v(0,-.31f,0),.062f,.05f)+.005f*sinf(q.y*70),A,cr,CLOTH,.03f);U(cap(q,v(0,-.31f,0),v(0,-.55f,0),.05f,.036f),E,ag,METAL,.01f);
  for(int i=0;i<3;i++)U(mx(len(v(q.x,0,q.z))-.056f+.005f*i,fabsf(q.y+.36f+i*.07f)-.012f),E,ag2,METAL,.004f);hand(q,-.56f,1.1f,E,ag,METAL,0,0);}
 V h=sub(p,v(0,1.62f,0)),b=v(fabsf(h.x),h.y,h.z);
 U(cap(h,v(0,-.12f,0),v(0,.06f,0),.05f,.045f),HEAD,ag,METAL,.02f);for(int i=0;i<2;i++)U(mx(fabsf(len(v(h.x,0,h.z))-.056f)-.008f,fabsf(h.y+.03f+i*.035f)-.012f),BODY,ag2,METAL,.004f);
 U(ell(h,v(0,.165f,0),v(.078f,.115f,.088f)),HEAD,ag,METAL,.02f);U(ell(h,v(0,.085f,.025f),v(.05f,.055f,.058f)),HEAD,ag,METAL,.035f);
 U(cap(b,v(.006f,.195f,.084f),v(.055f,.2f,.058f),.009f,.006f),HEAD,ag,METAL,.01f);U(cap(h,v(0,.19f,.085f),v(0,.125f,.103f),.0075f,.011f),HEAD,ag,METAL,.01f);
 U(ell(b,v(.031f,.168f,.074f),v(.022f,.013f,.014f)),HEAD,ag,METAL,.006f);
 PAINT(mx(fabsf(b.y-.163f+4*(b.x-.031f)*(b.x-.031f))-.0032f,mx(fabsf(b.x-.031f)-.021f,.05f-b.z)),0x140808,BONE);U(cap(b,v(0,.09f,.08f),v(.018f,.092f,.074f),.007f,.005f),HEAD,ag2,METAL,.004f);
 {float w=.006f*sinf(h.y*120+9*sinf(atan2f(h.x,h.z)*3));U(mx(ell(h,v(0,.175f,-.02f),v(.092f,.122f,.098f))-w,h.z-.035f-.25f*(h.y-.17f)),HEAD,ag2,METAL,.004f);
  float c3=len(v(h.x,0,h.z+.01f));U(mx(fabsf(c3-.09f)-.01f,fabsf(h.y-.235f)-.018f-.022f*powf(fabsf(cosf(atan2f(h.x,h.z)*4)),6)),HEAD,ag,METAL,.003f);}
 PAINT(fabsf(N(p,7))<.018f&&p.y>.9f?-.001f:1,0x1d0d0b,BONE);
}
// Πνιγμένος Καραβοκύρης: φουσκωμένο κορμί, βράκα, δίχτυα, μύδια, γένια από φύκια
static void ferry(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0x5c6b5a,dk=0x3d4a40,br=0x1c2630,rag=0x443a2b,mu=0x121519,we=0x2b3a1a;float lump=.01f*N(p,8);
 U(ell(p,v(0,1.12f,.05f),v(.25f,.23f,.225f))-lump,BODY,sk,SKIN,0);U(ell(p,v(0,1.34f,0),v(.3f,.19f,.2f))-lump,BODY,sk,SKIN,.1f);U(cap(a,v(0,1.45f,-.06f),v(.26f,1.44f,-.02f),.1f,.1f),BODY,dk,SKIN,.08f);U(ell(a,v(.12f,1.33f,.13f),v(.12f,.08f,.07f)),BODY,sk,SKIN,.05f);
 {float r=len(v(p.x,0,p.z/.9f)),th=atan2f(p.z,p.x);U(mx(fabsf(p.y-.95f)-.055f,r-.262f-.008f*sinf(p.y*90+th*3))*.7f,BODY,0x5a241c,CLOTH,.01f);}
 {float d=ell(a,v(.13f,.72f,0),v(.185f,.27f,.2f))-.013f*sinf(atan2f(a.z,a.x-.13f)*9);U(d*.8f,l,br,CLOTH,.05f);U(ell(p,v(0,.8f,0),v(.23f,.16f,.2f)),HIP,br,CLOTH,.05f);}
 U(cap(a,v(.17f,.52f,.01f),v(.18f,.12f,-.01f),.075f,.055f),k,dk,SKIN,.02f);U(cap(a,v(.18f,.06f,-.06f),v(.2f,.045f,.15f),.06f,.055f),k,dk,SKIN,.03f);for(int i=-1;i<2;i++)U(cap(a,v(.2f+i*.035f,.035f,.17f),v(.2f+i*.05f,.03f,.22f),.022f,.012f),k,dk,SKIN,.012f);
 // κουρελιασμένο πανωφόρι και δίχτυ
 {float r=len(v(p.x*.78f,0,p.z)),th=atan2f(p.x,-p.z),t=cl((1.5f-p.y)/.95f,0,1),R=mix(.235f,.30f,t)+.02f*t*sinf(th*9+p.y*4),hem=.52f+.13f*tri(th*1.4f)+.06f*N(v(th*5,0,0),2);U(mx(fabsf(r-R)-.017f,mx((fabsf(th)-1.75f)*r,mx(p.y-1.5f,hem-p.y)))*.6f,BODY,rag,CLOTH,.012f);}
 {float g=mn(1+tri((p.x+p.y)*9),1+tri((p.x-p.y)*9));PAINT(mx(g-.14f,mx(-p.z,mx(1.02f-p.y,p.y-1.36f+.5f*p.x))),0x6d6244,CLOTH);}
 {V q=arm(p,v(.31f,1.42f,-.01f));float big=p.x<0?1.16f:1;U(cap(q,v(0,0,0),v(0,-.32f,0),.098f*big,.075f*big)-lump*.6f,A,sk,SKIN,.05f);U(cap(q,v(0,-.32f,0),v(0,-.6f,.01f),.08f*big,.055f*big)-lump*.5f,E,sk,SKIN,.02f);hand(q,-.61f,1.55f,E,dk,SKIN,0,0);
  if(p.x<0)for(int i=0;i<5;i++)U(mx(fabsf(len(v(q.x,0,q.z))-.088f)-.013f,fabsf(q.y+.4f+i*.029f+.004f*sinf(atan2f(q.z,q.x)))-.013f),E,0x77694a,WD,.004f);}
 // μύδια και στρείδια
 for(int i=0;i<34;i++){float h1=hs(i,3,1),h2=hs(i,7,2),h3=hs(i,1,9);V c=i<16?v(-.2f-.13f*h1,1.38f+.16f*h2,-.09f+.19f*h3):i<26?v(.12f+.17f*h1,1.0f+.24f*h2,.13f+.08f*h3):v(-.05f+.2f*h1,1.42f+.1f*h2,-.16f+.05f*h3);V q=rz(sub(p,c),h1*6);U(ell(q,v(0,0,0),v(.017f,.034f,.02f)),i<16&&c.x<-.3f?AR:BODY,h2>.7f?0x8d8a78:mu,BONE,.004f);}
 V h=sub(p,v(0,1.5f,.1f)),b=v(fabsf(h.x),h.y,h.z);
 U(cap(h,v(0,-.08f,-.06f),v(0,.06f,0),.1f,.085f),HEAD,sk,SKIN,.05f);U(ell(h,v(0,.17f,.01f),v(.098f,.118f,.11f)),HEAD,sk,SKIN,.03f);U(ell(h,v(0,.09f,.05f),v(.078f,.06f,.07f)),HEAD,sk,SKIN,.04f);U(cap(b,v(0,.2f,.108f),v(.07f,.205f,.08f),.022f,.016f),HEAD,dk,SKIN,.02f);U(cap(h,v(0,.18f,.11f),v(0,.13f,.145f),.017f,.026f),HEAD,sk,SKIN,.016f);U(ell(b,v(.055f,.135f,.085f),v(.03f,.022f,.03f)),HEAD,sk,SKIN,.02f);
 CUT(ell(b,v(.041f,.172f,.12f),v(.026f,.019f,.028f)),.012f);PAINT(ell(b,v(.041f,.172f,.11f),v(.029f,.021f,.035f)),0x0c100d,SKIN);CUT(ell(h,v(0,.085f,.13f),v(.034f,.014f,.03f)),.008f);PAINT(ell(h,v(0,.085f,.12f),v(.037f,.016f,.035f)),0x0c0a08,SKIN);
 {float st=.008f*sinf(atan2f(h.x,h.z)*20+h.y*14);U(ell(h,v(0,.03f,.075f),v(.09f,.055f,.07f))-st,HEAD,we,FUR,.015f);
  for(int i=-4;i<5;i++){float w=.05f*sinf(i*2.1f);U(cap(h,v(i*.019f,.04f,.1f-abs(i)*.008f),v(i*.034f+w*.3f,-.2f-.07f*hs(i+9,2,3),.17f-abs(i)*.012f),.02f,.011f)-st*.5f,HEAD,i&1?we:0x3d4a20,FUR,.008f);}
  U(cap(b,v(.012f,.112f,.13f),v(.07f,.085f,.1f),.014f,.01f)-st*.4f,HEAD,we,FUR,.006f);for(int i=-3;i<4;i++)U(cap(h,v(i*.026f,.24f,-.05f),v(i*.045f,-.05f-.05f*hs(i+5,8,1),-.14f),.03f,.016f)-st,HEAD,we,FUR,.015f);}
 // στεφάνι από ξύλο της θάλασσας
 {const int wd=0x7a705c;float rr=len(v(h.x,0,h.z+.01f));U(len(v(rr-.103f,h.y-.24f-.008f*sinf(atan2f(h.x,h.z)*5),0))-.017f,HEAD,wd,WD,.006f);
  for(int i=0;i<7;i++){float t=i*.9f-2.7f;V f=v(sinf(t)*.105f,.245f,cosf(t)*.105f-.01f),g=v(sinf(t)*.15f+.02f*sinf(i*3),.33f+.07f*hs(i,4,4),cosf(t)*.15f-.01f),g2=v(g.x*1.25f+.03f*cosf(i*5),g.y+.07f,g.z*1.15f);U(cap(h,f,g,.017f,.012f),HEAD,wd,WD,.01f);U(cap(h,g,g2,.012f,.006f),HEAD,wd,WD,.006f);U(cap(h,g,v(g.x*.9f-.03f,g.y+.05f,g.z),.011f,.006f),HEAD,wd,WD,.006f);}}
 PAINT(N(p,11)>.5f&&p.y>.95f?-.001f:1,0x2f3f2c,SKIN);CUT(p.y,0);
}
