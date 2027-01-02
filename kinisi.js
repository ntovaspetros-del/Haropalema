// Κίνηση του ήρωα: ταχύτητα με βάρος, βηματισμός όπου το πόδι που πατά δεν γλιστρά, και έξοδος από τη σπαθιά με την κατεύθυνση (run cancel).
// up: χρόνος ως την πλήρη ταχύτητα. off: ως το σταμάτημα. rev: φρένο πριν από αναστροφή. kick: με πόση ταχύτητα ξεκινά όταν κόβει σπαθιά.
// rc: πόσο μετά το χτύπημα επιτρέπεται η έξοδος, στην κοφτή και στη βαριά. Πριν από το χτύπημα δεν κόβεται ποτέ, ώστε να μη χάνονται σπαθιές από λάθος πάτημα.
const KIN = { up: .12, off: .12, rev: .09, kick: .62, rc: [.03, .04] };
P.vx = P.vz = P.ax7 = P.az7 = P.ph7 = P.gt7 = P.br7 = 0; P.rc7 = -9; P.lag7 = 0;
// κάθε καρέ: η ταχύτητα κυνηγά τον στόχο με σταθερή επιτάχυνση. Επιστρέφει πόσο τρέχει, 0 ως 1
function vel7(dt, ma, s) {
  const tx = ma === null ? 0 : Math.sin(ma) * s, tz = ma === null ? 0 : Math.cos(ma) * s, v = hyp(P.vx, P.vz), M = Math.max(S.ms, .1), dot = P.vx * tx + P.vz * tz, rev = s > 0 && dot < 0, t = rev ? KIN.rev : s > .01 ? KIN.up : KIN.off, dx = tx - P.vx, dz = tz - P.vz, d = hyp(dx, dz), m = Math.min(d, M / t * dt);
  if (rev && v > M * .7 && dot < -.6 * v * s && time > (P.sk7 || 0)) { P.sk7 = time + .35; dust7(Math.atan2(P.vx, P.vz)) } // φρένο: λίγο χώμα από το πόδι που πατά
  if (d > 1e-4) { P.vx += dx / d * m; P.vz += dz / d * m }
  P.x += P.vx * dt; P.z += P.vz * dt; return Math.min(1.2, hyp(P.vx, P.vz) / M)
}
// πάνω σε τοίχο η ταχύτητα χάνεται, αλλιώς θα έμενε μαζεμένη
function wall7(dt, x, z) { if (dt <= 0) return; const ax = (P.x - x) / dt, az = (P.z - z) / dt, a = hyp(ax, az), v = hyp(P.vx, P.vz); if (a < v - .05) { P.vx = lerp(P.vx, ax, .45); P.vz = lerp(P.vz, az, .45); P.wl7 = time } } // λίγο λίγο: γύρω από κολόνα η ταχύτητα πηδούσε κάθε καρέ και το σώμα έτρεμε
// η κατεύθυνση κόβει τη σπαθιά αφού έχει βρει. Ο ρυθμός της σειράς και το πότε μπορεί να ξαναχτυπήσει μένουν ίδια (lag7), άρα δεν δίνει περισσότερη ζημιά
function cut7(ma) { P.lag7 = P.atk; P.gap = -P.atk; P.atk = 0; P.rc7 = time; const v = S.ms * KIN.kick; P.vx = Math.sin(ma) * v; P.vz = Math.cos(ma) * v }

// χωρίς κίνδυνο περπατά, με εχθρό κοντά τρέχει. walk: πόσο από την πλήρη ταχύτητα. Στη μάχη δεν αλλάζει τίποτα
KIN.walk = .66; let wk9 = KIN.walk; function calm9(dt) { const hot = !!boss || P.hst > 0 || P.atk > 0 || P.shoot > 0 || time - (P.at7 || -9) < 2.5 || !!H8.r || E.some(e => e.st !== 'dead' && dist(e, P) < 12); wk9 = lerp(wk9, hot ? 1 : KIN.walk, 1 - Math.exp(-dt * (hot ? 9 : 2.2))); return hot && wk9 > .985 ? 1 : wk9 }
/* ---------- βηματισμός ---------- */
let GA = { a: .44, b: .425, h: .865 }; // μηρός, κνήμη, ύψος γοφού πάνω από τον αστράγαλο
function leg7(J, q, x, y, z, toe) { // πού πάει ο αστράγαλος ως προς τον γοφό, και πόσο δείχνουν κάτω τα δάχτυλα
  const r = hyp(x, y), D = clamp(hyp(r, z), .3, GA.a + GA.b - .002), k = Math.PI - Math.acos(clamp((GA.a * GA.a + GA.b * GA.b - D * D) / (2 * GA.a * GA.b), -1, 1)), al = Math.acos(clamp((GA.a * GA.a + D * D - GA.b * GA.b) / (2 * GA.a * D), -1, 1)), L = J['l' + q], h = Math.atan2(-z, r) - al;
  L.rotation.set(h, 0, Math.atan2(x, -y)); J['k' + q].rotation.x = k; J['f' + q].rotation.set(clamp(toe - h - k, -1.1, 1.0), 0, -L.rotation.z * .8)
}
const rest7 = J => { for (const n of ['ch', 'c2', 'c3']) J[n].rotation.set(0, 0, 0) };
// f: μπροστά, r: προς τα αριστερά του, σε ταχύτητα σώματος. n: 0 ακίνητος, 1 τρέχει. Το πόδι που πατά πάει πίσω όσο ακριβώς προχωρά το έδαφος
function gait7(J, dt, f, r, n, o = {}) {
  const S = o.s || P, G0 = GA; if (o.g) GA = o.g; const zs = o.zs || .055, xs = o.xs || .045, lim = o.lim || 0; const v = hyp(f, r), C = lerp(1.22, 2.75, Math.min(1, n)) , d = lerp(.60, .31, clamp(o.s ? n : n ** .8, 0, 1)); // C: μήκος κύκλου, d: πόσο μένει κάτω
  if (v > .05) S.ph7 = (S.ph7 + v / C * dt) % 1; const g = S.gt7 = lerp(S.gt7, v > .25 ? 1 : 0, 1 - Math.exp(-dt * (v > .25 ? 26 : 12))), uf = v > .05 ? f / v : 1, ur = v > .05 ? r / v : 0, half = C * d / 2, b = S.br7 = lerp(S.br7, clamp(o.brake || 0, 0, 1), 1 - Math.exp(-dt * 22));
  const bob = Math.cos(S.ph7 * 2 * TAU - d * TAU), dip = g * (.035 + .030 * n) - g * n * .040 * bob + b * .07 + .012 + (1 - g) * (o.cr || 0) + lim * g * .05 * Math.max(0, Math.sin(S.ph7 * TAU)); S.wk7 = [];
  ['L', 'R'].forEach((q, i) => { const p = (S.ph7 + i * .5) % 1, sd = i ? -1 : 1; let s, up, toe; if (p < d) { const u = p / d; s = half * (1 - 2 * u); toe = u < .18 ? -lerp(.10, .30, n) * (1 - u / .18) : u > .58 ? lerp(.45, .80, n) * ((u - .58) / .42) ** 1.4 : 0; up = .125 * Math.sin(Math.max(0, toe)) } else { const u = (p - d) / (1 - d), e = u * u * (3 - 2 * u), t0 = lerp(.45, .80, n); s = half * (2 * e - 1); toe = lerp(t0, -lerp(.10, .30, n), e) + Math.sin(PI * u) * .25 * n; up = Math.sin(PI * u ** .80) * lerp(.08, .30, n) + .125 * Math.sin(t0) * (1 - e) } if (i && lim) up *= 1 - lim * .85; S.wk7[i] = s / half;
    const z = lerp(sd * zs, s * uf, g) + (s > 0 ? b * .16 : -b * .02) * uf, x = lerp(sd * xs, s * ur + sd * (.01 + (o.wd || 0)), g); leg7(J, q, x, -(GA.h - dip) + up * g, z, (toe * uf - b * (s > 0 ? .22 : 0)) * g) });
  GA = G0; return { g, dip, sw: (S.wk7[0] - S.wk7[1]) / 2 * g, b }
}
// ολόκληρο το σώμα: γέρνει εκεί που επιταχύνει, στρίβει κόντρα στα πόδια, το κεφάλι κοιτά πρώτο
function loco7(J, dt, ma) {
  const c = Math.cos(P.va === undefined ? P.a : P.va), s = Math.sin(P.va === undefined ? P.a : P.va), k = 1 / 1.24, f = (P.vx * s + P.vz * c) * k, r = (P.vx * c - P.vz * s) * k, n = hyp(P.vx, P.vz) / Math.max(S.ms, .1), D = P.dash > 0;
  if (dt > 0) { const wl = time - (P.wl7 === undefined ? -9 : P.wl7) < .15, q = 1 - Math.exp(-dt * (wl ? 2.5 : 15)), ax = (P.vx - (P.lx7 || 0)) / dt, az = (P.vz - (P.lz7 || 0)) / dt; P.ax7 = lerp(P.ax7, clamp(ax, -60, 60), q); P.az7 = lerp(P.az7, clamp(az, -60, 60), q) } P.lx7 = P.vx; P.lz7 = P.vz;
  const af = P.ax7 * s + P.az7 * c, ar = P.ax7 * c - P.az7 * s, w = gait7(J, dt, D ? 0 : f, D ? 0 : r, D ? 0 : n, { brake: f > .4 ? -af / 48 : 0 }), sw = w.sw, br = Math.sin(time * 1.7), fw = Math.sign(f || 1);
  hero.g.position.y = P.y - w.dip * 1.24 + (1 - w.g) * br * .004;
  const pit = clamp(.13 * n * fw + af * .0062, -.24, .36), rol = clamp(-ar * .0060, -.24, .24); J.hip.rotation.set(pit * .55, -sw * .13, rol * .6 + (1 - w.g) * Math.sin(time * .8) * .018);
  P.ch7 = lerp(P.ch7 === undefined ? 1 : P.ch7, P.atk > 0 ? 0 : 1, 1 - Math.exp(-dt * 16)); const q7 = P.ch7; // στη σπαθιά ο θώρακας ακολουθεί τον κορμό, αλλιώς θα χαλούσε το σημάδι του χεριού
  J.body.rotation.set(pit * .30 + (1 - w.g) * .010 * br, sw * .10, rol * .3 - J.hip.rotation.z * .15); J.ch.rotation.set((pit * .30 + .05 * n + (1 - w.g) * .016 * br) * q7, sw * .30 * q7, (rol * .25 - sw * .035) * q7);
  const lk = ma === null || D ? 0 : clamp(adiff(P.va === undefined ? P.a : P.va, ma) * .75, -.85, .85); P.hd7 = lerp(P.hd7 || 0, lk, 1 - Math.exp(-dt * 18)); J.head.rotation.set(-(pit * .85 + .04 * n), P.hd7 - sw * .24, -rol * .7);
  const e = w.g * Math.min(1, n); // το χέρι του σπαθιού κουνιέται λιγότερο, το άλλο οδηγεί
  J.aL.rotation.set(.06 + sw * .60 * (.35 + .65 * e) - pit * .3, 0, .20 + .10 * e + Math.abs(rol) * .5); J.eL.rotation.x = -.26 - .72 * e + sw * .22; J.aR.rotation.set(-.24 - sw * .42 * (.35 + .65 * e) + .12 * e, 0, -.24 - .10 * e - Math.abs(rol) * .4); J.eR.rotation.x = -.30 - .22 * e - sw * .10; J.blade.rotation.set(-1.35 + e * .25 + sw * .08, 0, 0);
  // η κάπα: κάθε κομμάτι ακολουθεί το προηγούμενο με καθυστέρηση, και ο αέρας τη σηκώνει από κάτω
  const A = clamp(.09 + n * .36 * Math.max(0, fw) + af * .005, .03, .85), Z = clamp(ar * .006, -.28, .28) + sw * .05, F = Math.sin(time * 6.5 - P.ph7 * 3) * .05 * n + Math.sin(time * 1.4) * .012, k2 = 1 - Math.exp(-dt * 8), k3 = 1 - Math.exp(-dt * 5.5);
  P.c2x = lerp(P.c2x || 0, A * 1.25 + F, k2); P.c3x = lerp(P.c3x || 0, P.c2x * 1.16 - F * 1.6, k3); P.c2z = lerp(P.c2z || 0, Z, k2); P.c3z = lerp(P.c3z || 0, P.c2z, k3);
  J.cape.rotation.x = A - J.ch.rotation.x - J.body.rotation.x; J.cape.rotation.z = Z; J.c2.rotation.set(clamp(P.c2x - A, -.5, .5), 0, P.c2z - Z); J.c3.rotation.set(clamp(P.c3x - P.c2x, -.55, .55), 0, P.c3z - P.c2z)
}
