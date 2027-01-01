// Εξαπτέρυγο: φυλαγμένος χαρακτήρας για πολύ μεταγενέστερο κεφάλαιο. Δεν εμφανίζεται και δεν αναφέρεται πουθενά.
// Μαζί, τα κοινά εφέ και οι κοινές κινήσεις που χρησιμοποιούν ο Διβαράς, ο Σίμος και η Ποντικομάνα. Αριθμοί: TUNE στο game.js.

/* ---------- εξαρτήματα ---------- */
{
  let f; const ag = ['#8f9496', '#7b8184', '#9b9d9b'], dkm = '#4d5356';
  // φτερό: κυρτή λάμα με ράχη
  const plume = (L, w) => { const g = new T.PlaneGeometry(1, 1, 6, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, t = .5 - P.getY(i), q = w * Math.pow(Math.sin(Math.min(1, t * .93 + .07) * PI), .45) * (1 - t * .25); P.setXYZ(i, u * q + t * t * L * .16, -t * L, (1 - Math.abs(u)) * w * .32 + .012 * Math.sin(t * 60 + Math.abs(u) * 5) * Math.abs(u)) } g.computeVertexNormals(); return g };
  G.wing = [1.75, 1.95, 1.5].map(L => { // ρίζα στην αρχή των αξόνων, ανοίγει προς +x
    f = build().kind(METAL); f(new T.CylinderGeometry(.035, .06, L * .62, 10).rotateZ(-PI / 2).translate(L * .3, 0, 0), dkm); f(new T.CylinderGeometry(.018, .036, L * .4, 8).rotateZ(-PI / 2).translate(L * .2, 0, 0), dkm, [L * .6, 0, 0], [0, 0, -.22]);
    for (let row = 0; row < 3; row++) { const n = 12 - row * 2; for (let i = 0; i < n; i++) { const t = i / (n - 1); f(plume(L * (.5 + .52 * Math.sin(t * 2.1 + .35)) * (1 - row * .3), .085 - row * .012), ag[(i + row) % 3], [L * (.06 + .82 * t), -.02 * t - row * .005 - Math.max(0, t - .7) * .2, .012 + row * .028], [0, .06, -.12 + t * 1.32], 1, .1) } }
    return f.geo();
  });
  f = build(); for (const [x, y, s] of [[.3, -.12, 1], [.62, -.17, .85], [.93, -.2, .7], [.45, -.42, .7], [.8, -.5, .55]]) f(new T.SphereGeometry(.05 * s, 12, 8), '#fff', [x, y, .1], [0, 0, 0], [1.5, .72, .6], 0); G.wingEyes = f.geo();
  f = build().kind(METAL); for (const [x, y, s] of [[.3, -.12, 1], [.62, -.17, .85], [.93, -.2, .7], [.45, -.42, .7], [.8, -.5, .55]]) f(new T.TorusGeometry(.07 * s, .014, 8, 18), dkm, [x, y, .1], [0, 0, 0], [1.4, .85, 1], 0); for (const [x, y, k] of [[.3, -.12, 1], [.62, -.17, .85], [.93, -.2, .7], [.45, -.42, .7], [.8, -.5, .55]]) f(new T.SphereGeometry(.021 * k, 10, 8), '#0a0606', [x, y, .13 - (1 - k) * .012], [0, 0, 0], [.75, 1.45, .6], 0); G.wingLids = f.geo();
  // φωτοστέφανο: διάτρητος δίσκος με ακτίνες
  f = build().kind(METAL); f(new T.TorusGeometry(.4, .026, 10, 48), '#a39a80'); f(new T.TorusGeometry(.27, .014, 8, 40), '#8c8571'); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, l = i % 2 ? .13 : .22; f(new T.ConeGeometry(.026, l, 4).translate(0, .42 + l / 2, 0), i % 2 ? '#8c8571' : '#a39a80', [0, 0, 0], [0, 0, a], 1, .05); if (i % 2) f(new T.CylinderGeometry(.008, .008, .13, 6).translate(0, .335, 0), '#8c8571', [0, 0, 0], [0, 0, a]) } G.halo = f.geo();
  // λόγχη πομπής
  f = build().kind(WOOD); f(Cyl(.022, .026, 2.9, 12), '#3a1713'); f.kind(METAL); for (const y of [1.42, 1.1, .2, -.35, -1.42]) f(Cyl(.036, .036, .07, 14), '#a39a80', [0, y, 0]); { const s = new T.Shape(); s.moveTo(0, .82); s.quadraticCurveTo(.15, .36, .05, .1); s.lineTo(.03, 0); s.lineTo(-.03, 0); s.lineTo(-.05, .1); s.quadraticCurveTo(-.15, .36, 0, .82); f(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }).translate(0, 1.44, -.007).rotateY(PI / 2), '#aeb3b4', [0, 0, 0], [0, 0, 0], 1, .04) } for (const q of [-1, 1]) { f(new T.TorusGeometry(.13, .018, 8, 18, PI * .9).rotateY(PI / 2), '#a39a80', [0, 1.36, q * .13], [q > 0 ? 0 : PI, 0, 0]); f(Sph(.035, 10, 8), '#a39a80', [0, 1.2, q * .24]) } G.lance = f.geo();
  // φτερό-βλήμα
  G.quill = build().kind(METAL)(plume(1, .1).rotateX(PI / 2).translate(0, 0, .5), '#a9aeb0').geo();
}
Object.assign(SPEC, {
  s: { hip: 1.18, head: [1.62, 0], sh: [.2, 1.5, 0], el: .31, eye: [.031, 1.783, .083, .0052] },
});
const SILVER = vmat({ envMapIntensity: 3.2, emissive: new T.Color('#1c2126') });
function gear(o) {
  const J = o.J, put = (par, geo, mt, x, y, z) => { const p = new T.Group(), m = new T.Mesh(geo, mt); m.castShadow = true; p.add(m); p.position.set(x, y, z); par.add(p); return p };
  if (o.kind === 's') {
    o.ember = glow('#ff4a22', 4); J.w = []; [[.3, .12], [.2, 0], [.05, -.1]].forEach(([y, z], i) => { for (const q of [-1, 1]) { const w = put(J.body, G.wing[i], SILVER, q * .07, y, -.17 - i * .02); const e = new T.Mesh(G.wingEyes, o.ember), l = new T.Mesh(G.wingLids, PROP), b = new T.Group(); w.add(e, l); w.scale.x = q; b.add(w); b.position.copy(w.position); w.position.set(0, 0, 0); J.body.add(b); J.w.push({ b, q, i }) } });
    o.mat.envMapIntensity = 2.6; J.halo = put(J.head, G.halo, SILVER, 0, .19, -.14); const r = new T.Mesh(new T.TorusGeometry(.335, .012, 8, 48), o.ember); J.halo.add(r);
    const gem = new T.Mesh(new T.SphereGeometry(.03, 12, 9), o.ember); gem.position.set(0, .22, .147); J.body.add(gem);
    J.arm = put(J.eR, G.lance, SILVER, .0, -.36, .03);
  }
}

/* ---------- εφέ ---------- */
let fx = [];
const bossL = new T.PointLight('#ff5a2a', 0, 15, 1.4); scene.add(bossL);
const FXN = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const FXM = (body, add, c) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { t: { value: 0 }, o: { value: 1 }, p: { value: 0 }, c: { value: new T.Color(c) } }, vertexShader: 'varying vec2 u;varying vec3 q,N,V;void main(){u=uv;q=position;vec4 w=modelMatrix*vec4(position,1.);N=normalize(mat3(modelMatrix)*normal);V=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: FXN + 'uniform float t,o,p;uniform vec3 c;varying vec2 u;varying vec3 q,N,V;void main(){' + body + '}' });
const FXD = {
  beam: [new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0), 'float e=pow(abs(dot(N,V)),1.6);float s=.55+.45*n(vec2(u.x*26.,u.y*3.-t*3.));float a=e*s*pow(max(1.-u.y,0.),.7)*o;gl_FragColor=vec4(c*a*2.6,a);', true],
  swirl: [new T.CircleGeometry(1, 64).rotateX(-PI / 2), 'float r=length(q.xz),a=atan(q.x,q.z);float s=sin(a*5.+r*13.+t*7.)*.5+.5;s=smoothstep(.35,.95,s*.8+n(vec2(a*4.,r*9.+t))*.35);float m=(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(mix(vec3(.005,.03,.03),vec3(.13,.24,.2),s*.8),m*(.5+.35*s)*o);', false],
  ray: [new T.BoxGeometry(1, 1, 1).translate(0, 0, .5), 'float a=(.55+.45*n(vec2(q.z*22.-t*9.,q.x*3.)))*(1.-smoothstep(.75,1.,q.z))*o;gl_FragColor=vec4(c*a*2.2,a);', true]
};
// f(d, dt) τρέχει σε κάθε βήμα. d.t χρόνος, d.p πρόοδος 0..1
function effect(kind, x, z, life, c, f, o = {}) { const D = FXD[kind], m = new T.Mesh(D[0], FXM(D[1], D[2], c)); m.position.set(x, o.y || .06, z); m.rotation.y = o.a || 0; m.renderOrder = 4; scene.add(m); const d = Object.assign({ m, t: 0, life, x, z, f, own: o.own }, o.data); fx.push(d); f && f(d, 0); return d }
function stepFx(dt) { for (const d of fx) { d.t += dt; d.p = Math.min(1, d.t / d.life); const u = d.m.material.uniforms; u.t.value = time; u.p.value = d.p; if (d.own && d.own.st === 'dead') d.t = d.life; d.f && d.f(d, dt); d.m.position.x = d.x; d.m.position.z = d.z } fx = fx.filter(d => d.t < d.life || (scene.remove(d.m), d.m.material.dispose(), false)) }
const clearFx = () => { fx.forEach(d => { scene.remove(d.m); d.m.material.dispose() }); fx = []; bossL.intensity = 0 };
const op = (d, v) => d.m.material.uniforms.o.value = v;
const pillar = (x, z, r, c, life = .7) => effect('beam', x, z, life, c, d => { const k = Math.min(1, d.t * 12); d.m.scale.set(r * k * (1 - d.p * .5), 15, r * k * (1 - d.p * .5)); op(d, 1 - d.p) });
const splash = (x, z, n = 26, r = 1) => { spark(x, .2, z, n, '#8fb8aa', { v: 3.2 * r, up: 8 * r, s: .2, k: 1, w: .4 * r }); spark(x, .3, z, n / 2 | 0, '#3f7a6c', { v: 2 * r, up: 4 * r, s: .5, k: .6, l: .8, w: .4 * r }); nz(.5, 900, .4, .5, 120, 'lowpass') };
const hitCircle = (x, z, r, d) => { if (hyp(P.x - x, P.z - z) < r + P.r * .6) hurtP(d) };
const choir = (b = 146.8) => { for (const [k, v] of [[1, .13], [1.5, .1], [2, .08], [2.52, .06]]) { tn(b * k, b * k * 1.01, 1.7, v, 'triangle'); tn(b * k * 1.006, b * k, 1.7, v * .6, 'sawtooth') } }, horn = () => { tn(62, 55, 1.5, .55, 'sawtooth'); tn(93, 82, 1.5, .3, 'sawtooth'); nz(1.3, 240, .7, .35, 90) };

/* ---------- κοινές κινήσεις ---------- */
const ARENA = { x: 0, z: 0, r: 17 }; // ο κύκλος όπου παλεύει το Εξαπτέρυγο: ορίζεται όταν μπει στο κεφάλαιό του
const inArena = (o, m) => { const I = ARENA, q = hyp(o.x - I.x, o.z - I.z), R = I.r - m; if (q > R) { o.x = I.x + (o.x - I.x) / q * R; o.z = I.z + (o.z - I.z) / q * R } };
const act = (e, st, tm, what) => { e.st = st; e.tm = e.w0 = tm; e.what = what };
const rest = (e, t) => { act(e, 'rec', t); e.lift = 0; e.open = .25 };
const nextOf = (e, list) => { const l = list.filter(x => x !== e.lastA); return e.lastA = pick(l) };

/* ---------- Εξαπτέρυγο ---------- */
function seraph(e, dt, d, a, turn, go, sw, live) {
  const mad = e.hp < e.max * .5, F = e.t.dmg * (e.dmg / e.t.dmg), I = ARENA; if (mad && !e.mad && e.st === 'go') { e.mad = 1; toast('Τα μάτια του άνοιξαν', 'Μείνε κοντά του και γύρνα μαζί με τις αχτίδες'); choir(196); act(e, 'cast', 1.3, 'rays'); return }
  if (e.st === 'go') {
    e.open = .3; turn(3.4); if (d > 3.6) go(e.a, e.sp * (mad ? 1.25 : 1)); else if (d < 2) go(a + PI, e.sp * .5);
    if (e.cd <= 0 && live) { const w = d < 4.6 && e.lastA !== 'sweep' ? (e.lastA = 'sweep') : nextOf(e, mad ? ['quills', 'dive', 'halo', 'columns', 'rays'] : ['quills', 'dive', 'halo', 'columns']); e.a = a;
      if (w === 'sweep') { act(e, 'wind', mad ? .6 : .75, w); decal(1, e.x, e.z, e.a, 5.4, 5.4, e.w0, '#c81e28', { h: 1.3, own: e }); sfx.warn() }
      if (w === 'quills') { act(e, 'cast', .85, w); e.vol = mad ? 4 : 3; choir() }
      if (w === 'halo') { act(e, 'cast', .7, w); decal(2, e.x + Math.sin(a) * 6.5, e.z + Math.cos(a) * 6.5, a, 1.05, 6.5, .7, '#c81e28', { own: e }); sfx.warn() }
      if (w === 'columns') { act(e, 'cast', .8, w); choir(174) } if (w === 'rays') { act(e, 'cast', 1.2, w); choir(196) }
      if (w === 'dive') { act(e, 'crouch', .45, w); sfx.warn() } }
  } else if (e.st === 'wind') { e.open = .5; sw(-(1 - e.tm / e.w0)); if (e.tm <= 0) { act(e, 'rec', .65); decal(0, e.x, e.z, e.a, 5.6, 5.6, .34, '#ffb09a', { h: 1.5, d: -1, y: 1.3 }); sfx.swing(); nz(.35, 700, .8, .5, 2600); if (d < 5.4 + P.r && Math.abs(adiff(e.a, a)) < 1.35) hurtP(F) } }
  else if (e.st === 'crouch') { e.open = 0; e.lift = -.25 * (1 - e.tm / e.w0); if (e.tm <= 0) { act(e, 'sky', mad ? 1.35 : 1.6); e.open = 1; sfx.dash(); spark(e.x, .3, e.z, 40, '#d8c8b0', { v: 5, up: 2, s: .4, k: .7 }); e.mark = decal(1, P.x, P.z, 0, 3.7, 3.7, e.tm, '#c81e28') } }
  else if (e.st === 'sky') { const t = 1 - e.tm / e.w0; e.lift = t < .4 ? 13 * Math.pow(t / .4, 1.6) : 13 * (1 - Math.pow((t - .4) / .6, 5)); if (t < .68) { e.x = lerp(e.x, P.x, Math.min(1, dt * 9)); e.z = lerp(e.z, P.z, Math.min(1, dt * 9)); inArena(e, 1) } e.mark.m.position.set(e.x, .05, e.z); spark(e.x, e.lift + 1.5, e.z, 3, '#ff7a4a', { w: .8, v: .6, up: .5, g: 1, k: 2, s: .3, l: .7 });
    if (e.tm <= 0) { e.lift = 0; pillar(e.x, e.z, 1.7, '#ff8a5a'); decal(3, e.x, e.z, 0, 7, 7, .55, '#ff9a6a'); spark(e.x, .3, e.z, 50, '#c9b8a0', { v: 9, up: 5, s: .35, k: .9 }); flash.position.set(e.x, 2, e.z); flash.color.set('#ff7a4a'); flash.intensity = 7; sfx.boom(); if (!calm) shake = Math.max(shake, .55); hitCircle(e.x, e.z, 3.7, F * 1.15); const n = mad ? 14 : 9, o = rnd(1); for (let i = 0; i < n; i++) quill(e, o + i / n * TAU, 7.5, F * .5); rest(e, 1.15); e.open = 1 } }
  else if (e.st === 'cast') { e.open = 1; e.lift = lerp(e.lift || 0, .5, dt * 5); if (e.what === 'quills') { e.a += clamp(adiff(e.a, a), -3 * dt, 3 * dt); spark(e.x, 2.8, e.z, 2, '#ff7a4a', { w: 1.8, v: .4, up: 1, g: 0, k: 2 }) }
    if (e.tm <= 0) {
      if (e.what === 'quills') { e.a = a; const n = mad ? 7 : 6; for (let i = 0; i < n; i++) quill(e, a + (i - (n - 1) / 2) * .2 + (e.vol % 2) * .1, 10, F * .5); nz(.3, 2600, 2, .35, 5200); if (--e.vol > 0) { e.tm = e.w0 = .42; return } rest(e, .7) }
      if (e.what === 'halo') { haloThrow(e, F * .75, mad); rest(e, .5) }
      if (e.what === 'columns') { const n = mad ? 9 : 6; for (let i = 0; i < n; i++) later(i * .17, () => { if (e.st === 'dead') return; const o = { x: P.x + (i % 3 ? rnd(-4.5, 4.5) : 0), z: P.z + (i % 3 ? rnd(-4.5, 4.5) : 0) }; inArena(o, 1); decal(1, o.x, o.z, 0, 1.9, 1.9, .95, '#c81e28', { own: e }); later(.95, () => { if (e.st === 'dead') return; pillar(o.x, o.z, 1.35, '#ffb48a'); spark(o.x, .2, o.z, 16, '#ff9a6a', { v: 3, up: 9, g: 2, s: .22 }); nz(.35, 1500, .6, .4, 260); tn(880, 440, .5, .1, 'triangle'); hitCircle(o.x, o.z, 1.9, F * .7) }) }); rest(e, 1.1) }
      if (e.what === 'rays') { act(e, 'rays', 4); e.ra = a + PI / 3; e.rd = rnd() < .5 ? -1 : 1; e.rh = 0; e.rays = [0, 1, 2].map(i => effect('ray', e.x, e.z, 4, '#ff5a30', q => { q.m.rotation.y = e.ra + i * TAU / 3; const k = Math.min(1, q.t * 1.6); q.m.scale.set(.1 + .55 * (q.t > .7 ? 1 : 0), .1 + .5 * (q.t > .7 ? 1 : 0), 17 * k); q.x = e.x; q.z = e.z; op(q, (q.t > .7 ? 1 : .4) * Math.min(1, (4 - q.t) * 4)) }, { y: 1.1, own: e })) } } }
  else if (e.st === 'rays') { e.open = 1; e.lift = .6; const t = e.w0 - e.tm; if (t > .7) { e.ra += e.rd * dt * .72; e.a = e.ra; e.rh -= dt; for (let i = 0; i < 3; i++) { const q = e.ra + i * TAU / 3, l = d, off = Math.abs(l * Math.sin(adiff(q, a))); if (Math.cos(adiff(q, a)) > 0 && off < .33 + P.r && e.rh <= 0) { e.rh = .55; hurtP(F * .55) } if (rnd() < .6) { const r = rnd(1, 15); spark(e.x + Math.sin(q) * r, 1, e.z + Math.cos(q) * r, 1, '#ff7a4a', { v: 1, up: 2, k: 3 }) } } } if (e.tm <= 0) rest(e, 1.3) }
  else if (e.st === 'rec') { sw(e.tm > .3 ? 1 : e.tm / .3); e.lift = lerp(e.lift || 0, 0, Math.min(1, dt * 6)); if (e.tm <= 0) { e.st = 'go'; e.cd = mad ? rnd(.25, .6) : rnd(.6, 1.1) } }
  if (rnd() < .4) spark(e.x, (e.lift || 0) + 2.6, e.z, 1, '#ff6a3a', { w: 1.6, v: .3, up: .6, g: -.3, l: 1.2, s: .09, k: 3 });
}
function quill(e, a, v, d) { shot({ x: e.x + Math.sin(a) * 1.1, z: e.z + Math.cos(a) * 1.1, y: 1.15, a, v, s: .2, c: '#ff8a5a', k: 1, life: 2.6, foe: 1, d, geo: G.quill, scl: .95 }) }
function haloThrow(e, d, mad) { const a = e.a; e.noHalo = 1; shot({ x: e.x, z: e.z, y: 1.15, a, v: 0, s: .85, c: '#ff5a30', life: 2.5, foe: 1, d, geo: G.halo, scl: 2.1, pierce: 1, flat: 1, fn(s, dt) { s.t = (s.t || 0) + dt; const k = s.t / 2.4, out = k < .5; if (!out && !s.back) { s.back = 1; s.cut = 0 } if (out) { const v = 26 * (1 - k * 2) + 1; s.x += Math.sin(a) * v * dt; s.z += Math.cos(a) * v * dt; if (mad) { s.x += Math.cos(a) * Math.sin(k * 12) * 5 * dt; s.z -= Math.sin(a) * Math.sin(k * 12) * 5 * dt } } else { const q = angTo(s, e), v = 26 * (k * 2 - 1) + 2; s.x += Math.sin(q) * v * dt; s.z += Math.cos(q) * v * dt; if (dist(s, e) < 1) s.life = 0 } inArena(s, .4); s.m.rotation.z += dt * 16; spark(s.x + rnd(-.8, .8), 1.1, s.z + rnd(-.8, .8), 2, '#ff6a3a', { v: 1, up: .6, g: 0, k: 2.4, l: .4 }); if (s.life <= 0) e.noHalo = 0 } }); sfx.dash(); tn(520, 760, .6, .12, 'triangle') }

/* ---------- στάσεις ---------- */
function poseBoss(e, s, w) {
  const J = e.J, g = e.g; e.op = lerp(e.op || 0, e.open === undefined ? .3 : e.open, .14); bossL.position.set(e.x + 2, (e.lift || 0) + 4.2, e.z + 3.2);
  if (e.k === 's') {
    const c = e.st === 'cast' || e.st === 'rays' ? 1 : 0; e.cs = lerp(e.cs || 0, c, .12); const fl = Math.sin(time * (2.2 + e.op * 2.5)) * (.06 + .12 * e.op) + (e.st === 'sky' ? Math.sin(time * 16) * .3 : 0);
    g.position.y += .12 + Math.sin(time * 1.6) * .07; J.body.rotation.set(.05 + s * .12, s * -.95, 0); J.aR.rotation.set(-.55 - Math.abs(s) * .75 - e.cs * 1.6, 0, -.3 - s * .7); J.aL.rotation.set(-.35 - e.cs * 2.1, 0, .3 + e.cs * .35); J.head.rotation.set(-e.cs * .18, s * .6, 0); J.arm.rotation.set(.5 + Math.abs(s) * .85 + e.cs * 1.55, 0, 0);
    for (const { b, q, i } of J.w) { const up = [.95, .28, -.62][i], o = e.op; b.rotation.set(0, -q * ((1 - o) * [.75, 1.05, .9][i] - .12) * -1, q * (up * (.55 + .45 * o) + fl * (1 - i * .25))) }
    J.halo.visible = !e.noHalo; J.halo.rotation.z += .01 + e.cs * .06; e.ember.color.set('#ff4a22').multiplyScalar(2.6 + e.cs * 5 + (e.mad ? 1.5 : 0) + Math.sin(time * 5) * .5); bossL.color.set('#ff9a72'); bossL.intensity = 1.9 + e.cs * 1.6;
  }
}
