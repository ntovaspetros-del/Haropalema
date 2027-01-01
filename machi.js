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
  // οι δύο βαριές διαγώνιες: μαζεύει όλο το σώμα και σπρώχνει
  diag: { side: 1, arc: 1.7, reach: .4, step: 5, kb: 17, stun: .42, e: [.75, -.65, 0], p: [[[-.46, 1.82, -.16], [-.35, .60, -.80], -1.0, -.16], [[-.02, 1.36, .54], [.0, .30, 1], .1, .14], [[.36, .78, .20], [.74, -.64, .10], 1.0, .44]] },
  diagL: { side: -1, arc: 1.7, reach: .4, step: 5, kb: 17, stun: .42, e: [-.75, -.65, 0], p: [[[.26, 1.80, .06], [.60, .60, -.55], 1.0, -.16], [[-.06, 1.36, .54], [.05, .30, 1], -.1, .14], [[-.54, .84, .12], [-.80, -.60, .05], -1.0, .44]] },
  ctr: { arc: .85, reach: .6, step: 9.5, crit: 15, e: [.4, -.2, 0], p: [[[-.42, 1.12, -.10], [-.35, -.05, .75], -.8, .10], [[-.05, 1.32, .57], [.05, .02, 1], .5, .26], [[.12, 1.28, .52], [.35, .05, .95], .7, .20]] },
  lunge: { arc: .7, k: 1.2, reach: .75, step: 5.6, crit: 10, stun: .5, e: [0, 1, 0], p: [[[-.31, 1.20, -.16], [.08, .03, 1], -.75, .02], [[-.05, 1.35, .56], [.03, -.02, 1], .5, .20], [[-.06, 1.34, .53], [.03, -.04, 1], .45, .18]] },
  over: { arc: 1.05, k: 1.2, reach: .3, stun: .62, kb: 7, e: [0, -1, 0], snd: () => nz(.14, 240, .9, .4, 90, 'lowpass'), p: [[[-.13, 1.90, -.04], [.0, .35, -1], -.12, -.16], [[-.06, 1.46, .51], [.0, .6, .8], .02, .20], [[-.04, .88, .42], [.0, -.35, .95], .05, .46]] },
  spin: { arc: PI + .1, reach: .1, stun: .5, kb: 8, turn: TAU, e: [1, 0, 0], p: [[[-.56, 1.30, -.04], [-.90, .06, -.35], -.6, .02], [[-.34, 1.24, .42], [-.55, .0, .85], .1, .16], [[.05, 1.20, .50], [.35, -.05, .95], .45, .10]] }
};
/* ---------- τρία κουμπιά: συνεχίζω, αποφεύγω ή διακόπτω ----------
   Κλικ κλικ κλικ: δύο κοφτές και μια βαριά. Κλικ, παύση, κλικ, ή πάτα και κράτα: διαγώνια που σπρώχνει και κλείνει τη σειρά. Οι βαριές δεσμεύουν ώσπου να τελειώσουν.
   Η κουμπουριά ανάμεσα δεν μετρά ως παύση: η σειρά συνεχίζει από εκεί που έμεινε. Ο ελιγμός κόβει μόνο τις κοφτές, και κλικ στην έξοδό του είναι αντεπίθεση.
   P.combo: πόσες κοφτές έγιναν, 0 μόλις κλείσει. P.gap: χρόνος αδράνειας από την τελευταία. PAY: από πόσο και πάνω λογίζεται παύση, OUT: πότε ξεχνιέται η σειρά */
const PAY = .15, OUT = 1.05, TIM = { light: .83, third: 1.42, diag: 1.52, spin: 1.6, ctr: .80 }, DMG = { light: .85, third: 2.05, diag: 1.95, spin: 1.7, ctr: 1.35 };
const HIP7 = 1.2; let side7e = 0; // side7e: σε ποια μεριά έμεινε το σπαθί, 1 αριστερά, -1 δεξιά
// προς ποιον γυρίζει: ο κοντινός, μα με προτίμηση σε όποιον έχει ήδη μπροστά του. Αυτός που διάλεξες με το ποντίκι προηγείται
function face7(tg, cur) { // cur: με το ποντίκι, μετρά προς τα πού δείχνει ο κέρσορας
  const A = cur ? Math.atan2(mouse.wx - P.x, mouse.wz - P.z) : P.a; if (tg && !touch) return angTo(P, tg); let b = null, q = 1e9; for (const e of E) if (e.st !== 'dead') { const d = dist(e, P) - e.r; if (d > TUNE.hero.range + .2) continue; const v = d + Math.abs(adiff(A, angTo(P, e))) * (cur ? 1.3 : .75); if (v < q) { q = v; b = e } } return b ? angTo(P, b) : cur ? A : null }
function next7() {
  const fresh = time - (P.fresh || -9) < .45, cone = E.some(e => e.st !== 'dead' && dist(e, P) < 5 && Math.abs(adiff(P.da || 0, angTo(P, e))) < .75), ctr = time < (P.ctr || 0) && (cone || fresh); P.ctr = 0; if (P.gap > OUT) { P.combo = 0; side7e = 0 }
  let n = 0, bk = 0; const act8 = P.combo; if (ctr) { let b = null, q = 5; for (const e of E) if (e.st !== 'dead' && Math.abs(adiff(P.da, angTo(P, e))) < .75) { const d = dist(e, P); if (d < q) { q = d; b = e } } P.a = b ? angTo(P, b) : P.da }
  for (const e of E) if (e.st !== 'dead' && dist(e, P) - e.r < TUNE.hero.range + .5) { n++; if (Math.abs(adiff(P.a, angTo(P, e))) > 1.35) bk++ } P.wide = !ctr && n > 1 && bk > 0; let kind = 'light';
  if (ctr) { kind = 'ctr'; P.combo = 1 } else if (!act8) P.combo = 1; else if (act8 === 1 && !P.shot7 && (P.gap > PAY || (P.fresh || -9) < (P.at7 || 0))) { kind = 'diag'; P.combo = 0 } else if (act8 === 1) P.combo = 2; else { kind = P.wide ? 'spin' : 'third'; P.combo = 0 }
  // κάθε σπαθιά αρχίζει από τη μεριά όπου έμεινε το σπαθί. Ζωσμένος, ανοίγουν με όλο το σώμα και πιάνουν και όσους είναι πίσω
  const L = side7e === 1; P.move = kind === 'ctr' ? 'ctr' : kind === 'spin' ? 'spin' : kind === 'diag' ? (L ? 'diagL' : 'diag') : kind === 'third' ? pick(['over', 'over', 'lunge']) : P.wide ? pick(L ? ['ret', 'kesaL'] : ['hor', 'kesa']) : pick(L ? ['ret', 'kesaL', 'rise'] : ['hor', 'kesa', 'hor']);
  P.hvy = kind === 'third' || kind === 'diag' || kind === 'spin' ? 1 : 0; P.kd = DMG[kind]; P.tk7 = TIM[kind] * (P.wide && !P.hvy ? 1.08 : 1); P.gap = 0; P.at7 = time; P.cue7 = P.shot7 = 0; const m = MOVE7[P.move]; side7e = m.side || (P.move === 'spin' ? 1 : 0);
  if (!P.root) { let d = 9; for (const e of E) if (e.st !== 'dead' && Math.abs(adiff(P.a, angTo(P, e))) < .7) d = Math.min(d, dist(e, P) - e.r - P.r); P.push = d > 8 ? 0 : clamp(d - (m.step ? .35 : .95), 0, m.step > 9 ? 1.9 : 1.05) } else P.push = 0;
  for (const k in QP7) QS7[k].copy(QP7[k]); P.tr7 = null; P.s7 = [P.yw7 || 0, P.pt7 || 0, P.hp7 || 0]; dodge7()
}
const Z7 = () => new T.Vector3, sv7 = [Z7(), Z7(), Z7(), Z7(), Z7()], sq7 = [new T.Quaternion, new T.Quaternion, new T.Quaternion], sm7 = new T.Matrix4, QN7 = () => ({ aR: new T.Quaternion, eR: new T.Quaternion, blade: new T.Quaternion }), QP7 = QN7(), QS7 = QN7(); let on7 = 0;
const ea7 = x => x * x * (3 - 2 * x);
// στάση στη στιγμή u: 0 σηκωμένο, .5 τη στιγμή που βρίσκει, 1 τέλος
const key7 = (m, u, i) => { const [a, b, c] = m.p.map(q => q[i]), f = (x, y, z) => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * (2 * y - (x + z) / 2) + u * u * z; return a.length ? a.map((_, n) => f(a[n], b[n], c[n])) : f(a, b, c) };
const hip7 = (m, u) => m.turn ? m.turn * u : P.wide && m.side ? m.side * HIP7 * (2 * u - 1) : 0; // πόσο στρίβει ολόκληρο το σώμα
function swing7(J, atk, dt) {
  xifos7(dt);
  const m = atk >= 0 && MOVE7[P.move]; if (P.va === undefined) P.va = P.a; P.va += adiff(P.va, P.a) * (1 - Math.exp(-dt * (m ? 15 : 22)));
  if (!m && on7 < .01) { on7 = 0; P.yw7 = P.pt7 = P.hp7 = P.lg7 = 0; hero.g.rotation.y = P.va; for (const k in QP7) QP7[k].copy(J[k].quaternion); return }
  const B0 = m && m.turn ? .26 : P.hvy ? .38 : .24, B1 = m && m.turn ? .90 : P.wide ? .80 : P.hvy ? .74 : .70; let lg = 0;
  if (m) { // σήκωμα από εκεί όπου έμεινε, κόψιμο, και μια μικρή συνέχεια στο τέλος
    const b = ea7(clamp(atk / B0, 0, 1)), t7 = clamp((atk - B0) / (B1 - B0), 0, 1), w = t7 * .25 + ea7(1 - (1 - t7) ** 1.35) * .75, h = key7(m, w, 0), d = key7(m, w, 1), s = P.s7 || [0, 0, 0]; on7 = 1;
    const h0 = adiff(0, s[2]); P.yw7 = lerp(s[0], key7(m, w, 2), b); P.pt7 = lerp(s[1], key7(m, w, 3), b); P.hp7 = atk < B0 ? lerp(h0, hip7(m, 0), b) : hip7(m, w); if (atk >= B0) { if (!P.tr7) P.tr7 = trail7(P.move, !!P.hvy); P.tr7.h = w; P.tr7.on = 1 }
    J.body.rotation.set(P.pt7, P.yw7, 0); J.head.rotation.y = -P.yw7 * .7 - (m.turn ? 0 : clamp(P.hp7 * .5, -.6, .6)); hand(J, 'R', h, .15); const Q = sq7[0].copy(J.aR.quaternion).multiply(J.eR.quaternion), y = sv7[0].set(...d).normalize().negate(), x = sv7[1].set(...m.e); x.addScaledVector(y, -x.dot(y)).normalize(); const z = sv7[2].crossVectors(x, y); sq7[1].setFromRotationMatrix(sm7.makeBasis(x, y, z)); J.blade.quaternion.copy(Q.invert().multiply(sq7[1]));
    for (const k in QP7) { QP7[k].copy(QS7[k]).slerp(J[k].quaternion, b); J[k].quaternion.copy(QP7[k]) }
    J.aL.rotation.set(-.35 + P.yw7 * .5, 0, .55 + Math.abs(P.yw7) * .3); if (P.push && atk > B0 - .06 && atk < B0 + .30) { const s = P.push * dt / (.36 * P.T7); P.x += Math.sin(P.a) * s; P.z += Math.cos(P.a) * s; clampPos(P, P.r) }
    lg = (P.move === 'lunge' || P.move === 'ctr' ? 1 : P.hvy ? .9 : .58) * (1 - Math.min(1, P.mv * 1.4))
  } else {
    const k = Math.exp(-dt * 11); on7 *= Math.exp(-dt * 9); P.yw7 *= k; P.pt7 *= k; P.hp7 = adiff(0, P.hp7) * k; J.body.rotation.y += P.yw7; J.body.rotation.x += P.pt7; const q = 1 - Math.exp(-dt * 11); for (const n in QP7) { QP7[n].slerp(J[n].quaternion, q); J[n].quaternion.copy(QP7[n]) }
  }
  hero.g.rotation.y = P.va + P.hp7; P.lg7 = lerp(P.lg7 || 0, lg, 1 - Math.exp(-dt * (time - P.rc7 < .3 ? 32 : 14))); const L = P.lg7, f = side7e < 0 ? -1 : 1, A = f > 0 ? ['lL', 'lR', 'kL', 'kR'] : ['lR', 'lL', 'kR', 'kL']; J[A[0]].rotation.x = lerp(J[A[0]].rotation.x, -.62, L); J[A[1]].rotation.x = lerp(J[A[1]].rotation.x, .52, L); J[A[2]].rotation.x = lerp(J[A[2]].rotation.x, .75, L); J[A[3]].rotation.x = lerp(J[A[3]].rotation.x, .12, L); hero.g.position.y -= .105 * L
}
// ρυθμός της σειράς, γέμισμα της κουμπούρας, και ένα μικρό σημάδι στη λάμα όταν η παύση έχει γίνει αρκετή για τη διαγώνια
function flow7(dt) {
  if (P.atk <= 0 && P.shoot <= 0 && P.dash <= 0) P.gap += dt; if (P.combo === 1 && !P.shot7 && !P.cue7 && P.gap > PAY && P.gap < OUT) { P.cue7 = 1; if (E.some(e => e.st !== 'dead' && dist(e, P) < 5)) { const v = sv7[0].set(0, -.6, 0); hero.J.blade.localToWorld(v); spark(v.x, v.y - fxY, v.z, 3, '#ffe6b0', { v: .4, up: .3, g: 0, l: .22, s: .12, k: 2.6 }); tn(1500, 1380, .07, .035, 'triangle') } }
  if (P.rl7 && P.cd.gun <= 0) { P.rl7 = 0; tn(980, 620, .05, .09, 'square'); nz(.04, 2600, 2, .12, 1400) } else if (P.cd.gun > 0) P.rl7 = 1
}
/* ---------- ο ελιγμός: ένα κοντό βήμα με το βάρος του σώματος. Χωρίς λάμψη, μόνο χώμα από τα πόδια ---------- */
const dust7 = a => { for (let i = 0; i < 5; i++) spark(P.x + rnd(-.15, .15), .06, P.z + rnd(-.15, .15), 1, '#5a4c36', { a: a + rnd(-.5, .5), v: 1.5, up: .7, g: 1, k: .28, s: .24, l: .4 }) };
function step7(J, dt) {
  const u = P.dash > 0 ? 1 - P.dash / P.dT : 1, on = P.dash > 0 ? Math.sin(Math.min(1, u * 1.15 + .12) * PI) : 0, k = P.st7 = lerp(P.st7 || 0, on, 1 - Math.exp(-dt * (P.dash > 0 ? 30 : 13))); if (k < .01) return; const q = adiff(P.va, P.da), f = Math.cos(q), r = Math.sin(q); // f: μπροστά, r: αριστερά του
  hero.g.position.y -= .15 * k; J.hip.rotation.x += .34 * f * k; J.hip.rotation.z -= .30 * r * k; J.body.rotation.x += (.10 + .12 * f) * k; J.head.rotation.x = -.18 * f * k;
  J.lL.rotation.x += -.80 * f * k; J.lR.rotation.x += .72 * f * k; J.kL.rotation.x += (f > 0 ? .55 : .15) * k; J.kR.rotation.x += (f > 0 ? .25 : .65) * k; J.lL.rotation.z += .50 * r * k; J.lR.rotation.z += .28 * r * k; J.aL.rotation.x += .45 * f * k; J.aL.rotation.z += .30 * k; J.cape.rotation.x += .40 * Math.max(0, f) * k; J.cape.rotation.z -= .22 * r * k
}
/* ---------- πώς δέχεται ο εχθρός το χτύπημα ---------- */
// κουμπουριά την ώρα που ετοιμάζεται: τον κόβει. Οι μεγάλοι κόβονται μία φορά κάθε 8 δευτερόλεπτα
function break7(e) {
  if (!['wind', 'aim', 'cast'].includes(e.st)) return; if (e.boss) { if (time < (e.gz7 || 0)) return; e.gz7 = time + 8; clearOwn(e); rest(e, 1.2) } else { const t = (e.hv ? 1.25 : .6) * (e.el ? .6 : 1); e.st = 'stag'; e.tm = e.sg7 = t; e.n7 = 0; clearOwn(e) }
  e.hv = 0; e.tw7 = 1.2; num(e.x, e.sc * 2.3, e.z, 'Τον έκοψες', '#ffd98a', 19, 1); at(e, () => { tn(2100, 900, .12, .2, 'square'); nz(.12, 1800, 1.4, .3, 500) })
}
// τίναγμα στην κοφτή, παραπάτημα στη βαριά, σηκωμένο όπλο με λάμψη πριν από βαρύ χτύπημα
function react7(e, dt) {
  if (e.hv && e.hd7 && e.st === 'wind') { e.hd7.m.position.set(e.x, .05, e.z); e.hd7.m.rotation.y = e.a } e.tw7 = Math.max(0, (e.tw7 || 0) - dt * 6); const J = e.J, st = e.st === 'stag' && e.sg7 ? clamp(e.tm / e.sg7, 0, 1) : 0, k = Math.sin(e.tw7 * PI * .5) * .16 + Math.sin(Math.min(1, st * 1.5) * PI * .5) * .30; if (e.boss || k < .005) return; const d = P.a - e.a; e.g.rotateX(-k * Math.max(-1, -Math.cos(d))); e.g.rotateZ(Math.sin(d) * k * .7 + (st ? Math.sin((1 - st) * 9) * .10 : 0)); if (st && J.lL) { e.g.position.y += .02 }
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
// βαρύ χτύπημα: πόσο συχνά, πόση προετοιμασία, πόσο δυνατότερο. Κάθε είδος έχει τον δικό του ρυθμό. Διακόπτεται με κουμπουριά ή με βαριά σπαθιά
const HVY7 = { v: [.34, 1.25, 1.6], h: [.30, 1.30, 1.6], β: [.32, 1.0, 1.7], δ: [.22, .78, 1.5], υ: [1, 0, 1], π: [1, 0, 1] };
function turn7(e, st0) {
  const c = TAC7[e.k], H = HVY7[e.k]; if (e.boss) return; if (st0 === 'wind' && e.hv) e.hv = 0; if (e.st === 'wind' && H && st0 === 'go' && rnd() < H[0]) { e.hv = H[2]; if (H[1]) { e.tm = e.w0 = H[1] * rnd(.92, 1.1); e.n7 = e.fk7 = 0; const R9 = 1.62 * e.sc + .5; e.hd7 = decal(1, e.x, e.z, e.a, R9, R9, e.tm, '#c81e28', { h: 1.0, own: e }); at(e, () => { tn(150, 92, .35, .16, 'sawtooth') }); if (e.J.blade7) { const v = sv7[0].set(0, 0, 0); e.J.blade7.localToWorld(v); spark(v.x, v.y + .5, v.z, 5, '#ffd9b0', { v: .6, up: .4, g: 0, l: .3, s: .14, k: 3 }) } return } }
  if (!c) return; const K = wit7(); if (e.st === 'wind') { if (e.k === 'φ') gunT = time + .75; if ('vhcrβδγ'.includes(e.k) && st0 === 'go') { const f = rnd() < .3 * K ? rnd(1.35, 1.7) : rnd(1 - .16 * K, 1.15); e.tm *= f; e.w0 *= f; e.fk7 = c.fk && rnd() < c.fk * K ? 1 : 0 } }
  if (e.st === 'go' && (st0 === 'rec' || st0 === 'leap')) { if (c.bk && !(e.age7 > 26) && rnd() < c.bk * K) e.bk7 = rnd(.45, .95); if (c.rp && rnd() < .85 * K) e.rp7 = rnd(.7, 1.3) } if (e.k === 'l' && e.st === 'go' && st0 === 'wind' && rnd() < .8 * K) e.rp7 = rnd(.6, 1.1)
}
function dodge7() { for (const e of E) { const c = TAC7[e.k]; if (!c || !c.dg || e.st !== 'go' || e.el || time < (e.dg7 || 0) || dist(e, P) > 2.9) continue; e.dg7 = time + 2.6; if (rnd() < c.dg * wit7()) { const a = angTo(P, e); e.kx += Math.sin(a) * 11; e.kz += Math.cos(a) * 11; e.cd = .12; e.lu7 = .5; e.wt7 = 0; spark(e.x, .1, e.z, 6, '#8a7a5a', { v: 1.6, up: 1, k: .5 }) } } }
