// gcc -O3 -march=native -ffast-math -w -fopenmp psisimo_iroas.c -lm -o psisimo && ./psisimo <φάκελος> kK <πλευρά> [ao]
// Βγάζει ωμές εικόνες: p_a albedo (sRGB), p_n normal (εφαπτομενικά, με τον ίδιο τύπο που διαβάζει η three.js), p_o (μέταλλο, τραχύτητα, κάλυψη). Με ao: μόνο το p_ao. Τις δένει το psisimo.py
static int cmpf(const void*a,const void*b){return 0;}
int main(int c,char**g){setup();
#ifdef GENERIC // ./psisimo <φάκελος> bB <πλευρά> <ao ή tex> <σώμα> <κεφάλι>: ποια συνάρτηση του εργαλείου είναι το καθένα
 void(*FF[2])(V)={0,0};{
#ifdef SET
 SET
#else
 const char*nm="kvcl";void(*fs[])(V)={hero,vryk,kali,lamia};
#endif
 for(int i=0;nm[i];i++)for(int z=0;z<2;z++)if(c>5+z&&nm[i]==g[5+z][0])FF[z]=fs[i];}
#endif
 int R=atoi(g[3]),AO=c>4&&g[4][0]=='a';unsigned char*A=calloc(R*(long)R,3),*Nn=calloc(R*(long)R,3),*O3=calloc(R*(long)R,3);
 for(char*k=g[2];*k;k++){char fn[300];sprintf(fn,"%s/%c.u.raw",g[1],*k);FILE*f=fopen(fn,"rb");int n,ni;float bb[6];fread(&n,4,1,f);fread(&ni,4,1,f);fread(bb,4,6,f);unsigned short*Qp=malloc(n*6),*U2=malloc(n*4);signed char*Oa=malloc(n*12);int*X=malloc(ni*4L);fread(Qp,6,n,f);fread(Oa,12,n,f);fread(X,4,ni,f);fread(U2,4,n,f);fclose(f);
#ifdef GENERIC
  F=FF[*k=='B'];
#endif

  #pragma omp parallel for schedule(dynamic,16)
  for(int t=0;t<ni/3;t++){V P[3],Nv[3];float u[3],w[3];for(int i=0;i<3;i++){int q=X[t*3+i];P[i]=v(bb[0]+Qp[q*3]/65535.f*(bb[3]-bb[0]),bb[1]+Qp[q*3+1]/65535.f*(bb[4]-bb[1]),bb[2]+Qp[q*3+2]/65535.f*(bb[5]-bb[2]));Nv[i]=v(Oa[q*12]/127.f,Oa[q*12+1]/127.f,Oa[q*12+2]/127.f);u[i]=U2[q*2]/65535.f*R;w[i]=U2[q*2+1]/65535.f*R;}
   float dt=(u[1]-u[0])*(w[2]-w[0])-(u[2]-u[0])*(w[1]-w[0]);if(fabsf(dt)<1e-9f)continue;V e1=sub(P[1],P[0]),e2=sub(P[2],P[0]);
   int x0=mx(0,floorf(mn(u[0],mn(u[1],u[2]))-1)),x1=mn(R-1,ceilf(mx(u[0],mx(u[1],u[2]))+1)),y0=mx(0,floorf(mn(w[0],mn(w[1],w[2]))-1)),y1=mn(R-1,ceilf(mx(w[0],mx(w[1],w[2]))+1));
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,b1=((px-u[0])*(w[2]-w[0])-(u[2]-u[0])*(py-w[0]))/dt,b2=((u[1]-u[0])*(py-w[0])-(px-u[0])*(w[1]-w[0]))/dt,b0=1-b1-b2;if(b0<-1e-4f||b1<-1e-4f||b2<-1e-4f)continue;long id=y*(long)R+x;
    V p=add3(add3(mul(P[0],b0),mul(P[1],b1)),mul(P[2],b2)),N0=nrm(add3(add3(mul(Nv[0],b0),mul(Nv[1],b1)),mul(Nv[2],b2))),ps=p,n=N0;rec=0;
    for(int it=0;it<3;it++){float h=it<2?.0012f:.0005f,d=ev(p);n=v(ev(v(p.x+h,p.y,p.z))-ev(v(p.x-h,p.y,p.z)),ev(v(p.x,p.y+h,p.z))-ev(v(p.x,p.y-h,p.z)),ev(v(p.x,p.y,p.z+h))-ev(v(p.x,p.y,p.z-h)));float l=len(n)/(2*h)+1e-6f;n=nrm(n);if(it<2){p=sub(p,mul(n,cl(d/l,-.0025f,.0025f)));}}
    if(dot(n,N0)<-.2f){n=N0;p=ps;}
    V t1=nrm(fabsf(n.y)<.9f?crs(v(0,1,0),n):crs(v(1,0,0),n)),t2=crs(n,t1);
    if(AO){float s=0,ws=0;float ro=hs(x,y,7)*TAU;for(int i=0;i<20;i++){float z=sqrtf((i+.5f)/20),r=sqrtf(1-z*z),a=i*2.39996f+ro;V dr=add3(mul(n,z),add3(mul(t1,r*cosf(a)),mul(t2,r*sinf(a))));float vis=1;static const float st[6]={.005f,.012f,.026f,.052f,.095f,.16f};for(int k2=0;k2<6;k2++){float d=ev(add3(p,mul(dr,st[k2])));vis=mn(vis,cl(d/(st[k2]*.55f*z+.0006f),0,1)+.14f*k2);}s+=mn(vis,1);ws+=1;}np=npt=0;rec=1;ev(p);rec=0;{int b=0;for(int j=1;j<np;j++)if(L[j].d<L[b].d)b=j;if(L[b].m==EYE)s=mx(s,.80f*ws);}/* το μάτι δεν σβήνει μέσα στην κόγχη */A[id*3]=A[id*3+1]=cl(s/ws,0,1)*255;A[id*3+2]=255;continue;}
    Q q={0};q.n=n;np=npt=0;rec=1;skirtT=0;ev(p);rec=0;float bd=1e9;for(int j=0;j<np;j++)if(L[j].d<bd){bd=L[j].d;q.j=j;}q.np=np;q.pt=-1;for(int j=0;j<npt;j++)if(PT[j].d<0&&PT[j].e==0)q.pt=j;q.d2=np>35?L[35].d-bd:1;
    {float e=.007f;q.cv=cl((ev(sub(p,mul(n,e)))+e)/e,0,1);q.cc=cl(1-ev(add3(p,mul(n,e)))/e,0,1);}
#ifdef GENERIC
    { // λεκέδες: βαφές που ανάβουν και σβήνουν με θόρυβο. Παίρνουν μαλακή άκρη και ποτίζουν το υλικό αντί να το αλλάζουν
     q.st=0;q.sc=v(0,0,0);int any=0;for(int j=0;j<npt;j++)any|=PT[j].e!=0;
     if(any){int J=q.j,NP=np;for(int i=0;i<14;i++){float r=.0125f*sqrtf((i+.5f)/14),a=i*2.39996f;rec=1;np=npt=0;ev(add3(p,add3(mul(t1,r*cosf(a)),mul(t2,r*sinf(a)))));rec=0;for(int j=npt-1;j>=0;j--)if(PT[j].e!=0&&PT[j].d<0){q.st+=1/14.f;q.sc=add3(q.sc,rgb(PT[j].c));break;}}if(q.st>0)q.sc=mul(q.sc,1/(q.st*14));rec=1;np=npt=0;ev(p);rec=0;}}
    q.bc=L[q.j].c;q.c=L[q.j].c;q.m=L[q.j].m;q.b=L[q.j].b;q.pd=0;if(q.pt>=0){int ey=PT[q.pt].m==EYE;q.pd=-PT[q.pt].d;if(!ey){q.c=PT[q.pt].c;q.m=PT[q.pt].m;}}
    q.pe=1;for(int j=0;j<npt;j++)if(PT[j].d>0&&PT[j].e==0&&PT[j].d<q.pe&&PT[j].m!=EYE){q.pe=PT[j].d;q.ec=PT[j].c;} // πόσο κοντά είναι μια βαφή που δεν μας σκεπάζει: εκεί ράβεται το σιρίτι
    q.fi=-1;for(int j=6;j<np;j++)if(L[j].m==EYE&&L[j].b==HEAD){q.fi=j-6;break;}q.d2=q.fi>=0?L[q.fi+6].d-bd:1;
    q.hem=1;if(q.m==CLOTH||q.m==LEATHER||q.m==FUR){int ar=q.b>=AL&&q.b<=ER;V dn=ar?v(p.x>0?.813f:-.813f,-.582f,0):v(0,-1,0);dn=sub(dn,mul(n,dot(dn,n)));if(len(dn)>.35f){dn=nrm(dn);float pr=0;for(int i=1;i<17;i++){float t=i*.006f,d=ev(add3(p,sub(mul(dn,t),mul(n,.0025f))));if(d>.0030f){if(ev(add3(p,sub(mul(dn,t+.016f),mul(n,.0025f))))<.0095f)break;/* πτυχή, όχι άκρη */q.hem=t-.006f*cl((d-.0030f)/(d-pr+1e-5f),0,1);break;}pr=d;}}}
#endif
    M m=detail(p,&q);float e=.0004f;V g1=mul(t1,e),g2=mul(t2,e);float h1=(detail(add3(p,g1),&q).h-detail(sub(p,g1),&q).h)/(2*e),h2=(detail(add3(p,g2),&q).h-detail(sub(p,g2),&q).h)/(2*e);h1=cl(h1,-1.6f,1.6f);h2=cl(h2,-1.6f,1.6f);
    V nf=nrm(sub(n,add3(mul(t1,h1),mul(t2,h2))));
    // εφαπτόμενες όπως στο perturbNormal2Arb: κλίσεις του u και του v πάνω στο επίπεδο, με κοινή κλίμακα. Εδώ v προς τα πάνω, όπως ανεβαίνει η εικόνα στην three.js με flipY=false
    V fn=crs(e1,e2);float ar=dot(fn,fn)+1e-20f;V gu=mul(add3(mul(crs(e2,fn),(u[1]-u[0])),mul(crs(fn,e1),(u[2]-u[0]))),1/ar),gv=mul(add3(mul(crs(e2,fn),(w[1]-w[0])),mul(crs(fn,e1),(w[2]-w[0]))),1/ar);V T=sub(gu,mul(N0,dot(gu,N0))),B=sub(gv,mul(N0,dot(gv,N0)));float sc=sqrtf(mx(dot(T,T),dot(B,B)))+1e-12f;T=mul(T,1/sc);B=mul(B,1/sc);
    V c1=crs(B,N0),c2=crs(N0,T),c3=crs(T,B);float det=dot(T,c1);V tn;if(fabsf(det)<1e-4f)tn=v(0,0,1);else tn=v(dot(nf,c1)/det,dot(nf,c2)/det,dot(nf,c3)/det);if(tn.z<.05f)tn.z=.05f;tn=nrm(tn);
    A[id*3]=srg(m.r)*255+.5f;A[id*3+1]=srg(m.g)*255+.5f;A[id*3+2]=srg(m.b)*255+.5f;Nn[id*3]=tn.x*127.5f+128;Nn[id*3+1]=tn.y*127.5f+128;Nn[id*3+2]=tn.z*127.5f+128;O3[id*3]=cl(m.me,0,1)*255;O3[id*3+1]=cl(m.ro,.04f,1)*255;O3[id*3+2]=255;}}
 }
 const char*nm[3]={AO?"p_ao":"p_a","p_n","p_o"};unsigned char*B3[3]={A,Nn,O3};for(int i=0;i<(AO?1:3);i++){char fn[300];sprintf(fn,"%s/%s.rgb",g[1],nm[i]);FILE*f=fopen(fn,"wb");fwrite(B3[i],3,R*(long)R,f);fclose(f);}}
