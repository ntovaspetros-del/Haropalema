// «Τα τρία καντήλια»: η εκκλησία στο Κοιμητήρι ανοίγει με το τρίτο καντήλι. Μέσα περιμένει ο Ιωάννης Παπαρρηγόπουλος.
const CHURCH = { x: 500, z: 300, door: { x: -16.2, z: -89.5 }, exit: { x: 500, z: 305.1 } };
const churchUnlocked = () => lit[1] && lit[2] && lit[3], isFilikos = () => !!FILO.filikiMember;
/* ---------- οι εικόνες πάνω σε ξύλο και σοβά: φθαρμένες μορφές, χωρίς συγκεκριμένο πρότυπο ---------- */
const saintTex = (seedN, w, h, o = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), R = n => { const v = Math.sin(seedN * 91.7 + n * 37.3) * 43758.5; return v - Math.floor(v) }, cx0 = w / 2, u = w / 100;
  const bg = g.createLinearGradient(0, 0, 0, h); if (o.gold) { bg.addColorStop(0, '#b98a35'); bg.addColorStop(1, '#8a6226') } else { bg.addColorStop(0, '#2c4257'); bg.addColorStop(.72, '#33495a'); bg.addColorStop(.73, '#5f5a34'); bg.addColorStop(1, '#4b4527') } g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const H = h * .27, robe = ['#7a2a26', '#2f4a63', '#5c4a26', '#4a3350', '#345240'][seedN % 5], in2 = ['#31506a', '#8a5a2c', '#7a2f2a', '#8d7a4a', '#6a2c2a'][seedN % 5], body = (col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx0 - 9 * u * k, H + 10 * u); g.quadraticCurveTo(cx0 - 34 * u * k, H + 20 * u, cx0 - 30 * u * k, h * .97); g.lineTo(cx0 + 30 * u * k, h * .97); g.quadraticCurveTo(cx0 + 34 * u * k, H + 20 * u, cx0 + 9 * u * k, H + 10 * u); g.fill() };
  g.fillStyle = '#c99a3e'; g.beginPath(); g.arc(cx0, H, 21 * u, 0, TAU); g.fill(); g.strokeStyle = '#6e3a1c'; g.lineWidth = 1.6 * u; g.stroke(); body(robe, 1); body(in2, .52); g.strokeStyle = '#0d0b0a55'; g.lineWidth = 1.2 * u; for (let i = 0; i < 9; i++) { const x = cx0 + (i - 4) * 6 * u; g.beginPath(); g.moveTo(x * .6 + cx0 * .4, H + 24 * u); g.quadraticCurveTo(x + R(i) * 6 * u, h * .6, x + (i - 4) * 2 * u, h * .96); g.stroke() }
  g.fillStyle = '#2e1d14'; g.beginPath(); g.ellipse(cx0, H - 1.5 * u, 11 * u, 13.5 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#9a6a44'; g.beginPath(); g.ellipse(cx0, H + u, 8 * u, 11 * u, 0, 0, TAU); g.fill(); if (seedN % 3) { g.fillStyle = '#3a271b'; g.beginPath(); g.ellipse(cx0, H + 9 * u, 6.6 * u, 6 * u, 0, 0, PI); g.fill() } g.strokeStyle = '#1d110b'; g.lineWidth = 1.1 * u; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(cx0 + q * 1.8 * u, H - .5 * u); g.lineTo(cx0 + q * 5.4 * u, H - .8 * u); g.moveTo(cx0 + q * 1.5 * u, H - 3 * u); g.quadraticCurveTo(cx0 + q * 4 * u, H - 4.6 * u, cx0 + q * 6 * u, H - 2.6 * u); g.stroke() } g.beginPath(); g.moveTo(cx0, H - 2 * u); g.lineTo(cx0 - u, H + 4 * u); g.stroke();
  g.fillStyle = '#9a6a44'; g.beginPath(); g.ellipse(cx0 - 11 * u, H + 38 * u, 4 * u, 6 * u, .4, 0, TAU); g.fill(); if (seedN % 2) { g.fillStyle = '#7a2420'; g.fillRect(cx0 + 5 * u, H + 34 * u, 14 * u, 19 * u); g.strokeStyle = '#c99a3e'; g.strokeRect(cx0 + 5 * u, H + 34 * u, 14 * u, 19 * u) } else { g.strokeStyle = '#c99a3e'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(cx0 + 13 * u, H + 26 * u); g.lineTo(cx0 + 13 * u, H + 50 * u); g.moveTo(cx0 + 8 * u, H + 33 * u); g.lineTo(cx0 + 18 * u, H + 33 * u); g.stroke() }
  g.strokeStyle = o.gold ? '#4a2c12' : '#7a3a22'; g.lineWidth = 5 * u; g.strokeRect(0, 0, w, h); // φθορά: σβησμένα κομμάτια, ρωγμές, καπνιά
  const n = o.gold ? 26 : 90; for (let i = 0; i < n; i++) { g.globalAlpha = .25 + R(i + 9) * .6; g.fillStyle = o.gold ? '#3a2414' : ['#a3967a', '#8f836a', '#b5a88a'][i % 3]; g.beginPath(); const x = R(i * 3) * w, y = R(i * 3 + 1) * h, r = (o.gold ? 1.6 : 4.5) * u * R(i * 3 + 2) * (y > h * .75 ? 1.8 : 1); for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(k * .9) * r * (.6 + R(i + k) * .8), y + Math.sin(k * .9) * r * (.6 + R(i - k) * .8)); g.fill() } g.globalAlpha = .6; g.strokeStyle = '#1a130d'; g.lineWidth = .7 * u; for (let i = 0; i < 6; i++) { let x = R(i + 50) * w, y = R(i + 60) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += (R(i * 7 + k) - .5) * 16 * u, y += R(i * 5 + k) * 12 * u); g.stroke() }
  g.globalAlpha = 1; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t
};
/* ---------- ο ναός από μέσα. +z η είσοδος, -z το τέμπλο, +x δεξιά ---------- */
ROOMS.church = { o: CHURCH, r: [[0, 1.05, 3.75, 4.55]], d: [], doors: [] }; ROOMS.church.walk = [{ x: CHURCH.x, z: CHURCH.z + 1.05, w: 3.75, d: 4.55, open: true, door: false }]; ROOM.doors.church = [];
let churchDoor; const gate2 = []; // gate2: τα δύο φύλλα της πόρτας απ’ έξω
{
  const X = CHURCH.x, Z = CHURCH.z, H = 4.3, put = f => add(f.geo(), PROP, X, Z), box = (x, z, w, d) => BOX.push({ x: X + x, z: Z + z, w, d }), solid = (x, z, r) => COL.push({ x: X + x, z: Z + z, r }), WALLC = '#a3977c', OAK = '#3d2a1a', OAK2 = '#4d3621';
  const pic2 = (t, w, h, x, y, z, ry = 0, em = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .92, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: em })); m.position.set(X + x, y, Z + z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m };
  { // δάπεδο: πλάκες
    const f = build().kind(STONE); for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) f(Box(.93, .1, .93), pick(['#6d665a', '#787064', '#625b50', '#827a6b']), [-3.8 + i * .95 + sr(-.01, .01), -.05 + sr(-.012, .012), -4.9 + j * .95], [0, sr(-.012, .012), 0]); f(Box(9.4, .1, 13), '#2b2722', [0, -.12, 0]); f(Cyl(.85, .85, .03, 30), '#8d8470', [0, .005, 1.2]); f(Cyl(.6, .6, .04, 30), '#6a3a30', [0, .006, 1.2]); f(Cyl(.36, .36, .05, 24), '#8d8470', [0, .007, 1.2]); put(f).castShadow = false
  }
  { // τοίχοι: ψηλοί οι δυτικός και ο βόρειος, χαμηλοί όσοι κοιτούν την κάμερα. Τα δυτικά παράθυρα είναι αληθινά ανοίγματα και αφήνουν το φως να πέσει μέσα
    const f = build().kind(PLASTER), W1 = [-1.6, 2.7], hw = .42, y0 = 1.5, y1 = 2.95, seg = (z0, z1, a, b) => f(Box(.5, b - a, z1 - z0), WALLC, [-4.45, (a + b) / 2, (z0 + z1) / 2]); let z = -6.2; for (const w of [...W1, 9]) { const e = w > 8 ? 6.2 : w - hw; seg(z, e, 0, H); if (w < 8) { seg(w - hw, w + hw, 0, y0); seg(w - hw, w + hw, y1, H) } z = w + hw }
    f(Box(9.4, H, .5), WALLC, [0, H / 2, -6.2]); f.kind(STONE); for (const w of W1) { for (const q of [-1, 1]) f(Box(.62, y1 - y0 + .2, .14), '#8b8270', [-4.45, (y0 + y1) / 2, w + q * (hw + .06)]); f(Box(.7, .14, hw * 2 + .4), '#8b8270', [-4.42, y0 - .06, w]); f(Box(.62, .16, hw * 2 + .4), '#8b8270', [-4.45, y1 + .08, w]) } f.kind(METAL); for (const w of W1) for (const u of [-.14, .14]) f(Cyl(.014, .014, y1 - y0, 6), '#2a2826', [-4.5, (y0 + y1) / 2, w + u]);
    const low = (x, zz, w, d) => { f.kind(STONE); f(Box(w, .55, d), '#6f685b', [x, .27, zz]); const L = Math.max(w, d), n = Math.round(L / .55); for (let i = 0; i < n; i++) { const u = (i + .5) / n * L - L / 2; f(pick(ASL), pick(['#8f8672', '#7f7664', '#9a917c']), [x + (w > d ? u : 0), .6, zz + (w > d ? 0 : u)], [0, w > d ? 0 : PI / 2, 0], [.31, .13, .27]) } }; low(4.45, 0, .5, 12.6); low(-2.55, 6.15, 3.4, .5); low(2.55, 6.15, 3.4, .5); put(f);
    const cap = new T.Mesh(new T.PlaneGeometry(9.8, 13), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide })); cap.rotation.x = PI / 2; cap.position.set(X, H, Z); cap.castShadow = true; scene.add(cap); // αόρατη στέγη: μόνο σκιά
    for (const w of W1) { const m = new T.Mesh(new T.PlaneGeometry(.84, 1.45), new T.MeshBasicMaterial({ color: '#6f93c4' })); m.position.set(X - 4.72, 2.22, Z + w); m.rotation.y = PI / 2; scene.add(m); const g = new T.BufferGeometry(), a = [], c = [], D = [3.1, -1.05]; for (const k of [-.36, -.12, .12, .36]) { const p = [[-4.2, y1, w + k], [-4.2, y0, w + k], [-4.2 + 3.7, .02, w + k + D[1]], [-4.2 + 1.95, .02, w + k + D[1] * .55]]; for (const i of [0, 1, 3, 0, 3, 2]) { a.push(...p[i]); const v = i < 2 ? .085 : .0; c.push(v * .7, v * .85, v) } } g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const s = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); s.position.set(X, 0, Z); scene.add(s) }
  }
  // αγιογραφίες
  [[0, -4.55, 0], [1, .55, 0], [2, 4.75, 0]].forEach(([n, z]) => pic2(saintTex(n + 1, 180, 330), 1.15, 2.1, -4.18, 2.05, z, PI / 2, .05)); [[4, -3.3], [5, -1.1], [6, 1.1], [7, 3.3]].forEach(([n, x]) => pic2(saintTex(n, 200, 190), 1.5, 1.35, x, 3.5, -5.92, 0, .06));
  { // ξύλινο τέμπλο
    const f = build().kind(WOOD), z = -4.2; f(Box(8.3, .95, .16), OAK2, [0, .47, z]); f(Box(8.4, .14, .26), OAK, [0, .98, z]); f(Box(8.4, .34, .22), OAK2, [0, 2.86, z]); f(Box(8.5, .12, .32), OAK, [0, 3.08, z]); for (const x of [-4, -2.55, -.72, .72, 2.55, 4]) { f(Cyl(.075, .09, 1.85, 12), '#5a3f26', [x, 1.92, z]); f(Box(.24, .12, .24), OAK, [x, 2.68, z]); f(Box(.24, .12, .24), OAK, [x, 1.1, z]) } for (let i = 0; i < 26; i++) f(Sph(.055, 8, 6), '#8a6a34', [-3.95 + i * .316, 2.86, z + .13], [0, 0, 0], [1, 1.3, .5]); for (const x of [-3.28, -1.63, 1.63, 3.28]) { f(Box(1.2, .62, .05), '#5a3f26', [x, .5, z + .09]); f(new T.TorusGeometry(.19, .028, 8, 20), '#8a6a34', [x, .5, z + .12]); f(Box(.05, .3, .04), '#8a6a34', [x, .5, z + .13]); f(Box(.22, .05, .04), '#8a6a34', [x, .54, z + .13]) }
    for (const q of [-1, 1]) { f(Box(.62, 1.35, .07), '#5a3f26', [q * .34, .72, z + .06]); f(Cyl(.3, .3, .07, 18), '#5a3f26', [q * .34, 1.38, z + .06], [PI / 2, 0, 0]); f(Box(.06, .7, .03), '#a07c3a', [q * .34, .8, z + .11]); f(Box(.34, .06, .03), '#a07c3a', [q * .34, .95, z + .11]) } f.kind(CLOTH); f(Box(1.3, 1.9, .03), '#5c171b', [0, 1.75, z - .1]); f.kind(METAL); f(Box(.07, .85, .05), '#b08a3c', [0, 3.55, z]); f(Box(.44, .07, .05), '#b08a3c', [0, 3.72, z]); put(f); [-3.28, -1.63, 1.63, 3.28].forEach((x, i) => pic2(saintTex(i + 11, 150, 200, { gold: 1 }), 1.12, 1.5, x, 1.9, z + .07, 0, .1));
    for (const x of [-1.63, 1.63]) { const k = build().kind(METAL); k(Cyl(.07, .04, .09, 12), '#a8792f', [0, 0, 0]); for (let i = 0; i < 3; i++) k(Cyl(.004, .004, .6, 4), '#a8792f', [Math.cos(i * 2.1) * .03, .33, Math.sin(i * 2.1) * .03]); add(k.geo(), PROP, X + x, Z + z + .5, 0, 2.05); flame(X + x, 2.08, Z + z + .5, .17) } box(0, z, 4.3, .2)
  }
  { // στασίδια κατά μήκος των τοίχων
    const f = build().kind(WOOD), seat = (x, z, q) => { f(Box(.12, 1.25, .64), OAK2, [x + q * .27, .63, z], [0, 0, 0]); f(Box(.52, .07, .56), '#5a3f26', [x, .5, z]); for (const u of [-1, 1]) { f(Box(.58, .98, .06), OAK, [x - q * .0, .49, z + u * .33]); f(Box(.5, .06, .11), '#64482d', [x - q * .04, 1.0, z + u * .33]); f(Sph(.055, 10, 8), '#64482d', [x - q * .28, 1.02, z + u * .33]) } }; for (const z of [-3.1, -.45, .3, 1.05, 3.8, 4.55]) seat(-3.85, z, -1); for (const z of [-2.75, -2, -1.25, -.5, .25, 1.0]) seat(3.85, z, 1); put(f); box(-3.85, .3, .3, 1.15); box(-3.85, 4.18, .3, .75); box(-3.85, -3.1, .3, .4); box(3.85, -.87, .3, 2.3)
  }
  const lights = [];
  { // μανουάλι κοντά στην είσοδο
    const f = build().kind(METAL), x = -2.3, z = 4.35, C = '#a07a34'; f(Cyl(.3, .36, .08, 24), C, [x, .04, z]); f(Cyl(.05, .07, .85, 14), C, [x, .48, z]); for (const y of [.3, .62]) f(Sph(.085, 14, 10), C, [x, y, z], [0, 0, 0], [1, .7, 1]); f(Cyl(.42, .36, .12, 30), C, [x, .95, z]); f.kind(STONE); f(Cyl(.39, .39, .02, 28), '#b5a27a', [x, 1.01, z]); f.kind(BONE); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .08 + (i % 3) * .11, h = .12 + (i * 7 % 5) * .035, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; f(Cyl(.012, .014, h, 8), '#d8c48e', [u, 1.01 + h / 2, v]); if (i % 3 !== 2) flame(X + u, 1.0 + h, Z + v, .13) } put(f); solid(x, z, .42); LAMPS.push({ x: X + x + .1, y: 1.75, z: Z + z }); lights.push([x, z])
  }
  { // αναλόγιο με το Ευαγγέλιο, γυρισμένο ώστε από την ψηλή κάμερα να φαίνονται ο ήρωας, το κερί και ο Παπαρρηγόπουλος
    const f = build().kind(WOOD), x = 0, z = 0; f(Box(.62, .08, .5), OAK, [x, .04, z]); f(Cyl(.05, .07, .95, 12), OAK2, [x, .52, z]); f(Box(.66, .05, .5), OAK2, [x, 1.05, z], [.42, 0, 0]); f(Box(.66, .05, .06), OAK, [x, .97, z + .24], [.42, 0, 0]); f.kind(CLOTH); f(Box(.52, .02, .6), '#6e1a1e', [x, 1.075, z + .02], [.42, 0, 0]); f(Box(.52, .34, .015), '#6e1a1e', [x, .8, z + .275]); f(Box(.52, .03, .018), '#c2a04a', [x, .66, z + .277]); f.kind(LEATHER); f(Box(.36, .085, .42), '#6b1418', [x, 1.135, z], [.42, 0, 0]); f.kind(CLOTH); f(Box(.345, .06, .43), '#d6c79c', [x + .008, 1.134, z + .004], [.42, 0, 0]); f.kind(METAL); const at = (u, v, w, d) => f(Box(w, .012, d), '#c29a42', [x + u, 1.182 - v * .408, z + .02 + v * .913], [.42, 0, 0]); at(0, 0, .035, .26); at(0, -.04, .16, .035); for (const a of [-.15, .15]) for (const b of [-.17, .17]) at(a, b, .05, .05); add(f.geo(), PROP, X - 1.95, Z - 1.75, PI / 2); solid(-1.95, -1.75, .42)
  }
  { // δύο κεριά δίπλα στο τέμπλο, και το σφραγισμένο γράμμα πάνω στο στασίδι
    const f = build().kind(METAL); for (const x of [-1.35, 1.35]) { f(Cyl(.17, .21, .06, 18), '#a07a34', [x, .03, -3.55]); f(Cyl(.028, .04, 1.15, 12), '#a07a34', [x, .6, -3.55]); f(Cyl(.1, .06, .05, 16), '#a07a34', [x, 1.19, -3.55]); solid(x, -3.55, .2) } f.kind(BONE); for (const x of [-1.35, 1.35]) { f(Cyl(.035, .04, .42, 12), '#d8c48e', [x, 1.41, -3.55]); flame(X + x, 1.58, Z - 3.55, .22); LAMPS.push({ x: X + x * .85, y: 2.0, z: Z - 3.2 }) } f.kind(CLOTH); f(Box(.24, .012, .16), '#dccfa4', [3.72, .55, 1.0], [0, .5, 0]); f.kind(LEATHER); f(Cyl(.032, .034, .012, 16), '#8a1a1e', [3.72, .562, 1.0]); put(f)
  }
  { // πόρτα από μέσα: πλαίσιο και φύλλο που κλείνει
    const f = build().kind(STONE); for (const q of [-1, 1]) f(Box(.24, 2.35, .5), '#8b8270', [q * .86, 1.17, 6.15]); f(Box(2, .24, .52), '#8b8270', [0, 2.45, 6.15]); put(f); const g = build().kind(WOOD); for (let i = 0; i < 5; i++) g(Box(.29, 2.3, .07), pick(['#3b2a1b', '#46321f', '#33241a']), [.15 + i * .3, 1.17, 0]); for (const y of [.45, 1.95]) g(Box(1.48, .13, .1), '#2a1d12', [.75, y, 0]); g.kind(METAL); g(new T.TorusGeometry(.08, .018, 8, 18), '#3a3632', [1.3, 1.15, -.07]); churchDoor = new T.Group(); const m = new T.Mesh(g.geo(), PROP); m.castShadow = m.receiveShadow = true; churchDoor.add(m); churchDoor.position.set(X - .75, 0, Z + 6.1); scene.add(churchDoor)
  }
  // η πόρτα απ’ έξω, στο ξωκλήσι του Κοιμητηρίου
  for (const q of [-1, 1]) { const g = build().kind(WOOD), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.5, 0); s.lineTo(.5, 2.2); s.absarc(.5, 1.7, .5, PI / 2, PI, false); s.lineTo(0, 0); const e = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false, curveSegments: 10 }); g(e, '#4a2f1c'); for (const u of [.16, .33]) g(Box(.02, 1.9, .085), '#2a1a10', [u, .97, .035]); g.kind(METAL); for (const y of [.4, 1.5]) g(Box(.44, .06, .1), '#2f2d2a', [.24, y, .035]); g(new T.TorusGeometry(.06, .014, 6, 14), '#3a3632', [.42, 1, .1]); const p = new T.Group(), m = new T.Mesh(g.geo(), PROP); m.scale.x = q < 0 ? 1 : -1; m.castShadow = m.receiveShadow = true; p.add(m); p.position.set(-16.2 + q * .5, 0, -93 + 2.6); scene.add(p); gate2.push({ p, q }) }
  { const g = new T.Mesh(new T.PlaneGeometry(.94, 2.0), new T.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); g.position.set(-16.2, 1.05, -93 + 2.585); scene.add(g); gate2.glow = g; }
}
/* ---------- νύχτα στα νησάκια: οι νεκροί ξαναβγαίνουν, για εμπειρία και λάφυρα ---------- */
// Μόνο νύχτα, και μόνο αφού ακουστεί η πρόσκληση του Παπαρρηγόπουλου. Κάθε νησάκι γεμίζει μία φορά σε κάθε ταξίδι. Τα καντήλια μένουν αναμμένα
const nightHunt = () => !!night && churchUnlocked() && !!FILO.filikiInvitationReceived;
const nightLevel = () => place === 'isles' && lit[region] && region && nightHunt() ? clamp((P.lv - 3) * .1, 0, 3) : 0; // δυναμώνουν μαζί σου, και δίνουν ανάλογη εμπειρία
const nightLeft = () => [1, 2, 3].filter(k => !(wave[k] && wave[k].done)).length;
const nightGoal = () => isFilikos() && nightHunt() ? (nightLeft() ? `Νύχτα στα νησάκια: ${3 - nightLeft()} από 3 ησύχασαν` : 'Ησύχασαν. Ο βαρκάρης περιμένει στη βάρκα') : '';
function nightQuiet(k) { const c = candles[k]; sfx.bell(); decal(3, c.x, c.z, 0, 10, 10, 1.1, '#ffb050'); P.hp = Math.min(S.hp, P.hp + S.hp * .5); if (nightLeft()) { const c2 = 12 + P.lv * 3; P.gold += c2; num(P.x, 2.6, P.z, '+' + c2 + ' γρόσια', '#d9b45a', 18, 1.6) } else drop(P.x, P.z, item(P.lv + 1, Math.max(2, rollR(.05)))); toast('Ησύχασαν για απόψε', nightLeft() ? '' : 'Θα ξαναβγούν όταν γυρίσεις νύχτα'); goal(); save() }

/* ---------- η πόρτα που ανοίγει ---------- */
let doorAt = 0, doorK = 0, inDoorK = 0, inDoorGo = 0; // doorAt: πότε ξεκινά να ανοίγει (χρόνος παιχνιδιού)
const farBell = () => at({ x: -16, z: -93 }, () => { for (let i = 0; i < 3; i++) for (const [k, v] of [[1, .3], [2.02, .13], [2.74, .1], [4.1, .04]]) tn(147 * k, 146 * k, 4, v, 'sine', i * 1.5) });
const creak = (o, v = 1) => at(o, () => { for (let i = 0; i < 9; i++) { const f = rnd(260, 520); tn(f, f * rnd(.75, 1.35), rnd(.12, .3), .05 * v, 'sawtooth', i * .16 + rnd(.06)) } nz(1.7, 420, 5, .22 * v, 240) });
function churchOpens() { // μόλις ανάψει το τρίτο καντήλι, όποιο κι αν είναι
  duck = .12; duckT = 8; doorAt = time + 3.4; toast('Τα τρία καντήλια άναψαν'); later(1.1, farBell); later(3.4, () => creak(CHURCH.door, 1.6)); later(4.6, () => { toast('Η πόρτα της εκκλησίας άνοιξε', 'Μπες στην εκκλησία'); if (!calm) shake = Math.max(shake, .12) })
}
const churchGoal = () => isFilikos() ? (place === 'church' ? 'Αύριο θα έχει δουλειά' : 'Ο βαρκάρης σε γυρίζει στο Μισολόγγι') : FILO.filikiInvitationReceived ? 'Ο Παπαρρηγόπουλος περιμένει την απάντησή σου' : place === 'church' ? 'Πλησίασε τον άνδρα με την κάπα' : 'Μπες στην εκκλησία';
const churchTarget = () => { if (isFilikos() && nightHunt()) for (let k = 1; k < 4; k++) if (!(wave[k] && wave[k].done)) return { x: ISL[k].x, z: ISL[k].z, k }; if (!isFilikos()) return { ...CHURCH.door, k: 3 }; const b = NPCS.find(n => n.place === 'isles'); return { x: b.x, z: b.z, k: 0 } };
let cameHunting = false; function goChurch() { cameHunting = nightHunt(); enter('church', CHURCH.x, CHURCH.z + 4.7, PI); inDoorK = inDoorGo = FILO.paparrigopoulosMet ? 1 : 0; churchTried = 0; toast('Η εκκλησία', FILO.paparrigopoulosMet ? '' : 'Κάποιος είναι ήδη μέσα') }
function leaveChurch() { const w = wave; enter('isles', CHURCH.door.x + .2, CHURCH.door.z + .6, 0); region = 3; wave = cameHunting ? w : { 1: { done: 1 }, 2: { done: 1 }, 3: { done: 1 } }; goal(); save() }
SPOTS.push({ place: 'isles', ...CHURCH.door, name: 'Εκκλησία', mark: () => churchUnlocked() && !isFilikos() ? '!' : '', talk: n => { if (!churchUnlocked()) return say(n, 'Η πόρτα της εκκλησίας είναι κλειδωμένη.', [['Εντάξει', bye]]); fadeTo(goChurch) } }, { place: 'church', ...CHURCH.exit, name: 'Η πόρτα', talk: () => { creak(CHURCH.exit, .6); fadeTo(leaveChurch) } });

/* ---------- Ιωάννης Παπαρρηγόπουλος ---------- */
const PAPA = { n: 'Ιωάννης Παπαρρηγόπουλος', u: 'Άγνωστος' }, HOME = [CHURCH.x + 2.35, CHURCH.z + .1]; let churchTried = 0;
const FILIKOS = npc('p', ...HOME, -1.75, PAPA.u, n => meet(), { place: 'church', id: 'paparrigopoulos', near: 3, mark: () => isFilikos() ? (askLeft().length ? '?' : '') : FILO.filikiInvitationReceived ? '?' : '!', pose(J, t, n) {
  const w = n.w7 || 0, s = Math.sin(t * 9) * w, c = cine, win2 = n.win = lerp(n.win || 0, c && c.look === 'window' ? 1 : 0, .06), door = n.door = lerp(n.door || 0, c && c.look === 'door' ? 1 : 0, .1), nod = n.nod = Math.max(0, (n.nod || 0) - .02), low = n.low = lerp(n.low || 0, c && c.look === 'letter' ? 1 : 0, .08);
  J.lL.rotation.x = s * .5; J.lR.rotation.x = -s * .5; J.body.rotation.set(.02 + Math.sin(t * 1.1) * .01 + .05 * low, s * .06, 0); J.head.rotation.set(Math.sin(nod * PI) * .22 + .34 * low, win2 * .75 - door * .75 + Math.sin(t * .33) * .07, 0);
  J.aR.rotation.set(-.12 + s * .4, 0, -.2); J.eR.rotation.set(-.35, 0, .25); J.aL.rotation.set(-.12 - s * .4, 0, .2); J.eL.rotation.set(-.35, 0, -.25);
  const g = c && c.gest ? .5 + .5 * Math.sin(t * 1.7) : 0; n.g7 = lerp(n.g7 || 0, g, .08); J.aR.rotation.x -= .45 * n.g7; J.eR.rotation.x -= .75 * n.g7;
  J.letter.visible = !!(c && c.letter); if (J.letter.visible) { hand(J, 'R', [-.08, 1.27, .34], .5); hand(J, 'L', [.1, 1.25, .33], -.5) } if (c && c.give) hand(J, 'R', c.give, .45); if (c && c.touch) hand(J, 'R', lerp3([-.2, 1.1, .2], [-.02, 1.37, .56], c.touch), .6)
} });
{ const f = build().kind(CLOTH); f(Box(.24, .008, .17), '#dccfa4', [0, 0, 0]); f(Box(.24, .006, .004), '#a8966a', [0, .006, .02]); f.kind(LEATHER); f(Cyl(.026, .028, .01, 14), '#8a1a1e', [.06, .008, .03]); const m = new T.Mesh(f.geo(), PROP); m.position.set(.0, .30, .37); m.rotation.x = .55; FILIKOS.r.J.body.add(m); FILIKOS.r.J.letter = m; m.visible = false }
const papaName = () => { FILIKOS.name = FILO.paparrigopoulosMet ? PAPA.n : PAPA.u; delete $('#act').dataset.n };

/* χέρι που φτάνει σε σημείο: ώμος και αγκώνας λύνονται από την απόσταση. Στόχος στις συντεταγμένες του μοντέλου */
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), hv1 = new T.Vector3(), hv2 = new T.Vector3(), hq = new T.Quaternion();
function hand(J, s, p, twist = 0) { const A = J['a' + s], E2 = J['e' + s], a = .29, b = .3; hv1.set(p[0], p[1] - J.hip.position.y, p[2]).sub(A.position); const d = clamp(hv1.length(), .12, a + b - .01), th = PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); hv2.set(0, -a - b * Math.cos(th), b * Math.sin(th)).normalize(); hv1.normalize(); A.quaternion.setFromUnitVectors(hv2, hv1); A.quaternion.premultiply(hq.setFromAxisAngle(hv1, twist)); E2.rotation.set(-th, 0, 0) }

/* ---------- το κερί της μύησης ---------- */
const KERI = (() => { const f = build().kind(BONE); f(Cyl(.013, .015, .3, 10), '#dcc88f', [0, .02, 0]); f.kind(CLOTH); f(Cyl(.032, .02, .03, 12), '#c9bd9c', [0, -.08, 0]); const g = new T.Group(), m = new T.Mesh(f.geo(), PROP); m.castShadow = true; g.add(m); g.visible = false; scene.add(g); const fl = flame(0, 0, 0, .17); fl.visible = false; return { g, fl, on: false } })();
function holdCandle(who) { // στο χέρι που το κρατά, πάντα όρθιο
  const J = who.r ? who.r.J : who.J, root = who.r ? who.r.g : who.g; root.updateMatrixWorld(true); hv1.set(0, -.33, .03); J[who.r ? 'eR' : 'eL'].localToWorld(hv1); KERI.g.visible = true; KERI.g.position.copy(hv1); KERI.fl.position.set(hv1.x, hv1.y + .165, hv1.z); KERI.fl.visible = KERI.on; if (KERI.on) { bossL.color.set('#ffb25a'); bossL.position.set(hv1.x, hv1.y + .45, hv1.z + .1); bossL.intensity = 1.15 + Math.sin(time * 13) * .07 + Math.sin(time * 7.3) * .06 }
}
const dropCandle = () => { KERI.g.visible = KERI.fl.visible = KERI.on = false; bossL.intensity = 0 };

/* ---------- σκηνή: ο κόσμος ζει όσο διαβάζεις ---------- */
const skipB = document.createElement('button'); skipB.id = 'skip'; skipB.textContent = 'Προσπέρασε'; skipB.hidden = true; document.body.append(skipB); skipB.onclick = () => cine && cine.skip && cine.skip();
function startCine(o) {
  const n = FILIKOS; talking = n; paused = true; mouse.down = mouse.right = hitHold = false; for (const k in key) key[k] = false; P.atk = P.dash = 0; P.mv = 0; toast.t && $('#toast').classList.remove('on');
  cine = Object.assign({ vol: .3, t: 0, hx: P.x, hz: P.z, ha: Math.atan2(n.x - P.x, n.z - P.z), nx: n.x, nz: n.z, na: null, step(dt) {
    const c = cine; c.t += dt; const mv = (o2, x, z, sp) => { const dx = x - o2.x, dz = z - o2.z, d = hyp(dx, dz); if (d < .05) return 0; const s = Math.min(d, sp * dt); o2.x += dx / d * s; o2.z += dz / d * s; return Math.atan2(dx, dz) || .001 };
    const h = mv(P, c.hx, c.hz, 2.3), m = mv(n, c.nx, c.nz, 1.25); P.a += adiff(P.a, h || c.ha) * Math.min(1, dt * 7); P.mv = lerp(P.mv, h ? .55 : 0, Math.min(1, dt * 9)); P.walk += dt * 9 * P.mv; n.w7 = lerp(n.w7 || 0, m ? 1 : 0, Math.min(1, dt * 7)); n.a0 = m || (c.na === null ? Math.atan2(P.x - n.x, P.z - n.z) : c.na); if (c.busy) n.near = .01; else n.near = 3;
    const J = hero.J, w = Math.sin(P.walk) * P.mv, br = Math.sin(time * 2) * .012; hero.g.position.set(P.x, Math.abs(Math.cos(P.walk)) * .05 * P.mv, P.z); hero.g.rotation.set(0, P.a, 0); J.lL.rotation.x = w * .85; J.lR.rotation.x = -w * .85; J.hip.rotation.x = 0; J.body.scale.y = 1 + br; J.body.rotation.set(c.bow ? .1 : 0, w * .1, 0); J.head.rotation.set(c.bow ? .3 : 0, 0, 0); J.aR.rotation.set(-.1 - w * .5, 0, -.16); J.aL.rotation.set(-.1 + w * .5, 0, .16); J.cape.rotation.x = .1 + P.mv * .3; flex(hero, time); J.blade.visible = false; J.pistol.visible = false;
    if (c.candle === 'hero') hand(J, 'L', [.17, 1.2, .33], -.35); if (c.cross) hand(J, 'R', crossAt(c.cross), .5); if (c.candle) holdCandle(c.candle === 'hero' ? hero : n);
    if (c.sound !== undefined && (c.sound -= dt) < 0) { c.sound = rnd(.08, .4); nz(rnd(.02, .06), rnd(1500, 3800), 2, rnd(.03, .1), 900); if (rnd() < .06) nz(3.2, 260, .6, .14, 520) }
    if (c.wait !== undefined && (c.wait -= dt) <= 0) { const f = c.then; c.wait = undefined; f && f() } if (rnd() < .2) spark(CHURCH.x + rnd(-3.5, 1), rnd(.4, 2.6), CHURCH.z + rnd(-2, 4), 1, '#b8c8e0', { v: .06, up: .05, g: 0, l: 3, s: .03, k: .5 })
  } }, o); skipB.hidden = !cine.skip
}
function endCine() { if (!cine) return; cine = null; dropCandle(); skipB.hidden = true; hero.J.blade.visible = true; FILIKOS.near = 3; FILIKOS.w7 = 0; [FILIKOS.x, FILIKOS.z] = HOME; FILIKOS.a0 = -1.75; FILIKOS.nod = 0; const c = FILIKOS.col; if (c) { c.x = HOME[0]; c.z = HOME[1] } if (hyp(P.x - HOME[0], P.z - HOME[1]) < 1) clampPos(P, P.r) }
{ const old = bye; bye = () => { if (cine && cine.ritual) return cine.skip(); endCine(); old() } } // Escape: στη συζήτηση φεύγεις, στην τελετή την προσπερνάς
const after = (s, f) => { if (cine) { cine.wait = s; cine.then = f } };
// τρεις δακτύλους στο μέτωπο, στην κοιλιά, στον δεξιό και στον αριστερό ώμο
const CROSS = [[-.12, 1.2, .26], [-.02, 1.74, .15], [-.02, 1.74, .15], [0, 1.1, .24], [0, 1.1, .24], [-.15, 1.4, .17], [-.15, 1.4, .17], [.14, 1.4, .2], [.14, 1.4, .2], [-.12, 1.2, .26]], crossAt = t => { const u = clamp(t, 0, .999) * (CROSS.length - 1), i = u | 0, k = u - i; return lerp3(CROSS[i], CROSS[i + 1], k * k * (3 - 2 * k)) };

/* ---------- οι απαντήσεις του ήρωα ---------- */
// Κάθε απάντηση δυναμώνει μόνιμα ένα χάρισμα: a επίθεση, d άμυνα, s ταχύτητα. Λάθος απάντηση δεν υπάρχει. FILO.answers: ένα γράμμα ανά ερώτηση, «-» όσο δεν απαντήθηκε
const GIFT = { a: { n: 'επίθεση', by: 4 }, d: { n: 'άμυνα', by: 4 }, s: { n: 'ταχύτητα', by: 3 } };
const ASK = [ // q: πώς το ρωτά όταν η κουβέντα έμεινε στη μέση. o: [χάρισμα, απάντηση, τι σου λέει εκείνος]
  { q: 'Περίμενα να δω περισσότερο κόσμο να γυρίζει μαζί σου από τα νησάκια. Πώς και πήγες μόνος;', o: [['a', 'Μου έφτανε το γιαταγάνι μου.', 'Το είδα. Κι οι πεθαμένοι το είδαν, απ’ ό,τι φαίνεται.'], ['d', 'Δεν ήθελα να πάρω κανέναν στον λαιμό μου.', 'Βαριά κουβέντα. Λίγοι τη λένε προτού γίνει το κακό.'], ['s', 'Ο ένας κάνει λιγότερο θόρυβο από τους δέκα.', 'Σωστά. Εγώ πάντως, αν δεν κοίταζα απ’ το παράθυρο, δε θα σε έπαιρνα είδηση.']] },
  { q: 'Πώς σου φαίνεται το Μεσολόγγι τελευταία;', o: [['s', 'Όλοι κοιτούν πίσω τους όταν περπατούν.', 'Κι εσύ το πρόσεξες, γιατί κοιτάζεις κι εσύ. Καλή συνήθεια. Κράτησέ την.'], ['d', 'Ήσυχο. Πιο ήσυχο απ’ όσο πρέπει.', 'Έτσι μου φάνηκε κι εμένα. Όταν σωπαίνουν οι ψαράδες, κάτι έχουν δει.'], ['a', 'Σαν καζάνι που βράζει με κλειστό καπάκι.', 'Ωραία το είπες. Κι εμείς ψάχνουμε ποιος θα σηκώσει το καπάκι.']] },
  { q: 'Εσύ έχεις ρίξει ποτέ σε λύκο;', o: [['a', 'Μία φορά. Δε χρειάστηκε δεύτερη.', 'Τότε θα σε συμπαθήσουν οι τσοπάνηδες. Θα τους γλιτώσεις μπαρούτι.'], ['d', 'Κάθισα στη στάνη όλη νύχτα. Δεν πλησίασε.', 'Κι αυτό νίκη είναι. Και τα πρόβατα θα συμφωνούσαν.'], ['s', 'Έτρεξα. Ο λύκος ακόμα με ψάχνει.', 'Χα! Ο πρώτος που μου το λέει στα ίσια. Οι άλλοι ορκίζονται πως έτρεχε ο λύκος.']] },
  { q: 'Εσύ που τους είδες από κοντά, τι έκανες όταν σηκώθηκε μπροστά σου ο πρώτος;', o: [['d', 'Στύλωσα τα πόδια μου και τον περίμενα.', 'Πολλοί θα είχαν πέσει στη λιμνοθάλασσα. Κι ας μην ήξεραν κολύμπι.'], ['a', 'Χτύπησα προτού προλάβει να σταθεί.', 'Καλά έκανες. Σε κάτι τέτοια, όποιος το σκέφτεται πολύ δε γυρίζει να το πει.'], ['s', 'Έκανα στο πλάι κι έπεσε μόνος του.', 'Να που οι πεθαμένοι έχουν κι ένα ελάττωμα. Δεν είναι ευκίνητοι.']] },
  { q: 'Ποιος θα τολμήσει να ταξιδέψει τη νύχτα, με όλα αυτά που βγαίνουν;', o: [['s', 'Εγώ. Ξέρω πού πατάω και στα σκοτεινά.', 'Το κατάλαβα από τα τσαρούχια σου. Γεμάτα λάσπη, κι όμως στέκεσαι όρθιος.'], ['a', 'Όποιος τους κάνει να φοβούνται εκείνοι τη νύχτα.', 'Μακάρι να το άκουγαν αυτό στα Γιάννενα. Θα έκλειναν τα παράθυρα.'], ['d', 'Όποιος έχει κάποιον δίπλα του να τον φυλάει.', 'Αυτό ακριβώς μας λείπει. Κάποιος να στέκεται δίπλα στους άλλους.']] },
  { q: 'Εσύ, αν σε σταματούσαν στον δρόμο με το γράμμα στον κόρφο, τι θα έκανες;', o: [['d', 'Δε θα έβγαζα λέξη. Ό,τι κι αν μου έκαναν.', 'Εύχομαι να μη χρειαστεί ποτέ να το αποδείξεις.'], ['s', 'Θα το είχα φάει προτού με ψάξουν.', 'Το έχω κάνει. Σου συστήνω να ζητάς λεπτό χαρτί.'], ['a', 'Ας το ζητούσαν πρώτα από το γιαταγάνι μου.', 'Φοβάμαι πως θα το ζητούσαν. Και σχεδόν τους λυπάμαι.']] },
  { q: 'Ο Ρήγας προσπάθησε να σώσει το παιδί, κι ας ήξερε τι τον περίμενε. Εσύ, στη θέση του;', o: [['d', 'Το ίδιο θα έλεγα. Το παιδί να ζήσει.', 'Αυτό ήθελα να ακούσω. Τα υπόλοιπα μαθαίνονται.'], ['a', 'Θα πουλούσα ακριβά το τομάρι μου.', 'Ακριβά το πούλησε κι εκείνος. Μόνο που πλήρωσε με λόγια, και τα λόγια του ακούγονται ακόμα.'], ['s', 'Θα έψαχνα παράθυρο. Και για τους δυο μας.', 'Αν υπήρχε παράθυρο, θα ήθελα να είσαι εκεί να το βρεις.']] }
];
const answered = i => 'ads'.includes(FILO.answers[i] || '-'), askLeft = () => ASK.map((_, i) => i).filter(i => !answered(i)), giftSum = k => [...FILO.answers].filter(c => c === k).length * GIFT[k].by;
function virtues() { S.dmg *= 1 + giftSum('a') / 100; S.def = 1 - giftSum('d') / 100; S.ms *= 1 + giftSum('s') / 100; S.as *= 1 + giftSum('s') / 100 }
{ const old = stats; stats = () => { old(); virtues(); P.hp = Math.min(P.hp, S.hp) } } stats();
const virtueText = () => FILO.answers.replace(/-/g, '') ? '<br>Από τις απαντήσεις σου: ' + 'ads'.split('').filter(giftSum).map(k => `${GIFT[k].n} <b>+${giftSum(k)}%</b>`).join(', ') : '';
function answer(i, k, reply, next) {
  if (!answered(i)) { const a = FILO.answers.padEnd(ASK.length, '-').split(''); a[i] = k; FILO.answers = a.join(''); stats(); save(); sfx.get(); spark(P.x, 1.2, P.z, 14, { a: '#ff8a5a', d: '#8fc2ff', s: '#b8f0a0' }[k], { v: .8, up: 1.4, g: -.3, l: 1.1, k: .8 }) }
  S9({ gest: 1 })(); FILIKOS.nod = 1; say(FILIKOS, reply, [['Συνέχισε', next]]); const b = document.createElement('p'); b.className = 'gift7 ' + k; b.textContent = `+${GIFT[k].by}% ${GIFT[k].n}`; talk.children[1].after(b)
}
const askOpts = (i, next) => ASK[i].o.map(([k, t, re]) => [t, () => answer(i, k, re, next)]);
const askPage = (i, t, f, wait) => ({ t, f, wait, ask: i });
// όσα δεν πρόλαβε να ρωτήσει: παλιό παιχνίδι, ή κουβέντα που έμεινε στη μέση
function askRest(first, end) { run9([page(first, S9({ gest: 1 })), ...askLeft().map(i => askPage(i, ASK[i].q, S9({})))], end) }

/* ---------- οι διάλογοι ---------- */
const S9 = o => () => Object.assign(cine, { look: '', gest: 0, letter: 0 }, o), page = (t, f, wait) => ({ t, f, wait });
const TALK = () => [
  page('Κλείσε την πόρτα, σε παρακαλώ. Κάνει ρεύμα εδώ μέσα.', S9({ look: 'door' })),
  page('Εσύ άναψες τα καντήλια, έτσι;\n\nΣε είδα απ’ το παράθυρο όταν πέρασες στο δεύτερο νησάκι.\n\nΕίχα αρχίσει να πιστεύω πως δε θα κατάφερνε κανείς να φτάσει και στα τρία.', () => { S9({ gest: 1 })(); inDoorGo = 1; creak(CHURCH.exit, .7) }, 1.7),
  askPage(0, 'Για να σου πω την αλήθεια, περίμενα να δω περισσότερο κόσμο να γυρίζει μαζί σου.', S9({}), 1.1),
  page('Κάθισε λίγο, αν θέλεις. Έχουμε κάμποσα να πούμε.', S9({ gest: 1 })),
  page('Με λένε Ιωάννη Παπαρρηγόπουλο. Έρχομαι από την Πάτρα. Πέρασα απέναντι πριν από λίγες ημέρες για να συναντήσω ορισμένους ανθρώπους του Ζυγού.', S9({})),
  ...(scribeDown() ? [
    page('Έμαθα και για την αλαταποθήκη.\n\nΟ Γραφιάς μάς είχε κάνει μεγάλη ζημιά. Ήξερε ποιος περνούσε, τι κουβαλούσε και σε ποιον το πήγαινε.\n\nΤρεις φορές αλλάξαμε άνθρωπο για να περάσουμε ένα γράμμα στην Πάτρα.\n\nΤώρα τουλάχιστον θα μπορούμε να ανασάνουμε λίγο.', () => { S9({ gest: 1 })(); metHim() })
  ] : [page('Κι αν χρειαστεί να περάσεις από την αλαταποθήκη, πρόσεχε τον Γραφιά.\n\nΦαίνεται άνθρωπος που ασχολείται μονάχα με τα κατάστιχά του. Ξέρει όμως περισσότερα απ’ όσα θα έπρεπε.', () => { S9({ gest: 1 })(); metHim() })]),
  // το Μισολόγγι μυρίζει μπαρούτι
  askPage(1, 'Πώς σου φαίνεται το Μεσολόγγι τελευταία;', S9({})),
  page('Τα καΐκια πηγαινοέρχονται, οι ψαράδες απλώνουν τα δίχτυα τους, οι έμποροι παζαρεύουν το αλάτι τους.\n\nΚι όμως, ο τόπος μυρίζει μπαρούτι.', S9({ look: 'window' })),
  page('Από την Πάτρα μέχρι εδώ, όπου σταθώ κι όπου βρεθώ, ακούω τα ίδια πράγματα.\n\nΟ ένας ψάχνει μολύβι, ο άλλος μπαρούτι, ο τρίτος θέλει να του φτιάξουν το καριοφίλι που είχε κρεμασμένο είκοσι χρόνια στον τοίχο.', S9({ gest: 1 })),
  page('Ένας σιδεράς που γνωρίζω δουλεύει πια μονάχα τη νύχτα. Η γυναίκα του κοντεύει να πιστέψει πως έχει βρει άλλη.', S9({})),
  askPage(2, 'Κι οι τσοπάνηδες άρχισαν ξαφνικά να παραπονιούνται για τους λύκους.\n\nΡίχνουν δυο τουφεκιές το βράδυ και την άλλη μέρα κατεβαίνουν στο παζάρι να αγοράσουν κι άλλο μπαρούτι.\n\nΠολλοί λύκοι μαζεύτηκαν φέτος, βλέπεις.\n\nΕσύ έχεις ρίξει ποτέ σε λύκο;', () => { S9({ gest: 1 })(); FILIKOS.nod = 1 }),
  page('Ετοιμάζεται μεγάλο πράγμα. Κι αυτή τη φορά υπάρχουν άνθρωποι που φροντίζουν να σηκωθούμε όλοι μαζί.', S9({})),
  // οι σκοτεινές δυνάμεις
  page('Υπάρχει όμως και κάτι άλλο. Κάτι που μέχρι πριν από λίγους μήνες δυσκολευόμουν κι εγώ να πιστέψω.', S9({})),
  page('Θα έχεις ακούσει τις ιστορίες που λένε οι γυναίκες για τις λάμιες. Για τους πεθαμένους που σηκώνονται από τα μνήματα και γυρίζουν στα σπίτια τους.', S9({ gest: 1 })),
  page('Κι εγώ με τέτοιες ιστορίες μεγάλωσα.', S9({})),
  page('Ώσπου ένας δικός μας άνθρωπος από το Αιτωλικό γύρισε με το χέρι του σακατεμένο. Τον είχαν σταματήσει τρεις άνδρες στον δρόμο.', S9({ gest: 1 })),
  page('Τον έναν τον γνώριζε καλά.\n\nΉταν ο αδελφός της γυναίκας του.\n\nΕίχε πεθάνει πριν από έξι μήνες. Ο ίδιος τον είχε κουβαλήσει στον ώμο του μέχρι το νεκροταφείο.', S9({})),
  page('Στην αρχή νόμισα πως είχε χάσει τα λογικά του.\n\nΎστερα ήρθαν κι άλλοι. Από διαφορετικά χωριά. Άνθρωποι που δεν είχαν συναντηθεί ποτέ μεταξύ τους.', S9({ gest: 1 }), 1.2),
  askPage(3, ASK[3].q, S9({})),
  page('Πριν από δεκαπέντε μέρες έπεσε στα χέρια μας αυτό εδώ.\n\nΕίναι διαταγή ενός Οθωμανού αξιωματούχου προς τη φρουρά της περιοχής. Αναφέρει χρήματα, ζώα και προμήθειες για κάποιους ανθρώπους που έφεραν από τα Γιάννενα.', () => { S9({ letter: 1, look: 'letter' })(); nz(.3, 2600, .8, .2, 1200) }),
  page('Αυτοί οι άνθρωποι ανοίγουν τάφους. Μαζεύουν οστά. Πληρώνουν χωρικούς για να τους οδηγήσουν σε παλιά ξωκλήσια και σπηλιές.', S9({ letter: 1, look: 'letter' })),
  page('Οι πασάδες έχουν καταλάβει πως κάτι ετοιμάζεται. Φοβούνται πως δε θα τους φτάσουν οι στρατιώτες τους για να κρατήσουν τον τόπο.', S9({ letter: 1 })),
  page('Κι έτσι επιστράτευσαν ό,τι σκοτεινό βρήκαν.', S9({ letter: 1 })),
  askPage(4, 'Σκέψου το λιγάκι. Ποιος θα τολμήσει να ταξιδέψει τη νύχτα; Ποιος θα μεταφέρει γράμματα; Ποιος θα ανέβει στο βουνό να συναντήσει τους καπεταναίους;', S9({ letter: 1 })),
  page('Αρκεί να φοβηθεί ο κόσμος να βγει από το σπίτι του και μας έχουν διαλύσει προτού ακόμη ξεκινήσουμε.', S9({ letter: 1, look: 'letter' })),
  // η Φιλική Εταιρεία
  page('Θα σου εμπιστευτώ τώρα κάτι που μπορεί να στοιχίσει τη ζωή σε πολλούς ανθρώπους.', S9({ letter: 1 })),
  page('Πριν από πέντε χρόνια, στην Οδησσό, τρεις Έλληνες έβαλαν μπροστά μια υπόθεση που σήμερα έχει απλωθεί από τη Ρωσία μέχρι τα νησιά μας.\n\nΟ Σκουφάς, ο Τσακάλωφ κι ο Ξάνθος.', S9({ letter: 1 })),
  page('Την ονόμασαν Φιλική Εταιρεία.', S9({ letter: 1 })),
  page('Ανάμεσά μας θα βρεις εμπόρους, καραβοκύρηδες, παπάδες, αρματολούς, ανθρώπους με περιουσίες κι άλλους που δεν έχουν δεύτερο πουκάμισο να φορέσουν.', S9({ letter: 1 })),
  page('Ο καθένας προσφέρει ό,τι μπορεί.\n\nΆλλος χρήματα. Άλλος το καράβι του. Άλλος ένα δωμάτιο όπου μπορούν να συναντηθούν τέσσερις άνθρωποι χωρίς να τους δει κανείς.', S9({ letter: 1 })),
  page('Κάποτε χρειάζεται μονάχα ένας άνθρωπος που να μπορεί να περάσει ένα γράμμα από τη μια μεριά του βουνού στην άλλη.', S9({ letter: 1, look: 'letter' })),
  page('Και πίστεψέ με, έχω γνωρίσει ανθρώπους που θα προτιμούσαν να τα βάλουν με δέκα ένοπλους παρά να κουβαλήσουν ένα τέτοιο γράμμα.', S9({ letter: 1 })),
  askPage(5, ASK[5].q, S9({ letter: 1, look: 'letter' })),
  // η ιστορία του Ρήγα
  page('Θα έχεις ακουστά τον Ρήγα.', S9({ letter: 1 })),
  page('Έστειλε κάποτε στην Τεργέστη δώδεκα κιβώτια με τυπωμένα χαρτιά. Ο άνθρωπος που έπρεπε να τα παραλάβει έλειπε.\n\nΤα γράμματα έπεσαν στα χέρια του συνεταίρου του. Εκείνος πήγε και τα φανέρωσε στις αρχές.', S9({ letter: 1 })),
  page('Ξέρεις πώς τελείωσε εκείνη η ιστορία.', S9({ letter: 1, look: 'letter' })),
  page('Μαζί με τον Ρήγα ήταν κι ένα νεαρό παιδί, ο Χριστόφορος Περραιβός.\n\nΌταν τους έπιασαν, ο Ρήγας είπε πως το παιδί δεν είχε καμία σχέση με την υπόθεση. Πως ταξίδευε για την Πάδοβα να σπουδάσει γιατρός.', S9({ letter: 1 })),
  askPage(6, 'Προσπάθησε να τον σώσει, την ώρα που ήξερε πολύ καλά τι περίμενε τον ίδιο.\n\nΕσύ, στη θέση του;', S9({ letter: 1 })),
  page('Γι’ αυτό προσέχουμε σε ποιον μιλάμε.\n\nΈνα όνομα να σου ξεφύγει πάνω στο κρασί, μπορεί να κλείσεις πέντε σπίτια.', () => { S9({})(); nz(.3, 2200, .8, .2, 900) }, .8),
  // η πρόσκληση
  page('Τους ανθρώπους του Ζυγού τους γνωρίζω. Ξέρω τι μπορούν να κάνουν οι αρματολοί και τι μπορούν να κάνουν οι κλέφτες όταν αποφασίσουν να συνεργαστούν.', S9({ gest: 1 })),
  page('Εκείνο που μου λείπει είναι άνθρωποι που να μπορούν να αντιμετωπίσουν αυτά που συνάντησες στα νησάκια.', S9({})),
  page('Εσύ πήγες εκεί όπου οι περισσότεροι αρνούνται πια να πλησιάσουν.', S9({ gest: 1 })),
  page('Θα σε ήθελα μαζί μας.', S9({})),
  page('Θέλω όμως να το σκεφτείς καλά.\n\nΑν αύριο με συλλάβουν, μπορεί να χρειαστεί να κάνεις πως δε με γνωρίζεις.\n\nΚι αν συλλάβουν εσένα, μπορεί να μην καταφέρουμε να σε βοηθήσουμε.', () => { S9({})(); cine.nx = CHURCH.x - .4; cine.nz = CHURCH.z - 2.6 }, 1.6),
  page('Δε σου υπόσχομαι χρήματα, αξιώματα ή προστασία.', S9({ gest: 1 })),
  page('Σου ζητώ να βοηθήσεις, όσο περνάει από το χέρι σου, να έρθει η μέρα που θα ορίζουμε εμείς τον τόπο μας.', S9({}))
];
function metHim() { if (FILO.paparrigopoulosMet) return; FILO.paparrigopoulosMet = 1; papaName(); save() }
function run9(L, end, hop) { let i = 0; const open = p => p.ask !== undefined && !answered(p.ask); if (hop) cine.skip = () => { do i++; while (i < L.length && !open(L[i])); cine.wait = undefined; i < L.length ? show() : end() }; // η προσπέραση πηγαίνει στην επόμενη ερώτηση
  const show = () => { if (!cine) return; const p = L[i]; p.f && p.f(); const put = () => say(FILIKOS, p.t, open(p) ? askOpts(p.ask, next) : [['Συνέχισε', next]]); if (p.wait) { talk.hidden = true; after(p.wait, put) } else put() }, next = () => { if (!cine) return; ++i < L.length ? show() : end() }; show() }
const CHOICES = () => [['Δώσε τον όρκο', ritual], ['Χρειάζομαι χρόνο', needTime]];
function invite() { metHim(); if (cine) { S9({})(); cine.skip = null; cine.wait = undefined } skipB.hidden = true; inDoorGo = 1; if (!FILO.filikiInvitationReceived) { FILO.filikiInvitationReceived = 1; save() } goal(); say(FILIKOS, 'Λοιπόν; Θέλεις να γίνεις ένας από τους Φιλικούς;', CHOICES()) }
function needTime() { say(FILIKOS, 'Καλά κάνεις.\n\nΚαλύτερα να το σκεφτείς απόψε, παρά να το μετανιώσεις αύριο.\n\nΘα με βρεις εδώ. Κι όσα είπαμε, κράτησέ τα μεταξύ μας.', [['Εντάξει', () => { bye(); goal() }]]) }
function meet() {
  papaName(); if (isFilikos() && askLeft().length) { startCine({}); return askRest('Κάθισε μια στιγμή. Εκείνο το βράδυ μιλούσα μονάχα εγώ, κι εσένα δε σε ρώτησα σχεδόν τίποτα.', () => say(FILIKOS, 'Ωραία. Τώρα ξέρω με ποιον έχω να κάνω.', [['Εντάξει', bye]])) }
  if (isFilikos()) return say(FILIKOS, 'Αύριο θα έχουμε αρκετή δουλειά.', [['Εντάξει', bye]]);
  churchTried = 1; if (FILO.filikiInvitationReceived) { startCine({}); const again = () => { S9({})(); say(FILIKOS, 'Το σκέφτηκες, λοιπόν;', CHOICES()) }; return askLeft().length ? askRest('Γύρισες. Πριν μου απαντήσεις, θέλω να σε ρωτήσω κι εγώ μερικά πράγματα.', again) : again() }
  startCine({ skip: invite }); run9(TALK(), invite, true)
}
/* ---------- η μύηση ---------- */
const OATH = ['Ορκίζομαι ενώπιον του αληθινού Θεού να μείνω μέχρι τέλους πιστός στην Εταιρεία.', 'Να φυλάξω με τη ζωή μου όσα μου εμπιστεύτηκαν.', 'Να μη φανερώσω σε κανέναν τα ονόματα των αδελφών μου, μήτε τα σχέδια και τις πράξεις τους.', 'Να βοηθώ τους αδελφούς μου σε κάθε ανάγκη, όσο το επιτρέπουν οι δυνάμεις μου.', 'Να μην προδώσω την πατρίδα μου για χρήματα, αξιώματα ή από φόβο για τη ζωή μου.', 'Και σ’ εσένα, ιερή και δυστυχισμένη πατρίδα, ορκίζομαι πως θα αφιερώσω ό,τι έχω και ό,τι μπορώ για την ελευθερία σου.'];
function ritual() {
  talk.hidden = true; const X = CHURCH.x, Z = CHURCH.z; Object.assign(cine, { ritual: 1, busy: 1, vol: .03, sound: .2, look: '', gest: 0, letter: 0, hx: X - .98, hz: Z - 1.75, ha: -PI / 2, nx: X - .55, nz: Z - 2.95, na: .1, skip: finish }); skipB.hidden = false;
  after(3, () => { // ανάβει το κερί
    cine.candle = 'npc'; cine.give = [-.18, 1.2, .36]; after(.9, () => { KERI.on = true; nz(.35, 2600, 1, .25, 900); after(1.3, () => { cine.give = [-.1, 1.22, .55]; after(.8, () => { cine.candle = 'hero'; cine.give = null; let k = 0; const one = () => { if (!cine) return; cine.cross = .001; cine.bow = 0; const s = cine.step; let u = 0; cine.step = dt => { u += dt / 2.3; cine.cross = Math.min(.999, u); s(dt); if (u >= 1) { cine.step = s; cine.cross = 0; cine.bow = 1; after(.45, () => ++k < 3 ? one() : speak()) } } }; after(.7, one) }) }) })
  });
  const speak = () => { cine.bow = 1; run9([page('Κράτησε το κερί στο αριστερό σου χέρι.\n\nΆκουσε προσεκτικά τα λόγια που θα σου πω και επανάλαβέ τα από μέσα σου.'), ...OATH.map(t => page(t))], () => { talk.hidden = true; after(1.8, () => { cine.nx = X - .78; cine.nz = Z - 2.52; cine.na = -.2; let u = 0; const s = cine.step; cine.step = dt => { u = Math.min(1, u + dt / 1.1); cine.touch = u; cine.bow = 0; s(dt) }; after(1.5, () => say(FILIKOS, 'Από σήμερα είσαι αδελφός μας.\n\nΚαλώς όρισες στη Φιλική Εταιρεία.', [['Συνέχισε', () => { talk.hidden = true; KERI.on = false; nz(.4, 1800, .7, .2, 300); spark(KERI.g.position.x, KERI.g.position.y + .2, KERI.g.position.z, 14, '#8f8f8c', { v: .15, up: .7, g: -.25, l: 2, k: .3, s: .3 }); after(1.8, finish) }]])) }) }) }
}
function reward() { // μία φορά, ακόμα κι αν η σκηνή προσπεραστεί ή ξαναπαιχτεί
  FILO.filikiMember = 1; if (!FILO.filikiRewardClaimed) { FILO.filikiRewardClaimed = 1; gain(300); nums = [] } ui.bag(); goal(); save()
}
const EMBLEM = (() => { // σταυρός σε στεφάνι, δεκαέξι στύλοι δεμένοι χιαστί με ταινία, δύο λάβαρα ΗΕΑ και ΗΘΣ
  const G9 = '#e0b35a', D9 = '#8d6a2c', leaf = (a, r, s) => `<ellipse cx="${120 + Math.sin(a) * r}" cy="${88 - Math.cos(a) * r}" rx="4.2" ry="10" fill="${G9}" transform="rotate(${a * 180 / PI + s * 62} ${120 + Math.sin(a) * r} ${88 - Math.cos(a) * r})"/>`; let L = ''; for (let i = 0; i < 13; i++) for (const q of [-1, 1]) { const a = q * (PI - .2 - i * .205); L += leaf(a, 57, -q) + leaf(a, 49, q) }
  const flag = (q, t) => `<g transform="translate(120 150) rotate(${q * 34})"><path d="M0 62V-132" stroke="${D9}" stroke-width="4"/><path d="M0 -140l6 10h-12z" fill="${G9}"/><path d="M0 -124h${q * 62}l${-q * 9} 19 ${q * 9} 19H0z" fill="#efe4c6" stroke="${D9}" stroke-width="2"/><text x="${q * 28}" y="-98" text-anchor="middle" font-family="GFS Didot,serif" font-size="21" fill="#27405c">${t}</text></g>`;
  const rods = [-1, 1].map(q => Array.from({ length: 8 }, (_, i) => `<path d="M${120 - q * 62 + i * 5.2 * 1} 178L${120 + q * 44 + i * 5.2 * 1} 236" stroke="${i % 2 ? G9 : D9}" stroke-width="3.4"/>`).join('')).join('');
  return `<svg viewBox="-6 -6 252 258" role="img" aria-label="Έμβλημα της Φιλικής Εταιρείας">${flag(-1, 'ΗΕΑ')}${flag(1, 'ΗΘΣ')}<circle cx="120" cy="88" r="43" fill="#0d1615" stroke="${D9}" stroke-width="2"/>${L}<path d="M114 58h12v22h22v12h-22v26h-12V92H92V80h22z" fill="${G9}"/><g transform="translate(6 0)">${rods}</g><path d="M96 207q28-16 58 0M96 207q28 16 58 0" fill="none" stroke="#a3262c" stroke-width="5"/></svg>`
})();
function finish() {
  if (document.getElementById('seal')) return; talk.hidden = true; if (cine) { cine.wait = undefined; cine.skip = null; cine.cross = 0; cine.candle = ''; cine.touch = 0; cine.bow = 0; cine.sound = undefined; cine.ritual = 1; cine.hx = P.x; cine.hz = P.z } skipB.hidden = true; dropCandle(); reward();
  const d = document.createElement('div'); d.id = 'seal'; d.innerHTML = `<div>${EMBLEM}<small>Αποστολή ολοκληρώθηκε</small><h2>Τα τρία καντήλια</h2><p>Νέα ιδιότητα: Μέλος της Φιλικής Εταιρείας</p><p>Πήρες τη Σφραγίδα της Φιλικής Εταιρείας</p><p>+300 εμπειρία</p><button class="go">Συνέχισε</button></div>`; document.body.append(d); sfx.bell(); const b = d.querySelector('button'); b.focus({ preventScroll: true });
  const go = () => { d.remove(); if (cine) { cine.ritual = 0; cine.busy = 0; cine.vol = .35; cine.na = null } run9([page('Και τώρα, αν θέλεις τη συμβουλή μου, πήγαινε να φας κάτι και να ξεκουραστείς.\n\nΈχεις την όψη ανθρώπου που πέρασε τη νύχτα του πολεμώντας με πεθαμένους.'), page('Αύριο θα έχουμε αρκετή δουλειά.', () => FILIKOS.nod = 1)], () => { bye(); goal(); save() }) }; b.onclick = go; if (cine) cine.skip = go; skipB.hidden = true
}
/* η σφραγίδα: κειμήλιο αποστολής, έξω από τον ντορβά και τα μαγαζιά */
{ const k = document.createElement('div'); k.id = 'kept'; k.hidden = true; k.innerHTML = `${pic('voulokeri')}<span class="r3">Σφραγίδα της Φιλικής Εταιρείας<small>Κειμήλιο. Μέλος της Φιλικής Εταιρείας</small></span>`; $('#stats').after(k); const old = ui.bag; ui.bag = () => { old(); $('#stats').insertAdjacentHTML('beforeend', virtueText()); k.hidden = !isFilikos() } }

/* ---------- κάθε καρέ ---------- */
{
  const old = townWorld; townWorld = (dt, rdt) => {
    old(dt, rdt); const isle = place === 'isles', open = churchUnlocked() && time >= doorAt; doorK = open ? Math.min(1, doorK + rdt / 1.9) : 0; const e = doorK * doorK * (3 - 2 * doorK); for (const { p, q } of gate2) p.rotation.y = -q * -1.95 * e * 1; gate2.glow.material.opacity = e * (.34 + Math.sin(time * 7) * .03); gate2.glow.visible = isle && e > .01;
    if (isle && e > .1 && !cine) { bossL.color.set('#ff9a4a'); bossL.position.set(-16.2, 1.5, -89.6); bossL.intensity = e * 1.1 * clamp((18 - hyp(P.x + 16.2, P.z + 89.6)) / 6, 0, 1) }
    if (place !== 'church') return; inDoorK += clamp(inDoorGo - inDoorK, -rdt / 1.3, rdt / 1.3); churchDoor.rotation.y = -1.75 * (1 - inDoorK); if (!cine && !paused && run && !going && !P.dead) { const d = dist(P, FILIKOS); if (d > 4) churchTried = 0; if (d < 2.9 && !churchTried && !FILO.filikiInvitationReceived) meet() }
  };
  const enter0 = enter; enter = (...a) => { endCine(); bossL.intensity = 0; enter0(...a); papaName() }
  const load0 = extraLoad; extraLoad = s => { load0(s); papaName(); stats() }
}
