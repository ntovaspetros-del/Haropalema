// Κοινό πρόσωπο για όλους τους ανθρώπους: μάτια με ασπράδι, ίριδα και βλέφαρα, καθαρή μύτη και χείλη, μαλακά μάγουλα.
static TL int YNG,FEM,NOBROW; // νέος: λεπτά φρύδια, μικρότερη μύτη. γυναίκα: στενό σαγόνι, βλεφαρίδες. χωρίς φρύδια: τα βάζει ο χαρακτήρας
static void face(V p,int sk,int hair,int lip,float gaunt){float ax=fabsf(p.x);V a=v(ax,p.y,p.z);int f=FEM,y=YNG||f;
 U(cap(p,v(0,1.43f,-.014f),v(0,1.58f,-.002f),f?.049f:.060f-.006f*gaunt,f?.044f:.053f-.004f*gaunt),HEAD,sk,SKIN,.03f);
 U(ell(p,v(0,1.703f,-.010f),v(.077f,.098f,.093f)),HEAD,sk,SKIN,.02f);
 U(ell(p,v(0,1.628f,.026f),v((f?.050f:.055f)-.006f*gaunt,.050f,.060f)),HEAD,sk,SKIN,.045f);
 U(ell(p,v(0,1.590f,.066f),v(f?.018f:.025f,.017f,.018f)),HEAD,sk,SKIN,.035f);
 U(ell(a,v(.044f,1.656f,.056f),v(.025f,.022f,.024f)),HEAD,sk,SKIN,.04f);
 if(gaunt>0)CUT(ell(a,v(.064f,1.628f,.070f),v(.018f,.026f,.018f)),.03f);
 U(cap(a,v(0,1.712f,.078f),v(.050f,1.714f,.060f),y?.0105f:.0135f,y?.0095f:.0115f),HEAD,sk,SKIN,.028f);
 CUT(ell(a,v(.0325f,1.688f,.102f),v(.024f,.0145f,.020f)),.020f);
 // βολβός, ίριδα, κόρη, βλέφαρα
 {V e=v(.0315f,1.6875f,.0680f),q=sub(a,e);float r=len(q);U(r-.0158f,HEAD,0xd9cfbd,EYE,0);PAINT(len(sub(a,v(.0312f,1.6873f,.0843f)))-.0072f,f?0x4a3a1c:0x3b2414,EYE);PAINT(len(sub(a,v(.0312f,1.6873f,.0848f)))-.0036f,0x080605,EYE);
  float ar=q.x/.017f;ar=ar*ar,ar=mn(ar,1.6f);float up=(y?.0072f:.0058f)-.0052f*ar,lo=-.0060f+.0036f*ar;
  U(mx(r-.0176f,up-q.y),HEAD,sk,SKIN,.002f);U(mx(r-.0172f,q.y-lo),HEAD,sk,SKIN,.002f);
  PAINT(mx(fabsf(q.y-up)-(f?.0016f:.0010f),mx(r-.0195f,.006f-q.z)),0x1a100b,SKIN);}
 // μύτη
 U(cap(p,v(0,1.703f,.083f),v(0,y?1.659f:1.655f,y?.106f:.111f),y?.0080f:.0092f,y?.0105f:.0130f),HEAD,sk,SKIN,.016f);U(ell(a,v(y?.0115f:.0135f,1.6525f,.098f),v(y?.0085f:.0100f,.0082f,.0110f)),HEAD,sk,SKIN,.008f);PAINT(len(sub(a,v(.0070f,1.6455f,.1035f)))-.0036f,0x2a130c,SKIN);
 // χείλη
 U(cap(a,v(0,1.6165f,.0905f),v(f?.0165f:.0200f,1.6120f,f?.0825f:.0800f),f?.0052f:.0065f,.0028f),HEAD,lip,SKIN,.007f);U(cap(a,v(0,1.6060f,.0890f),v(f?.0130f:.0160f,1.6085f,f?.0830f:.0800f),f?.0062f:.0076f,.0032f),HEAD,lip,SKIN,.007f);PAINT(mx(fabsf(p.y-1.6112f-.05f*ax)-.0011f,mx(ax-(f?.0165f:.0200f),.074f-p.z)),0x33150f,SKIN);
 U(ell(a,v(.078f,1.675f,-.006f),v(.0085f,.026f,.017f)),HEAD,sk,SKIN,.006f);CUT(ell(a,v(.087f,1.678f,-.001f),v(.0045f,.015f,.008f)),.004f);
 if(!NOBROW){if(f){PAINT(mx(cap(a,v(.0170f,1.7180f,.0860f),v(.034f,1.7225f,.0800f),.0026f,.0028f),-1)-.0004f,hair,FUR);PAINT(cap(a,v(.034f,1.7225f,.0800f),v(.052f,1.7170f,.0650f),.0030f,.0014f),hair,FUR);PAINT(mx(mx(fabsf(p.y-1.7185f-.12f*(ax-.017f)+3.5f*(ax>.036f?(ax-.036f)*(ax-.036f)*2:0))-.0021f,mx(.0165f-ax,ax-.050f)),-p.z),hair,SKIN);}else if(y){float w=y?.0042f:.0052f;U(cap(a,v(.0175f,1.7185f,.0870f),v(.036f,1.7240f,.0800f),w,w),HEAD,hair,FUR,.003f);U(cap(a,v(.036f,1.7240f,.0800f),v(.055f,1.7170f,.0640f),w,w*.7f),HEAD,hair,FUR,.003f);}else{U(cap(a,v(.0165f,1.7175f,.0895f),v(.034f,1.7230f,.0830f),.0064f,.0066f),HEAD,hair,FUR,.003f);U(cap(a,v(.034f,1.7235f,.0830f),v(.056f,1.7180f,.0640f),.0066f,.0038f),HEAD,hair,FUR,.003f);}}
}
