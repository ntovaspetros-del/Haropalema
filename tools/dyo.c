// Πνιγμένος Διβαράς και Γραφιάς, από τις εικόνες του συνεργάτη. Ανθρώπινες αναλογίες. Δίχτυ, φελλοί, τρίαινα, πένα και βιβλίο είναι ξεχωριστά κομμάτια (boss2.js)
static int YNG; // νέος: λεπτά φρύδια, μικρότερη μύτη
static void face(V p,int sk,int hair,int lip,float gaunt){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);
 U(cap(p,v(0,1.43f,-.012f),v(0,1.58f,0),.058f-.006f*gaunt,.051f-.004f*gaunt),HEAD,sk,SKIN,.03f);U(ell(p,v(0,1.7f,-.008f),v(.078f,.098f,.094f)),HEAD,sk,SKIN,.02f);U(ell(p,v(0,1.622f,.03f),v(.054f-.006f*gaunt,.054f,.06f)),HEAD,sk,SKIN,.04f);U(ell(a,v(.047f,1.670f,.061f),v(.026f,.018f,.026f)),HEAD,sk,SKIN,.02f);
 if(gaunt>0)CUT(ell(a,v(.062f,1.632f,.072f),v(.018f,.028f,.022f)),.022f);
 U(cap(a,v(0,1.710f,.082f),v(.05f,1.712f,.065f),.015f,.012f),HEAD,sk,SKIN,.018f);CUT(ell(a,v(.032f,1.69f,.098f),v(.022f,.014f,.02f)),.014f);U(len(sub(a,v(.031f,1.689f,.0705f)))-.0135f,HEAD,0xb0a48e,BONE,.006f);U(cap(a,v(.018f,1.700f,.085f),v(.046f,1.697f,.075f),.0075f,.0065f),HEAD,sk,SKIN,.006f);U(cap(a,v(.02f,1.677f,.083f),v(.044f,1.678f,.075f),.0055f,.005f),HEAD,sk,SKIN,.006f);PAINT(len(sub(a,v(.030f,1.688f,.0865f)))-.0092f,0x160d08,BONE);
 U(cap(p,v(0,1.70f,.088f),v(0,YNG?1.657f:1.652f,YNG?.109f:.116f),YNG?.0085f:.0095f,YNG?.0118f:.0145f),HEAD,sk,SKIN,.014f);U(ell(a,v(.0135f,1.650f,.100f),v(.0105f,.009f,.012f)),HEAD,sk,SKIN,.01f);U(cap(p,v(-.02f,1.609f,.088f),v(.02f,1.609f,.088f),.008f,.008f),HEAD,lip,SKIN,.008f);if(YNG){U(cap(a,v(.015f,1.724f,.090f),v(.036f,1.730f,.083f),.0062f,.0062f),HEAD,hair,FUR,.003f);U(cap(a,v(.036f,1.730f,.083f),v(.055f,1.723f,.067f),.0062f,.0045f),HEAD,hair,FUR,.003f);}else U(cap(a,v(.013f,1.721f,.092f),v(.054f,1.727f,.069f),.0095f,.0065f),HEAD,hair,FUR,.003f);U(ell(a,v(.079f,1.675f,-.004f),v(.01f,.026f,.017f)),HEAD,sk,SKIN,.006f);}

static void divar(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);
 const int sk=0x94664a,sk2=0x7c5340,dk=0x23242a,dk2=0x1a1b20,cr=0xa8977e,cr2=0x8d7c64,red=0x6b1b1c,red2=0x541315,gr=0x8e867a,gr2=0x6d665c;
 float tb=atan2f(p.x,p.z);V z=v(p.x,p.y,p.z/.78f);
 // κορμός: σκούρο ρούχο ανοιχτό στο στήθος. Το χρώμα διαλέγεται εδώ και όχι με PAINT, για να μη βάφεται το γένι
 float op=.012f+.085f*ss(1.17f,1.42f,p.y)+.006f*sinf(p.y*70);int fr=p.z>0&&p.y>1.19f,bare=fr&&ax<op,trim=fr&&ax<op+.034f+.012f*sinf(p.y*31+p.x*20),tc=bare?(ax<.004f&&p.y<1.38f?sk2:sk):trim?cr:dk,tm=bare?SKIN:CLOTH;
 U(cap(z,v(0,1.03f,0),v(0,1.14f,0),.163f,.166f)*.8f-.004f*sinf(tb*15+p.y*7),BODY,dk,CLOTH,0);U(cap(z,v(0,1.17f,0),v(0,1.33f,-.008f),.168f,.190f)*.8f-.004f*sinf(tb*13+p.y*9),BODY,tc,tm,.03f);U(cap(a,v(0,1.415f,-.01f),v(.165f,1.42f,-.012f),.070f,.062f),BODY,bare?sk:cr,tm,.05f);U(ell(a,v(.075f,1.32f,.09f),v(.09f,.075f,.05f)),BODY,tc,tm,.04f);
 // κουρέλια του πουκαμίσου πάνω από τους ώμους
 {float r=len(v(p.x*.80f,0,p.z)),t=cl((1.47f-p.y)/.35f,0,1),R=mix(.150f,.186f,t)+.010f*sinf(tb*9+p.y*14),h=1.20f+.075f*tri(tb*1.7f+.3f)+.05f*N(v(tb*4,1,0),2);U(mx(fabsf(r-R)-.013f,mx((.62f-fabsf(tb))*r,mx(p.y-1.46f,h-p.y)))*.6f,BODY,cr,CLOTH,.012f);}
 // κοντή κουρελιασμένη ποδιά: σκούρα, με μπεζ λουρίδες
 {float r=len(v(p.x,0,p.z/.86f)),t=cl((1.06f-p.y)/.42f,0,1),R=mix(.168f,.232f,powf(t,.8f))+.016f*t*sinf(tb*11+p.y*5),s=sinf(tb*3.1f+.9f),h=.70f+.085f*tri(tb*2.3f)+.06f*N(v(tb*5,3,0),2)-(s>.55f?.06f:0);skirtT=t*.9f;U(mx(fabsf(r-R)-.013f,mx(p.y-1.05f,h-p.y))*.6f,100,s>.55f?cr2:dk,CLOTH,.012f);}
 // βράκα ως το γόνατο, σκισμένη
 {V q=v(a.x-.100f,p.y,a.z);float th=atan2f(q.x,q.z),r=len(v(q.x,0,q.z)),t=cl((1.0f-p.y)/.6f,0,1),R=.092f+.045f*sinf(cl(t*1.25f,0,1)*2.6f)+.012f*sinf(th*7+p.y*8),h=.385f+.055f*tri(th*1.6f+(p.x>0?.3f:0))+.05f*N(v(th*4,p.x>0?4:7,0),2);U(mx(r-R,mx(p.y-1.0f,h-p.y))*.72f,l,dk2,CLOTH,.02f);CUT(mx((r-R+.026f)*.7f,p.y-.50f),.006f);U(ell(p,v(0,.93f,0),v(.165f,.11f,.135f)),HIP,dk2,CLOTH,.05f);PAINT(N(v(p.x,p.y,p.z),13)>.55f&&p.y<.62f&&p.z>0?-.001f:1,cr2,CLOTH);}
 // ζωνάρι με κόμπο και ουρές
 {float r=len(v(p.x,0,p.z/.80f));U(mx(fabsf(p.y-1.055f)-.052f,r-.186f-.0065f*sinf(p.y*130+tb*2.2f))*.8f,BODY,red,CLOTH,.01f);PAINT(mx(fabsf(sinf(p.y*130+tb*2.2f)+1)-.35f,mx(fabsf(p.y-1.055f)-.055f,r-.2f)),red2,CLOTH);U(ell(p,v(.105f,1.05f,.150f),v(.036f,.042f,.032f)),BODY,red,CLOTH,.01f);
  for(int i=0;i<2;i++){float t=cl((1.04f-p.y)/(i?.33f:.50f),0,1),cx=.105f+(i?.075f:.015f)*t+.01f*sinf(p.y*17+i),cz=.160f+.068f*powf(t,.6f)-(i?.03f*t:0),w=.024f+.030f*sinf(t*2.2f),h=(i?.72f:.55f)+.5f*fabsf(p.x-cx)+.02f*sinf(p.x*90);U(mx(mx(fabsf(p.x-cx)-w,fabsf(p.z-cz-.007f*sinf(p.x*95))-.012f),mx(p.y-1.04f,h-p.y))*.7f,100,i?red2:red,CLOTH,.006f);}}
 // γυμνές γάμπες και πέλματα με δάχτυλα
 U(cap(a,v(.095f,.93f,0),v(.095f,.52f,.006f),.076f,.055f),l,dk2,CLOTH,0);U(cap(a,v(.095f,.52f,.006f),v(.097f,.10f,-.012f),.050f,.034f),k,sk,SKIN,.02f);U(ell(a,v(.099f,.37f,-.024f),v(.047f,.115f,.048f)),k,sk,SKIN,.03f);U(ell(a,v(.097f,.50f,.034f),v(.036f,.042f,.03f)),k,sk,SKIN,.02f);
 U(cap(a,v(.097f,.045f,-.05f),v(.104f,.034f,.09f),.040f,.034f),k,sk,SKIN,.03f);U(len(sub(a,v(.128f,.10f,-.015f)))-.018f,k,sk,SKIN,.015f);for(int i=0;i<5;i++){float x=.076f+i*.0175f,e=.158f-.0085f*i-.001f*i*i,r=i?.0115f:.0165f;U(cap(a,v(x,.024f,.095f),v(x+.002f*i,.018f,e),r,r),k,sk,SKIN,.007f);}
 // χέρια
 {V q=arm(p,v(.186f,1.42f,-.012f));float th=atan2f(q.z,q.x),t=cl(-q.y/.42f,0,1),r=len(v(q.x,0,q.z)),sd=p.x>0?2.f:5.f;U(cap(q,v(0,0,0),v(0,-.29f,0),.056f,.044f),A,sk,SKIN,.03f);U(ell(q,v(.004f,-.15f,.006f),v(.05f,.09f,.052f)),A,sk,SKIN,.02f);U(cap(q,v(0,-.29f,0),v(0,-.565f,.006f),.046f,.030f),E,sk,SKIN,.015f);U(ell(q,v(.004f,-.36f,0),v(.045f,.085f,.045f)),E,sk,SKIN,.02f);hand(q,-.575f,1.12f,E,sk,SKIN,0,0);
  float R=.070f+.050f*t+.010f*sinf(th*5+q.y*13),h=-.375f+.075f*tri(th*1.45f+sd)+.05f*N(v(th*4,sd,0),2);float d=mx(fabsf(r-R)-.0125f,mx(h-q.y,q.y-.015f))*.65f;U(d,A,cr,CLOTH,.006f);if(rec){L[np].d=d+.10f*(1-ss(.55f,.9f,t));L[np].b=E;L[np].c=cr;L[np].m=CLOTH;np++;}float R2=.082f+.05f*t+.012f*sinf(th*4+q.y*9+2),h2=-.17f+.06f*tri(th*1.3f+sd+.4f)+.04f*N(v(th*5,sd,3),2);U(mx(fabsf(r-R2)-.0125f,mx(h2-q.y,q.y-.02f))*.65f,A,cr2,CLOTH,.006f);}
 face(p,sk,gr2,0x6d3f35,0);
 {float st=.007f*sinf(tb*22+p.y*26);PAINT(mx(fabsf(p.y-1.742f+.05f*ax)-.0025f,.05f-p.z),sk2,SKIN);
  // γένι: ρεύματα ως το στήθος
  U(ell(p,v(0,1.592f,.048f),v(.066f,.052f,.056f))-st,HEAD,gr,FUR,.012f);U(ell(a,v(.062f,1.635f,.022f),v(.022f,.045f,.035f))-st,HEAD,gr,FUR,.015f);
  for(int i=-4;i<5;i++){float w=.018f*sinf(i*2.4f+p.y*28),e=1.265f+.0090f*i*i+.05f*hs(i+9,3,3);U(cap(p,v(i*.0145f+w*.4f,1.575f,.086f-.0035f*i*i*.6f),v(i*.0175f+w,e,.196f-.0030f*i*i),.0225f,.0110f)-st*.45f,HEAD,i&1?gr2:gr,FUR,.012f);}
  U(cap(a,v(.004f,1.635f,.104f),v(.040f,1.612f,.092f),.0140f,.0125f),HEAD,gr,FUR,.004f);U(cap(a,v(.040f,1.612f,.092f),v(.058f,1.545f,.090f),.0125f,.006f),HEAD,gr,FUR,.006f);
  // μαλλιά ως τους ώμους
  float d=mx(ell(p,v(0,1.705f,-.022f),v(.095f,.106f,.100f))-st,p.z-.035f);U(d,HEAD,gr,FUR,.01f);U(mx(ell(p,v(0,1.760f,-.004f),v(.090f,.062f,.094f))-st*1.3f,1.765f-p.y),HEAD,gr,FUR,.01f);
  for(int i=-6;i<7;i++){float t=i*.34f,w=.016f*sinf(p.y*30+i*1.9f),e=1.40f+.05f*hs(i+11,5,2);V c=v(sinf(t)*.088f,1.70f,-.018f-cosf(t)*.084f),g=v(sinf(t)*.128f+w,e,-.012f-cosf(t)*.110f+w*.4f);U(cap(p,c,g,.0245f,.0105f)-st*.5f,HEAD,i&1?gr2:gr,FUR,.012f);}}
 // κόκκινο τσεμπέρι στο μέτωπο, με ουρές δεξιά
 {V h=rx(sub(p,v(0,1.753f,-.006f)),.10f);float r=len(v(h.x,0,h.z/1.08f));U(mx(fabsf(r-.0985f-.003f*sinf(h.y*190+tb*3))-.0125f,fabsf(h.y)-.0245f)*.8f,HEAD,red,CLOTH,.004f);PAINT(mx(mx(fabsf(h.y+.004f*sinf(tb*4))-.0022f,r-.13f),.09f-r),red2,CLOTH);U(ell(p,v(-.100f,1.742f,-.048f),v(.022f,.024f,.022f)),HEAD,red,CLOTH,.006f);
  for(int i=0;i<2;i++){V s=v(-.108f,1.74f,-.055f),e=i?v(-.185f,1.60f,-.125f):v(-.205f,1.68f,-.090f),m=i?v(-.158f,1.69f,-.09f):v(-.155f,1.735f,-.075f);float w=.010f*sinf(p.y*60+p.x*40);U(mn(cap(v(p.x,p.y+w*.3f,p.z*1.0f),s,m,.0135f,.020f),cap(v(p.x,p.y+w*.4f,p.z),m,e,.020f,.009f)),HEAD,i?red2:red,CLOTH,.006f);}}
 CUT(p.y,0);
}

static float gpat(float u,float w){return sinf(u*52+1.9f*sinf(w*80))*sinf(w*88+1.4f*sinf(u*46));} // κλαδωτό κέντημα
static void graf(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);
 const int sk=0x9c806c,sk2=0x6b4c42,rb=0x1c1822,ve=0x35202e,tr=0x2c1c29,red=0x6d191c,red2=0x541215,gd=0x9a7430,gd2=0x4a3719,bt=0x17130f,ha=0x2b2725,wh=0xb7ab94;
 float tb=atan2f(p.x,p.z);V z=v(p.x,p.y,p.z/.76f);
 // γιλέκο
 U(cap(z,v(0,1.03f,0),v(0,1.14f,0),.132f,.130f)*.8f,BODY,ve,CLOTH,0);U(cap(z,v(0,1.17f,0),v(0,1.34f,-.008f),.134f,.152f)*.8f,BODY,ve,CLOTH,.03f);U(cap(a,v(0,1.415f,-.01f),v(.140f,1.425f,-.012f),.058f,.052f),BODY,rb,CLOTH,.05f);
 {float f=-p.z,y=mx(1.13f-p.y,p.y-1.455f);PAINT(mx(mx(fabsf(p.x+.034f)-.026f,f),y),gd2,CLOTH);PAINT(mx(mx(fabsf(p.x+.034f)-.022f,f),mx(y,-.05f-gpat(p.y*.75f,p.x))),gd,CLOTH);PAINT(mx(mx(fabsf(fabsf(p.x+.034f)-.027f)-.0045f,f),y),gd,CLOTH);for(int i=0;i<6;i++)U(len(sub(p,v(.018f,1.165f+i*.05f,.110f+.012f*sinf(i*.5f)-(i>4?.012f:0))))-.0115f,BODY,gd,METAL,.002f);}
 {float r=len(v(p.x,0,p.z+.006f));U(mx(fabsf(r-.070f-.02f*cl((1.47f-p.y)/.05f,0,1))-.0115f,mx((.22f-fabsf(tb))*r,fabsf(p.y-1.485f)-.040f))*.75f,BODY,ve,CLOTH,.006f);PAINT(mx(fabsf(p.y-1.518f)-.009f,mx(r-.1f,.05f-r)),gd,CLOTH);}
 // βράκα φαρδιά, μπότες
 {V q=v(a.x-.098f,p.y,a.z);float th=atan2f(q.x,q.z);U(ell(q,v(0,.73f,0),v(.120f,.285f,.135f))*.85f-.008f*sinf(th*9+p.y*3),l,tr,CLOTH,.02f);U(ell(p,v(0,.93f,0),v(.145f,.11f,.12f)),HIP,tr,CLOTH,.05f);}
 U(cap(a,v(.095f,.93f,0),v(.095f,.52f,.006f),.074f,.055f),l,tr,CLOTH,.02f);{float w=.0045f*sinf(p.y*85+a.x*30)*ss(.35f,.12f,p.y);U(cap(a,v(.095f,.50f,.004f),v(.095f,.10f,-.012f),.062f,.045f)-w,k,bt,LEATHER,.01f);U(mx(len(v(a.x-.095f,0,p.z-.004f))-.069f,fabsf(p.y-.485f)-.018f)*.9f,k,bt,LEATHER,.006f);U(cap(a,v(.096f,.052f,-.045f),v(.103f,.044f,.125f),.044f,.042f),k,bt,LEATHER,.02f);U(box(a,v(.1f,.014f,.045f),v(.047f,.014f,.125f),.012f),k,0x2a1f16,LEATHER,.002f);}
 // κόκκινο ζωνάρι, ζώνη λοξή, δυο χρυσές φούντες
 {float r=len(v(p.x,0,p.z/.78f));U(mx(fabsf(p.y-1.065f)-.060f,r-.152f-.0055f*sinf(p.y*120+tb*2))*.8f,BODY,red,CLOTH,.008f);PAINT(mx(fabsf(sinf(p.y*120+tb*2)+1)-.3f,mx(fabsf(p.y-1.065f)-.062f,r-.165f)),red2,CLOTH);U(mx(fabsf(p.y-1.035f+.16f*p.x)-.0155f,r-.165f)*.8f,BODY,0x5a4224,LEATHER,.004f);PAINT(mx(mx(fabsf(fabsf(p.y-1.035f+.16f*p.x)-.0125f)-.0035f,.156f-r),r-.18f),gd,METAL);
  for(int i=0;i<2;i++){V c=i?v(.030f,1.02f,.148f):v(-.085f,1.035f,.130f);float n=i?.10f:.16f;U(len(sub(p,c))-(i?.017f:.024f),BODY,gd,METAL,.003f);U(cap(p,c,v(c.x,c.y-n*.55f,c.z+.022f),.008f,.008f),HIP,gd,CLOTH,.003f);U(cap(p,v(c.x,c.y-n*.55f,c.z+.022f),v(c.x,c.y-n*1.15f,c.z+.034f),.013f,.022f)-.002f*sinf(atan2f(p.x-c.x,p.z-c.z)*8),HIP,gd,CLOTH,.003f);}}
 // μακρύ πανωφόρι: στενό πάνω, ανοιχτό μπροστά, χρυσή μπορντούρα, κόκκινη φόδρα
 {float t=cl((1.10f-p.y)/.86f,0,1),r=len(v(p.x*mix(.90f,1,t),0,p.z)),up=ss(1.0f,1.42f,p.y),R=mix(.150f,.335f,powf(t,.85f))+.018f*up+.017f*t*sinf(tb*9+1.2f),op=mix(.42f,.50f,t)+.16f*ss(1.16f,1.36f,p.y)-.25f*ss(1.38f,1.46f,p.y),e=(fabsf(tb)-op)*r;
  float d=mx(fabsf(r-R)-.0165f,mx(-e,mx(p.y-1.455f,.235f+.012f*sinf(tb*5)-p.y)))*.62f;skirtT=t*.72f;U(mx(d,p.y-1.04f),100,rb,CLOTH,.006f);U(mx(d,1.02f-p.y),BODY,rb,CLOTH,.006f);
  float on=mx(fabsf(r-R)-.03f,mx(p.y-1.47f,.2f-p.y)),w=.036f+.020f*t;PAINT(mx(mx(on,p.y-1.2f),r-R+.006f),red,CLOTH);PAINT(mx(on,mx(-e-.02f,e-w)),gd2,CLOTH);PAINT(mx(on,mx(mx(-e,e-w+.006f),-.02f-gpat(p.y,e))),gd,CLOTH);PAINT(mx(on,mn(fabsf(e-.004f)-.0055f,fabsf(e-w)-.0045f)),gd,CLOTH);
  float y=p.y-.235f,hb=.050f+.105f*expf(-mx(e,0)*9);PAINT(mx(mx(on,R-.012f-r),mx(-e,y-hb)),gd2,CLOTH);PAINT(mx(mx(on,R-.012f-r),mx(mx(-e,y-hb+.004f),-.02f-gpat(tb*.33f,y))),gd,CLOTH);PAINT(mx(mx(on,R-.012f-r),mx(-e,mn(fabsf(y-.012f)-.0065f,fabsf(y-hb)-.0055f))),gd,CLOTH);
  // φόδρα που φαίνεται στο άνοιγμα
  float R2=R-.022f,d2=mx(fabsf(r-R2)-.0125f,mx(mx(-e-.055f*ss(1.0f,.6f,p.y),e-.05f),mx(p.y-.98f,.19f+.10f*fabsf(tri(tb*2))*.5f-p.y)))*.62f;U(d2,100,red,CLOTH,.003f);}
 // μανίκια: φαρδαίνουν στον καρπό
 {V q=arm(p,v(.166f,1.425f,-.012f));float t=cl(-q.y/.5f,0,1),th=atan2f(q.z,q.x),r=len(v(q.x,0,q.z)),R=.054f+.020f*t+.066f*powf(t,3.f)+.005f*sinf(th*4+q.y*15),h=-.455f-.075f*ss(-.2f,1.f,-cosf(th-1.57f));float d=mx(r-R,mx(h-q.y,q.y-.012f))*.75f;U(mn(d,len(q)-.054f),A,rb,CLOTH,.03f);if(rec){L[np].d=d+.10f*(1-ss(.5f,.85f,t));L[np].b=E;L[np].c=rb;L[np].m=CLOTH;np++;}CUT(mx(r-R+.024f,mx(-.62f-q.y,q.y+.36f)),.004f);
  float cb=mx(mx(R-.012f-r,r-R-.012f),-.64f-q.y);PAINT(mx(cb,q.y-h-.10f),gd2,CLOTH);PAINT(mx(cb,mx(q.y-h-.094f,-.03f-gpat(th*.12f,q.y))),gd,CLOTH);PAINT(mx(cb,mn(fabsf(q.y-h-.006f)-.0085f,fabsf(q.y-h-.10f)-.006f)),gd,CLOTH);PAINT(mx(r-R+.012f,mx(q.y+.34f,h-.02f-q.y)),red,CLOTH);
  U(mx(len(v(q.x,0,q.z))-.040f-.005f*sinf(th*8),mx(-.535f-q.y,q.y+.40f))*.8f,E,wh,CLOTH,.003f);U(cap(q,v(0,-.30f,0),v(0,-.565f,.006f),.036f,.026f),E,sk,SKIN,0);hand(q,-.572f,1.06f,E,sk,SKIN,0,0);PAINT(q.y+.648f+.012f*N(q,40),0x14121a,SKIN);}
 // πρόσωπο: ρουφηγμένα μάγουλα, μαύροι κύκλοι, λεπτό μουστάκι
 face(p,sk,ha,0x70463c,1);PAINT(mx(mx(ell(a,v(.032f,1.684f,.086f),v(.025f,.018f,.03f)),.012f-len(sub(a,v(.031f,1.689f,.079f)))),-1),sk2,SKIN);PAINT(mx(fabsf(ax-.030f-.35f*(1.655f-p.y))-.0028f,mx(fabsf(p.y-1.630f)-.022f,.05f-p.z)),sk2,SKIN);
 U(cap(a,v(.005f,1.632f,.104f),v(.038f,1.618f,.090f),.0095f,.0075f),HEAD,ha,FUR,.003f);U(cap(a,v(.038f,1.618f,.090f),v(.056f,1.610f,.075f),.0075f,.004f),HEAD,ha,FUR,.003f);U(ell(p,v(0,1.578f,.078f),v(.017f,.014f,.013f)),HEAD,ha,FUR,.004f);
 {float st=.007f*sinf(tb*20+p.y*34);U(mx(ell(p,v(0,1.695f,-.024f),v(.090f,.100f,.096f))-st,p.z-.012f),HEAD,ha,FUR,.01f);for(int i=-5;i<6;i++){float t=i*.38f,w=.017f*sinf(p.y*42+i*2.3f),e=1.475f+.035f*hs(i+8,2,6);V c=v(sinf(t)*.084f,1.70f,-.020f-cosf(t)*.080f),g=v(sinf(t)*.118f+w,e,-.018f-cosf(t)*.100f+w*.5f);U(cap(p,c,g,.024f,.011f)-st*.5f,HEAD,i&1?0x3d3835:ha,FUR,.012f);}}
 // φέσι με χρυσή φούντα δεξιά
 {V q=rx(sub(p,v(0,1.765f,-.012f)),-.08f);float R=mix(.0925f,.078f,cl(q.y/.12f,0,1));U(mx(len(v(q.x,0,q.z))-R,mx(-.014f-q.y,q.y-.112f))-.005f,HEAD,red,CLOTH,0);U(cap(q,v(0,.115f,0),v(-.06f,.112f,-.005f),.0065f,.0065f),HEAD,gd,CLOTH,.002f);U(cap(q,v(-.06f,.112f,-.005f),v(-.104f,.055f,-.004f),.0065f,.0065f),HEAD,gd,CLOTH,.003f);U(len(sub(q,v(-.106f,.045f,-.004f)))-.0145f,HEAD,gd,CLOTH,.002f);U(cap(q,v(-.106f,.035f,-.004f),v(-.114f,-.048f,-.002f),.0120f,.0200f)-.0022f*sinf(atan2f(q.x+.11f,q.z)*8),HEAD,gd,CLOTH,.002f);}
 CUT(p.y,0);
}
