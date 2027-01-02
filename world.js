// Χαροπάλεμα: σκηνή, νησίδες, μοντέλα. Όλα φτιάχνονται με κώδικα, χωρίς εξωτερικά αρχεία.
THREE.ColorManagement.legacyMode = false;
const T = THREE, PI = Math.PI, TAU = PI * 2;
const $ = q => document.querySelector(q);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
let seed = 1821; const sr = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a) };
const gvU = { value: 0 }; // γραφικά: 0 κλασικά, 1 νέα (morfi.js). Κάθε shader ανακατεύει τα δύο με αυτό, οπότε η αλλαγή είναι άμεση
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COARSE = matchMedia('(pointer:coarse)').matches; // κινητό: ίδια εικόνα, ελαφρύτεροι υπολογισμοί ανά εικονοστοιχείο (README, «Ταχύτητα σε κινητό»)

/* ---------- renderer ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('#gl'), powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const FOG = new T.Color('#0b171c'); scene.background = FOG.clone(); scene.fog = new T.FogExp2(FOG, .021);
const cam = new T.PerspectiveCamera(36, 1, .5, 220);
const hemi = new T.HemisphereLight('#6f98a3', '#17130e', .30); scene.add(hemi);
const moon = new T.DirectionalLight('#b4d2e2', 1.32); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 });
moon.shadow.bias = -.0006; moon.shadow.normalBias = .035; moon.shadow.radius = 2.2; scene.add(moon, moon.target);
const lantern = new T.PointLight('#ffb978', 1.15, 15, 1.4); scene.add(lantern);
const flash = new T.PointLight('#ffb050', 0, 16, 1.5); scene.add(flash);

if (COARSE) { // πριν μεταγλωττιστεί οτιδήποτε
  const C = T.ShaderChunk;
  // κάθε λάμπα κοστίζει μόνο εκεί που φτάνει το φως της, και δίνει γυαλάδα μόνο σε μέταλλα και βρεγμένα
  const PLI = /getPointLightInfo\( ?pointLight, ?geometry, ?directLight ?\);([\s\S]*?)RE_Direct\( ?directLight, ?geometry, ?material, ?reflectedLight ?\);/; if (!PLI.test(C.lights_fragment_begin)) throw Error('shader lights'); C.lights_fragment_begin = C.lights_fragment_begin.replace(PLI, (_, q) => `{vec3 lv7=pointLight.position-geometry.position;if(pointLight.color.r>0.&&dot(lv7,lv7)<pointLight.distance*pointLight.distance){getPointLightInfo( pointLight, geometry, directLight );${q}if(material.roughness<.5)RE_Direct( directLight, geometry, material, reflectedLight );else reflectedLight.directDiffuse+=saturate(dot(geometry.normal,directLight.direction))*directLight.color*BRDF_Lambert(material.diffuseColor);}}`);
  // η γυαλάδα του ουρανού διαβάζεται χωριστά μόνο σε λείες και βρεγμένες επιφάνειες. Στις τραχιές φτάνει το διάχυτο φως που έχει ήδη μετρηθεί
  { const a = 'radiance += getIBLRadiance( geometry.viewDir, geometry.normal, material.roughness );'; if (!C.lights_fragment_maps.includes(a)) throw Error('shader ibl'); C.lights_fragment_maps = C.lights_fragment_maps.replace(a, 'if(material.roughness<.60)radiance+=getIBLRadiance(geometry.viewDir,geometry.normal,material.roughness);else radiance+=iblIrradiance*RECIPROCAL_PI;') }
  // μαλακή άκρη σκιάς με 4 αναγνώσεις αντί για 16
  { const s = C.shadowmap_pars_fragment, a = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a); C.shadowmap_pars_fragment = s.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 ts7=1./shadowMapSize,uv=shadowCoord.xy,f=fract(uv*shadowMapSize+.5);uv-=f*ts7;f=smoothstep(0.,1.,f);
			shadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(ts7.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,ts7.y),shadowCoord.z),texture2DCompare(shadowMap,uv+ts7,shadowCoord.z),f.x),f.y);
		` + s.slice(b) }
}
const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
const comp = new T.EffectComposer(renderer, rt); comp.addPass(new T.RenderPass(scene, cam));
const bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .42, .7, .9); comp.addPass(bloom);
const grade = new T.ShaderPass({
  uniforms: { up: { value: 0 }, gv: gvU, px: { value: new T.Vector2(1, 1) }, tDiffuse: { value: null }, tE: { value: null }, t: { value: 0 }, hurt: { value: 0 }, dead: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse,tE;uniform float t,hurt,dead,gv,up;uniform vec2 px;varying vec2 u;
  // Catmull-Rom με πέντε αναγνώσεις: καθαρή μεγέθυνση χωρίς θολούρα
  vec3 big7(vec2 u){vec2 p=u/px,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(c-1.)*px,t3=(c+2.)*px,t12=(c+w2/w12)*px;float a=w12.x*w0.y,b=w0.x*w12.y,d=w12.x*w12.y,e=w3.x*w12.y,g=w12.x*w3.y;return max((texture2D(tDiffuse,vec2(t12.x,t0.y)).rgb*a+texture2D(tDiffuse,vec2(t0.x,t12.y)).rgb*b+texture2D(tDiffuse,t12).rgb*d+texture2D(tDiffuse,vec2(t3.x,t12.y)).rgb*e+texture2D(tDiffuse,vec2(t12.x,t3.y)).rgb*g)/(a+b+d+e+g),0.);}
  // AgX: τα δυνατά φώτα ξεθωριάζουν προς το λευκό αντί να καίγονται σε καθαρό χρώμα
  vec3 agx(vec3 c){c=mat3(.842479,.0423282,.0423757,.0784336,.8784686,.0784336,.0792237,.0791661,.879143)*c;c=clamp((log2(max(c,1e-7))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;
  float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.5));l=pow(max(l,0.),1.5);c=l+(c-l)*1.3;return clamp(mat3(1.196879,-.0528969,-.0529716,-.0980209,1.151903,-.0980435,-.0990297,-.0989612,1.1510737)*c,0.,1.);}
  void main(){vec3 c=up>.5?big7(u):texture2D(tDiffuse,u).rgb;vec2 q=u-.5;float v=dot(q,q);float ex=texture2D(tE,vec2(.5)).g;
  if(gv>.5){ // όξυνση που δεν κάνει φωτοστέφανα, έκθεση, και χωριστοί τόνοι: μελάνι στις σκιές, παλιό κερί στα φώτα
    vec3 n1=texture2D(tDiffuse,u+vec2(px.x,0.)).rgb,n2=texture2D(tDiffuse,u-vec2(px.x,0.)).rgb,n3=texture2D(tDiffuse,u+vec2(0.,px.y)).rgb,n4=texture2D(tDiffuse,u-vec2(0.,px.y)).rgb;if(up>.5){vec3 lw=vec3(.3,.59,.11);vec2 gd=vec2(dot(n1-n2,lw),dot(n3-n4,lw));float gm=length(gd),lm=dot(c+n1+n2+n3+n4,lw)*.2;if(gm>lm*.35+.004){vec2 ed=vec2(-gd.y,gd.x)/gm*px;vec3 s7=(texture2D(tDiffuse,u+ed*.75).rgb+texture2D(tDiffuse,u-ed*.75).rgb)*.5;c=mix(c,s7,.55);}}
    vec3 lo=min(c,min(min(n1,n2),min(n3,n4))),hi=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c*4.-n1-n2-n3-n4)*.16,lo,hi);
    c*=3.1*(1.-v*1.2)*ex;c=agx(c);float L=dot(c,vec3(.3,.59,.11));vec3 sh=c-L;float warm=smoothstep(.02,.16,sh.r-sh.b);c=L+sh*mix(.80,.98,warm*smoothstep(.35,.8,L));
    c=mix(c,c*c*(3.-2.*c),.30);L=dot(c,vec3(.3,.59,.11));c=mix(c,L*vec3(.72,.98,1.20)+vec3(.004,.010,.015),(1.-smoothstep(.0,.30,L))*.55);c*=mix(vec3(1.),vec3(1.035,1.,.935),smoothstep(.35,.85,L));
  }else{
  c*=2.5*(1.-v*1.1)*ex;c=agx(c);float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,.86);c=mix(c*vec3(.93,1.,1.06),c*vec3(1.04,1.,.95),smoothstep(.05,.6,L));}
  float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(.8,.95,1.),dead*.85);
  c=mix(c,vec3(.45,.02,.03),hurt*smoothstep(.12,.5,v)*.85);
  c+=(fract(sin(dot(u*vec2(812.3,533.7)+t,vec2(12.9898,78.233)))*43758.5453)-.5)*mix(.028,.020,gv);gl_FragColor=vec4(c,1.);}` });
comp.addPass(grade);
let W = 1, H = 1, PR = 1; const ov = $('#ov'), cx = ov.getContext('2d');
function resize(q) {
  W = innerWidth; H = innerHeight; PR = Math.min(devicePixelRatio || 1, q || 1.5);
  const out7 = COARSE ? Math.min(devicePixelRatio || 1, Math.max(PR, PR < .8 ? 1.25 : 1.5)) : PR; /* σε κινητό η σκηνή ζωγραφίζεται μικρότερη, το τελικό πέρασμα όμως τη μεγαλώνει σε καθαρή ανάλυση: οι ακμές βγαίνουν λείες, όχι σκαλάκια */ grade.uniforms.up.value = out7 / PR > 1.08 ? 1 : 0; renderer.setPixelRatio(out7); renderer.setSize(W, H, false); comp.setSize(W * PR, H * PR); grade.uniforms.px.value.set(1 / (W * PR), 1 / (H * PR));
  cam.aspect = W / H; cam.updateProjectionMatrix();
  const d = Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 2); ov.width = W * d; ov.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', () => resize(PR)); resize();

/* ---------- υλικά: ανάγλυφη λεπτομέρεια, τραχύτητα και σκίαση ανά είδος ---------- */
const [SKIN, CLOTH, LEATHER, STONE, METAL, FUR, BONE, SCALE, PLASTER, WOOD] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const loadT = (u, srgb) => { const t = new T.TextureLoader().load(u); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(COARSE ? 2 : 16, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.encoding = T.sRGBEncoding; return t };
const detail = { value: loadT('detail.png') }, leafT = { value: null }, windU = { value: 0 }, stepU = { value: new T.Vector2() };
// βιβλιοθήκη υλικών (yl/, την ψήνει το tools/ylika.c): 0 ασβέστης 1 λιθοδομή 2 πέτρα 3 ξύλο 4 κεραμίδι 5 σίδερο 6 δέρμα 7 πανί 8 παλιές σανίδες 9 πλεγμένη ψάθα (τα δύο τελευταία από το tools/sanida.py). R, G κλίση, B ύψος
// Φορτώνει στο παρασκήνιο. Ώσπου να έρθει, ισχύει ο παλιός κόκκος
const ylT = { value: null }, ylU = { value: 0 };
{
  const arr = (n, d) => { const t = new T.DataArrayTexture(d, n, n, 10); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t }; ylT.value = arr(1, new Uint8Array(40).fill(128));
  const n = COARSE ? 512 : 1024, D = new Uint8Array(n * n * 40), c = document.createElement('canvas'); c.width = n * 3; c.height = n; const g = c.getContext('2d', { willReadFrequently: true });
  const one = i => new Promise((ok, no) => { const m = new Image; m.onload = () => { g.drawImage(m, 0, 0); const p = g.getImageData(0, 0, n * 3, n).data; for (let y = 0, o = i * n * n * 4; y < n; y++) for (let x = 0, a = y * n * 12; x < n; x++, o += 4, a += 4) { D[o] = p[a]; D[o + 1] = p[a + n * 4]; D[o + 2] = p[a + n * 8]; D[o + 3] = 255 } setTimeout(ok, 0) }; m.onerror = no; m.src = `yl/y${i}_${n}.webp` });
  (async () => { for (let i = 0; i < 10; i++) await one(i); const t = arr(n, D); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = Math.min(COARSE ? 2 : 8, renderer.capabilities.getMaxAnisotropy()); t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; ylT.value = t; ylU.value = 1 })().catch(() => { });
}
const YLG = `
if(ylU>.5&&gv>.5&&!lf7&&(k==1||k==2||k==3||k==4||k==8||k==9)){ // κάθε υλικό με δικό του ανάγλυφο, χρώμα και γυαλάδα
  yl7=true;vec3 an7=abs(normalize(vQN)),px7=dFdx(vQ),py7=dFdy(vQ),U7,V7;bool up7=an7.y>an7.x&&an7.y>an7.z;if(an7.x>an7.y&&an7.x>an7.z){U7=vec3(0.,0.,1.);V7=vec3(0.,1.,0.);}else if(up7){U7=vec3(1.,0.,0.);V7=vec3(0.,0.,1.);}else{U7=vec3(1.,0.,0.);V7=vec3(0.,1.,0.);}
  float mx=max(vColor.r,max(vColor.g,vColor.b)),ch=(mx-min(vColor.r,min(vColor.g,vColor.b)))/max(mx,.01),hs=vY7.y/255.,hh=fract(hs*7.31);bool big=vY7.z>2.5;int ly=k==8?0:k==3?2:k==9?3:k==4?5:k==2?6:7;if(k==8&&ch>.45&&vColor.r>vColor.b*1.9)ly=4;if(k==3&&big)ly=1;
  vec3 gx7=vY7.x<.5?vec3(1.,0.,0.):vY7.x<1.5?vec3(0.,1.,0.):vec3(0.,0.,1.);if((ly==3||ly==4)&&abs(dot(gx7,V7))>.5){vec3 t7=U7;U7=V7;V7=t7;}
  vec2 sz=ly==0?vec2(.40):ly==1?vec2(.50):ly==2?vec2(.85):ly==3?vec2(.85,1.9):ly==4?vec2(1.6,2.2):ly==5?vec2(2.6):ly==6?vec2(2.6):vec2(2.1);vec2 of7=vec2(hs,hh)*(ly==7?0.:1.);
${COARSE ? '  #define YS7(L) textureLod(tY,vec3(vec2(dot(vQ,U7),dot(vQ,V7))*sz+of7,float(L)),lod7+log2(sz.y)).rgb\n  float lod7=.5*log2(max(dot(px7,px7),dot(py7,py7))+1e-12)+8.75;' : '  #define YS7(L) textureGrad(tY,vec3(vec2(dot(vQ,U7),dot(vQ,V7))*sz+of7,float(L)),vec2(dot(px7,U7),dot(px7,V7))*sz,vec2(dot(py7,U7),dot(py7,V7))*sz).rgb'}
  bool pl7=vY7.w>.5;vec3 y;if(pl7){ // σανίδα αποβάθρας ή ψάθα: δικές τους συντεταγμένες, vL = μάκρος, πλάτος, γωνία
    bool mt9=vY7.w>1.5;vec2 uv9=mt9?vL.xy*.72:vec2(vL.x*.40+hs*5.,(floor(hh*7.99)+.05+.90*clamp(vL.y,0.,1.))*.125),dx9=dFdx(vL.xy)*(mt9?vec2(.72):vec2(.40,.1125)),dy9=dFdy(vL.xy)*(mt9?vec2(.72):vec2(.40,.1125));U7=vec3(cos(vL.z),0.,-sin(vL.z));V7=vec3(sin(vL.z),0.,cos(vL.z));ly=mt9?9:8;
    y=${COARSE ? 'textureLod(tY,vec3(uv9,float(ly)),.5*log2(max(dot(dx9,dx9),dot(dy9,dy9))+1e-12)+8.6).rgb' : 'textureGrad(tY,vec3(uv9,float(ly)),dx9,dy9).rgb'};}else y=YS7(ly);float h=y.b,ex=(vW7.z>150.&&vW7.x<1000.)?.0:1.,lo7=texture2D(tD,vW7.xz*.11+vW7.y*.07).b,mi7=texture2D(tD,vec2(vW7.x+vW7.z,vW7.y*1.7)*.23).b,fi7=${COARSE ? 'clamp((lo7+mi7+h-1.5)*.55+.5,0.,1.)' : 'texture2D(tD,vec2(vW7.x-vW7.z,vW7.y*1.3)*.61+.37).b'};lw7=lo7;mw7=mi7;vec3 c=vColor.rgb;float st=.3;bK=0.;aK=0.;
  if(ly==0){ // ασβέστης: στρώσεις από παλιά ασπρίσματα, νερά κάτω από το γείσο, κομμάτια που έπεσαν και φαίνεται ο τοίχος
    st=.34;rK=.90;c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.04,1.,.93),.35);c*=.86+.26*h;c*=mix(vec3(.90,.88,.84),vec3(1.10,1.09,1.05),smoothstep(.36,.60,lo7));c*=mix(1.,.80,smoothstep(.16,.05,h));
${COARSE ? '' : '    float dr=texture2D(tD,vec2((vW7.x+vW7.z)*1.1,vW7.y*.06)).b;c*=1.-.22*ex*smoothstep(.56,.74,dr)*smoothstep(.3,2.6,vW7.y)*(1.-an7.y);'}
    if(big){float fl=texture2D(tD,vec2(vW7.x-vW7.z,vW7.y*1.25)*.135+.41).b*.72+fi7*.20+mi7*.08+.13*exp(-max(vW7.y-.30,0.)*1.7)-.16*(1.-ex)-.12*an7.y+(h-.5)*.035,f=smoothstep(.640,.650,fl);float ed=smoothstep(.605,.640,fl)*(1.-f);c*=1.-.14*ed;st*=1.-.5*f;if(f>0.){sz=vec2(.50);vec3 m=YS7(1);vec3 b=mix(vec3(.100,.082,.060),mix(vec3(.190,.172,.142),vec3(.245,.212,.160),fract(hs*3.+floor(m.b*5.)*.37)),smoothstep(.18,.42,m.b))*(.70+.45*m.b);c=mix(c,b,f);y=mix(y,vec3(.5+(m.rg-.5)*2.,m.b),f);h=y.b;}}
  }else if(ly==1){st=.66;rK=.90;float s=smoothstep(.20,.44,h);c=mix(c*vec3(.66,.60,.52),c*mix(vec3(.84,.86,.88),vec3(1.16,1.08,.96),fi7),s)*(.62+.52*h);}
  else if(ly==2){st=.36;rK=.86;c*=(.74+.46*h)*mix(vec3(.90,.92,.94),vec3(1.08,1.03,.95),hs);}
  else if(ly==3){ // ξύλο που γκριζάρει όπου το βλέπουν ήλιος και βροχή, σκούρο στα σκισίματα
    st=.30;rK=.84;float l=dot(c,vec3(.3,.59,.11)),g=ex*smoothstep(.34,.66,lo7*.6+hh*.4)*(.34+.30*an7.y);c=mix(c,vec3(l)*vec3(1.16,1.12,1.05),g);c*=(.58+.74*h)*(.86+.28*hs);c*=mix(.35,1.,smoothstep(.04,.20,h));}
  else if(ly==8){ // σανίδα πάνω από το νερό: γκρίζα ράχη, μαύρες ραγάδες, πράσινο στις σκιές
    st=.60;rK=.80+.14*h;float l=dot(c,vec3(.3,.59,.11)),g=an7.y*smoothstep(.30,.70,lo7*.5+hh*.5)*(.30+.25*hs);c=mix(c,vec3(l)*vec3(1.18,1.13,1.05),g);c*=mix(.22,1.,smoothstep(.10,.40,h))*(.44+1.06*h)*(.74+.52*hs);c=mix(c,c*vec3(.70,.84,.62),.55*smoothstep(.58,.74,mi7));}
  else if(ly==9){st=.72;rK=.84;c*=(.16+1.50*h)*mix(vec3(1.10,.82,.40),vec3(1.42,1.06,.52),smoothstep(.34,.64,lo7));c=mix(c,c*vec3(.62,.60,.56),.30*smoothstep(.60,.76,mi7));}
  else if(ly==4){ // κεραμίδι: άλλο ψημένο άλλο χλωμό, λειχήνες στις πάνω όψεις
    st=.26;rK=.88;vec3 t=hs<.16?vec3(1.34,1.42,1.34):hs<.34?vec3(.70,.66,.68):hs<.50?vec3(1.16,1.00,.84):hs<.60?vec3(.98,1.14,1.24):vec3(1.);c*=mix(vec3(1.),t,.50)*(.72+.52*h);float li=smoothstep(.56,.72,fi7*.55+mi7*.45)*smoothstep(.45,.75,h)*ex;c=mix(c,vec3(.17,.165,.125),li*.42*step(.2,an7.y));c=mix(c,vec3(.050,.052,.036),ex*.50*smoothstep(.58,.70,lo7)*smoothstep(.55,.25,h));}
  else if(ly==5){bool br=ch>.42&&mx>.10;if(br){st=.10;rK=.34+.22*(1.-h);c=mix(c,vec3(.10,.135,.105),.45*smoothstep(.35,.12,h));mt7=.92;}else{st=.26;float ru=smoothstep(.46,.22,h+(fi7-.5)*.5)*(.45+.35*ex);rK=mix(.50,.90,ru);mt7=mix(.80,.15,ru);c=mix(c*(.75+.5*h),vec3(.105,.052,.026)*(.7+.6*h),ru*.60);}}
  else if(ly==6){st=.20;rK=.56+.20*(1.-h);c*=.70+.50*h;}
  else{st=.34;rK=.95;c*=.76+.42*h;}
  // μούσκλια και υγρασία στα χαμηλά των πέτρινων
  if(k==3||ly==0){float mo=ex*smoothstep(.56,.70,lo7*.5+fi7*.5)*smoothstep(1.3,.1,vW7.y)*smoothstep(.75,.25,h);c=mix(c,vec3(.050,.062,.030),mo*.55);}
  diffuseColor.rgb=diffuse*c*mix(.35,1.,vO);dH=h;GY7=((y.r-.5)*U7+(y.g-.5)*V7)*2.*st;GYx=dot(GY7,px7);GYy=dot(GY7,py7);
}`;
function real(m) {
  m.onBeforeCompile = s => { const TX = !!(m.defines && m.defines.TEX7); // χαρακτήρας με δικές του υφές (yfes/): το χρώμα ανά κορυφή και ο γενικός κόκκος δεν μετρούν
    s.uniforms.tD = detail; s.uniforms.gv = gvU; s.uniforms.wt = windU; s.uniforms.tL = leafT; s.uniforms.tY = ylT; s.uniforms.ylU = ylU; const YL = !!(m.defines && m.defines.YL7);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (YL ? 'attribute vec4 aY;flat varying vec4 vY7;' : '') + 'attribute float aM,aO;attribute vec3 aL,aC;uniform float gv,wt;flat varying float vM;varying float vO,vD;varying vec3 vQ,vQN,vW7,vL;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvL=vec3(0.,0.,-1.);vD=1.;bool lv7=aM>19.5,st7=gv>.5&&(lv7||(aL.z<-.2&&aL.z>-.4));if(st7){vec3 n7=vec3(aL.xy,1.-abs(aL.x)-abs(aL.y));if(n7.z<0.)n7.xy=(1.-abs(n7.yx))*vec2(n7.x<0.?-1.:1.,n7.y<0.?-1.:1.);n7=normalize(n7);if(lv7){float z7=mod(aL.z,64.),c7=floor(z7/8.);vD=(fract(z7)-.02)/.96;vL=vec3(mod(c7,2.)-.5,floor(c7/2.)*.5-.5,mod(floor(z7),8.));objectNormal=normalize(mix(objectNormal,n7,.82));}else objectNormal=n7;}').replace('#include <project_vertex>', '#include <project_vertex>\nvW7=(modelMatrix*vec4(transformed,1.)).xyz;if(gv>.5?(aL.z<-1.5||(aM>19.5&&fract(aL.z)<.57)):((aL.z<-.5&&aL.z>-1.5)||aL.z>63.9))gl_Position=vec4(0.,0.,-2.,1.);').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (YL ? 'vY7=aY;if(aY.w>.5&&aM<19.5)vL=aC;' : '') + 'if(st7)transformed=aC;vQ=position;vQN=normal;vM=aM;vO=aO;if(aM>19.5&&gv>.5){float w7=wt*1.25+position.x*1.3+position.z*1.7;transformed+=vec3(sin(w7),sin(w7*1.7+2.)*.4,cos(w7*.83))*.022+vec3(1.,0.,.6)*sin(wt*.55+position.y*.5)*.018*max(position.y-1.,0.);}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tD;flat varying float vM;varying float vO;varying vec3 vQ,vQN,vW7,vL;varying float vD;uniform float gv;uniform sampler2D tL;bool lf7=false;float dH;${YL ? 'uniform highp sampler2DArray tY;uniform float ylU;flat varying vec4 vY7;bool yl7=false;vec3 GY7;float GYx,GYy,mt7=0.,lw7=.5,mw7=.5;' : ''}
const float dK[11]=float[11](2.6,4.5,2.2,.62,2.,3.2,3.,3.6,.34,.75,1.);const float dA[11]=float[11](.30,.34,.45,.62,.5,.75,.45,.5,.55,.8,0.);const float dB[11]=float[11](.004,.007,.010,.055,.003,.02,.006,.012,.03,.045,0.);const float dR[11]=float[11](.52,.92,.55,.86,.34,.8,.6,.3,.93,.8,.16);
float wv7(vec2 p){float w=fwidth(p.x)+fwidth(p.y);return mix(sin(p.x)*sin(p.y)*.5+.5,.5,smoothstep(1.,2.6,w));}`)
      .replace('#include <color_fragment>', TX ? `#include <color_fragment>
vec3 or7=texture2D(tO7,vUv).rgb;oc7=or7.r;dH=.5;float aK=0.,bK=0.,rK=.5;int k=int(clamp(vM+.5,0.,10.));if(or7.b>.5)k=4;vec3 cl7=sampledDiffuseColor.rgb;
#ifdef KIT7
{float g7=texture2D(tD,(abs(vQN.x)>.6?vQ.zy:vQ.xy)*4.5).g;float a7=1.-vT7.a;cl7=mix(cl7,vT7.rgb/max(a7,.02)*(.72+.56*g7),smoothstep(.3,.7,a7));if(vUv.x<-.5){cl7=vColor*(.72+.56*g7);or7=vec3(vO,k==4?.45:.9,k==4?.7:0.);oc7=vO;dH=g7;bK=.006;}}
#endif
diffuseColor.rgb=diffuse*cl7*mix(.35,1.,oc7);{float l7=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(l7),diffuseColor.rgb,mix(1.,.86,gv));}` : `#include <color_fragment>
float vm7=vM;vec4 lt7=vec4(1.);
#ifndef NOLF
if(vM>19.5){vm7=vM-20.;if(gv>.5){lf7=true;float c7=floor(vL.z+.5);vec2 q7=clamp(vL.xy+.5,.004,.996);lt7=texture2D(tL,(vec2(mod(c7,4.),floor(c7/4.))+q7)*vec2(.25,.5));if((lt7.a-.5)/max(fwidth(lt7.a),.08)+.62<.5)discard;}}
#endif
int k=int(clamp(vm7+.5,0.,10.));float ks=dK[k],aK=dA[k],bK=dB[k],rK=dR[k];vec3 dt=vec3(.5),lw=dt;${YL ? YLG + '\nif(!yl7){' : '{'}vec3 bw=pow(abs(normalize(vQN)),vec3(4.));bw/=bw.x+bw.y+bw.z;
${COARSE ? 'vec2 tq7=bw.x>bw.y&&bw.x>bw.z?vQ.zy:bw.y>bw.z?vQ.xz:vQ.xy;dt=texture2D(tD,tq7*ks).rgb;' : 'dt=texture2D(tD,vQ.zy*ks).rgb*bw.x+texture2D(tD,vQ.xz*ks).rgb*bw.y+texture2D(tD,vQ.xy*ks).rgb*bw.z;'}
if(gv>.5){if(k==9){aK=.52;bK=.030;}else if(k==5)aK=.55;}
dH=(k==1||k==5||k==9)?dt.g*.7+dt.r*.3:(k==7)?dt.b:dt.r*.6+dt.b*.4;

#ifdef SKN
// άνθρωποι και θηρία: λείο δέρμα, ψιλή ύφανση που σβήνει με την απόσταση, μαλακές αποχρώσεις αντί για ραβδώσεις
${COARSE ? 'lw=texture2D(tD,tq7*.9).rgb;' : 'lw=texture2D(tD,vQ.zy*.9).rgb*bw.x+texture2D(tD,vQ.xz*.9).rgb*bw.y+texture2D(tD,vQ.xy*.9).rgb*bw.z;'}float so=lw.r*.5+lw.b*.5,raw=dH;
if(k==1){vec2 wq=bw.x>.5?vQ.zy:bw.y>.5?vQ.xz:vQ.xy;dH=.5+(wv7(wq*1300.)-.5)*.5;diffuseColor.rgb*=1.+(so-.5)*.22;aK=.10;bK=.0012;rK=.88;}
else if(k==0){dH=mix(.5,raw,.35);diffuseColor.rgb*=1.+(so-.5)*vec3(.10,.16,.18);aK=.10;bK=.0012;rK=.50;}
else if(k==5){aK=.40;bK=.008;rK=.70;}else if(k==2){aK=.26;bK=.004;rK=.50;}else if(k==6){aK=.22;bK=.003;}else if(k==4){aK=.25;bK=.0015;}
#endif
diffuseColor.rgb*=1.+(dH-.5)*2.*aK;if(k==8||k==3)diffuseColor.rgb*=mix(vec3(.62,.66,.55),vec3(1.05),smoothstep(.3,.62,dt.b));diffuseColor.rgb*=mix(.35,1.,vO);}
if(lf7){diffuseColor.rgb=vColor.rgb*(lt7.rgb*1.75)*mix(vec3(.80,.86,.92),vec3(1.08,1.02,.88),texture2D(tD,vW7.xz*.06).b)*mix(.34,1.,smoothstep(.25,1.,vD));dH=.5;bK=0.;float l7=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(l7),diffuseColor.rgb,.80);}else if(gv>.5){ // φθορά από τον τόπο: ξεθωριασμένες βαφές, υγρασία που ανεβαίνει από το χώμα, σκόνη πάνω, λέρα στις εσοχές
float l7=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 o7=diffuseColor.rgb;float g7,m7;${YL ? 'if(yl7){g7=lw7;m7=mw7;}else' : ''}{g7=texture2D(tD,vW7.xz*.11+vW7.y*.07).b;m7=texture2D(tD,vec2(vW7.x+vW7.z,vW7.y*1.7)*.23).b;}
#ifdef SKN
float sat=k==0?.86:k==3||k==8?.62:k==9?.60:.74;
#else
float sat=.75;
#endif
float mx7=max(o7.r,max(o7.g,o7.b)),ch7=(mx7-min(o7.r,min(o7.g,o7.b)))/max(mx7,.01);if(k!=0)sat*=1.-.34*smoothstep(.45,.85,ch7);diffuseColor.rgb=mix(vec3(l7),o7,sat);if(k==9)diffuseColor.rgb*=mix(vec3(.74,.76,.80),vec3(1.),g7);
if(k==3||k==8||k==9){float r7=(1.-smoothstep(.0,.95,vW7.y-.55*m7))*step(-.4,vW7.y);diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.55,.50),r7*.8);float st=smoothstep(.50,.80,m7)*smoothstep(3.2,.4,vW7.y);diffuseColor.rgb*=1.-.28*st;}
${YL ? 'if(!yl7){' : '{'}if(k==8)diffuseColor.rgb*=mix(vec3(.80,.86,.92),vec3(1.02,1.,.96),smoothstep(.35,.65,g7))*(.80+.35*m7);
diffuseColor.rgb*=.80+.34*dH;}}`)
      .replace('#include <roughnessmap_fragment>', TX ? 'float roughnessFactor=or7.g;' : 'float roughnessFactor=clamp(rK+(.5-dH)*.45,.12,1.);if(gv>.5){roughnessFactor=k==4?clamp(.46+(.5-dH)*.5,.3,.8):k==0?.60:k==2?clamp(.66+(.5-dH)*.4,.45,1.):k==9?clamp(.86+(.5-dH)*.3,.6,1.):max(roughnessFactor,.78);if(lf7)roughnessFactor=.58;}' + (YL ? 'if(yl7)roughnessFactor=rK;' : ''))
      .replace('#include <metalnessmap_fragment>', TX ? 'float metalnessFactor=or7.b;' : 'float metalnessFactor=k==4?.82:0.;' + (YL ? 'if(yl7&&k==4)metalnessFactor=mt7;' : ''))
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(lf7)normal*=faceDirection;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(!lf7){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(dH)*bK,hy=dFdy(dH)*bK;${YL ? 'if(yl7){hx=GYx;hy=GYy;}' : ''}vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dd=dot(sx,r1);vec3 gr=sign(dd)*(hx*r1+hy*r2);normal=normalize(max(abs(dd),1e-9)*normal-gr);}`)
      .replace('#include <lights_fragment_maps>', COARSE ? T.ShaderChunk.lights_fragment_maps.replace('radiance += getIBLRadiance(', 'if(k==4||k==10||k==7)radiance += getIBLRadiance(').replace('#ifdef USE_CLEARCOAT', 'if(k!=4&&k!=10&&k!=7)radiance+=iblIrradiance*RECIPROCAL_PI*.8;\n\t#ifdef USE_CLEARCOAT') : '#include <lights_fragment_maps>')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat=saturate(k==4?.75:k==2?.5:k==7?.9:k==6?.35:k==9?.14:k==0?.1:k==10?1.:0.)*vO*(.55+.9*dH);material.clearcoat*=1.-gv;material.clearcoatRoughness=k==4?.12:k==10?.05:k==7?.1:k==2?.24:.34;
#endif`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nif(lf7){float b7=saturate(-dot(geometry.normal,directionalLights[0].direction)*.7+.3);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.125,.15)*(.5+vD);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.2,1.12,.55)*directionalLights[0].color*b7*.075*vD;}\nreflectedLight.indirectDiffuse*=vO;reflectedLight.indirectSpecular*=vO*vO;reflectedLight.directSpecular*=vO*mix(1.,k==4?1.1:k==0?.55:.42,gv);if(lf7){reflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.35;reflectedLight.directDiffuse*=.88;}\n#ifdef SKN\n{float fr=1.-saturate(dot(geometry.normal,geometry.viewDir));fr*=fr*fr;reflectedLight.indirectDiffuse+=diffuseColor.rgb*(k==0?vec3(.60,.34,.26):vec3(.30,.33,.38))*fr*vO*.55;if(k==0)reflectedLight.directDiffuse*=vec3(1.05,.99,.95);}\n#endif');
    if (TX) { s.uniforms.tO7 = { value: m.userData.tO7 }; s.fragmentShader = s.fragmentShader.replace(/\bvO\b/g, 'oc7').replace('varying float oc7;', 'varying float vO;uniform sampler2D tO7;float oc7;\n#ifdef KIT7\nvarying vec4 vT7;\n#endif\n').replace('or7=vec3(oc7,k', 'or7=vec3(vO,k').replace('oc7=oc7;dH', 'oc7=vO;dH'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef KIT7\nattribute vec4 tn7;varying vec4 vT7;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef KIT7\nvT7=tn7;\n#endif') }
    if (m.defines && m.defines.KL7) { // φούστα, κάπα και μανίκι με αδράνεια. K1: μετατόπιση x, z, στρίψιμο, άνοιγμα. K2: φάση, κύμα φούστας, κύμα κάπας, ύψος. K3: μανίκι. Τα γεμίζει το cloth7 (kormos.js)
      const K = m.userData.K; s.uniforms.K1 = { value: K[0] }; s.uniforms.K2 = { value: K[1] }; s.uniforms.K3 = { value: K[2] }; s.uniforms.K4 = { value: K[3] };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK;varying vec3 vB8;varying float vK8;uniform vec4 K1,K2;uniform vec3 K3;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
vB8=position;vK8=aK;
if(aK>1.5){transformed+=K3*(aK-2.);}else if(aK>0.){float t=aK*aK,f=atan(position.x,position.z),g=K1.z*t,c=cos(g),s7=sin(g);vec2 q=transformed.xz*(1.+K1.w*t+K2.y*t*sin(f*7.+K2.x+position.y*5.)*(.6+.4*sin(f*3.-K2.x*.6)));transformed.xz=vec2(q.x*c+q.y*s7,-q.x*s7+q.y*c)+K1.xy*t;transformed.y+=K2.w*t;}
else if(aK<0.){float t=-aK;transformed.z+=(sin(position.x*11.+K2.x*.8)*.5+sin(position.x*23.-K2.x*1.3+position.y*6.)*.3)*K2.z*t*t;transformed.y+=sin(position.x*9.+1.7)*.012*t*t;transformed.x+=K1.x*.35*t*t;}`);
      s.fragmentShader = s.fragmentShader.replace('varying float vD;uniform float gv;', 'varying float vD;varying vec3 vB8;varying float vK8;uniform vec4 K4;uniform float gv;').replace('diffuseColor.rgb=diffuse*cl7*mix(.35,1.,oc7);', 'if(k==5&&K4.x>0.){float h7=dot(cl7,vec3(.3,.59,.11));cl7=mix(cl7,vec3(.30,.29,.27)*(.45+h7*5.),K4.x);}if(k==0)cl7*=vec3(1.+K4.y,1.,1.-K4.y)*(1.+K4.z);\nif(K4.w>.01){ // φορεμένα ρούχα: λινό που κιτρίνισε, βαφή που ξεθώριασε, λάσπη στον ποδόγυρο, ιδρωμένο δέρμα, μέταλλο που θάμπωσε\nfloat n8=texture2D(tD,vec2(vB8.x+vB8.z*.7,vB8.y)*1.35).r,m8=texture2D(tD,vec2(vB8.y*.8,vB8.x-vB8.z)*.55+.3).r,L8=dot(cl7,vec3(.3,.59,.11)),w8=K4.w;\nif(k==1||k==5){float wh=smoothstep(.34,.62,min(cl7.r,min(cl7.g,cl7.b))),rd=smoothstep(.06,.26,cl7.r-max(cl7.g,cl7.b));\ncl7=mix(cl7,cl7*mix(vec3(.60,.565,.49),vec3(.40,.36,.29),smoothstep(.40,.66,m8)*.8),wh*w8);\ncl7=mix(cl7,mix(vec3(L8),cl7,.74)*mix(vec3(.40,.38,.42),vec3(.74,.68,.66),smoothstep(.30,.68,n8)),rd*w8);\nfloat gd=smoothstep(.05,.20,min(cl7.r,cl7.g)-cl7.b)*(1.-wh);cl7=mix(cl7,mix(vec3(L8),cl7,.66)*mix(.42,.80,n8),gd*w8);\nfloat hem=vK8>.0&&vK8<=1.?smoothstep(.55,1.,vK8+(m8-.5)*.5):vB8.y<.5?smoothstep(.34,.06,vB8.y+(m8-.5)*.16):vK8<0.?smoothstep(.72,1.,-vK8+(m8-.5)*.4):0.;cl7=mix(cl7,cl7*vec3(.34,.27,.20)+vec3(.010,.008,.005),hem*.80*w8);\nif(vK8>.0&&vK8<=1.){float a8=atan(vB8.x,vB8.z),f8=sin(22.*a8+1.6*sin(4.*a8+.5));cl7*=1.-w8*.52*smoothstep(.30,-.90,f8)*smoothstep(.02,.35,vK8);}} // σκιά μέσα στις δίπλες\nelse if(k==2){cl7=mix(cl7,cl7*mix(vec3(.34,.33,.34),vec3(1.10,1.0,.90),smoothstep(.34,.70,n8)),.85*w8);if(vB8.y<.12)cl7=mix(cl7,vec3(.085,.068,.048),smoothstep(.07,.0,vB8.y+(m8-.5)*.06)*.6*w8);}\nelse if(k==4){cl7=mix(cl7,mix(vec3(L8),cl7,.7)*mix(.42,.90,smoothstep(.30,.62,n8)),w8);}\nelse if(k==0){float t8=smoothstep(.44,.66,m8);cl7=mix(cl7,mix(vec3(L8),cl7,.90)*mix(vec3(.76,.69,.63),vec3(.90,.81,.74),t8),w8);if(vB8.y<1.3&&abs(vB8.x)>.5)cl7*=mix(vec3(1.),vec3(.80,.72,.64),smoothstep(.45,.65,n8)*w8);}\n}diffuseColor.rgb=diffuse*cl7*mix(.35,1.,oc7);') // K4: πόσο άσπρισαν τα μαλλιά, ζεστό ή χλωμό δέρμα, ανοιχτό ή ηλιοκαμένο
    }
  }; m.customProgramCacheKey = () => 'real'; return m;
}
// νυχτερινός ουρανός για αντανακλάσεις
{
  const s = new T.Scene(), sky = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.05,.075,.085),vec3(.10,.17,.22),smoothstep(-.1,.8,n.y));c=mix(vec3(.022,.018,.014),c,smoothstep(-.12,.06,n.y));float m=max(dot(n,normalize(vec3(-.5,.8,-.6))),0.);c+=vec3(.6,.8,.95)*pow(m,18.)*.7+vec3(5.,6.,7.)*pow(m,500.);gl_FragColor=vec4(c,1.);}' }));
  s.add(sky); const g = new T.PMREMGenerator(renderer); scene.environment = g.fromScene(s, .02).texture;
}

const oct7 = (o, v) => { const l = Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z) || 1, a = v.x / l, b = v.y / l, S = q => q < 0 ? -1 : 1; v.z < 0 ? o.push((1 - Math.abs(b)) * S(a), (1 - Math.abs(a)) * S(b)) : o.push(a, b) };
const LEAFG = new Set, CARD = (() => { let g = new T.PlaneGeometry(1.6, 1.6, 1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (.25 - p.getY(i) ** 2) * .35); return g.toNonIndexed() })();
/* ---------- geometry builder: many coloured parts -> one mesh ---------- */
function build() {
  const pos = [], nor = [], col = [], kind = [], yl = [], lf = [], lc = []; let lv9 = 0; const m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
  const f = (g, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, vary = .12) => {
    // φύλλωμα: κάθε leafQ γίνεται φύλλο με κλωνάρι από τον άτλαντα (morfi.js). Στα κλασικά γραφικά ο shader το ξανακόβει στο παλιό σχήμα
    let cell = -1, cm = null; if (g.userData && g.userData.leaf && Array.isArray(s) && s[0] / s[1] > .14 && (f.lc !== undefined || f.k === CLOTH)) { cell = f.lc === undefined ? 7 : f.lc; cm = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(Math.max(s[0], s[1] * .85), s[1], s[2])) }
    const flat = g.type === 'BoxGeometry' || g.type === 'ExtrudeGeometry' || g.type === 'ShapeGeometry' || (g.userData && g.userData.bx); g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals();
    m.compose(new T.Vector3(...p), q.setFromEuler(new T.Euler(...r)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)); nm.getNormalMatrix(m);
    const P = g.attributes.position, N = g.attributes.normal; c.set(color); let k = 1; const lum = c.r + c.g + c.b, kd = f.k !== undefined ? f.k : c.r > c.b * 2.1 && lum < 1 ? WOOD : STONE;
    const n0 = pos.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); for (let e = 0; e < 3; e++) { const w = v.getComponent(e); if (w < lo[e]) lo[e] = w; if (w > hi[e]) hi[e] = w } pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      if (i % 3 === 0) k = 1 + sr(-vary, vary); if (g.attributes.tint) { const t = g.attributes.tint; col.push(c.r * k * t.getX(i), c.g * k * t.getY(i), c.b * k * t.getZ(i)) } else col.push(c.r * k, c.g * k, c.b * k); kind.push(cell < 0 ? kd : kd + 20);
      const alt = g.userData && g.userData.alt; if (cell >= 0 || f.v || alt) { lv9 = 1; const n = pos.length / 3 - 1; for (let q = lf.length / 3; q < n; q++) { lf.push(0, 0, 0); lc.push(0, 0, 0) } if (cell >= 0) { // θέση στο aC, κανονική από το κέντρο της φυλλωσιάς στο aL.xy, γωνία + κελί + βάθος στο aL.z
        const Q = CARD.attributes.position, X = Q.getX(i), Y = Q.getY(i), o = f.nc; v.set(X, Y, Q.getZ(i)).applyMatrix4(cm); lc.push(v.x, v.y, v.z); let D = .8; if (o) { v.set(v.x - o[0], v.y - o[1], v.z - o[2]).normalize(); D = Math.min(1, o[3] || 1) } else v.set(0, 1, 0); oct7(lf, v); lf.push((f.v === 1 ? 64 : 0) + ((X > 0 ? 1 : 0) + (Y > .1 ? 4 : Y < -.1 ? 0 : 2)) * 8 + cell + .02 + D * .96) } else if (alt && !f.v) { v.fromArray(alt.n, i * 3).applyMatrix3(nm).normalize(); oct7(lf, v); lf.push(-.3); v.fromArray(alt.p, i * 3).applyMatrix4(m); lc.push(v.x, v.y, v.z) } else { lf.push(0, 0, -f.v); lc.push(0, 0, 0) } }
    }
    { // για τα υλικά: προς τα πού πάει το μάκρος του κομματιού, ένας αριθμός δικός του, και αν είναι μεγάλη επιφάνεια. Χωρίς sr, για να μη μετακινηθεί τίποτα
      const d = [0, 1, 2].map(e => hi[e] - lo[e]), ax = f.gr !== undefined ? f.gr : d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2, h = Math.abs(Math.sin(lo[0] * 12.9 + lo[1] * 78.2 + lo[2] * 37.7 + n0 * .0137) * 43758.5) % 1 * 255 | 0, big = flat && d[1] > .34 && d.filter(e => e > .8).length > (d[1] > .8 ? 1 : 0) ? 3 : 1; const w9 = g.userData && g.userData.pl && !f.v ? g.userData.pl : 0; for (let i = 0; i < P.count; i++) yl.push(ax, h, big, w9);
      if (w9) { const n = pos.length - P.count * 3; while (lf.length < n) { lf.push(0); lc.push(0) } const q = typeof s === 'number' ? [s, s, s] : s; for (let i = 0; i < P.count; i++) { lf.push(0, 0, 0); w9 > 1 ? lc.push(g.attributes.uv9.getX(i), g.attributes.uv9.getY(i), g.userData.an) : lc.push(P.getX(i) * q[0], P.getZ(i) + .5, r[1]) } }
    } return f;
  };
  f.flat = false; f.kind = k => { f.k = k; return f }; f.only = v => { f.v = v; return f }; // only(1): μόνο στα νέα γραφικά, only(2): μόνο στα κλασικά, only(0): και στα δύο
  f.geo = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('aM', new T.Float32BufferAttribute(kind, 1)); g.setAttribute('aY', new T.Uint8BufferAttribute(yl, 4)); g.setAttribute('aO', new T.Float32BufferAttribute(kind.map((_, i) => .55 + .45 * clamp(pos[i * 3 + 1] / .45, 0, 1)), 1)); if (lf.length) { while (lf.length < pos.length) { lf.push(0); lc.push(0) } g.setAttribute('aL', new T.Float32BufferAttribute(lf, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(lc, 3)); if (lv9) LEAFG.add(g) } return g };
  return f;
}
// σκληρές επιφάνειες: κάθε κουτί και κύλινδρος έχει λοξή ακμή. Οι έδρες κρατούν ίσιες κανονικές, οπότε μόνο η ακμή πιάνει φως
const boxes = {};
function facet(pos, nor, quads) { // γωνίες με τη σωστή φορά, ώστε να κοιτούν έξω
  const idx = [], v = i => new T.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), n = i => new T.Vector3(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), tri = (a, b, c) => { const A = v(a), N = v(b).sub(A).cross(v(c).sub(A)); N.dot(n(a).add(n(b)).add(n(c))) < 0 ? idx.push(a, c, b) : idx.push(a, b, c) };
  for (const q of quads) { tri(q[0], q[1], q[2]); if (q.length > 3) tri(q[0], q[2], q[3]) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function Box(x, y, z) {
  const m = Math.min(x, y, z), key = [x, y, z].map(v => v.toFixed(3)).join(); if (m < .05 || COARSE) return new T.BoxGeometry(x, y, z); if (boxes[key]) return boxes[key];
  const b = Math.min(.024, m * .17), H = [x / 2, y / 2, z / 2], pos = [], nor = [], id = (s, ax) => ((s[0] > 0) * 4 + (s[1] > 0) * 2 + (s[2] > 0)) * 3 + ax, Q = [], S = [-1, 1];
  for (const a of S) for (const c of S) for (const d of S) for (let ax = 0; ax < 3; ax++) { const s = [a, c, d]; for (let i = 0; i < 3; i++) { pos.push(s[i] * (H[i] - (i === ax ? 0 : b))); nor.push(i === ax ? s[i] : 0) } }
  for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, w = (ax + 2) % 3, at = (e, p, r) => { const s = []; s[ax] = e; s[u] = p; s[w] = r; return s };
    for (const e of S) Q.push([id(at(e, -1, -1), ax), id(at(e, 1, -1), ax), id(at(e, 1, 1), ax), id(at(e, -1, 1), ax)]);
    for (const p of S) for (const r of S) Q.push([id(at(-1, p, r), u), id(at(1, p, r), u), id(at(1, p, r), w), id(at(-1, p, r), w)]) }
  for (const a of S) for (const c of S) for (const d of S) Q.push([0, 1, 2].map(ax => id([a, c, d], ax)));
  const g = facet(pos, nor, Q); g.userData.bx = 1; return boxes[key] = g;
}
function Cyl(a, b, h, n = 8, open) {
  const m = Math.min(a, b); if (open || n < 10 || m < .03 || h < .035 || COARSE) return new T.CylinderGeometry(a, b, h, n, 1, !!open);
  const c = Math.min(.02, m * .2, h * .2), sl = (b - a) / h, pos = [], nor = [], Q = []; [[b - c, -h / 2, 0, -1], [b, -h / 2 + c, 1, sl], [a, h / 2 - c, 1, sl], [a - c, h / 2, 0, 1]].forEach(([r, y, nr, ny]) => { const l = hyp(nr, ny); for (let i = 0; i < n; i++) { const t = i / n * TAU; pos.push(Math.sin(t) * r, y, Math.cos(t) * r); nor.push(Math.sin(t) * nr / l, ny / l, Math.cos(t) * nr / l) } });
  pos.push(0, -h / 2, 0, 0, h / 2, 0); nor.push(0, -1, 0, 0, 1, 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let r = 0; r < 3; r++) Q.push([r * n + i, r * n + j, r * n + n + j, r * n + n + i]); Q.push([4 * n, i, j], [4 * n + 1, 3 * n + i, 3 * n + j]) } return facet(pos, nor, Q);
}
const Sph = (r, a = 10, b = 7) => new T.SphereGeometry(r, a, b), Ico = (r, d = 0) => new T.IcosahedronGeometry(r, d), Cone = (r, h, n = 6) => new T.ConeGeometry(r, h, n);
// βερνίκι (clearcoat) ανά είδος: λαδωμένο δέρμα, γυαλισμένο μέταλλο, βρεγμένα λέπια. Ύφασμα, πέτρα, σοβάς και γούνα μένουν ματ
const coats = [], vmat = o => { const m = real(new T.MeshPhysicalMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide, envMapIntensity: .55, clearcoat: COARSE ? 0 : 1 }, o))); m.defines = Object.assign(m.defines || {}, { SKN: 1 }); coats.push(m); return m };
const YLM = m => { m.defines.YL7 = 1; return m }, PROP = YLM(vmat());
if (COARSE) { // πλέγματα χωρίς φύλλα: ο shader τους δεν έχει discard. Όσα έχουν φύλλα παίρνουν δικό τους υλικό, ακόμα κι όταν κάποιος τους ξαναδώσει το PROP
  const PL = YLM(vmat()), seen = new WeakMap; PROP.defines.NOLF = 1; const has = g => { if (!seen.has(g)) { const a = g.attributes.aM; let y = false; if (a) for (let i = 0; i < a.count; i += 3) if (a.getX(i) > 19.5) { y = true; break } seen.set(g, y) } return seen.get(g) };
  const M = T.Mesh, hook = o => { let m = o.material; const f = v => v === PROP ? PL : v; Object.defineProperty(o, 'material', { configurable: true, enumerable: true, get: () => m, set: v => { m = f(v) } }); o.material = m }, IM = T.InstancedMesh;
  T.Mesh = class extends M { constructor(g, m) { super(g, m); if (g && m === PROP && g.isBufferGeometry && has(g)) hook(this) } }; T.InstancedMesh = class extends IM { constructor(g, m, n) { super(g, m, n); if (m === PROP && has(g)) hook(this) } };
} const STEEL = vmat({ envMapIntensity: 3, emissive: new T.Color('#20272b') });
// οργανικά σχήματα: σφαίρα που παραμορφώνεται, με σωστές κανονικές
const n3 = (x, y, z) => Math.sin(x * 1.7 + Math.sin(y * 2.3 + z)) * .5 + Math.sin(y * 2.9 + Math.sin(z * 1.9 + x * 1.3)) * .3 + Math.sin(z * 4.1 + x * 3.3 + y * 2.1) * .2;
/* ---------- πανί και παλιό ξύλο ---------- */
// Οι τυχαίοι αριθμοί τους δεν πειράζουν τη σειρά του sr, για να μη μετακινηθεί τίποτα άλλο στον κόσμο. spend: όσους ξόδευε η παλιά κατασκευή
const aside = (spend, f) => { for (let i = 0; i < spend; i++) sr(); const s = seed; seed = 4711 + spend; try { return f() } finally { seed = s } };
// επιφάνεια από συνάρτηση (u, v) -> θέση, με χρώμα ανά κορυφή. Φτιάχνει και την ανάποδη όψη, πιο σκούρα
function sheet7(f, color, nu, nv, pos, tint, thick = .012) {
  const p = [], t = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...pos(i / nu, j / nv)); t.push(...tint(i / nu, j / nv)) } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('tint', new T.Float32BufferAttribute(t, 3)); g.setIndex(ix); g.computeVertexNormals(); f(g, color, [0, 0, 0], [0, 0, 0], 1, .035);
  const h = g.clone(), P = h.attributes.position, N = h.attributes.normal, Q = h.attributes.tint, X = [...ix]; for (let i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i) - N.getX(i) * thick, P.getY(i) - N.getY(i) * thick, P.getZ(i) - N.getZ(i) * thick); N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); Q.setXYZ(i, Q.getX(i) * .62, Q.getY(i) * .58, Q.getZ(i) * .52) } for (let i = 0; i < X.length; i += 3) [X[i + 1], X[i + 2]] = [X[i + 2], X[i + 1]]; h.setIndex(X); f(h, color, [0, 0, 0], [0, 0, 0], 1, .035)
}
const rope7 = (f, a, b, sag = .06, r = .011) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), M = A.clone().lerp(B, .5); M.y -= sag; f.kind(CLOTH)(new T.TubeGeometry(new T.QuadraticBezierCurve3(A, M, B), 8, r, 5), '#8a7650', [0, 0, 0], [0, 0, 0], 1, .2) }, peg7 = (f, x, z, a) => f.kind(WOOD)(Cyl(.018, .026, .34, 6), '#5b4229', [x, .1, z], [Math.cos(a) * .5, 0, -Math.sin(a) * .5]);
// βρομιές, ξεθώριασμα, λωρίδες του αργαλειού. y: ύψος από το χώμα, s: κατά μήκος
const wear7 = (x, y, s, o) => { const st = n3(x * 2.1 + o, y * 1.7, s * 1.9), sp = n3(x * 7 + o * 3, y * 6, s * 7), loom = Math.floor(s / .52 + o) % 3, seam = Math.abs((s / .52 + o) % 1 - .02) < .045 ? .62 : 1, mud = Math.exp(-Math.max(0, y) * 4.2), k = (.94 + [0, -.13, .08][Math.abs(loom)] + st * .24 + (sp > .5 ? -.20 * Math.min(1, (sp - .5) * 4) : 0) + n3(x * 17 + o, y * 19, s * 17) * .045 + Math.min(.16, y * .07)) * seam; return [k * (1 - mud * .50), k * (1 - mud * .55), k * (1 - mud * .60)] };
// αντίσκηνο από υφαντό γιδόμαλλο ή καναβάτσο: κρεμάει ανάμεσα στους στύλους, τραβιέται στα παλούκια, έχει ραφές, μπάλωμα και σχοινιά
function tent7(col, o = {}) {
  const f = build().kind(CLOTH), W = o.w || 1.55, H = o.h || 1.95, L = o.l || 1.75, nu = COARSE ? 14 : 24, nv = COARSE ? 22 : 40, k = o.k || 1, ridge = t => H - .13 * Math.sin(t * PI) + .015 * Math.sin(t * 19);
  const side = q => (u, v) => { const z = (v - .5) * 2 * L * (1 + .03 * u), e = Math.abs(Math.sin(v * PI * 3)), y0 = ridge(v), y = y0 * (1 - u) + .07 * u * u * e, sag = Math.sin(u * PI) * (.15 + .05 * Math.sin(v * PI)), fold = (Math.sin(z * 6.5 + k) * .030 + Math.sin(z * 14 + k * 2 + u * 2) * .016 + Math.sin(z * 31 + k) * .005) * (.35 + u) + n3(z * 2 + k, u * 3, q) * .028 * Math.sin(u * PI); return [q * (u * W * (1 - .035 * u * e) - sag * .62 + fold), y - sag * .42 + fold * .4, z] };
  for (const q of [-1, 1]) { const S = side(q); sheet7(f, col, nu, nv, q > 0 ? (u, v) => S(u, 1 - v) : S, (u, v) => { const a = S(u, q > 0 ? 1 - v : v); return wear7(a[0], a[1], a[2] + 5, k + q) }) }
  const wall = (z, dir, u0, u1, open) => { const at = (u, v) => { const s = lerp(u0, u1, u), top = H * (1 - Math.abs(s)) - .02, x = s * W * (1 - .10 * Math.sin(v * PI)), y = top * (1 - v) + .02; const b = Math.sin(v * PI) * .07 + (Math.sin(s * 15 + k) * .022 + Math.sin(s * 27) * .009) * (.25 + v); return open ? [x + open * v * .30 * (1 - u), y, z + dir * (b + v * .38 * (1 - u))] : [x, y, z + dir * b] }; sheet7(f, col, nu, nu, dir > 0 ? at : (u, v) => at(1 - u, v), (u, v) => { const a = at(dir > 0 ? u : 1 - u, v); return wear7(a[2], a[1], a[0] + 9, k + 7) }) };
  wall(-L * .97, -1, -1, 1, 0); wall(L * .99, 1, -.04, -1, -1); wall(L * .99, 1, .30, 1, 1); // πίσω κλειστό, μπροστά δύο φύλλα μισάνοιχτα
  { const S = side(1), P = [], T7 = []; for (let i = 0; i <= 5; i++) P.push(i); sheet7(f, '#6f5a3e', 8, 8, (u, v) => { const a = S(.42 + u * .2, .66 - v * .15); return [a[0] + .016, a[1] + .012, a[2]] }, (u, v) => { const e = Math.min(u, 1 - u, v, 1 - v); const n = e < .10 ? .55 : 1 + n3(u * 9, v * 8, 2) * .1; return [n, n, n] }) } // μπάλωμα
  f.kind(WOOD); for (const q of [-1, 1]) { f(Cyl(.036, .05, H + .32, 8), '#5a4129', [sr(-.02, .02), (H + .20) / 2, q * L * .985], [q * .03, 0, sr(-.03, .03)], 1, .2); for (const s of [-1, 1]) f(Cyl(.014, .024, .17, 6), '#5a4129', [s * .035, H + .36, q * L], [0, 0, -s * .5]) } f(Cyl(.034, .038, L * 2 + .34, 8), '#644a30', [0, H + .015, 0], [PI / 2, 0, .01], 1, .2);
  for (const q of [-1, 1]) { rope7(f, [0, H + .26, q * L], [q * .25, .12, q * (L + 1.15)], .05, .013); peg7(f, q * .25, q * (L + 1.18), q > 0 ? 0 : PI); for (const v of [0, 1 / 3, 2 / 3, 1]) { const z = (v - .5) * 2 * L; rope7(f, [q * W * .985, .06, z], [q * (W + .30), .05, z * 1.04], .01, .009); peg7(f, q * (W + .32), z * 1.04, q > 0 ? PI / 2 : -PI / 2) } for (let i = 0; i < 4; i++) f.kind(CLOTH)(new T.TorusGeometry(.045, .010, 5, 12), '#8a7650', [0, H - .03 + i * .018, q * L * .985], [PI / 2, 0, 0]) }
  if (!o.bare) { sheet7(f, '#5d2b26', 14, 18, (u, v) => [(u - .5) * 1.15 + n3(v * 4, u * 3, 1) * .03, .045 + Math.max(0, n3(u * 5, v * 5, 3)) * .05, (v - .5) * 2.3], (u, v) => { const b = v * 12 % 3 < .5 ? 1.5 : 1, n = (1 + n3(u * 9, v * 9, 4) * .18) * b; return [n, n * (b > 1 ? 1.5 : 1), n * (b > 1 ? 1.1 : 1)] }); f(Sph(.2, 12, 8), '#8a7c60', [.05, .12, -L * .62], [0, 0, 0], [1.7, .5, .8]) } return f
}
// τέντα του πάγκου: ένα φύλλο λινό που κρεμάει, με δυο ξεθωριασμένες ούγιες, στρίφωμα που τρώγεται και σχοινιά στις γωνιές
function awn7(f, j) {
  const base = ['#a2926f', '#94876b', '#a89670'][j % 3], dye = [[.72, .40, .33], [.80, .56, .34], [.46, .56, .60]][j % 3], k = j * 3.1, nu = COARSE ? 20 : 34, nv = COARSE ? 14 : 22;
  const S = (u, v) => { const x = (u - .5) * 2.96, cx = Math.sin(u * PI), sag = .17 * cx * Math.sin(Math.min(1, v * 1.02) * PI) + .035 * cx, fold = Math.sin(x * 5.2 + k + v * 1.3) * .026 + Math.sin(x * 12 + k * 2 + v) * .013 * (.4 + v) + Math.sin(x * 27 + k) * .004 + n3(x * 1.6 + k, v * 3, 1) * .022 * Math.sin(v * PI), z = lerp(-.98, 1.16, v); return [x * (1 - .018 * Math.sin(v * PI)), lerp(2.45, 2.06, v) - sag * Math.min(1, (1 - v) * 5) * Math.min(1, v * 6) + fold * Math.min(1, .3 + (1 - v) * 4), z + .02 * cx] };
  const T7 = (u, v) => { const x = (u - .5) * 2.96, w = wear7(x, 2 + v * .2, x + 4 + k * .1, k), sun = 1.10 - .16 * v, e = Math.min(u, 1 - u), b = (e > .05 && e < .085) || (e > .105 && e < .118), n = n3(x * 1.3 + k, v * 2.2, 5), wet = n > .55 ? .78 : 1, h = v > .97 || v < .03 ? .7 : 1; return [0, 1, 2].map(i => w[i] * sun * wet * h * (b ? lerp(dye[i], 1, .18 + .25 * Math.max(0, n)) : 1)) };
  f.kind(CLOTH); sheet7(f, base, nu, nv, (u, v) => S(1 - u, v), (u, v) => T7(1 - u, v));
  // το μπροστινό ποδόγυρο: πέφτει ελεύθερο, άνισο
  const V = (u, v) => { const a = S(u, 1), x = a[0], h = .22 + .035 * Math.sin(x * 4 + k) + .03 * n3(x * 6, k, 1); return [x, a[1] - v * h, a[2] + .012 + Math.sin(x * 9 + k) * .022 * v + Math.sin(x * 21) * .008 * v] }; sheet7(f, base, nu * 2, 5, (u, v) => V(u, 1 - v), (u, v) => { const t = T7(u, .9), n = v < .12 ? .62 : 1; return t.map(q => q * n * .96) });
  if (j === 1) sheet7(f, '#94835f', 6, 6, (u, v) => { const a = S(.31 - u * .085 + v * .012, .58 + v * .13 + u * .02); return [a[0], a[1] + .010, a[2]] }, (u, v) => { const n = Math.min(u, 1 - u, v, 1 - v) < .1 ? .72 : 1; return [n, n, n] });
  f.kind(WOOD); f(Cyl(.030, .034, 2.96, 8), '#5a4129', [0, 1.975, .90], [0, 0, PI / 2 + .012], 1, .2); f(Cyl(.030, .034, 2.9, 8), '#5a4129', [0, 2.345, -.84], [0, 0, PI / 2 - .01], 1, .2); for (const q of [-1, 1]) { f(Cyl(.022, .026, .75, 7), '#5a4129', [q * 1.3, 1.78, .62], [-.85, 0, 0]); for (let i = 0; i < 3; i++) f.kind(CLOTH)(new T.TorusGeometry(.066, .011, 5, 12), '#8a7650', [q * 1.3, 1.95 + i * .022, .92], [PI / 2 + .2, 0, 0]); rope7(f, [q * 1.42, 2.02, 1.14], [q * 1.32, 1.52, .95], .02); rope7(f, [q * 1.44, 2.42, -.96], [q * 1.75, .05, -1.35], .04); peg7(f, q * 1.76, -1.38, q > 0 ? PI / 2 : -PI / 2); f.kind(WOOD) }
}
// σανίδα παλιωμένη: νερά, ραγάδες, μαύρισμα κάτω, στρογγυλεμένη ακμή. x0: κέντρο, w: πλάτος, h: ύψος
const plank7 = (f, col, x0, w, h, z, k, dy = 0) => { const at = (u, v) => { const e = Math.min(u, 1 - u) * w, r = e < .014 ? (.014 - e) * .8 : 0; return [x0 + (u - .5) * w, dy + .012 + v * (h - .012 + .014 * Math.sin(k * 5)), z - r + n3(u * 3 + k, v * 9, k) * .0045] }; f.kind(WOOD); sheet7(f, col, 8, 26, at, (u, v) => { const gr = Math.sin(u * 30 + n3(u * 2 + k, v * 3, 1) * 5 + k) * .13, cr = Math.abs(u - .5 - .12 * n3(v * 3, k, 2)) < .035 && n3(v * 4, k * 3, 1) > .1 ? .45 : 1, low = 1 - .5 * Math.exp(-v * h * 5), hand = 1 + .22 * Math.exp(-(((v * h - 1.05) / .28) ** 2)) * (k % 7 > 4 ? 1 : .3), ed = Math.min(u, 1 - u) < .07 ? .42 : 1, n = (1 + gr + n3(u * 2, v * 6, k) * .1) * cr * low * hand * ed; return [n, n * .97, n * .92] }, .07) };
function woodDoor(w = 1.6, h = 2.05) {
  const f = build(), N = 6, C = ['#59483a', '#4b3b2e', '#604d3b', '#524032', '#5a4634', '#48382b']; for (let i = 0; i < N; i++) { const a = w / N; plank7(f, C[i], -w / 2 + (i + .5) * a, a - .012, h + (i % 2 ? -.02 : .0), .055, i * 2.7 + 1) }
  f.kind(WOOD); f(Box(w - .02, h - .04, .03), '#1c120a', [0, h / 2, .0]); // το σκοτάδι ανάμεσα στις σανίδες
  // σιδερένιοι μεντεσέδες που τελειώνουν σε έλικα, σφυρήλατα καρφιά, κρίκος, κλειδαριά, αμπάρα
  f.kind(METAL); const IR = '#3a3431', RU = '#5a3a28'; for (const y of [.36, h - .34]) { for (let i = 0; i < 9; i++) f(Box(w * .80 / 9 + .004, lerp(.092, .044, i / 8), .014), i % 4 === 2 ? RU : IR, [-w / 2 + .04 + (i + .5) * w * .80 / 9, y, .068 + .002 * Math.sin(i)], [0, 0, 0], 1, .2); for (const q of [-1, 1]) f(new T.TorusGeometry(.05, .0095, 6, 16, PI * 1.35), IR, [w * .33, y + q * .052, .07], [0, 0, q > 0 ? -PI / 2 : PI * .15]); f(Cyl(.028, .028, .17, 10), IR, [-w / 2 - .015, y, .06]); for (let i = 0; i < 6; i++) f(Sph(.0165, 8, 6), '#4a423d', [-w / 2 + .12 + i * .2, y, .08], [0, 0, 0], [1, 1, .6]) }
  for (let i = 0; i < N; i++) for (const y of [.62, 1.02, 1.42]) f(Sph(.0135, 7, 5), '#4a423d', [-w / 2 + (i + .5) * w / N + sr(-.03, .03), y + sr(-.02, .02), .066], [0, 0, 0], [1, 1, .6]); f(Cyl(.055, .06, .014, 14), IR, [w * .34, 1.1, .072], [PI / 2, 0, 0]); f(new T.TorusGeometry(.068, .0115, 7, 20), '#4b443e', [w * .34, 1.035, .092], [.18, 0, 0]); f(Box(.12, .17, .012), RU, [w * .35, .84, .072]); f(Cyl(.013, .013, .01, 10), '#0c0806', [w * .35, .86, .081], [PI / 2, 0, 0]); f(Box(.010, .045, .008), '#0c0806', [w * .35, .83, .081]);
  // κάσα από δοκάρια, πελεκημένη, και κατώφλι φαγωμένο
  for (const q of [-1, 1]) { const c = q * (w / 2 + .11); f.kind(WOOD); f(Box(.19, h + .10, .26), '#40332a', [c, (h + .1) / 2, 0], [0, 0, q * .006], 1, .1); plank7(f, '#4e3f33', c, .185, h + .08, .137, 21 + q) } f(Box(w + .62, .24, .30), '#43352b', [0, h + .19, .01], [0, 0, .008], 1, .1); f(Box(w + .60, .035, .32), '#514236', [0, h + .315, .012], [0, 0, .008]); f.kind(STONE); f(Box(w + .3, .07, .36), '#7d7462', [0, .025, .10]); return f
}
function blob(seg, fn) { const g = new T.IcosahedronGeometry(1, seg), P = g.attributes.position, N = g.attributes.normal, a = new T.Vector3(), t = new T.Vector3(), b = new T.Vector3(), at = d => { d.normalize(); const k = fn(d.x, d.y, d.z); return d.clone().multiply(k) }; for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i).normalize(); t.set(0, 1, 0); if (Math.abs(a.y) > .9) t.set(1, 0, 0); t.cross(a).normalize(); b.crossVectors(a, t); const p = at(a.clone()), u = at(a.clone().addScaledVector(t, .06)).sub(p), v = at(a.clone().addScaledVector(b, .06)).sub(p); P.setXYZ(i, p.x, p.y, p.z); u.cross(v).normalize(); if (u.dot(a) < 0) u.negate(); N.setXYZ(i, u.x, u.y, u.z) } return g }
// πελεκημένη πέτρα τοίχου, στρογγυλεμένη
const ASH = Array.from({ length: 6 }, (_, j) => blob(2, (x, y, z) => { const e = .3, q = Math.pow(Math.pow(Math.abs(x), 1 / e) + Math.pow(Math.abs(y), 1 / e) + Math.pow(Math.abs(z), 1 / e), -e) * (1 + n3(x * 2 + j * 3, y * 2, z * 2 + j) * .1); return new T.Vector3(q, q, q) }));
const glow = (c, k = 3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) });
function add(geo, mat, x = 0, z = 0, ry = 0, y = 0, parent = scene) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m }

/* ---------- map: nησίδες και γεφύρια ---------- */
const ISL = [
  { x: 0, z: 0, r: 12, name: 'Το λημέρι' },
  { x: 2, z: -37, r: 16, name: 'Οι Καλαμιές' },
  { x: 32, z: -66, r: 18, name: 'Τα Χαλάσματα' },
  { x: -6, z: -92, r: 18, name: 'Το Κοιμητήρι' }];
const BR = [[0, 1], [1, 2], [2, 3]].map(([a, b]) => { const A = ISL[a], B = ISL[b]; return { ax: A.x, az: A.z, bx: B.x, bz: B.z, w: 1.75, a, b, open: true } });
const COL = [], BOX = []; // εμπόδια
const tex = (w, draw, rep = 1) => { const c = document.createElement('canvas'); c.width = c.height = w; draw(c.getContext('2d'), w); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.repeat.set(rep, rep); t.anisotropy = 4; return t };
const Q7 = COARSE ? 1024 : 2048, GT = { md: loadT(`yl/ge_d${Q7}.webp`, 1), mn: loadT(`yl/ge_n${Q7}.webp`), gd: loadT(`yl/gr_d${Q7}.webp`, 1), gn: loadT(`yl/gr_n${Q7}.webp`), vd: loadT('yl/gv_d1024.webp', 1), vn: loadT('yl/gv_n1024.webp'), tr: loadT('yl/traces_n1024.jpg') };
// lay7: η ίδια υφή σε δύο θέσεις, στραμμένη. Το z (αργός θόρυβος) διαλέγει ποια φαίνεται, και περνάει η μία στην άλλη από τα χαμηλά της ανάγλυφης, ώστε να μη διακρίνεται επανάληψη ούτε ραφή
const LAY7 = (COARSE ? `
void lay7(sampler2D D,sampler2D N,vec2 u,float z,out vec3 c,out vec3 n){c=texture2D(D,u).rgb;n=texture2D(N,u).rgb;}` : `
void lay7(sampler2D D,sampler2D N,vec2 u,float z,out vec3 c,out vec3 n){const mat2 M=mat2(.731,.682,-.682,.731);vec2 x=dFdx(u),y=dFdy(u),v=M*u+vec2(.37,.71);float f=smoothstep(.43,.57,z);c=vec3(0.);n=vec3(.5,.5,0.);
  if(f<.99){c=textureGrad(D,u,x,y).rgb;n=textureGrad(N,u,x,y).rgb;}if(f>.01){vec3 a=textureGrad(D,v,M*x,M*y).rgb,b=textureGrad(N,v,M*x,M*y).rgb;b.rg=(b.rg-.5)*M+.5;float k=f>.99?1.:smoothstep(-.12,.12,(f-.5)*1.3+(b.b-n.b)*.6);c=mix(c,a,k);n=mix(n,b,k);}}`) + `
// πατημασιές: χρώμα στο x, κλίση στο yz
vec3 foot7(sampler2D R,vec2 p,float a){vec3 t=texture2D(R,p/6.).rgb;float d=clamp((.80-t.b)*1.5,0.,1.);return vec3(1.-.34*d*a,(t.rg-.5)*3.*a);}
`;
// ακτή: y το ύψος, din πόσα μέτρα μέσα από το χείλος. Χορτάρι, ξερή αμμολάσπη, γραμμή με φύκια, βρεγμένο, βυθός
const AKT7 = `
float akW=0.;vec3 akt7(vec3 c,vec3 s,float y,float din,float mid,float f,vec2 p){if(din>4.5&&y>-.05)return c;float n=texture2D(tD,p*.19+.4).b,b=smoothstep(2.3,.1,din+(mid-.5)*3.+(n-.5)*2.+(f-.5)*.7),e=y+(mid-.5)*.12+(n-.5)*.10+(f-.5)*.07;
c=mix(c,s*mix(1.,1.16,smoothstep(.35,.65,n)),b);float q=e+.17;c*=1.-.42*exp(-q*q*900.)*smoothstep(.42,.60,texture2D(tD,p*.55).b)*b;akW=smoothstep(-.20,-.40,e)*b;c*=mix(vec3(1.),vec3(.50,.49,.50),akW);return c*exp(-vec3(2.6,1.15,1.5)*max(-.5-y,0.));}
`;
const LAND7 = { isles: [], town: [], vasiladi: [] }; // ό,τι είναι στεριά σε κάθε τόπο: από αυτά βγαίνει ο χάρτης του βυθού (akti.js)
// ακτογραμμή: κύκλοι γύρω από ένα ακανόνιστο χείλος e(a), που κατεβαίνουν ομαλά κάτω από το νερό
const SLP7 = [[-.7, -.01], [0, -.06], [.5, -.20], [.95, -.37], [1.35, -.52], [2.2, -.74], [3.6, -1.15]];
function shore7(e, S, R) {
  const pos = [], ed = [], eg = [], uv = [], idx = [], N = R + SLP7.length; for (let r = 0; r <= N; r++) for (let s = 0; s < S; s++) { const a = s / S * TAU, E0 = e(a), k = 1 + .30 * Math.sin(a * 5 + E0) + .22 * Math.sin(a * 13 + 1.7) + .12 * Math.sin(a * 29 + 4), o = r > R && SLP7[r - R - 1], q = o ? E0 + o[0] * (o[0] > 0 ? k : 1) : (E0 - 1.6) * r / R; pos.push(Math.cos(a) * q, o ? o[1] : 0, Math.sin(a) * q); ed.push(E0 - q); eg.push(q / E0) }
  for (let r = 0; r < N; r++) for (let s = 0; s < S; s++) { const a = r * S + s, b = r * S + (s + 1) % S; idx.push(a, b, a + S, b, b + S, a + S) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('ed', new T.Float32BufferAttribute(ed, 1)); g.setAttribute('eg', new T.Float32BufferAttribute(eg, 1)); g.setIndex(idx); g.computeVertexNormals(); return g
}
// καυστικές: το φως που μαζεύει ο κυματισμός στον βυθό
const CAUS = `
float caus(vec2 p){vec2 q=mod(p*1.7,6.2831853)-250.,i=q;float c=1.;for(int n=0;n<4;n++){float k=t*.75*(1.-3.5/float(n+1));i=q+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(q.x/(sin(i.x+k)/.005),q.y/(cos(i.y+k)/.005)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),3.);}`;
const mirU = { tex: { value: null }, m: { value: new T.Matrix4() }, k: { value: 0 } }; // επίπεδη αντανάκλαση, τη ζωγραφίζει το gfx.js
const waterU = { t: { value: 0 }, fog: { value: FOG.clone() }, c: { value: new T.Vector3() }, sd: { value: new T.Vector3(-.4, .75, -.5) }, sc: { value: new T.Color() }, sk: { value: new T.Color() }, aw: { value: 0 } }; // aw: πόσο ανταριασμένο είναι το νερό
const isl5 = { value: ISL.map(i => new T.Vector3(i.x, i.z, i.r)) };
// έδαφος: λάσπη και χορτάρι που μπλέκονται ανάλογα με το ύψος, βρεγμένα κοντά στο νερό
function soil(k) {
  const m = new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .7 }), q = [.33, .66, .3, .68, 0, .4][k];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { d0: { value: GT.md }, n0: { value: GT.mn }, d1: { value: GT.gd }, n1: { value: GT.gn }, d3: { value: GT.vd }, n3: { value: GT.vn }, tR: { value: GT.tr }, tD: detail, gv: gvU, I: { value: k === 5 ? new T.Vector3(PEL.x, PEL.z, PEL.r) : isl5.value[k] }, gq: { value: q }, t: waterU.t, sc: waterU.sc });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;attribute float ed;varying float vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;vD=ed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D d0,n0,d1,n1,d3,n3,tR,tD;uniform vec3 I,sc;uniform float gq,t,gv;varying vec3 wP;varying float vD;vec3 gN;float wet;' + LAY7 + CAUS + AKT7)
      .replace('#include <color_fragment>', (`vec2 u=wP.xz/4.6;float big=texture2D(tD,wP.xz*.021).b,mid=texture2D(tD,wP.xz*.075+.3).b,z7=texture2D(tD,wP.xz*.033+.57).b;vec3 a,na,b,nb,v,nv;lay7(d0,n0,u,z7,a,na);lay7(d1,n1,u*1.35,mid,b,nb);a*=vec3(.58,.60,.62);na.rg=(na.rg-.5)*1.7+.5;
      float r=length(wP.xz-I.xy)/I.z;float g=smoothstep(-.09,.09,(big*.6+mid*.4-.5)*2.2+gq-.5+(nb.b-na.b)*.22);
      // χαλίκι στην ακτή και σε λίγες γυμνές λουρίδες, πατημασιές μόνο στο γυμνό χώμα
      float gr=max(smoothstep(.86,1.0,r+(mid-.5)*.20),smoothstep(.57,.70,z7)*.75)*(1.-g);if(gr>.01){vec2 uv=wP.xz/2.9;v=texture2D(d3,uv).rgb*vec3(.50,.53,.55);nv=texture2D(n3,uv).rgb;float q=smoothstep(.10,.45,gr*(.55+nv.b)+(nv.b-na.b)*.25*gr);a=mix(a,v,q);na=mix(na,nv,q);gr=q;}
      float fm=smoothstep(.46,.62,big)*(1.-g)*(1.-gr);vec3 fo=foot7(tR,wP.xz,fm);a*=fo.x;
      vec3 c=mix(a,b,g);vec3 nn=mix(na,nb,g);gN=vec3((nn.r-.5)*2.+fo.y,(nn.g-.5)*2.+fo.z,1.);wet=clamp(smoothstep(.6,.78,1.-mid)*(1.-g)*smoothstep(0.,2.,vD)*(1.15-nn.b*.5),0.,1.);c*=mix(vec3(1.),mix(vec3(.62,.72,.66),vec3(.8,.74,.6),big),g);c*=mix(1.05,.4,wet)*(.55+.8*big);c=mix(c,c*vec3(1.1,.98,.8),mid);`) + 'if(gv>.5){float l7=dot(c,vec3(.3,.59,.11));c=mix(vec3(l7),c,.70)*mix(vec3(.80,.88,.96),vec3(1.),mid)*(.74+.42*nn.b);}c=akt7(c,a*vec3(1.18,1.10,.94)*(.70+.5*big),wP.y,vD,mid,na.b,wP.xz);wet=max(wet,akW*.8);diffuseColor.rgb=c;')
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.95,.34,wet);if(wP.y<-.56)roughnessFactor=.95;`)
      .replace('#include <normal_fragment_maps>', `if(wP.y>-.8){vec3 wn=normalize(vec3(gN.x*(1.-.6*wet),1.,gN.y*(1.-.6*wet)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular*=mix(.5,.16,wet);' + ('if(wP.y<-.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*sc*caus(wP.xz*.62)*.5*smoothstep(-.5,-.62,wP.y);'));
  }; m.customProgramCacheKey = () => 'soil'; return m;
}
function island(I, k) {
  const S = 72;
  const edge = Array.from({ length: S }, (_, i) => { const a = i / S * TAU; return 1 + Math.sin(a * 3 + k) * .35 + Math.sin(a * 7 + k * 2) * .3 + sr(.35) });
  for (let i = 0; i < 9 * S; i++) sr(.3); // η σειρά των τυχαίων αριθμών μένει όπως ήταν
  const g = shore7(a => { const u = ((a / TAU) % 1 + 1) % 1 * S, i = Math.floor(u) % S, f = u - Math.floor(u); return I.r + lerp(edge[i], edge[(i + 1) % S], f * f * (3 - 2 * f)) }, 144, 7);
  const m = add(g, soil(k), I.x, I.z); m.castShadow = false; m.renderOrder = .1; LAND7[k === 5 ? 'town' : 'isles'].push(m);
}
ISL.forEach(island);

// νερό
let waterMesh;
{
  waterU.uH = { value: null }; waterU.hb = { value: new T.Vector4(0, 0, 1, 0) }; waterU.tD = detail; waterU.tW = { value: loadT('yl/kyma.png') }; waterU.rn = { value: 0 }; waterU.rpn = { value: 0 }; waterU.RP = { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 9, 0)) }; waterU.LQ = { value: Array.from({ length: 4 }, () => new T.Vector4(0, -50, 0, .01)) }; waterU.LC = { value: Array.from({ length: 4 }, () => new T.Vector3) }; waterU.mud = { value: GT.md }; waterU.mir = mirU.tex; waterU.mirM = mirU.m; waterU.mirK = mirU.k; waterU.I = isl5; waterU.lp = { value: new T.Vector3() }; waterU.dk = { value: .12 }; waterU.tw = { value: 0 }; waterU.fd = { value: .0004 }; waterU.TR = { value: new Float32Array(32) }; waterU.pel = { value: new T.Vector3(1e4, 1e4, 1) }; waterU.tc = { value: new T.Vector2(300, 0) };
  const w = waterMesh = new T.Mesh(new T.PlaneGeometry(420, 420), new T.ShaderMaterial({
    uniforms: waterU, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float t,dk,tw,fd,aw,rn;uniform vec3 fog,lp;uniform sampler2D tD,tW;uniform vec3 sd,sc,sk;uniform sampler2D mud,mir,uH;uniform vec4 hb,RP[6],LQ[4];uniform vec3 LC[4];uniform float rpn;uniform mat4 mirM;uniform float mirK;varying vec3 w;${CAUS}
    // σταγόνα της βροχής: ένας κύκλος που ανοίγει σε κάθε τετράγωνο, άλλη στιγμή στο καθένα
    vec2 drop(vec2 p,float s){vec2 i=floor(p),f=fract(p)-.5;vec3 h=fract(sin(vec3(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)),dot(i,vec2(419.2,371.9)))+s)*43758.5453);float a=fract(t*.55+h.z);vec2 q=f-(h.xy-.5)*.5;float r=length(q),g=r-a*.30;return q/max(r,.02)*sin(g*70.)*exp(-g*g*900.)*(1.-a)*step(h.x*.9+h.y*.1,.72);}
    void main(){vec2 p=w.xz;float d=distance(cameraPosition,w);
    // τρία στρώματα κύματος σε άλλη κλίμακα και άλλη γωνία το καθένα, ώστε να μη φαίνεται πουθενά μοτίβο. Τα ήσυχα μέρη μένουν λεία
    vec3 w1=texture2D(tW,p/21.+t*vec2(.0042,.0021)).rgb,w2=texture2D(tW,mat2(.82,.57,-.57,.82)*p/8.3+t*vec2(.0095,-.0035)).rgb,w3=texture2D(tW,mat2(.36,-.93,.93,.36)*p/3.1+t*vec2(.017,.012)).rgb;
    float patch7=texture2D(tW,mat2(.6,.8,-.8,.6)*p/83.+t*.0011).b,live=smoothstep(.34,.72,patch7*.65+w1.b*.35);
    vec2 S=(w1.rg-.5)*.15+(w2.rg-.5)*mix(.07,.19,live)+(w3.rg-.5)*mix(.03,.21,live*live);S*=1.+aw*3.;
    vec3 hm=hb.w>.5?texture2D(uH,(p-hb.xy)*hb.z+.5).rgb:vec3(0.,0.,1.);float gh=hb.w>.5?hm.r*3.5-3.:-3.,sh7=hm.g;
    // γύρω από πασσάλους και σκαριά: μικρά δαχτυλίδια που σβήνουν γρήγορα
    if(hm.b<.62){float e7=1.2/256.;vec2 uq=(p-hb.xy)*hb.z+.5;vec2 gd=vec2(texture2D(uH,uq+vec2(e7,0.)).b,texture2D(uH,uq+vec2(0.,e7)).b)-hm.b;float q=hm.b*2.5;S+=gd/max(length(gd),.004)*sin(q*15.-t*1.9+w1.b*5.)*exp(-q*2.6)*.10*smoothstep(0.,.05,q);}
    if(rpn>.5)for(int i=0;i<6;i++){vec2 q=p-RP[i].xy;float r=length(q),g=r-.18-RP[i].z*1.25;S+=q/max(r,.05)*sin(g*13.)*exp(-g*g*5.)*RP[i].w*exp(-RP[i].z*1.15);}
    if(rn>.02&&d<46.)S+=(drop(p*1.15,0.)+drop(p*1.9+7.3,3.)*.7)*.42*rn*smoothstep(46.,24.,d)*(1.-sh7*.9);
    vec3 N=normalize(vec3(-S.x,1.,-S.y)),V=normalize(cameraPosition-w),R=reflect(-V,N);R.y=abs(R.y);float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
    vec3 sky=mix(vec3(.085,.110,.120),vec3(.070,.120,.155),smoothstep(.15,.95,R.y+(S.x+S.y)*1.6))*.9;sky=mix(sky,sky*vec3(1.35,1.15,1.)+vec3(.10,.065,.040)*smoothstep(.6,0.,R.y),dk);sky*=mix(vec3(.90,1.03,.98),vec3(1.06,1.,1.10),patch7)*mix(.84,1.12,w1.b)*clamp(1.+dot(S,vec2(.85,.55))*4.2,.45,1.9);
    // πόσο νερό έχει από κάτω: ο χάρτης του βυθού δίνει το ύψος της στεριάς, ο θόρυβος σπάει τη γραμμή
    float D=w.y-gh;if(D<1.2)D+=((texture2D(tD,p*.16).b-.5)*.16+(w2.b-.5)*.07)*smoothstep(1.2,.2,D);
    // βυθός: διάθλαση της ματιάς, καυστικές, και απορρόφηση ανά χρώμα όσο μακραίνει ο δρόμος στο νερό (Beer-Lambert)
    float dep=clamp(D+(patch7-.5)*1.3*smoothstep(.5,1.5,D),.03,2.8);vec3 Q=refract(-V,N,.75);float way=dep/max(-Q.y,.35);vec2 bp=p+Q.xz*way;vec3 ab=vec3(1.5,.62,.8);
    vec3 bed=texture2D(mud,bp/4.6).rgb*mix(vec3(.5,.62,.42),vec3(1.05,1.,.85),texture2D(tW,bp*.031).b);float cs=.25;if(dep<1.7)cs=mix(caus(bp*.62)*${COARSE ? '1.2' : '.7+caus(bp*.41+3.)*.5'},.25,smoothstep(1.1,1.7,dep));
    bed*=(sk*.9+sc*max(sd.y,.2)*exp(-ab*dep/max(sd.y,.35))*(.3+cs*1.5))*(1.-.8*sh7);vec3 under=bed*exp(-ab*way)+(sk*.5+sc*.12)*mix(vec3(.018,.046,.044),vec3(.016,.040,.052),patch7)*(1.-exp(-ab*way*.8))*(1.-.7*sh7);
    float F=clamp(fr*1.25+.085,0.,1.);if(mirK>0.){vec4 q=mirM*vec4(w.x+N.x*1.6,w.y,w.z+N.z*1.6,1.);vec4 r=texture2D(mir,q.xy/q.w);r.rgb*=1.05/(1.+2.6*dot(r.rgb,vec3(.3,.59,.11)));sky=mix(sky,r.rgb,r.a*mirK);F=mix(F,min(F+.09,1.),r.a*mirK);}else F*=1.-.75*sh7;
    // φεγγάρι και φανάρια: σπασμένες αντανακλάσεις, μόνο όσο τις αφήνει το κύμα
    float gl=max(dot(R,sd),0.);vec3 hot=sc*(pow(gl,210.)*.13*(.2+.8*live)+pow(gl,40.)*.007)*(1.-sh7);
    for(int i=0;i<4;i++){vec3 q=LQ[i].xyz-w;float l=length(q);if(l<LQ[i].w){float a=1.-l/LQ[i].w;a*=a;q/=l;vec3 R2=normalize(vec3(R.x*.75,R.y,R.z*.75));hot+=LC[i]*a*(pow(max(dot(R,q),0.),70.)*.55+pow(max(dot(R2,q),0.),14.)*.045+max(dot(N,q),0.)*.010);}}
    float lap=.07+sin(t*.55+p.x*.4+p.y*.3)*.03+(w2.b-.5)*.10,foam=D<.3?smoothstep(.075,.0,abs(D-lap))*smoothstep(.50,.68,texture2D(tD,p*.5+t*.006).b):0.;
    // στα ρηχά φαίνεται το ίδιο το χώμα από κάτω· το νερό πυκνώνει σιγά σιγά
    float O=smoothstep(.02,.62,D),sh=smoothstep(0.,.13,D);vec3 c=under*(1.-F)*O+(sky*F+hot)*sh+vec3(.034,.041,.038)*foam*(1.+2.5*aw)+vec3(.08,.095,.10)*aw*aw*smoothstep(.62,.86,w2.b*.6+w3.b*.4)*sh;
    float A=1.-(1.-O)*(1.-F*sh),fg=1.-exp(-d*d*fd);gl_FragColor=vec4(mix(c,fog*A,fg),A);}` }));
  w.rotation.x = -PI / 2; w.position.set(5, -.5, -70); w.renderOrder = .2; scene.add(w); // τελευταίο από τα αδιαφανή: ό,τι κρύβεται από χώμα και σπίτια δεν υπολογίζεται
}

/* ---------- το κοιμητήρι: μονοπάτι και σειρές τάφων ---------- */
const YARD = { path: [[10.4, -80.8], [5, -84.6], [-1, -87.4], [-6, -88.3], [-11.5, -88.4], [-16.2, -88.6]], graves: [] };
for (const [z, x0, x1] of [[-78.9, -13, -1.5], [-83.2, -17.2, -5.6], [-91.4, 0, 8.8], [-95.6, -1.2, 9.4], [-99.8, -12.4, 7.2], [-104, -11, -.5]]) { const n = Math.round((x1 - x0) / 2.85); for (let i = 0; i <= n; i++) YARD.graves.push([x0 + i * (x1 - x0) / n, z]) } // σταυρός στο z, ο τάφος απλώνεται 2 μέτρα προς τη μεριά της κάμερας
const pathD = (x, z) => { let m = 1e9; for (let i = 1; i < YARD.path.length; i++) { const [ax, az] = YARD.path[i - 1], [bx, bz] = YARD.path[i], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); m = Math.min(m, hyp(ax + vx * t - x, az + vz * t - z)) } return m };
const tidy = (x, z) => pathD(x, z) < 1.25 || hyp(x + 6, z + 91) < 2.3 || YARD.graves.some(([a, b]) => Math.abs(a - x) < .62 && z > b - .35 && z < b + 2.15);

/* ---------- props ---------- */
const flames = []; const candles = [];
const flameM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u;varying float o;void main(){u=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);o=c.x*3.+c.z;float s=length(modelMatrix[0].xyz);vec4 p=viewMatrix*c;p.xy+=vec2(position.x,position.y+.5)*s;gl_Position=projectionMatrix*p;}',
  fragmentShader: `uniform float t;varying vec2 u;varying float o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=u;vec2 q=vec2(p.x*4.+o,p.y*3.2-t*2.6);float f=n(q)*.55+n(q*2.1+3.)*.3+n(q*4.3)*.15;p.x+=(f-.5)*.42*p.y;float w=.27*pow(max(1.-p.y,0.),.8)*smoothstep(-.12,.2,p.y);float a=1.-abs(p.x-.5)/max(w,.001);a=clamp(a+(f-.55)*1.5*p.y,0.,1.);a*=smoothstep(1.,.55,p.y+f*.25)*smoothstep(0.,.08,p.y);vec3 c=mix(vec3(1.5,.16,.01),vec3(2.4,.95,.18),smoothstep(.15,.6,a));c=mix(c,vec3(2.9,2.1,1.),smoothstep(.65,1.,a)*(1.-p.y));gl_FragColor=vec4(c*a,a);}` });
// Κερί: ψηλή, σχεδόν ακίνητη φλόγα με γαλάζια ρίζα και σκούρο φιτίλι, και γύρω λίγο φως που σβήνει στο σκοτάδι. Για κάθε φλόγα ως .25
const candM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: flameM.uniforms.t },
  vertexShader: flameM.vertexShader.replace('vec2(position.x,position.y+.5)*s', 'vec2(position.x*4.,position.y*4.+.5)*s'),
  fragmentShader: `uniform float t;varying vec2 u;varying float o;void main(){vec2 p=(u-.5)*4.;p.y+=.5;float k=fract(o*.37)*6.28,y=clamp(p.y,0.,1.);
  float b=.5*sin(t*1.7+k)+.3*sin(t*3.1+k*2.)+.2*sin(t*7.3+k*3.);p.x-=b*.035*y*y;float H=1.+b*.045;y=clamp(p.y/H,0.,1.);
  float w=.30*pow(y,.5)*pow(1.-y,.85)+.004;float a=smoothstep(1.,.35,abs(p.x)/w)*smoothstep(-.02,.05,p.y)*step(p.y,H);
  float c=smoothstep(.75,0.,abs(p.x)/w)*smoothstep(.10,.38,y);vec3 f=mix(vec3(1.5,.48,.07),vec3(2.5,1.75,.85),c);f=mix(vec3(.10,.24,.80),f,smoothstep(.02,.24,y));
  f*=1.-.55*exp(-(p.x*p.x*900.+(p.y-.10)*(p.y-.10)*130.));vec2 q=p-vec2(0.,.42);float r=length(q);float g=(exp(-r*r*3.2)*.13+exp(-r*2.6)*.055)*(1.+b*.10)*smoothstep(1.95,1.,r);
  gl_FragColor=vec4(f*a+vec3(1.,.56,.20)*g,1.);}` });
function flame(x, y, z, s) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), s > .25 ? flameM : candM); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); flames.push(m); return m }
const inset = (I, k = 1) => { const a = sr(TAU), r = Math.sqrt(sr(.12, 1)) * I.r * k; return [I.x + Math.cos(a) * r, I.z + Math.sin(a) * r] };
const nearBridge = (x, z, d) => BR.some(b => { const vx = b.bx - b.ax, vz = b.bz - b.az, t = clamp(((x - b.ax) * vx + (z - b.az) * vz) / (vx * vx + vz * vz), 0, 1); return hyp(b.ax + vx * t - x, b.az + vz * t - z) < d });
function scatter(k, n, rad, gap, fn, kmax = .9) { const I = ISL[k]; let c = 0, tries = 0; while (c < n && tries++ < 400) { const [x, z] = inset(I, kmax); if (hyp(x - I.x, z - I.z) < 4 || nearBridge(x, z, rad + 2.1) || COL.some(o => hyp(o.x - x, o.z - z) < o.r + rad + gap) || BOX.some(o => Math.abs(o.x - x) < o.w + rad + gap && Math.abs(o.z - z) < o.d + rad + gap)) continue; fn(x, z); c++ } }

// γεφύρια
for (const b of BR) {
  const f = build(), len = hyp(b.bx - b.ax, b.bz - b.az), ang = Math.atan2(b.bx - b.ax, b.bz - b.az), s = ISL[b.a].r - .8, e = len - ISL[b.b].r + .8;
  for (let d = s; d < e; d += .46) f(Box(3.5 + sr(-.25, .3), .08, .41), pick(['#5a4d3c', '#4b4033', '#665846']), [sr(-.1, .1), .0 + sr(.03), d], [sr(-.02, .02), sr(-.05, .05), 0]);
  for (let d = s; d < e; d += 2.7) for (const q of [-1, 1]) f(Cyl(.09, .12, 2.6, 6), '#41362a', [q * 1.85, -.45, d], [sr(-.07, .07), 0, sr(-.07, .07)]);
  for (const q of [-1, 1]) for (let d = s; d < e - .5; d += 2.7) f(Cyl(.022, .022, 2.75, 6), '#6d5f45', [q * 1.85, .6, d + 1.35], [PI / 2 + sr(-.03, .03), 0, 0]);
  add(f.geo(), PROP, b.ax, b.az, ang); b.ang = ang; b.len = len;
}
// βλάστηση: καμπύλα φύλλα που λυγίζουν στον αέρα
function leafy(list, bend) { // [x, z, ύψος, πλάτος, γωνία, γέρσιμο, χρώμα]
  const pos = [], nor = [], col = [], idx = [], c = new T.Color(); for (const [x, z, h, wd, a, l, cl] of list) { const n = bend, b0 = pos.length / 3; c.set(cl); for (let i = 0; i <= n; i++) { const t = i / n, o = l * t * t * h, w = wd * (1 - t * .92) * (.7 + .3 * Math.sin(t * PI)), px = x + Math.sin(a) * o, pz = z + Math.cos(a) * o, y = h * t * (1 - l * l * t * .35), k = .28 + .85 * t; for (const s of [-1, 1]) { pos.push(px + Math.cos(a) * w * s, y, pz - Math.sin(a) * w * s); nor.push(Math.cos(a) * s * .5, .75, -Math.sin(a) * s * .5 + .1); col.push(c.r * k, c.g * k, c.b * k) } if (i < n) { const q = b0 + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const windy = k => { const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .72, envMapIntensity: .5 }); m.onBeforeCompile = s => { s.uniforms.wt = windU; s.uniforms.hp = stepU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wt;uniform vec2 hp;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 o=vec3(instanceMatrix[3]);float b=position.y*position.y*${k};float g=sin(wt*1.1+o.x*.22+o.z*.17)*.6+sin(wt*2.7+o.x*.9+o.z*1.3)*.28+.35;transformed.x+=g*b;transformed.z+=g*b*.4;vec2 hd=o.xz-hp;float hl=length(hd),hk=smoothstep(1.25,.25,hl)*min(position.y,.9);vec3 hv=vec3(hd.x,0.,hd.y)/max(hl,.05)*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);transformed+=hv*hk*.75;transformed.y-=hk*.55;}
#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);') }; m.customProgramCacheKey = () => 'windy' + k; return m };
// κάθε νησί έχει δική του βλάστηση, για να ζωγραφίζεται μόνο ό,τι είναι κοντά
const greens = []; // I: κέντρο και ακτίνα ομάδας, ή k: νησί
function plant(geos, spots, mat, y, s0, s1, shadow) {
  const by = ISL.map(() => []); spots.forEach(s => { let k = 0, m = 1e9; ISL.forEach((I, i) => { const d = hyp(s[0] - I.x, s[1] - I.z) - I.r; if (d < m) { m = d; k = i } }); by[k].push(s) });
  by.forEach((list, k) => geos.forEach((g, j) => { const sp = list.filter((_, i) => i % geos.length === j); if (!sp.length) return; const im = new T.InstancedMesh(g, mat, sp.length), o = new T.Object3D(), c = new T.Color(); sp.forEach(([x, z, f = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, sr(TAU), 0); o.scale.setScalar(sr(s0, s1) * f); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const v = sr(.7, 1.15); im.setColorAt(i, c.setRGB(v * sr(.92, 1.12), v, v * sr(.8, 1))) }); im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); greens.push({ im, k, far: shadow ? 34 : 17 }) }));
}
{
  const clump = () => leafy(Array.from({ length: 15 }, () => [sr(-.34, .34), sr(-.34, .34), sr(1.1, 2.5), sr(.014, .026), sr(TAU), sr(.08, .5), pick(['#6f7040', '#85794a', '#565f34', '#94875a', '#4a5530'])]), 4);
  const heads = () => { const f = build().kind(FUR); for (let i = 0; i < 4; i++) { const x = sr(-.3, .3), z = sr(-.3, .3), h = sr(1.9, 2.75), a = sr(-.09, .09), b = sr(-.09, .09); f(Cyl(.007, .011, h, 5), '#857a4c', [x, h / 2, z], [a, 0, b]); const u = h * .43, X = x - Math.sin(b) * u, Z = z + Math.sin(a) * u; f(Cyl(.03, .03, .22, 8), '#3a2415', [X, h / 2 + u, Z], [a, 0, b]); f(Sph(.03, 8, 5), '#3a2415', [X, h / 2 + u + .11, Z]); f(Sph(.03, 8, 5), '#3a2415', [X, h / 2 + u - .11, Z]); f(Cone(.006, .22, 4), '#857a4c', [X, h / 2 + u + .24, Z], [a, 0, b]) } return f.geo() };
  const spots = []; ISL.forEach((I, k) => { const n = [120, 330, 120, 150][k]; for (let i = 0; i < n; i++) { const a = sr(TAU) + Math.sin(i) * .2, r = I.r + sr(.9, 5) * (.6 + .4 * Math.sin(a * 5 + k)), x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r; if (!nearBridge(x, z, 2.7)) spots.push([x, z]) } });
  scatter(1, 34, .5, -.3, (x, z) => spots.push([x, z]));
  plant([clump(), clump(), clump()], spots, windy('.035'), -.4, .75, 1.2, true); plant([heads(), heads()], spots.filter((_, i) => i % 2), windy('.0352'), -.4, .8, 1.15, true);
}
{
  const small = matchMedia('(pointer:coarse)').matches, tuft = () => leafy(Array.from({ length: 13 }, () => [sr(-.24, .24), sr(-.24, .24), sr(.1, .34), sr(.007, .013), sr(TAU), sr(.2, .9), pick(['#5b6130', '#6d6a3b', '#434d25', '#857a4c', '#4c582b', '#968a5b'])]), 2);
  const sp = []; [0, 1, 2, 3].forEach(k => { const I = ISL[k], n = [900, 2300, 1000, 1700][k] * (small ? .4 : 1), c = Array.from({ length: 46 }, () => [...inset(I, 1), sr(.7, 3.2)]); for (let i = 0; i < n; i++) { let x, z; if (sr() < .8) { const q = c[sr(46) | 0], a = sr(TAU), r = q[2] * Math.sqrt(sr()); x = q[0] + Math.cos(a) * r; z = q[1] + Math.sin(a) * r } else[x, z] = inset(I, 1.04); const d = hyp(x - I.x, z - I.z); if (d > I.r + .6 || nearBridge(x, z, d > I.r - 1 ? 1.9 : 0) || hyp(x + 3.4, z + .4) < 1.3 || (k === 3 && tidy(x, z))) continue; sp.push([x, z, .7 + .6 * sr()]) } });
  plant([tuft(), tuft(), tuft(), tuft()], sp, windy('.5'), -.02, .7, 1.5, false);
}
// κορμός: στριμμένος, με νεύρα και ρίζες που ανοίγουν, και κλαδιά που λεπταίνουν
function limb7(f, pts, r0, r1, col, na = 9, nv = 9, o = {}) {
  const C = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), F = C.computeFrenetFrames(nv, false), p = [], t = [], ix = []; for (let j = 0; j <= nv; j++) { const v = j / nv, c = C.getPoint(v), R = lerp(r0, r1, v ** .8); for (let i = 0; i <= na; i++) { const a = i / na * TAU, tw = a * (o.nv7 || 3) + v * (o.tw || 1.5) + (o.k || 0), k = R * (1 + (o.rib || .08) * Math.sin(tw) + .06 * Math.sin(a * 7 - v * 5) + (o.fl || 0) * Math.exp(-v * 7) * (1 + .55 * Math.sin(a * 5 + (o.k || 0)))), x = Math.cos(a) * k, y = Math.sin(a) * k; p.push(c.x + F.normals[j].x * x + F.binormals[j].x * y, c.y + F.normals[j].y * x + F.binormals[j].y * y, c.z + F.normals[j].z * x + F.binormals[j].z * y); const n = .84 + .30 * Math.sin(tw) + .10 * Math.sin(a * 11 + v * 17); t.push(n, n * .99, n * .97) } } for (let j = 0; j < nv; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; ix.push(a, b, d, a, d, c) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('tint', new T.Float32BufferAttribute(t, 3)); g.setIndex(ix); g.computeVertexNormals(); f(g, col, [0, 0, 0], [0, 0, 0], 1, .05)
}
// ρίζες που βγαίνουν από το χώμα γύρω από χοντρό κορμό
function roots7(f, n, R, len, r, col, k = 0, gap = null) { f.kind(WOOD); for (let i = 0; i < n; i++) { const a = gap === null ? i / n * TAU + sr(-.25, .25) + k : gap + .62 + (i + .5) / n * (TAU - 1.24) + sr(-.12, .12), b = a + sr(-.5, .5), l = len * sr(.7, 1.25), p = (q, A, y) => [Math.cos(A) * q, y, Math.sin(A) * q]; limb7(f, [p(R * .7, a, r * 2.6), p(R * 1.05, a, r * .9), p(R + l * .5, lerp(a, b, .4), r * .18), p(R + l, b, -r * .35)], r * 1.1, r * .22, col, COARSE ? 7 : 11, COARSE ? 6 : 10, { rib: .13, k: i }) } }
const leafQ = (() => { const g = new T.PlaneGeometry(1, 1, 1, 2), P0 = g.attributes.position; for (let i = 0; i < P0.count; i++) { const y = P0.getY(i); P0.setX(i, P0.getX(i) * (Math.abs(y) < .1 ? 1 : .22)); P0.setZ(i, (.25 - y * y) * .35) } g.computeVertexNormals(); g.userData.leaf = 1; return g })();
// σακί: στρογγυλή κοιλιά που κάθεται, πτυχές προς τον λαιμό, δεμένο με σπάγκο. lie: γερμένο στο πλάι
function sack7(f, x, y, z, r, c, lie = 0) {
  const na = COARSE ? 14 : 24, H = [[0, .10], [.55, 0], [.92, .06], [1.08, .30], [1.04, .62], [.90, .98], [.66, 1.30], [.38, 1.50], [.17, 1.60], [.15, 1.68], [.27, 1.82], [.33, 1.92], [.20, 1.86]], k = sr(9), rt = sr(TAU), P = [], t = [], ix = [], sq = lie ? .66 : 1;
  H.forEach(([R, h], j) => { for (let i = 0; i <= na; i++) { const a = i / na * TAU, up = clamp((h - .7) / .9, 0, 1), fo = Math.sin(a * 9 + k) * .5 + Math.sin(a * 5 - k * 2) * .5, w = R * r * (1 + fo * (.006 + .17 * up * up) + .07 * Math.sin(a * 2 + k) + .03 * Math.sin(h * 9 + a * 3)), q = [Math.cos(a) * w, h * r * .94, Math.sin(a) * w * .88]; P.push(...(lie ? [q[1] * 1.22 - r * .95, q[0] * sq + r * .72, q[2] * .94] : [q[0] + up * up * .10 * r, q[1], q[2]])); const n = (.90 + fo * .16 * (.08 + up)) * (j > 7 && j < 10 ? .5 : 1) * (h < .1 ? .7 : 1); t.push(n, n * .98, n * .94) } });
  for (let j = 0; j < H.length - 1; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c2 = a + na + 1, d = c2 + 1; lie ? ix.push(a, b, d, a, d, c2) : ix.push(a, d, b, a, c2, d) }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('tint', new T.Float32BufferAttribute(t, 3)); G.setIndex(ix); G.computeVertexNormals(); f(G, c, [x, y, z], [0, rt, 0], 1, 0)
}
const vs7 = (f, old, now) => { f.only(2); old(); f.only(1); aside(0, () => { seed = 77 + (f.n7 = (f.n7 || 0) + 1) * 131; now() }); f.only(0) }; // παλιό και νέο σχήμα στην ίδια θέση
const cypr7 = (f, n, R0, H) => { f.kind(WOOD); limb7(f, [[0, -.1, 0], [.02, .5, .01], [0, 1.2, 0]], R0 * .24, R0 * .17, '#4a3d30', 12, 5, { rib: .14, fl: .6 }); f.kind(FUR); f.lc = 2; for (let i = 0; i < n; i++) { const t = Math.pow(sr(), .8), a = sr(TAU), R = R0 * Math.pow(Math.sin(Math.min(1, t * 1.06 + .1) * PI * .93), .55) * (1 - t * .55) * sr(.72, 1.06); f.nc = [0, .3 + t * H, 0, clamp(R / R0 * 1.05, .3, 1)]; f(leafQ, pick(['#22361f', '#2c4428', '#1c2d1b', '#375035']), [Math.cos(a) * R, .55 + t * H, Math.sin(a) * R], [sr(-.2, .2) + Math.sin(a) * .28, -a + PI / 2, sr(-.2, .2) - Math.cos(a) * .28], [.2, .62, .3], .3) } f.nc = null; f.lc = undefined };
// νεκρά δέντρα
function tree() { const f = build().kind(WOOD); const br = (p, d, l, r, n) => { let q = p.clone(), v = d.clone(), rr = r; const segs = n > 2 ? 3 : 2; for (let i = 0; i < segs; i++) { const L = l / segs, r2 = rr * (n ? .8 : .5), g = Cyl(r2, rr, L * 1.06, n > 2 ? 9 : n > 1 ? 6 : 4, true); g.translate(0, L / 2, 0); const Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v), e = new T.Euler().setFromQuaternion(Q); f(g, n > 2 ? '#40352a' : '#352c24', [q.x, q.y, q.z], [e.x, e.y, e.z]); q.addScaledVector(v, L); rr = r2; v.add(new T.Vector3(sr(-.3, .3), sr(-.1, .22), sr(-.3, .3))).normalize() } if (n) for (let i = 0; i < (n > 3 ? 4 : 3); i++) br(q, new T.Vector3(v.x + sr(-1, 1), v.y + sr(-.45, .5), v.z + sr(-1, 1)).normalize(), l * sr(.55, .8), rr * sr(.6, .85), n - 1) }; br(new T.Vector3(0, -.15, 0), new T.Vector3(sr(-.2, .2), 1, sr(-.2, .2)).normalize(), 1.7, .25, 4); for (let i = 0; i < 6; i++) { const a = i + sr(.6); f(Cyl(.03, .12, .75, 6), '#40352a', [Math.cos(a) * .3, .04, Math.sin(a) * .3], [Math.sin(a) * 1.25, 0, -Math.cos(a) * -1.25]) } return f.geo() }
function tree7(k, old) { // το ίδιο ύψος και άνοιγμα, με στρόγγυλα κλαδιά που στρίβουν και σπασμένες άκρες
  const f = build(), C = ['#5b5145', '#524940', '#4a4239'], B = COARSE ? .65 : 1; f.kind(WOOD).only(1);
  const br = (p, d, l, r, n) => { const P0 = [p.toArray()], q = p.clone(), v = d.clone(); for (let i = 0; i < 4; i++) { q.addScaledVector(v, l / 4); P0.push(q.toArray()); v.add(new T.Vector3(sr(-.34, .34), sr(-.12, .22), sr(-.34, .34))).normalize() } limb7(f, P0, r, r * (n ? .55 : .12), pick(C), Math.max(4, Math.round([4, 5, 7, 10, 20][n] * B)), Math.max(3, Math.round([4, 5, 7, 9, 13][n] * B)), n > 3 ? { rib: .16, tw: 2.4, fl: .8, k, nv7: 4 } : { rib: .10, k: n }); if (!n) return;
    for (let i = 0, m = n > 3 ? 4 : 3; i < m; i++) { const o = new T.Vector3(...P0[i < 2 || n < 2 ? 4 : 3]); br(o, new T.Vector3(v.x + sr(-1, 1), v.y + sr(-.4, .5), v.z + sr(-1, 1)).normalize(), l * sr(.55, .8), r * sr(.36, .5), n - 1) } };
  br(new T.Vector3(0, -.15, 0), new T.Vector3(sr(-.2, .2), 1, sr(-.2, .2)).normalize(), 1.7, .25, 4); roots7(f, 6, .24, .7, .09, C[1]); return f.geo() }
const TREES = [0, 1, 2].map(k => { const a = tree(), n = a.attributes.position.count, b = aside(0, () => { seed = 311 + k * 97; return tree7(k) }), g = new T.BufferGeometry; for (const q of ['position', 'normal', 'color', 'aM', 'aO', 'aY', 'aL', 'aC']) { const Q = b.attributes[q], w = Q.itemSize, A = new Float32Array(n * w + Q.array.length); if (a.attributes[q]) A.set(a.attributes[q].array); else if (q === 'aL') for (let i = 0; i < n; i++) A[i * 3 + 2] = -2; A.set(Q.array, n * w); g.setAttribute(q, new T.Float32BufferAttribute(A, w)) } LEAFG.add(g); return g });
const putTree = (x, z) => { add(pick(TREES), PROP, x, z, sr(TAU)).scale.setScalar(sr(.8, 1.15)); COL.push({ x, z, r: .4 }) };
// βράχια
const ROCKS = [0, 1, 2, 3].map(j => build().kind(STONE)(blob(8, (x, y, z) => { const c = Math.min(1, 1.02 / Math.max(...[[.8, .3, .5], [-.7, .5, .4], [.1, .85, -.5], [-.3, .2, -.93], [.6, .6, -.5], [-.6, -.1, .8]].map(q => (x * (q[0] + j * .1) + y * q[1] + z * (q[2] - j * .12)) * 1.18), .3)), k = c * (1 + n3(x * 1.6 + j * 5, y * 1.6, z * 1.6) * .16 + n3(x * 5, y * 5 + j, z * 5) * .045); return new T.Vector3(k * 1.05, k * .72, k) }), '#5f5d54').geo());
const putRock = (x, z, s = sr(.35, .8)) => { add(pick(ROCKS), PROP, x, z, sr(TAU), s * .12).scale.setScalar(s); if (s > .45) COL.push({ x, z, r: s * .85 }) };

// προσκυνητάρια με καντήλι (στόχοι)
function shrine(k, x, z) {
  const f = build(); f(Cyl(.42, .5, .24, 8), '#8d8875', [0, .12, 0]); f(Box(.34, 1.05, .34), '#a39d88', [0, .75, 0]);
  f(Box(.74, .08, .66), '#8d8875', [0, 1.3, 0]); for (const q of [-1, 1]) { f(Box(.07, .62, .58), '#c9c3ae', [q * .3, 1.64, 0]) } f(Box(.6, .62, .06), '#712027', [0, 1.64, -.27]);
  f(Cyl(.02, .47, .32, 4), '#8c3b25', [0, 2.1, 0], [0, PI / 4, 0]); f(Box(.05, .42, .05), '#d3b064', [0, 2.42, 0]); f(Box(.24, .05, .05), '#d3b064', [0, 2.48, 0]); f(Cyl(.09, .06, .12, 8), '#b98d3b', [0, 1.4, .06]);
  add(f.geo(), PROP, x, z, .6); COL.push({ x, z, r: .62 }); const fl = flame(x, 1.44, z + .05, .5); fl.visible = false;
  const L = new T.PointLight('#ffa648', 0, 13, 1.6); L.position.set(x + .5, 2.2, z + .9); scene.add(L); candles[k] = { x, z, fl, L, lit: false };
}
shrine(1, 2, -39); shrine(2, 33, -68); shrine(3, -6, -91);

// 0: λημέρι
{
  const f = build(); for (let i = 0; i < 11; i++) f(pick(ASH), pick(['#4d4a42', '#5a564b', '#403d37']), [Math.cos(i / 11 * TAU) * .74, .09, Math.sin(i / 11 * TAU) * .74], [sr(-.4, .4), i, 0], [sr(.17, .23), sr(.12, .17), sr(.13, .17)]); f(Cyl(.6, .66, .05, 18), '#0e0b09', [0, .02, 0]); for (let i = 0; i < 6; i++) f(Cyl(.06, .085, 1.05, 8), '#1d140e', [0, .2, 0], [PI / 2 - .3, i / 5 * TAU, 0]);
  add(f.geo(), PROP, -3.4, -.4); COL.push({ x: -3.4, z: -.4, r: .85 }); flame(-3.4, .1, -.4, 1.7); flame(-3.2, .1, -.2, 1.15);
  const L = new T.PointLight('#ff8f3c', 2.1, 17, 1.4); L.position.set(-3.4, 1.7, -.3); scene.add(L); candles[0] = { x: 0, z: 2, L, lit: true, base: 2.1 };
  // παλιό κανόνι από τα Ορλωφικά (1770): μισοθαμμένο, φαγωμένο από σκουριά, με σπασμένη ρόδα και τις μπάλες δίπλα
  aside(70, () => {
    const c = build(), R1 = ['#6a3519', '#7d4322', '#54290f', '#8a5028'], rust = (g, k = .02) => { const Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), r = hyp(x, z) || 1, d = n3(x * 7, y * 5, z * 7) * k; Q.setXYZ(i, x + x / r * d, y, z + z / r * d) } g.computeVertexNormals(); return g }, tilt = PI / 2 + .13;
    c.kind(METAL); const T0 = (r1, r2, h, y, z, col, k) => c(rust(new T.CylinderGeometry(r1, r2, h, 26, Math.max(1, h * 14 | 0)), k), col, [0, y, z], [tilt, 0, 0]);
    T0(.165, .25, 2.1, .40, .25, R1[0], .03); T0(.222, .232, .12, .265, 1.27, R1[1], .02); T0(.205, .21, .05, .30, 1.0, R1[3], .015); T0(.235, .24, .06, .40, .2, R1[3], .015); T0(.275, .28, .1, .515, -.62, R1[1], .02); T0(.12, .12, .02, .257, 1.335, '#0d0806', 0); c(rust(Sph(.105, 14, 10)), R1[1], [0, .555, -.9]); c(Cyl(.06, .06, .72, 14), R1[2], [0, .42, .1], [0, 0, PI / 2]);
    for (let i = 0; i < 16; i++) { const a = sr(-1.3, 1.3), z = sr(-.5, 1.1), r = .235 - (z + .8) * .036; c(Sph(1, 7, 5), pick(['#a5602c', '#3f1f0f', '#b06a34']), [Math.sin(a) * r, .43 - z * .13 + Math.cos(a) * r, z], [0, 0, 0], [sr(.03, .07), .012, sr(.04, .11)]) }
    c.kind(WOOD); const wheel = (x, y, z, rx, ry, rz, a0, a1, sp) => { const M = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), g = new T.TorusGeometry(.5, .055, 9, 34, a1 - a0); g.rotateZ(a0); c(g.applyMatrix4(M), '#3f3427'); for (const q of sp) { const b = new T.BoxGeometry(.05, .44, .05); b.translate(0, .24, 0); b.rotateZ(q); c(b.applyMatrix4(M), pick(['#4a3d2d', '#3a3024'])) } const h = new T.CylinderGeometry(.09, .1, .16, 14); h.rotateX(PI / 2); c(h.applyMatrix4(M), '#3a2f22') };
    wheel(.44, .36, .12, 0, PI / 2, .1, 0, TAU, [0, .9, 1.8, 2.7, 3.6, 4.5, 5.4]); wheel(-.86, .07, .42, PI / 2 - .1, 0, .4, .5, 5.1, [.2, 1.1, 2.9, 3.8]); c(Box(.28, .17, 1.75), '#43372a', [.03, .2, -.8], [-.06, .04, .05]); c(Box(.09, .1, .7), '#3a3024', [-.32, .06, -1.1], [0, .7, .1]);
    c.kind(METAL); for (const [x, z, y] of [[1.02, -.42, .1], [1.29, -.36, .09], [1.17, -.16, .1], [1.17, -.31, .31], [1.62, .12, .05], [.92, .34, .03], [1.46, -.72, .06]]) c(rust(new T.SphereGeometry(.135, 18, 13), .016), pick(R1), [x, y, z], [sr(3), sr(3), 0]);
    c.kind(STONE); for (let i = 0; i < 9; i++) { const a = sr(TAU); c(Sph(1, 9, 6), '#3a3224', [Math.cos(a) * .5, -.02, 1.0 + Math.sin(a) * .4], [0, a, 0], [sr(.14, .3), sr(.05, .11), sr(.12, .25)]) }
    c.kind(CLOTH); for (let i = 0; i < 46; i++) { const a = sr(TAU), r = sr(.25, .75), h = sr(.16, .44), g = new T.ConeGeometry(.012, h, 4); g.translate(0, h / 2, 0); c(g, pick(['#5a6034', '#6d6a3c', '#4a5230']), [Math.cos(a) * r, 0, .1 + Math.sin(a) * r * 1.6], [sr(-.35, .35), 0, sr(-.35, .35)]) }
    add(c.geo(), PROP, 5.2, -3.6, PI - .35)
  }); COL.push({ x: 5.2, z: -3.6, r: 1.1 });
  // σκηνή και βαρέλια
  const s = aside(56, () => tent7('#857a60', { w: 1.65, h: 2.1, l: 1.8, k: 2 })); 
  add(s.geo(), PROP, -7, 4, 2.1); COL.push({ x: -7, z: 4, r: 1.7 });
  putRock(7, 4, .7); putTree(8.4, 1.5); putTree(-9, -2.4); putRock(-8.4, -4, .6);
}
const BAR = (() => { const f = build().kind(WOOD); f(new T.LatheGeometry([[0, .7], [.23, .7], [.235, .76], [.262, .76], [.3, .6], [.325, .38], [.3, .16], [.262, 0], [0, 0]].map(q => new T.Vector2(...q)), 22), '#54391f'); f.kind(METAL); for (const [y, q] of [[.1, .289], [.24, .315], [.52, .317], [.66, .291]]) f(Cyl(q, q, .045, 22, true), '#3a3734', [0, y, 0]); return f.geo() })();
for (const [x, z] of [[-4.6, 5.6], [-4, 6.3], [6.5, -1.6]]) { add(BAR, PROP, x, z, sr(6)); COL.push({ x, z, r: .35 }) }

const HUT9 = { g: null }; // το σχήμα της το ξαναφτιάχνει το kalyva.js
// 1: καλαμιές — πελάδα (καλύβα σε πασσάλους) και πριάρια
{
  const f = build(); for (const a of [-1.6, 1.6]) for (const b of [-1.4, 1.4]) f(Cyl(.09, .11, 3, 6), '#43372a', [a, .2, b]); f(Box(4, .14, 3.5), '#6b5a42', [0, 1.1, 0]); f(Box(3, 1.7, 2.5), '#776444', [0, 2, 0]); f(Box(.75, 1.3, .06), '#1a130d', [0, 1.8, 1.27]);
  for (let i = 0; i < 7; i++) for (const q of [-1, 1]) f(Box(3.7, .1, .42), pick(['#8a7a4a', '#766a42', '#9a8954']), [0, 2.75 + i * .16, q * (1.65 - i * .25)], [q * -.55, 0, sr(-.03, .03)]);
  const h = HUT9.g = f.geo(); add(h, PROP, -18.5, -46, .9, -.3); add(h, PROP, 23.5, -34, -.7, -.3); add(h, PROP, 17, 3, 2.6, -.3); add(h, PROP, -28, -78, 1.1, -.3); add(h, PROP, 14, -108, -.9, -.3);
  const b = build(); for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1, w = .62 * (1 - t * t * .85); for (const q of [-1, 1]) b(Box(.07, .42, .53), '#4b3b2a', [q * w, .12 + t * t * .22, t * 2.1], [0, q * t * .5, q * -.3]) } b(Box(.95, .05, 3.6), '#38291c', [0, 0, 0]); b(Box(1.1, .06, .28), '#6b5a42', [0, .27, .5]); b(Cyl(.03, .03, 3.4, 5), '#7a684d', [.3, .4, 0], [1.45, .1, 0]);
  const B = b.geo(); add(B, PROP, -14.2, -28, .7, -.45); add(B, PROP, 13.5, 8, 2.2, -.45); add(B, PROP, 12, -52, 1.2, -.45); add(B, PROP, 13, -88, -.4, -.45);
  scatter(1, 4, 1, 1.5, putTree); scatter(1, 9, .8, .6, (x, z) => putRock(x, z));
}
// 2: χαλάσματα — γκρεμισμένα σπίτια
const TILE = new T.CylinderGeometry(.1, .115, .42, 7, 1, true, -PI / 2, PI); TILE.rotateX(-PI / 2); const TILEP = TILE.clone().rotateX(.453);
function house(x, z, w, d) {
  const f = build(), wall = (px, pz, lw, ld, h) => {
    const L = Math.max(lw, ld), hor = lw > ld, ph = sr(9), top = u => h * clamp(.72 + .3 * Math.sin(u * 5 + ph) + .14 * Math.sin(u * 13 + ph), .3, 1);
    for (let y = .12, row = 0; y < h; y += .25, row++) for (let u = -L / 2 + (row % 2) * .14; u < L / 2;) { const s = sr(.24, .46), c = u + s / 2; if (y < top(c / L + .5)) f(pick(ASH), pick(['#766e5c', '#645e4f', '#857c68', '#585345', '#7a6a53']), [px + (hor ? c : sr(-.02, .02)), y + sr(-.015, .015), pz + (hor ? sr(-.02, .02) : c)], [sr(-.04, .04), hor ? 0 : PI / 2, sr(-.05, .05)], [s * .56, .145, .25]); u += s } };
  wall(0, -d / 2, w, .42, 3); wall(-w / 2, 0, .42, d, 2.6); wall(w / 2, 0, .42, d, 1.9); wall(-w * .32, d / 2, w * .36, .42, 1.4); wall(w * .32, d / 2, w * .36, .42, 1.1);
  f.kind(WOOD); f(Box(w - .3, .05, d - .3), '#2b231b', [0, .03, 0]); for (let i = 0; i < 7; i++) f(Cyl(.07, .09, d * sr(.6, 1.05), 7), '#2a2019', [sr(-w / 2, w / 2) * .8, sr(.25, 1.7), sr(-.5, .5)], [PI / 2 + sr(-.6, .6), sr(-.5, .5), 0]);
  f.kind(PLASTER); for (let i = 0; i < 90; i++) { const o = i < 60 ? 1 : 1.35; f(TILE, pick(['#6b3323', '#7b3f2b', '#56291d', '#84503a']), [sr(-w / 2, w / 2) * o, .08 + sr(.22) * (o > 1 ? .2 : 1), sr(-d / 2, d / 2) * o], [sr(-.6, .6), sr(6), sr(-.6, .6)], sr(.8, 1.15)) } f.kind(STONE); for (let i = 0; i < 26; i++) { const a = sr(TAU); f(pick(ASH), '#6a6352', [Math.cos(a) * w * sr(.5, .72), .07, Math.sin(a) * d * sr(.5, .75)], [sr(3), sr(3), 0], [sr(.1, .2), sr(.08, .13), sr(.1, .18)]) }
  add(f.geo(), PROP, x, z); BOX.push({ x, z, w: w / 2 + .2, d: d / 2 + .2 });
}
house(23, -75, 5.6, 4.6); house(42, -73, 5, 5.2); house(41.5, -59, 5.4, 4.2); house(27.5, -56, 4, 3.6);
scatter(2, 3, 1, 1.2, putTree); scatter(2, 9, .7, .5, (x, z) => putRock(x, z));
for (const [x, z] of [[26, -73], [38.5, -62], [31, -57]]) { add(BAR, PROP, x, z); COL.push({ x, z, r: .35 }) }
// 3: κοιμητήρι — σταυροί, κυπαρίσσια, ξωκλήσι
let TOMB9 = []; // οι οκτώ τάφοι, τους ξαναχρησιμοποιεί το koimitirio.js
{
  // τέσσερις σταυροί: πέτρινος απλός, πέτρινος με τριφυλλωτές άκρες, ξύλινος με στεγάκι, σιδερένιος
  const M0 = ['#b9b29c', '#a8a18c', '#c4bda8'], cross = [f => { f.kind(STONE); f(Box(.62, .2, .42), '#8f8976', [0, .1, 0]); f(Box(.44, .16, .32), '#9a937f', [0, .28, 0]); f(Box(.19, 1.25, .14), M0[0], [0, .95, 0]); f(Box(.72, .19, .14), M0[0], [0, 1.14, 0]) },
    f => { f.kind(STONE); f(Box(.66, .3, .44), '#8f8976', [0, .15, 0]); f(Box(.17, 1.05, .13), M0[2], [0, .8, 0]); f(Box(.58, .17, .13), M0[2], [0, 1.05, 0]); for (const [x, y] of [[-.33, 1.05], [.33, 1.05], [0, 1.38]]) for (const [a, b] of [[0, 0], [x ? 0 : .085, x ? .085 : 0], [x ? 0 : -.085, x ? -.085 : 0], [x ? Math.sign(x) * .08 : 0, x ? 0 : .08]]) f(Cyl(.075, .075, .13, 12), M0[2], [x + a, y + b, 0], [PI / 2, 0, 0]) },
    f => { f.kind(STONE); f(Box(.5, .16, .36), '#8f8976', [0, .08, 0]); f.kind(WOOD); f(Box(.12, 1.35, .09), '#5a4128', [0, .8, 0]); f(Box(.66, .12, .09), '#5a4128', [0, 1.08, 0]); for (const q of [-1, 1]) f(Box(.48, .035, .2), '#46301c', [q * .19, 1.5, 0], [0, 0, q * -.62]) },
    f => { f.kind(STONE); f(Box(.6, .24, .42), '#8f8976', [0, .12, 0]); f.kind(METAL); f(Box(.055, 1.2, .045), '#33342f', [0, .84, 0]); f(Box(.62, .055, .045), '#33342f', [0, 1.1, 0]); f(new T.TorusGeometry(.15, .018, 8, 24), '#33342f', [0, 1.1, 0]); for (const [x, y] of [[-.32, 1.1], [.32, 1.1], [0, 1.46]]) f(Sph(.05, 10, 8), '#6b5a34', [x, y, 0]) }];
  // τάφος: πέτρινο πλαίσιο, μέσα πλάκα ή φροντισμένο χώμα με λουλούδια, καντηλάκι στα πόδια του σταυρού
  const tomb = (j, slab) => { const f = build(); cross[j](f); f.kind(STONE); for (const q of [-1, 1]) f(Box(.13, .24, 1.75), M0[(j + 1) % 3], [q * .5, .1, 1.08]); f(Box(1.13, .24, .13), M0[(j + 1) % 3], [0, .1, 1.95]); if (slab) { f(Box(.88, .1, 1.66), M0[j % 3], [0, .19, 1.08]); f(Box(.05, .012, .5), '#7d7765', [0, .245, .95]); f(Box(.28, .012, .05), '#7d7765', [0, .245, .85]) } else { f.kind(FUR); f(Box(.88, .1, 1.66), '#33291b', [0, .1, 1.08]); for (let i = 0; i < 34; i++) { const x = sr(-.36, .36), z = sr(.42, 1.8), h = sr(.08, .2); f(Cone(.035, h, 4), pick(['#4c5a2c', '#5b6a35']), [x, .14 + h / 2, z], [sr(-.3, .3), 0, sr(-.3, .3)]); if (i % 2) f(Sph(.032, 7, 5), pick(['#d8d2c4', '#b9566a', '#d8d2c4', '#a88ac0']), [x + sr(-.03, .03), .15 + h, z]) } }
    f.kind(METAL); f(Box(.15, .19, .15), '#5b4a2a', [.3, .3 - (slab ? .0 : .04), .42]); f(Cone(.12, .09, 4), '#5b4a2a', [.3, .44 - (slab ? .0 : .04), .42], [0, PI / 4, 0]); return f.geo() }, TOMB = [0, 1, 2, 3].flatMap(j => [tomb(j, true), tomb(j, false)]);
  TOMB9 = TOMB;
  YARD.graves.forEach(([x, z], i) => { const t = [0, 5, 2, 7, 1, 4, 3, 6][(i * 5 + (i / 6 | 0)) % 8]; add(TOMB[t], PROP, x, z, sr(-.02, .02)); COL.push({ x, z: z + .1, r: .42 }); if (i % 3 === 0) flame(x + .3, .24, z + .42, .16) });
  { // μονοπάτι από πλάκες, και μικρή στρογγυλή αυλή γύρω από το προσκυνητάρι
    const f = build().kind(STONE), st = (x, z, a, s) => f(pick(ASH), pick(['#8d8672', '#7c7563', '#9a937e', '#857e6b']), [x, .0, z], [0, a, 0], [.36 * s, .055, .27 * s], .1), P0 = YARD.path; const laid = []; for (let t = 0; t < 2600; t++) { const i = 1 + (sr(0, P0.length - 1) | 0), [ax, az] = P0[i - 1], [bx, bz] = P0[i], k = sr(0, 1), L = hyp(bx - ax, bz - az), u = sr(-1.02, 1.02), x = lerp(ax, bx, k) + (bz - az) / L * u, z = lerp(az, bz, k) - (bx - ax) / L * u, r = sr(.24, .4); if (hyp(x - ISL[3].x, z - ISL[3].z) > ISL[3].r - 1.5 || laid.some(q => hyp(q[0] - x, q[1] - z) < (q[2] + r) * .93)) continue; laid.push([x, z, r]); f(pick(ASH), pick(['#8d8672', '#7c7563', '#9a937e', '#857e6b']), [x, 0, z], [0, sr(0, PI), 0], [r, .055, r * sr(.78, .98)], .1) }
    for (const [r, n] of [[.95, 9], [1.45, 13], [1.95, 18]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + r; st(-6 + Math.cos(a) * r, -91 + Math.sin(a) * r, -a, 1) } for (let z = -89; z < -88.6; z += .5) st(-6, z, 0, 1); add(f.geo(), PROP).castShadow = false
  }
  { // μάντρα γύρω γύρω, ανοιχτή στο γεφύρι, με δυο κολόνες για πύλη
    const I = ISL[3], g = [0, 1, 2].map(j => build().kind(STONE)(ASH[j], ['#8b8472', '#7d7664', '#979079'][j], [0, 0, 0], [0, 0, 0], 1, .05).geo()), L = [[], [], []], o = new T.Object3D(), n = 208; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = I.x + Math.cos(a) * (I.r + .28), z = I.z + Math.sin(a) * (I.r + .28); if (nearBridge(x, z, 2.5)) continue; for (let y = 0; y < 3; y++) { o.position.set(x + sr(-.03, .03), .1 + y * .24, z + sr(-.03, .03)); o.rotation.set(0, -a + PI / 2 + sr(-.06, .06), 0); o.scale.set(y === 2 ? .3 : .33, .145, y === 2 ? .25 : .21); o.updateMatrix(); L[(i + y) % 3].push(o.matrix.clone()) } }
    L.forEach((l, j) => { const m = new T.InstancedMesh(g[j], PROP, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); greens.push({ im: m, k: 3, far: 34 }) });
    const b = BR[2], ang = Math.atan2(b.ax - b.bx, b.az - b.bz), gx = b.bx + Math.sin(ang) * (I.r + .1), gz = b.bz + Math.cos(ang) * (I.r + .1); for (const q of [-1, 1]) { const f = build().kind(STONE); f(Box(.62, 1.7, .62), '#8d8672', [0, .85, 0]); f(Box(.8, .14, .8), '#a39c87', [0, 1.75, 0]); f(Box(.1, .6, .09), M0[2], [0, 2.1, 0]); f(Box(.36, .1, .09), M0[2], [0, 2.18, 0]); const x = gx + Math.cos(ang) * q * 2.25, z = gz - Math.sin(ang) * q * 2.25; add(f.geo(), PROP, x, z, ang); COL.push({ x, z, r: .42 }) }
  }
  { // πέτρινος πάγκος ανάμεσα στην εκκλησία και στο προσκυνητάρι
    const f = build().kind(STONE); f(Box(1.7, .12, .5), '#a39c87', [0, .47, 0]); for (const q of [-1, 1]) f(Box(.22, .42, .42), '#8d8672', [q * .62, .21, 0]); add(f.geo(), PROP, -9.4, -92.9, 0); COL.push({ x: -9.4, z: -92.9, r: .75 })
  }
  const cy = build().only(2); cy(Cyl(.12, .18, .9, 9), '#3a2d20', [0, .4, 0]); cy.kind(FUR); for (let i = 0; i < 1500; i++) { const t = Math.pow(sr(), .8), a = sr(TAU), R = .82 * Math.pow(Math.sin(Math.min(1, t * 1.06 + .1) * PI * .93), .55) * (1 - t * .55) * sr(.72, 1.06), g = new T.PlaneGeometry(.12, .52); g.translate(0, .2, 0); cy(g, pick(['#1c2c20', '#24382a', '#17251b', '#2f4430']), [Math.cos(a) * R, .55 + t * 5.6, Math.sin(a) * R], [sr(-.2, .2) + Math.sin(a) * .28, -a + PI / 2, sr(-.2, .2) - Math.cos(a) * .28], sr(.7, 1.2), .3) } cy.only(1); aside(0, () => cypr7(cy, COARSE ? 900 : 1500, .82, 5.6)); const CY = cy.geo(); for (const [x, z] of [[-19.6, -88.4], [-8.6, -96], [-20.2, -97.4], [6.6, -86.9], [3.4, -81.4], [-16.6, -102.6], [3.4, -105], [10.4, -100]]) { add(CY, PROP, x, z, sr(6)).scale.setScalar(sr(.85, 1.1)); COL.push({ x, z, r: .6 }) }
  const f = build(); f.kind(PLASTER); f(Box(4.2, 2.6, 5), '#b9b19c', [0, 1.3, 0]); { const s = new T.Shape([new T.Vector2(-2.1, 0), new T.Vector2(2.1, 0), new T.Vector2(0, 1.02)]), g = new T.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false }); g.translate(0, 2.6, -2.5); f(g, '#b9b19c') }
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 22; k++) { if (sr() < .05) continue; const u = i / 7 + .05; f(TILEP, pick(['#74382a', '#84452f', '#5f2d20', '#8d553c']), [q * (2.32 - u * 2.3), 2.56 + u * 1.12, -2.56 + k * .243 + .02], [0, q * PI / 2 + sr(-.05, .05), 0], [1.15, 1.1, 1], .1) }
  f(Cyl(.86, .9, 1.25, 20), '#b9b19c', [0, 3.75, -.4]); f(Sph(.98, 22, 12), '#7b4030', [0, 4.3, -.4], [0, 0, 0], [1, .78, 1]); f(Cyl(1.0, .96, .1, 20), '#a39b86', [0, 4.33, -.4]); for (let i = 0; i < 8; i++) f(Box(.16, .62, .1), '#14181a', [Math.sin(i / 8 * TAU) * .87, 3.85, -.4 + Math.cos(i / 8 * TAU) * .87], [0, i / 8 * TAU, 0]); f.kind(undefined); f(Box(.08, .9, .08), '#c5a65c', [0, 5.3, -.4]); f(Box(.5, .08, .08), '#c5a65c', [0, 5.4, -.4]); f(Box(1.35, 2, .12), '#8d8570', [0, 1, 2.5]); f(Cyl(.68, .68, .12, 22), '#8d8570', [0, 1.72, 2.5], [PI / 2, 0, 0]); f(Box(1, 1.7, .06), '#050506', [0, .85, 2.54]); f(Cyl(.5, .5, .06, 22), '#050506', [0, 1.7, 2.54], [PI / 2, 0, 0]); f(Box(.26, .8, .06), '#161c1b', [-1.45, 1.6, 2.52]); f(Box(.26, .8, .06), '#161c1b', [1.45, 1.6, 2.52]);
  add(f.geo(), PROP, -16.2, -93, .0); BOX.push({ x: -16.2, z: -93, w: 2.3, d: 2.7 });
}

// ομίχλη και άστρα σπίθες
const puff = tex(128, (g, w) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w) });
const mists = []; { const m = new T.MeshBasicMaterial({ map: puff, transparent: true, opacity: .22, depthWrite: false, color: '#8fc0bd' }); for (let i = 0; i < 46; i++) { const p = new T.Mesh(new T.PlaneGeometry(1, 1), m); p.rotation.x = -PI / 2; const s = sr(14, 30); p.scale.set(s, s * .55, 1); p.position.set(sr(-40, 60), sr(.25, .9), sr(-165, 20)); p.userData.v = sr(.2, .7); scene.add(p); mists.push(p) } }

/* ---------- χαρακτήρες ---------- */
// λεπίδα: καμπύλη στο επίπεδο z-y, με ράχη στη μέση και τροχισμένες κόψεις
function steel(at, wd, th) {
  const n = 26, pos = [], nor = [], Q = [], P = []; for (let i = 0; i <= n; i++) { const t = i / n, a = at(t), b = at(t + .01), dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy), w = wd(t), k = th * .8 * Math.min(1, w / wd(.2)); P.push([[-dy / l, dx / l], a, w, k]) }
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const o = pos.length / 3; P.forEach(([d, a, w, k], i) => { const q = hyp(w, k) || 1; for (const m of [0, 1]) { pos.push(a[0] + d[0] * e * w * m, a[1] + d[1] * e * w * m, m ? 0 : s * k); nor.push(d[0] * e * k / q, d[1] * e * k / q, s * w / q) } if (i < n) Q.push([o + i * 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2]) }) }
  const g = facet(pos, nor, Q); g.rotateY(-PI / 2); return g }
const G = {}; // κοινές γεωμετρίες
{
  let f; const gold = '#a87d38';
  f = build().kind(METAL); f(steel(t => [Math.sin(t * 3.5) * .06, -.05 - t * .82], t => .036 * (t > .72 ? Math.max(.02, (1 - t) / .28) : 1), .012), '#c9d0d2', [0, 0, 0], [0, 0, 0], 1, .03); f.kind(BONE); f(Cyl(.015, .018, .15, 10), '#b9ab86', [0, .03, 0]); for (const q of [-1, 1]) f(Sph(.026, 10, 8), '#b9ab86', [0, .11, q * .02], [0, 0, 0], [.7, 1.2, 1]); f.kind(METAL); f(Box(.03, .03, .06), gold, [0, -.05, 0]); G.blade = f.geo();
  f = build().kind(METAL); f(Cyl(.013, .018, .36, 12), '#8b8d8c', [0, .045, .2], [PI / 2, 0, 0]); f(Cyl(.024, .014, .04, 12), gold, [0, .045, .385], [PI / 2, 0, 0]); f(Box(.012, .05, .07), '#6f716f', [.02, .06, .03]); f.kind(LEATHER); f(Cyl(.018, .022, .3, 10), '#3d2414', [0, .02, .14], [PI / 2, 0, 0]); f(Cyl(.02, .024, .16, 10), '#3d2414', [0, -.03, -.03], [.8, 0, 0]); f.kind(METAL); f(Sph(.032, 12, 9), gold, [0, -.09, -.09]); G.pistol = f.geo();
  f = build().kind(WOOD); f(Cyl(.026, .034, 3.1, 12), '#2f241a', [0, 0, 0]); f.kind(METAL); f(steel(t => [-.05 + Math.sin(t * 1.5) * 1.75, 1.5 - (1 - Math.cos(t * 1.5)) * 1.15], t => .13 * (1 - t * .9) * (.75 + .25 * Math.sin(t * 3)) + .004, .016), '#aab6ba', [0, 0, 0], [0, 0, 0], 1, .03); G.scythe = f.geo();
}
const sph = Sph(1, 12, 9);
// μοντέλα από το models.js και ο σκελετός τους
const BK = ['hip', 'body', 'head', 'aL', 'aR', 'eL', 'eR', 'lL', 'lR', 'kL', 'kR', 'x1', 'x2', 'x3', 'x4'], ANG = .95;
function inflate7(b) { // αποσυμπίεση deflate. Γράφτηκε εδώ για να μη χρειάζεται άλλη βιβλιοθήκη ούτε αναμονή
  let p = 0, bit = 0, nb = 0, o = 0, out = new Uint8Array(b.length * 6); const need7 = n => { if (o + n > out.length) { const t = new Uint8Array(Math.max(out.length * 2, o + n)); t.set(out); out = t } };
  const bits = n => { while (nb < n) { bit |= b[p++] << nb; nb += 8 } const v = bit & (1 << n) - 1; bit >>>= n; nb -= n; return v };
  const tree = L => { const cnt = new Uint16Array(16), off = new Uint16Array(16), sy = new Uint16Array(L.length); L.forEach(l => cnt[l]++); cnt[0] = 0; for (let i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; L.forEach((l, i) => l && (sy[off[l]++] = i)); const fast = new Uint16Array(512); let code = 0, k = 0; for (let l = 1; l < 10; l++) { for (let i = 0; i < cnt[l]; i++, code++, k++) { let r = 0; for (let j = 0; j < l; j++) r |= (code >> j & 1) << l - 1 - j; for (let j = r; j < 512; j += 1 << l) fast[j] = sy[k] << 4 | l } code <<= 1 } return { cnt, sy, fast } };
  const dec = t => { while (nb < 15 && p < b.length) { bit |= b[p++] << nb; nb += 8 } const f = t.fast[bit & 511]; if (f) { bit >>>= f & 15; nb -= f & 15; return f >> 4 } let c = 0, first = 0, i = 0; for (let l = 1; l < 16; l++) { c |= bit & 1; bit >>>= 1; nb--; const n = t.cnt[l]; if (c - n < first) return t.sy[i + c - first]; i += n; first = first + n << 1; c <<= 1 } throw 'deflate' };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let end = 0; !end;) { end = bits(1); const ty = bits(2); if (!ty) { p -= nb >> 3; bit = nb = 0; const n = b[p] | b[p + 1] << 8; p += 4; need7(n); out.set(b.subarray(p, p + n), o); p += n; o += n; continue }
    let tl, td; if (ty === 1) { tl = tree(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); td = tree(Array(30).fill(5)) } else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = Array(19).fill(0); for (let i = 0; i < nc; i++) cl[OR[i]] = bits(3); const tc = tree(cl), L = []; while (L.length < nl + nd) { const s = dec(tc); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let n = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (n--) L.push(v) } } tl = tree(L.slice(0, nl)); td = tree(L.slice(nl)) }
    for (let s; (s = dec(tl)) !== 256;) { need7(259); if (s < 256) { out[o++] = s; continue } s -= 257; const n = LB[s] + bits(LX[s]), d = dec(td), q = DB[d] + bits(d < 4 ? 0 : (d >> 1) - 1); for (let i = 0; i < n; i++, o++) out[o] = out[o - q] } }
  return out.subarray(0, o)
}
const LIN = Float32Array.from({ length: 256 }, (_, i) => i / 255 <= .04045 ? i / 255 / 12.92 : Math.pow((i / 255 + .055) / 1.055, 2.4));
const YFN = { k: 'iroas', v: 'vrykolakas', c: 'kalikantzaros', l: 'lamia', b: 'xanitzis', w: 'varkaris', t: 'daskalos', m: 'pramateftou', e: 'gria', r: 'arouraios', q: 'pontikomana', a: 'asimo', f: 'tasos', j: 'makris', p: 'paparigopoulos', d: 'divaras', g: 'grafias', i: 'nikolas', o: 'spyros', u: 'mitros_math', y: 'andreas_math', z: 'giorgis', n: 'lampros', ν: 'angelioforos', υ: 'vounou', γ: 'skylos', κ: 'kapsalis', λ: 'lagoumitzis', π: 'kapros', ε: 'zarkadi', η: 'agriokatsiko', ω: 'alepou', σ: 'lias', τ: 'mitros_stanis', ρ: 'andreas_raftis', ψ: 'despo', β: 'klefths_giatagani', φ: 'klefths_kariofili', δ: 'daimonismenos' }; // γράμμα μοντέλου -> όνομα στο yfes/ (tools/yfes_lista.txt)
for (const k in MODELS) {
  const b = inflate7(Uint8Array.from(atob(MODELS[k]), c => c.charCodeAt(0))), dv = new DataView(b.buffer, b.byteOffset), n = dv.getInt32(0, true), ni = dv.getInt32(4, true), nj = dv.getInt32(32, true), B = Array.from({ length: 6 }, (_, i) => dv.getFloat32(8 + i * 4, true)); let at = 36;
  const u16 = L => { const v = new Uint16Array(L); let q = 0; for (let i = 0; i < L; i++) { const z = b[at + i] | b[at + L + i] << 8; q += z >> 1 ^ -(z & 1); v[i] = q } at += L * 2; return v }, u8 = () => { const v = new Uint8Array(n); let q = 0; for (let i = 0; i < n; i++) v[i] = q = q + b[at + i] & 255; at += n; return v };
  const Q = [u16(n), u16(n), u16(n)], O = Array.from({ length: 12 }, u8), X = u16(ni), Y = u16(nj), p = new Float32Array(n * 3), nr = new Int8Array(n * 4), c = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), m = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { p[i * 3 + j] = B[j] + Q[j][i] / 16383 * (B[j + 3] - B[j]); nr[i * 4 + j] = O[j][i]; c[i * 3 + j] = LIN[O[4 + j][i]] } m[i] = O[7][i]; si[i * 4] = O[8][i]; si[i * 4 + 1] = O[9][i]; sw[i * 4] = O[10][i]; sw[i * 4 + 1] = 255 - O[10][i] }
  const g = new T.BufferGeometry(), A = (k, a, s, z) => g.setAttribute(k, new T.BufferAttribute(a, s, z)); A('position', p, 3); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr, 4), 3, 0, true)); A('color', c, 3); A('aM', m, 1); A('aO', O[3], 1, true); A('skinIndex', si, 4); A('skinWeight', sw, 4, true); g.setIndex(new T.BufferAttribute(X, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 3); G['m_' + k] = g; if (at < b.length) { const U = u16(n), W = u16(n), t = new Float32Array(n * 2); for (let i = 0; i < n; i++) { t[i * 2] = U[i] / 16383; t[i * 2 + 1] = W[i] / 16383 } A('uv', t, 2); g.userData.yf = YFN[k.toLowerCase()] } // ξεδίπλωμα, σε όσους έχουν υφές
  const l = new T.BufferGeometry(); for (const a of ['position', 'skinIndex', 'skinWeight']) l.setAttribute(a, g.attributes[a]); l.setIndex(new T.BufferAttribute(Y, 1)); l.boundingSphere = g.boundingSphere; G['l_' + k] = l; // για τη σκιά
}
delete window.MODELS;
// Επιπλέον κόκαλα: θώρακας και αστράγαλοι σε ήρωα και ανθρώπινους εχθρούς, και στον ήρωα δύο κομμάτια στην κάπα. Τα βάρη μοιράζονται εδώ, με ομαλό πέρασμα γύρω από κάθε νέα άρθρωση
BK.push('ch', 'fL', 'fR', 'c2', 'c3'); const XB = { ch: 1.14, f: .095, c2: 1.02, c3: .60 }, HUM = 'kβφδσdgvυξθχεη' + 'abefjmptwiouyzκλτρψνю'; // οι κάτοικοι έχουν κι αυτοί θώρακα και αστράγαλο (kormos.js)
// κομμένος νεκρός: ο βρικόλακας από τη μέση και πάνω, με ακανόνιστο σκίσιμο
{ const S0 = G.m_v, P0 = S0.attributes.position, cut = (I, o) => { const L = [], ok = i => { const x = P0.getX(i), z = P0.getZ(i), y = P0.getY(i); return Math.abs(x) > .20 && y > .80 || y > .955 + .035 * Math.sin(x * 38 + z * 21) + .02 * Math.sin(z * 55) }; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (ok(a) && ok(b) && ok(c)) L.push(a, b, c) } const g = new T.BufferGeometry(); for (const k in o.attributes) g.setAttribute(k, o.attributes[k]); g.setIndex(L); g.boundingSphere = o.boundingSphere; g.userData.yf = o.userData.yf; return g }; G['m_ξ'] = cut(S0.index, S0); G['l_ξ'] = cut(G.l_v.index, G.l_v); G['m_χ'] = G['m_ξ']; G['l_χ'] = G['l_ξ'] } // ο Σαβανωτής: μισό κορμί, τα υπόλοιπα είναι σάβανο
{ const id = n => BK.indexOf(n), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, B = { b: id('body'), kL: id('kL'), kR: id('kR'), x: id('x1') }, done = new Set;
  for (const key of [...HUM].flatMap(k => ['m_' + k, 'm_' + k.toUpperCase()])) { const g = G[key], me = key === 'm_k'; if (!g || done.has(g.attributes.skinIndex)) continue; done.add(g.attributes.skinIndex); const P0 = g.attributes.position, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array;
  for (let i = 0; i < P0.count; i++) { const y = P0.getY(i), m = {}; let hit = 0; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k], b = I[i * 4 + k]; if (!w) continue; const put = (n, v) => { if (v > .5) m[n] = (m[n] || 0) + v }; if (b === B.b) { const t = sm(1.00, 1.27, y); hit = 1; put(B.b, w * (1 - t)); put(id('ch'), w * t) } else if (b === B.kL || b === B.kR) { const t = 1 - sm(.065, .150, y); hit = 1; put(b, w * (1 - t)); put(id(b === B.kL ? 'fL' : 'fR'), w * t) } else if (me && b === B.x) { const t = 1 - sm(.86, 1.18, y), u = 1 - sm(.44, .76, y); hit = 1; put(b, w * (1 - t)); put(id('c2'), w * t * (1 - u)); put(id('c3'), w * t * u) } else put(b, w) }
    if (!hit) continue; const L = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 4), S = L.reduce((s, q) => s + q[1], 0); let left = 255; for (let k = 0; k < 4; k++) { const q = L[k], v = q ? (k === L.length - 1 ? left : Math.round(q[1] / S * 255)) : 0; I[i * 4 + k] = q ? +q[0] : 0; W[i * 4 + k] = v; left -= v } } } }
// θέσεις αρθρώσεων στη στάση που σμιλεύτηκαν: λεκάνη, κεφάλι, ώμος, μήκος ως τον αγκώνα, ισχίο, γόνατο, μάτια
const SPEC = {
  k: { hip: .98, head: [1.5, 0], sh: [.178, 1.425, -.012], el: .29, leg: [.095, .96, 0], kn: [.095, .52, .006], x: [[0, 1.44, -.1, 'body']] },
  v: { hip: .92, head: [1.46, .07], sh: [.18, 1.405, .02], el: .33, leg: [.09, .9, 0], kn: [.1, .48, .03], eye: [.034, 1.65, .217, .008] },
  c: { hip: .42, head: [.78, .09], sh: [.15, .7, .01], el: .23, leg: [.095, .42, 0], kn: [.125, .25, .07], eye: [.047, .908, .208, .011] },
  l: { hip: .98, head: [1.46, 0], sh: [.15, 1.385, -.005], el: .27, x: [[0, .27, 0, 'hip'], [.3, .12, -.62, 'x1'], [-.12, .085, -1.2, 'x2']], eye: [.028, 1.66, .072, .0065] },
  x: { hip: 1.18, head: [1.64, .02], sh: [.24, 1.53, -.02], el: .33, eye: [.036, 1.79, .1, .009] }
};
{ const { leg, kn, ...o } = SPEC.v; SPEC['ξ'] = o; SPEC['χ'] = { ...o, eye: 0 } }
const eyeG = new T.SphereGeometry(1, 10, 8), SHADE = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide, fog: false }); // αόρατο σώμα με λίγα τρίγωνα που ρίχνει τη σκιά
function rig(kind) {
  const g = new T.Group(), mat = vmat({ emissive: new T.Color(0), envMapIntensity: .75, side: 'kxsdbwtmeghafjpiouyznκλβφδσντυρψξθζχεωηжю'.includes(kind) ? T.DoubleSide : T.FrontSide }), o = { g, mat, kind }, J = {}, W0 = {}, s = SPEC[kind];
  const j = (n, x, y, z, par) => { const b = new T.Bone(), q = par ? W0[par] : [0, 0, 0]; b.position.set(x - q[0], y - q[1], z - q[2]); (par ? J[par] : g).add(b); J[n] = b; W0[n] = [x, y, z] };
  j('hip', 0, s.hip, 0); j('body', 0, s.hip, 0, 'hip'); j('head', 0, s.head[0], s.head[1], 'body');
  for (const [n, e, q] of [['aL', 'eL', 1], ['aR', 'eR', -1]]) { j(n, s.sh[0] * q, s.sh[1], s.sh[2], 'body'); const b = new T.Bone(); b.position.set(0, -s.el, 0); J[n].add(b); J[e] = b; J[n].rotation.z = ANG * q }
  if (s.leg) for (const [n, e, q] of [['lL', 'kL', 1], ['lR', 'kR', -1]]) { j(n, s.leg[0] * q, s.leg[1], s.leg[2]); j(e, s.kn[0] * q, s.kn[1], s.kn[2], n) }
  (s.x || []).forEach((q, i) => j('x' + (i + 1), q[0], q[1], q[2], q[3]));
  if (kind === 'k') { j('ch', 0, XB.ch, 0, 'body'); for (const n of ['head', 'aL', 'aR', 'x1']) { J.ch.add(J[n]); J[n].position.y -= XB.ch - s.hip } for (const [n, y, p] of [['c2', XB.c2, 'x1'], ['c3', XB.c3, 'c2']]) j(n, 0, y, -.14, p); }
  else if (HUM.includes(kind)) { j('ch', 0, s.hip, 0, 'body'); for (const n of ['head', 'aL', 'aR']) J.ch.add(J[n]) } // στους εχθρούς ο θώρακας στρίβει γύρω από τη λεκάνη, ώστε οι θέσεις των όπλων τους να μην αλλάζουν
  if (HUM.includes(kind) && s.leg) for (const [n, p] of [['fL', 'kL'], ['fR', 'kR']]) { const b = new T.Bone(); b.position.set(0, XB.f - s.kn[1], -.006); J[p].add(b); J[n] = b }
  g.updateMatrixWorld(true); const bones = BK.map(n => J[n] || J.hip), m = new T.SkinnedMesh(G['m_' + kind], mat); m.receiveShadow = true; m.frustumCulled = false; g.add(m); if (m.geometry.userData.yf) m.onBeforeRender = () => { if (run || kind === 'k') { m.onBeforeRender = () => { }; yfes(mat, m.geometry.userData.yf, kind === 'k' ? 2048 : 1024) } }; /* οι υφές κατεβαίνουν την πρώτη φορά που θα φανεί */ const sk = new T.Skeleton(bones), shade = k => { const l = new T.SkinnedMesh(G[k], SHADE); l.castShadow = true; l.frustumCulled = false; g.add(l); l.bind(sk, new T.Matrix4()) }; m.bind(sk, new T.Matrix4()); shade('l_' + kind); if (G['m_' + kind.toUpperCase()]) { const h = new T.SkinnedMesh(G['m_' + kind.toUpperCase()], mat); h.receiveShadow = true; h.frustumCulled = false; g.add(h); h.bind(sk, new T.Matrix4()); shade('l_' + kind.toUpperCase()) }
  J.aL.rotation.z = .2; J.aR.rotation.z = -.2;
  const hold = (n, geo, par, x, y, z, rx, mt = PROP) => { const p = new T.Group(), h = new T.Mesh(geo, mt); p.position.set(x, y, z); p.rotation.x = rx; h.castShadow = true; p.add(h); J[par].add(p); J[n] = p };
  if (kind === 'k') { hold('blade', G.blade, 'eR', .012, -.365, .012, -1.35); J.blade.traverse(m => { if (m.isMesh) m.material = STEEL }); hold('pistol', G.pistol, 'eL', -.012, -.36, .02, PI / 2); J.pistol.visible = false; J.cape = J.x1 }
  else if (s.eye) { const c = { d: '#6dffb0', v: '#ffc24a', ξ: '#ffc24a', c: '#ff3b22', l: '#6dffc0', x: '#8fe6ff', s: '#ff4a22', n: '#c8ff5a', r: '#ff6a2a', q: '#ff7a1a', h: '#cfe8ff', g: '#e8ecff' }[kind]; o.eye = glow(c, { x: 9, v: 5, ξ: 5, c: 6, l: 5, s: 6, n: 7, d: 6, r: 1.6, q: 3, h: 5, g: 5 }[kind]); for (const q of [-1, 1]) { const e = new T.Mesh(eyeG, o.eye); e.position.set(s.eye[0] * q, s.eye[1] - s.head[0], s.eye[2] - s.head[1]); e.scale.setScalar(s.eye[3]); J.head.add(e) } }
  if (kind === 's') { o.J = J; gear(o) }
  if (kind === 'x') hold('sc', G.scythe, 'eR', .02, -.45, .02, -.25);
  o.J = J; return o;
}
// Υφές χαρακτήρα: albedo, normal, και AO-τραχύτητα-μέταλλο σε μία εικόνα. Ψήνονται με το tools/psisimo.sh. Ώσπου να κατέβουν φαίνονται τα παλιά χρώματα ανά κορυφή
const YFC = {}; function yfes(mat, name, big) {
  const q = COARSE ? 512 : big, get = (k, srgb) => new Promise((ok, no) => new T.TextureLoader().load(`yfes/${name}_${k}${q}.webp`, t => { t.flipY = false; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(COARSE ? 2 : 8, renderer.capabilities.getMaxAnisotropy()); ok(t) }, undefined, no));
  YFC[name] = YFC[name] || Promise.all([get('a', 1), get('n'), get('o')]); return YFC[name].then(([a, n, o]) => { mat.map = a; mat.normalMap = n; mat.userData.tO7 = o; mat.defines.TEX7 = 1; mat.needsUpdate = true }).catch(() => { delete YFC[name] })
}
// ό,τι δεν ορίζει η στάση στο game.js: γόνατα, αγκώνες, ουρά, ελάχιστο άνοιγμα χεριών
function flex(o, t) {
  const J = o.J, k = o.kind; if (J.kL) for (const [a, b] of [['lL', 'kL'], ['lR', 'kR']]) J[b].rotation.x = (k === 'c' ? 0 : .06) + Math.max(0, J[a].rotation.x) * 1.15 + Math.max(0, -J[a].rotation.x) * .22;
  const e = { k: -.28, v: -.5, c: -.7, l: -.45, x: -.35, s: -.4, n: -.35 }[k] || -.3; J.eL.rotation.x = e; J.eR.rotation.x = e; J.aL.rotation.z += .1; J.aR.rotation.z -= .1;
  if (k === 'l') { const w = t * 2.2 + (o.walk || 0); J.x1.rotation.y = Math.sin(w) * .2; J.x2.rotation.y = Math.sin(w - 1.1) * .42; J.x3.rotation.y = Math.sin(w - 2.2) * .6 }
}
