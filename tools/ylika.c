// Υλικά του περιβάλλοντος: ψήνει υφές που επαναλαμβάνονται χωρίς ραφή. Όλα από δικούς μας τύπους, χωρίς ξένες φωτογραφίες.
//   gcc -O3 -march=native -ffast-math -fopenmp ylika.c -lm -o /tmp/ylika && /tmp/ylika <φάκελος> <N τοίχων> <N εδάφους>     μετά: ylika.py
// Τοίχοι (ανάγλυφο: κλίση u, κλίση v, ύψος): 0 ασβέστης 1 λιθοδομή 2 πέτρα 3 ξύλο (νερά κατά u) 4 κεραμίδι 5 σίδερο 6 δέρμα 7 πανί
// Έδαφος (χρώμα + ανάγλυφο): χώμα, πλάκες, χαλίκι. Και ίχνη: πατημασιές και ροδιές, μόνο ανάγλυφο
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F;typedef struct{F x,y,z;}V;
static F cl(F x,F a,F b){return x<a?a:x>b?b:x;} static F ss(F a,F b,F x){F t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);} static F mix(F a,F b,F t){return a+(b-a)*t;} static F fr(F x){return x-floorf(x);}
static F h2(int x,int y,int s){unsigned h=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)s*2246822519u;h=(h^h>>13)*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static int im(int a,int p){a%=p;return a<0?a+p:a;}
// θόρυβος με περίοδο px, py
static F vn(F x,F y,int px,int py,int s){int i=(int)floorf(x),j=(int)floorf(y);F u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);int a=im(i,px),b=im(i+1,px),c=im(j,py),d=im(j+1,py);return mix(mix(h2(a,c,s),h2(b,c,s),u),mix(h2(a,d,s),h2(b,d,s),u),v)*2-1;}
static F fb(F u,F v,int px,int py,int o,int s){F a=0,w=.5,t=0;for(int i=0;i<o;i++){a+=w*vn(u*px,v*py,px,py,s+i*17);t+=w;w*=.5;px*=2;py*=2;}return a/t;}
// κελιά: απόσταση από το σύνορο, με στρογγυλεμένες γωνίες. n: πόσα κελιά, ay: πόσο πλακωτά, jit, row: σε σειρές σαν λιθοδομή
typedef struct{F e,c;int id;F dx,dy;}C;
static F KS=26;
#pragma omp threadprivate(KS)
static C cell(F u,F v,int nx,int ny,F ay,F jit,int row,int s,F rnd){
  F x=u*nx,y=v*ny;int i=(int)floorf(x),j=(int)floorf(y);F b=1e9,bx=0,by=0,bw=0;int id=0;struct{F x,y,w;int id;}P[49];int n=0;
  for(int q=-3;q<=3;q++)for(int p=-3;p<=3;p++){int a=im(i+p,nx),c=im(j+q,ny);F w=(h2(a,c,s+5)-.5f)*rnd;F X=i+p+.5f+(h2(a,c,s)-.5f)*jit+(row&&(c&1)?.5f:0),Y=j+q+.5f+(h2(a,c,s+1)-.5f)*jit*(row?.55f:1);F dx=(X-x)/nx,dy=(Y-y)/ny*ay,d=dx*dx+dy*dy-w/nx/nx;P[n].x=dx;P[n].y=dy;P[n].w=w/nx/nx;P[n].id=c*nx+a;if(d<b){b=d;bx=dx;by=dy;bw=w/nx/nx;id=P[n].id;}n++;}
  F e=1e9,k=KS*nx,acc=0;for(int q=0;q<n;q++){F dx=P[q].x-bx,dy=P[q].y-by,l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)continue;F d=(P[q].x*P[q].x+P[q].y*P[q].y-P[q].w-(bx*bx+by*by-bw))/(2*l);if(d<e)e=d;acc+=expf(-k*d);}
  C r;r.e=-logf(acc+1e-20f)/k;r.c=sqrtf(bx*bx+by*by);r.id=id;r.dx=bx;r.dy=by;return r;}
static int N;static F*H,*A;static char*DIR;
#define AT(a,i,j) a[im(j,N)*N+im(i,N)]
static void blurcav(F*o,int r){ // πόσο χωμένο είναι κάθε σημείο από τη γειτονιά του
  F*t=malloc(sizeof(F)*N*N);
#pragma omp parallel for
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){F a=0;for(int k=-r;k<=r;k++)a+=AT(H,i+k,j);t[j*N+i]=a/(2*r+1);}
#pragma omp parallel for
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){F a=0;for(int k=-r;k<=r;k++)a+=AT(t,i,j+k);o[j*N+i]=H[j*N+i]-a/(2*r+1);}free(t);}
static int cf(const void*a,const void*b){F d=*(F*)a-*(F*)b;return d<0?-1:d>0;}
static void wr(const char*n,unsigned char*b,int w,int h,int c){char f[512];sprintf(f,"%s/%s",DIR,n);FILE*o=fopen(f,"wb");fprintf(o,"P%d\n%d %d\n255\n",c==3?6:5,w,h);fwrite(b,1,(size_t)w*h*c,o);fclose(o);}
// ανάγλυφο: τρεις γκρι εικόνες δίπλα δίπλα. Η κλίση κανονικοποιείται στο 98ο εκατοστημόριο
static void relief(const char*n){F*g=malloc(sizeof(F)*N*N);
#pragma omp parallel for
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){F a=AT(H,i+1,j)-AT(H,i-1,j),b=AT(H,i,j+1)-AT(H,i,j-1);g[j*N+i]=sqrtf(a*a+b*b);}
  int m=0;F*q=malloc(sizeof(F)*(N*N/16+1));for(int i=0;i<N*N;i+=16)q[m++]=g[i];qsort(q,m,sizeof(F),cf);F S=q[(int)(m*.985f)]*1.25f+1e-9f;m=0;for(int i=0;i<N*N;i+=16)q[m++]=H[i];qsort(q,m,sizeof(F),cf);F lo=q[(int)(m*.005f)],hi=q[(int)(m*.995f)];
  unsigned char*o=malloc((size_t)N*N*3);for(int j=0;j<N;j++)for(int i=0;i<N;i++){F a=AT(H,i+1,j)-AT(H,i-1,j),b=AT(H,i,j+1)-AT(H,i,j-1);o[j*3*N+i]=cl(.5f+.5f*a/S,0,1)*255+.5f;o[j*3*N+N+i]=cl(.5f+.5f*b/S,0,1)*255+.5f;o[j*3*N+2*N+i]=cl((H[j*N+i]-lo)/(hi-lo),0,1)*255+.5f;}
  wr(n,o,3*N,N,1);printf("%s κλίση %.4f ύψος %.4f\n",n,S*N/2,hi-lo);free(g);free(q);free(o);}
static void color(const char*n){unsigned char*o=malloc((size_t)N*N*3);for(int i=0;i<N*N*3;i++){F c=cl(A[i],0,1);c=c<=.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;o[i]=c*255+.5f;}wr(n,o,N,N,3);free(o);}
#define EACH(...) _Pragma("omp parallel for schedule(dynamic,16)") for(int j=0;j<N;j++)for(int i=0;i<N;i++){F u=(i+.5f)/N,v=(j+.5f)/N;F h=0;__VA_ARGS__;H[j*N+i]=h;}
static V hx(int c){V r;F a[3]={(c>>16&255)/255.f,(c>>8&255)/255.f,(c&255)/255.f};for(int i=0;i<3;i++)a[i]=a[i]<=.04045f?a[i]/12.92f:powf((a[i]+.055f)/1.055f,2.4f);r.x=a[0];r.y=a[1];r.z=a[2];return r;}
static V mv(V a,V b,F t){return (V){mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t)};} static V sc(V a,F k){return (V){a.x*k,a.y*k,a.z*k};}
// ρωγμή: στενή γραμμή στα σύνορα μεγάλων στραβών κελιών, που σβήνει κατά τόπους
static F crack(F u,F v,int n,int s,F w,F keep){F a=u+.030f*fb(u,v,4,4,4,s+3),b=v+.030f*fb(u,v,4,4,4,s+9);KS=400;C c=cell(fr(a),fr(b),n,n,1,.95f,0,s,0);KS=26;F m=ss(keep,keep+.25f,fb(u,v,3,3,3,s+21)*.5f+.5f);return (1-ss(0,w,c.e))*m;}
static F pebb(F u,F v,int n,int s,F dens,F sz,int*id);static F pits(F u,F v,int n,int s,F d,F z){int q;return pebb(u,v,n,s,d*ss(-.2f,.3f,fb(u,v,4,4,3,s+50))*1.6f,z,&q);}
static void plaster(){EACH( // μυστρί: φαρδιές κινήσεις, λίγες φουσκάλες, τρυπάκια, λεπτές ρωγμές
  F a=fb(u+.02f*fb(u,v,3,3,3,7),v,3,5,3,11);F t=fb(u+.10f*a,v+.05f*a,7,18,3,31);F g=fb(u,v,64,64,3,51);F pit=pits(u,v,34,71,.16f,.34f);F c1=crack(u,v,4,91,.0016f,.42f),c2=crack(u,v,9,97,.0009f,.58f);h=a*.9f+t*.34f+g*.055f-pit*.28f-c1*.85f-c2*.40f;)}
static void rubble(){EACH( // αργολιθοδομή: άνισες πέτρες σε χοντρές σειρές, σφηνάκια, κονίαμα χωμένο
  F a=fr(u+.012f*fb(u,v,6,6,3,3)),b=fr(v+.012f*fb(u,v,6,6,3,5));C c=cell(a,b,5,11,1.25f,.80f,1,203,.55f);F r=h2(c.id,3,7);F e=c.e-.0030f-.0032f*fb(u,v,18,18,2,9);F st=ss(0,.011f,e);F face=.72f+.20f*r+fb(u+r,v,9,9,4,13)*.16f+(c.dx*(r-.5f)*5+c.dy*(h2(c.id,5,7)-.5f)*6);
  C w=cell(a,b,15,26,1,.9f,0,231,.3f);F chip=ss(0,.007f,w.e-.003f)*(h2(w.id,1,2)<.30f);F mort=.16f+fb(u,v,30,30,3,17)*.10f;h=mix(mix(mort,.42f+fb(u,v,26,26,2,5)*.08f,chip),face,st);)}
static void stone(){EACH(F a=fb(u,v,4,4,5,301),b=fb(u+.06f*a,v,16,16,4,311);F ch=fb(u*1.f+.05f*b,v,10,46,2,321);F pit=fmaxf(pits(u,v,20,331,.34f,.42f),pits(u,v,46,337,.40f,.44f)*.6f);h=a*.8f+b*.42f+ch*.16f*ss(-.1f,.4f,a)-pit*.34f-crack(u,v,3,341,.0022f,.55f)*.7f;)}
static void wood(){EACH( // νερά κατά u, ρόζοι που τα σπρώχνουν, σκισίματα, χνούδι
  F y=v;F kn=0;for(int q=0;q<5;q++){F kx=h2(q,1,401),ky=h2(q,2,401),s=.012f+.016f*h2(q,3,401);F dx=u-kx,dy=v-ky;dx-=roundf(dx);dy-=roundf(dy);F d=sqrtf(dx*dx*.16f+dy*dy);y+=s*1.5f*dy/sqrtf(dy*dy+s*s*.35f)*expf(-d*d/(s*s*5));kn=fmaxf(kn,1-ss(s*.35f,s*.9f,sqrtf(dx*dx*.45f+dy*dy)));}
  F wr=.05f*fb(u,y,2,5,3,411);F ring=sinf((y+wr)*6.2831853f*17+2.2f*fb(u,y,2,9,2,417));ring=.5f+.5f*ring;ring=powf(ring,2.2f);F fi=fb(u,y+wr*.4f,5,150,3,421),f2=fb(u,y+wr*.5f,2,44,3,431);F ck=0;for(int q=0;q<17;q++){F L=.05f+.17f*h2(q,4,441),dx=u-h2(q,1,441),dy=y+wr*.6f-h2(q,2,441);dx-=roundf(dx);dy-=roundf(dy);F t=1-fabsf(dx)/L;if(t>0)ck=fmaxf(ck,(1-ss(.0006f,.0022f+.0016f*h2(q,3,441)*t,fabsf(dy+.003f*sinf(dx*40+q))))*ss(0,.35f,t));}h=ring*.30f+fi*.28f+f2*.36f-ck*1.05f+kn*.55f*(.6f+.4f*sinf(kn*22))+fb(u,v,3,3,3,451)*.20f;)}
static void tile(){EACH(F a=fb(u,v,5,5,4,501),g=fb(u,v,70,70,3,511),dr=fb(u,v,2,38,3,521);F pit=pits(u,v,38,531,.34f,.42f);F blob=ss(.30f,.50f,fb(u+.02f*g,v,9,9,4,541));h=a*.40f+g*.20f+dr*.26f-pit*.45f+blob*.16f;)}
static void iron(){EACH(C c=cell(u,v,9,9,1,.9f,0,601,.3f);F dm=c.c*c.c*9*9;F p=fmaxf(pits(u,v,24,611,.6f,.5f),pits(u,v,58,617,.6f,.5f)*.55f),q=fb(u,v,60,60,3,621);h=dm*.50f+fb(u,v,3,3,3,631)*.25f-p*.45f+q*.14f;)}
static void leather(){EACH(C c=cell(fr(u+.01f*fb(u,v,12,12,3,3)),fr(v+.01f*fb(u,v,12,12,3,5)),46,46,1,.95f,0,701,.3f);F cr=1-fabsf(fb(u+.03f*fb(u,v,5,5,3,4),v,6,11,3,711))*2;h=ss(0,.006f,c.e)*.55f+fb(u,v,6,6,4,721)*.4f-powf(cl(cr,0,1),8)*.55f;)}
static void cloth(){int K=44;EACH(F x=u*K+.16f*fb(u,v,8,8,3,801),y=v*K+.16f*fb(u,v,8,8,3,807);int a=(int)floorf(x),b=(int)floorf(y);F p=x-a-.5f,q=y-b-.5f;int o=(a+b)&1;F tx=.80f+.34f*h2(im(a,K),0,811),ty=.80f+.34f*h2(0,im(b,K),813);F war=sqrtf(fmaxf(0,.25f-p*p/tx/tx))*2*(o?1:.45f+.3f*cosf(q*3.14f)),wef=sqrtf(fmaxf(0,.25f-q*q/ty/ty))*2*(o?.45f+.3f*cosf(p*3.14f):1);h=fmaxf(war,wef)+fb(u,v,90,90,2,821)*.20f+fb(u,v,5,5,4,831)*.35f;)}
/* ---------- έδαφος ---------- */
#define PUT(c) {V k_=c;int z_=(j*N+i)*3;A[z_]=k_.x;A[z_+1]=k_.y;A[z_+2]=k_.z;}
// πέτρες σκόρπιες πάνω σε βάση. dens: πόσες, sz: μέγεθος
static F pebb(F u,F v,int n,int s,F dens,F sz,int*id){C c=cell(u,v,n,n,1,.85f,0,s,.25f);F r=h2(c.id,7,s);*id=c.id;if(r>dens)return 0;F a=h2(c.id,8,s)*6.28f,cs=cosf(a),sn=sinf(a),x=(c.dx*cs+c.dy*sn)*n,y=(-c.dx*sn+c.dy*cs)*n*(1.15f+.5f*h2(c.id,9,s)),R=sz*(.45f+.55f*h2(c.id,10,s));x+=.07f*vn(u*n*3,v*n*3,n*3,n*3,s+4);F d=sqrtf(x*x+y*y)/R;return d<1?powf(1-d*d,.42f)*(.5f+.5f*R/sz):0;}
static void earth(){V c0=hx(0x62503d),c1=hx(0x564636),c2=hx(0x70604c),ps[4]={hx(0x6e675c),hx(0x857c6c),hx(0x5a554d),hx(0x8d7f69)};EACH( // πατημένο χώμα: ήσυχο, με λίγα χαλίκια μαζεμένα κατά τόπους
  F a=fb(u,v,3,3,5,1001),b=fb(u+.04f*a,v,12,12,4,1011),g=fb(u,v,110,110,3,1021);F m=ss(.02f,.36f,fb(u,v,4,4,3,1031));int i1,i2,i3;F p1=pebb(u,v,26,1041,.05f+.30f*m,.44f,&i1),p2=pebb(u,v,58,1051,.05f+.36f*m,.44f,&i2),p3=pebb(u,v,120,1061,.10f+.30f*m,.46f,&i3);
  F cl7=ss(.18f,.42f,fb(u+.03f*b,v,26,26,3,1071));F ck=crack(u,v,11,1081,.0011f,.60f);h=a*.60f+b*.26f+g*.05f+cl7*.10f-ck*.30f;V c=mv(mv(c1,c0,ss(-.35f,.35f,a+b*.5f)),c2,ss(.05f,.5f,b)*.45f);c=sc(c,1+g*.14f-ck*.35f+cl7*.05f);
  F P=fmaxf(p1*1.f,fmaxf(p2*.52f,p3*.27f));if(P>0){int id=p1>=P?i1:p2*.52f>=P?i2+7:i3+13;V q=sc(ps[(int)(h2(id,1,1099)*3.99f)],.72f+.5f*h2(id,2,1099)+.12f*g);F e=ss(0,.16f,P);c=mv(sc(c,.80f),q,e*.92f);h+=P*.46f;}
  F st=0;for(int q=0;q<46;q++){F x=h2(q,1,1101),y=h2(q,2,1101),an=h2(q,3,1101)*6.28f,L=.010f+.022f*h2(q,4,1101);F dx=u-x,dy=v-y;dx-=roundf(dx);dy-=roundf(dy);F s=dx*cosf(an)+dy*sinf(an),t=-dx*sinf(an)+dy*cosf(an)+s*s*6*(h2(q,5,1101)-.5f);if(fabsf(s)<L)st=fmaxf(st,1-ss(.0004f,.0011f,fabsf(t)));}c=mv(c,hx(0x9a8556),st*.75f);h+=st*.07f;PUT(c))}
static void paving(){V ps[7]={hx(0x8a8375),hx(0x7c766a),hx(0x958c7a),hx(0x736d63),hx(0x8c806b),hx(0x827a6d),hx(0x9a9181)},ea=hx(0x51453a),mo=hx(0x4c5138);EACH( // πλάκες του τόπου: άνισες, φαγωμένες, με χώμα και χαλικάκι στους αρμούς
  F wx=.010f*fb(u,v,7,7,4,1201),wy=.010f*fb(u,v,7,7,4,1207);F a=fr(u+wx),b=fr(v+wy);C c=cell(a,b,9,9,1,.98f,0,1213,.62f);F r=h2(c.id,1,1213),r2=h2(c.id,2,1213),r3=h2(c.id,3,1213);F gap=.0022f+.0042f*r2+.0042f*fb(u,v,24,24,4,1219);int gone=r3<.045f;F e=c.e-gap;
  F lo=fb(u,v,3,3,3,1223),g=fb(u,v,100,100,3,1229),gm=fb(u+r,v+r2,10,10,5,1231);F dome=ss(0,.030f,e);F st=gone?0:ss(0,.0052f,e);F tilt=(c.dx*(r-.5f)+c.dy*(r2-.5f))*3.2f;F face=.62f+.16f*r+dome*.14f+gm*.16f+tilt+g*.018f-crack(u,v,7,1237,.0010f,.62f)*.14f;
  int i1,i2;F p1=pebb(u,v,70,1241,.55f,.48f,&i1),p2=pebb(u,v,130,1249,.6f,.48f,&i2);F base=.20f+.10f*fb(u,v,9,9,3,1253)+fmaxf(p1*.14f,p2*.07f);h=mix(base,face,st);
  V q=ps[(int)(r*6.99f)];q=sc(q,(.80f+.34f*r2)*(1+gm*.36f+g*.14f));q=sc(q,.84f+.22f*dome);V j0=sc(mv(ea,hx(0x67594a),ss(-.2f,.4f,lo)),.72f+.35f*(g*.5f+.5f));if(p1>.05f)j0=mv(j0,sc(ps[i1%7],.62f),ss(.05f,.3f,p1));F mm=ss(.05f,.35f,fb(u,v,5,5,4,1259))*ss(.012f,-.002f,e);j0=mv(j0,mo,mm*.28f);V k=mv(j0,q,st);k=sc(k,1-.34f*(1-ss(0,.010f,fabsf(e+.0015f)))*(gone?0:1));PUT(k))}
static void gravel(){V ps[6]={hx(0x7d7568),hx(0x948a78),hx(0x665f55),hx(0x8a785f),hx(0xa29984),hx(0x6f6a62)},ea=hx(0x605244);EACH( // ποταμίσιο χαλίκι σε άμμο
  int i1,i2,i3;F m=ss(-.25f,.25f,fb(u,v,4,4,3,1301));F p1=pebb(u,v,24,1311,.20f+.34f*m,.50f,&i1),p2=pebb(u,v,46,1321,.62f,.52f,&i2),p3=pebb(u,v,92,1331,.85f,.54f,&i3);F g=fb(u,v,120,120,3,1341),a=fb(u,v,4,4,4,1351);F P=fmaxf(p1,fmaxf(p2*.62f,p3*.34f));h=a*.16f+g*.05f+P*.9f;int id=p1>=P?i1:p2*.62f>=P?i2+5:i3+11;V c=sc(ea,.80f+.3f*(g*.5f+.5f)+a*.15f);if(P>0)c=mv(sc(c,.62f),sc(ps[(int)(h2(id,1,1361)*5.99f)],.70f+.5f*h2(id,2,1361)+.14f*g),ss(0,.14f,P));PUT(c))}
static void traces(){ // 6 μέτρα. Πατημασιές από τσαρούχι σε ζευγάρια, πάνω σε στραβούς δρόμους. Το ύψος: .5 αδιάφορο
  typedef struct{F x,y,a;int l;}S;S s[400];int n=0;for(int w=0;w<9;w++){F x=h2(w,1,1401),y=h2(w,2,1401),a=h2(w,3,1401)*6.28f;int k=14+(int)(h2(w,4,1401)*14);for(int q=0;q<k&&n<400;q++){a+=(h2(w*31+q,5,1401)-.5f)*.34f;x+=cosf(a)*.100f;y+=sinf(a)*.100f;if(h2(w*31+q,6,1401)<.18f)continue;F o=(q&1?1:-1)*.016f;s[n++]=(S){fr(x-sinf(a)*o),fr(y+cosf(a)*o),a+(q&1?-.12f:.12f),q&1};}}
  EACH(F d=0,rim=0;for(int q=0;q<n;q++){F dx=u-s[q].x,dy=v-s[q].y;dx-=roundf(dx);dy-=roundf(dy);if(dx*dx+dy*dy>.0016f)continue;F x=(dx*cosf(s[q].a)+dy*sinf(s[q].a))/.0225f,y=(-dx*sinf(s[q].a)+dy*cosf(s[q].a))/.0085f*(s[q].l?1:-1);y-=.22f*x*x-.1f;F w=x>0?1-.10f*x:.80f+.02f*x;w*=1-.26f*expf(-(x+.18f)*(x+.18f)*14);F e=sqrtf(x*x*x*x+(y/w)*(y/w));F in=1-ss(.80f,1.02f,e+.10f*vn(u*90,v*90,90,90,1409));F dep=h2(q,9,1401)*.5f+.5f;d=fmaxf(d,in*dep*(.85f+.25f*ss(.1f,.9f,fabsf(x))));rim=fmaxf(rim,(ss(.86f,1.0f,e)-ss(1.02f,1.38f,e))*dep);}h=rim*.22f-d*.75f+fb(u,v,24,24,3,1411)*.05f;)}
int main(int c,char**v){DIR=v[1];N=atoi(v[2]);int M=atoi(v[3]);H=malloc(sizeof(F)*M*M);A=malloc(sizeof(F)*M*M*3);struct{const char*n;void(*f)();}T[]={{"t0.pgm",plaster},{"t1.pgm",rubble},{"t2.pgm",stone},{"t3.pgm",wood},{"t4.pgm",tile},{"t5.pgm",iron},{"t6.pgm",leather},{"t7.pgm",cloth}};for(int i=0;i<8;i++){T[i].f();relief(T[i].n);}
  N=M;earth();color("earth_d.ppm");relief("earth_n.pgm");paving();color("paving_d.ppm");relief("paving_n.pgm");gravel();color("gravel_d.ppm");relief("gravel_n.pgm");N=1024;traces();relief("traces_n.pgm");return 0;}
