// Ψήσιμο υφών πάνω στο ξεδίπλωμα. Κάθε εικονοστοιχείο βρίσκει τη θέση του πάνω στο ΑΛΗΘΙΝΟ σμίλεμα (όχι στο απλοποιημένο πλέγμα) και ρωτά τι υλικό είναι εκεί.
//   εργαλεία κοινά για όλους τους χαρακτήρες: υφάνσεις, βελονιές, ραφές, κορδόνια, κεντήματα, ρυτίδες. Ο κάθε χαρακτήρας έχει δικό του αρχείο (psisimo_iroas.c)
#define TL __thread
#define main sculpt_main
#ifdef FNF
#include FNF
#else
#include "sculpt.c"
#endif
#undef main
#include <omp.h>
typedef struct{float h,r,g,b,ro,me;}M; // ύψος σε μέτρα, χρώμα γραμμικό, τραχύτητα, μέταλλο
#define TAU 6.2831853f
static inline float lin(float s){return s<=.04045f?s/12.92f:powf((s+.055f)/1.055f,2.4f);} static inline float srg(float l){l=cl(l,0,1);return l<=.0031308f?l*12.92f:1.055f*powf(l,1/2.4f)-.055f;}
static inline V rgb(int c){return v(lin((c>>16)/255.f),lin((c>>8&255)/255.f),lin((c&255)/255.f));}
static inline V mv(V a,V b,float t){return v(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t));} static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline V add3(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V crs(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline V nrm(V a){return mul(a,1/(len(a)+1e-12f));}
static inline float gs(float x,float w){x/=w;return expf(-x*x);} static inline float fr(float x){return x-floorf(x);} static inline float sq(float x){return x*x;}
static float fbm(V p,float s,int o){float a=.5f,r=0;for(int i=0;i<o;i++){r+=a*N(p,s);s*=2.03f;a*=.5f;}return r;}
static float rdg(V p,float s,int o){float a=.5f,r=0;for(int i=0;i<o;i++){r+=a*(1-fabsf(N(p,s)));s*=2.1f;a*=.5f;}return r;} // κορυφογραμμές: τσαλάκες, φλέβες, ρωγμές
// κελιά: απόσταση από το κοντινότερο κέντρο (πόροι, κόκκος δέρματος). id: τυχαίος αριθμός του κελιού
static float cell(V p,float s,float*id,float*edge){p=mul(p,s);int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float b=9,b2=9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){int X=x+i,Y=y+j,Z=z+k;V c=v(X+hs(X,Y,Z),Y+hs(X+17,Y,Z),Z+hs(X,Y+31,Z));float d=len(sub(p,c));if(d<b){b2=b;b=d;if(id)*id=hs(X+5,Y+9,Z+3);}else if(d<b2)b2=d;}if(edge)*edge=b2-b;return b;}
static void wash(M*m,V c,float t){V a=mv(v(m->r,m->g,m->b),c,cl(t,0,1));m->r=a.x;m->g=a.y;m->b=a.z;} static void tone(M*m,float k){m->r*=k;m->g*=k;m->b*=k;}
// απλή ύφανση: κάθε κλωστή περνά πάνω και κάτω από τις άλλες. Δίνει ύψος 0..1
static float weave(float s,float t,float p){s/=p;t/=p;int a=floorf(s),b=floorf(t);float u=fr(s)*2-1,w=fr(t)*2-1;float e=sqrtf(mx(0,1-u*u*.9f)),f=sqrtf(mx(0,1-w*w*.9f));return ((a+b)&1)?e*(.55f+.45f*(1-w*w)):f*(.55f+.45f*(1-u*u));}
static float twill(float s,float t,float p){float u=fr((s+t)/p);return 1-sq(u*2-1);}
// βελονιά: μικρές παύλες στη σειρά. Επιστρέφει κάλυψη 0..1
static float dash(float al,float off,float pitch,float ln,float w){float f=(fr(al/pitch)-.5f)*pitch;float d=sqrtf(sq(mx(fabsf(f)-ln*.5f,0))+off*off);return 1-ss(w*.55f,w,d);}
// ραφή: αυλάκι, μάζεμα του υφάσματος γύρω του, και γαζί στη μία πλευρά ή και στις δύο
static void seam(M*m,float d,float al,V th,int two,float k){m->h-=.0011f*k*gs(d,.0019f);{float z=N(v(al*55,d*30,3),1)+.5f*N(v(al*120,d*40,8),1);m->h+=.0008f*k*z*expf(-fabsf(d)/.009f)*(1-gs(d,.002f));}tone(m,1-.42f*gs(d,.0017f));
 for(int q=-1;q<=two;q+=2){float c=dash(al+.002f*q,d-.0052f*q,.0092f,.0052f,.0015f);m->h+=.0006f*k*c-.0005f*k*gs(d-.0052f*q,.0024f);wash(m,th,c*.85f);}}
static void stitch(M*m,float d,float al,V th,float k){float c=dash(al,d,.0092f,.0054f,.0015f);m->h+=.0007f*k*c-.0005f*k*gs(d,.0026f);wash(m,th,c*.88f);}
// κορδόνι: στριφτό. u: -1..1 στο πλάτος, al: κατά μήκος
static void cord(M*m,float u,float al,float tw,V lt,V dk,float ht){float a=1-ss(.86f,1.f,fabsf(u));if(a<=0)return;float s=.5f+.5f*sinf(al*TAU/tw+u*2.3f);m->h+=ht*sqrtf(mx(0,1-u*u))*(.72f+.28f*s)*a;wash(m,mv(dk,lt,s*.8f+.2f*(1-u*u)),a);m->ro=mix(m->ro,.50f,a);m->me=mix(m->me,.30f,a);}
// πλεξίδα (γαϊτάνι): δύο δέσμες που σταυρώνουν
static void braid(M*m,float u,float al,float tw,V lt,V dk,float ht){float a=1-ss(.90f,1.f,fabsf(u));if(a<=0)return;float s1=fabsf(sinf(al*TAU*.5f/tw+u*1.5f)),s2=fabsf(sinf(al*TAU*.5f/tw-u*1.5f+1.57f)),s=u>0?s1:s2,g=gs(u,.16f);s*=1-.5f*g;m->h+=ht*(.55f+.45f*s)*a;wash(m,mv(dk,lt,cl(s*1.1f,0,1)),a);m->ro=mix(m->ro,.48f,a);m->me=mix(m->me,.32f,a);}
// κληματσίδα: κυματιστός βλαστός με σπείρες δεξιά κι αριστερά. s: στο πλάτος, t: κατά μήκος. Επιστρέφει απόσταση από την κλωστή
static float vine(float s,float t,float L,float A,float*al){float b=9;*al=0;{float k=TAU/L,x=A*.42f*sinf(t*k),dx=A*.42f*k*cosf(t*k);b=fabsf(s-x)/sqrtf(1+dx*dx);*al=t;}
 for(int q=-1;q<2;q++){float c=(floorf(t/(L*.5f))+q+.5f)*L*.5f;int od=((int)floorf(c/(L*.5f)))&1;float sg=od?1:-1,x=s-sg*A*.40f,y=t-c,r=sqrtf(x*x+y*y),R=A*.60f;if(r>R*1.1f)continue;float f=atan2f(y,x*sg)/TAU,g=R*.36f;/* βήμα σπείρας */float n=r/g-f;float d=fabsf(n-roundf(n))*g;if(r>R)d=sqrtf(d*d+sq(r-R));if(r<.0022f)d=mn(d,r*.4f);if(d<b){b=d;*al=r*(f+4)*5;}}
 return b;}
// γραμμή ρυτίδας σε επίπεδο (x,y): αυλάκι με μαλακά χείλη
static float seg2(float x,float y,float ax,float ay,float bx,float by,float*t){float px=x-ax,py=y-ay,dx=bx-ax,dy=by-ay,h=cl((px*dx+py*dy)/(dx*dx+dy*dy),0,1);if(t)*t=h;return sqrtf(sq(px-dx*h)+sq(py-dy*h));}
static void crease(M*m,float d,float w,float dp,V red){m->h-=dp*gs(d,w);m->h+=dp*.35f*gs(d-w*2.2f,w*1.3f);wash(m,mul(v(m->r*red.x,m->g*red.y,m->b*red.z),1),.75f*gs(d,w*.9f));}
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

typedef struct{int j,np,pt;float d2,cv,cc,ao;V n;int c,m,b,fi;float hem,pd,pe;int ec;float st;V sc;int bc;}Q; // νικητής, πλήθος, βαφή, απόσταση του δεύτερου, κυρτό, κοίλο. Γενικά: χρώμα, υλικό, κόκαλο, πρώτο κομμάτι του προσώπου, απόσταση από την άκρη του ρούχου, βάθος μέσα στη βαφή
