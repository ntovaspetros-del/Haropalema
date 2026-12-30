// Η ενέδρα στους πρόποδες (Δέσπω, ταμπούρι, φυλαχτό), η συνάντηση με τον Στραβο-Λιά, η σκιά του ράφτη και η απόκρουση των ληστών.
// Σώματα: tools/zygos2.c. Δυσκολία: HARD στο game.js. Μουσική της συνάντησης: lias() στο tools/music.py
// ZYG.desp: 0 δεν έγινε, 2 σώθηκε και έδωσε το φυλαχτό, 3 σκοτώθηκε. desb: 1 όταν το σώμα της έχει χαθεί. lsc: άκουσες τον λόγο του Λιά. andr: είδες τον ράφτη
/* ---------- σκηνές με σταθερή κάμερα ---------- */
// roles: { όνομα: { r: rig, x, z, a, tx, tz, sp, pose(J, t, o, w) } }. script: [δευτερόλεπτα ή 0, συνάρτηση, [όνομα, λόγια, επιλογές]]
function stage(o) {
  talking = null; paused = true; mouse.down = mouse.right = hitHold = false; for (const k in key) key[k] = false; stick.on = false; P.atk = P.dash = 0; $('#toast').classList.remove('on'); talk.hidden = true; let i = -1;
  const end = () => { skipB.hidden = true; talk.hidden = true; stop7(); talking = null; cine = null; paused = false; hero.J.blade.visible = true; o.end && o.end() }, next = () => { if (!cine) return; if (++i >= o.script.length) return end(); const [w, f, q] = o.script[i]; f && f(cine); if (!cine) return; const put = () => q ? say({ name: q[0] }, q[1], (q[2] || [['Συνέχισε']]).map(([t, g]) => [t, () => { g && g(); next() }])) : next(); if (w) { talk.hidden = true; cine.wait = w; cine.then = put } else put() };
  cine = { ritual: 1, vol: .85, t: 0, hx: P.x, hz: P.z, ha: P.a, song: '', skip: end, ...o, step(dt) { const c = cine; c.t += dt;
    const go = (q, x, z, sp) => { const dx = x - q.x, dz = z - q.z, d = hyp(dx, dz); if (d < .06) return 0; const s = Math.min(d, sp * dt); q.x += dx / d * s; q.z += dz / d * s; return Math.atan2(dx, dz) || .001 }, h = go(P, c.hx, c.hz, 4); P.a += adiff(P.a, h || c.ha) * Math.min(1, dt * 7); P.mv = lerp(P.mv || 0, h ? .8 : 0, Math.min(1, dt * 9)); P.walk += dt * 10 * P.mv;
    { const J = hero.J, w = Math.sin(P.walk) * P.mv; hero.g.position.set(P.x, Math.abs(Math.cos(P.walk)) * .05 * P.mv, P.z); hero.g.rotation.set(0, P.a, 0); J.lL.rotation.x = w * .85; J.lR.rotation.x = -w * .85; J.hip.rotation.x = 0; J.body.rotation.set(c.bow || 0, w * .1, 0); J.head.rotation.set(0, 0, 0); J.aR.rotation.set(-.15 - w * .5, 0, -.18); J.aL.rotation.set(-.1 + w * .5, 0, .16); J.cape.rotation.x = .1 + P.mv * .3; flex(hero, time); J.pistol.visible = false }
    for (const q of Object.values(c.roles)) actor(q, dt, go); c.tick && c.tick(dt, c); if (c.wait !== undefined && (c.wait -= dt) <= 0) { const f = c.then; c.wait = undefined; f && f() } } };
  skipB.hidden = false; next()
}
function actor(q, dt, go) { const m = q.tx !== undefined ? go(q, q.tx, q.tz, q.sp || 2) : 0; q.w = lerp(q.w || 0, m ? 1 : 0, Math.min(1, dt * 8)); q.ph = (q.ph || 0) + dt * 8 * q.w * Math.max(.7, (q.sp || 2) / 3); const a = m || (q.face ? Math.atan2(q.face.x - q.x, q.face.z - q.z) : q.ta === undefined ? q.a : q.ta); q.a += adiff(q.a, a) * Math.min(1, dt * (m ? 10 : 6)); const g = q.r.g; g.visible = true; g.position.set(q.x, Math.abs(Math.cos(q.ph)) * .04 * q.w, q.z); g.rotation.set(0, q.a, 0); const J = q.r.J; J.hip.position.y = .98; zlegs(J, Math.sin(q.ph) * q.w); q.pose && q.pose(J, time, q, Math.sin(q.ph) * q.w) }
const dirP = P; // συντομογραφία για το «κοίτα τον ήρωα»
const zrole = (k, x, z, o = {}) => { const r = rig(k), e = { ...r, k, boss: false, st: 'go', max: rnd(9), mv: 0, walk: 0 }; r.g.scale.setScalar(k === 'σ' ? 1.29 : k === 'ψ' ? 1.16 : 1.24); scene.add(r.g); gear7(e); return { r: e, k, x: ZY.x + x, z: ZY.z + z, a: 0, ...o } }, zdrop = q => { scene.remove(q.r.g) };
const mouth = (J, t, on) => { J.head.rotation.x = on ? Math.sin(t * 9) * .035 : 0 }, isTalk = n => talking && talking.name === n && !!full7;

/* ---------- ταμπούρι και αναποδογυρισμένο κάρο ---------- */
const TAMB = (() => { const [x, z] = zOn('exo', 'rema1', .565), c = ZC.find(q => q.a.id === 'exo' && q.b.id === 'rema1'), a = Math.atan2(c.b.x - c.a.x, c.b.z - c.a.z); return { x, z, a, ux: Math.cos(a), uz: -Math.sin(a), dx: Math.sin(a), dz: Math.cos(a), up: 1, t: 9, at(u, v) { return [this.x + this.ux * u + this.dx * v, this.z + this.uz * u + this.dz * v] }, loc(o) { const x = o.x - this.x, z = o.z - this.z; return [x * this.ux + z * this.uz, x * this.dx + z * this.dz] } } })();
{ // κορμοί, σακιά, πέτρες, μυτερά παλούκια. Κάθε κομμάτι ξεχωριστό, για να πετάγεται
  TAMB.g = new T.Group(); TAMB.g.position.set(TAMB.x, 0, TAMB.z); TAMB.g.rotation.y = TAMB.a; TAMB.bits = []; const bit = (f, x, y, z, ry = 0) => { const m = new T.Mesh(f.geo(), PROP); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.rotation.y = ry; m.userData = { x, y, z, ry }; TAMB.g.add(m); TAMB.bits.push(m) };
  for (let i = 0; i < 9; i++) { const f = build().kind(STONE); for (let y = 0; y < 2; y++) for (let k = 0; k < 2; k++) f(pick(ASL), pick(STN), [(k - .5) * .42, .2 + y * .34, sr(-.12, .12)], [0, sr(-.2, .2), 0], [.3, .2, .42]); bit(f, -3.7 + i * .92, 0, sr(-.1, .1), sr(-.1, .1)) }
  for (let i = 0; i < 4; i++) { const f = build().kind(WOOD); f(Cyl(.17, .2, 2.7, 12), pick(['#54402c', '#4a3826', '#5e4a34']), [0, 0, 0], [0, 0, PI / 2], 1, .2); bit(f, -2.8 + i * 1.9, .86 + (i % 2) * .26, sr(-.12, .12), sr(-.09, .09)) }
  for (let i = 0; i < 7; i++) { const f = build().kind(CLOTH); f(new T.SphereGeometry(.4, 14, 10), pick(['#8d8065', '#7a6d52', '#968a6c']), [0, 0, 0], [0, 0, 0], [1.05, .46, .7], .25); bit(f, -3.1 + i * 1.03, 1.13 + (i % 2) * .1, -.12, sr(-.4, .4)) }
  for (let i = 0; i < 12; i++) { const f = build().kind(WOOD); f(Cyl(.045, .06, 1.7, 7), '#6b563c', [0, .55, 0], [.85, 0, 0]); f(Cone(.045, .22, 7), '#a08a62', [0, 1.18, .71], [.85, 0, 0]); bit(f, -3.8 + i * .69 + sr(-.1, .1), 0, -.2, PI + sr(-.25, .25)) } ZG.attach ? ZG.add(TAMB.g) : 0;
  TAMB.cols = Array.from({ length: 9 }, (_, i) => { const [x, z] = TAMB.at(-4 + i, 0), o = { x, z, r: -9 }; COL.push(o); return o });
  // κάρο
  const f = build().kind(WOOD), X = 4.0, Z = 57.2; for (let i = 0; i < 6; i++) f(Box(.24, .06, 2.3), pick(['#6b5136', '#5a432c', '#77603f']), [X - .1 + sr(-.03, .03), .2 + i * .2, Z], [0, 0, 1.35], 1, .15); for (const q of [-1, 1]) f(Box(.08, .1, 3.3), '#4a3622', [X + .2, q > 0 ? 1.2 : .24, Z + .5], [0, 0, 0]); const wh = (x, y, z, rx, ry) => { f(new T.TorusGeometry(.52, .055, 8, 24), '#54402a', [x, y, z], [rx, ry, 0]); for (let i = 0; i < 4; i++) f(Box(.05, .98, .05), '#6b5136', [x, y, z], [rx, ry, i * PI / 4]) }; wh(X + .55, .62, Z - .7, 0, .25); wh(X - 1.5, .06, Z + 1.7, PI / 2 - .06, 0); f.kind(CLOTH); for (const [x, z] of [[-1.1, -.6], [-.8, .4]]) { for (let j = 0; j < 5; j++) f(new T.TorusGeometry(.24 + j * .012, .02, 5, 18), j % 2 ? '#9a7c48' : '#7d6236', [X + x, .05 + j * .07, Z + z], [PI / 2, 0, 0]) } f.kind(LEATHER); for (let i = 0; i < 70; i++) f(Sph(.05, 7, 5), pick(['#5a2a14', '#4a2110', '#6b3418']), [X - 1 + sr(-1, .9), .04, Z + sr(-1.1, 1.4)], [0, sr(6), 0], [1, .8, 1], .2); zadd(f.geo(), 0, 0); for (const [x, z] of [[0, -.8], [0, .1], [0, 1]]) zcol(X + x, Z + z, .6)
}
const tambSet = up => { TAMB.up = up; TAMB.t = up ? 0 : 9; for (const c of TAMB.cols) c.r = up ? .74 : -9; for (const m of TAMB.bits) { const u = m.userData; m.visible = true; m.rotation.set(0, u.ry, 0); m.position.set(u.x, u.y, u.z); if (!up) tambRub(m) } };
function tambRub(m) { const u = m.userData, s = u.x < 0 ? -1 : 1; if (Math.abs(u.x) < 2.6 && u.y > .5) { m.visible = false; return } m.position.set(u.x + s * (Math.abs(u.x) < 2.6 ? 2.7 : .4), u.y > .5 ? .16 : u.y - .1, u.z + s * Math.sin(u.x * 9) * .6); m.rotation.set(Math.sin(u.x * 5) * .6, u.ry + u.x, Math.cos(u.x * 7) * .5) } // τα χαλάσματα μένουν στις άκρες
function tambBoom() {
  if (!TAMB.up) return; TAMB.up = 0; TAMB.t = 0; for (const c of TAMB.cols) c.r = -9; blast(TAMB.x, TAMB.z, 5.2, S.dmg * 3.4); if (!calm) { shake = .9; slow = .3 } for (let i = 0; i < 9; i++) { const [x, z] = TAMB.at(-4 + i, 0); spark(x, .8, z, 14, i % 2 ? '#8a7a5a' : '#ffb050', { v: 7, up: 7, k: i % 2 ? .5 : 2.6, s: .3, l: 1 }) }
  for (const m of TAMB.bits) { const u = m.userData; u.vx = u.x * rnd(.5, 1.6) + rnd(-2, 2); u.vz = rnd(1.5, 7); u.vy = rnd(4, 9); u.r1 = rnd(-9, 9); u.r2 = rnd(-9, 9); u.px = u.x; u.py = u.y; u.pz = u.z } zflush(TAMB.x, TAMB.z - 4, 9);
  for (const e of E) if (e.hold) { e.hold = 0; if (e.st !== 'dead') { e.st = 'stag'; e.tm = 1.6; num(e.x, 2.9, e.z, pick(['«Πάει το ταμπούρι!»', '«Τ’ αυτιά μου!»', '«Ποιος του έδωσε μπαρούτι;»']), '#ffd0a0', 16, 2.2) } } toast('Το ταμπούρι έσκασε', 'Ο δρόμος άνοιξε. Τελείωνε μαζί τους')
}
{ const old = kegThrow; kegThrow = () => { const near = place === 'zygos' && TAMB.up && Math.abs(TAMB.loc(P)[1]) < 7.5 && Math.abs(TAMB.loc(P)[0]) < 6; if (near) { const [u] = TAMB.loc(P), [x, z] = TAMB.at(clamp(u, -3, 3), -1.5), a = Math.atan2(x - P.x, z - P.z); old(); if (keg7) { keg7.x1 = x; keg7.z1 = z; keg7.a = a; P.a = a } return } old() } } // μπροστά στο ταμπούρι το βαρέλι πέφτει στη ρίζα του
{ const old = kegBoom; kegBoom = () => { const b = keg7; old(); if (b && b.gone && place === 'zygos' && TAMB.up) { const [u, v] = TAMB.loc(b); if (Math.abs(u) < 5 && Math.abs(v) < 3.4) tambBoom(); else toast('Πιο κοντά στο ταμπούρι', 'Το βαρέλι πρέπει να ακουμπά σχεδόν πάνω του') } } }

/* ---------- Δέσπω ---------- */
const DSP = { on: 0, hp: 0, x: ZY.x + 1.0, z: ZY.z + 56.3, a: .4, st: 'none', r: rig('ψ'), n: 0, t: 0 }; DSP.r.g.scale.setScalar(1.16); DSP.r.g.visible = false; ZG.add(DSP.r.g); DSP.home = [DSP.x, DSP.z];
const despo7 = { // στάσεις
  stand(J, t, o, w = 0) { J.body.rotation.set(.04, w * .1, 0); J.head.rotation.set(.05 + (isTalk('Δέσπω') ? Math.sin(t * 9) * .04 : 0), 0, 0); hand(J, 'L', [.13, 1.08, .20], .6); hand(J, 'R', [-.13, 1.10, .20], -.6) },
  held(J, t) { J.body.rotation.set(-.08, Math.sin(t * 5) * .22, Math.sin(t * 4.3) * .08); J.head.rotation.set(-.1, Math.sin(t * 5) * -.3, 0); hand(J, 'L', [.42, 1.42, .10 + Math.sin(t * 6) * .08], .4); hand(J, 'R', [-.40, 1.40, .12 - Math.sin(t * 6) * .08], -.4) },
  cower(J, t, o) { J.hip.position.y = .70; J.lL.rotation.set(-1.15, 0, .12); J.lR.rotation.set(-.55, 0, -.10); J.kL.rotation.x = 1.55; J.kR.rotation.x = 1.75; const s = Math.sin(t * 13) * .015; J.body.rotation.set(.38 + s, Math.sin(t * .9) * .15, 0); J.head.rotation.set(.22, Math.sin(t * 1.3) * .35, 0); hand(J, 'L', [.12, 1.60, .20], .8); hand(J, 'R', [-.12, 1.58, .20], -.8) },
  give(J, t) { despo7.stand(J, t); hand(J, 'R', [-.10, 1.18, .46], -.2) },
  dead(J) { J.hip.position.y = .98; J.lL.rotation.set(-.12, 0, .10); J.lR.rotation.set(-.42, 0, -.06); J.kL.rotation.x = .2; J.kR.rotation.x = .8; J.body.rotation.set(0, .1, .05); J.head.rotation.set(0, .75, .1); J.aL.rotation.set(-.3, 0, 1.15); J.aR.rotation.set(.25, 0, -.55); J.eL.rotation.set(-.5, 0, 0); J.eR.rotation.set(-.9, 0, 0) }
};
const despDraw = () => { const g = DSP.r.g, st = DSP.st; g.visible = place === 'zygos' && st !== 'none' && !(cine && cine.roles && cine.roles.desp); if (!g.visible) return; g.position.set(DSP.x, st === 'dead' ? .20 : 0, DSP.z); if (st === 'dead') { g.rotation.set(-PI / 2, 0, DSP.a, 'YXZ'); despo7.dead(DSP.r.J) } else { g.rotation.set(0, DSP.a, 0, 'XYZ'); DSP.r.J.hip.position.y = .98; zlegs(DSP.r.J, 0); despo7[st](DSP.r.J, time) } };
function despHit(d) { if (DSP.hp <= 0 || !DSP.on) return; DSP.hp -= d; num(DSP.x, 2.3, DSP.z, Math.round(d), '#ff9a7a', 20); spark(DSP.x, 1, DSP.z, 9, '#8d0f16', { v: 3, k: 1.6 }); tn(620, 420, .22, .14, 'triangle'); if (DSP.hp < 40 && !DSP.cry) { DSP.cry = 1; num(DSP.x, 2.9, DSP.z, '«Βοήθα με!»', '#ffe0b0', 19, 2) } if (DSP.hp <= 0) despDies() }
function despDies() { DSP.st = 'dead'; DSP.a = .9; $('#boss').hidden = true; sfx.bell(); slow = .5; spark(DSP.x, .3, DSP.z, 30, '#7c1420', { v: 2.4, up: 1.6, k: 1.2 }); blood(DSP.x - ZY.x, DSP.z - ZY.z, .9, 2); toast('Η Δέσπω έπεσε', 'Δεν πρόλαβες'); later(1.4, () => { const e = E.find(o => o.st !== 'dead'); if (e) num(e.x, 2.9, e.z, '«Δεν πειράζει. Και πεθαμένη πληρώνουν.»', '#ffb0a0', 16, 3) }) }

/* ---------- η σκηνή ---------- */
function ambushScene() {
  zlogSet(); tambSet(1); DSP.st = 'none'; const X = DSP.home[0] - ZY.x, Z = DSP.home[1] - ZY.z, R = { desp: zrole('ψ', X, Z, { a: .3, pose: despo7.held }), a: zrole('β', X - .85, Z - .35, { a: 1.2, pose: grip }), b: zrole('β', X + 1.5, Z + .3, { a: -1.4, pose: loaf }), c: zrole('φ', 0, 0, { hid: 1, pose: aimP }), d: zrole('φ', 0, 0, { hid: 1, pose: aimP }), e: zrole('φ', 0, 0, { hid: 1, pose: aimP }) };
  [['c', -2], ['d', .1], ['e', 2.1]].forEach(([k, u]) => { [R[k].x, R[k].z] = TAMB.at(u, 1.5); R[k].a = R[k].ta = TAMB.a + PI; R[k].up = -1.5 }); P.x = ZY.x; P.z = ZY.z + 70.4; P.a = PI; look.x = P.x; look.z = P.z;
  function grip(J, t, o) { J.body.rotation.set(.08, .1, 0); mouth(J, t, isTalk('Ληστής')); hand(J, 'R', [-.12, 1.30, .48], .2); hand(J, 'L', [.22, 1.38, .44], .2); J.blade7.visible = false } function loaf(J, t) { J.body.rotation.set(-.04, 0, Math.sin(t * .8) * .03); mouth(J, t, isTalk('Δεύτερος ληστής')); hand(J, 'R', [-.34, 1.02, .16], .1); hand(J, 'L', [.24, 1.02, .16], .8) } function aimP(J, t, o) { POSE7.φ(Object.assign(o.r, { k7: o.pop ? 1 : 0 }), o.pop ? -1 : 0, 0) }
  const N1 = 'Ληστής', N2 = 'Δεύτερος ληστής';
  stage({ roles: R, vol: .9, song: 'battle', hx: ZY.x + .6, hz: ZY.z + 61.6, ha: PI - .1, tick(dt, c) { for (const k of 'cde') { const q = R[k]; q.up = lerp(q.up, q.pop ? 0 : -1.5, Math.min(1, dt * 7)); q.r.g.position.y = q.up; q.r.g.visible = q.up > -1.2 } if (c.t < 1.3) c.vol = .3; else c.vol = .75 },
    script: [
      [2.5, null, ['Δέσπω', 'Αφήστε με! Κάστανα κουβαλάω! Κάστανα έχω μονάχα!']],
      [0, null, [N1, 'Και ποιος σου είπε, μωρή, πως γυρεύουμε κάστανα;\n\nΟ καπετάνιος δίνει δέκα γρόσια για κάθε παραχωμένο.']],
      [0, null, [N2, 'Τούτη περπατάει ακόμα.']],
      [0, null, [N1, 'Για πόσο;']],
      [.8, () => { R.b.face = P; R.a.face = P; nz(.2, 500, 1, .3, 200) }, [N2, 'Στάσου. Έχουμε κόσμο.']],
      [0, null, [N1, 'Εσύ, ο φουστανελάς! Γύρνα πίσω στο Μισολόγγι και δεν είδες τίποτα.\n\nΟ δρόμος έκλεισε.']],
      [.5, () => { at(R.a, () => { tn(1900, 2500, .22, .2); tn(2500, 1700, .28, .2, 'sine', .24) }) }, null],
      [.5, () => { R.c.pop = 1; nz(.1, 1800, 2, .3, 900) }, null], [.35, () => { R.d.pop = 1; nz(.1, 1900, 2, .3, 900) }, null], [.9, () => { R.e.pop = 1; nz(.1, 1700, 2, .3, 900); zflush(TAMB.x, TAMB.z, 7) }, null],
      [.7, c => { c.hz = ZY.z + 60.8 }, null],
      [.8, () => { R.a.pose = (J, t) => { J.body.rotation.set(.3, 0, 0); hand(J, 'R', [-.2, 1.2, .3], .2); hand(J, 'L', [-.05, 1.15, .3], .2) }; R.desp.pose = despo7.cower; tn(300, 180, .2, .3, 'sawtooth') }, ['Δέσπω', '(Του δαγκώνει το χέρι και σέρνεται πίσω από το κάρο.)\n\nΜην τους αφήσεις! Μη μ’ αφήσεις εδώ!']],
      [0, null, [N1, 'Μ’ έφαγε η σκύλα! Φάτε τους και τους δυο!']]
    ], end() { Object.values(R).forEach(zdrop); DSP.seen = 1; ambushFight() } })
}
function ambushFight() {
  tambSet(1); clearFoes(); Object.assign(DSP, { on: 1, hp: 100, st: 'cower', x: DSP.home[0], z: DSP.home[1], a: .5, cry: 0, n: 0, t: 0, dry: 0, tip: 0 }); P.keg = Math.max(P.keg, 2); P.fys = Math.max(P.fys, 6); $('#boss').hidden = false; $('#boss h2').textContent = 'Δέσπω';
  const put = (k, x, z, o = {}) => { const e = spawn(k, x, z, { fast: 1 }); e.st = 'go'; e.tm = 0; e.cd = rnd(.5, 1.1); Object.assign(e, { x, z }, o); return e }; put('β', DSP.x - 1.6, DSP.z + .2, { vic: 1 }); put('β', DSP.x - .4, DSP.z + 2.4); put('β', DSP.x - 3.6, DSP.z + 1); [-2, .1, 2.1].forEach((u, i) => { const [x, z] = TAMB.at(u, 1.5); put('φ', x, z, { hold: 1, hx: x, hz: z, cd: 1.6 + i * .9 }) });
  toast('Σώσε τη Δέσπω', 'Τίναξε το ταμπούρι με βαρέλι. Τα βόλια σου δεν το περνάνε'); goal()
}
function dspStep(dt) { // όσο κρατά η ενέδρα
  DSP.t += dt; const L = E.filter(e => e.st !== 'dead'), free = L.filter(e => !e.hold); $('#bossF').style.width = clamp(DSP.hp, 0, 100) + '%';
  if (DSP.hp > 0) { if (!L.some(e => e.vic) && DSP.t > 4) { const c = free.filter(e => e.k === 'β').sort((a, b) => dist(a, DSP) - dist(b, DSP))[0]; if (c && (DSP.vt = (DSP.vt || 0) + dt) > 1.6) { DSP.vt = 0; c.vic = 1; num(c.x, 2.8, c.z, '«Τη γυναίκα!»', '#ffd0a0', 17, 1.6) } } }
  if (DSP.n === 0 && free.length < 2 && TAMB.up && DSP.t > 5) { DSP.n = 1; for (const k of 'ββ') zspawn(k, 6) } // όσο στέκει το ταμπούρι έρχονται κι άλλοι
  else if (DSP.n === 1 && !free.length && TAMB.up && (DSP.w = (DSP.w || 0) + dt) > 5) { DSP.w = 0; if (DSP.hp > 0) zspawn('β', 6).vic = 1; else zspawn('β', 6) }
  if (!TAMB.up && DSP.n < 2) { DSP.n = 2; later(1.2, () => { for (const k of 'ββφ') zspawn(k, 7); if (P.lv > 7) zspawn('Β', 7) }) ; DSP.hold = 2.4 }
  if (TAMB.up && !P.keg && !keg7) { if ((DSP.dry += dt) > 4 && !DSP.pick) { DSP.pick = zadd(BAR, 5.4, 62.4); DSP.pick.scale.setScalar(.8); toast('Ένα βαρέλι κύλησε από το κάρο', 'Πάρ’ το') } } else DSP.dry = 0;
  if (DSP.pick) { if (rnd() < .2) spark(DSP.pick.position.x, 1, DSP.pick.position.z, 1, '#ffc870', { v: .3, up: 1, g: 0, l: .8, k: 2 }); if (hyp(P.x - DSP.pick.position.x, P.z - DSP.pick.position.z) < 1.3) { ZG.remove(DSP.pick); DSP.pick = null; P.keg++; sfx.get(); num(P.x, 2.8, P.z, '+1 βαρέλι', '#f0b060', 18, 1.4) } }
  if ((DSP.hold = (DSP.hold || 0) - dt) < 0 && !TAMB.up && DSP.n === 2 && !L.length && !timers.length) { DSP.on = 0; $('#boss').hidden = true; zCP = 'exo'; if (DSP.hp > 0) later(.7, thanksScene); else { ZYG.desp = 3; ZYG.desb = 0; quest(6, 'Η Δέσπω έμεινε στους πρόποδες', 'Κανείς δεν ξέρει ακόμα πώς τη λένε στο χωριό της'); goal(); save() } }
}
// όσοι είναι πίσω από το ταμπούρι μένουν εκεί, σκύβουν και ρίχνουν. Όποιος έχει βάλει στο μάτι τη Δέσπω χτυπά εκείνη, αν δεν τον ζυγώσεις εσύ
function holdFoe(e, dt) {
  const J = e.J, g = e.g; e.fl = Math.max(0, e.fl - dt * 7); e.mat.emissive.set(e.tint || '#000').multiplyScalar(.55); e.mat.emissive.r += e.fl * .3; e.tm -= dt; e.cd -= dt; e.kx = e.kz = 0; const a = angTo(e, P); let aim7 = 0, dn = 0; if (e.st === 'stag' && e.tm <= 0) e.st = 'go'; if (e.st === 'rise' || e.st === 'rec' && e.tm <= 0) { e.st = 'go'; e.cd = rnd(1.7, 2.8) }
  if (e.st === 'go') { dn = -.75; e.a += adiff(e.a, a) * Math.min(1, dt * 5); if (e.cd <= 0 && !P.dead) { e.st = 'wind'; e.tm = .95; e.at7 = DSP.hp > 0 && rnd() < .22 ? DSP : P; e.a = angTo(e, e.at7); e.lin = decal(2, e.x, e.z, e.a, .1, 8, .95, '#ff8a3a', { own: e }) } }
  else if (e.st === 'wind') { aim7 = 1; if (e.tm > .3) e.a += clamp(adiff(e.a, angTo(e, e.at7)), -3 * dt, 3 * dt); if (e.lin) { e.lin.m.position.set(e.x + Math.sin(e.a) * 8.4, .05, e.z + Math.cos(e.a) * 8.4); e.lin.m.rotation.y = e.a } if (e.tm <= 0) { if (e.at7 === DSP) { const d = dist(e, DSP); zshot(e, e.a, { life: d / 17, d: 0 }); later(d / 17, () => despHit(6)) } else zshot(e, e.a); e.st = 'rec'; e.tm = .45 } } else if (e.st === 'rec') aim7 = 1;
  e.dn7 = lerp(e.dn7 || 0, dn, Math.min(1, dt * 7)); g.position.set(e.hx, e.dn7, e.hz); e.x = e.hx; e.z = e.hz; g.rotation.set(0, e.a, 0); POSE7.φ(e, aim7 ? -1 : 0, 0)
}
{ const old = enemy; enemy = (e, dt) => { if (e.hold && e.st !== 'dead') return holdFoe(e, dt); if (e.vic && DSP.on && DSP.hp > 0 && e.st !== 'dead' && dist(e, P) > 2.7) { const x = P.x, z = P.z, k = P.kk; P.x = DSP.x; P.z = DSP.z; DSP.tgt = 1; try { old(e, dt) } finally { P.x = x; P.z = z; DSP.tgt = 0 } return } old(e, dt) } }
{ const old = hurtP; hurtP = (d, src) => DSP.tgt ? despHit(clamp(d * .2, 4, 7)) : old(d, src) }
{ const old = clampPos; clampPos = (o, r) => { old(o, r); if (DSP.on && place === 'zygos') { if (o.x < ZY.x - 8.2 && o.z > ZY.z + 57) o.x = ZY.x - 8.2; if (o.z < ZY.z + 43) o.z = ZY.z + 43; if (TAMB.up && !o.hold && (o === P || o.k)) { const [u, v] = TAMB.loc(o); if (v > -.95 && v < 6 && Math.abs(u) < 6) { const q = -.95 - v; o.x += TAMB.dx * q; o.z += TAMB.dz * q } } } } } // κανείς δεν πηδά το ταμπούρι
{ const old = kegStep; kegStep = dt => { old(dt); if (TAMB.up && place === 'zygos') for (const s of shots) if (!s.foe && s.life > 0) { const [u, v] = TAMB.loc(s); if (Math.abs(u) < 4.6 && v > -1.1 && v < 1.6) { s.life = 0; s.x -= Math.sin(s.a); s.z -= Math.cos(s.a); spark(s.x, 1.1, s.z, 10, '#a08a62', { v: 3, up: 2, k: .7, s: .14 }); nz(.08, 900, 2, .3, 400); if (!DSP.tip) { DSP.tip = 1; toast('Το ταμπούρι τους κρύβει', 'Θέλει βαρέλι') } } } } }
{ const old = clearFoes; clearFoes = () => { old(); if (DSP.pick) { ZG.remove(DSP.pick); DSP.pick = null } } }
{ const old = zStep; zStep = dt => DSP.on ? (P.dead || dspStep(dt)) : old(dt) }

/* ---------- μετά ---------- */
function thanksScene() {
  if (P.dead || place !== 'zygos') return; DSP.st = 'none'; const X = DSP.home[0] - ZY.x, Z = DSP.home[1] - ZY.z, R = { desp: zrole('ψ', X, Z, { a: .4, face: P, pose: despo7.stand }) }; const a = Math.atan2(P.x - DSP.x, P.z - DSP.z), hx = DSP.x + Math.sin(a) * 1.7, hz = DSP.z + Math.cos(a) * 1.7;
  stage({ roles: R, vol: .5, hx: clamp(hx, DSP.x - 2, DSP.x + 1.2), hz: Math.max(hz, DSP.z + .6), ha: PI, tick(dt, c) { c.ha = Math.atan2(R.desp.x - P.x, R.desp.z - P.z) }, script: [
    [.8, null, ['Δέσπω', '(Τινάζει τα χώματα από την ποδιά της. Τα χέρια της τρέμουν.)\n\nΖω; …Ζω.\n\nΔέσπω με λένε. Να ξέρεις ποιανής γλίτωσες το κεφάλι.']],
    [0, null, ['Δέσπω', 'Δε γύρευαν γρόσια. Με μέτρησαν με το μάτι, όπως μετράς άνθρωπο για κάσα.\n\nΚι ο ένας κράταγε φτυάρι, πατριώτη. Στον δρόμο. Με φτυάρι.']],
    [.5, () => { R.desp.pose = despo7.give }, ['Δέσπω', '(Λύνει από τον λαιμό της ένα φυλαχτό.)\n\nΠάρ’ το. Της μάνας μου ήταν. Σαν σε κυνηγάνε, το σφίγγεις στη χούφτα και τα πόδια σου δεν αγγίζουν χώμα.\n\nΜα τρώει την πνοή σου. Μην το κρατάς πολύ. Η μάνα μου το κράτησε πολύ.', [['Πάρε το φυλαχτό']]]],
    [.4, () => { despGift() }, ['Δέσπω', 'Εγώ κατεβαίνω στο Μισολόγγι. Δεν ξαναπερνώ βουνό φέτος.\n\nΚάστανα πάρε όσα θες. Χάμω είναι.']],
    [2.4, () => { R.desp.pose = despo7.stand; R.desp.face = null; R.desp.tx = ZY.x + .3; R.desp.tz = ZY.z + 72; R.desp.sp = 3.2 }, null]
  ], end() { zdrop(R.desp); despGift(); goal(); save() } })
}
function despGift() { if (ZYG.desp === 2) return; ZYG.desp = 2; P.mana = 100; sfx.leg(); spark(P.x, 1.2, P.z, 40, '#9fe4ff', { v: 2, up: 4, g: 1, l: 1.2, k: 2.4 }); gain(120); hstUI(); save(); later(.2, () => toast('Το φυλαχτό της Δέσπως', touch ? 'Το γαλάζιο κουμπί: τρέχεις και χτυπάς πιο γρήγορα, όσο κρατά η πνοή σου' : 'F: τρέχεις και χτυπάς πιο γρήγορα, όσο κρατά η πνοή σου')) }
npc('ψ', 281.6, 16.4, .3, 'Δέσπω', plain('Κατέβηκα με δυο κάστανα στην τσέπη και τα δυο παπούτσια στο ίδιο πόδι. Μα κατέβηκα.', 'Το φοράς; Όταν ζεσταίνεται πολύ, άσ’ το. Μη με ρωτήσεις πώς το ξέρω.', 'Τη νύχτα ακούω φτυάρια. Ξυπνάω και είναι τα κουπιά.', 'Πουλάω κάστανα τώρα. Ο κόσμος τα θέλει ψημένα. Εγώ πια τα θέλω ωμά, να μη βλέπω φωτιά από μακριά.'), { on: () => ZYG.desp === 2, near: 3.4, pose(J, t, n) { n.r.g.visible = n.r.g.visible && ZYG.desp === 2; n.col.r = ZYG.desp === 2 ? .45 : -9; despo7.stand(J, t) } });
// το σώμα μένει ώσπου να προχωρήσεις. Ύστερα το παίρνουν
SPOTS.push({ place: 'zygos', x: DSP.home[0], z: DSP.home[1] + .7, name: 'Δέσπω', id: 'despn', on: () => ZYG.desp === 3 && !ZYG.desb, talk: n => once(n, '(Της κλείνεις τα μάτια και τη σκεπάζεις με την ποδιά της.)\n\nΣτη χούφτα της σφίγγει ένα φυλαχτό. Η κλωστή του έχει κοπεί. Στα χέρια σου μένει κρύο, σαν πέτρα.') },
  { place: 'zygos', x: DSP.home[0], z: DSP.home[1] + .7, name: 'Πατημένο χορτάρι', id: 'despk', on: () => ZYG.desp === 3 && !!ZYG.desb, talk: n => once(n, 'Εδώ την άφησες.\n\nΤώρα έχει μονάχα χνάρια από τέσσερις ανθρώπους, κι ανάμεσά τους ένα αυλάκι, σαν να έσυραν κάτι κατά το βουνό. Στο χορτάρι, μια κόκκινη κλωστή.\n\nΟι κλέφτες δε γύρισαν για τα κάστανα.') });
ZN.mantili = [-11.6, -91.6]; { const f = build().kind(CLOTH); f(Box(.34, .05, .3), '#b0863a', [0, .05, 0], [0, .3, 0]); f(Box(.35, .012, .06), '#7c2020', [0, .08, .1], [0, .3, 0]); ZY.manti = zadd(f.geo(), -11.6, -92.3) } zspot('mantili', 'Διπλωμένο μαντίλι', { on: () => ZYG.desp === 3 && !!ZYG.desb, talk: n => once(n, 'Κίτρινο μαντίλι με κόκκινο σιρίτι, διπλωμένο με φροντίδα δίπλα στον λάκκο.\n\nΤο ξέρεις. Το φορούσε η Δέσπω.\n\nΚάποιος το δίπλωσε όπως διπλώνει ένας ράφτης.') });
DIARY.push({ on: () => ZYG.desp === 2, t: 'Η Δέσπω', x: () => 'Στους πρόποδες του Ζυγού γλίτωσα μια γυναίκα από τους ανθρώπους του Στραβο-Λιά. Δε γύρευαν γρόσια. Κρατούσαν φτυάρι.\n\nΜου έδωσε το φυλαχτό της μάνας της. Σου δίνει φτερά και σου τρώει την πνοή.' }, { on: () => ZYG.desp === 3, t: 'Η Δέσπω', x: () => 'Στους πρόποδες του Ζυγού οι άνθρωποι του Στραβο-Λιά σκότωσαν μια γυναίκα μπροστά στα μάτια μου. Δεν πρόλαβα.' + (ZYG.desb ? '\n\nΌταν ξαναπέρασα, το σώμα της είχε χαθεί. Το πήραν οι κλέφτες. Και πεθαμένη πληρώνουν, είχε πει ο ένας.' : '') });
{ const old = zStep; zStep = dt => { old(dt); if (ZYG.desp === 3 && !ZYG.desb && ['drys', 'limeri', 'stani', 'dasos1', 'kastania'].includes(zAt)) { ZYG.desb = 1; save() } } }
{ const old = zGo; zGo = (...a) => { DSP.on = 0; DSP.n = 0; const open = ZYG.desp > 1; tambSet(open ? 0 : 1); DSP.st = ZYG.desp === 3 && !ZYG.desb ? 'dead' : 'none'; DSP.x = DSP.home[0]; DSP.z = DSP.home[1]; if (DSP.st === 'dead') DSP.a = .9; old(...a); if (!open && a[0] === 'exo') DSP.go = .02; else if (!open) tambSet(0) } }
{ const old = zGoal; zGoal = () => place === 'zygos' && DSP.on ? [TAMB.up ? (DSP.hp > 0 ? 'Σώσε τη Δέσπω. Ανατίναξε το ταμπούρι' : 'Ανατίναξε το ταμπούρι με βαρέλι') : 'Τελείωνε με τους ληστές', null] : old() }

/* ---------- φυλαχτό: ταχύτητα που τρώει πνοή ---------- */
const HASTE = { ms: 1.38, as: 1.45, eat: 13, back: 5.5, kill: 5, min: 15 }; P.mana = 100; P.hst = 0;
const hstB = document.createElement('button'); hstB.id = 'hst'; hstB.hidden = true; hstB.setAttribute('aria-label', 'Φυλαχτό της Δέσπως'); hstB.innerHTML = pic('fylachto') + '<em>F</em>'; $('#hud').append(hstB); const mnB = $('#mn'), mnI = mnB.firstElementChild; mnB.title = 'Πνοή';
const hstUI = () => { hstB.hidden = mnB.hidden = ZYG.desp !== 2 }, hstSet = v => { if (P.hst === v) return; P.hst = v; stats(); hstB.classList.toggle('lit', !!v); if (v) { decal(3, P.x, P.z, 0, 3, 3, .4, '#9fe4ff'); spark(P.x, .8, P.z, 26, '#9fe4ff', { v: 3, up: 3, g: 1, l: .7, k: 2.4 }); tn(330, 880, .35, .16, 'triangle'); nz(.4, 900, .8, .3, 3200) } else tn(620, 260, .3, .1, 'triangle') };
cast.hst = () => { if (ZYG.desp !== 2) return; if (P.hst) return hstSet(0); if (P.mana < HASTE.min) return poor('Δεν έχεις πνοή'); hstSet(1) };
hstB.addEventListener('pointerdown', e => { e.preventDefault(); if (run && !paused && !P.dead) cast.hst() }); addEventListener('keydown', e => { if (e.code === 'KeyF' && run && !paused && !P.dead && !e.repeat) cast.hst() });
{ const old = stats; stats = () => { old(); if (P.hst) { S.ms *= HASTE.ms; S.as *= HASTE.as } } }
{ const old = player; player = dt => { if (ZYG.desp === 2) { if (P.hst) { P.mana -= dt * HASTE.eat; P.cd.dash = Math.max(0, P.cd.dash - dt * .5); if (P.mana <= 0 || P.dead) { P.mana = Math.max(0, P.mana); hstSet(0); if (!P.dead) num(P.x, 2.6, P.z, 'Σου κόπηκε η πνοή', '#9fc4d0', 17, 1.3) } if (rnd() < .8) spark(P.x - Math.sin(P.a) * .3, rnd(.2, 1.5), P.z - Math.cos(P.a) * .3, 1, '#8fdcff', { v: .3, up: .3, g: 0, l: .45, s: .15, k: 2 }) } else P.mana = Math.min(100, P.mana + dt * HASTE.back) } old(dt) } }
{ const old = kill; kill = (e, a) => { old(e, a); if (ZYG.desp === 2) P.mana = Math.min(100, P.mana + HASTE.kill) } }
{ const old = hud; hud = () => { old(); if (ZYG.desp === 2) { if (hstB.hidden) hstUI(); mnI.style.width = P.mana + '%'; mnB.classList.toggle('low', P.mana < HASTE.min && !P.hst); hstB.classList.toggle('no', P.mana < HASTE.min && !P.hst) } else if (!hstB.hidden) hstUI() } }
{ const old = ui.bag; ui.bag = () => { old(); if (ZYG.desp === 2) $('#stats').insertAdjacentHTML('beforeend', `<br>Φυλαχτό της Δέσπως: <b>${touch ? 'γαλάζιο κουμπί' : 'F'}</b>, ταχύτητα που τρώει πνοή`) } }
{ const old = extraLoad; extraLoad = s => { old(s); P.mana = 100; P.hst = 0; hstUI() } }

/* ---------- οι ληστές αποκρούουν ---------- */
{ const old = hurtE; hurtE = (e, d, o = {}) => { if (o.melee && !o.stun && (e.k === 'β' || (e.k === 'σ' && e.st === 'go')) && e.st === 'go' && !e.hold && time > (e.gd7 || 0) && Math.abs(adiff(e.a, angTo(e, P))) < 1 && rnd() < (e.k === 'σ' ? .3 : .38)) { e.gd7 = time + 2.1; e.cd = Math.min(e.cd, .12); tn(1900, 1500, .12, .22, 'square'); tn(2700, 2300, .18, .12, 'triangle'); spark((e.x + P.x) / 2, 1.35, (e.z + P.z) / 2, 14, '#ffe6b0', { v: 5, up: 2, k: 3, s: .1, l: .3 }); num(e.x, 2.5, e.z, 'Απέκρουσε', '#d8d2c0', 16, .8); e.kx += Math.sin(angTo(P, e)) * 2; e.kz += Math.cos(angTo(P, e)) * 2; return old(e, d * .12, { ...o, kb: .5 }) } old(e, d, o) } }

/* ---------- ο λόγος του Στραβο-Λιά ---------- */
function liasScene() {
  const Q = ZDI.limeri, R = { l: zrole('σ', Q.x - ZY.x - 5.5, Q.z - ZY.z - 4.5, { a: .8, face: P, pose: proud }), m: zrole('φ', Q.x - ZY.x - 7.4, Q.z - ZY.z - 3.4, { a: .8, face: P, pose: meek }) }, L = 'Στραβο-Λιάς', B = 'Μπίλιας'; R.m.r.g.scale.setScalar(1.12); let end7 = 0;
  function proud(J, t, o, w) { const b = R.l.b || 0; J.body.rotation.set(-.08 + b * .3, Math.sin(t * .8) * .10, w * .05); J.head.rotation.set((isTalk(L) ? Math.sin(t * 8.5) * .06 : 0) + b * .4 - .05, R.l.wrong ? .9 : 0, .06); if (b > .5) { hand(J, 'R', [-.18, 1.0, .25], .1); hand(J, 'L', [.10, 1.62, .20], .6) } else { const g = isTalk(L) ? Math.sin(t * 3.1) : 0; hand(J, 'R', [-.44, 1.35 + g * .22, .28], .1); hand(J, 'L', [.40, 1.10 - g * .12, .10], .2) } J.blade7.rotation.set(.3, -PI / 2, 0); J.pis7.visible = false }
  function meek(J, t, o, w) { J.body.rotation.set(.14, 0, w * .08); mouth(J, t, isTalk(B)); J.gun7.position.set(.02, .12, -.2); J.gun7.rotation.set(0, 0, 1.1); if (R.m.clap) { const c = Math.abs(Math.sin(t * 8)) * .10; hand(J, 'R', [-.04 - c, 1.28, .36], -.3); hand(J, 'L', [.04 + c, 1.28, .36], .3) } else { hand(J, 'R', [-.10, 1.04, .22], -.4); hand(J, 'L', [.10, 1.04, .22], .4) } }
  stage({ roles: R, vol: 1, song: 'lias', hx: clamp(P.x, Q.x - 1, Q.x + 5), hz: clamp(P.z, Q.z + 1, Q.z + 5), ha: PI * .8, tick(dt, c) { c.ha = Math.atan2(R.l.x - P.x, R.l.z - P.z); R.l.b = lerp(R.l.b || 0, R.l.sad ? 1 : 0, Math.min(1, dt * 3)); c.vol = R.l.sad ? .55 : 1; if (R.m.clap && rnd() < .12) nz(.04, 1600, 1.5, .25, 900) },
    script: [
      [1.5, () => { R.l.tx = Q.x - 1.6; R.l.tz = Q.z - 1.6; R.l.sp = 2.2; R.m.tx = Q.x - 3.4; R.m.tz = Q.z - .9; R.m.sp = 2.5 }, [L, 'Στάσου! Μη χτυπάς ακόμα!\n\nΠρώτα βγάζω λόγο. Πάντα βγάζω λόγο.']],
      [.5, () => { R.l.wrong = 1; R.l.tx = undefined; R.l.face = { x: Q.x + 6, z: Q.z - 6 } }, [L, '(Ξεροβήχει. Σημαδεύει με το σπαθί ένα πουρνάρι.)\n\nΕσύ! Που ήρθες στο λημέρι μου και με κοιτάς κατάματα!']],
      [0, null, [B, 'Καπετάνιε… από δω είναι ο άνθρωπος.']],
      [.4, () => { R.l.wrong = 0; R.l.face = P }, [L, 'Το ξέρω πού είναι ο άνθρωπος, Μπίλια! Το πουρνάρι φοβέριζα. Για να πάρει μάθημα.']],
      [0, null, [L, 'Είμαι ο Στραβο-Λιάς! Με τρέμουν επτά βουνά!']],
      [0, null, [B, 'Τρία, καπετάνιε. Και το ένα είναι λόφος.']],
      [0, null, [L, 'Δε μιλάς, ε; Κι η γυναίκα μου δε μιλούσε. Τριάντα μέρες δε μου μίλησε.\n\nΤην τριακοστή πρώτη έφυγε με τον γανωτή. Μου πήραν και το τηγάνι.']],
      [0, null, [B, 'Καλό τηγάνι.']],
      [.9, () => { R.l.sad = 1 }, [L, '(Η φωνή του χαμηλώνει.)\n\nΔυο αγόρια είχα. Τα πήρε η θέρμη την ίδια βδομάδα. Τα έθαψα με τούτα τα χέρια.\n\nΉρθε ένας και μου είπε: σκάψε για μένα, Λια, κι εγώ θα σου φέρω πίσω τα δικά σου.']],
      [0, null, [L, 'Εκατό λάκκους άνοιξα. Στον εκατοστό μού έφερε τον μικρό.\n\nΕίχε το πρόσωπό του. Είχε τη φωνή του.\n\nΚαι μ’ έλεγε «κύριε».']],
      [.7, null, [B, 'Καπετάνιε… κλαις;']],
      [0, null, [L, 'Με το στραβό κλαίω. Το στραβό δε μετράει.']],
      [.6, () => { R.l.sad = 0 }, [L, '(Σκουπίζεται με το ζωνάρι. Φουσκώνει το στήθος.)\n\nΠού είχα μείνει; Α, ναι.\n\nΘΑ ΣΕ ΣΦΑΞΩ!']],
      [0, null, [B, 'Να χειροκροτήσω τώρα;']],
      [0, null, [L, 'Μετά, Μπίλια. Μετά.', [['Χειροκρότησέ τον', () => { end7 = 1 }], ['Τράβα το σπαθί']]]],
      [.1, () => { if (end7) { R.m.clap = 1; for (let i = 0; i < 5; i++) later(.01, () => nz(.05, 1500, 1.5, .3, 900)) } }, null],
      [.2, c => { if (!end7) c.wait = 0 }, null],
      [.1, null, null]
    ].map(q => q), end() { const x = R.l.x, z = R.l.z, mx = R.m.x, mz = R.m.z; Object.values(R).forEach(zdrop); ZYG.lsc = 1; save(); const b = spawn('σ', x, z, { fast: 1 }); b.x = x; b.z = z; b.st = 'go'; b.tm = 0; b.cd = 1; b.a = angTo(b, P); $('#boss').hidden = false; $('#boss h2').textContent = b.t.title; num(mx, 2.8, mz, '«Εγώ λέω να πηγαίνω, καπετάνιε!»', '#ffd0a0', 17, 2.6); spark(mx, .3, mz, 18, '#8a7a5a', { v: 3, up: 1.5, k: .5, s: .3 });
      if (end7) { b.st = 'rec'; b.tm = 2.6; b.cd = 1.2; num(b.x, 3.1, b.z, '«Τον συγκίνησα!»', '#ffe0b0', 18, 2.4); toast('Ο Στραβο-Λιάς συγκινήθηκε', 'Για μια στιγμή μονάχα') } else { toast('Ο Στραβο-Λιάς', 'Από το ζερβί του μάτι δε βλέπει'); horn() } } })
}

/* ---------- η σκιά του ράφτη στο κοιμητήρι ---------- */
const ANDR = { r: rig('ρ'), x: ZY.x - 18.6, z: ZY.z - 100.6, a: .5, o: 0, st: 0 }; ANDR.r.g.scale.setScalar(1.22); ANDR.r.g.visible = false; ZG.add(ANDR.r.g); { const g = ANDR.r.g; g.traverse(m => { if (m.isMesh && m.material === ANDR.r.mat) m.castShadow = false }); ANDR.r.mat.transparent = true }
function andrStep(dt) {
  const g = ANDR.r.g, J = ANDR.r.J, d = hyp(P.x - ANDR.x, P.z - ANDR.z), want = !ZYG.andr && ZYG.st > 1 && ZYG.st < 5 && place === 'zygos' && !E.length; if (want && d < 15 && !ANDR.st) { ANDR.st = 1; nz(1.6, 300, .8, .2, 900) } if (ANDR.st === 1 && (d < 5.6 || (ZYG.tafoi.length > 1))) { ANDR.st = 2; ZYG.andr = 1; for (let i = 0; i < 2; i++) { nz(.05, 5200, 3, .3, 2600); later(.18 * i, () => nz(.06, 4800, 3, .35, 2200)) } toast('Κάποιος στεκόταν ανάμεσα στους τάφους', 'Ακούστηκε ψαλίδι. Ύστερα τίποτα'); save() }
  ANDR.o = lerp(ANDR.o, ANDR.st === 1 ? 1 : 0, Math.min(1, dt * (ANDR.st === 2 ? 1.6 : 1.2))); g.visible = ANDR.o > .03 && place === 'zygos'; if (!g.visible) return; ANDR.r.mat.opacity = ANDR.o; if (ANDR.st === 1) ANDR.a += adiff(ANDR.a, Math.atan2(P.x - ANDR.x, P.z - ANDR.z)) * Math.min(1, dt * .8); g.position.set(ANDR.x, -(1 - ANDR.o) * .5, ANDR.z); g.rotation.y = ANDR.a; J.hip.position.y = .98; zlegs(J, 0); J.body.rotation.set(.10, 0, .03); J.head.rotation.set(.12, 0, .16 + Math.sin(time * .6) * .05); const s = Math.sin(time * 1.7); hand(J, 'L', [.10, 1.12, .30], .5); hand(J, 'R', [-.06 - Math.max(0, s) * .22, 1.15 + Math.max(0, s) * .20, .32], -.3); if (rnd() < .12) spark(ANDR.x, 1.3, ANDR.z, 1, '#d01c1c', { v: .4, up: .3, g: .2, l: 1, s: .07, k: 2 })
}
ZN.klosti = [-18.4, -99.2]; zspot('klosti', 'Κόκκινη κλωστή', { on: () => !!ZYG.andr && ZYG.tafoi.length > 0, talk: n => once(n, 'Κόκκινη κλωστή, περασμένη σε βελόνα και καρφωμένη στο χώμα σαν σταυρός.\n\nΕδώ στεκόταν κάποιος και έραβε. Το μισό του πρόσωπο έλειπε.') });

{ const old = townWorld; townWorld = (dt, rdt) => { old(dt, rdt); if (place !== 'zygos') { DSP.r.g.visible = false; return } const r = paused ? 0 : dt; despDraw(); ZY.manti.visible = ZYG.desp === 3 && !!ZYG.desb; if (r) andrStep(r); else if (ANDR.r.g.visible && !ZYG.andr) andrStep(0);
  if (DSP.go && !going && !paused) { DSP.go = 0; if (ZYG.desp < 2) DSP.seen ? ambushFight() : ambushScene() }
  if (!TAMB.up && TAMB.t < 1.6) { TAMB.t += dt; for (const m of TAMB.bits) { const u = m.userData; if (TAMB.t >= 1.6) { tambRub(m); continue } u.vy -= 19 * dt; u.px += u.vx * dt; u.pz += u.vz * dt; u.py = Math.max(-.1, u.py + u.vy * dt); if (u.py <= -.09) { u.vx *= .9; u.vz *= .9 } else { m.rotation.x += u.r1 * dt; m.rotation.z += u.r2 * dt } m.position.set(u.px, u.py, u.pz) } } } }
ZYG0.desp = 0; hstUI();
