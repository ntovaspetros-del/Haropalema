// Σώματα των εχθρών: φυσικό περπάτημα στους ανθρώπους του βουνού και στους νεκρούς, δική του σιλουέτα και εκφοβισμός σε κάθε μικρό μπόσι, και οι κομμένοι που σέρνονται.
/* ---------- περπάτημα και κορμός ---------- */
// zs, xs: πόσο ανοιχτά στέκει. cr: πόσο λυγίζει τα γόνατα. lim: κουτσαίνει, 0 ως 1. hun: καμπούρα. sw: πόσο λικνίζεται. wd: πόσο ανοιχτά περπατά
const SOM = {
  β: { zs: .17, xs: .085, cr: .055, sw: 1, wd: .02 }, φ: { zs: .13, xs: .07, cr: .035, sw: .8, wd: .01 }, σ: { zs: .15, xs: .12, cr: .045, sw: 1.5, wd: .045, hun: .04 }, δ: { zs: .10, xs: .09, cr: .06, sw: 1.2, lim: .75, hun: .22 },
  υ: { zs: .10, xs: .09, cr: .06, sw: 1.7, lim: .55, hun: .20 }, v: { zs: .08, xs: .06, cr: .04, sw: 1.2, lim: .65, hun: .12 }, d: { zs: .12, xs: .08, cr: .03, sw: 1.1, lim: .35, hun: .20 }, g: { zs: .05, xs: .045, cr: .0, sw: .4, hun: .13 }
};
const gaOf = {}; for (const k in SOM) { const s = SPEC[k]; gaOf[k] = { a: s.leg[1] - s.kn[1], b: s.kn[1] - XB.f, h: s.leg[1] - XB.f } }
function soma7(e, dt, w) { // μετά τη στάση: τα πόδια από την πραγματική κίνηση, ο κορμός μοιρασμένος σε μέση και θώρακα
  const J = e.J, o = SOM[e.k], B = J.body.rotation, k = 1 / e.sc; if (e.ph7 === undefined) Object.assign(e, { ph7: rnd(1), gt7: 0, br7: 0, vx7: 0, vz7: 0, ox7: e.x, oz7: e.z, ax7: 0, az7: 0, sd7: 1 });
  if (dt > 0) { let vx = (e.x - e.ox7) / dt, vz = (e.z - e.oz7) / dt; const v = hyp(vx, vz); if (v > 11) { vx = e.vx7; vz = e.vz7 } const q = 1 - Math.exp(-dt * 11), nx = lerp(e.vx7, vx, q), nz0 = lerp(e.vz7, vz, q), a = 1 - Math.exp(-dt * 10); e.ax7 = lerp(e.ax7, (nx - e.vx7) / dt, a); e.az7 = lerp(e.az7, (nz0 - e.vz7) / dt, a); e.vx7 = nx; e.vz7 = nz0 } e.ox7 = e.x; e.oz7 = e.z;
  const s = Math.sin(e.a), c = Math.cos(e.a), f = (e.vx7 * s + e.vz7 * c) * k, r = (e.vx7 * c - e.vz7 * s) * k, n = Math.min(1, hyp(f, r) / 3.9), af = e.ax7 * s + e.az7 * c, ar = e.ax7 * c - e.az7 * s;
  const G9 = gait7(J, dt, f, r, n, { s: e, g: gaOf[e.k], zs: o.zs, xs: o.xs, cr: o.cr + (e.crb7 || 0), lim: o.lim, wd: o.wd, brake: f > .4 ? -af / 40 : 0 }), sw = G9.sw * o.sw, br = Math.sin(time * 1.6 + e.max), low = Math.sin(e.ph7 * TAU) * G9.g;
  if ((e.lift || 0) > -.2) e.g.position.y -= G9.dip * e.sc; J.hip.position.y = SPEC[e.k].hip;
  const pit = clamp(.10 * n * Math.sign(f || 1) + af * .006, -.20, .30), rol = clamp(-ar * .006, -.18, .18) + (o.lim || 0) * low * .10, hx = (o.hun || 0) + (e.el ? .06 : 0), X = B.x, Y = B.y, Z = B.z;
  J.hip.rotation.set(pit * .4, -sw * .10, rol * .7 + sw * .035); B.set(X * .4 + pit * .3, Y * .4 + sw * .05, Z * .4 - rol * .3); J.ch.rotation.set(X * .6 + pit * .3 + hx + br * .012, Y * .6 + sw * .20, Z * .6 - rol * .3 - sw * .05);
  const H = J.head.rotation; H.x -= hx * .85 + pit * .8; H.y += clamp(adiff(e.a, angTo(e, P)), -.7, .7) * .6 - sw * .12; H.z -= rol * .4;
  // ο δαιμονισμένος τινάζεται: κάτι άλλο κρατά τα νήματα
  if (e.k === 'δ') { if ((e.sp7 = (e.sp7 === undefined ? rnd(1, 3) : e.sp7) - dt) < 0) { e.sp7 = rnd(1.1, 3.4); e.sj7 = 1; e.sd7 = rnd() < .5 ? -1 : 1 } e.sj7 = Math.max(0, (e.sj7 || 0) - dt * 4.2); const q = Math.sin(e.sj7 * PI) * e.sj7; H.z += e.sd7 * q * .75; H.x -= q * .35; J.ch.rotation.z -= e.sd7 * q * .28; J.ch.rotation.y += e.sd7 * q * .22; J.aL.rotation.z += q * .4 }
}
/* ---------- σιλουέτες: κάθε μικρό μπόσι φαίνεται από μακριά ποιο είναι ---------- */
// ch: θώρακας, ar: χέρια, fo: πήχεις, hd: κεφάλι
const SHP = { σ: { ch: [1.10, 1.02, 1.16], ar: [1.10, 1, 1.10], hd: .96 }, d: { ch: [1.08, 1.0, 1.10], ar: [1, 1.06, 1], fo: [1.12, 1.12, 1.12], hd: 1.02 }, g: { ch: [.94, 1.05, .94], ar: [.92, 1.03, .92], fo: [.95, 1.12, .95], hd: 1.06 }, el: { ch: [1.16, 1.03, 1.20], ar: [1.12, 1.02, 1.12], fo: [1.08, 1.02, 1.08], hd: .95 } };
function shape7(e) { const q = SHP[e.k] || (e.el && 'βφδυv'.includes(e.k) ? SHP.el : null), J = e.J; if (!q || !J.ch) return; J.ch.scale.set(...q.ch); J.head.scale.set(q.hd / q.ch[0], q.hd / q.ch[1], q.hd / q.ch[2]); for (const s of 'LR') { J['a' + s].scale.set(q.ar[0] / q.ch[0], q.ar[1] / q.ch[1], q.ar[2] / q.ch[2]); if (q.fo) J['e' + s].scale.set(...q.fo) } }
{ const old = gear7; gear7 = e => { old(e); if (e.J.ch && HUM.includes(e.k)) for (const c of [...e.J.body.children]) if (!c.isBone) e.J.ch.add(c); // ό,τι κρέμεται στο στήθος ακολουθεί τον θώρακα
  shape7(e); if (e.k === 'ξ') cutGear(e) } }

/* ---------- εκφοβισμός ---------- */
// Ένας τη φορά, από απόσταση, και στο μεταξύ είναι ανοιχτός. Αν τον χτυπήσεις, κόβεται. t: διάρκεια, p: πόσο συχνά από τους απλούς. Τα μπόσια το κάνουν πάντα στην αρχή, στη μισή ζωή και πού και πού
const THR = {
  β: { t: 1.35, p: .34, say: ['«Έλα, μωρέ, έλα!»', '«Άσε το κιμέρι και φύγε.»', '«Ένας είσαι. Μετράμε κι άλλους.»'], v: 2 }, φ: { t: 1.25, p: .22, say: ['«Σε έχω στο μάτι!»', '«Από δω δεν περνάς!»'], v: 1 }, δ: { t: 1.5, p: .42, say: ['«Μας… ξέρει…»', '«Δεν είναι δικό μας… το στόμα…»'], v: 1 }, υ: { t: 1.5, p: .4, v: 1 }, v: { t: 1.3, p: .16, v: 1 },
  σ: { t: 2.0, say: ['«Το ένα μάτι μού φτάνει για σένα!»', '«Η πρώτη στον αέρα. Η δεύτερη δική σου.»'], v: 1 }, d: { t: 1.9, say: ['«Έλα κι εσύ… στο νερό…»', '«Τα δίχτυα μου… πού είναι τα δίχτυα μου…»'], v: 1 }, g: { t: 1.9, say: ['«Σε έχω ήδη γραμμένο. Λείπει μόνο η ώρα.»', '«Με κεφαλαίο ή με μικρό;»'], v: 1 }, q: { t: 1.5, v: 1 }
};
let thrT = 0; const env7 = (u, a = .2, b = .82) => ea7(clamp(u / a, 0, 1)) * (1 - ea7(clamp((u - b) / (1 - b), 0, 1)));
function thrOn(e, force) { const c = THR[e.k]; act(e, 'thr', c.t * (e.boss ? 1 : rnd(.9, 1.1)), 'thr'); e.tv7 = rnd(c.v) | 0; e.th0 = e.hp; e.tb7 = 0; thrT = time + (force ? 3 : 5.5); if (c.say && (e.boss || rnd() < .75)) num(e.x, e.sc * (e.k === 'q' ? 1 : 2.25), e.z, fresh7('thr' + e.k, c.say), e.k === 'δ' || e.k === 'd' ? '#c8d89a' : '#ffd0a0', e.boss ? 20 : 17, 2.2) }
function thr7(e, dt, d, a, turn) { // επιστρέφει true όσο κρατά
  const c = THR[e.k]; if (e.st === 'thr') { turn(4); const u = 1 - e.tm / e.w0; thrFx(e, u); if (e.hp < e.th0 - (e.boss ? e.max * .05 : 0) || P.dead) { e.st = 'go'; e.cd = .35 } else if (e.tm <= 0) { e.st = 'go'; e.cd = rnd(.15, .5); if (e.k === 'q' || e.el) e.lu7 = .6 } return true }
  if (e.st !== 'go' || !c || P.dead || time < thrT) return false; const half = e.hp < e.max * .5;
  if (e.boss || e.el) { if (!e.tn7 && d < 12 || half && e.tn7 < 2 && (e.mad || e.el || !'dgqσ'.includes(e.k)) || e.tn7 && d > 3.4 && time > (e.tx7 || 0)) { e.tn7 = half ? 2 : 1; e.tx7 = time + rnd(15, 22); thrOn(e, 1); return true } return false }
  if (e.tn7 || d < 4 || d > 9.5) return false; e.tn7 = 1; if (rnd() > c.p) return false; thrOn(e); return true
}
function thrFx(e, u) { // ήχοι και σημάδια, μία φορά το καθένα
  const hit = (n, t, f) => { if (e.tb7 === n && u > t) { e.tb7++; f() } };
  if (e.k === 'σ') { hit(0, .16, () => at(e, () => nz(.08, 180, 1, .4, 90, 'lowpass'))); hit(1, .30, () => at(e, () => nz(.08, 180, 1, .45, 90, 'lowpass'))); hit(2, .62, () => { const x = e.x + Math.cos(e.a) * .45, z = e.z - Math.sin(e.a) * .45; spark(x, 3.0, z, 14, '#ffb050', { v: 2.5, up: 6, k: 3 }); spark(x, 3.1, z, 10, '#8a8a80', { v: 1, up: 1.6, g: -.5, l: 1.4, k: .35, s: .6 }); flash.position.set(x, 3, z); flash.intensity = 4; flash.color.set('#ffb050'); at(e, sfx.gun) }) }
  else if (e.k === 'd') for (const [n, t] of [[0, .30], [1, .60]]) hit(n, t, () => { splash(e.x + Math.sin(e.a) * .5, e.z + Math.cos(e.a) * .5, 26, .9); at(e, () => tn(70, 40, .5, .5, 'sawtooth')); if (!calm) shake = Math.max(shake, .22) });
  else if (e.k === 'g') hit(0, .34, () => at(e, () => { nz(.07, 3200, 3, .2, 2400); tn(146, 146, 1.1, .12, 'triangle') }));
  else if (e.k === 'q') hit(0, .14, () => { at(e, squeak); at(e, () => tn(300, 90, .7, .25, 'sawtooth')); if (!calm) shake = Math.max(shake, .15) });
  else if (e.k === 'δ' || e.k === 'υ' || e.k === 'v') hit(0, .28, () => { zgrowl(e); at(e, () => tn(e.k === 'δ' ? 210 : 120, 60, .8, .2, 'sawtooth')) });
  else hit(0, .22, () => at(e, () => { nz(.06, 2600, 3, .18, 3400); tn(1900, 1500, .12, .05, 'triangle') }))
}
const tq7 = { R: [new T.Quaternion, new T.Quaternion], L: [new T.Quaternion, new T.Quaternion] };
const to7 = (J, s, p, k, tw = .1) => { const q = tq7[s]; q[0].copy(J['a' + s].quaternion); q[1].copy(J['e' + s].quaternion); hand(J, s, p, tw); J['a' + s].quaternion.copy(q[0].slerp(J['a' + s].quaternion, k)); J['e' + s].quaternion.copy(q[1].slerp(J['e' + s].quaternion, k)) }; // από τη στάση του προς μια νέα θέση χεριού
function thrPose(e) {
  const J = e.J, u = 1 - e.tm / e.w0, k = env7(u), B = J.body.rotation, H = J.head.rotation, t = time; e.crb7 = 0;
  if (e.k === 'β' && !e.tv7) { B.x -= .26 * k; H.x -= .12 * k; H.z += Math.sin(t * 5) * .06 * k; to7(J, 'R', [-.56, 1.46, .14], k, -.5); to7(J, 'L', [.52, 1.32 + Math.sin(t * 11) * .05, .26 + Math.sin(t * 11) * .07], k, .6); J.blade7.rotation.x = lerp(J.blade7.rotation.x, -.75, k) }
  else if (e.k === 'β') { const q = ea7(clamp((u - .25) / .4, 0, 1)); B.x += .10 * k; B.y -= .30 * k; to7(J, 'R', [-.20, 1.38, .56], k, 0); J.blade7.rotation.x = lerp(J.blade7.rotation.x, .06, k); to7(J, 'L', [lerp(.15, -.13, q), 1.47, .17], k, .5); H.x -= .15 * k; H.z += lerp(-.12, .16, q) * k }
  else if (e.k === 'φ') { const y = 1.88 + Math.abs(Math.sin(t * 9)) * .08; B.x -= .14 * k; H.x -= .1 * k; to7(J, 'R', [-.24, y, .12], k, -.3); to7(J, 'L', [.26, y, .12], k, .3); const g = J.gun7; g.position.lerp(sv7[0].set(-.10, y - .98 + .05, .13), k); g.rotation.set(0, lerp(g.rotation.y, 0, k), lerp(g.rotation.z, .10, k), 'YXZ') }
  else if (e.k === 'δ') { const q = u < .55 ? k : k * .4, s = u > .55 && u < .85 ? 1 : 0; B.x += -.50 * q + .45 * s * k; H.x += -.75 * q + .55 * s; H.z += Math.sin(t * 31) * .16 * k; to7(J, 'R', [-.50, 1.02 + Math.sin(t * 27) * .03, -.12], k * .9, -1); to7(J, 'L', [.52, 1.08 + Math.sin(t * 23) * .03, -.10], k * .9, 1); e.crb7 = .07 * k }
  else if (e.k === 'υ' || e.k === 'v') { B.x += (-.32 + .1 * Math.sin(t * 18)) * k; H.x -= .45 * k; H.z += Math.sin(t * 21) * .10 * k; J.aL.rotation.x = lerp(J.aL.rotation.x, -.5, k); J.aR.rotation.x = lerp(J.aR.rotation.x, -.5, k); J.aL.rotation.z = lerp(J.aL.rotation.z, 1.25, k); J.aR.rotation.z = lerp(J.aR.rotation.z, -1.25, k) }
  else if (e.k === 'σ') { const p = u < .42 ? 1 : 0, b = Math.abs(Math.sin(u * 22)); e.crb7 = .04 * k; B.x += (-.20 + (p ? b * .08 : -.05)) * k; H.x -= (.10 + (u > .7 ? Math.abs(Math.sin(t * 13)) * .12 : 0)) * k; to7(J, 'L', p ? [.07, 1.26, .24 + b * .14] : [.30, 1.98, .06], k, .4); J.pis7.rotation.x = lerp(J.pis7.rotation.x, p ? .3 : 3.0, k); to7(J, 'R', [-.52, 1.12, .20], k, -.5) } // χτυπά το στήθος, ρίχνει στον αέρα, γελά
  else if (e.k === 'd') { const q = Math.max(0, Math.sin(clamp((u - .08) / .56, 0, 1) * TAU * 1.0 - .4)), y = q * .26; B.x += (-.22 * q + (u > .6 ? -.28 : .06)) * k; H.x -= (u > .6 ? .45 : .05) * k; J.arm.position.y += y * k; to7(J, 'L', [.36, 1.15 + y, .19], k, .2); to7(J, 'R', u > .6 ? [-.62, 1.36, .22] : [-.34, 1.0, .16], k, -.5) } // καρφώνει την τρίαινα, δυο φορές, και ουρλιάζει
  else if (e.k === 'g') { const q = ea7(clamp((u - .30) / .22, 0, 1)); J.book.visible = k < .4; J.open.visible = k >= .4; J.open.position.set(.115, .235, .285); H.x += lerp(.34, -.10, q) * k; H.z += .20 * q * k; B.y -= .28 * q * k; to7(J, 'L', [.135, 1.125, .275], k, .9); to7(J, 'R', mix7([-.03 + Math.sin(t * 15) * .02, 1.27, .30], [-.10, 1.50, .60], q), k, .1); J.pen.rotation.x = lerp(J.pen.rotation.x, lerp(.75, 1.7, q), k) } // βρίσκει την αράδα και δείχνει εσένα με την πένα
  else if (e.k === 'q') { B.x -= .62 * k; H.x += (.30 + Math.sin(t * 34) * .10) * k; H.y += Math.sin(t * 16) * .24 * k; for (const [n, s] of [['x1', 1], ['x2', -1]]) J[n].rotation.x = lerp(J[n].rotation.x, -1.0 + Math.sin(t * 17 + s) * .4, k); e.g.position.y -= .06 * k }
}
// μπαίνει πριν από την επίθεση, σε όλους
for (const k of 'βφδυσ') { const old = AI7[k]; AI7[k] = (e, dt, d, a, turn, go, sw, live) => { if (thr7(e, dt, d, a, turn)) return; old(e, dt, d, a, turn, go, sw, live) } }
{ const w = f => (e, dt, d, a, turn, go, sw, live) => { if (thr7(e, dt, d, a, turn)) return; f(e, dt, d, a, turn, go, sw, live) }; divaras = w(divaras); scribe = w(scribe); ratQueen = w(ratQueen) }

{ const old = tact7; tact7 = (e, dt, d, a, turn, go) => e.k === 'v' && thr7(e, dt, d, a, turn) || old(e, dt, d, a, turn, go) }

/* ---------- κομμένοι στη μέση ---------- */
TUNE.ξ = { hp: 34, dmg: 10, speed: 1.75, r: .45, xp: 7, name: 'Κομμένος νεκρός' };
const CUTG = (() => aside(0, () => { // ό,τι σέρνει πίσω του: λίγη ράχη, σκισμένα πανιά, και κάτι που δεν κοιτάς δεύτερη φορά
  seed = 515; const f = build().kind(LEATHER); f(Sph(1, 14, 9), '#3a1013', [0, .045, .005], [0, 0, 0], [.135, .045, .095], .3); f.kind(BONE); for (let i = 0; i < 6; i++) { const t = i / 5, z = -.03 + t * t * .05; f(Sph(1, 9, 7), '#b9aa84', [Math.sin(i * 1.3) * .008, .0 - t * .235, z], [0, 0, 0], [.027 - t * .009, .020, .025 - t * .008]); f(Box(.075 - t * .034, .010, .012), '#a8986f', [0, .0 - t * .235, z - .012], [0, 0, sr(-.2, .2)]) }
  f.kind(LEATHER); for (const [x, L, c] of [[-.06, .34, '#5a1a1d'], [.05, .42, '#4a1518'], [.0, .27, '#6a2426']]) limb7(f, [[x, .02, .02], [x * 1.6, -L * .4, .05], [x * .7 + sr(-.05, .05), -L * .75, .02], [x * 1.9, -L, .04]], .020, .009, c, 8, 12, { rib: .16, nv7: 2, tw: 7 });
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + sr(.3), g = new T.PlaneGeometry(.085, 1, 2, 5), Q = g.attributes.position, L = sr(.12, .27); for (let j = 0; j < Q.count; j++) { const t = .5 - Q.getY(j), q = 1 - t * .75; Q.setXYZ(j, Q.getX(j) * q + Math.sin(t * 5 + i) * .015, -t * L, Math.sin(t * 7 + i) * .012) } g.computeVertexNormals(); f(g, pick(['#4a3a24', '#3b2e1e', '#5a4a30']), [Math.sin(a) * .135, .075, Math.cos(a) * .10], [sr(-.25, .25), a, 0], 1, .25) } return f.geo() }))();
function cutGear(e) { const p = part(e.J.hip, CUTG); p.children[0].material = CUTM; p.position.y = .03 } const CUTM = vmat({ side: T.DoubleSide });
AI7.ξ = (e, dt, d, a, turn, go, sw, live) => { // τραβιέται με τα χέρια, με σπρωξιές. Κοντά, τινάζεται και δαγκώνει
  const R = 1.35; if (e.st === 'go') { turn(2.6); if ((e.mo7 = (e.mo7 === undefined ? rnd(1, 5) : e.mo7) - dt) < 0) { e.mo7 = rnd(5, 9); zgrowl(e) } if (e.cd <= 0 && live && d < 3.0 && Math.abs(adiff(e.a, a)) < .7) { e.st = 'wind'; e.tm = e.w0 = .62; e.lg7 = d > R } else if (d > R * .8) go(e.a, e.sp * (.30 + 1.45 * Math.abs(Math.sin((e.cp7 || 0) * TAU)) ** 1.5) * (d < 5 ? 1.25 : 1)) }
  else if (e.st === 'wind') { sw(-(1 - e.tm / e.w0)); turn(1.6); if (e.tm <= 0) { e.st = 'leap'; e.tm = .26; e.bit = 0; nz(.12, 420, 1, .25, 900) } }
  else if (e.st === 'leap') { sw(1); go(e.a, e.lg7 ? 7.5 : 3); spark(e.x, .08, e.z, 1, '#7a684c', { v: 1, up: .8, k: .5, s: .2 }); if (!e.bit && d < R && Math.abs(adiff(e.a, a)) < 1) { e.bit = 1; hurtP(e.dmg) } if (e.tm <= 0) { e.st = 'rec'; e.tm = .7 } }
  else if (e.st === 'rec') { sw(e.tm / .7); if (e.tm <= 0) { e.st = 'go'; e.cd = rnd(.7, 1.5) } }
};
const cv7 = new T.Vector3();
POSE7.ξ = (e, s, w, dt) => {
  const J = e.J, up = Math.max(0, -s), dn = Math.max(0, s), v = hyp(e.x - (e.ox7 === undefined ? e.x : e.ox7), e.z - (e.oz7 === undefined ? e.z : e.oz7)) / e.sc; e.ox7 = e.x; e.oz7 = e.z; if (e.cp7 === undefined) e.cp7 = rnd(1); if (v < .2) e.cp7 = (e.cp7 + v / .92) % 1; if (e.st === 'go' && v < 1e-4) e.cp7 = (e.cp7 + .0016) % 1;
  const p = e.cp7, S9 = Math.sin(p * TAU), C9 = Math.cos(p * TAU), pull = Math.abs(S9); J.hip.position.set(0, .155 + .02 * pull, -.42); J.hip.rotation.set(1.42 - up * .10, S9 * .10, C9 * .16); J.body.rotation.set(-.16 - up * .16, 0, -C9 * .10); J.ch.rotation.set(-.26 - pull * .10 - up * .30 + dn * .10, S9 * .16, -C9 * .12); J.head.rotation.set(-.80 - up * .25 + dn * .45, Math.sin(time * 1.4 + e.max) * .14, S9 * .22 + Math.sin(time * 9 + e.max) * .03);
  e.g.updateMatrixWorld(true); [['L', 1, 0], ['R', -1, .5]].forEach(([n, q, o]) => { const u = (p + o) % 1, st = .56; let z, y = .035; if (u < st) z = .60 - .50 * (u / st); else { const k = (u - st) / (1 - st); z = .10 + .50 * k * k * (3 - 2 * k); y += Math.sin(k * PI) * .17 } const x = q * (.27 + .05 * Math.sin(u * TAU)); cv7.set(lerp(x, q * .20, Math.max(up, dn)), lerp(lerp(y, .50, up), .10, dn), lerp(lerp(z, .42, up), .78, dn)); e.g.localToWorld(cv7); J.ch.worldToLocal(cv7); hand(J, n, [cv7.x, cv7.y + J.hip.position.y, cv7.z], q * 1.25) });
  if (rnd() < .10 && v > .004) spark(e.x - Math.sin(e.a) * .9, .06, e.z - Math.cos(e.a) * .9, 1, '#2a0c0c', { v: .2, up: .3, k: .4, s: .16, l: 1.1 })
};

/* ---------- όλα μαζί, μετά από κάθε στάση ---------- */
{ const old = enemy; enemy = (e, dt) => { const c0 = POSE7[e.k]; void c0; old(e, dt); if (e.st === 'dead') return; if (e.st === 'thr' && THR[e.k]) thrPose(e); else e.crb7 = 0; if (SOM[e.k]) { if ('dg'.includes(e.k)) { const y = e.J.hip.position.y; soma7(e, dt, 0); e.J.hip.position.y = y } else soma7(e, dt, 0) } if (e.k === 'd') e.J.arm.rotation.x -= e.J.ch.rotation.x * .8 } }
// πού βγαίνουν. Στον Ζυγό όπου υπάρχουν νεκροί, αλλού αραιά
{ const W = { tafoi: ['υξ', 'δδξ', 'φδδυυξ'], perasma: ['υξ'], kastro: ['υξξ', 'δδυυ'], dasos2: ['δδφ', 'γγδξ', 'Δδβ'], tsioulka: ['βββφ', 'δδξφφ'] }; for (const e of ZENC) if (W[e.id]) e.w = W[e.id] }
{ const V = ZAMB.find(q => q.id === 'e'); if (V) V.w = ['δξφ'] }
TUNE.waves[2] = ['cccccc', 'llvvξ', 'Vllcccc']; TUNE.waves[3] = ['vvvvξc', 'lllvvcccc', 'LVcccccc']; NIW[1] = ['vvcccξ']; NIW[3] = ['Vlccξ']; RETW[2] = ['clξc']; WAVES.cellar[1] = ['hhξr', 'hhhrrr'];
