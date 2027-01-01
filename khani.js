// Το χάνι του Παλαμά: σχήμα Π, δύο επίπεδα με σκάλα που ανεβαίνεις. Κάθε δωμάτιο ανοίγει μόλις πλησιάσεις την πόρτα του. Μαζί η Ασήμω, ο Τάσος, ο Μακρής και ο πίνακας επικηρύξεων.
const KH = LANDMARK.khan; for (const h of KH.hold) BOX.splice(BOX.indexOf(h), 1);
/* ---------- ό,τι κρύβει ένα δωμάτιο: στέγη και μπροστινός τοίχος. Σβήνει ολόκληρο όταν μπαίνεις, μισοφαίνεται όταν απλώς σε κρύβει ---------- */
const REV = [], UPBOX = [], ROOMX = [-7.6, 0, 7.6], DOORX = 2.45; LANDMARK.stair = { x: KH.x + 9.4, z: KH.z - .6 };
const reveal = (open, v, m, l) => { const g = YLM(vmat({ transparent: true })); g.opacity = 1; REV.push({ open, v, m, l, g, o: 1 }) };
function reveals(rdt) {
  const lx = P.x - KH.x, lz = P.z - KH.z, far = place !== 'town' || hyp(lx, lz) > 34;
  for (const r of REV) {
    let t = 1; if (!far) { if (r.open(lx, lz, P.fl)) t = 0; else for (const v of r.v) for (let k = 0, y0 = Math.max(v.y, P.y); k <= 7 && t === 1 && v.h > P.y; k++) { const d = y0 + k * (v.h - y0) / 7 - P.y; if (Math.abs(P.x + d * .52 - v.x) < v.w && Math.abs(P.z + d * .75 - v.z) < v.d) t = .16 } }
    if (r.o === t) continue; r.o = Math.abs(t - r.o) < .02 ? t : lerp(r.o, t, 1 - Math.exp(-rdt * 9)); const full = r.o > .985; for (const m of r.m) { m.visible = r.o > .02; m.material = full ? PROP : r.g } r.g.opacity = r.o; r.g.depthWrite = r.o > .5; if (r.l) r.l.visible = r.o > .6
  }
}
/* ---------- χτίσιμο. Συντεταγμένες από το κέντρο της αυλής: +x δεξιά, +z προς την είσοδο ---------- */
{
  const DK = 3.3, box = (x, z, w, d) => BOX.push({ x: KH.x + x, z: KH.z + z, w, d }), col = (x, z, r) => COL.push({ x: KH.x + x, z: KH.z + z, r }), vol = (x, z, w, d, h, y = 0) => ({ x: KH.x + x, z: KH.z + z, w, d, h, y }), up = (x, z, w, d) => UPBOX.push({ x: KH.x + x, z: KH.z + z, w, d });
  const put = f => add(f.geo(), PROP, KH.x, KH.z), putL = L => { const m = add(L.geo(), LITW, KH.x, KH.z); m.castShadow = m.receiveShadow = false; return m }, fade = (v, m, low) => occl.push({ x: v[0].x, z: v[0].z, v, m, low });
  // μονόριχτη στέγη: από την κορφή (z=0, ύψος y1) ως το γείσο (z=run, ύψος y0), μήκος L κατά x, γυρισμένη κατά ry γύρω από την κορφή
  const shed = (x, z, L, run, y1, y0, ry = 0) => { const f = build(), a = Math.atan2(y1 - y0, run), S = hyp(run, y1 - y0), n = Math.round(L / .245), k = Math.ceil(S / .37); f.kind(PLASTER); f(Box(L, .09, S), '#5a2c20', [0, (y1 + y0) / 2 - .04, run / 2], [a, 0, 0]); for (let i = 0; i < k; i++) for (let j = 0; j <= n; j++) { const t = (i + .5) / k; f(TILE, RED[(j * 7 + i * 3) % 4], [-L / 2 + j * L / n, lerp(y1, y0, t) + .06, run * t], [a, sr(-.04, .04), 0], [1.14, 1.1, 1], .14) } f.kind(WOOD); for (let j = 0; j < L / .8; j++) f(Box(.1, .12, S), '#3a2b1c', [-L / 2 + .3 + j * .8, (y1 + y0) / 2 - .14, run / 2], [a, 0, 0]); return add(f.geo(), PROP, KH.x + x, KH.z + z, ry) },
    ridge = (x, z, L, y, ry = 0) => { const f = build().kind(PLASTER); for (let j = 0; j < L / .36; j++) f(TILE, RED[j % 4], [-L / 2 + .18 + j * .36, y, 0], [0, PI / 2, 0], [1.3, 1.25, 1]); return add(f.geo(), PROP, KH.x + x, KH.z + z, ry) },
    tri = (f, c, ...p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); f.kind(PLASTER)(g, c) };
  const PL = '#b9ab8c', PL2 = '#a99b7e', ST = ['#8f8672', '#7f7664', '#9a917c', '#857c69'], OAK = '#4a3522', OAK2 = '#54402a', RUG = ['#7a2426', '#b9a67c', '#2c4452', '#8a5a2c'];
  // τοίχος: σοβάς, πέτρινη βάση και πέτρινη στέψη
  const wall = (f, x, z, w, d, y0, y1, o = {}) => { f.kind(PLASTER); f(Box(w, y1 - y0, d), o.c || PL, [x, (y0 + y1) / 2, z]); f.kind(STONE); if (y0 < .1) f(Box(w + .08, .45, d + .08), '#7d7563', [x, .2, z]); if (o.cap === false) return; const h = w > d, L = h ? w : d, n = Math.max(1, Math.round(L / .52)); for (let i = 0; i < n; i++) { const u = (i + .5) / n * L - L / 2; f(pick(ASL), pick(ST), [x + (h ? u : 0), y1 + .06, z + (h ? 0 : u)], [0, h ? 0 : PI / 2, 0], [L / n * .56, .15, Math.min(w, d) * .68]) } };
  const rough = (f, x, z, w, d, h) => { const H = w > d, L = H ? w : d; for (let y = .2, j = 0; y < h; y += .33, j++) for (let u = -L / 2 + (j % 2 ? .12 : .32); u < L / 2; u += .6) f.kind(STONE)(pick(ASL), pick(ST), [x + (H ? Math.min(u, L / 2 - .2) : 0), y, z + (H ? 0 : Math.min(u, L / 2 - .2))], [0, H ? 0 : PI / 2, 0], [.33, .2, Math.min(w, d) * .6]) };
  const door = (f, x, y, z, ry = 0, w = .95, h = 1.95) => { const c = Math.cos(ry), n = Math.sin(ry), at = (a, b, o) => [x + c * a + n * o, y + b, z - n * a + c * o]; f.kind(WOOD); for (const q of [-1, 1]) f(Box(.1, h + .1, .12), OAK, at(q * (w / 2 + .05), h / 2, .04), [0, ry, 0]); f(Box(w + .3, .12, .14), OAK, at(0, h + .1, .04), [0, ry, 0]); f(Box(w, h, .07), '#3b2a1b', at(0, h / 2, .03), [0, ry, 0]); for (let i = 0; i < 4; i++) f(Box(.025, h * .95, .09), '#2a1d12', at(-w / 2 + (i + .5) * w / 4, h / 2, .035), [0, ry, 0]); f.kind(METAL); f(new T.TorusGeometry(.05, .012, 6, 12), '#3a3936', at(w * .32, h * .5, .09), [0, ry, 0]) };
  const post = (f, x, z, y0, y1, s = .18) => f.kind(WOOD)(Box(s, y1 - y0, s), OAK, [x, (y0 + y1) / 2, z]);
  // κάγκελο στο χαγιάτι: από (x0,z0) ως (x1,z1)
  const rail = (f, x0, z0, x1, z1) => { const L = hyp(x1 - x0, z1 - z0), h = Math.abs(x1 - x0) > Math.abs(z1 - z0), n = Math.round(L / .24); f.kind(WOOD); for (const y of [.12, .92]) f(h ? Box(L, .09, .11) : Box(.11, .09, L), OAK2, [(x0 + x1) / 2, DK + y, (z0 + z1) / 2]); for (let i = 0; i <= n; i++) { const t = i / n; f(Box(i % 10 ? .045 : .13, i % 10 ? .8 : 1.02, i % 10 ? .045 : .13), OAK, [lerp(x0, x1, t), DK + (i % 10 ? .52 : .5), lerp(z0, z1, t)]) } };
  const planks = (f, x, z, w, d, y, along) => { const n = Math.round((along ? d : w) / .36); f.kind(WOOD); for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * (along ? d : w); f(along ? Box(w, .1, d / n - .015) : Box(w / n - .015, .1, d), pick(['#4a3826', '#54402c', '#423122']), [x + (along ? 0 : u), y - .05, z + (along ? u : 0)]) } };
  const base = build(); // ό,τι δεν ξεθωριάζει ποτέ: κολόνες, καμάρες, χαμηλοί τοίχοι, δάπεδα

  /* καμάρες γύρω από την αυλή */
  const CX = 11.8, CZ = -6, arch = s => { const sh = new T.Shape(); sh.moveTo(-s / 2, 0); sh.lineTo(-s / 2, 1.12); sh.lineTo(s / 2, 1.12); sh.lineTo(s / 2, 0); sh.lineTo(s / 2 - .22, 0); sh.absarc(0, 0, Math.min(1.04, s / 2 - .22), 0, PI, false); sh.lineTo(-s / 2 + .22, 0); const g = new T.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -.2); return g };
  const column = (x, z) => { base.kind(STONE); base(Cyl(.2, .23, 1.8, 14), '#b0a68e', [x, 1, z]); base(Box(.54, .16, .54), '#9a917c', [x, 1.95, z]); base(Box(.56, .2, .56), '#8f8672', [x, .1, z]); col(x, z, .27) };
  { const n = 9, s = CX * 2 / n, g = arch(s); for (let i = 0; i <= n; i++) column(-CX + i * s, CZ); base.kind(PLASTER); for (let i = 0; i < n; i++) base(g, PL, [-CX + (i + .5) * s, 2.03, CZ]) }
  for (const q of [-1, 1]) { const n = 3, L = 7.5, s = L / n, g = arch(s); for (let i = 1; i <= n; i++) column(q * CX, CZ + i * s); base.kind(PLASTER); for (let i = 0; i < n; i++) base(g, PL, [q * CX, 2.03, CZ + (i + .5) * s], [0, PI / 2, 0]) }

  /* ισόγειο: κλειστοί όγκοι πίσω από τις καμάρες */
  { const f = build(); f.kind(PLASTER); f(Box(31.4, 3.2, 3.3), PL2, [0, 1.6, -9.65]); f.kind(STONE); f(Box(31.5, .5, 3.4), '#7d7563', [0, .22, -9.65]); for (let i = 0; i < 9; i++) if (i % 2 || i === 4) door(f, -10.5 + i * 2.62, 0, -7.98); const L = build().kind(PLASTER); for (const i of [0, 2, 6, 8]) win(f, L, -10.5 + i * 2.62, 1.5, -7.99, 0, .85); fade([vol(0, -9.65, 15.8, 1.7, 3.2)], [put(f), putL(L)], 1); box(0, -9.65, 15.75, 1.62) }
  for (const q of [-1, 1]) { const f = build(), L = build().kind(PLASTER), F = -q * PI / 2; f.kind(PLASTER); f(Box(1.8, 3.2, 9.8), PL2, [q * 14.8, 1.6, -3.1]); f.kind(STONE); f(Box(1.9, .5, 9.8), '#7d7563', [q * 14.8, .22, -3.1]); door(f, q * 13.88, 0, -4.7, F); win(f, L, q * 13.89, 1.5, -2.2, F, .85); door(f, q * 13.88, 0, .3, F); fade([vol(q * 14.8, -3.1, 1, 4.9, 3.2)], [put(f), putL(L)], 1); box(q * 14.8, -3.1, .92, 4.9) }

  /* πρώτος όροφος, βόρεια: χαγιάτι και τρεις οντάδες */
  const Y1 = 7.0, Y0 = 5.75, YB = 6.0, ZR = -8.05, onDeck = fl => fl && P.y > .9; // κορφιάς, γείσο στο χαγιάτι, γείσο πίσω
  {
    const f = build(), y = DK; planks(f, 0, -8.5, 31.3, 5.4, y, true); f.kind(WOOD); for (let i = 0; i < 38; i++) f(Box(.12, .13, 2.5), '#3a2b1c', [-15.2 + i * .82, 3.13, -6.9]);
    for (const x of [-11.4, -3.8, 3.8, 11.4]) { f.kind(PLASTER); f(Box(.16, 2.35, 3.1), PL2, [x, y + 1.17, -9.65]) }
    for (const X of ROOMX) {
      // κρεβάτι με κόκκινη κουβέρτα
      const bx = X - 2.35, bz = -10; f.kind(WOOD); f(Box(1.35, .2, 2.2), OAK2, [bx, y + .32, bz]); f(Box(1.4, 1.0, .1), OAK, [bx, y + .5, bz - 1.1]); f(Cyl(.7, .7, .1, 20), OAK, [bx, y + .95, bz - 1.1], [PI / 2, 0, 0], [1, 1, .4]); f(Box(1.4, .62, .1), OAK, [bx, y + .31, bz + 1.1]); f.kind(CLOTH); f(Box(1.24, .2, 2.06), '#cfc6ae', [bx, y + .5, bz]); f(Box(1.3, .14, 1.35), '#7e1f24', [bx, y + .58, bz + .34]); for (const u of [.02, .5, .9]) f(Box(1.31, .145, .06), '#c2a566', [bx, y + .582, bz + u - .1]); f(Sph(.3, 14, 9), '#ded6c2', [bx, y + .66, bz - .75], [0, 0, 0], [1.6, .42, .75]); up(bx, bz, .7, 1.15);
      // κομοδίνο με κερί, μπαούλο, σκαμνί με κανάτι
      f.kind(WOOD); f(Box(.7, .06, .5), OAK2, [X - 1.2, y + .62, -10.8]); for (const a of [-1, 1]) for (const b of [-1, 1]) f(Box(.06, .6, .06), OAK, [X - 1.2 + a * .28, y + .3, -10.8 + b * .18]); f.kind(METAL); f(Cyl(.1, .12, .03, 14), '#a8792f', [X - 1.2, y + .67, -10.8]); f.kind(BONE); f(Cyl(.035, .04, .22, 10), '#d8ccaa', [X - 1.2, y + .79, -10.8]); LANDMARK.rooms = [...(LANDMARK.rooms || []), flame(KH.x + X - 1.2, y + .86, KH.z - 10.8, .34)]; LAMPS.push({ x: KH.x + X - 1.3, y: y + 1.5, z: KH.z - 10.5, up: 1 }); up(X - 1.2, -10.8, .36, .26);
      /* στον μεσαίο οντά το μπαούλο ανοίγει: sentoukia.js */ if (X) { f.kind(WOOD); f(Box(1.05, .42, .58), '#5a3f26', [X + .4, y + .23, -10.75]); f(Cyl(.29, .29, 1.05, 14), '#644730', [X + .4, y + .44, -10.75], [0, 0, PI / 2], [.7, 1, 1]); f.kind(METAL); for (const u of [-.36, .36]) f(Box(.06, .44, .61), '#3a3734', [X + .4 + u, y + .24, -10.75]); f(Box(.14, .14, .04), '#a8792f', [X + .4, y + .42, -10.44]) } up(X + .4, -10.75, .55, .32);
      f.kind(WOOD); f(Box(1.0, .07, .5), OAK2, [X + 2.5, y + .72, -10.85]); for (const a of [-.42, .42]) f(Box(.08, .7, .42), OAK, [X + 2.5 + a, y + .36, -10.85]); f.kind(LEATHER); f(new T.LatheGeometry([[0, 0], [.1, 0], [.14, .13], [.06, .27], [.075, .34]].map(q => new T.Vector2(...q)), 16), '#8a4a2a', [X + 2.3, y + .76, -10.88]); f.kind(METAL); f(Cyl(.19, .1, .09, 18), '#a8792f', [X + 2.72, y + .8, -10.8]); up(X + 2.5, -10.85, .52, .27);
      f.kind(CLOTH); for (let i = 0; i < 11; i++) f(Box(.24, .02, 1.35), RUG[i % 4], [X - .85 + i * .24, y + .015, -9.25]);
      f.kind(WOOD); f(Box(1.6, .08, .1), OAK, [X + .4, y + 1.95, -11.13]); f.kind(CLOTH); for (const [u, c] of [[-.3, '#3a2f26'], [.35, '#6a2426']]) f(Sph(.2, 10, 8), c, [X + .4 + u * 1.6, y + 1.5, -11.05], [0, 0, 0], [.8, 2.1, .45])
    }
    rail(f, -CX, -5.82, 8.5, -5.82); rail(f, 10.3, -5.82, CX, -5.82); fade([vol(0, -8.5, 15.8, 2.85, 4.3, 1.3)], [put(f)], 1);
    // πίσω τοίχος με παράθυρα
    const w = build(), L = build().kind(PLASTER); wall(w, 0, -11.35, 31.8, .34, y, 5.95, { cap: false }); for (const X of ROOMX) win(w, L, X - .55, y + 1.55, -11.17, 0, .85); for (const q of [-1, 1]) door(w, q * 13.3, y, -11.17); fade([vol(0, -11.35, 15.9, .2, 6, 1.3)], [put(w), putL(L)], 1);
    // κάθε οντάς: μπροστινός τοίχος με ανοιχτή πόρτα, και η στέγη από πάνω του
    for (const X of ROOMX) {
      const g = build(), G0 = build().kind(PLASTER), dx = X + DOORX, dw = 1.3, dh = 2.25, l0 = X - 3.8, l1 = dx - dw / 2, r0 = dx + dw / 2, r1 = X + 3.8, H = Y1 - .1 - y; g.kind(PLASTER); g(Box(l1 - l0, H, .16), PL, [(l0 + l1) / 2, y + H / 2, ZR]); g(Box(r1 - r0, H, .16), PL, [(r0 + r1) / 2, y + H / 2, ZR]); g(Box(dw, H - dh, .16), PL, [dx, y + dh + (H - dh) / 2, ZR]); g.kind(WOOD); for (const u of [l1, r0]) g(Box(.12, dh, .24), OAK, [u, y + dh / 2, ZR]); g(Box(dw + .3, .14, .26), OAK, [dx, y + dh, ZR]); g(Box(.08, dh - .1, dw * .85), '#3b2a1b', [r0 + .02, y + dh / 2, ZR + .55]); for (const u of [l0 + .08, r1 - .08]) g(Box(.2, H, .22), OAK, [u, y + H / 2, ZR]); g(Box(7.6, .14, .2), OAK2, [X, y + 2.62, ZR]); win(g, G0, X - 2.1, y + 1.45, ZR + .1, 0, .9); win(g, G0, X - .1, y + 1.45, ZR + .1, 0, .9);
      reveal((x, z, fl) => onDeck(fl) && (z < ZR + .1 && Math.abs(x - X) < 3.9 || hyp(x - dx, z - ZR) < 1.35), [vol(X, ZR, 3.8, .15, Y1, y), vol(X, -9.9, 3.8, 1.8, Y1, 5.9)], [put(g), shed(X, ZR, 7.62, 3.6, Y1, YB, PI), ridge(X, ZR, 7.6, Y1 + .1)], putL(G0))
    }
    // στέγη πάνω από το χαγιάτι: φεύγει όταν ανεβαίνεις
    const e = build(); for (const q of [-1, 1]) { tri(e, PL2, [q * 11.42, Y0 - .1, ZR + 2.65], [q * 11.42, Y1, ZR], [q * 11.42, Y0 - .1, ZR]); tri(e, PL2, [q * 11.42, Y0 - .1, ZR], [q * 11.42, Y1, ZR], [q * 11.42, YB, ZR - 3.5]); tri(e, PL2, [q * 11.42, Y0 - .1, ZR], [q * 11.42, YB, ZR - 3.5], [q * 11.42, Y0 - .1, ZR - 3.5]) } for (let i = 0; i <= 9; i++) { const x = -CX + i * CX * 2 / 9; if (Math.abs(x - 9.4) > .9) post(e, x, -5.82, y, Y0 + .05, .15) } e.kind(WOOD); e(Box(23.6, .16, .18), OAK, [0, Y0 - .02, -5.82]);
    reveal((x, z, fl) => onDeck(fl), [vol(0, -6.7, 11.5, 1.4, Y1, Y0 - .1)], [put(e), shed(0, ZR, 22.9, 2.72, Y1, Y0 - .05)])
  }
  /* πρώτος όροφος, πλάγια χαγιάτια */
  for (const q of [-1, 1]) {
    const f = build(), y = DK; planks(f, q * 13.7, -2, 3.9, 7.6, y, true); f.kind(WOOD); for (let i = 0; i < 9; i++) f(Box(2.4, .13, .12), '#3a2b1c', [q * 12.7, 3.13, -5.4 + i * .86]); rail(f, q * CX, -5.82, q * CX, 1.7); rail(f, q * CX, 1.72, q * 15.5, 1.72); f.kind(WOOD); for (const z of [-7.2, -3.6, -.4]) { f(Box(.42, .07, 1.5), OAK2, [q * 15.25, y + .46, z]); for (const u of [-.6, .6]) f(Box(.36, .44, .08), OAK, [q * 15.25, y + .23, z + u]); up(q * 15.25, z, .22, .76) } fade([vol(q * 13.8, -2, 2.1, 3.9, 4.3, 1.3)], [put(f)], 1);
    const w = build(), L = build().kind(PLASTER); wall(w, q * 15.75, -4.8, .34, 13, y, Y1 - .12, { cap: false }); for (const z of [-9.2, -5.4, -2, .4]) win(w, L, q * 15.57, y + 1.45, z, -q * PI / 2, .9); if (q > 0) for (const z of [-8.2, -4, -.4]) win(w, L, 15.94, y + 1.45, z, PI / 2, .85); fade([vol(q * 15.75, -4.8, .2, 6.5, Y1, 1.3)], [put(w), putL(L)], q < 0);
    const e = build(); for (const z of [-3.4, -.9, 1.6]) post(e, q * CX, z, y, Y0 + .05, .15); e.kind(WOOD); e(Box(.18, .16, 7.6), OAK, [q * CX, Y0 - .02, -2.1]); for (const z of [2.02, -11.6]) tri(e, PL2, [q * 11.4, Y0 - .1, z], [q * 15.9, Y1 - .05, z], [q * 15.9, Y0 - .1, z]);
    reveal((x, z, fl) => onDeck(fl), [vol(q * 13.7, -4.8, 2.3, 6.8, Y1, Y0 - .1)], [put(e), shed(q * 15.95, -4.78, 13.7, 4.6, Y1, Y0 - .05, -q * PI / 2)])
  }
  { // σκάλα στη δεξιά πλευρά της αυλής
    const f = build().kind(WOOD), n = 13, z0 = -1.55, z1 = -5.75; for (let i = 0; i < n; i++) { const t = (i + .5) / n; f(Box(1.5, .08, .36), pick(['#5a432b', '#654c32']), [9.4, DK * (i + 1) / n - .04, lerp(z0, z1, t)]); f(Box(1.46, DK / n, .04), '#3b2a1b', [9.4, DK * (i + .5) / n, lerp(z0, z1, t) + .16]) }
    const L = hyp(DK, z1 - z0), a = Math.atan2(DK, z0 - z1); for (const q of [-1, 1]) { f(Box(.1, .26, L), OAK, [9.4 + q * .8, DK / 2 - .02, (z0 + z1) / 2], [a, 0, 0]); f(Box(.09, .09, L), OAK2, [9.4 + q * .8, DK / 2 + .92, (z0 + z1) / 2], [a, 0, 0]); for (let i = 0; i <= 8; i++) { const t = i / 8; f(Box(i % 8 ? .045 : .13, i % 8 ? .9 : 1.1, i % 8 ? .045 : .13), OAK, [9.4 + q * .8, DK * t + .5, lerp(z0, z1, t)]) } } fade([vol(9.4, -3.6, .85, 2.2, 3.4)], [put(f)], 1); box(9.4, -3.65, .85, 2.15)
  }

  /* μαγειρειό (αριστερά) και καφενές (δεξιά): ψηλοί οι πίσω τοίχοι, χαμηλοί όσοι κοιτούν την κάμερα */
  for (const q of [-1, 1]) {
    base.kind(q < 0 ? STONE : WOOD); if (q < 0) base(Box(5.2, .06, 4.8), '#6f6656', [-13.4, .03, 4.3]); else planks(base, 13.4, 4.3, 5.2, 4.8, .07, false);
    rough(base, q * 13.4, 6.7, 5.6, .42, .95); wall(base, q * 13.4, 6.7, 5.6, .3, 0, .95, { c: '#7d7563' }); wall(base, q * 10.78, 5.95, .3, 1.3, 0, .95, { c: '#8a8270' }); box(q * 13.4, 6.7, 2.8, .22); box(q * 10.78, 5.95, .2, .8); if (q > 0) { rough(base, 16.02, 4.3, .42, 4.8, .95); wall(base, 16.02, 4.3, .3, 4.8, 0, .95, { c: '#7d7563' }) } box(q * 16.02, 4.3, .22, 2.6); box(q * 13.4, 1.88, 2.8, .2); post(base, q * 10.78, 2.05, 0, 3, .22); col(q * 10.78, 2.05, .16)
  }
  const [HX, HZ] = [-14.25, 3.85]; LANDMARK.hearth = { x: KH.x + HX, z: KH.z + HZ }; // εκεί που βράζει το καζάνι
  {
    const f = build(), L = build().kind(PLASTER); wall(f, -13.4, 1.88, 5.5, .32, 0, 3.1); wall(f, -16.02, 4.3, .32, 5, 0, 3.1); rough(f, -16.24, 4.3, .2, 5, 3); win(f, L, -15.85, 1.7, 5.3, PI / 2, .85);
    // τζάκι με καμινάδα
    const X = -14.6, Z = 2.42; f.kind(STONE); for (const q of [-1, 1]) for (let y = 0; y < 4; y++) f(pick(ASL), pick(ST), [X + q * .95, .2 + y * .34, Z], [0, 0, 0], [.27, .2, .42]); for (let i = 0; i < 4; i++) f(pick(ASL), pick(ST), [X - .84 + i * .56, 1.55, Z], [0, 0, 0], [.32, .19, .45]); f(Box(1.7, 1.4, .08), '#1c1712', [X, .75, 2.08]); f(Box(1.75, .1, .8), '#57504a', [X, .06, Z]); f.kind(PLASTER); f(new T.CylinderGeometry(.42, 1.5, 1.35, 4, 1), '#a89e88', [X, 2.4, Z - .1], [0, PI / 4, 0], [1, 1, .52]); f.kind(STONE); f(Box(.75, 2.2, .5), '#8b8270', [X, 4, Z - .18]); f(Box(.9, .12, .64), '#7a3c2b', [X, 5.12, Z - .18]);
    f.kind(WOOD); for (let i = 0; i < 4; i++) f(Cyl(.06, .07, .95, 8), '#2a1a10', [X + (i - 1.5) * .14, .2 + (i % 2) * .08, Z], [0, .3 * (i - 1.5), PI / 2]);
    // χάλκινα σκεύη στον τοίχο
    f.kind(WOOD); f(Box(2.3, .07, .08), OAK, [-12.3, 2.35, 2.08]); f.kind(METAL); for (let i = 0; i < 4; i++) { const x = -13.15 + i * .56, r = .2 - (i % 2) * .035; f(Cyl(r, r * .82, .07, 20), '#b5652c', [x, 1.78, 2.13], [PI / 2, 0, 0]); f(Cyl(.016, .016, .42, 6), '#8f4c20', [x, 2.13, 2.12]) }
    f.kind(WOOD); f(Box(2.1, .07, .34), OAK2, [-12.25, 1.22, 2.22]); f.kind(LEATHER); for (let i = 0; i < 5; i++) f(new T.LatheGeometry([[0, 0], [.09, 0], [.13, .12], [.07, .24], [.085, .3]].map(q => new T.Vector2(...q)), 14), pick(['#8a5a36', '#7a4a2c', '#9a6b44']), [-13.05 + i * .4, 1.26, 2.22]);
    // καζάνι σε πυροστιά
    f.kind(METAL); f(new T.LatheGeometry([[0, .5], [.26, .52], [.44, .7], [.47, .9], [.42, 1.06], [.46, 1.1], [.43, 1.12], [.37, 1.04], [.36, .98]].map(q => new T.Vector2(...q)), 28), '#5a3a26', [HX, 0, HZ]); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .4; f(Cyl(.025, .025, .8, 6), '#2b2926', [HX + Math.cos(a) * .42, .35, HZ + Math.sin(a) * .42], [Math.sin(a) * -.18, 0, Math.cos(a) * .18]) } f(new T.TorusGeometry(.44, .022, 8, 26), '#2b2926', [HX, .68, HZ], [PI / 2, 0, 0]); f.kind(SKIN); f(Cyl(.39, .39, .03, 24), '#8a4a1c', [HX, 1.0, HZ]); for (let i = 0; i < 8; i++) f(Sph(.05, 8, 6), pick(['#b5762c', '#7a8a3a', '#a8431f']), [HX + sr(-.25, .25), 1.02, HZ + sr(-.25, .25)]); f.kind(WOOD); for (let i = 0; i < 5; i++) f(Cyl(.05, .06, .8, 8), '#2a1a10', [HX, .12, HZ], [0, i * TAU / 5, PI / 2 - .12]);
    fade([vol(-13.4, 1.88, 2.8, .3, 3.1), vol(-16.02, 4.3, .3, 2.6, 3.1)], [put(f), putL(L)]);
    flame(KH.x + X, .15, KH.z + Z + .1, 1.0); flame(KH.x + X + .25, .12, KH.z + Z + .15, .7); flame(KH.x + HX, .02, KH.z + HZ + .12, .75); flame(KH.x + HX - .18, .02, KH.z + HZ + .22, .5); LAMPS.push({ x: KH.x + HX + .3, y: 1.35, z: KH.z + HZ + .4 });
    box(X, 2.5, 1.15, .5); col(HX, HZ, .5); add(BAR, PROP, KH.x - 15.35, KH.z + 6, .4).scale.setScalar(1.15); col(-15.35, 6, .4); for (const [x, z] of [[-9.95, 7.3], [-9.2, 7.75], [-9.85, 8.15]]) { add(BAR, PROP, KH.x + x, KH.z + z, sr(6)).scale.setScalar(1.25); col(x, z, .42) }
    { const g = build(); g.kind(CLOTH); for (const [x, y, z, c] of [[-14.5, .25, 6.05, '#958a6e'], [-13.95, .22, 6.15, '#a3977a']]) vs7(g, () => g(Sph(.33, 14, 10), c, [x, y, z], [0, sr(3), 0], [1, .8, .8]), () => sack7(g, x, y - .26, z, .33, c)); g.kind(WOOD); g(Box(1.1, .07, .6), OAK2, [-12.2, .8, 6.1]); for (const a of [-.45, .45]) g(Box(.09, .78, .5), OAK, [-12.2 + a, .4, 6.1]); g.kind(SKIN); g(Sph(.14, 12, 8), '#a5763e', [-12.4, .9, 6.05], [0, 0, 0], [1.5, .7, 1]); for (let i = 0; i < 5; i++) g(Sph(.06, 8, 6), pick(['#a03a26', '#c8b46a']), [-11.95 + sr(-.15, .2), .89, 6.1 + sr(-.15, .15)]); put(g); box(-13.1, 6.15, 1.7, .32) }
  }
  {
    const f = build(); wall(f, 13.4, 1.88, 5.5, .32, 0, 3.1); f.kind(CLOTH); // υφαντά στον τοίχο
    const kilim = (x, y, w, h, n) => { for (let i = 0; i < n; i++) f(Box(w, h / n, .03), RUG[(i * 3 + (i / 4 | 0)) % 4], [x, y + h / 2 - (i + .5) * h / n, 2.07]); for (let i = 0; i < 5; i++) { f(new T.PlaneGeometry(.18, .18), '#c8b283', [x - w / 2 + (i + .5) * w / 5, y, 2.095], [0, 0, PI / 4]); f(new T.PlaneGeometry(.09, .09), '#5a1a1e', [x - w / 2 + (i + .5) * w / 5, y, 2.1], [0, 0, PI / 4]) } for (let i = 0; i < 14; i++) f(Box(.02, .1, .02), '#b9a67c', [x - w / 2 + (i + .5) * w / 14, y - h / 2 - .05, 2.07]) }; kilim(14.85, 1.85, 1.3, 1.25, 12); kilim(12.15, 2.05, .85, .8, 8);
    // καθίσματα με υφαντά
    const sofa = (x, z, L, ry) => { const c = Math.cos(ry), s = Math.sin(ry), at = (a, b, o) => [x + c * a + s * o, b, z - s * a + c * o]; f.kind(WOOD); f(Box(L, .32, .6), OAK, at(0, .2, 0), [0, ry, 0]); f(Box(L, .5, .1), OAK2, at(0, .75, -.3), [0, ry, 0]); f.kind(CLOTH); const n = Math.round(L / .2); for (let i = 0; i < n; i++) { f(Box(L / n, .13, .58), RUG[i % 4], at(-L / 2 + (i + .5) * L / n, .43, .02), [0, ry, 0]); f(Box(L / n, .44, .06), RUG[i % 4], at(-L / 2 + (i + .5) * L / n, .76, -.22), [0, ry, 0]) } }; sofa(13.6, 2.5, 3.3, 0); sofa(15.5, 4.9, 2.4, -PI / 2);
    fade([vol(13.4, 1.88, 2.8, .3, 3.1)], [put(f)]); box(13.6, 2.42, 1.7, .25); box(15.55, 4.9, .3, 1.25);
    const g = build().kind(WOOD); g(Box(1.25, .07, .8), '#5a3f26', [13.6, .72, 3.5]); for (const a of [-.52, .52]) for (const b of [-.3, .3]) g(Box(.08, .7, .08), OAK, [13.6 + a, .36, 3.5 + b]); for (const [x, z] of [[13.6, 4.45], [12.3, 3.7]]) { g(Box(.46, .07, .42), '#5a3f26', [x, .46, z]); for (const a of [-.17, .17]) for (const b of [-.15, .15]) g(Box(.055, .45, .055), OAK, [x + a, .22, z + b]) } g(Cyl(.3, .3, .05, 18), '#5a3f26', [14.95, .55, 3.35]); g(Cyl(.05, .09, .52, 10), OAK, [14.95, .27, 3.35]); g.kind(METAL); g(Cyl(.05, .07, .13, 14), '#b5652c', [14.9, .64, 3.3]); g(Cyl(.01, .01, .22, 6), '#8f4c20', [15.05, .7, 3.35], [0, 0, 1.2]); g.kind(BONE); for (const u of [-.12, .1]) g(Cyl(.035, .025, .06, 12), '#d8d0bc', [14.98 + u, .61, 3.48]);
    // τάβλι
    g.kind(WOOD); for (const u of [-.25, .25]) g(Box(.49, .05, .56), '#6b4424', [13.6 + u, .775, 3.5]); g(Box(1.0, .035, .03), '#3b2412', [13.6, .81, 3.79]); g(Box(1.0, .035, .03), '#3b2412', [13.6, .81, 3.21]); for (const u of [-.5, 0, .5]) g(Box(.03, .035, .58), '#3b2412', [13.6 + u, .81, 3.5]); g.kind(BONE); const wedge = new T.BufferGeometry(); wedge.setAttribute('position', new T.Float32BufferAttribute([-.032, 0, 0, .032, 0, 0, 0, 0, -.2], 3)); wedge.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); for (let i = 0; i < 12; i++) for (const s of [0, 1]) { const x = 13.6 + (i < 6 ? -.445 : .075) + (i % 6) * .074; g(wedge, (i + s) % 2 ? '#d8c9a0' : '#7a2420', [x, .803, 3.5 + (s ? -.26 : .26)], [0, s ? PI : 0, 0]) }
    const pul = Cyl(.03, .03, .018, 14); for (const [i, s, n, w] of [[0, 0, 4, 1], [4, 1, 3, 1], [11, 0, 4, 0], [7, 1, 3, 0], [5, 0, 2, 0], [2, 1, 2, 0]]) for (let k = 0; k < n; k++) g(pul, w ? '#e6dcc2' : '#33231a', [13.6 + (i < 6 ? -.445 : .075) + (i % 6) * .074, .815, 3.5 + (s ? -1 : 1) * (.23 - k * .058)]); put(g); box(13.6, 3.5, .62, .38); col(13.6, 4.45, .2); lampAt(KH.x - TC.x + 13.55, 2.15, KH.z + 2.3)
  }

  /* κέλυφος για μαγειρειό και καφενέ: ό,τι λείπει από τους τοίχους ως πάνω, και η στέγη */
  for (const q of [-1, 1]) {
    const f = build(), L = build().kind(PLASTER), X = q * 13.4, x1 = q * 10.78, y1 = 4.35, y0 = 3.2, zS = 6.7; f.kind(PLASTER); f(Box(5.6, 2.2, .26), PL, [X, 2.05, zS]); f(Box(.26, 2.2, 1.3), PL, [x1, 2.05, 5.95]); f(Box(.26, .85, 3.4), PL, [x1, 2.72, 3.6]); f(Box(5.6, y1 - 3.1, .24), PL, [X, (y1 + 3.1) / 2 - .05, 1.86]); for (const x of [x1, q * 16.02]) tri(f, PL2, [x, 3.1, 1.8], [x, y1 - .05, 1.8], [x, 3.1, 6.8]);
    if (q > 0) { f(Box(.26, 2.2, 4.9), PL, [16.02, 2.05, 4.3]); win(f, L, 16.17, 1.85, 3.2, PI / 2, .9); win(f, L, 16.17, 1.85, 5.4, PI / 2, .9) } win(f, L, X - 1.2, 1.9, zS + .15, 0, .95); win(f, L, X + 1.2, 1.9, zS + .15, 0, .95); f.kind(WOOD); f(Box(.32, .16, 3.4), OAK, [x1, 2.3, 3.6]); f(Box(.2, 2.3, .2), OAK, [x1, 1.15, 5.2]);
    reveal((x, z, fl) => !fl && z > 1.7 && z < 6.8 && (q < 0 ? x < -9.75 && x > -16.4 && (x < -10.9 || z < 5.9) : x > 9.75 && x < 16.4 && (x > 10.9 || z < 5.9)), [vol(X, zS, 2.9, .2, 3.2), vol(X, 4.3, 3, 2.9, y1, 3.1)], [put(f), shed(X, 1.7, 6, 5.5, y1, y0), ridge(X, 1.72, 6, y1 + .08)], putL(L))
  }

  /* αυλή: πλάτανος με πέτρινο πεζούλι, τέσσερα τραπέζια */
  {
    const f = build(); trunk(f, 2.4, .62, '#6d5a42', 7, 2.3); f.kind(STONE); for (let i = 0; i < 21; i++) { const a = i / 21 * TAU; f(pick(ASL), pick(['#a39a82', '#8b8270', '#b0a68c']), [Math.cos(a) * 1.75, .22, Math.sin(a) * 1.75], [0, -a + PI / 2, 0], [.27, .25, .22]) } f.kind(FUR); f(Cyl(1.6, 1.6, .1, 20), '#33291b', [0, .2, 0]); add(f.geo(), PROP, KH.x - .3, KH.z);
    const c = build(); crown(c, 3200, 4.0, 2.05, 5.0, ['#4f7030', '#66853a', '#3f5c2a', '#8c9a44', '#b09a3a'], .6, .85, 3); const cm = add(c.geo(), PROP, KH.x - .3, KH.z); occl.push({ x: KH.x - .3, z: KH.z, w: 3.9, d: 3.9, h: 6.6, y: 1.8, m: [cm], tree: 1 }); col(-.3, 0, 1.95);
    const t = build().kind(WOOD); t(Box(1.8, .08, .9), '#5f452b', [0, .78, 0]); for (const u of [-.3, 0, .3]) t(Box(1.8, .09, .015), '#3f2c1a', [0, .78, u]); for (const x of [-.75, .75]) for (const z of [-.33, .33]) t(Box(.1, .78, .1), OAK, [x, .39, z]); for (const z of [-.82, .82]) { t(Box(1.7, .06, .3), '#5a432b', [0, .45, z]); for (const x of [-.65, .65]) t(Box(.08, .45, .24), OAK, [x, .22, z]) } t.kind(LEATHER); t(new T.LatheGeometry([[0, 0], [.1, 0], [.14, .13], [.06, .27], [.075, .34]].map(q => new T.Vector2(...q)), 16), '#8a4a2a', [-.35, .82, -.05]); t.kind(SKIN); t(Sph(.14, 14, 8), '#c09048', [.12, .87, .1], [0, 0, 0], [1.35, .55, 1.1]); t.kind(BONE); for (const x of [.35, .6]) t(Cyl(.05, .04, .09, 12), '#b8b09a', [x, .865, -.12]); const g = t.geo(); for (const [x, z, r] of [[-7, -2.2, .06], [6.4, -2.3, -.05], [-6.9, 3.1, -.08], [6.5, 3.2, .07]]) { add(g, PROP, KH.x + x, KH.z + z, r); col(x, z, .98) }
    for (const x of [-7.86, 0, 7.86]) lampAt(KH.x - TC.x + x, 2.3, KH.z - 5.72)
  }

  /* στάβλος και πίνακας επικηρύξεων κάτω από την ίδια στέγη */
  {
    const f = build(), X = 10.6, Z = 9.4, P0 = [-4.6, -1.8, .4, 2.5, 4.6]; for (const x of P0) for (const z of [-1.35, 1.35]) post(f, X + x, Z + z, 0, 2.6, .2); f.kind(WOOD); for (const z of [-1.35, 1.35]) f(Box(9.5, .17, .2), OAK, [X, 2.6, Z + z]);
    { const r = build(); roof(r, 9.4, 3.1, 2.68, .35, .42); const m = add(r.geo(), PROP, KH.x + X, KH.z + Z); fade([vol(X, Z, 5.1, 1.9, 3.9)], [m]) }
    for (const [a, b] of [[-1.8, .4], [.4, 2.5], [2.5, 4.6]]) for (let i = 0; i < 3; i++) f(Box(b - a, .11, .08), OAK2, [X + (a + b) / 2, .4 + i * .3, Z + 1.4]); for (let i = 0; i < 12; i++) f(Box(.78, 1.9, .06), pick(['#4b3a28', '#54422d']), [X - 4.3 + i * .78, .97, Z - 1.35]); f(Box(.07, 1.3, 2.6), '#4b3a28', [X - 1.8, .7, Z]);
    f.kind(CLOTH); for (let i = 0; i < 900; i++) { const x = sr(-1.7, 2.4), h = .55 + .28 * Math.sin(x * 3 + 1); f(leafQ, pick(['#a08a4c', '#8d773e', '#c2a65c', '#b59c5a']), [X + x, sr(.1, h + .15), Z + sr(-1, 1.25)], [sr(-1.4, 1.4), sr(6), sr(-1, 1)], [.06, .6, .3]) } f(Box(4, .5, 2.2), '#7d6936', [X + .35, .25, Z]);
    { // άλογο
      const hx = X + 2.55, at = (x, y, z) => [hx + z, y, Z - .1 + x - 1.4], q = [0, -PI / 2, 0]; f.kind(FUR); const hc = '#4a2f1c', H = (g, c, p, r = [0, 0, 0], s = 1) => { g = g.clone(); if (typeof s !== 'number') g.scale(...s); g.rotateZ(r[2]); f(g, c, at(...p), q) }; H(new T.SphereGeometry(1, 16, 12), hc, [1.1, 1.25, 0], [0, 0, 0], [.78, .4, .34]); H(new T.SphereGeometry(1, 14, 10), hc, [1.65, 1.3, 0], [0, 0, 0], [.36, .42, .32]); H(new T.CylinderGeometry(.16, .28, .95, 12), hc, [2.0, 1.75, 0], [0, 0, -.7]); H(new T.SphereGeometry(1, 12, 9), hc, [2.42, 1.98, 0], [0, 0, -.75], [.32, .14, .12]); for (const [x, z] of [[.55, .18], [.6, -.18], [1.6, .18], [1.66, -.18]]) { H(new T.CylinderGeometry(.12, .065, .62, 9), hc, [x, .84, z]); H(new T.CylinderGeometry(.06, .055, .5, 8), '#2a1a10', [x, .3, z]) } for (let i = 0; i < 30; i++) H(leafQ, '#1c130d', [1.72 + i * .02, 2.2 - i * .02, sr(-.05, .05)], [0, 0, .5], [.08, .4, .2])
    }
    // πίνακας
    f.kind(WOOD); for (let i = 0; i < 6; i++) f(Box(2.6, .29, .07), pick(['#5d452c', '#674d31', '#533d27']), [X - 3.2, .48 + i * .3, Z + 1.36], [0, 0, sr(-.006, .006)]); f(Box(2.75, .1, .12), OAK, [X - 3.2, 2.16, Z + 1.38]); put(f); box(X, Z, 4.75, 1.5); lampAt(KH.x - TC.x + X - 4.85, 1.75, KH.z + Z + 1.6); LANDMARK.board = { x: KH.x + X - 3.2, z: KH.z + Z + 2.15 };
    const paper = (w, h, draw) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256 * h / w | 0; draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .9, side: T.DoubleSide })); m.position.set(KH.x + X - 3.2, 1.15, KH.z + Z + 1.42); m.rotation.set(-.04, 0, -.05); m.receiveShadow = true; scene.add(m); return m }, seal = (g, x, y, r) => { g.fillStyle = '#7c1418'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = r * (1 + .09 * Math.sin(i * 2.7)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.fill(); g.strokeStyle = '#b03a38'; g.lineWidth = r * .12; g.beginPath(); g.arc(x, y, r * .62, 0, TAU); g.stroke(); g.font = `bold ${r}px serif`; g.fillStyle = '#c25450'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Μ', x, y + r * .06) }, sheet = (g, w, h) => { g.fillStyle = '#dccb9c'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a713c22'; for (let i = 0; i < 60; i++) g.fillRect(sr(w), sr(h), sr(30), sr(4)); g.strokeStyle = '#8f7743'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4) };
    LANDMARK.shut = paper(.78, .52, (g, w, h) => { sheet(g, w, h); g.strokeStyle = '#8f7743'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * .56); g.lineTo(w, 0); g.moveTo(0, h); g.lineTo(w * .4, h * .46); g.moveTo(w, h); g.lineTo(w * .6, h * .46); g.stroke(); seal(g, w / 2, h * .54, 25) });
    LANDMARK.open = paper(.72, .98, (g, w, h) => { sheet(g, w, h); g.strokeStyle = '#8f774366'; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.fillStyle = '#33261a'; g.textAlign = 'center'; g.font = 'bold 34px "GFS Didot",serif'; g.fillText('ΕΠΙΚΗΡΥΞΙΣ', w / 2, 58); g.strokeStyle = '#4a3a28'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); for (let x = 30; x < w - 30 - (i === 7 ? 90 : 0); x += 5) g.lineTo(x, 100 + i * 21 + Math.sin(x * .9 + i) * 3); g.stroke() } seal(g, w * .72, h - 48, 24) })
  }
  put(base);
}

/* ---------- οι άνθρωποι του χανιού ---------- */
const kfade = (t, a, b, s = .5) => clamp(Math.min(t - a, b - t) / s, 0, 1), turnTo = n => clamp(adiff(n.a, Math.atan2(P.x - n.x, P.z - n.z)), -1.1, 1.1), closeTo = (n, d) => run && place === 'town' && hyp(P.x - n.x, P.z - n.z) < d;
const lines = (key, first, again) => n => { if (!KHS[key]) return tell(n, first, [['Εντάξει', () => { KHS[key] = 1; save(); bye() }]]); const L = again(); n.i = (n.i || 0) + 1; say(n, L[(n.i - 1) % L.length], [['Εντάξει', bye]]) }; // μία ατάκα κάθε φορά

// Ασήμω: ανακατεύει, σκύβει στη φωτιά, σκουπίζει τα χέρια της στην ποδιά
const ASIMO = npc('a', KH.x - 13.42, KH.z + 3.95, -PI / 2, 'Ασήμω η Μοραΐτισσα', lines('asimo',
  ['Καλώς τον! Από τον δρόμο έρχεσαι; Κάθισε λίγο να ξεκουραστείς. Έχω ακόμα φαΐ στη φωτιά.', 'Εγώ από τον Μοριά είμαι. Είπα να μείνω εδώ κανέναν μήνα, μέχρι να βρω την άκρη μου. Πάνε έξι χρόνια τώρα.', 'Καλοί άνθρωποι οι Μεσολογγίτες. Μόνο το ψάρι τους το βαρέθηκα. Άμα τους αφήσεις, θα στο βάλουν και στο πρωινό!'],
  () => ['Πρόσεχε το καζάνι, καίει.', 'Άμα πεινάσεις, ξέρεις πού θα με βρεις.', ...(night ? ['Πάλι έξω θα βγεις τέτοια ώρα; Εγώ στη θέση σου θα περίμενα να ξημερώσει.'] : [])]), {
  id: 'asimo', near: 1.75, pose(J, t, n, dt) {
    const c = t % 19, at = n.at = lerp(n.at || 0, closeTo(n, 1.75) ? 1 : 0, Math.min(1, dt * 4)), k = 1 - at, bend = kfade(c, 11, 14, .8) * k, wipe = kfade(c, 14.6, 18.4, .5) * k, stir = (1 - bend) * (1 - wipe) * k, w = t * 2.3, rub = Math.sin(t * 7);
    J.body.rotation.x += .16 * stir + .62 * bend + .1 * wipe; J.head.rotation.x += .3 * stir - .1 * bend + .35 * wipe;
    J.aR.rotation.set(lerp(J.aR.rotation.x, -.75 + Math.sin(w) * .13, stir) - .5 * bend + .05 * wipe, 0, J.aR.rotation.z + stir * (.12 + Math.cos(w) * .14) + wipe * .42); J.eR.rotation.x = lerp(-.3, -.75, stir) - .3 * bend - (.62 + rub * .1) * wipe; J.aL.rotation.x += -.35 * stir - .75 * bend + .05 * wipe; J.aL.rotation.z -= .42 * wipe; J.eL.rotation.x = -.3 - .5 * stir - (.62 - rub * .1) * wipe; J.spoon.visible = stir > .3;
    if (rnd() < .16) spark(LANDMARK.hearth.x + rnd(-.2, .2), 1.15, LANDMARK.hearth.z + rnd(-.2, .2), 1, '#8a8a84', { v: .15, up: .8, g: -.25, l: 1.8, k: .16, s: .55 })
  }
}); { const f = build().kind(WOOD); f(Cyl(.013, .016, .75, 8), '#8a6a42', [0, -.3, 0]); f(Sph(.05, 10, 7), '#8a6a42', [0, -.68, 0], [0, 0, 0], [1, .5, .8]); const g = new T.Group(), m = new T.Mesh(f.geo(), PROP); m.castShadow = true; g.add(m); g.position.set(0, -.3, .02); g.rotation.x = 1.15; ASIMO.r.J.eR.add(g); ASIMO.r.J.spoon = g }

// Τάσος: ρίχνει ζάρια, κουνά πούλια, ακουμπά το κεφάλι στο χέρι, κοιτά την αυλή
const DICE = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#efe6d0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#241a14'; for (const [x, y] of [[16, 16], [48, 48], [48, 16], [16, 48], [32, 32]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill() } const m = new T.Mesh(new T.BoxGeometry(.034, .034, .034), new T.MeshStandardMaterial({ map: new T.CanvasTexture(c), roughness: .5 })); scene.add(m); return m }), POULI = add(Cyl(.03, .03, .018, 14), new T.MeshStandardMaterial({ color: '#e6dcc2', roughness: .5 }), KH.x + 13.45, KH.z + 3.5, 0, .82);
const TASOS = npc('f', KH.x + 13.6, KH.z + 2.62, 0, 'Τάσος ο Κουμπάς', lines('tasos',
  ['Έλα, κάθισε! Ξέρεις τάβλι;', 'Εγώ το ’μαθα στα καράβια. Όταν δεν φυσούσε, τι να κάναμε; Παίζαμε μέχρι να σηκωθεί αέρας.', 'Μια φορά στην Πάτρα κέρδισα τον καπετάνιο μου δώδεκα γρόσια. Την άλλη μέρα με έβαλε να τρίβω το κατάστρωμα από το χάραμα.', 'Από τότε έμαθα να τον αφήνω να κερδίζει πότε πότε.'],
  () => ['Μια παρτίδα θα μας έκανε καλό.', 'Τα ζάρια φταίνε σήμερα. Εγώ μια χαρά παίζω.', 'Αν δεις την Ασήμω, πες της πως θα την πληρώσω αύριο.']), {
  id: 'tasos', near: .01, y: -.56, pose(J, t, n, dt) {
    const c = t % 17, at = n.at = lerp(n.at || 0, closeTo(n, 2.7) ? 1 : 0, Math.min(1, dt * 4)), k = 1 - at, roll = kfade(c, .2, 3.4, .4) * k, move = kfade(c, 3.8, 7, .5) * k, rest = kfade(c, 7.4, 13, .6) * k, gaze = kfade(c, 13.2, 16.8, .6) * k, sh = c < 1.7 ? Math.sin(t * 26) * .1 : 0;
    for (const [a, b, q] of [['lL', 'kL', 1], ['lR', 'kR', -1]]) { J[a].rotation.set(-1.5, 0, q * .16); J[b].rotation.x = 1.45 }
    J.body.rotation.x += .1 + .12 * roll + .2 * move + .24 * rest; J.body.rotation.y += -.25 * gaze + turnTo(n) * .25 * at; J.head.rotation.y = lerp(J.head.rotation.y * .4, turnTo(n) * .7, at) - .85 * gaze; J.head.rotation.x += .32 * (roll + move) + .12 * rest; J.head.rotation.z = .2 * rest;
    J.aR.rotation.set(-.55 - .45 * roll - .5 * move + sh, 0, -.2 + .16 * move); J.eR.rotation.x = -.95 + .3 * roll + .35 * move + sh; J.aL.rotation.set(-.55 - .62 * rest, 0, .2 - .22 * rest); J.eL.rotation.x = -.95 - 1.12 * rest;
    const f = clamp((c - 1.7) / .6, 0, 1); DICE.forEach((m, i) => { const go = c > .2 && c < 1.7; m.visible = !go; const e = f * (2 - f); m.position.set(lerp(n.x - .22, n.x - .28 + i * .16, e), .82 + Math.abs(Math.sin(f * PI * 2)) * .09 * (1 - f), lerp(n.z + .62, KH.z + 3.52 + i * .06, e)); m.rotation.set(f * 9 * (1 + i) % (PI * 2) * (f < 1 ? 1 : 0), i * .6 + .4, f < 1 ? f * 7 : 0) });
    const p = clamp((c - 4.4) / 1.6, 0, 1), s = p * p * (3 - 2 * p), od = Math.floor(t / 17) % 2, A = [.075 + .074, .1], B = [-.445 + .074 * 3, -.12], [u, v] = od ? [B, A] : [A, B]; POULI.position.set(KH.x + 13.6 + lerp(u[0], v[0], s), .822 + Math.sin(s * PI) * .1, KH.z + 3.5 + lerp(u[1], v[1], s))
  }
}); COL.splice(COL.indexOf(TASOS.col), 1); // κάθεται πίσω από το τραπέζι, δεν χρειάζεται δικό του εμπόδιο

// Μακρής: στέκεται, παρατηρεί, χέρι στο σελάχι, ματιά προς την είσοδο
const scribeDown = () => Q2 > 2; // ο θάνατος του γραφιά, όπως τον γράφει ήδη η αποστολή στο tefteri.js
function makris(n) {
  const ok = f => [['Εντάξει', () => { f && f(); save(); bye() }]];
  if (scribeDown()) {
    if (KHS.makris > 2) return say(n, 'Και πρόσεχε. Τούτος ξέρει να πολεμάει.', ok());
    return tell(n, ['Ώστε εσύ ήσουν που ξεπάστρεψες τον γραφιά...', 'Κάθισε, παλικάρι μου. Κέρασμα δικό μου σήμερα.', 'Εκείνος ο σκύλος είχε καταστρέψει κόσμο και κοσμάκη. Καλά του έκανες.', 'Λοιπόν, άκου τώρα τι θέλω από σένα.', 'Ένας ληστής με το ασκέρι του έχει ρημάξει τον δρόμο για τον Ζυγό. Προχτές χτύπησαν δυο αγωγιάτες. Τον έναν τον βρήκαμε το πρωί με κομμένο τον λαιμό.', 'Έχω βάλει αμοιβή για το κεφάλι του. Αν σε ενδιαφέρει, θα βρεις το χαρτί καρφωμένο δίπλα στον στάβλο.', 'Και πρόσεχε. Τούτος ξέρει να πολεμάει.'],
      [['Εντάξει', () => { KHS.makris = 3; bye(); quest(4, 'Η πρώτη επικήρυξη', 'Το χαρτί είναι καρφωμένο δίπλα στον στάβλο') }]])
  }
  if (KHS.makris === 2) return say(n, 'Έχουμε καιρό να τα πούμε. Τελείωνε πρώτα με τον γραφιά.', ok());
  if (Q2) return tell(n, ['Ξένος είσαι; Δεν σε θυμάμαι από τα μέρη μας.', 'Έχω μια δουλειά που θέλει άνθρωπο με γερό χέρι. Μα δεν ξέρω ακόμα τι σόι άνθρωπος είσαι.', 'Ακούγονται πολλά τελευταία για τον γραφιά στην αλαταποθήκη. Κι έμαθα πως έχεις κι εσύ δοσοληψίες μαζί του.', 'Ξεμπέρδεψε πρώτα μ’ εκείνον κι έλα να με βρεις.'], ok(() => KHS.makris = 2));
  const B = 'Μου είπαν πως ψάχνεις για δουλειά. Κάτι έχω κατά νου, μα θέλω πρώτα να μάθω δυο πράγματα για σένα.'; KHS.makris ? say(n, B, ok()) : tell(n, ['Εσύ είσαι ο καινούργιος που γυρίζει στην πόλη;', B], ok(() => KHS.makris = 1))
}
const MAKRIS = npc('j', KH.x + 4.25, KH.z - 1.1, .35, 'Δημήτριος Μακρής', makris, {
  id: 'dimitrios_makris', near: 2.9, s: 1.04, mark: () => scribeDown() && KHS.makris < 3 ? '!' : '', pose(J, t, n, dt) {
    const c = t % 21, at = n.at = lerp(n.at || 0, closeTo(n, 5) ? 1 : 0, Math.min(1, dt * 3)), belt = Math.max(kfade(c, 2, 13, .9), .0), gate = kfade(c, 14, 18.5, .8) * (1 - at), scan = Math.sin(t * .28) * .5 * (1 - at) * (1 - gate);
    J.lL.rotation.set(-.04, 0, .07); J.lR.rotation.set(.05, 0, -.07); J.body.rotation.x = -.01 + Math.sin(t * 1.2) * .012; J.body.rotation.y = scan * .2 + gate * .12; J.head.rotation.set(.02, scan + gate * -.45 + turnTo(n) * at * .7, 0);
    J.aR.rotation.set(-.12 - .22 * belt, 0, -.24 - .12 * belt); J.eR.rotation.set(-.3 - 1.2 * belt, 0, .62 * belt); J.aL.rotation.set(-.02, 0, .26); J.eL.rotation.x = -.3
  }
});

/* ---------- πίνακας επικηρύξεων ---------- */
const boardOpen = () => KHS.makris > 2;
SPOTS.push({ place: 'town', ...LANDMARK.board, id: 'board', name: 'Πίνακας επικηρύξεων', mark: () => boardOpen() && !KHS.board ? '!' : '', talk: n => {
  if (!boardOpen()) return say(n, 'Η ανακοίνωση φέρει τη σφραγίδα του καπετάν Μακρή.', [['Εντάξει', bye]]);
  // το όνομα, ο τόπος, η μάχη και η αμοιβή θα μπουν εδώ στην επόμενη φάση
  say(n, 'Επικηρύσσεται ο ληστής που ρήμαξε με το ασκέρι του τον δρόμο για τον Ζυγό.\n\nΥπάρχει αμοιβή για το κεφάλι του.\n\nΚαπετάν Μακρής', [['Εντάξει', () => { const f = !KHS.board; KHS.board = 1; if (f && trk === 4) trk = 0; sfx.get(); bye(); goal(); save() }]])
} });
{ // η νέα κατεύθυνση μπαίνει μόνο όταν την παρακολουθείς ή δεν τρέχει άλλη αποστολή
  const old = track, BOARD = SPOTS[SPOTS.length - 1]; track = () => boardOpen() && !KHS.board && (trk === 4 || !((Q1 > 0 && Q1 < 6) || (Q2 > 0 && Q2 < 4) || (Q3 > 0 && Q3 < 4))) ? ['Διάβασε την επικήρυξη δίπλα στον στάβλο', BOARD] : old();
  const tw0 = townWorld, tw = (dt, rdt) => { tw0(dt, rdt); reveals(rdt); ground.constant = -P.y; for (const m of LANDMARK.rooms) m.visible = place === 'town' && P.fl > 0 }; townWorld = (dt, rdt) => { tw(dt, rdt); const on = place !== 'isles'; LANDMARK.shut.visible = on && !KHS.board; LANDMARK.open.visible = on && !!KHS.board }
}

/* ---------- ο όροφος: σκάλα, χαγιάτι και οντάδες ως δεύτερο επίπεδο. P.fl: 0 κάτω, 1 σκάλα ή όροφος. P.y: ύψος ποδιών ---------- */
{
  // πού χωρά το κέντρο του ήρωα, ήδη μικρότερο όσο η ακτίνα του: [x0, x1, z0, z1] από το κέντρο της αυλής
  const Z = [-1.55, -5.75], WALKUP = [[-15.05, 15.05, -7.55, -6.22], [-15.05, -12.22, -10.75, 1.3], [12.22, 15.05, -10.75, 1.3], [9.08, 9.72, -6.4, -.98], ...ROOMX.flatMap(X => [[X - 3.3, X + 3.3, -10.75, -8.53], [X + DOORX - .2, X + DOORX + .2, -8.7, -7.4]])];
  const fit = o => { let b = 1e9, x = o.x, z = o.z; for (const [x0, x1, z0, z1] of WALKUP) { const X = clamp(o.x, KH.x + x0, KH.x + x1), W0 = clamp(o.z, KH.z + z0, KH.z + z1), d = hyp(X - o.x, W0 - o.z); if (d < b) { b = d; x = X; z = W0; if (!d) return } } o.x = x; o.z = z };
  const old = clampPos; clampPos = (o, r) => {
    if (o !== P || place !== 'town') return old(o, r);
    if (!P.fl && Math.abs(o.x - KH.x - 9.4) < .62 && o.z - KH.z < -1.082 && o.z - KH.z > -1.9) P.fl = 1; // πάτησε το πρώτο σκαλί
    if (!P.fl) return old(o, r);
    fit(o); for (const b of UPBOX) { const dx = o.x - b.x, dz = o.z - b.z, px = b.w + r * .8 - Math.abs(dx), pz = b.d + r * .8 - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) o.x += px * Math.sign(dx || 1); else o.z += pz * Math.sign(dz || 1) } } fit(o);
    const z = o.z - KH.z; P.y = Math.abs(o.x - KH.x - 9.4) < .5 && z > Z[1] ? 3.3 * clamp((Z[0] - z) / (Z[0] - Z[1]), 0, 1) : 3.3; if (z > -1 && P.y < .1) { P.fl = 0; P.y = 0 }
  };
  // τα εφέ του ήρωα βγαίνουν στο ύψος του
  const lift = f => (...a) => { const y = fxY; fxY = P.y; try { return f(...a) } finally { fxY = y } }; for (const k in cast) cast[k] = lift(cast[k]); const keg = cast.keg; cast.keg = () => P.fl ? lift(poor)('Όχι μέσα στο χάνι') : keg(); player = lift(player);
}
