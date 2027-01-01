// Γραφικά που δεν ανήκουν σε έναν τόπο: επίπεδη αντανάκλαση, προσαρμογή έκθεσης, πυκνή βλάστηση.

/* ---------- επίπεδη αντανάκλαση: η σκηνή ξαναζωγραφίζεται καθρεφτισμένη, σε μισή ανάλυση ---------- */
const mirRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), mirCam = new T.PerspectiveCamera(); mirU.tex.value = mirRT.texture; let mirrorOn = !COARSE; if (COARSE) { moon.shadow.mapSize.set(1024, 1024); comp.renderTarget1.samples = comp.renderTarget2.samples = 4 } // κινητό: μικρότερος χάρτης σκιάς, πιο φτηνό στρογγύλεμα ακμών

const shoreGap = () => { // πόσο απέχει το κέντρο της εικόνας από νερό. Μέσα στην πόλη δεν χρειάζεται δεύτερο πέρασμα
  if (inside() || place === 'zygos') return 1e3; if (place !== 'town') return 0; const x = look.x - TC.x, z = look.z; return rimAt(SHORE, Math.atan2(z, x)) - hyp(x, z) };
const mirClip = new T.Vector4(), mirQ = new T.Vector4(), mirP = new T.Plane(), mirN = new T.Vector3(0, 1, 0), mirV = new T.Vector3();
function mirror() {
  const on = mirrorOn && run && shoreGap() < 17; mirU.k.value = on ? 1 : 0; if (!on) return;
  const h = waterMesh.position.y, w = Math.max(4, W * PR * .5 | 0), g = Math.max(4, H * PR * .5 | 0); if (mirRT.width !== w || mirRT.height !== g) mirRT.setSize(w, g);
  cam.updateMatrixWorld(); mirCam.position.set(cam.position.x, 2 * h - cam.position.y, cam.position.z); cam.getWorldDirection(mirV); mirCam.up.set(0, -1, 0).applyQuaternion(cam.quaternion); mirCam.up.y *= -1; mirCam.up.negate(); mirCam.lookAt(mirCam.position.x + mirV.x, mirCam.position.y - mirV.y, mirCam.position.z + mirV.z); mirCam.updateMatrixWorld(); mirCam.projectionMatrix.copy(cam.projectionMatrix);
  mirU.m.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
  // κόβει ό,τι βρίσκεται κάτω από την επιφάνεια (λοξό κοντινό επίπεδο)
  mirP.setFromNormalAndCoplanarPoint(mirN, mirV.set(0, h + .02, 0)).applyMatrix4(mirCam.matrixWorldInverse); mirClip.set(mirP.normal.x, mirP.normal.y, mirP.normal.z, mirP.constant); const M = mirCam.projectionMatrix.elements; mirQ.set((Math.sign(mirClip.x) + M[8]) / M[0], (Math.sign(mirClip.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); mirClip.multiplyScalar(2 / mirClip.dot(mirQ)); M[2] = mirClip.x; M[6] = mirClip.y; M[10] = mirClip.z + 1; M[14] = mirClip.w;
  const hid = [waterMesh, pts, ...mists, ...decals.map(d => d.m), ...greens.filter(q => q.far < 20).map(q => q.im)].filter(o => o.visible), bg = scene.background; hid.forEach(o => o.visible = false);
  scene.background = null; const su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; const ca = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(mirRT); renderer.clear(); renderer.render(scene, mirCam); renderer.setRenderTarget(null); renderer.setClearAlpha(ca); renderer.shadowMap.needsUpdate = su; scene.background = bg; hid.forEach(o => o.visible = true);
}

/* ---------- προσαρμογή έκθεσης: μετρά τη μέση φωτεινότητα και τη φτάνει σιγά σιγά, όπως το μάτι ---------- */
class Eye extends T.Pass {
  constructor() {
    super(); this.needsSwap = false; const mk = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }); this.a = mk(); this.b = mk(); this.k = 1;
    this.fs = new T.FullScreenQuad(new T.ShaderMaterial({ uniforms: { s: { value: null }, p: { value: null }, k: { value: 1 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D s,p;uniform float k;void main(){float l=0.,w=0.;for(int i=0;i<12;i++)for(int j=0;j<8;j++){vec2 u=(vec2(i,j)+.5)/vec2(12.,8.);float g=exp(-dot(u-.5,u-.5)*3.);l+=g*log(max(dot(min(texture2D(s,u).rgb,vec3(2.)),vec3(.2126,.7152,.0722)),.002));w+=g;}l=exp(l/w);
      float o=texture2D(p,vec2(.5)).r;l=k>=1.?l:mix(o,l,k);gl_FragColor=vec4(l,clamp(pow(.055/max(l,.001),.24),.8,1.18),0.,1.);}` }));
  }
  render(r, _, read) { const u = this.fs.material.uniforms; u.s.value = read.texture; u.p.value = this.a.texture; u.k.value = this.k; r.setRenderTarget(this.b); this.fs.render(r);[this.a, this.b] = [this.b, this.a]; grade.uniforms.tE.value = this.a.texture; this.k = .035 }
}
const eye = new Eye(); comp.insertPass(eye, 1);

/* ---------- πυκνό χορτάρι, ασφόδελοι και αλμυρίκια: ένα γεωμετρικό σχήμα, χιλιάδες αντίτυπα ---------- */
{
  const flat3 = g => g.index ? g.toNonIndexed() : g, join = (...L) => { const g = new T.BufferGeometry(); for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new T.Float32BufferAttribute(L.flatMap(q => [...q.attributes[a].array]), 3)); return g };
  const petals = (list, col, r) => { const p = [], n = [], c = [], q = new T.Color(col); for (const [x, y, z] of list) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + y * 9, b = a + .75; p.push(x, y, z, x + Math.sin(a) * r, y + r * .5, z + Math.cos(a) * r, x + Math.sin(b) * r, y + r * .35, z + Math.cos(b) * r); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); const v = k ? 1 : .55; c.push(q.r * v, q.g * v, q.b * v) } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g };
  const tuft = () => leafy(Array.from({ length: 17 }, () => [sr(-.3, .3), sr(-.3, .3), sr(.12, .4), sr(.007, .012), sr(TAU), sr(.25, .95), pick(['#56602f', '#667038', '#434d25', '#7d7646', '#4c582b'])]), 2);
  const asph = () => { const st = [], fl = [], cl = '#6c7a48'; for (let i = 0; i < 9; i++) st.push([sr(-.04, .04), sr(-.04, .04), sr(.22, .4), .014, sr(TAU), sr(.5, .95), '#566536']); for (let s = 0; s < 2; s++) { const x = sr(-.06, .06), z = sr(-.06, .06), h = sr(.62, .85); st.push([x, z, h, .007, 0, 0, cl], [x, z, h, .007, PI / 2, 0, cl]); for (let i = 0; i < 9; i++) { const t = i / 9; fl.push([x + Math.sin(i * 2.4) * .045 * (1.2 - t), h * (.62 + .4 * t), z + Math.cos(i * 2.4) * .045 * (1.2 - t)]) } } return join(flat3(leafy(st, 3)), petals(fl, '#b9ac9c', .03)) };
  const tam = () => { const st = []; for (let i = 0; i < 46; i++) { const a = sr(TAU), r = sr(.05, .55); st.push([Math.sin(a) * r, Math.cos(a) * r, sr(.7, 1.6), sr(.012, .022), a, sr(.2, .6), pick(['#5b6b4a', '#6d7a55', '#4b5a40', '#8a7f78'])]) } return leafy(st, 4) };
  const plantAt = (geos, list, mat, y, s0, s1, sh, far) => { const cells = {}; for (const p of list) { const k = Math.floor(p[0] / 16) + ',' + Math.floor(p[1] / 16); (cells[k] = cells[k] || []).push(p) } for (const k in cells) { const [cx, cz] = k.split(',').map(v => +v * 16 + 8); geos.forEach((g, j) => { const L = cells[k].filter((_, i) => i % geos.length === j); if (!L.length) return; const m = new T.InstancedMesh(g, mat, L.length), o = new T.Object3D(), c = new T.Color(); L.forEach(([x, z], i) => { o.position.set(x, y, z); o.rotation.y = sr(TAU); o.scale.setScalar(sr(s0, s1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const v = sr(.75, 1.15); m.setColorAt(i, c.setRGB(v, v, v * .92)) }); m.castShadow = sh; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); greens.push({ im: m, I: { x: cx, z: cz, r: 11.5 }, far }) }) } };
  const town = (x, z, r) => roadD(x, z) > 2.2 + r && !PLAZA.some(([p, q]) => hyp(p[0] - x, p[1] - z) < q + r) && !BOX.some(b => b.x > 150 && b.z < 150 && Math.abs(b.x - TC.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r), isle = (x, z) => !nearBridge(x, z, 2) && !tidy(x, z) && !BOX.some(b => Math.abs(b.x - x) < b.w && Math.abs(b.z - z) < b.d);
  // μπαλώματα: το χορτάρι πυκνώνει σε κηλίδες, δεν απλώνεται ομοιόμορφα
  const patch = (x, z) => n3(x * .16, 3, z * .16) > -.12 + sr(-.3, .3), grass = [], flow = [], salt = [], K = COARSE ? .25 : 1;
  for (let i = 0; i < 9000 * K; i++) { const a = sr(TAU), e = rimAt(WALK, a), r = Math.sqrt(sr()) * (e + 1), x = Math.cos(a) * r, z = Math.sin(a) * r; if (patch(x, z) && town(x, z, 0)) grass.push([TC.x + x, z]) }
  for (let k = 0; k < 4; k++) { const I = ISL[k]; for (let i = 0; i < I.r * I.r * 9 * K; i++) { const a = sr(TAU), r = Math.sqrt(sr()) * (I.r - .3), x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r; if (patch(x, z) && isle(x, z)) grass.push([x, z]) } for (let i = 0; i < 26; i++) { const a = sr(TAU), r = Math.sqrt(sr()) * (I.r - 1), cx = I.x + Math.cos(a) * r, cz = I.z + Math.sin(a) * r; for (let j = 0; j < 5; j++) { const x = cx + sr(-.8, .8), z = cz + sr(-.8, .8); if (isle(x, z)) flow.push([x, z]) } } }
  for (let i = 0; i < 90; i++) { const a = sr(TAU), e = rimAt(WALK, a), r = Math.sqrt(sr()) * e, cx = Math.cos(a) * r, cz = Math.sin(a) * r; for (let j = 0; j < 5; j++) { const x = cx + sr(-.9, .9), z = cz + sr(-.9, .9); if (town(x, z, .1)) flow.push([TC.x + x, z]) } }
  for (let i = 0; i < 260; i++) { const a = sr(TAU), e = rimAt(SHORE, a), r = e - sr(.2, 1.4), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!(Math.abs(x - 2) < 8 && z > 0) && Math.sin(a * 11) > -.2 && r > rimAt(WALK, a) + .9) salt.push([TC.x + x, z]) }
  plantAt([tuft(), tuft(), tuft()], grass, windy('.5'), -.02, .6, 1.25, false, 13); plantAt([asph(), asph()], flow, windy('.22'), -.02, .8, 1.25, false, 16); plantAt([tam(), tam()], salt, windy('.06'), -.1, .7, 1.2, true, 24);
}
