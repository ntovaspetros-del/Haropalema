// Μάχη: οι σπαθιές του ήρωα και η εξυπνάδα των εχθρών.
/* ---------- σπαθιές ---------- */
// Κάθε κίνηση: τρεις στάσεις [χέρι, κατεύθυνση λάμας, στροφή κορμού, κλίση κορμού]. +x αριστερά του, +z μπροστά. e: προς τα πού κόβει η λάμα.
// arc: μισό άνοιγμα σε ακτίνια. k: ζημιά. reach: πόσο μακρύτερα φτάνει. step: πόσο προχωρά. stun: ζαλίζει όταν κλείνει τη σειρά
const MOVE7 = {
  kesa: { side: 1, arc: 2.05, k: 1, e: [.7, -.7, 0], p: [[[-.40, 1.74, -.02], [-.4, .75, -.55], -.6, -.05], [[-.04, 1.34, .52], [.0, .25, 1], .05, .12], [[.33, .92, .28], [.78, -.5, .35], .65, .24]] }, // διαγώνια, από δεξιά ψηλά
  kesaL: { side: -1, arc: 2.05, k: 1, e: [-.7, -.7, 0], p: [[[.20, 1.74, .16], [.65, .7, -.3], .6, -.05], [[-.06, 1.34, .52], [.05, .25, 1], .0, .12], [[-.52, .98, .18], [-.8, -.5, .3], -.65, .24]] }, // η ίδια από αριστερά
  hor: { side: 1, arc: 2.15, k: 1, e: [1, 0, 0], p: [[[-.58, 1.32, -.08], [-.85, .1, -.5], -.7, .02], [[-.08, 1.26, .53], [-.05, .0, 1], .05, .10], [[.33, 1.22, .24], [.96, -.05, .15], .75, .08]] },
  ret: { side: -1, arc: 2.15, k: 1, e: [-1, 0, 0], p: [[[.30, 1.28, .22], [.92, .12, -.35], .7, .02], [[-.08, 1.26, .53], [.1, .0, 1], .0, .10], [[-.57, 1.24, .12], [-.97, .0, -.1], -.75, .06]] }, // επιστροφή
  rise: { side: -1, arc: 1.9, k: 1, e: [-.6, .8, 0], p: [[[.26, .86, .26], [.62, -.65, .3], .6, .22], [[-.06, 1.26, .52], [.05, .05, 1], .0, .06], [[-.42, 1.76, .10], [-.45, .85, -.05], -.55, -.12]] },
  lunge: { arc: .62, k: 1.2, reach: .75, step: 5.6, crit: 10, stun: .35, e: [0, 1, 0], p: [[[-.31, 1.20, -.16], [.08, .03, 1], -.75, .02], [[-.05, 1.35, .56], [.03, -.02, 1], .5, .20], [[-.06, 1.34, .53], [.03, -.04, 1], .45, .18]] },
  over: { arc: 1.05, k: 1.2, reach: .25, stun: .5, e: [0, -1, 0], snd: () => nz(.14, 240, .9, .4, 90, 'lowpass'), p: [[[-.13, 1.90, -.04], [.0, .35, -1], -.12, -.16], [[-.06, 1.46, .51], [.0, .6, .8], .02, .20], [[-.04, .88, .42], [.0, -.35, .95], .05, .46]] },
  spin: { arc: PI + .1, k: 1, reach: .1, turn: TAU, e: [1, 0, 0], p: [[[-.56, 1.30, -.04], [-.90, .06, -.35], -.6, .02], [[-.34, 1.24, .42], [-.55, .0, .85], .1, .16], [[.05, 1.20, .50], [.35, -.05, .95], .45, .10]] }
};
// Σειρές των τριών: κάθε κίνηση αρχίζει από τη μεριά όπου τελείωσε η προηγούμενη, για να κυλούν. side: 1 κόβει δεξιά προς αριστερά, -1 αντίθετα
const RUN7 = [['kesa', 'ret', 'over'], ['hor', 'kesaL', 'lunge'], ['kesa', 'rise', 'over'], ['hor', 'rise', 'kesa'], ['lunge', 'ret', 'kesa'], ['ret', 'hor', 'kesaL'], ['kesaL', 'kesa', 'ret'], ['rise', 'kesa', 'kesaL']];
const HIP7 = 1.2; let run7 = RUN7[0], last7 = 0, side7e = 0; // side7e: σε ποια μεριά έμεινε το σπαθί, 1 αριστερά, -1 δεξιά
// προς ποιον γυρίζει: ο κοντινός, μα με προτίμηση σε όποιον έχει ήδη μπροστά του. Αυτός που διάλεξες με το ποντίκι προηγείται
function face7(tg) { if (tg && !touch) return angTo(P, tg); let b = null, q = 1e9; for (const e of E) if (e.st !== 'dead') { const d = dist(e, P) - e.r; if (d > TUNE.hero.range + .2) continue; const v = d + Math.abs(adiff(P.a, angTo(P, e))) * .75; if (v < q) { q = v; b = e } } return b ? angTo(P, b) : null }
function next7() {
  const fl = time - last7 < 1.1; if (!fl) { P.combo = 0; side7e = 0 } last7 = time; P.combo = (P.combo + 1) % 3;
  if (P.combo === 1) { const o = run7, L = RUN7.filter(r => r !== o && (!side7e || (MOVE7[r[0]].side || 1) === -side7e)); run7 = pick(L.length ? L : RUN7) } P.move = run7[(P.combo + 2) % 3];
  // ζωσμένος: ανοιχτές σπαθιές με όλο το σώμα, πότε από τη μια και πότε από την άλλη, και η τρίτη κλείνει με στροφή. Πιάνουν και όσους είναι πίσω
  let n = 0, bk = 0; for (const e of E) if (e.st !== 'dead' && dist(e, P) - e.r < TUNE.hero.range + .5) { n++; if (Math.abs(adiff(P.a, angTo(P, e))) > 1.35) bk++ } P.wide = n > 1 && bk > 0;
  if (P.wide) P.move = P.combo === 0 ? 'spin' : side7e === 1 ? pick(['ret', 'kesaL']) : pick(['hor', 'kesa']); const m = MOVE7[P.move]; side7e = m.side || (P.move === 'spin' ? 1 : 0);
  if (m.step && !P.root) { let d = 9; for (const e of E) if (e.st !== 'dead' && Math.abs(adiff(P.a, angTo(P, e))) < .7) d = Math.min(d, dist(e, P) - e.r - P.r); P.push = clamp(d - .35, 0, .95) * (m.step / 5.6) } else P.push = 0;
  for (const k in QP7) QS7[k].copy(QP7[k]); P.tr7 = null; P.s7 = [P.yw7 || 0, P.pt7 || 0, P.hp7 || 0]; dodge7()
}
const Z7 = () => new T.Vector3, sv7 = [Z7(), Z7(), Z7(), Z7(), Z7()], sq7 = [new T.Quaternion, new T.Quaternion, new T.Quaternion], sm7 = new T.Matrix4, QN7 = () => ({ aR: new T.Quaternion, eR: new T.Quaternion, blade: new T.Quaternion }), QP7 = QN7(), QS7 = QN7(); let on7 = 0;
const ea7 = x => x * x * (3 - 2 * x);
// στάση στη στιγμή u: 0 σηκωμένο, .5 τη στιγμή που βρίσκει, 1 τέλος
const key7 = (m, u, i) => { const [a, b, c] = m.p.map(q => q[i]), f = (x, y, z) => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * (2 * y - (x + z) / 2) + u * u * z; return a.length ? a.map((_, n) => f(a[n], b[n], c[n])) : f(a, b, c) };
const hip7 = (m, u) => m.turn ? m.turn * u : P.wide && m.side ? m.side * HIP7 * (2 * u - 1) : 0; // πόσο στρίβει ολόκληρο το σώμα
function swing7(J, atk, dt) {
  const m = atk >= 0 && MOVE7[P.move]; if (P.va === undefined || P.dash > 0) P.va = P.a; P.va += adiff(P.va, P.a) * (1 - Math.exp(-dt * (m ? 15 : 22)));
  if (!m && on7 < .01) { on7 = 0; P.yw7 = P.pt7 = P.hp7 = P.lg7 = 0; hero.g.rotation.y = P.va; for (const k in QP7) QP7[k].copy(J[k].quaternion); return }
  const B0 = m && m.turn ? .18 : .24, B1 = m && m.turn ? .88 : P.wide ? .80 : .68; let lg = 0;
  if (m) { // σήκωμα από εκεί όπου έμεινε, κόψιμο, και μια μικρή συνέχεια στο τέλος
    const b = ea7(clamp(atk / B0, 0, 1)), t7 = clamp((atk - B0) / (B1 - B0), 0, 1), w = t7 * .25 + ea7(1 - (1 - t7) ** 1.35) * .75, h = key7(m, w, 0), d = key7(m, w, 1), s = P.s7 || [0, 0, 0]; on7 = 1;
    const h0 = adiff(0, s[2]); P.yw7 = lerp(s[0], key7(m, w, 2), b); P.pt7 = lerp(s[1], key7(m, w, 3), b); P.hp7 = atk < B0 ? lerp(h0, hip7(m, 0), b) : hip7(m, w); if (atk >= B0) { if (!P.tr7) P.tr7 = trail7(P.move, P.combo === 0); P.tr7.h = w; P.tr7.on = 1 }
    J.body.rotation.set(P.pt7, P.yw7, 0); J.head.rotation.y = -P.yw7 * .7 - (m.turn ? 0 : clamp(P.hp7 * .5, -.6, .6)); hand(J, 'R', h, .15); const Q = sq7[0].copy(J.aR.quaternion).multiply(J.eR.quaternion), y = sv7[0].set(...d).normalize().negate(), x = sv7[1].set(...m.e); x.addScaledVector(y, -x.dot(y)).normalize(); const z = sv7[2].crossVectors(x, y); sq7[1].setFromRotationMatrix(sm7.makeBasis(x, y, z)); J.blade.quaternion.copy(Q.invert().multiply(sq7[1]));
    for (const k in QP7) { QP7[k].copy(QS7[k]).slerp(J[k].quaternion, b); J[k].quaternion.copy(QP7[k]) }
    J.aL.rotation.set(-.35 + P.yw7 * .5, 0, .55 + Math.abs(P.yw7) * .3); if (P.push && atk > .2 && atk < .56) { const s = P.push * dt / (.36 * TUNE.hero.atk / S.as); P.x += Math.sin(P.a) * s; P.z += Math.cos(P.a) * s; clampPos(P, P.r) }
    lg = (P.move === 'lunge' ? 1 : P.move === 'over' ? .6 : .4) * (1 - Math.min(1, P.mv * 1.4))
  } else {
    const k = Math.exp(-dt * 11); on7 *= Math.exp(-dt * 9); P.yw7 *= k; P.pt7 *= k; P.hp7 = adiff(0, P.hp7) * k; J.body.rotation.y += P.yw7; J.body.rotation.x += P.pt7; const q = 1 - Math.exp(-dt * 11); for (const n in QP7) { QP7[n].slerp(J[n].quaternion, q); J[n].quaternion.copy(QP7[n]) }
  }
  hero.g.rotation.y = P.va + P.hp7; P.lg7 = lerp(P.lg7 || 0, lg, 1 - Math.exp(-dt * 14)); const L = P.lg7, f = side7e < 0 ? -1 : 1, A = f > 0 ? ['lL', 'lR', 'kL', 'kR'] : ['lR', 'lL', 'kR', 'kL']; J[A[0]].rotation.x = lerp(J[A[0]].rotation.x, -.62, L); J[A[1]].rotation.x = lerp(J[A[1]].rotation.x, .52, L); J[A[2]].rotation.x = lerp(J[A[2]].rotation.x, .75, L); J[A[3]].rotation.x = lerp(J[A[3]].rotation.x, .12, L); hero.g.position.y -= .09 * L
}
// ίχνος της λάμας: η επιφάνεια που σάρωσε, φτιαγμένη από την ίδια καμπύλη με την κίνηση
const TG7 = {}, TM7 = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new T.Color() } }, vertexShader: 'attribute vec2 q;varying vec2 k;void main(){k=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 k;uniform float t;uniform vec3 c;void main(){float h=t;float a=smoothstep(h+.02,h-.03,k.x)*smoothstep(h-.72,h,k.x);float e=smoothstep(.0,.9,k.y)*(1.-smoothstep(.965,1.,k.y)*.6);float f=.35+1.3*smoothstep(.80,.97,k.y);gl_FragColor=vec4(c*a*e*f,1.);}' }), TP7 = [];
function tgeo7(n) {
  const K7 = n + (P.wide ? 1 : 0); if (TG7[K7]) return TG7[K7]; const m = MOVE7[n], N = 34, p = [], q = [], ix = [], v = sv7[3], w = sv7[4], th = n === 'lunge'; for (let i = 0; i <= N; i++) { const u = i / N, h = key7(m, u, 0), d = key7(m, u, 1), a = key7(m, u, 2) + hip7(m, u), c = Math.cos(a), s = Math.sin(a); v.set(...d).normalize(); for (const [r, k] of [[.18, 0], [.93, 1]]) { w.set(h[0] + v.x * r, h[1] + v.y * r, h[2] + v.z * r); if (th) { w.y = 1.30 + (k - .5) * .16 * (1 - u); w.z = lerp(.35, 1.62, u); w.x = -.04 } p.push(w.x * c + w.z * s * (th ? 0 : 1), w.y, -w.x * s * (th ? 0 : 1) + w.z * (th ? 1 : c)); q.push(u, k) } if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setIndex(ix); return TG7[K7] = g
}
function trail7(n, heavy) { let o = TP7.find(q => q.h > 1.8); if (!o) { o = { m: new T.Mesh(tgeo7(n), TM7()) }; o.m.frustumCulled = false; o.m.renderOrder = 5; scene.add(o.m); TP7.push(o) } o.m.geometry = tgeo7(n); o.h = 0; o.m.scale.setScalar(1.24); o.m.material.uniforms.c.value.set(heavy ? '#ffd9a0' : P.hst ? '#9fd8ff' : '#cfe0e2').multiplyScalar(heavy ? .95 : .62); return o }
// η κεφαλή του ίχνους είναι η λάμα: όσο κόβει την ακολουθεί, ύστερα σβήνει μόνο του
{ const old = stepFx; stepFx = dt => { old(dt); for (const o of TP7) { if (o.h > 1.8) { o.m.visible = false; continue } if (!o.on) o.h += dt * 6; o.on = 0; o.m.visible = true; o.m.position.set(P.x, hero.g.position.y, P.z); if (o.h < 1) o.m.rotation.y = P.va; o.m.material.uniforms.t.value = o.h } } }

/* ---------- εχθροί: ποιος πάει από πού ---------- */
// fl: πόσο συχνά πλαγιοκοπεί. bk: πόσο συχνά κάνει πίσω αφού χτυπήσει. dg: πόσο συχνά πηδά πίσω όταν σηκώνεις το σπαθί. fk: ψεύτικο χτύπημα. lu: ξαφνικό τίναγμα μπροστά. low: μία φορά, λαβωμένος, κάνει πίσω και ξαναγυρνά
// Οι νεκροί έρχονται ίσια και τινάζονται. Οι κλέφτες ζώνουν, κοροϊδεύουν και οπισθοχωρούν. Τα σκυλιά γυρίζουν γύρω σαν αγέλη.
const TAC7 = { v: { fl: .22, lu: .5 }, h: { fl: .22, lu: .4 }, c: { fl: .75, bk: .5 }, r: { fl: .5, bk: .35 }, l: { rp: 1 }, β: { fl: .9, bk: .45, dg: .24, fk: .18, low: 1 }, δ: { fl: .45, bk: .2, dg: .16, fk: .22 }, γ: { fl: 1, bk: .6, dg: .12, fk: .15, low: 1 }, φ: { rp: 1, low: 1 }, υ: { lu: .3 } };
const wit7 = () => clamp(.3 + .8 * hardK(), 0, 1); let slotT = 0, gunT = 0;
function ring7() { // μοιράζουν τον κύκλο γύρω σου
  slotT = time + .3; const L = E.filter(e => e.st !== 'dead' && e.st !== 'rise' && !e.boss && e.wt7 && dist(e, P) < 13).map(e => [angTo(P, e), e]); if (L.length < 2) { for (const [, e] of L) e.slot = null; return } L.sort((a, b) => a[0] - b[0]); let k = 0, b = 1e9; L.forEach(([, e], i) => { const d = dist(e, P); if (d < b) { b = d; k = i } }); const a0 = L[k][0], n = L.length; L.forEach(([, e], i) => e.slot = a0 + ((i - k + n) % n) / n * TAU)
}
function steer7(e, ang, s, d, a) { if (e.wt7 && e.slot !== null && e.slot !== undefined && d > 2.2 && d < 9.5 && Math.abs(adiff(ang, a)) < .9) { const q = adiff(a + PI, e.slot); if (Math.abs(q) > .4) return [a - Math.sign(q) * Math.min(1.3, Math.abs(q) * 1.1), s * 1.18] } return [ang, e.lu7 > 0 ? s * 2.3 : s] }
// true: κάνει κάτι δικό του και η συνηθισμένη του συμπεριφορά περιμένει
function tact7(e, dt, d, a, turn, go) {
  const c = TAC7[e.k]; if (!c) return false; if (e.wt7 === undefined) { e.wt7 = rnd() < (c.fl || 0) * wit7() ? 1 : 0; e.slot = null } if (time > slotT) ring7(); e.lu7 = (e.lu7 || 0) - dt; e.age7 = (e.age7 || 0) + dt; const late = e.age7 > 26 || E.length < 2 && e.age7 > 9; if (late) { e.bk7 = e.rp7 = 0; e.wt7 = 0 } // κανείς δεν σε τραβολογά για πάντα
  if (e.st === 'wind' && e.fk7 && e.tm < e.w0 * .4) { e.fk7 = 0; e.st = 'go'; e.cd = rnd(.12, .4); e.side *= -1; e.kx -= Math.sin(e.a) * 3; e.kz -= Math.cos(e.a) * 3; clearOwn(e); return true } if (e.st !== 'go') return false;
  if (c.low && !late && !e.lw7 && e.hp < e.max * .38) { e.lw7 = 1; if (rnd() < .75 * wit7()) { e.bk7 = rnd(1.1, 1.7); e.rage = 1 } }
  if (e.bk7 > 0) { e.bk7 -= dt; turn(8); if (d < 8.5) go(a + PI + e.side * .55, e.sp * 1.12); if (e.bk7 <= 0) { e.cd = e.rage ? 0 : Math.min(e.cd, .3); if (e.rage) { e.rage = 0; e.lu7 = 1.1 } } return true }
  if (c.lu && d > 2.4 && d < 4.6 && e.lu7 < -2.2) { e.lu7 = rnd() < c.lu * wit7() ? .42 : -.6 }
  if (c.rp && !late) { // όποιος χτυπά από μακριά αλλάζει θέση μετά από κάθε βολή, και δεν ρίχνουν δύο μαζί
    if (e.rp7 > 0) { e.rp7 -= dt; turn(7); const near = d < 5.5; go(near ? a + PI + e.side * .7 : a + e.side * 1.45, e.sp * (near ? 1.25 : 1.1)); return true } if (e.k === 'φ' && e.cd <= 0) { if (time < gunT) e.cd = .2; else if (!clearShot(e, P)) { turn(6); go(a + e.side * 1.1, e.sp); if ((e.ln7 = (e.ln7 || 0) + dt) > 1.6) { e.ln7 = 0; e.side *= -1 } return true } } if (d < 3.4 && wit7() > .5) { turn(7); go(a + PI + e.side * .6, e.sp * 1.3); return e.cd > 0 } }
  return false
}
// κάθε αλλαγή κατάστασης: άλλοτε βιάζεται, άλλοτε σε κρατά να περιμένεις
function turn7(e, st0) {
  const c = TAC7[e.k]; if (!c || e.boss) return; const K = wit7(); if (e.st === 'wind') { if (e.k === 'φ') gunT = time + .75; if ('vhcrβδγ'.includes(e.k) && st0 === 'go') { const f = rnd() < .3 * K ? rnd(1.35, 1.7) : rnd(1 - .16 * K, 1.15); e.tm *= f; e.w0 *= f; e.fk7 = c.fk && rnd() < c.fk * K ? 1 : 0 } }
  if (e.st === 'go' && (st0 === 'rec' || st0 === 'leap')) { if (c.bk && !(e.age7 > 26) && rnd() < c.bk * K) e.bk7 = rnd(.45, .95); if (c.rp && rnd() < .85 * K) e.rp7 = rnd(.7, 1.3) } if (e.k === 'l' && e.st === 'go' && st0 === 'wind' && rnd() < .8 * K) e.rp7 = rnd(.6, 1.1)
}
function dodge7() { for (const e of E) { const c = TAC7[e.k]; if (!c || !c.dg || e.st !== 'go' || e.el || time < (e.dg7 || 0) || dist(e, P) > 2.9) continue; e.dg7 = time + 2.6; if (rnd() < c.dg * wit7()) { const a = angTo(P, e); e.kx += Math.sin(a) * 11; e.kz += Math.cos(a) * 11; e.cd = .12; e.lu7 = .5; e.wt7 = 0; spark(e.x, .1, e.z, 6, '#8a7a5a', { v: 1.6, up: 1, k: .5 }) } } }
