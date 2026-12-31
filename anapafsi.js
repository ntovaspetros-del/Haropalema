// Βασιλάδι: πώς πολεμούν οι παστωμένοι, πώς ησυχάζουν ο Σελίμ κι ο Μουσταφάς, και ο Νικολός μετά από όσα είδε.
// FILO.sg, FILO.mg: ησύχασαν. FILO.nk: ο Νικολός τα είπε. FILO.as: ξαναγύρισες στο νησί, οπότε γύρισε κι η Ασημίνα
for (const k of ['sg', 'mg', 'nk', 'as']) { FILO0[k] = 0; if (FILO[k] === undefined) FILO[k] = 0 }
{ const old = toVas; toVas = () => { if (FILO.vs > 3 && FILO.rt > 1) FILO.as = 1; for (const n of DEAD9) n.fw9 = 0; old() } }

/* ---------- οι παστωμένοι ---------- */
// Δύο χτυπούν, οι άλλοι κλείνουν τον κύκλο. Όποιος είναι πίσω σου μπαίνει όταν δεσμευτείς: βαριά σπαθιά, άδεια πιστόλα, ρακή.
// Βλέπουν την κάννη και κάνουν στο πλάι. Οι πληγωμένοι βουλιάζουν στην ομίχλη και βγαίνουν από άλλη μεριά, με έναν τριγμό πρώτα
const PST = { t: -1, T: 0, tok: new Set(), raki: 3, gun: 0, open: 0 }, isP9 = e => 'vυθh'.includes(e.k) && !e.boss;
function pack9() {
  if (PST.t === time) return; const dt = Math.min(.1, Math.max(0, time - PST.t)); PST.t = time; const L = E.filter(e => isP9(e) && e.st !== 'dead' && !e.roll9), lim = (P.lv < 7 ? 1 : 2) + (L.length > 5 ? 1 : 0) - (boss ? 1 : 0);
  if (P.raki < PST.raki || P.cd.gun > PST.gun + .5 || P.atk > 0 && P.hvy && !P.struck) PST.open = .55; PST.raki = P.raki; PST.gun = P.cd.gun; PST.open -= dt; // ανοίχτηκες
  for (const e of PST.tok) if (e.st === 'dead' || e.gone || !L.includes(e) || e.tk9 < time && e.st === 'go') PST.tok.delete(e);
  if ((PST.T -= dt) > 0) return; PST.T = .22; const N = L.length; if (!N) return;
  // θέσεις γύρω από τον ήρωα, η πρώτη εκεί που κοιτάς. Ο καθένας παίρνει την κοντινότερη ελεύθερη
  const free = Array.from({ length: Math.max(3, N) }, (_, i) => P.a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / Math.max(3, N)); L.sort((a, b) => dist(a, P) - dist(b, P)).forEach(e => { const a = angTo(P, e); let b = 0; for (let i = 1; i < free.length; i++) if (Math.abs(adiff(free[i], a)) < Math.abs(adiff(free[b], a))) b = i; e.sl8 = free.splice(b, 1)[0] });
  const behind = e => Math.abs(adiff(P.a, angTo(P, e))) > 1.7, want = L.filter(e => !PST.tok.has(e) && e.st === 'go' && e.cd < .35 && dist(e, P) < 7.5).sort((a, b) => (PST.open > 0 ? behind(b) - behind(a) : 0) || (a.lt9 || 0) - (b.lt9 || 0)); // σειρά: όποιος χτύπησε πιο παλιά
  while (PST.tok.size < Math.max(1, lim + (PST.open > 0 ? 1 : 0)) && want.length) { const e = want.shift(); PST.tok.add(e); e.tk9 = time + 2.6; e.lt9 = time; if (PST.open > 0 && behind(e)) { e.cd = 0; crack9(e) } }
}
{ const old = tact7; tact7 = (e, dt, d, a, turn, go) => {
  if (place !== 'vasiladi' || !isP9(e)) return old(e, dt, d, a, turn, go); if (e.st !== 'go') return old(e, dt, d, a, turn, go); pack9();
  if (e.snk > 0) { e.snk -= dt; const u = 1 - e.snk / .7; e.lift = -2.1 * ezo(u); if (rnd() < .5) fum9(e.x, .2, e.z, rnd(-.5, .5), .25, rnd(-.5, .5), .8, 1, .35, 0); if (e.snk <= 0) { const b = P.a + PI + rnd(-.8, .8), o = { x: P.x + Math.sin(b) * 4.6, z: P.z + Math.cos(b) * 4.6 }; clampPos(o, e.r); e.x = o.x; e.z = o.z; e.lift = 0; e.a = angTo(e, P); e.st = 'rise'; e.tm = e.rise0 = 1.0; e.cd = .5; crack9(e); at(e, () => tn(120, 70, .7, .14, 'sawtooth')); fum9(e.x, .2, e.z, 0, .4, 0, 1.3, 1.2, .5, 0) } return true }
  if (!e.sk8 && e.k !== 'θ' && e.hp < e.max * .45 && d > 1.4 && d < 8) { e.sk8 = 1; if (rnd() < .5) { e.snk = .7; PST.tok.delete(e); crack9(e); return true } }
  // η κάννη στραμμένη πάνω του: βήμα στο πλάι πριν ξαναγεμίσεις
  if (e.dg9 > 0) { e.dg9 -= dt; turn(6); e.x += Math.sin(a + PI / 2 * e.side) * 4.4 * dt; e.z += Math.cos(a + PI / 2 * e.side) * 4.4 * dt; return true }
  if (e.k !== 'θ' && P.shoot > .2 && time > (e.dc9 || 0) && d > 2.6 && Math.abs(adiff(P.a, angTo(P, e))) < .30) { e.dc9 = time + 2.4; if (rnd() < .55) { e.dg9 = .26; e.side = adiff(P.a, angTo(P, e)) > 0 ? -1 : 1; return true } }
  if (PST.tok.has(e)) return old(e, dt, d, a, turn, go);
  if (e.k === 'θ' && d > 5.2 && e.cd <= 0 && clear9(e)) return false; // από μακριά κυλάει βαρέλι χωρίς να περιμένει σειρά
  const R = (e.k === 'θ' ? 4.6 : 3.7) + (e.max * 7 % 1) * .7, b = e.sl8 === undefined ? angTo(P, e) : e.sl8, x = P.x + Math.sin(b) * R - e.x, z = P.z + Math.cos(b) * R - e.z, L = hyp(x, z); turn(5); e.cd = Math.max(e.cd, .1);
  if (L > .5) { let m = Math.atan2(x, z); if (d < R + .4 && Math.abs(adiff(m, a)) < .9) m = a + (adiff(a, b + PI) > 0 ? 1 : -1) * -1.25; const v = e.sp * (L > 3 ? 1.25 : .8) * dt; e.x += Math.sin(m) * v; e.z += Math.cos(m) * v; e.walk += v * 1.4; e.mv = 1; clampPos(e, e.r) } return true
} }
// δεν κυλά βαρέλι πάνω σε δικό του
const clear9 = e => !E.some(o => o !== e && !o.boss && o.st !== 'dead' && dist(o, e) < dist(P, e) && Math.abs(adiff(angTo(e, P), angTo(e, o))) < .32);
{ const old = AI7.θ; AI7.θ = (e, dt, d, a, turn, go, sw, live) => { if (place === 'vasiladi' && e.st === 'go' && e.cd <= 0 && live && d > 5 && d < 13 && Math.abs(adiff(e.a, a)) < 1.1 && e.lastA !== 'roll' && clear9(e)) { e.lastA = 'roll'; const T0 = .85, L = d / 10, x = P.x + clamp(P.vx || 0, -4, 4) * L * .6, z = P.z + clamp(P.vz || 0, -4, 4) * L * .6; e.a = Math.atan2(x - e.x, z - e.z); act(e, 'wind', T0, 'roll'); lane8(e, T0, 6, .7); sfx.warn(); return } old(e, dt, d, a, turn, go, sw, live) } } // σημαδεύει εκεί που πας

/* ---------- ησυχάζουν ---------- */
const gone9n = n => n.id === 'selim' ? FILO.sg : n.id === 'moustafas' ? FILO.mg : 0;
function rest9(n) { if (n.fw9) return; n.fw9 = .001; n.col.r = -9; n.y9 = 0; if (n.id === 'selim') FILO.sg = 1; else FILO.mg = 1; save(); chime9(n); later(.5, () => cry9(4, .32, n, .92)) }
for (const n of DEAD9) { if (n.id !== 'selim' && n.id !== 'moustafas') continue; const o1 = n.on; n.on = () => !gone9n(n) && !n.fw9 && (!o1 || o1()) }
{ const old = townWorld; townWorld = (dt, rdt) => { old(dt, rdt); if (place !== 'vasiladi') return; for (const n of DEAD9) { if (!n.fw9) { if (gone9n(n)) { n.r.g.visible = false; n.col.r = -9 } continue } const g = n.r.g; if (n.fw9 > 5) { g.visible = false; continue } if (!paused) n.fw9 += dt; const u = clamp(n.fw9 / 3.4, 0, 1), J = n.r.J; g.visible = u < .82; g.position.set(n.x, .55 * ezo(u), n.z); g.rotation.set(-.10 * u, n.a0 || 0, 0); J.head.rotation.set(-.5 * ezo(Math.min(1, u * 1.6)), 0, 0); J.body.rotation.x = -.08 * u; if (J.gun7) J.gun7.visible = u < .12; n.r.mat.emissive && n.r.mat.emissive.setRGB(.13 + u * .5, .19 + u * .9, .22 + u * 1.4); const s = 1.24 * (1 - .35 * clamp((u - .55) / .27, 0, 1)); g.scale.setScalar(s);
  if (!paused && u < .85 && rnd() < dt * (10 + 60 * u)) soul9({ x: n.x + rnd(-.2, .2), z: n.z + rnd(-.15, .15), y: rnd(0, 1.1) }, { x: n.x + rnd(-2, 2), y: rnd(8, 12), z: n.z - rnd(3, 8) }, 1, rnd(2.6, 4.4)); if (!paused && u > .8 && !n.fx9) { n.fx9 = 1; soul9({ x: n.x, z: n.z, y: .7 }, { x: n.x, y: 11, z: n.z - 6 }, 70, 3.6); flash.position.set(n.x, 2, n.z); flash.color.set('#7fc4ff'); flash.intensity = 5; chime9(n) } if (u >= 1) { n.fw9 = 9; n.fx9 = 0; g.scale.setScalar(1.24); g.visible = false } } } }
{ const n = DEAD9.find(q => q.id === 'moustafas'), old = n.talk; n.talk = m => FILO.vs < 4 ? old(m) : tell(m, ['Εκείνο το βαρέλι χτυπούσε κάθε βράδυ. Το άκουγα εγώ, που δεν ακούω. Απόψε τίποτα.', '(Χαϊδεύει την κάννη με την παλάμη.)\n\nΤο λάδωσα. Δεν θα ρίξει ξανά, μα να μη σκουριάσει. Τώρα θα πάω να ξαπλώσω δίπλα στους άλλους.'], [['Καλή ανάπαυση, Μουσταφά', () => { met7('mou'); bye(); rest9(m) }], ['Πριν φύγεις, να σε ρωτήσω κάτι', () => { met7('mou'); old(m) }]]) }

/* ---------- ο Νικολός μετά ---------- */
const shook9 = () => FILO.vs > 3 && !FILO.as && place === 'vasiladi';
{ const old = NIK9.talk; NIK9.talk = m => { if (!shook9() || FILO.rt < 2 || FILO.nk) return old(m); tell(m, ['Σταμάτα εκεί. Κάνε δυο βήματα, να δω αν αφήνεις αλάτι.\n\n(Κοιτάζει τα σανίδια πίσω σου.)\n\nΚαλά. Εσύ είσαι.', 'Το είδα από δω. Πάνω από το τελωνείο, ψηλό σαν κατάρτι, με χέρια. Κι ύστερα έγινε μέρα μέσα στη νύχτα, κι έφυγε η σκεπή.', 'Τριάντα χρόνια στη θάλασσα, πνιγμένους έχω βγάλει με τα χέρια μου. Απόψε τα έκανα πάνω μου. Σου το λέω εγώ, γιατί στη βάρκα θα το καταλάβεις.', 'Δυο φορές πήγα να λύσω και να φύγω. Δεν με άκουγαν τα χέρια μου. Γι’ αυτό με βρήκες εδώ, μη νομίζεις.'], [['Πάμε πίσω', () => { FILO.nk = 1; save(); bye(); fadeTo(() => { toTown(TC.x + 2.4, 38) }, 'Ο Νικολός τραβάει κουπί και δεν γυρίζει να κοιτάξει') }], ['Περίμενε λίγο ακόμα', () => { FILO.nk = 1; save(); say(m, 'Λίγο. Και μη σβήσεις κανένα φως.', [['Εντάξει', bye]]) }]]) } }
{ const old = NIK9.pose; NIK9.pose = (J, t, n) => { old && old(J, t, n); if (!shook9()) { if (n.sk9) { n.sk9 = 0; n.r.g.position.y = 0 } return } n.sk9 = 1; const s = Math.sin(t * 37) * .5 + Math.sin(t * 53) * .5, b = Math.sin(t * .6) > .55 ? 1 : 0; kneel9(J, 1); J.body.rotation.set(.52 + s * .014, s * .012, 0); J.head.rotation.set(.12 + s * .03, b * Math.sin(t * 2.2) * .7 + s * .02, s * .025); hand(J, 'L', [.10 + s * .008, 1.02, .30], .3); hand(J, 'R', [-.10 - s * .008, 1.08 + s * .008, .32], .3); n.r.g.position.y = -.42; if (!paused && rnd() < .10 && hyp(P.x - n.x, P.z - n.z) < 7) at(n, () => nz(.018, 3300, 6, .05, 2400)) } }
{ const old = NIK8.n.talk; NIK8.n.talk = m => { if (FILO.nk === 1 && FILO.vs > 3) { FILO.nk = 2; save(); return tell(m, ['Άλλαξα βράκα. Αν πεις κουβέντα στη Σκάλα, άλλη φορά πας κολυμπώντας.', 'Κοιμάμαι με το λυχνάρι αναμμένο από εκείνη τη νύχτα. Η γυναίκα μου λέει πως καίω το λάδι. Δεν της είπα γιατί.'], [['Δεν λέω τίποτα', () => old(m)]]) } old(m) } }
// κάθε παστωμένος που πέφτει αφήνει την ψυχή του: αν ο Ρετζέπ είναι όρθιος τη ρουφάει, αλλιώς ανεβαίνει
{ const old = kill; kill = (e, a) => { const was = e.st; old(e, a); if (was === 'dead' || place !== 'vasiladi' || !isP9(e) || boss && boss.st === 'dead') return; const x = e.x, z = e.z; later(.35, () => { if (place !== 'vasiladi') return; const up = !(JIN.on && boss && boss.k === 'ж' && boss.st !== 'dead'); if (up) for (let i = 0; i < 44; i++) soul9({ x, z }, { x: x + rnd(-3, 3), y: rnd(7, 13), z: z - rnd(2, 7) }, 1, rnd(2.4, 5)); else soul9({ x, z }, null, 50); chime9({ x, z }) }) } }
