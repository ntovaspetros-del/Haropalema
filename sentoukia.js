// Σεντούκια: τα περισσότερα λάφυρα είναι κρυμμένα στον κόσμο και όχι πάνω στους νεκρούς. Ανοίγουν μία φορά. Αποθηκεύονται στο SEN (quests.js).
// Νέο σεντούκι: μια γραμμή στο CHESTS. k: μοναδικό όνομα, δεν αλλάζει ποτέ. x z: σταθερό σημείο, πρέπει να είναι ελεύθερο και με χώρο μπροστά. a: προς τα πού κοιτά.
// g: γρόσια. rar: σπανιότητα αντικειμένου (1 μαγικό, 2 σπάνιο, 3 θρυλικό), slot: είδος. raki: πόσα φλασκιά ρακή, ό,τι δεν χωρά γίνεται γρόσια. zoi: φυλαχτό με ζωή ανά χτύπημα. up: στον όροφο του χανιού
const CHESTS = [
  // στην πόλη
  { k: 'ntapia', place: 'town', x: 284, z: 22.6, a: .2, g: 30, raki: 3 },
  { k: 'alyki', place: 'town', x: 336.8, z: 20.4, a: -.7, rar: 2, slot: 'gun' },
  { k: 'vorras', place: 'town', x: 287.1, z: -29.3, a: .6, rar: 1, slot: 'garb' },
  { k: 'ontas2', place: 'town', up: 3.3, x: KH.x + .4, z: KH.z - 10.75, a: 0, rar: 1, slot: 'blade' },
  // μέσα
  { k: 'scholeio', place: 'school', x: SCHOOL.x + 4.3, z: SCHOOL.z - 3.35, a: -.35, s: .82, raki: 2, zoi: 1 },
  { k: 'katogi2', place: 'cellar', x: 307.7, z: 280.8, a: -.6, rar: 2, slot: 'garb' },
  { k: 'apothiki2', place: 'store', x: 392.3, z: 265.6, a: .7, g: 35 },
  // στα νησάκια, το θρυλικό
  { k: 'koimitiri', place: 'isles', x: 6, z: -101.6, a: -.8, rar: 3, slot: 'charm' },
  // στο αδιέξοδο πάνω στο νερό, πριν από το Βασιλάδι
  { k: 'vskala', place: 'vasiladi', x: 1981.4, z: 473.7, a: .9, g: 30, raki: 2 },
  // στα αδιέξοδα του Ζυγού
  { k: 'zpiges', place: 'zygos', x: ZY.x - 38.6, z: ZY.z + 41.6, a: 1.2, g: 25, raki: 2 },
  { k: 'zmylos', place: 'zygos', x: ZY.x + 61.4, z: ZY.z + 8.6, a: -.3, rar: 2, slot: 'garb' },
  { k: 'zkamini', place: 'zygos', x: ZY.x - 58.6, z: ZY.z - 30.6, a: 1.2, rar: 1, slot: 'charm' },
  { k: 'zvigla', place: 'zygos', x: ZY.x - 67.2, z: ZY.z - 79.6, a: 1.3, rar: 2, slot: 'gun' },
  { k: 'zkastro', place: 'zygos', x: ZY.x + 69.2, z: ZY.z - 53.6, a: -1.2, rar: 2, slot: 'blade' },
  { k: 'zaski', place: 'zygos', x: ZY.x + 57.4, z: ZY.z - 78.4, a: 1, g: 60, raki: 3 }
];
{
  const W1 = '#5a3a20', W2 = '#6b4729', IR = '#3b3a38', GO = '#b0823a', w = .46, d = .29, base = build(), lid = build(), halo = new T.PlaneGeometry(2.6, 2.6).rotateX(-PI / 2);
  base.kind(WOOD); for (const [y, c] of [[.10, W1], [.24, W2], [.37, W1]]) { for (const q of [-1, 1]) { base(Box(w * 2, .132, .045), c, [0, y, q * d]); base(Box(.045, .132, d * 2 - .04), c, [q * (w - .02), y, 0]) } } base(Box(w * 2 - .05, .04, d * 2 - .05), '#241810', [0, .05, 0]);
  base.kind(METAL); for (const x of [-w + .035, -.2, .2, w - .035]) for (const q of [-1, 1]) base(Box(.055, .42, .018), IR, [x, .225, q * (d + .027)]); for (const q of [-1, 1]) { for (const z of [-d + .02, d - .02]) base(Box(.018, .42, .055), IR, [q * (w + .006), .225, z]); base(new T.TorusGeometry(.055, .011, 7, 16, PI), IR, [q * (w + .018), .27, 0], [PI, PI / 2, 0]) } base(Box(w * 2 + .02, .025, .02), GO, [0, .435, d + .024]);
  // καπάκι: γύρω από τον μεντεσέ, πίσω πάνω
  const arc = (r, c, x, l, k) => { lid.kind(k); lid(new T.CylinderGeometry(r, r, l, 22, 1, true, -PI / 2, PI).rotateZ(PI / 2).rotateX(PI), c, [x, 0, d], [0, 0, 0], [1, .82, 1]) }; for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * PI; lid.kind(WOOD); lid(Box(w * 2, .035, .142), i % 2 ? W1 : W2, [0, Math.sin(a) * .235, d - Math.cos(a) * .29], [-(a - PI / 2) * -1, 0, 0]) }
  for (const q of [-1, 1]) lid(new T.CylinderGeometry(.285, .285, .04, 20, 1, false, 0, PI).rotateZ(PI / 2).rotateX(-PI / 2 * 0), W1, [q * (w - .03), 0, d], [q * 0 - PI / 2, 0, 0], [1, 1, .82]);
  lid.kind(METAL); for (const x of [-w + .035, -.2, .2, w - .035]) for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * PI; lid(Box(.055, .02, .115), IR, [x, Math.sin(a) * .258, d - Math.cos(a) * .313], [a - PI / 2, 0, 0]) } lid(Box(.13, .15, .03), GO, [0, -.005, d * 2 + .035]); lid(Sph(.018, 9, 7), '#1a120a', [0, -.01, d * 2 + .052]);
  const gb = base.geo(), gl = lid.geo(), glowM = c => new T.MeshBasicMaterial({ map: puff, color: new T.Color(c), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  for (const c of CHESTS) {
    const g = c.gr = new T.Group(), m = new T.Mesh(gb, PROP), l = new T.Mesh(gl, PROP); m.castShadow = m.receiveShadow = l.castShadow = true; c.lid = new T.Group(); c.lid.position.set(0, .435, -d); c.lid.add(l); c.halo = new T.Mesh(halo, glowM('#ffb84a')); c.halo.position.y = .5; c.halo.renderOrder = 4; g.add(m, c.lid, c.halo); g.position.set(c.x, c.up || 0, c.z); g.rotation.y = c.a; g.scale.setScalar(1.12 * (c.s || 1)); scene.add(g); c.t = 0;
    if (c.up) LANDMARK.rooms.push(g); else COL.push({ x: c.x, z: c.z, r: .52 * (c.s || 1) });
    SPOTS.push({ place: c.place, up: c.up, x: c.x, z: c.z, name: 'Σεντούκι', verb: 'Άνοιξε: ', id: 'chest', on: () => !SEN.includes(c.k), talk: () => openChest(c) })
  }
}
function openChest(c) {
  if (SEN.includes(c.k)) return; let it = null; if (c.rar || c.zoi) { it = c.zoi ? item(P.lv, 1, 'charm') : item(P.lv + (c.rar > 1 ? 1 : 0), c.rar, c.slot); if (c.zoi) it.af[1] = ['loh', 2]; if (P.eq[it.slot] && P.bag.length >= 16) { toast('Ο ντορβάς γέμισε', 'Άδειασε μια θέση και ξαναγύρνα'); return } }
  SEN.push(c.k); P.a = Math.atan2(c.x - P.x, c.z - P.z); c.t = .001; ix('uCh') || creak(c, .5); later(.45, () => { ix('uCo') || sfx.get(); spark(c.x, (c.up || 0) + .7, c.z, 26, '#ffcf70', { v: 1.6, up: 3.4, g: 2, l: 1, s: .14, k: 2 }) });
  const got = []; let ico = 'pougki'; const k = c.raki ? Math.max(0, Math.min(c.raki, TUNE.raki.max - P.raki)) : 0, n = (c.g ? Math.round(c.g * (1 + P.lv * .12)) : 0) + (c.zoi ? (c.raki - k) * 10 : 0); if (k) { P.raki += k; ico = SKILLPIC.raki; got.push(k > 1 ? k + ' φλασκιά ρακή' : 'ένα φλασκί ρακή') } if (n) { P.gold += n; got.push(n + ' γρόσια') }
  if (it) { if (!P.eq[it.slot]) { P.eq[it.slot] = it; stats() } else P.bag.push(it); ico = picOf(it); got.push(it.name); if (c.rar === 3) later(.45, sfx.leg) }
  const f = picMesh(ico); f.position.set(c.x, (c.up || 0) + .7, c.z); f.visible = false; scene.add(f); c.item = f; toast(it ? it.name : 'Βρήκες ' + got[0], [it ? RAR[it.rar] + (P.bag.includes(it) ? ', στον ντορβά σου' : ', το φοράς ήδη') : '', ...(it ? got.slice(0, -1) : got.slice(1))].filter(Boolean).join('. ')); ui.bag(); goal(); save()
}
function chestStep(dt) {
  for (const c of CHESTS) {
    const open = SEN.includes(c.k); if (!c.up) c.gr.visible = c.place === place; if (!open) { c.t = 0; c.lid.rotation.x = 0; c.halo.material.opacity = 0; if (c.place === place && rnd() < .02 && hyp(P.x - c.x, P.z - c.z) < 14) spark(c.x + rnd(-.4, .4), (c.up || 0) + rnd(.4, .75), c.z + rnd(-.2, .3), 1, '#ffd98a', { v: .05, up: .25, g: -.1, l: .9, s: .07, k: 3 }); continue }
    if (c.t === 0) c.t = 9; if (c.t < 9) c.t += dt; const u = Math.min(1, c.t / .55), e = 1 - Math.pow(1 - u, 3); c.lid.rotation.x = -1.95 * e; c.halo.material.opacity = c.t < 2.4 ? .35 * Math.sin(Math.min(1, c.t / 2.4) * PI) : 0;
    if (c.item) { const q = clamp((c.t - .35) / 1.9, 0, 1); c.item.visible = c.t > .35; c.item.position.y = (c.up || 0) + .75 + 1.15 * (1 - Math.pow(1 - Math.min(1, q * 2.2), 3)); c.item.scale.setScalar(q > .85 ? (1 - q) / .15 + .001 : 1); if (q >= 1) { scene.remove(c.item); c.item = null } }
  }
}
{ const old = townWorld; townWorld = (dt, rdt) => { old(dt, rdt); chestStep(rdt) } }
