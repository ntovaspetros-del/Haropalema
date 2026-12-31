// Η μπαρουταποθήκη: κ ο γερο-Καψάλης, προεστός με μακρύ αντερί και τζουμπέ με γούνα, λ ο Λαγουμιτζής, μάστορας με πέτσινη ποδιά και μουτζούρες. Κομπολόι, φυτίλι και φανάρι: mparouti.js
static void kapsalis(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0xb58a6a,wht=0xa7a196,ant=0xa8905e,ant2=0x6f2a26,tz=0x1f3436,fur=0x5a4230;float tb=atan2f(p.x,p.z);V z=v(p.x,p.y,p.z/.80f);
 // κορμός με κοιλίτσα
 U(cap(z,v(0,1.00f,.012f),v(0,1.14f,.018f),.172f,.170f)*.8f,BODY,ant,CLOTH,0);U(cap(z,v(0,1.16f,.012f),v(0,1.34f,-.01f),.168f,.170f)*.8f,BODY,ant,CLOTH,.04f);U(cap(a,v(0,1.410f,-.012f),v(.150f,1.415f,-.014f),.064f,.058f),BODY,ant,CLOTH,.05f);
 // αντερί ως κάτω, ριγέ
 {float t=cl((1.10f-p.y)/1.0f,0,1),r=len(v(p.x,0,p.z/.90f)),R=mix(.168f,.262f,powf(t,.85f))+.013f*t*sinf(tb*9+p.y*2);skirtT=t*.8f;U(mx((r-R)*.65f,mx(p.y-1.10f,.065f-p.y)),100,ant,CLOTH,.012f);CUT(mx((r-R+.045f)*.65f,p.y-.5f),.01f);PAINT(mx(mx(fabsf(tri(tb*20/6.2832f)+1)-.30f,r-R-.012f),mx(p.y-1.00f,-p.z+.01f)),ant2,CLOTH);PAINT(mx(mx(fabsf(p.x-.018f-.02f*sinf(p.y*3))-.0040f,-p.z),p.y-1.46f),0x4a3a22,CLOTH);}
 // φαρδύ ζωνάρι
 {float r=len(v(p.x,0,(p.z-.012f)/.80f));U(mx(fabsf(p.y-1.09f)-.060f,r-.184f-.005f*sinf(p.y*120+tb*2))*.8f,BODY,0x6a1d20,CLOTH,.008f);PAINT(mx(fabsf(fabsf(p.y-1.09f)-.040f)-.006f,.17f-r),0xb09248,CLOTH);U(cap(p,v(-.055f,1.085f,.150f),v(-.105f,.99f,.155f),.010f,.007f),BODY,0xb08d3c,METAL,.003f);}
 // τζουμπές, ανοιχτός μπροστά, με γούνινο γύρο
 {float t=cl((1.44f-p.y)/1.26f,0,1),r=len(v(p.x,0,p.z/.90f)),R=mix(.182f,.318f,powf(t,.80f))+.018f*t*sinf(tb*7+1),op=.50f+.10f*t;skirtT=cl((1.0f-p.y)/.9f,0,1)*.55f;float d=mx(mx(fabsf(r-R)-.013f,(op-fabsf(tb))*r),mx(p.y-1.45f,.17f+.01f*sinf(tb*6)-p.y))*.62f;U(d,p.y<1.02f?100:BODY,tz,CLOTH,.008f);
  float n=.008f*N(p,60);float e=mx(mx(fabsf(r-R)-.024f,fabsf(fabsf(tb)-op)*r-.026f),mx(p.y-1.44f,.18f-p.y))*.6f-n;U(e,p.y<1.02f?100:BODY,fur,FUR,.012f);U(cap(a,v(0,1.462f,-.075f),v(.095f,1.445f,-.03f),.034f,.030f)-n,BODY,fur,FUR,.02f);U(cap(a,v(.095f,1.445f,-.03f),v(.098f,1.36f,.120f),.030f,.026f)-n,BODY,fur,FUR,.02f);}
 U(cap(a,v(.095f,.50f,.006f),v(.095f,.10f,-.012f),.05f,.035f),k,0x3a3430,CLOTH,.02f);U(cap(a,v(.096f,.045f,-.05f),v(.101f,.038f,.128f),.042f,.042f),k,0x7a5a1e,LEATHER,.02f);U(cap(a,v(.095f,.95f,0),v(.095f,.52f,.006f),.08f,.055f),l,ant,CLOTH,.02f);
 {V s=arm(p,v(.172f,1.415f,-.012f));float t=cl(-s.y/.46f,0,1),th=atan2f(s.z,s.x),R=.063f+.040f*t*t+.004f*sinf(th*5+s.y*14),n=.006f*N(p,60);float d=mx(len(v(s.x,0,s.z))-R,mx(-.415f-s.y,s.y-.01f))*.78f;U(mn(d,len(s)-.063f),A,tz,CLOTH,.03f);if(rec){L[np].d=d+.09f*(1-ss(.5f,.9f,t));L[np].b=E;L[np].c=tz;L[np].m=CLOTH;np++;}CUT(mx(len(v(s.x,0,s.z))-R+.026f,mx(-.5f-s.y,s.y+.36f)),.005f);U(mx(fabsf(len(v(s.x,0,s.z))-R)-.014f,fabsf(s.y+.405f)-.022f)*.7f-n,E,fur,FUR,.006f);U(cap(s,v(0,-.34f,0),v(0,-.49f,0),.050f,.045f),E,ant,CLOTH,.004f);
  U(cap(s,v(0,-.26f,0),v(0,-.555f,.006f),.040f,.027f),E,sk,SKIN,.004f);hand(s,-.562f,.97f,E,sk,SKIN,0,0);}
 face(p,sk,wht,0x8a5648,.35f);float ta=atan2f(p.x,-p.z),n=.005f*sinf(ta*30+p.y*22);
 U(mx(ell(p,v(0,1.690f,-.022f),v(.088f,.098f,.094f))-n,mx(p.z-.020f,1.60f-p.y)),HEAD,wht,FUR,.006f);
 // κοντό άσπρο γένι και βαρύ μουστάκι
 U(ell(p,v(0,1.596f,.052f),v(.062f,.056f,.056f))-n*1.2f-.004f*N(p,60),HEAD,wht,FUR,.010f);U(ell(a,v(.060f,1.640f,.026f),v(.018f,.044f,.030f))-n*.6f,HEAD,wht,FUR,.012f);U(cap(p,v(0,1.572f,.086f),v(0,1.525f,.092f),.034f,.018f)-n,HEAD,wht,FUR,.012f);PAINT(mx(ell(p,v(0,1.612f,.108f),v(.019f,.0055f,.02f)),-1),0x7a4438,SKIN);
 U(cap(a,v(.004f,1.634f,.107f),v(.046f,1.621f,.088f),.0165f,.0125f),HEAD,0xb9b3a7,FUR,.004f);U(cap(a,v(.046f,1.621f,.088f),v(.082f,1.634f,.058f),.0125f,.005f),HEAD,0xb9b3a7,FUR,.004f);U(cap(a,v(.013f,1.721f,.091f),v(.054f,1.722f,.068f),.0105f,.0075f),HEAD,wht,FUR,.003f);
 // φέσι με τυλιγμένο μαντίλι
 {V q=rx(sub(p,v(0,1.762f,-.014f)),-.08f);float R=mix(.088f,.074f,cl(q.y/.13f,0,1)),tq=atan2f(q.x,q.z);U(mx(len(v(q.x,0,q.z))-R,mx(-.012f-q.y,q.y-.125f))-.004f,HEAD,0x5e1518,CLOTH,0);float w=q.y-.018f-.012f*sinf(tq*2+.6f);V u=v(len(v(q.x,0,q.z))-.094f,w,0);U(len(v(u.x*1.05f,u.y*.80f,0))-.027f-.005f*sinf(tq*5+q.y*90),HEAD,0x27303f,CLOTH,.004f);PAINT(mx(fabsf(tri(tq*10/6.2832f+q.y*9)+1)-.20f,mx(fabsf(w)-.034f,.088f-len(v(q.x,0,q.z)))),0x8c7440,CLOTH);U(cap(q,v(0,.125f,0),v(-.055f,.115f,-.03f),.006f,.006f),HEAD,0x15110f,FUR,0);U(cap(q,v(-.055f,.115f,-.03f),v(-.090f,.02f,-.05f),.008f,.016f),HEAD,0x15110f,FUR,.004f);}
 CUT(p.y,0);
}
static void lagoum(V p){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int l=SD(p,LL,LR),k=SD(p,KL,KR),A=SD(p,AL,AR),E=SD(p,EL,ER);const int sk=0x9c6f4c,ha=0x1a1310,sh=0xb8ab90,vr=0x33302b,lea=0x5a3820,cap1=0x26231f;float tb=atan2f(p.x,p.z),w=1.12f;V z=v(p.x,p.y,p.z/.76f);
 U(cap(z,v(0,1.02f,0),v(0,1.15f,0),.140f*w,.140f*w)*.8f,BODY,sh,CLOTH,0);U(cap(z,v(0,1.17f,0),v(0,1.34f,-.01f),.142f*w,.162f*w)*.8f,BODY,sh,CLOTH,.03f);U(cap(a,v(0,1.415f,-.01f),v(.145f*w,1.42f,-.012f),.063f,.058f),BODY,sh,CLOTH,.05f);PAINT(mx(mx(ax-.030f*ss(1.30f,1.46f,p.y),-p.z),mx(1.32f-p.y,p.y-1.47f)),sk,SKIN);
 // μαύρο μαντίλι στον λαιμό
 {V q=sub(p,v(0,1.462f,-.004f));float r=len(v(q.x,0,q.z*1.0f));U(len(v(r-.066f,q.y+.10f*cl(q.z,0,.1f)*1.4f,0))-.022f-.004f*sinf(tb*7),BODY,0x7a2320,CLOTH,.006f);U(cap(p,v(.008f,1.425f,.090f),v(.03f,1.36f,.128f),.017f,.006f),BODY,0x7a2320,CLOTH,.006f);U(cap(p,v(-.002f,1.425f,.090f),v(-.024f,1.37f,.126f),.016f,.006f),BODY,0x7a2320,CLOTH,.006f);}
 // βράκα
 U(ell(a,v(.092f,.76f,0),v(.122f,.27f,.137f))*.85f-.007f*sinf(atan2f(a.z,a.x-.09f)*8+p.y*4),l,vr,CLOTH,.04f);U(ell(p,v(0,.93f,0),v(.150f*w,.115f,.125f)),HIP,vr,CLOTH,.05f);U(cap(a,v(.095f,.95f,0),v(.095f,.52f,.006f),.082f,.066f),l,vr,CLOTH,.02f);
 // πέτσινη ποδιά, δεμένη στη μέση και στον λαιμό
 {float r=len(v(p.x,0,p.z/.80f)),t=cl((1.08f-p.y)/.5f,0,1),R=.176f+.050f*t,wd=p.y>1.08f?mix(.80f,.52f,ss(1.10f,1.34f,p.y)):.86f-.06f*t;skirtT=t*.5f;float d=mx(mx(fabsf(r-R+(p.y>1.1f?.004f:0))-.0105f,(fabsf(tb)-wd)*r),mx(p.y-1.355f,.585f+.012f*sinf(p.x*22)-p.y))*.65f;U(d,p.y<1.0f?100:BODY,lea,LEATHER,.004f);PAINT(mx(mx(fabsf((fabsf(tb)-wd)*r+.012f)-.0022f,-p.z),mx(p.y-1.35f,.6f-p.y)),0xa58a5c,LEATHER);U(mx(fabsf(p.y-1.075f)-.016f,r-.183f)*.8f,BODY,0x3a2212,LEATHER,.003f);U(cap(a,v(.070f,1.345f,.130f),v(.062f,1.47f,.02f),.0085f,.0085f),BODY,0x3a2212,LEATHER,.003f);
  // τσέπη με εργαλεία
  U(box(p,v(-.055f,.94f,.180f),v(.055f,.050f,.017f),.012f),HIP,0x4a2d18,LEATHER,.004f);U(cap(p,v(-.080f,.96f,.186f),v(-.088f,1.065f,.184f),.009f,.008f),HIP,0x8a6a42,BONE,0);U(cap(p,v(-.045f,.96f,.186f),v(-.040f,1.045f,.186f),.007f,.004f),HIP,0x9a9a94,METAL,0);U(cap(p,v(-.022f,.96f,.186f),v(-.012f,1.03f,.188f),.0075f,.0075f),HIP,0x6d5a40,BONE,0);}
 U(cap(a,v(.095f,.52f,.006f),v(.095f,.10f,-.012f),.053f,.037f),k,0x6d5f49,CLOTH,.02f);U(ell(a,v(.097f,.38f,-.024f),v(.049f,.115f,.050f)),k,0x6d5f49,CLOTH,.03f);for(int i=0;i<4;i++)PAINT(mx(fabsf(p.y-.17f-i*.075f+.3f*(a.x-.095f)*(i&1?1:-1))-.007f,p.y-.46f),0x2c1c13,LEATHER);U(cap(a,v(.096f,.045f,-.05f),v(.101f,.040f,.122f),.043f,.044f),k,0x2c1c13,LEATHER,.02f);
 // μανίκια ανεβασμένα
 {V s=arm(p,v(.170f,1.418f,-.012f));float t=cl(-s.y/.46f,0,1),th=atan2f(s.z,s.x),R=.060f+.014f*t+.005f*sinf(th*5+s.y*14);float d=mx(len(v(s.x,0,s.z))-R,mx(-.255f-s.y,s.y-.01f))*.78f;U(mn(d,len(s)-.060f),A,sh,CLOTH,.03f);U(mx(len(v(s.x,0,s.z))-.068f-.004f*sinf(s.y*160+th*2),fabsf(s.y+.245f)-.024f)*.8f,A,sh,CLOTH,.006f);
  U(cap(s,v(0,-.24f,0),v(0,-.40f,.004f),.046f,.044f),E,sk,SKIN,.004f);U(cap(s,v(0,-.40f,.004f),v(0,-.555f,.006f),.044f,.030f),E,sk,SKIN,.01f);hand(s,-.562f,1.04f,E,sk,SKIN,0,0);PAINT(mx(-N(p,24)*.03f+.004f,s.y+.33f),0x3a2a1f,SKIN);}
 face(p,sk,ha,0x80503c,.25f);float ta=atan2f(p.x,-p.z),n=.006f*sinf(ta*26+p.y*16);
 U(mx(ell(p,v(0,1.695f,-.020f),v(.091f,.100f,.097f))-n,mx(p.z-.028f,1.605f-p.y)),HEAD,ha,FUR,.006f);
 // σκούφος, στραβά
 {V q=rz(rx(sub(p,v(0,1.752f,-.014f)),-.14f),.13f);U(mx(ell(q,v(0,-.01f,0),v(.100f,.105f,.106f))-.003f*sinf(q.y*110),-q.y-.010f),HEAD,cap1,CLOTH,.003f);U(mx(fabsf(q.y+.004f)-.019f,ell(q,v(0,-.004f,0),v(.106f,.2f,.111f))),HEAD,0x3b362f,CLOTH,.005f);}
 // μουστάκι και αξύριστα γένια, μουτζούρα από μπαρούτι
 U(cap(a,v(.004f,1.634f,.104f),v(.044f,1.622f,.085f),.0145f,.0105f),HEAD,ha,FUR,.004f);U(cap(a,v(.044f,1.622f,.085f),v(.072f,1.612f,.060f),.0105f,.005f),HEAD,ha,FUR,.004f);U(cap(a,v(.013f,1.719f,.091f),v(.054f,1.722f,.067f),.0095f,.007f),HEAD,ha,FUR,.003f);PAINT(mx(ell(p,v(0,1.605f,.038f),v(.070f,.052f,.078f)),-(p.z-.01f)),0x6b4a34,SKIN);
 PAINT(mx(ell(p,v(.050f,1.668f,.080f),v(.026f,.014f,.03f))+.012f*N(p,70),-1),0x2e241d,SKIN);PAINT(mx(ell(p,v(-.030f,1.735f,.088f),v(.030f,.010f,.03f))+.010f*N(p,70),-1),0x3a2c22,SKIN);PAINT(mx(-N(p,13)*.05f+.022f,mx(p.y-1.40f,-1)),0x7f745f,CLOTH);
 CUT(p.y,0);
}
