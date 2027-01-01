// Ο ήχος του παιχνιδιού: μείκτης με κανάλια, τράπεζα δειγμάτων, βήματα, μάχη, νεκροί, τόποι, ήχοι μενού, ανησυχία στο σκοτάδι.
// Κανόνες: AUDIO_DIRECTION.md. Δείγματα: ixos_*.mp3 με χάρτη το ixos_map.js (τα γράφει το tools/ixoi.py). Ό,τι λείπει ή αργεί, το παίζει ο παλιός συνθετικός ήχος.
/* ---------- μείκτης ---------- */
// BUS.now: σε ποιο κανάλι πάνε οι συνθετικοί ήχοι αυτή τη στιγμή. Οι πέντε εντάσεις του παίκτη πολλαπλασιάζουν ομάδες καναλιών
const BUS = { now: null }, MV0 = 1.05, HXK = 'haropalema_hx', HX = { mus: 1, fx: 1, amb: 1, voc: 1, ui: 1 }, HXG = { mus: ['mus'], fx: ['fx', 'cre', 'cin', 'rev'], amb: ['amb'], voc: ['voc'], ui: ['ui'] }, HXB = { mus: .78, fx: 1.15, cre: 1.15, cin: 1.1, rev: 1, amb: 1.05, voc: 1.1, ui: .95 };
try { Object.assign(HX, JSON.parse(localStorage.getItem(HXK)) || {}) } catch (e) { }
function mixer0() {
  const m = ac.createGain(), c = ac.createDynamicsCompressor(); m.gain.value = muted ? 0 : MV0; c.threshold.value = -9; c.knee.value = 7; c.ratio.value = 12; c.attack.value = .002; c.release.value = .18; m.connect(c); c.connect(ac.destination); // πιάνει μόνο τις κορυφές, δεν πατάει το κομμάτι
  for (const k in HXB) { BUS[k] = ac.createGain(); BUS[k].connect(m) } BUS.out = c; vol0(); return m
}
function vol0() { if (ac) for (const k in HXG) for (const b of HXG[k]) if (BUS[b]) BUS[b].gain.setTargetAtTime(HXB[b] * HX[k], ac.currentTime, .03) }
// πλήρης σιωπή του τόπου για λίγο
function hold0(t) { if (!ac) return; IX.hush = ac.currentTime + t; if (IXL.bre) IXL.bre.g.gain.setTargetAtTime(0, ac.currentTime, .01); const g = BUS.amb.gain, n = ac.currentTime, v = HXB.amb * HX.amb; g.cancelScheduledValues(n); g.setTargetAtTime(v * .04, n, .02); g.setTargetAtTime(v, n + t, .9) }
addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume() });
for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume() } else if (!run && !window.__stop) audio(); if (ac) { ixLoad('meno'); ixLoad('maxi') } }, true); // η μουσική της αρχής ξεκινά με το πρώτο άγγιγμα, νωρίτερα δεν την αφήνει ο browser

/* ---------- τράπεζα ---------- */
const PKB = { maxi: 'fx', nekr: 'cre', prol: 'amb', topo: 'amb', meno: 'ui' }, IX = { b: {}, w: {}, n: 0, last: {}, t: {}, ctx: null, off: 0, has: k => !IX.off && !!(IXM[k] && IX.b[IXM[k][0]]) };
function ixLoad(p) { if (!ac || IX.b[p] || IX.w[p]) return; IX.w[p] = 1; fetch('ixos_' + p + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { IX.b[p] = b }).catch(() => { setTimeout(() => { IX.w[p] = 0 }, 15000) }) }
const ixFree = p => { if (IX.b[p]) { IX.b[p] = null; IX.w[p] = 0 } };
// παίζει μια παραλλαγή, ποτέ την ίδια δύο φορές στη σειρά. Γυρίζει 0 αν δεν υπάρχει, για να παίξει ο συνθετικός. o: v ένταση, r ύψος, at θέση, here όπου είναι το at(), pan, dl καθυστέρηση, bus, low χαμηλοπερατό, rev ανάποδα
function ix(k, o = {}) {
  const e = IXM[k]; if (!ac || !e || IX.off) return 0; const b = IX.b[e[0]]; if (!b) { ixLoad(e[0]); return 0 } if (muted) return 1; const n = ac.currentTime; if (!o.dl && n - (IX.t[k] || -9) < (e[0] === 'meno' ? .05 : .028)) return 1; if (IX.n > 26 && !o.at && e[0] !== 'maxi' || IX.n > 34) return 1; IX.t[k] = n; if (e[0] === 'meno') IX.ui = n;
  const c = e.length - 3; let i = Math.random() * c | 0; if (c > 1 && IX.last[k] === i) i = (i + 1) % c; IX.last[k] = i; const [a, d] = e[3 + i], s = ac.createBufferSource(), g = ac.createGain(), r = (o.r || 1) * (e[0] === 'meno' ? 1 : rnd(.965, 1.035)), t = n + (o.dl || 0); s.buffer = b; s.playbackRate.value = r; g.gain.value = e[1] * (o.v === undefined ? 1 : o.v) * (e[0] === 'meno' ? 1 : rnd(.86, 1.06)); let q = s;
  if (o.low) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; q.connect(f); q = f } q.connect(g); const B = BUS[o.bus || PKB[e[0]]], w = o.at || (o.here ? sndAt : null);
  if (w && wet) { const p = panner(w.x, 1, w.z, o.near ? 9 : o.ref || 5, !COARSE && !!o.hr); g.connect(p); p.connect(B); p.connect(wet.i) } else if (o.pan !== undefined && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(B) } else g.connect(B);
  IX.n++; s.onended = () => { IX.n--; s.disconnect(); g.disconnect() }; s.start(t, a, d + .03); return 1
}
// βρόχοι: όσοι έχουν στόχο πάνω από το μηδέν παίζουν, οι άλλοι σβήνουν και ελευθερώνονται
const IXL = {}; function ixLoop(k, v, o = {}) { const e = IXM[k]; let q = IXL[k]; if (!ac || !IX.has(k)) { if (v > 0 && e) ixLoad(e[0]); return } const n = ac.currentTime; if (!q) { if (!(v > 0)) return; const s = ac.createBufferSource(), g = ac.createGain(), [a, d] = e[3]; s.buffer = IX.b[e[0]]; s.loop = true; s.loopStart = a; s.loopEnd = a + d; s.playbackRate.value = o.r || 1; g.gain.value = 0; s.connect(g); let p = null; if (o.at) { p = panner(o.at.x, 1, o.at.z, 2.2, false); g.connect(p); p.connect(BUS[o.bus || 'amb']) } else g.connect(BUS[o.bus || 'amb']); s.start(n, a + rnd(d * .8)); q = IXL[k] = { s, g, p, z: 0 } } q.g.gain.setTargetAtTime(v * e[1], n, o.f || .6); if (v > 0) q.z = 0; else if (!q.z) q.z = n + 5; else if (n > q.z) { q.s.stop(); q.g.disconnect(); delete IXL[k] } }

/* ---------- μάχη ---------- */
// BL0: η φωνή κάθε λεπίδας. Το γιαταγάνι του πατέρα κρατά πάντα το ύψος του, έτσι ξεχωρίζει
const BL0 = () => { const n = (P.eq.blade && P.eq.blade.name || '').toLowerCase(); return n.includes('του πατέρα') ? 1 : /μαχαίρ|χαντζάρ|λάζο|στιλέτο|σουγι/.test(n) ? 1.16 : /πάλα|σπάθ|κιλίτ/.test(n) ? .9 : /ρόπαλ|ξύλο|τσεκ|σκεπάρν/.test(n) ? .8 : .97 };
let HIT0 = null; const MAT0 = e => !e ? 'fls' : 'ηωhж'.includes(e.k) ? 'air' : e.k === 'щ' ? 'stn' : 'xs'.includes(e.k) ? 'air' : 'ξ'.includes(e.k) ? 'bon' : 'fls', DEAD0 = 'vdlυξθζχεγ', und0 = e => 'vυξθχε'.includes(e.k);
// τι μόλις πήρες; γρόσια, πράγμα, ή κάτι άυλο. Συγκρίνει με ό,τι είχες στο προηγούμενο καρέ
const GOT0 = { g: null, n: 0, t: 0 }, own0 = () => Object.values(P.eq).filter(Boolean).length + P.bag.length + chest.length + (P.kei ? P.kei.length : 0), got0 = () => GOT0.g !== null && P.gold !== GOT0.g ? 'uCo' : own0() !== GOT0.n ? 'uIt' : 'uGt';
function gold0() { const d = GOT0.g === null || P.dead ? 0 : P.gold - GOT0.g, n = performance.now(); if (d && n - GOT0.t > 350 && (d < 0 || paused)) { GOT0.t = n; ix('uCo') } GOT0.g = run ? P.gold : null; GOT0.n = own0() } // αγορά ή πληρωμή χωρίς δικό της ήχο: ακούγονται τα γρόσια
{ const S0 = { ...sfx };
  sfx.swing = () => { const r = BL0(); ix(P.hvy ? 'swh' : 'swd', { r: P.hvy ? r * .98 : r, v: 1 }) || S0.swing() };
  sfx.hit = () => { const e = HIT0, m = MAT0(e); if (HIT0g) { ix('fls', { here: 1, r: .78, v: .8 }) || S0.hit(); return } if (!ix(m, { here: 1, r: BL0() })) return S0.hit(); if (e && und0(e) && rnd() < .3) ix('bon', { here: 1, v: .6, r: .9 }) };
  sfx.crit = () => { const m = MAT0(HIT0); if (!ix(m === 'fls' ? 'flh' : m, { here: 1, r: BL0() * .96, v: 1.15 })) S0.crit(); else tn(120, 42, .18, .22) };
  sfx.ouch = () => { ix('hrt') || S0.ouch() }; sfx.dash = () => { ix('dsh') || S0.dash() };
  sfx.die = () => { const e = HIT0; if (e && e.k === 'r') return ix('rat', { here: 1, r: .8, v: 1.4 }) || S0.die(); if (e && DEAD0.includes(e.k) && e.k !== 'γ') return ix('die', { here: 1, r: e.k === 'c' ? 1.2 : 1 }) || S0.die(); S0.die(); ix('clo', { here: 1, v: 1.4, r: .8 }) };
  sfx.get = () => { const k = IX.ctx || (!SL.hidden ? 'uSv' : !shop.hidden ? 'uCo' : got0()); if (k === 'uCo') GOT0.t = performance.now(); ix(k) || S0.get() }; sfx.leg = () => { const k = got0(); GOT0.t = performance.now(); ix(k === 'uGt' ? 'uRs' : 'uRr') || S0.leg() }; sfx.lvl = () => { ix('uLv') || S0.lvl() }; sfx.drink = () => { ix('uHe') || S0.drink() }; sfx.bell = () => { ix('uBl') || S0.bell() }
}
let HIT0g = 0; { const old = hurtE; hurtE = (e, d, o = {}) => { const a = HIT0, b = HIT0g, h = e.hp; HIT0 = e; HIT0g = !!o.gun; old(e, d, o); if (e.hp > 0 && e.hp < h && !e.boss && und0(e) && rnd() < .28) at(e, () => ix('zhr', { here: 1, r: e.sz0 || (e.sz0 = rnd(.9, 1.08)) })); HIT0 = a; HIT0g = b } }
{ const old = kill; kill = (e, a) => { const q = HIT0; HIT0 = e; old(e, a); HIT0 = q } }
{ const old = tick; tick = (r, d) => { old(r, d); gold0() } } { const old = start; start = (...a) => { GOT0.g = null; const r = old(...a); GOT0.g = null; return r } }
{ const old = wear; wear = i => { IX.ctx = 'uEq'; try { old(i) } finally { IX.ctx = null } } }
// φωνές των νεκρών: λίγες, από έναν κάθε φορά, και ένα γρύλισμα πριν από το χτύπημα
let MOA0 = 4; function moans0(dt) { const L = E.filter(e => und0(e) && e.st !== 'dead'); for (const e of L) { const w = e.st !== 'go' && e.st !== 'stag' && e.st !== 'rise' && e.st !== 'rec'; if (w && !e.wd0 && rnd() < .4) ix('rag', { at: e, r: e.sz0 || (e.sz0 = rnd(.9, 1.08)) }); e.wd0 = w } if ((MOA0 -= dt) > 0) return; MOA0 = rnd(3.5, 9); const e = L.filter(e => dist(e, P) < 15)[Math.random() * L.length | 0]; if (e) ix('moa', { at: e, r: e.sz0 || (e.sz0 = rnd(.9, 1.08)) }) }

/* ---------- βήματα ---------- */
const deck0 = (x, z) => x > 22 && x < 26.5 && z > 24 || Math.abs(x - 2.6) < 7 && z > 24.3;
function floor0() { const x = P.x - TC.x; switch (place) {
  case 'prol': case 'baruti': case 'school': case 'store': return 'stw'; case 'church': case 'cellar': case 'dexameni': case 'spilia': case 'kelari': case 'krypti': return 'sts'; case 'isles': return nearBridge(P.x, P.z, 1.2) ? 'stw' : 'stg'; case 'vasiladi': return P.z - VS.z > 21 && hyp(P.x - VS.x - AP9.M[0], P.z - VS.z - AP9.M[1]) > AP9.M[2] ? 'stw' : 'std'; case 'pelada': case 'simios': return 'std'; case 'zygos': return hyp(P.x % 7, P.z % 5) > 4 ? 'stg' : 'std';
  default: return P.fl || deck0(x, P.z) ? 'stw' : roadD(x, P.z) < 1.9 || PLAZA.some(([p, r]) => hyp(p[0] - x, p[1] - P.z) < r) ? 'sts' : 'std' } }
const FT0 = { x: 0, z: 0, d: 0, s: 1, f: 'std', t: 0 }; function steps0(dt) { const d = hyp(P.x - FT0.x, P.z - FT0.z); FT0.x = P.x; FT0.z = P.z; if (d > 1.5 || P.dead || P.bed7) { FT0.d = .5; return } FT0.d += d; if ((FT0.t -= dt) < 0) { FT0.t = .35; FT0.f = floor0() } const v = d / Math.max(dt, .001); if (v < .5) { FT0.d = Math.min(FT0.d, .75); return } if (P.dash > 0) return; if (FT0.d > lerp(.72, 1.28, clamp(v / 5.5, 0, 1))) { FT0.d = 0; FT0.s *= -1; ix(FT0.f, { v: clamp(.45 + v * .1, .4, 1), pan: FT0.s * .07, bus: 'fx' }); if (FT0.f === 'stw' && rnd() < (here0() ? .07 : .03)) ix('crk', { v: .7, pan: rnd(-.3, .3) }) } }

/* ---------- τόποι ---------- */
// [ήχος, πόσο συχνά, ένταση]. Ένας ήχος κάθε επτά με δεκαοκτώ δευτερόλεπτα, από σημείο γύρω σου. Η Πάτρα θα πάρει εδώ τη δική της γραμμή: λιμάνι, σχοινιά, πανιά, έμποροι
const TOP0 = {
  town: () => tod < .5 ? [['anv', 4, 1], ['hor', 1.5, 1], ['hen', 2.5, 1], ['dog', 1.5, 1], ['pri', 2, 1], ['pap', 1, 1], ['pro', .7, .8], ['kam', .5, 1]] : [['dog', 3, 1], ['kou', 3, 1], ['pap', .8, .8], ['crk', 1, .7]],
  pelada: () => [['pap', 2, .8], ['kou', 1.5, .9], ['crk', 2, .8], ['oar', .5, .25]], isles: () => [['kou', 2.5, 1], ['kor', 1, .7], ['pap', 1.5, .7], ['crk', 1, .6]], prol: () => [['crk', 4, .9], ['pap', 1, .6], ['kou', 1, .7]],
  zygos: () => tod < .5 ? [['tro', 4, 1], ['pro', 2, 1], ['kor', 2.5, 1], ['hor', .4, .6], ['dog', .8, .6]] : [['kou', 3, 1], ['lyk', 1, 1], ['tro', .7, .5]], simios: () => [['tro', 2, .8], ['kor', 2, .9], ['kam', .7, 1], ['pro', 1, .7]], vasiladi: () => [['crk', 2, .8], ['pap', 1, .5], ['aly', 1, .5]],
  cellar: () => [['aly', 1.5, .8], ['grt', 1.5, 1], ['~', 5, 1]], dexameni: () => [['~', 7, 1], ['aly', 1, .7], ['grt', 1, .8]], spilia: () => [['~', 5, .8]], store: () => [['rat', 3, .7], ['crk', 2, .9]], baruti: () => [['crk', 1, .7]], church: () => [['crk', 1, .6]] };
const drip0 = o => at(o, () => { const f = rnd(900, 1500); BUS.now = BUS.amb; tn(f, f * 1.9, .05, .10); tn(f * 1.4, f * 1.1, .12, .05, 'sine', .04); BUS.now = null });
const LP0 = { lap: () => place === 'prol' ? .55 : ['town', 'pelada', 'isles', 'vasiladi'].includes(place) ? shoreV0 : 0, vro: () => place === 'prol' ? 1 : 0, das: () => place === 'zygos' && tod < .6 || place === 'simios' ? .8 : 0, nyx: () => place === 'zygos' && tod > .5 ? .8 : place === 'isles' || place === 'pelada' ? .55 : place === 'town' && tod > .5 ? .5 : 0 }; let shoreV0 = 0, TT0 = 6, LT0 = 0;
function topos0(dt) {
  if ((LT0 -= dt) < 0) { LT0 = .4; const L = RINGS[place]; let d = 99; if (L) for (const o of L) d = Math.min(d, hyp(o.x - look.x, o.z - look.z)); shoreV0 = clamp(1 - (d - 3) / 13, 0, 1) * .8; const q = paused && !cine ? .45 : boss ? .5 : 1; for (const k in LP0) ixLoop(k, run ? LP0[k]() * q : 0); ixLoop('bre', here0() && PRO.f < 1 && !PRO.map && !(ac.currentTime < IX.hush) ? cine ? 1 : .55 : 0, { bus: 'cin', at: { x: PO.x - 2.4, z: PO.z + .2 }, f: .25 }) }
  if (paused && !cine || boss || (TT0 -= dt) > 0) return; TT0 = rnd(7, 18); const f = TOP0[place]; if (!f || cine && !here0()) return; if (E.some(e => e.st !== 'dead' && dist(e, P) < 10) && rnd() < .7) return; const L = f(); let s = L.reduce((a, q) => a + q[1], 0) * Math.random(), q = L[0]; for (const w of L) if ((s -= w[1]) <= 0) { q = w; break } const a = rnd(TAU), r = inside() || here0() ? rnd(5, 9) : rnd(9, 19), o = { x: look.x + Math.sin(a) * r, z: look.z + Math.cos(a) * r }; if (q[0] === '~') { drip0(o); rnd() < .5 && later(rnd(.4, 1.1), () => drip0(o)); TT0 = rnd(2.5, 7); return } ix(q[0], { at: o, v: q[2] * 1.5, hr: 1, ref: 7 })
}

/* ---------- ανησυχία: σπάνια, μόνο σε σκοτεινούς τόπους, ποτέ μέσα σε μάχη ή κουβέντα. Δεν εξηγείται και δεν ονομάζεται ---------- */
const eerie0 = () => here0() && PRO.f > 2 && PRO.f < 5 || ['cellar', 'dexameni', 'spilia'].includes(place) || place === 'isles' && !lit.every(Boolean) || place === 'vasiladi' && FILO.vs < 4; let AN0 = 24;
const beh0 = (r, s = 0) => ({ x: P.x - Math.sin(P.a + s) * r, z: P.z - Math.cos(P.a + s) * r });
function anx0(dt) {
  if (!eerie0() || cine || paused || P.dead || boss || E.some(e => e.st !== 'dead' && dist(e, P) < 14)) { AN0 = Math.max(AN0, 9); return } if ((AN0 -= dt) > 0) return; AN0 = rnd(22, 58); voLoad0(); const w = Math.random(), s = rnd(-.7, .7);
  if (w < .26) { if (VO9.b) { const k = ['0', '2', '4', '5'][Math.random() * 4 | 0]; vo0(k, .22, rnd() < .5 ? -.9 : .9) } } else if (w < .48) { const f = floor0(); for (let i = 0; i < 3; i++) ix(f, { at: beh0(7.5 - i * 1.5, s), dl: i * .52, v: .9, bus: 'cre', r: .86 }) } else if (w < .66) ix('crk', { at: beh0(4, s), v: 1.4, r: .8 }); else if (w < .80) hold0(rnd(2.4, 3.6)); else if (w < .91) ix('grt', { at: beh0(11, s), v: 1.1 }); else ix('pla', { at: beh0(9, s), v: 1, low: 420 })
}
{ const old = tick; tick = (rdt, draw) => { old(rdt, draw); if (!ac || !run || PRO.map) return; const d = Math.min(rdt, .05); topos0(d); if (!paused) { steps0(d); moans0(d); anx0(d) } } }
{ const old = enter; enter = (...a) => { old(...a); ixLoad('topo'); ixLoad('nekr'); FT0.x = P.x; FT0.z = P.z; TT0 = rnd(3, 7); AN0 = rnd(18, 34); if (['prol', 'pelada', 'isles', 'town', 'vasiladi', 'store', 'baruti', 'church'].includes(a[0])) ixLoad('prol') } }

/* ---------- μενού ---------- */
{ const old = inv; inv = o => { const a = $('#inv').hidden; old(o); const b = $('#inv').hidden; if (a !== b) ix(b ? 'uCl' : 'uOp') } }
const NO0 = /πίσω|όχι|στο καλό|τίποτα|μένω|κλείσε|άσ’|καλά$|^back$|^no[,t]|farewell|nothing|staying|^close|^cancel|^enough|all right$/i;
addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled || b.closest('#sk') || ['bInv', 'invX', 'bSnd', 'hit', 'act'].includes(b.id)) return; const w = b.dataset.k || b.id === 'wear'; if (w || b.closest('.sl7') && SL.querySelector('h2').textContent[0] !== (GLOSSA.lang === 'en' ? 'L' : 'Φ')) return; const k = b.closest('#jr') || b.id === 'bJour' ? 'uPg' : /X$/.test(b.id) || NO0.test(b.textContent.trim()) ? 'uNo' : b.closest('#inv') ? 'uMv' : 'uOk', u = IX.ui; setTimeout(() => { if (IX.ui === u) ix(k) }, 0) }, true); // αν το κουμπί έπαιξε ήδη δικό του ήχο, δεν μπαίνει δεύτερος
// το πέρασμα του δείκτη πάνω από κουμπιά μένει σκόπιμα βουβό
// πέντε ρυθμίσεις έντασης στην παύση. Θυμούνται τη συσκευή
{ const d = document.createElement('div'); d.id = 'hx'; d.innerHTML = [['mus', 'Μουσική'], ['fx', 'Μάχη και κινήσεις'], ['amb', 'Τόπος'], ['voc', 'Φωνές και ψίθυροι'], ['ui', 'Μενού']].map(([k, t]) => `<label><span>${t}</span><input type="range" min="0" max="100" step="5" data-v="${k}"></label>`).join('') + '<small>Ήχοι: «Oculus Audio Pack 01», Oculus VR, LLC, άδεια CC BY 4.0, με αλλαγές. Επίσης VCSL (Versilian Studios) και άλλοι δημιουργοί, CC0.</small>'; const b = document.createElement('button'); b.className = 'btn q'; b.id = 'hxB'; b.innerHTML = '<i class="g7"></i><span>Ένταση ήχου</span>'; d.hidden = true; const M = PM.querySelector('.menu'); M.insertBefore(b, M.querySelector('[data-a=home]')); M.after(d); const tog = o => { d.hidden = !o; PM.classList.toggle('hx0', o); b.lastElementChild.textContent = o ? 'Πίσω' : 'Ένταση ήχου' }; b.onclick = () => tog(d.hidden); const o0 = pause; pause = () => { tog(false); o0() }; $('#bPause').onclick = () => pause();
  d.querySelectorAll('input').forEach(i => { const k = i.dataset.v, put = () => i.style.setProperty('--p', i.value + '%'); i.value = HX[k] * 100; put(); i.oninput = () => { HX[k] = i.value / 100; put(); vol0(); try { localStorage.setItem(HXK, JSON.stringify(HX)) } catch (e) { } }; i.onchange = () => ix({ mus: 'uOk', fx: 'swd', amb: 'crk', voc: 'zhr', ui: 'uOk' }[k], k === 'voc' ? { bus: 'voc' } : {}) }) }
