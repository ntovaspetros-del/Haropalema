// Σεντούκια: τα περισσότερα λάφυρα είναι κρυμμένα στον κόσμο και όχι πάνω στους νεκρούς. Ανοίγουν μία φορά. Αποθηκεύονται στο SEN (quests.js).
// Νέο σεντούκι: μια γραμμή στο CHESTS. k: μοναδικό όνομα, δεν αλλάζει ποτέ. x z: περίπου πού, κάθεται μόνο του στο πιο κοντινό ελεύθερο σημείο. a: προς τα πού κοιτά.
// g: γρόσια. rar: σπανιότητα αντικειμένου (1 μαγικό, 2 σπάνιο, 3 θρυλικό), slot: είδος. raki: γεμίζει τα φλασκιά. up: στον όροφο του χανιού
const CHESTS = [
  { k: 'scholi', place: 'town', x: 262.6, z: -13, a: .5, rar: 1, slot: 'charm' },
  { k: 'pazari', place: 'town', x: 273, z: 17, a: -.4, g: 45 },
  { k: 'alyki', place: 'town', x: 339, z: 23.4, a: -.7, rar: 2, slot: 'gun' },
  { k: 'ntapia', place: 'town', x: 284.6, z: 24.2, a: .2, g: 30, raki: 1 },
  { k: 'vorras', place: 'town', x: 286.4, z: -31.6, a: .6, rar: 1, slot: 'garb' },
  { k: 'palama', place: 'town', x: 338.5, z: -8.6, a: -.5, g: 60 },
  { k: 'ontas1', place: 'town', up: 3.3, x: KH.x - 7.2, z: KH.z - 10.75, a: 0, g: 25 },
  { k: 'ontas2', place: 'town', up: 3.3, x: KH.x + .4, z: KH.z - 10.75, a: 0, rar: 1, slot: 'blade' },
  { k: 'ontas3', place: 'town', up: 3.3, x: KH.x + 8, z: KH.z - 10.75, a: 0, g: 20, raki: 1 },
  { k: 'katogi1', place: 'cellar', x: CEL.x - 5.9, z: CEL.z - 4.2, a: .7, g: 40 },
  { k: 'katogi2', place: 'cellar', x: CEL.x + 7.7, z: CEL.z - 19.2, a: -.6, rar: 2, slot: 'garb' },
  { k: 'apothiki1', place: 'store', x: STO.x + 5.4, z: STO.z - 15.4, a: -.7, g: 35 },
  { k: 'apothiki2', place: 'store', x: STO.x - 8.3, z: STO.z - 34, a: .7, rar: 1, slot: 'gun' },
  { k: 'kalamies', place: 'isles', x: ISL[1].x - 9.5, z: ISL[1].z - 8, a: .6, g: 50 },
  { k: 'nisi2', place: 'isles', x: ISL[2].x + 9.5, z: ISL[2].z - 7, a: -.7, rar: 2, slot: 'blade' },
  { k: 'koimitiri', place: 'isles', x: ISL[3].x + 12, z: ISL[3].z - 9.6, a: -.8, rar: 3, slot: 'charm' },
  { k: 'pelada', place: 'pelada', x: PEL.x + 5.5, z: PEL.z - 5, a: -.6, g: 40, raki: 1 }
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
  // το κοντινότερο ελεύθερο σημείο: ούτε μέσα σε τοίχο, ούτε πάνω σε κάποιον, με χώρο μπροστά για τον ήρωα
  const settle = c => { const was = place; place = c.place; let best = null; for (let r = 0; r < 7 && !best; r += .35) for (let i = 0, n = r ? 12 : 1; i < n && !best; i++) { const x = c.x + Math.sin(i / n * TAU) * r, z = c.z + Math.cos(i / n * TAU) * r, free = (u, v, q) => { const o = { x: u, z: v }; clampPos(o, q); return hyp(o.x - u, o.z - v) < .02 }; if (free(x, z, .6) && free(x + Math.sin(c.a) * 1.15, z + Math.cos(c.a) * 1.15, .5) && ![...NPCS, ...SPOTS].some(n => n.place === c.place && hyp(n.x - x, n.z - z) < 2)) best = [x, z] } place = was; if (best) [c.x, c.z] = best; return !!best };
  for (const c of CHESTS) {
    c.ok = c.up ? true : settle(c); const g = c.gr = new T.Group(), m = new T.Mesh(gb, PROP), l = new T.Mesh(gl, PROP); m.castShadow = m.receiveShadow = l.castShadow = true; c.lid = new T.Group(); c.lid.position.set(0, .435, -d); c.lid.add(l); c.halo = new T.Mesh(halo, glowM('#ffb84a')); c.halo.position.y = .5; c.halo.renderOrder = 4; g.add(m, c.lid, c.halo); g.position.set(c.x, c.up || 0, c.z); g.rotation.y = c.a; g.scale.setScalar(1.12); scene.add(g); c.t = 0;
    if (c.up) LANDMARK.rooms.push(g); else (c.place === 'isles' ? COL : COL).push({ x: c.x, z: c.z, r: .52 });
    SPOTS.push({ place: c.place, up: c.up, x: c.x, z: c.z, name: 'Σεντούκι', verb: 'Άνοιξε: ', id: 'chest', on: () => !SEN.includes(c.k), talk: () => openChest(c) })
  }
}
function openChest(c) {
  if (SEN.includes(c.k)) return; let it = null; if (c.rar) { it = item(P.lv + (c.rar > 1 ? 1 : 0), c.rar, c.slot); if (P.eq[it.slot] && P.bag.length >= 16) { toast('Ο ντορβάς γέμισε', 'Άδειασε μια θέση και ξαναγύρνα'); return } }
  SEN.push(c.k); P.a = Math.atan2(c.x - P.x, c.z - P.z); c.t = .001; creak(c, .5); later(.45, () => { sfx.get(); spark(c.x, (c.up || 0) + .7, c.z, 26, '#ffcf70', { v: 1.6, up: 3.4, g: 2, l: 1, s: .14, k: 2 }) });
  const got = []; let ico = 'pougki'; if (c.g) { const n = Math.round(c.g * (1 + P.lv * .12)); P.gold += n; got.push(n + ' γρόσια') } if (c.raki) { P.raki = TUNE.raki.max; got.push('ρακή ως απάνω') }
  if (it) { if (!P.eq[it.slot]) { P.eq[it.slot] = it; stats() } else P.bag.push(it); ico = picOf(it); got.push(it.name); if (c.rar === 3) later(.45, sfx.leg) }
  const f = picMesh(ico); f.position.set(c.x, (c.up || 0) + .7, c.z); f.visible = false; scene.add(f); c.item = f; toast(it ? it.name : 'Βρήκες ' + got[0], it ? RAR[it.rar] + (P.bag.includes(it) ? ', στον ντορβά σου' : ', το φοράς ήδη') : got.slice(1).join(', ')); ui.bag(); goal(); save()
}
function chestStep(dt) {
  for (const c of CHESTS) {
    const open = SEN.includes(c.k); if (!c.up) c.gr.visible = c.place === place; if (!open) { c.t = 0; c.lid.rotation.x = 0; c.halo.material.opacity = 0; if (c.place === place && rnd() < .02 && hyp(P.x - c.x, P.z - c.z) < 14) spark(c.x + rnd(-.4, .4), (c.up || 0) + rnd(.4, .75), c.z + rnd(-.2, .3), 1, '#ffd98a', { v: .05, up: .25, g: -.1, l: .9, s: .07, k: 3 }); continue }
    if (c.t === 0) c.t = 9; if (c.t < 9) c.t += dt; const u = Math.min(1, c.t / .55), e = 1 - Math.pow(1 - u, 3); c.lid.rotation.x = -1.95 * e; c.halo.material.opacity = c.t < 2.4 ? .35 * Math.sin(Math.min(1, c.t / 2.4) * PI) : 0;
    if (c.item) { const q = clamp((c.t - .35) / 1.9, 0, 1); c.item.visible = c.t > .35; c.item.position.y = (c.up || 0) + .75 + 1.15 * (1 - Math.pow(1 - Math.min(1, q * 2.2), 3)); c.item.scale.setScalar(q > .85 ? (1 - q) / .15 + .001 : 1); if (q >= 1) { scene.remove(c.item); c.item = null } }
  }
}
{ const old = townWorld; townWorld = (dt, rdt) => { old(dt, rdt); chestStep(rdt) } }
