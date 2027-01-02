// Το κοιμητήρι του Μεσολογγίου, έξω από τα ανατολικά σπίτια. Ανοίγει μετά την αναφορά για τον Ζυγό και οδηγεί στο Βασιλάδι.
// FILO.kt: 0 τίποτα, 1 τον έστειλε ο Παπαρρηγόπουλος, 3 άκουσε τη φωνή και ησύχασε το κοιμητήρι, 4 είπε στον Παπαρρηγόπουλο τι βρήκε, 5 παλιό σώσιμο που είχε ήδη πάει στο Βασιλάδι. kk: μάζεψε τα ευρήματα
// Στην προσέγγιση δεν υπάρχει εχθρός και δεν παίζει μουσική. Η επίθεση έρχεται μετά τη φωνή. Τελευταίος βγαίνει ο Αντρέας (rafti.js). Δεν λέει γιατί μίλησε: αυτό το λέει η δεξαμενή.
const KO9 = { x: 3000, z: 400 }, KOG9 = { x: 334.6, z: -46.2 }, AT9 = [-6.1, -8.4], KM9 = { st: 0, n: 0, t: 0, nd: 2, dg: 6, wd: 3, papa: null, on: 0 };
W8.koim = { D: [dsk8(KO9, 0, 0, 10.5), dsk8(KO9, -8, -5, 7.2), dsk8(KO9, 8.5, -4.5, 7), dsk8(KO9, 0, -8, 7.5)], C: [cap8(KO9, 0, 9, .6, 25, 1.7)] };
NAM8.koim = [['Μεγάλο κυπαρίσσι', KO9.x - 8.4, KO9.z - 12.2], ['Οστεοφυλάκιο', KO9.x + 7, KO9.z - 13.5], ['Πύλη', KO9.x + .6, KO9.z + 16]];
{ const old = clampZygos; clampZygos = (o, r) => o.x > 2850 ? clamp8(W8.koim, o, r) : old(o, r) }
G8.koim = new T.Group(); G8.koim.visible = false; scene.add(G8.koim);
RINGS.koim = Array.from({ length: 36 }, (_, i) => ({ x: KO9.x + Math.cos(i / 36 * TAU) * 13.5, z: KO9.z - 3 + Math.sin(i / 36 * TAU) * 12, v: .6 }));
SKY.koim = ['#0c1418', .0235, '#56707f', '#15110c', .235, '#8fa9c2', .80, [-13, 24, -19], .1]; SKY0.koim = SKY.koim; SKY2.koim = SKY.koim; RV.koim = [1.1, .18, 2100];
// ανοιγμένοι τάφοι: x, z, στροφή, πλάτος, μήκος, βάθος
const KPT9 = [[5.2, 2.6, .06, .95, 2.0, 1.25], [9.6, -4.4, -.10, .95, 2.0, 1.2], [-11.6, -2.0, .12, .9, 1.9, 1.1], [3.4, -9.6, -.05, .95, 2.0, 1.25]];
let koDone = 0; function koimB() { // χτίζεται την πρώτη φορά που πας
  if (koDone) return; koDone = 1; aside(0, () => { seed = 18191; const O = KO9, put = put8('koim', O), few = COARSE ? .5 : 1, way = (x, z) => { let m = z > 8 ? Math.abs(x - .6 * (z - 9) / 16) : 9; for (const [a, b, c, d] of [[0, 9, 0, -2], [0, -2, -5.2, -6.4], [0, -2, 7.5, -8]]) { const vx = c - a, vz = d - b, t = clamp(((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz), 0, 1); m = Math.min(m, hyp(x - a - vx * t, z - b - vz * t)) } return m };
    const edge = (x, z) => { let m = 1e9; for (const d of W8.koim.D) m = Math.min(m, hyp(x + O.x - d.x, z + O.z - d.z) - d.r); for (const c of W8.koim.C) { const vx = c.bx - c.ax, vz = c.bz - c.az, t = clamp(((x + O.x - c.ax) * vx + (z + O.z - c.az) * vz) / (vx * vx + vz * vz), 0, 1); m = Math.min(m, hyp(x + O.x - c.ax - vx * t, z + O.z - c.az - vz * t) - c.w) } return m };
    const hh = (x, z) => { const e = edge(x, z), back = clamp((-(x * .569 + z * .822) + 4) / 18, 0, 1), k = clamp((e - 1.6) / 12, 0, 1); return e < 1 ? 0 : k * k * (3 - 2 * k) * (back * 4.6 - (1 - back) * 1.1) + clamp(e - 1, 0, 2) * n3(x * .3, 2, z * .3) * .16 };
    land8('koim', O, -44, 44, -44, 44, COARSE ? 1.4 : .9, hh, (x, z) => clamp((way(x, z) - 1.0) * 1.1, -3.4, 1.3) * .62 + .25 + n3(x * .5, 3, z * .5) * 1.5);
    // πλάκες στο μονοπάτι, φαγωμένες στις άκρες
    lay9('koim', O, slab9(-1.5, 2.0, -2, 24, .86, (x, z, c, h) => Math.abs(x - (z > 8 ? .6 * (z - 9) / 16 : 0)) < 1.15 - .5 * h && h < .86, () => .035, 31));
    // ξερολιθιά γύρω γύρω, χαμηλή προς την κάμερα
    const ring = []; for (let i = 0; i <= 60; i++) { const a = PI / 2 + .17 + i / 60 * (TAU - .34); let r = 6; while (edge(Math.cos(a) * r, Math.sin(a) * r - 3) < .75 && r < 26) r += .12; ring.push([Math.cos(a) * r, Math.sin(a) * r - 3]) }
    const S = []; for (let i = 0; i < ring.length - 1; i++) { const z = (ring[i][1] + ring[i + 1][1]) / 2, x = (ring[i][0] + ring[i + 1][0]) / 2, near = x * .569 + z * .822 > 3; S.push(...dry9([ring[i], ring[i + 1]], near ? .50 : 1.05, .20, () => 0, { br: near ? .30 : .18, lean: -.05 })) } rplace9('koim', O, aside(0, () => [161, 167, 173, 179].map(s => { const g = kRock(s, .5, .32, .5, .4, .55); return ka0(g, (x, y, z, i) => [g.userData.ao[i] * lerp(.62, 1, sm9(-.30, -.12, y)), n3(x * 2 + s, 3, z * 2) > .3 ? .28 : .05, .5]) })), S); // οι πέτρες του topos.js με λιγότερα τρίγωνα: εδώ είναι δυο χιλιάδες
    // η πύλη: δυο κολόνες, το ένα φύλλο κλειστό, το άλλο μισάνοιχτο
    { const f = build().kind(STONE), z = 11.2; for (const q of [-1, 1]) { const x = .08 + q * 1.95; for (let y = 0; y < 6; y++) f(pick(ASL), pick(STN8), [x, .18 + y * .34, z], [0, sr(-.05, .05), 0], [.40, .19, .40], .12); f(Box(.96, .14, .96), '#8f8872', [x, 2.16, z], [0, 0, 0], 1, .1); f(Box(.10, .56, .10), '#8f8872', [x, 2.5, z]); f(Box(.36, .10, .10), '#8f8872', [x, 2.58, z]); col8(O, x, z, .46) } put(f.geo());
      const leaf = () => { const g = build().kind(WOOD); for (let i = 0; i < 6; i++) g(Box(.245, 1.55 + .22 * Math.sin((i + .5) / 6 * PI) + sr(-.04, .03), .045), pick(['#4a3a2a', '#57452f', '#3f3123']), [.15 + i * .27, .86, 0], [0, 0, sr(-.012, .012)], 1, .2); for (const y of [.38, 1.32]) g(Box(1.60, .11, .05), '#3a2c1f', [.80, y, -.045]); g(Box(1.72, .09, .045), '#3a2c1f', [.80, .85, -.05], [0, 0, .56]); g.kind(METAL); for (const y of [.38, 1.32]) g(Box(.34, .05, .065), '#2b2622', [.10, y, .01]); return g.geo() };
      put(leaf(), -1.45, z, -.06); KM9.leaf = put(leaf(), 1.62, z, PI - .95); KM9.leaf.scale.z = -1 }
    // τάφοι σε σειρές, κρατούν απόσταση από δρόμο και λάκκους
    const G = []; for (const [z, xs] of [[4.6, [-8.2, -5.2, 7.9]], [.2, [-6.6, -3.5, 3.0, 8.6, 11.8]], [-4.6, [-13.0, -9.6, 3.2, 6.2, 12.9]], [-9.6, [6.3, 9.6, -11.8]], [-13.6, [-2.9, .2, 3.4]]]) for (const x of xs) if (way(x, z + 1) > 1.35 && !KPT9.some(p => Math.abs(p[0] - x) < 1.5 && Math.abs(p[1] - z - 1) < 2.3)) G.push([x, z]);
    G.forEach(([x, z], i) => { put(TOMB9[[0, 5, 2, 7, 1, 4, 3, 6][(i * 5) % 8]], x + sr(-.12, .12), z, sr(-.06, .06)).rotation.z = sr(-.03, .03); col8(O, x, z + .1, .42); if (i % 4 === 1) { const fl = flame(O.x + x + .3, .24, O.z + z + .42, .14); G8.koim.attach(fl) } });
    // οι λάκκοι, με το χώμα δίπλα και ό,τι έμεινε
    KPT9.forEach(([x, z, a, w, d, h], i) => { const m = new T.Mesh(new T.PlaneGeometry(w + .5, d + .5).rotateX(-PI / 2), pitMat(w, d, h)); m.position.set(O.x + x, .035, O.z + z); m.rotation.y = a; m.renderOrder = 1; G8.koim.add(m); m.updateMatrixWorld(true); m.material.uniforms.im.value.copy(m.matrixWorld).invert(); box8(O, x, z, w / 2 - .05, d / 2 - .05);
      const f = build().kind(CLOTH), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u + s * v, z - s * u + c * v]; for (const [u, v, r, H, sx, sz] of [[-w / 2 - .66, -.1, .56, .40, 1, 1.7], [-w / 2 - .55, .65, .38, .24, 1, 1.2], [w / 2 + .42, -.35, .32, .16, 1, 1.5]]) { const [px, pz] = at(u, v); f(heap8(r, H, x + u), pick(['#4f3b2a', '#5a4430', '#46331f']), [px, -.01, pz], [0, a + sr(-.2, .2), 0], [sx, 1, sz], .12) } for (let k = 0; k < 20; k++) { const [px, pz] = at((k < 14 ? -1 : 1) * (w / 2 + sr(.12, 1.2)), sr(-.55, .55) * d), r = sr(.025, .08); f(Ico(1, 1), pick(['#4a3626', '#57422d']), [px, r * .5, pz], [sr(3), sr(3), 0], [r, r * .75, r * 1.1], .2) }
      f.kind(WOOD); for (let k = 0; k < 2; k++) { const [px, pz] = at(w / 2 + .5 + k * .25, .5 + k * .2); f(Box(.22, .045, 1.5), pick(['#5a4833', '#4b3b29']), [px, .06 + k * .05, pz], [sr(-.03, .03), a + sr(-.5, .5), sr(-.05, .05)], 1, .2) } f.kind(CLOTH); { const [px, pz] = at(.28, -d / 2 - .1); sheet7(f, '#a39a84', 14, 12, (u, v) => [px + (u - .5) * .8 + .05 * Math.sin(v * 9), .03 + .05 * Math.abs(n3(u * 4 + i, v * 4, 1)) + .07 * Math.exp(-((v - .5) ** 2) * 9), pz + (.5 - v) * .9], (u, v) => { const n = .7 + .3 * n3(u * 6, v * 6, i); return [n, n * .97, n * .9] }, .01) } put(f.geo());
      const t = put(TOMB9[[3, 6, 1, 5][i]], x + c * 0 + .35, z - d / 2 - .55, .25 * (i % 2 ? 1 : -1)); t.rotation.z = (i % 2 ? .22 : -.18); t.scale.set(1, 1, .36); col8(O, x + .3, z - d / 2 - .5, .38) });
    // ο τάφος του Αντρέα: φρέσκο χώμα, στρωτό σαν στρίφωμα, ξύλινος σταυρός με στεγάκι
    { const [x, z] = AT9, f = build().kind(CLOTH); f(heap8(.72, .30, 5), '#4d3a29', [x, -.02, z + 1.05], [0, 0, 0], [.74, 1, 1.42], .1); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; f.kind(STONE)(pick(ASL), pick(STN8), [x + Math.cos(a) * .66, .03, z + 1.05 + Math.sin(a) * 1.16], [0, -a + PI / 2, 0], [.13, .09, .11], .12) }
      f.kind(WOOD); f(Box(.12, 1.5, .09), '#6b5236', [x, .75, z]); f(Box(.70, .12, .085), '#6b5236', [x, 1.10, z]); for (const q of [-1, 1]) f(Box(.50, .035, .22), '#4b3823', [x + q * .20, 1.60, z], [0, 0, q * -.62]); f.kind(PLASTER); f(Box(.40, .16, .012), '#a89c80', [x, 1.10, z + .050]); f.kind(METAL); f(Box(.15, .19, .15), '#5b4a2a', [x + .36, .14, z + .38]); put(f.geo()); KM9.fl = flame(O.x + x + .36, .16, O.z + z + .38, .13); G8.koim.attach(KM9.fl); col8(O, x, z + .05, .30);
      // κόκκινη κλωστή και το κομμάτι από παιδικό πουκάμισο, στη βάση του σταυρού
      const g = build().kind(CLOTH); g(new T.TubeGeometry(new T.CatmullRomCurve3([[.05, .44, .05], [.10, .30, .09], [.03, .20, .12], [.13, .13, .20], [.25, .16, .30], [.34, .10, .44]].map(p => new T.Vector3(x + p[0], p[1], z + p[1 + 1]))), 24, .0075, 5), '#a81f1c'); sheet7(g, '#b9ae95', 10, 10, (u, v) => { const r = .035 * n3(u * 5, v * 5, 2); return [x - .30 + u * .26 + r, .235 + .035 * Math.sin(u * 6 + v * 4) + .03 * v, z + .46 - v * .24 + r] }, (u, v) => { const e = u > .82 || v < .1 ? .7 : 1; return [e, e * .97, e * .9] }, .006); KM9.klo = put(g.geo());
      const s9 = build().kind(STONE); for (let i = 0; i < 60; i++) { const a = sr(TAU), r = sr(.1, .55); s9(Ico(1, 0), '#d8d5cb', [x + .2 + Math.cos(a) * r, .22 * Math.max(0, 1 - r) + .03, z + 1.5 + Math.sin(a) * r], [sr(3), sr(3), 0], sr(.010, .026)) } KM9.sal = put(s9.geo()); KM9.sal.visible = false }
    // κυπαρίσσια
    { const mk = (n, R, H, sd) => { seed = sd; const f = build(); cypr7(f, Math.round(n * (COARSE ? .55 : 1)), R, H); return f.geo() }, big = mk(2600, 1.35, 10.5, 77), sm = [mk(1400, .92, 6.4, 78), mk(1200, .80, 5.4, 79)]; const b = put(big, -8.4, -12.2); occ8(O, -8.4, -12.2, 1.1, 1.1, 10, b); col8(O, -8.4, -12.2, .55); [[-15.2, -7.2], [-14.6, 1.0], [14.8, -9.6], [16.2, -2.0], [9.8, -14.6], [-3.0, 14.4], [4.4, 14.8], [-.6, -17.2]].forEach(([x, z], i) => { const m = put(sm[i % 2], x, z, sr(TAU)); m.scale.multiplyScalar(sr(.86, 1.12)); occ8(O, x, z, .8, .8, 6.2, m); col8(O, x, z, .4) });
      const L = []; for (let i = 0; i < 400 && L.length < 26; i++) { const x = sr(-40, 40), z = sr(-40, 12); if (edge(x, z) < 6 || x * .569 + z * .822 > -4 || L.some(q => hyp(q[0] - x, q[2] - z) < 4)) continue; L.push([x, hh(x, z) - .1, z, sr(.7, 1.15)]) } many9('koim', O, sm[0], L, 60) }
    // οστεοφυλάκιο: χαμηλό, με μαύρο άνοιγμα και το παράθυρο σπασμένο
    { const X = 7.0, Z = -13.6, f = build(); f.kind(PLASTER); f(Box(3.0, 1.9, 2.4), '#a69d87', [X, .95, Z]); f(Box(.9, 1.35, .06), '#0c0b0a', [X - .3, .70, Z + 1.2]); f(Box(.42, .36, .06), '#0c0b0a', [X + .95, 1.15, Z + 1.2]); f.kind(WOOD); f(Box(1.1, .10, .12), '#3f3123', [X - .3, 1.42, Z + 1.24]); f(Box(.10, 1.4, .05), '#4a3a2a', [X + .26, .7, Z + 1.34], [0, .9, .08]); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 11; k++) { if (sr() < .10) continue; const u = i / 5 + .07; f.kind(PLASTER)(TILEP, pick(['#6a3527', '#76402c', '#56291d']), [X + q * (1.68 - u * 1.66), 1.86 + u * .78, Z - 1.28 + k * .243], [0, q * PI / 2 + sr(-.06, .06), 0], [1.1, 1.1, 1], .12) } f.kind(BONE); for (let i = 0; i < 9; i++) f(Sph(.085, 10, 8), pick(['#a69a7c', '#8f8468']), [X - .55 + (i % 4) * .17, .09 + (i > 3 ? .14 : 0) + (i > 6 ? .13 : 0), Z + 1.32 + sr(.10)], [sr(3), sr(3), 0], [1, 1.05, 1.2], .15); const m = put(f.geo()); box8(O, X, Z, 1.65, 1.35); occ8(O, X, Z, 1.8, 1.5, 2.8, m); torch8(put, O, X + 1.2, 1.5, Z + 1.22) }
    // λίγο φως: δυο φανάρια, το ένα στην πύλη
    for (const [x, z] of [[-2.75, 11.9], [-3.6, -6.0]]) { const p = build().kind(WOOD); p(Cyl(.05, .075, 2.7, 8), '#3a3026', [0, 1.2, 0], [.03, 0, .04], 1, .2); p(Box(.46, .055, .055), '#3a3026', [.17, 2.42, 0]); put(p.geo(), x, z); lant8(put, O, x + .36, 1.98, z); col8(O, x, z, .18) }
    // ασφόδελοι, ξερά χόρτα, φύλλα, σκόρπιες πέτρες
    const T9 = [[], [], []]; for (let i = 0; i < 5200 * few; i++) { const x = sr(-22, 22), z = sr(-22, 24), e = edge(x, z); if (way(x, z) < 1.1 || e > 9 || KPT9.some(p => hyp(p[0] - x, p[1] - z) < 1.7) || hyp(x - AT9[0], z - AT9[1] - 1) < 1.5) continue; const k = n3(x * .35, 5, z * .35); if (k < -.05 && e < 0) continue; T9[i % 3].push([x, hh(x, z) - .01, z, sr(.6, 1.15)]) }
    const tuft = (cols, n, h) => { const f = build().kind(CLOTH); for (let i = 0; i < n; i++) { const a = sr(TAU), r = sr(.02, .15), l = h * sr(.5, 1); f(new T.PlaneGeometry(.014, l), pick(cols), [Math.cos(a) * r, l * .46, Math.sin(a) * r], [sr(-.35, .35), a, sr(-.35, .35)], 1, .2) } return f.geo() }; many9('koim', O, tuft(['#5a5f38', '#6d6a42', '#4a5330'], 18, .44), T9[0], 22); many9('koim', O, tuft(['#7d7350', '#8a7d55', '#666040'], 16, .52), T9[1], 20); many9('koim', O, bloom9(['#cfcabb', '#bdb7a8'], 6), T9[2].filter((_, i) => i % 7 === 0), 18);
    const R9 = []; for (let i = 0; i < 260 * few; i++) { const x = sr(-16, 16), z = sr(-16, 22); if (edge(x, z) > 2) continue; R9.push([x, hh(x, z) + .01, z, sr(.05, .16), sr(-.3, .3), sr(TAU), sr(-.3, .3)]) } rplace9('koim', O, [SG9[0], SG9[1]], R9, false);
    KM9.mist = Array.from({ length: COARSE ? 8 : 16 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: fumT, transparent: true, depthWrite: false, opacity: 0, color: '#7f959b', fog: false })); m.rotation.y = sr(6); m.scale.set(sr(8, 13), 1, sr(5, 8)); m.renderOrder = 4; m.position.set(O.x + sr(-14, 14), sr(.25, .8), O.z + sr(-14, 18)); G8.koim.add(m); return { m, x: m.position.x, ph: sr(9) } });
    G8.koim.traverse(m => { if (m.isMesh && !m.isInstancedMesh) m.updateMatrix() })
  })
}
{ const old = enter; enter = (...a) => { if (a[0] === 'koim') koimB(); KM9.st = 0; papaOff9(); const r = old(...a); if (a[0] === 'koim') { region = 3; KM9.nd = 2; KM9.dg = 4 } return r } }

/* ---------- η ανατολική έξοδος της πόλης ---------- */
// η παλιά πύλη έφυγε. Το δρομάκι που ανεβαίνει βόρεια και βγαίνει από τη μάντρα είναι στο dromaki.js
const koGo = () => fadeTo(() => { enter('koim', KO9.x + .6, KO9.z + 22.5, PI); toast('Το κοιμητήρι', ''); save() }, 'Παίρνεις το μονοπάτι με τα κυπαρίσσια');
SPOTS.push({ place: 'town', x: KOG9.x, z: KOG9.z, name: 'Το κοιμητήρι', id: 'koim', get verb() { return FILO.kt ? 'Πήγαινε: ' : undefined }, mark: () => FILO.kt > 0 && FILO.kt < 4 ? '!' : '', talk: n => FILO.kt ? koGo() : say(n, 'Από εδώ πάει ο δρόμος για το κοιμητήρι. Φαίνονται τα κυπαρίσσια.\n\nΔεν έχεις δουλειά εκεί ακόμα.') });
SPOTS.push({ place: 'koim', x: KO9.x + .6, z: KO9.z + 23.6, name: 'Μισολόγγι', id: 'kout', verb: 'Γύρνα: ', talk: () => { if (FILO.kt === 3) return papaMeet9(); fadeTo(() => { toTown(KOG9.x - .3, KOG9.z + 3.4); P.a = .1 }) } });

/* ---------- ευρήματα ---------- */
const ks9 = (x, z, o) => SPOTS.push({ place: 'koim', x: KO9.x + x, z: KO9.z + z, mark: () => '', ...o });
ks9(5.2 - 1.25, 2.9, { name: 'Ανοιγμένος τάφος', id: 'kt1', talk: n => once(n, 'Το φέρετρο λείπει. Το σάβανο το άφησαν, διπλωμένο στα τέσσερα.') });
ks9(9.6 - 1.25, -4.1, { name: 'Ανοιγμένος τάφος', id: 'kt2', talk: n => once(n, 'Στον σταυρό γράφει «γραμματικός του λιμεναρχείου». Πέθανε την άνοιξη.\n\nΑνάμεσα στα χώματα γυαλίζει η βέρα του. Δεν την πήρε κανείς.') });
ks9(-11.6 + 1.2, -1.8, { name: 'Ανοιγμένος τάφος', id: 'kt3', talk: n => once(n, 'Ένας αγωγιάτης του Ζυγού. Δίπλα στον λάκκο, ίχνη από ρόδα κάρου. Μπήκε άδειο και βγήκε βαρύ.') });
ks9(AT9[0], AT9[1] + 2.5, { name: 'Ο τάφος του Αντρέα', id: 'kand', free: () => 0, on: () => KM9.st !== 6 && (KM9.st < 1 || FILO.kt > 2), mark: () => FILO.kt === 1 && KM9.st < 1 || FILO.kt === 3 && !FILO.kk ? '!' : '', talk: n => {
  if (FILO.kt > 2 && !FILO.kk) return tell(n, [(FILO.ra ? 'Το χώμα το έστρωσες εσύ. Στην άκρη όμως κάποιος το έπιασε από μέσα, με τάξη, σαν στρίφωμα.' : 'Το χώμα είναι στρωτό. Κάποιος το άνοιξε και το ξαναέκλεισε, με τάξη, σαν στρίφωμα.') + '\n\nΣτη βάση του σταυρού, μια κόκκινη κλωστή μπαίνει μέσα στη γη. Την τραβάς. Κάποιος, από την άλλη άκρη, την κρατάει.', ['Δίπλα της ένα κομμάτι από παιδικό πουκάμισο. Το ένα μανίκι είναι ραμμένο με ψιλή βελονιά. Το χώμα πάνω του είναι σημερινό.', 'chaimali'], 'Ανάμεσα στους σβόλους ασπρίζει κάτι. Το βάζεις στη γλώσσα σου.\n\nΑλάτι. Χοντρό, από τη θάλασσα. Εδώ δεν έχει δουλειά το αλάτι.'], [['Κράτησε λίγο στη χούφτα σου', () => { FILO.kk = 1; sfx.get(); bye(); goal(); save() }]]);
  if (FILO.kt > 2 && !FILO.ra && FILO.dx < 4) return say(n, 'Μια κόκκινη κλωστή βγαίνει από το χώμα. Τεντώνει και χαλαρώνει, σαν να την τραβάει κάποιος.', [['Τράβα κι εσύ', rstart9], ['Άφησέ την', bye]]);
  if (KM9.ck) return say(n, 'Το χώμα κουνιέται ακόμα.', [['Τράβα την κλωστή', rstart9], ['Όχι ακόμα', bye]]);
  if (FILO.kt > 2) return once(n, FILO.dx > 3 ? 'Ησυχία. Μόνο ο αέρας στα κυπαρίσσια.\n\nΣτη βάση του σταυρού κάποιος άφησε ένα παιδικό πουκάμισο. Τελειωμένο.' : 'Βάζεις το αυτί σου στο χώμα. Τίποτα.\n\nΉ κάποιος κρατάει κι εκείνος την ανάσα του.');
  say(n, 'Ο μόνος τάφος που δεν τον πείραξε κανείς. Έτσι φαίνεται.\n\nΣτη βάση του σταυρού είναι πιασμένη μια κόκκινη κλωστή κι ένα κομμάτι από παιδικό πουκάμισο.', [['Γονάτισε και αφουγκράσου', kneelKo9], ['Όχι ακόμα', bye]]) } });

/* ---------- «μια βελονιά ακόμα» ---------- */
const ndl9 = (v = 1) => at({ x: KO9.x + AT9[0], z: KO9.z + AT9[1] + 1 }, () => { nz(.035, 5200, 5, .16 * v, 2800); setTimeout(() => nz(.16, 1900, 1.2, .05 * v, 3600), 110) });
function kneelKo9() {
  bye(); const X = KO9.x + AT9[0], Z = KO9.z + AT9[1]; KM9.st = 1; KM9.kn = 0;
  stage({ vol: 0, song: '', roles: {}, hx: X + .15, hz: Z + 2.55, ha: PI, script: [
    [2.4, () => { KM9.dn = 1 }, null], [1.5, () => ndl9(1.5), null], [1.9, () => ndl9(1.7), null], [1.3, null, ['Κάτω από το χώμα', 'Στάσου λίγο, παιδί μου…\n\nΜια βελονιά ακόμα.']], [3.6, () => { KM9.hs = 1 }, null], [.1, () => { nz(1.6, 110, .7, .8, 40, 'lowpass'); if (!calm) shake = Math.max(shake, .18) }, null]
  ], tick(dt) { KM9.kn = lerp(KM9.kn, KM9.dn ? 1 : 0, Math.min(1, dt * 2.6)); const k = KM9.kn, J = hero.J; hero.J.blade.visible = false; if (k < .02) return; hero.g.position.y -= .44 * k; J.lL.rotation.set(-1.50 * k, 0, .10 * k); J.kL.rotation.x = 1.52 * k; J.fL && (J.fL.rotation.x = 0); J.lR.rotation.set(.10 * k, 0, -.06 * k); J.kR.rotation.x = 1.60 * k; J.body.rotation.set(.42 * k, 0, .10 * k); J.head.rotation.set(.34 * k, .35 * k, .22 * k); hand(J, 'R', [-.12, lerp(1.0, .62, k), .42], -.4); hand(J, 'L', [.16, lerp(1.0, .92, k), .36], .3) },
    end() { KM9.dn = KM9.kn = 0; KM9.hs = 0; KM9.st = 2; KM9.n = 0; KM9.t = .6; goal() } })
}
// οι λάμιες και οι βρυκόλακες που φύλαγαν παλιά το τρίτο νησάκι. Βγαίνουν από τους ανοιγμένους τάφους, η μεγάλη τελευταία
const KWV9 = ['vvvc', 'llvvcc', 'lvvvcc', 'Lvvcc'];
function koimStep(dt) {
  if (P.dead) return; if (KM9.st !== 2) return; const live = E.filter(e => e.st !== 'dead').length; if (live > (KM9.n && KM9.n < KWV9.length ? HARD.mix + (P.lv > 9 ? 1 : 0) : 0)) return; if ((KM9.t -= dt) > 0) return;
  if (KM9.n < KWV9.length) { const L = KWV9[KM9.n]; [...L].forEach((c, i) => { let p = KPT9[(i + KM9.n) % KPT9.length], x = KO9.x + p[0], z = KO9.z + p[1] + p[4] / 2 + .6; if (hyp(x - P.x, z - P.z) < 3) { p = KPT9[(i + KM9.n + 1) % KPT9.length]; x = KO9.x + p[0]; z = KO9.z + p[1] + p[4] / 2 + .6 } const e = spawn(c, x + rnd(-.7, .7), z + rnd(-.2, .6)); e.tm = e.rise0 = rnd(.9, 1.6) + i * .12; spark(x, .1, z, 10, '#5a4430', { v: 1.6, up: 2.4, k: .6, s: .25 }) }); KM9.n++; KM9.t = .9; if (KM9.n === 1) { nz(1.1, 120, .7, .8, 40, 'lowpass'); tn(58, 40, 1.2, .4) } return }
  if (!FILO.ra) return rstart9(); // rafti.js: βγαίνει ο ίδιος
  KM9.st = 3; if (FILO.kt < 3) FILO.kt = 3; duck = 0; duckT = 3; P.hp = S.hp; P.raki = Math.max(P.raki, 3); P.fys = Math.max(P.fys, 6); drop(KO9.x + AT9[0] + 1.6, KO9.z + AT9[1] + 2.8, loot7(P.lv + 1, 2)); goal(); save()
}
{ const old = townStep; townStep = dt => place === 'koim' ? koimStep(dt) : old(dt) }
{ const old = fall; fall = () => { if (place !== 'koim') return old(); clearFoes(); enter('koim', KO9.x + .6, KO9.z + 20.5, PI); P.dead = 0; P.hp = S.hp; P.fys = Math.max(P.fys, 6); P.keg = Math.max(P.keg, 1); P.raki = Math.max(P.raki, 3); P.inv = 2; toast('Ο Χάρος σ’ άφησε να φύγεις', 'Ξυπνάς έξω από την πύλη'); goal() } }

/* ---------- ο Παπαρρηγόπουλος στην πύλη ---------- */
function papaOff9() { if (KM9.papa) { scene.remove(KM9.papa.r.g); KM9.papa = null } }
function papaMeet9() {
  if (KM9.papa || cine) return; const X = KO9.x + .6, Z = KO9.z; papaOff9(); const q = KM9.papa = role0('p', X + 1.0, Z + 24.6, { a: PI, face: P, tx: X - .3, tz: Z + 16.0, sp: 1.5 }); KM9.st = 4; let out = 0;
  stage({ vol: .25, song: '', roles: { q }, hx: X - .5, hz: Z + 13.7, ha: 0, script: [
    [2.6, null, [PAPA.n, 'Μη φοβηθείς, εγώ είμαι. Δεν άντεξα να περιμένω στην εκκλησία.\n\nΆκουσα τις κουμπουριές. Ύστερα δεν άκουσα τίποτα, κι αυτό ήταν χειρότερο.']],
    [.3, null, [PAPA.n, FILO.kk ? '(Ανοίγεις τη χούφτα σου. Κοιτάζει το αλάτι.)\n\nΑλάτι. Μέσα σε τάφο.' : '(Κοιτάζει τα τσαρούχια σου. Σκύβει και πιάνει κάτι άσπρο από τη σόλα.)\n\nΑλάτι. Μέσα σε κοιμητήρι.']],
    [1.2, null, [PAPA.n, 'Κι εκείνος;', [['Ράβει.']]]], [2.6, null, null]
  ], end() { if (out) return; out = 1; FILO.kk = 1; vasGo(() => { FILO.kt = 4; ZYG.gr = 1; save(); fadeTo(() => { papaOff9(); toStam9() }, 'Γυρίζετε από άλλον δρόμο ο καθένας') }) } })
}

/* ---------- στόχοι, ήχος, κάθε καρέ ---------- */
const koGoal = () => FILO.kt === 1 ? KM9.st === 2 ? ['Κράτα τους μακριά', null] : ['Βρες τον τάφο του Αντρέα, κοντά στο μεγάλο κυπαρίσσι', SP('kand')] : FILO.kt === 3 ? FILO.kk ? ['Γύρνα στην πύλη', { x: KO9.x + .6, z: KO9.z + 15 }] : ['Κοίτα τον τάφο από κοντά', SP('kand')] : ['Το κοιμητήρι του Μεσολογγίου', null];
{ const old = townGoal; townGoal = () => { if (place !== 'koim') return old(); $('#place').textContent = 'Το κοιμητήρι'; $('#goal').textContent = koGoal()[0] } }
{ const old = questTarget; questTarget = () => place === 'koim' ? koGoal()[1] : old() }
{ const old = townArrow; townArrow = draw => { if (place !== 'koim') return old(draw); const t = questTarget(); if (t && hyp(t.x - P.x, t.z - P.z) > 4.5) draw(Math.atan2(t.x - P.x, t.z - P.z)) } }
{ const old = song7; song7 = () => place === 'koim' ? 'tafoi' : old() }
{ const old = battle7; battle7 = () => place === 'koim' ? 'tafoi' : old() } // όχι μουσική μάχης ανάμεσα στους τάφους
{ const old = townWorld; townWorld = (dt, rdt) => {
  old(dt, rdt); if (place !== 'koim') return; waterMesh.visible = false; const t = time, d = hyp(P.x - KO9.x - AT9[0], P.z - KO9.z - AT9[1] - 1);
  PITU.sk.value.copy(hemi.color).multiplyScalar(hemi.intensity); PITU.gr.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity); PITU.sn.value.copy(moon.color).multiplyScalar(moon.intensity); PITU.sd.value.set(sun.x, sun.y, sun.z + 2).normalize(); PITU.fg.value.copy(scene.fog.color); PITU.fd.value = scene.fog.density;
  for (const m of mists) m.visible = false; for (const q of KM9.mist || []) { q.m.position.x = q.x + Math.sin(t * .05 + q.ph) * 3; q.m.material.opacity = .30 + .09 * Math.sin(t * .19 + q.ph * 2) } if (KM9.leaf) KM9.leaf.rotation.y = PI - .95 + Math.sin(t * .43) * .05 + Math.sin(t * 1.1) * .02; if (KM9.klo) KM9.klo.visible = !FILO.kk; if (KM9.sal) KM9.sal.visible = FILO.kt > 2 && !FILO.kk;
  const fight = KM9.st === 2 || KM9.st === 6; if (!fight) { duck = 0; duckT = .4 } // σιωπή. Μόνο αέρας, σκύλος μακριά, βελόνα
  if (paused && !cine) return; if ((KM9.wd -= rdt) < 0) { KM9.wd = rnd(3, 6.5); nz(rnd(1.8, 3.2), rnd(900, 1700), .5, rnd(.035, .07), rnd(500, 1100)); if (rnd() < .35 && KM9.leaf) creak({ x: KO9.x + 1.6, z: KO9.z + 11 }, .35) } if (!fight && (KM9.dg -= rdt) < 0) { KM9.dg = rnd(9, 20); const o = { x: P.x + 24, z: P.z + 10 }; ix('dog', { at: o, v: .5 }) || at(o, () => { for (let i = 0; i < 3; i++) setTimeout(() => { tn(330, 150, .12, .10, 'sawtooth'); nz(.1, 800, 1, .08, 400) }, i * 420) }) }
  if (FILO.kt === 1 && KM9.st < 1 && d < 10 && (KM9.nd -= rdt) < 0) { KM9.nd = rnd(2.1, 3.0); ndl9(clamp((11 - d) / 8, .15, 1)) }
  if (FILO.kt === 3 && FILO.kk && KM9.st < 4 && !paused && !E.length && P.z - KO9.z > 11.8) papaMeet9()
} }
if (typeof MILE !== 'undefined') { MILE.push({ k: 'y', on: s => s.fil && (s.fil.kt === 3 || s.fil.kt === 4), x: () => 'Ο ράφτης ράβει ακόμα, κάτω από το χώμα' }); ISTO.y = [2, () => 'Πήγα νύχτα στο κοιμητήρι. Γονάτισα στον τάφο του Αντρέα και τον άκουσα: «Μια βελονιά ακόμα». Ύστερα βγήκαν οι άλλοι από τους λάκκους. Βρήκα κλωστή, ένα παιδικό μανίκι και χοντρό αλάτι της θάλασσας.'] }
