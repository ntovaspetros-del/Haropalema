// Χωρικός ήχος: κάθε ήχος έχει θέση στον κόσμο, κι οι πηγές με όγκο (νερό, χορτάρι, φωτιά) σε τυλίγουν όταν μπεις μέσα τους.
let sndAt = null, wet = null, ambG = null, amb = [], ambT = 0, roomNow = '';
const RV = { cellar: [2.1, .5, 1700], store: [.9, .3, 2600], church: [2.6, .42, 2900], school: [.7, .2, 3400], baruti: [.5, .16, 2300], spilia: [1.8, .45, 1900], out: [1.5, .07, 3200] }, irs = {}; // διάρκεια, ποσότητα, πόσο ψηλά ακούγεται η αντήχηση
const setP = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z } else p.setPosition(x, y, z) };
function panner(x, y, z, ref, hr) { const p = ac.createPanner(); p.panningModel = hr ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.3; p.maxDistance = 60; setP(p, x, y, z); return p }
// έξοδος για τους στιγμιαίους ήχους: από τη θέση του sndAt αν υπάρχει, αλλιώς στο κέντρο
function out() { const b = BUS.now || BUS.fx; if (!sndAt || !wet) return b; const p = panner(sndAt.x, 1, sndAt.z, 5, false); p.connect(b); p.connect(wet.i); return p }
const at = (o, f) => { const s = sndAt; sndAt = o; try { return f() } finally { sndAt = s } };
/* βρόχοι φτιαγμένοι με κώδικα, μία φορά ο καθένας */
const LOOP = {
  water: (d, r) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / r, n = rnd(-1, 1); a += (n - a) * .07; b += (a - b) * .3; const w = Math.pow(.5 + .5 * Math.sin(t * TAU / 4 + Math.sin(t * TAU / 8) * 1.5), 3) + .45 * Math.pow(.5 + .5 * Math.sin(t * TAU / 2.667 + 2), 5); d[i] = (b * 2.6 + (n - a) * .05) * (.16 + w * .8) } },
  fire: (d, r) => { let a = 0; for (let i = 0; i < d.length; i++) { a += (rnd(-1, 1) - a) * .04; d[i] = a * .9 } for (let k = 0; k < 90; k++) { const s = rnd(d.length - 900) | 0, v = rnd(.12, .7), l = rnd(60, 700); for (let i = 0; i < l; i++) d[s + i] += rnd(-1, 1) * v * Math.exp(-i / l * 5) } },
  cricket: (d, r) => { for (const [f, o, p] of [[4350, 0, 1], [4020, .37, 1.333], [4700, .71, .8]]) for (let i = 0; i < d.length; i++) { const t = i / r, u = (t + o) % p, c = u < .13 ? Math.pow(Math.sin(u / .13 * PI * 3), 2) : 0; d[i] += Math.sin(t * TAU * f) * c * .16 } },
  frog: (d, r) => { for (let k = 0; k < 9; k++) { const s = (rnd(d.length - r * .5)) | 0, f = rnd(480, 900), v = rnd(.12, .4), n = pick([1, 2, 2, 3]); for (let q = 0; q < n; q++) for (let i = 0; i < r * .11; i++) { const t = i / r; d[s + (q * r * .16 | 0) + i] += Math.sin(t * TAU * (f + t * 900)) * (.55 + .45 * Math.sign(Math.sin(t * TAU * 62))) * Math.sin(t / .11 * PI) * v } } },
  crowd: (d, r) => { for (let v = 0; v < 9; v++) { let p = 0, f1 = 0, f2 = 0, g = 0, T0 = 0, f0 = 95 + v * 9 + (v % 3) * 38, tg = 0, w = .1; for (let i = 0; i < d.length; i++) { if (i > T0) { T0 = i + r * rnd(.09, .24); tg = rnd() < .7 ? rnd(.3, 1) : 0; w = rnd(.05, .16); f0 *= rnd(.94, 1.065); f0 = clamp(f0, 85, 210) } g += (tg - g) * .0012; p += f0 / r; const s = (p % 1) * 2 - 1; f1 += (s - f1) * w; f2 += (f1 - f2) * w; d[i] += f2 * g * .16 } } },
  pen: (d, r) => { let t0 = 0, a = 0; while (t0 < d.length - r * .4) { const l = r * rnd(.07, .22), v = rnd(.35, .9), k = rnd(.25, .6); for (let i = 0; i < l; i++) { a += (rnd(-1, 1) - a) * k; d[t0 + i | 0] += (rnd(-1, 1) - a) * Math.sin(i / l * PI) * v * .5 * (.6 + .4 * Math.sin(i * .03)) } t0 += l + r * (rnd() < .16 ? rnd(.4, .9) : rnd(.02, .08)) } }
}, loops = {};
function loopBuf(k) { if (loops[k]) return loops[k]; const r = ac.sampleRate, b = ac.createBuffer(1, r * 8, r), d = b.getChannelData(0); LOOP[k](d, r); const n = r * .25 | 0; for (let i = 0; i < n; i++) { const t = i / n; d[i] *= t; d[d.length - 1 - i] *= t } return loops[k] = b }
/* πηγή με όγκο: r η ακτίνα της. Μακριά έρχεται από μια κατεύθυνση, μέσα της ακούγεται από παντού */
function emitter(k, vol, ref, r, find) { const s = ac.createBufferSource(), p = panner(0, 0, 0, ref, true), gp = ac.createGain(), gb = ac.createGain(), w = ac.createGain(); s.buffer = loopBuf(k); s.loop = true; gp.gain.value = gb.gain.value = 0; w.gain.value = .5; s.connect(gp); s.connect(gb); gp.connect(p); p.connect(ambG); p.connect(w); w.connect(wet.i); gb.connect(ambG); s.start(0, rnd(7)); amb.push({ p, gp, gb, vol, r, find }) }
const near = (L, n = 0) => L.map(o => [hyp(o.x - look.x, o.z - look.z), o]).sort((a, b) => a[0] - b[0])[n]?.[1];
const RINGS = { town: Array.from({ length: 96 }, (_, i) => { const a = i / 96 * TAU, e = rimAt(SHORE, a) + 1; return { x: TC.x + Math.cos(a) * e, z: Math.sin(a) * e } }), pelada: Array.from({ length: 32 }, (_, i) => ({ x: PEL.x + Math.cos(i / 32 * TAU) * (PEL.r + 1), z: PEL.z + Math.sin(i / 32 * TAU) * (PEL.r + 1) })), isles: ISL.flatMap(I => Array.from({ length: 28 }, (_, i) => ({ x: I.x + Math.cos(i / 28 * TAU) * (I.r + 1), z: I.z + Math.sin(i / 28 * TAU) * (I.r + 1) }))) };
// η ακτή χωρίζεται σε τρεις τομείς γύρω από τον ήρωα, ο καθένας με το κοντινότερο σημείο του
const shoreAt = n => { const L = RINGS[place]; if (!L) return null; return near(L.filter(o => Math.floor(((Math.atan2(o.x - look.x, o.z - look.z) + TAU) % TAU) / TAU * 3) === n)) };
const cellAt = (n, s, seed0) => { if (inside()) return null; const cx = Math.floor(look.x / s) + n % 2, cz = Math.floor(look.z / s) + (n >> 1), h = q => { const v = Math.sin(cx * 127.1 + cz * 311.7 + q + seed0) * 43758.5453; return v - Math.floor(v) }; return { x: (cx - .5 + h(1)) * s, z: (cz - .5 + h(2)) * s, v: h(3) > .35 ? 1 : 0 } };
function startAmb() {
  for (const k in RV) { const [T0, , f] = RV[k], n = ac.sampleRate * T0 | 0, b = ac.createBuffer(2, n, ac.sampleRate), c = 1 - Math.exp(-TAU * f / ac.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let a = 0; for (let i = 0; i < n; i++) { a += (rnd(-1, 1) - a) * c; d[i] = a * Math.pow(1 - i / n, 3.2) * (i < 400 ? i / 400 : 1) } } irs[k] = b }
  const i = ac.createGain(), c = ac.createConvolver(), g = ac.createGain(); i.connect(c); c.connect(g); g.connect(BUS.rev); g.gain.value = 0; wet = { i, c, g }; ambG = ac.createGain(); ambG.connect(BUS.amb);
  for (let n = 0; n < 3; n++) emitter('water', .19, 3.2, 5, () => place === 'church' ? (n ? null : { x: CHURCH.x - 7, z: CHURCH.z, v: .55 }) : shoreAt(n));
  for (let n = 0; n < 2; n++) emitter('fire', .6, 1.8, 2.2, () => place === 'isles' ? near([{ x: -3.4, z: -.4 }, ...candles.filter((c, i) => i && c.lit)], n) : inside() ? near(LAMPS.filter(o => o.z > 150), n) : place === 'town' && !n ? LANDMARK.hearth : null);
  for (let n = 0; n < 4; n++) emitter('cricket', .035, 3, 3, () => { const o = cellAt(n, 15, 1); if (o) o.v *= place === 'isles' ? .8 : .25 + tod * .75; return o });
  for (let n = 0; n < 2; n++) emitter('frog', .13, 4, 2, () => { const o = shoreAt(n * 2); return o && { ...o, v: place === 'town' ? tod : 1 } });
  emitter('crowd', .75, 3, 6, () => place === 'town' ? { x: 298, z: 0, v: 1 - tod * .55 } : null);
  emitter('pen', .9, 2.4, .1, () => Q2 > 2 ? null : place === 'cellar' && !(boss && boss.k === 'g') ? { x: CEL.x, z: CEL.z - 40, v: 2.2 } : place === 'town' ? { x: LANDMARK.trap.x, z: LANDMARK.trap.z, v: .55 } : null);
}
function ambience(rdt) {
  if (!ac || !wet) return; const n = ac.currentTime, L = ac.listener, x = look.x, z = look.z; // τα αυτιά είναι στον ήρωα, στραμμένα όπως η κάμερα
  if (L.positionX) { for (const [a, v] of [['positionX', x], ['positionY', 1.6], ['positionZ', z], ['forwardX', -.569], ['forwardY', 0], ['forwardZ', -.822], ['upX', 0], ['upY', 1], ['upZ', 0]]) L[a].value = v } else { L.setPosition(x, 1.6, z); L.setOrientation(-.569, 0, -.822, 0, 1, 0) }
  const room = inside() ? place : 'out'; if (room !== roomNow) { roomNow = room; wet.c.buffer = irs[room]; wet.g.gain.setTargetAtTime(RV[room][1] * 3, n, .2) }
  if ((ambT -= rdt) > 0) return; ambT = .15; ambG.gain.setTargetAtTime(!run ? .5 : paused ? .3 : boss ? .35 : .8, n, .4);
  for (const e of amb) { const o = e.find(); if (!o) { e.gp.gain.setTargetAtTime(0, n, .4); e.gb.gain.setTargetAtTime(0, n, .4); continue } const d = hyp(o.x - x, o.z - z), i = clamp(1 - d / e.r, 0, 1) * .6, v = e.vol * (o.v === undefined ? 1 : o.v); setP(e.p, o.x, .6, o.z); e.gp.gain.setTargetAtTime(v * (1 - i * .6), n, .25); e.gb.gain.setTargetAtTime(v * i, n, .25) }
}
