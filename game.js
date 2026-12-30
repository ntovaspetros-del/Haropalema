// Χαροπάλεμα: μάχη, εχθροί, λάφυρα, HUD.
/* ---------- αριθμοί που αξίζει να πειράξεις ---------- */
const TUNE = {
  hero: { hp: 110, hpLv: 16, dmg: 11, dmgLv: 2.6, speed: 5.6, atk: .46, range: 2.5 },
  gun: { cd: .7, mult: 2.7, reach: 13, max: 12, find: .2 }, dash: { cd: 3.2, mult: 1.3, dist: 6.5 }, keg: { cd: .5, mult: 4.2, r: 4.1, max: 3, fuse: 9 }, raki: { heal: .5, max: 3, cd: 1.5 },
  v: { hp: 56, dmg: 14, speed: 2.5, r: .5, xp: 11, name: 'Βρικόλακας' },
  c: { hp: 25, dmg: 8, speed: 4.7, r: .4, xp: 6, name: 'Καλικάντζαρος' },
  l: { hp: 43, dmg: 13, speed: 2.9, r: .5, xp: 14, name: 'Λάμια' },
  x: { hp: 6200, dmg: 34, speed: 3, r: 1.1, xp: 300, name: 'Χάρος' },
  // φυλαγμένο για μελλοντικό κεφάλαιο: δεν εμφανίζεται πουθενά
  s: { hp: 6200, dmg: 34, speed: 3.3, r: 1, xp: 260, name: 'Εξαπτέρυγο', title: 'Το Εξαπτέρυγο, φύλακας του αλωνιού' },
  d: { hp: 1150, dmg: 17, speed: 2.6, r: .55, xp: 95, name: 'Πνιγμένος Διβαράς', title: 'Ο Πνιγμένος Διβαράς' },
  r: { hp: 17, dmg: 5, speed: 4.9, r: .36, xp: 4, name: 'Αρουραίος' },
  h: { hp: 68, dmg: 12, speed: 2.4, r: .5, xp: 12, name: 'Ίσκιος αλατά' },
  q: { hp: 640, dmg: 12, speed: 3.5, r: .8, xp: 60, name: 'Ποντικομάνα', title: 'Η Ποντικομάνα' },
  g: { hp: 2300, dmg: 17, speed: 2.5, r: .5, xp: 130, name: 'Σίμος', title: 'Σίμος ο Γραμματικός' },
  waves: { 1: ['vvv', 'cccccc', 'vvvvcccc'], 2: ['cccccc', 'llvvv', 'Vllcccc'], 3: ['vvvvvc', 'lllvvcccc', 'LVcccccc'] }
};
const ELITE = ['ο Άταφος', 'του Βάλτου', 'ο Αιμοβόρος', 'της Νύχτας', 'ο Τρισκατάρατος', 'της Πανούκλας'];

/* ---------- κατάσταση ---------- */
const P = { x: 0, y: 0, fl: 0, z: 3, a: PI, r: .42, hp: 100, fys: 12, keg: 3, lv: 1, xp: 0, raki: 3, rk: 0, cd: { gun: 0, dash: 0, keg: 0, raki: 0 }, atk: 0, swing: 1, combo: 0, dash: 0, inv: 0, walk: 0, eq: {}, bag: [], dead: 0, act: '', kills: 0, aim: 0, shoot: 0 };
let cine = null, duck = 1, duckT = 0; // cine: σκηνή που παίζει όσο το παιχνίδι είναι σε παύση (church.js). duck: πόσο χαμηλώνει η μουσική, για duckT δευτερόλεπτα
let fxY = 0; // ύψος για εφέ του ήρωα όταν στέκεται στον όροφο του χανιού
let E = [], shots = [], drops = [], zones = [], nums = [], decals = [], timers = [], time = 0, slow = 0, shake = 0, hurt = 0, run = false, paused = false, diff = 0, lit = [true, false, false, false], wave = {}, region = 0, boss = null, zoom = 1, clockT = 0;
const fysMax = () => TUNE.gun.max + (KHS.xarti > 2 ? 4 : 0); // φυσέκια που χωρά η παλάσκα (KHS στο quests.js)
const fysAdd = (k, quiet) => { const n = Math.min(k, fysMax() - P.fys); if (n < 1) return; P.fys += n; if (!quiet) num(P.x, 2.9, P.z, n > 1 ? `+${n} φυσέκια` : '+1 φυσέκι', '#f0b060', 17, 1.1) };
const need = () => 45 + P.lv * 38;
const mods = () => { const m = { dmg: 0, hp: 0, crit: 5, as: 0, ms: 0, loh: 0, pow: 0, gun: 0 }; for (const k in P.eq) { const i = P.eq[k]; if (i) for (const a of i.af) m[a[0]] += a[1] } return m };
let S = {}; const has = p => Object.values(P.eq).some(i => i && i.power === p);
function stats() { const m = mods(), h = TUNE.hero; S = { hp: Math.round(h.hp + (P.lv - 1) * h.hpLv + m.hp), dmg: h.dmg + (P.lv - 1) * h.dmgLv + m.dmg, crit: m.crit, as: 1 + m.as / 100, ms: h.speed * (1 + m.ms / 100), loh: m.loh, pow: Math.min(40, m.pow), gun: 1 + m.gun / 100, def: 1 }; P.hp = Math.min(P.hp, S.hp) }

/* ---------- ήχος ---------- */
let ac, master, muted = false, nb, drones = null;
function audio() {
  if (ac) return ac.resume(); try { ac = new (window.AudioContext || webkitAudioContext)() } catch (e) { return }
  master = ac.createGain(); master.gain.value = muted ? 0 : .55; const cmp = ac.createDynamicsCompressor(); master.connect(cmp); cmp.connect(ac.destination);
  nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = rnd(-1, 1);
  const w = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); w.buffer = nb; w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 380; wf.Q.value = .8; wg.gain.value = .07; lfo.frequency.value = .09; lg.gain.value = 190; lfo.connect(lg); lg.connect(wf.frequency); lfo.start(); w.connect(wf); wf.connect(wg); wg.connect(master); w.start();
  startAmb(); loadMusic(); drones = []; for (const [q, v] of [[73.4, .05], [73.9, .045], [110, .022]]) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = q; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = v; o.connect(f); f.connect(g); g.connect(master); o.start(); drones.push(g) }
}
const nz = (dur, fr, q, v, to, type = 'bandpass') => { if (!ac || muted) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = nb; f.type = type; f.frequency.setValueAtTime(fr, n); f.frequency.exponentialRampToValueAtTime(to || fr, n + dur); f.Q.value = q; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + dur); s.connect(f); f.connect(g); g.connect(out()); s.start(n, rnd(.5)); s.stop(n + dur) };
const tn = (fr, to, dur, v, type = 'sine', dl = 0) => { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + dl; o.type = type; o.frequency.setValueAtTime(fr, n); o.frequency.exponentialRampToValueAtTime(to, n + dur); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.001, n + dur); o.connect(g); g.connect(out()); o.start(n); o.stop(n + dur) };
const sfx = {
  swing: () => nz(.16, 900, 1.2, .3, 3200), hit: () => { nz(.12, 1500, .7, .55, 300); tn(150, 60, .12, .4) }, crit: () => { nz(.2, 2600, .7, .7, 260); tn(200, 45, .22, .6) },
  gun: () => { nz(.5, 3200, .4, 1.1, 90, 'lowpass'); tn(170, 34, .3, .9) }, boom: () => { nz(1.1, 1600, .3, 1.5, 45, 'lowpass'); tn(110, 24, .75, 1.2) }, dash: () => nz(.32, 500, .8, .5, 1900), ouch: () => { tn(190, 80, .18, .35, 'sawtooth'); nz(.1, 500, 1, .4) },
  bolt: () => tn(720, 250, .4, .13, 'triangle'), die: () => { nz(.5, 700, 1, .35, 90); tn(130, 42, .45, .25, 'sawtooth') }, get: () => { tn(620, 640, .14, .16, 'triangle'); tn(930, 940, .25, .14, 'triangle', .07) }, leg: () => [294, 370, 440, 587, 740].forEach((f, i) => tn(f, f, 1.1, .2, 'triangle', i * .09)), drink: () => { tn(300, 520, .12, .2); tn(360, 640, .14, .2, 'sine', .13) },
  bell: () => { for (const [k, v] of [[1, .4], [2.02, .2], [2.97, .13], [4.1, .07]]) tn(196 * k, 195 * k, 3.2, v) }, warn: () => tn(66, 50, .7, .5, 'sawtooth'), lvl: () => [294, 311, 370, 440, 587].forEach((f, i) => tn(f, f, .8, .18, 'triangle', i * .07))
};
// αργό ταξίμι στο λαούτο (δρόμος χιτζάζ)
const HJ = [0, 1, 4, 5, 7, 8, 10, 12]; let nx = 0, dg = 3; const plucks = {};
function pluck(n, v) { if (!ac || muted) return; if (!plucks[n]) { const fr = 146.8 * 2 ** (n / 12), N = Math.round(ac.sampleRate / fr), len = ac.sampleRate * 2.2 | 0, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++)d[i] = i < N ? rnd(-1, 1) * .6 : (d[i - N] + d[i - N + 1 > 0 ? i - N + 1 : 0]) * .4975; plucks[n] = b } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = plucks[n]; g.gain.value = v; s.connect(g); g.connect(master); s.start() }
// Τρία πρωτότυπα κομμάτια που αλλάζουν ομαλά: εξερεύνηση, μάχη, bosses. Αν δεν φορτώσουν, παίζει το απλό λαούτο.
const TRACKS = { town: .6, explore: .62, battle: .5, boss: .58, scholi: .6, lias: .62, orkos: .66, teleti: .72, tafoi: .62 }, PRE = .5; let musicG, songs = {}, songOn = '', fightT = 0, songsUp = 0, stingers = null;
function loadMusic() {
  musicG = ac.createGain(); musicG.gain.value = 1; musicG.connect(master);
  for (const k in TRACKS) fetch('music_' + k + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(buf => { const g = ac.createGain(); g.gain.value = 0; g.connect(musicG); songs[k] = { buf, g, src: null }; songsUp++; if (songsUp === 1 && drones) drones.forEach(d => d.gain.setTargetAtTime(0, ac.currentTime, 1.2)) }).catch(() => { })
}
function playSong(k, fade) {
  const s = songs[k]; if (!s || songOn === k) return; const n = ac.currentTime; for (const j in songs) if (j !== k && songs[j].src) { const o = songs[j]; o.g.gain.cancelScheduledValues(n); o.g.gain.setTargetAtTime(0, n, fade / 3); const src = o.src; o.src = null; src.stop(n + fade * 2.5) }
  const src = ac.createBufferSource(); src.buffer = s.buf; src.loop = true; src.loopStart = PRE; src.loopEnd = s.buf.duration - PRE; src.playbackRate.value = 1;
  const g = ac.createGain(); g.gain.value = 0; g.connect(musicG); s.g = g; src.connect(g); g.gain.setTargetAtTime(TRACKS[k], n, fade / 3); src.start(n, PRE); s.src = src; songOn = k
}
function music(dt) {
  if (!ac) return; if ((duckT -= dt) <= 0) duck = 1; if (musicG) musicG.gain.setTargetAtTime((cine ? cine.vol : paused ? .35 : P.dead ? .25 : place === 'church' ? isFilikos() ? .5 : .8 : 1) * duck, ac.currentTime, .3);
  if (songsUp) {
    const b = boss && boss.st !== 'dead', near = E.some(e => e.st !== 'dead' && !e.boss && dist(e, P) < 16); fightT = near ? 4.5 : fightT - (paused ? 0 : dt);
    const want = cine && cine.song && songs[cine.song] ? cine.song : b ? 'boss' : fightT > 0 ? 'battle' : songs[song7()] ? song7() : place === 'school' && songs.scholi ? 'scholi' : (place === 'town' || place === 'baruti') && songs.town ? 'town' : 'explore'; if (b && songs.boss && songs.boss.src && songOn === 'boss' && boss.k !== stingers) { songOn = ''; const o = songs.boss.src; songs.boss.g.gain.setTargetAtTime(0, ac.currentTime, .4); o.stop(ac.currentTime + 2.5); songs.boss.src = null } if (b) stingers = boss.k; if (songs[want]) playSong(want, want === 'explore' || want === 'town' || want === 'tafoi' ? 4 : want === 'orkos' || want === 'teleti' ? 3.2 : want === 'scholi' ? 2.2 : 1.4); if (songOn) return
  }
  if (paused) return; nx -= dt; if (nx > 0) return; const f = E.length > 0; dg = clamp(dg + pick([-2, -1, -1, 1, 1, 2]), 0, 7); pluck(HJ[dg], f ? .3 : .22); if (rnd() < .22) pluck(-12, .3); nx = f ? pick([.2, .2, .4, .4]) : pick([.35, .7, .7, 1.4, 2.1]) }

/* ---------- σωματίδια, ίχνη, σημάδια εδάφους ---------- */
const NP = 1500, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), ps = new Float32Array(NP), pv = new Float32Array(NP * 3), pl = new Float32Array(NP), pm = new Float32Array(NP), pz = new Float32Array(NP), pgv = new Float32Array(NP), pk = new Float32Array(NP * 3), pf = new Float32Array(NP); let pi = 0;
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('c', new T.BufferAttribute(pc, 3)); pg.setAttribute('s', new T.BufferAttribute(ps, 1));
const pts = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { h: { value: 900 } }, vertexShader: 'attribute vec3 c;attribute float s;varying vec3 k;uniform float h;void main(){k=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);gl_FragColor=vec4(k*a,1.);}' })); pts.frustumCulled = false; scene.add(pts);
const tc = new T.Color();
function spark(x, y, z, n, c, o = {}) { y += fxY; tc.set(c); const k = o.k || 2.5, sp = o.v || 4; for (let i = 0; i < n; i++) { const j = pi++ % NP; pf[j] = fxY; const a = o.a !== undefined ? o.a + rnd(-.6, .6) : rnd(TAU), u = rnd(.3, 1) * sp; pp[j * 3] = x + rnd(-1, 1) * (o.w || .1); pp[j * 3 + 1] = y + rnd(-1, 1) * (o.w || .1); pp[j * 3 + 2] = z + rnd(-1, 1) * (o.w || .1); pv[j * 3] = Math.sin(a) * u; pv[j * 3 + 1] = (o.up === undefined ? 3 : o.up) * rnd(.3, 1); pv[j * 3 + 2] = Math.cos(a) * u; pk[j * 3] = tc.r * k; pk[j * 3 + 1] = tc.g * k; pk[j * 3 + 2] = tc.b * k; pl[j] = pm[j] = (o.l || .6) * rnd(.6, 1.2); pz[j] = (o.s || .14) * rnd(.6, 1.3); pgv[j] = o.g === undefined ? 9 : o.g } }
function particles(dt) { for (let j = 0; j < NP; j++) { if (pl[j] <= 0) { ps[j] = 0; continue } pl[j] -= dt; const f = Math.max(0, pl[j] / pm[j]); pv[j * 3 + 1] -= pgv[j] * dt; for (let i = 0; i < 3; i++) { pp[j * 3 + i] += pv[j * 3 + i] * dt; pc[j * 3 + i] = pk[j * 3 + i] * f } if (pp[j * 3 + 1] < .03 + pf[j] && pgv[j] > 0) { pp[j * 3 + 1] = .03 + pf[j]; pv[j * 3] *= .8; pv[j * 3 + 1] = 0; pv[j * 3 + 2] *= .8 } ps[j] = pz[j] * (.4 + .6 * f) } for (const k of ['position', 'c', 's']) pg.attributes[k].needsUpdate = true }
const flat = new T.PlaneGeometry(2, 2); flat.rotateX(-PI / 2);
// mode 0: ίχνος σπαθιάς, 1: προειδοποίηση τόξου ή κύκλου, 2: λωρίδα, 3: δαχτυλίδι
const DEC = (mode, c) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: mode === 1 || mode === 2 ? T.NormalBlending : T.AdditiveBlending, uniforms: { p: { value: 0 }, h: { value: 1 }, d: { value: 1 }, c: { value: new T.Color(c) } }, vertexShader: 'varying vec2 u;void main(){u=vec2(position.x,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float p,h,d;uniform vec3 c;varying vec2 u;void main(){float r=length(u),a=atan(u.x,u.y),o=0.;vec3 k=c;
  ${['float t=(a*d+h)/(2.*h);float e=p*1.5;o=step(0.,t)*step(t,1.)*step(t,e)*smoothstep(e-.75,e,t)*smoothstep(.66,.98,r)*step(r,1.)*(1.-smoothstep(.5,1.,p))*.42;k*=1.1;', 'float i=step(abs(a),h)*step(r,1.);o=i*(.08+.2*step(r,p))+i*smoothstep(.95,.985,r)*.6+i*.4*step(h-.035/max(r,.05),abs(a))*step(h,3.1);k=mix(k*.7,k,step(r,p));', 'o=.18+.35*step(u.y*.5+.5,p)+.5*step(.94,abs(u.x));', 'o=smoothstep(p-.22,p,r)*step(r,p)*(1.-p);k*=3.;'][mode]}
  gl_FragColor=vec4(k,o);}` });
const pool = { 0: [], 1: [], 2: [], 3: [] };
function decal(mode, x, z, a, sx, sz, life, c, o = {}) { const m = pool[mode].pop() || new T.Mesh(flat, DEC(mode, c)); m.position.set(x, (o.y || .05) + fxY, z); m.rotation.set(0, a, 0); m.scale.set(sx, 1, sz); const u = m.material.uniforms; u.p.value = 0; u.h.value = o.h || PI; u.d.value = o.d || 1; u.c.value.set(c); m.renderOrder = 3; scene.add(m); const d = { m, mode, t: 0, life, own: o.own }; decals.push(d); return d }
const later = (t, f) => timers.push({ t, f });

/* ---------- κίνηση στον χάρτη ---------- */
function clampPos(o, r) {
  if (o.x > 150) clampTown(o, r); else clampIsles(o, r);
  for (const c of COL) { const dx = o.x - c.x, dz = o.z - c.z; if (dx > 9 || dx < -9 || dz > 9 || dz < -9) continue; const d = hyp(dx, dz), R = c.r + r; if (d < R && d > .001) { o.x = c.x + dx / d * R; o.z = c.z + dz / d * R } }
  for (const b of BOX) { const dx = o.x - b.x, dz = o.z - b.z, px = b.w + r - Math.abs(dx), pz = b.d + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) o.x += px * Math.sign(dx || 1); else o.z += pz * Math.sign(dz || 1) } }
}
function clampIsles(o, r) {
  let best = 1e9, bx = o.x, bz = o.z;
  for (const I of ISL) { const dx = o.x - I.x, dz = o.z - I.z, d = hyp(dx, dz), R = I.r + .3 - r; if (d <= R) { best = 0; break } if (d - R < best) { best = d - R; bx = I.x + dx / d * R; bz = I.z + dz / d * R } }
  if (best) for (const b of BR) { if (!b.open) continue; const vx = b.bx - b.ax, vz = b.bz - b.az, t = clamp(((o.x - b.ax) * vx + (o.z - b.az) * vz) / (vx * vx + vz * vz), 0, 1), cx = b.ax + vx * t, cz = b.az + vz * t, dx = o.x - cx, dz = o.z - cz, d = hyp(dx, dz), R = b.w - r * .5; if (d <= R) { best = 0; break } if (d - R < best) { best = d - R; bx = cx + dx / d * R; bz = cz + dz / d * R } }
  if (best) { o.x = bx; o.z = bz }
}
const angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), adiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d }, dist = (a, b) => hyp(a.x - b.x, a.z - b.z);

/* ---------- λάφυρα ---------- */
const RAR = ['Κοινό', 'Μαγικό', 'Σπάνιο', 'Θρυλικό'], RC = ['#d8d2c2', '#86b4ea', '#f0d861', '#f28b3c'];
const SLOT = { blade: 'Σπαθί', gun: 'Πιστόλα', garb: 'Φορεσιά', charm: 'Φυλαχτό' };
const TAIL = ['του Βάλτου', 'της Λίμνης', 'του Κουρσάρου', 'της Ντάπιας', 'του Νεκροθάφτη', 'της Φεγγαρόστρατης', 'του Λύκου', 'του Αγρύπνου', 'της Παλιάς Βεντέτας', 'του Καπετάνιου'];
const LEG = { blade: ['Δρακοντιά', 'wave', 'Κάθε τρίτη σπαθιά στέλνει κύμα φωτιάς.'], gun: ['Η Γλώσσα της Λάμιας', 'tri', 'Η κουμπούρα ρίχνει τρία βόλια μαζί.'], garb: ['Κάπα του Αερικού', 'trail', 'Το γιουρούσι αφήνει φλόγες πίσω του.'], charm: ['Δόντι του Βρικόλακα', 'burst', 'Όποιος πέφτει από το χέρι σου εκρήγνυται.'] };
const AF = { dmg: ['ζημιά', 1], hp: ['ζωή', 7], crit: ['% πιθανότητα για καίριο', 1.6], as: ['% ταχύτητα επίθεσης', 2.4], ms: ['% ταχύτητα κίνησης', 1.8], loh: ['ζωή ανά χτύπημα', .5], pow: ['% πιθανότητα να βρεις φυσέκι', 1.6], gun: ['% ζημιά κουμπούρας', 6] };
const MAIN = { blade: 'dmg', gun: 'gun', garb: 'hp', charm: 'crit' };
function item(lv, rar, slot) {
  slot = slot || pick(Object.keys(SLOT)); const q = 1 + lv * .32, main = MAIN[slot], roll = k => Math.max(1, Math.round(AF[k][1] * q * rnd(.8, 1.35) * ({ blade: 2, gun: 1.6, garb: 1.6, charm: 1.4 }[slot] * (k === main) || 1)));
  const af = [[main, roll(main)]], ks = Object.keys(AF).filter(k => k !== main); for (let i = 0; i < [0, 1, 2, 3][rar]; i++) { const k = ks.splice(rnd(ks.length) | 0, 1)[0]; af.push([k, roll(k)]) } if (rar === 3) af[0][1] = Math.round(af[0][1] * 1.4);
  for (const a of af) if (a[0] === 'crit' || a[0] === 'ms') a[1] = Math.min(a[1], 22);
  const L = LEG[slot], Q = rar === 3 ? ITEM[UNIQUE[L[0]]] : pick(lootPics(slot, rar)); return { slot, rar, lv, af, ico: Q.k, name: rar === 3 ? L[0] : Q.name + (rar ? ' ' + pick(TAIL) : ''), power: rar === 3 ? L[1] : '', txt: rar === 3 ? L[2] : '' }
}
const worth = i => i ? i.af.reduce((s, a) => s + a[1] / AF[a[0]][1], 0) + (i.power ? 6 : 0) : 0;
const beamG = new T.CylinderGeometry(.05, .13, 5, 8, 1, true); beamG.translate(0, 2.5, 0);
const beamM = RC.map((c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.7), transparent: true, opacity: [.05, .14, .24, .42][i], blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
function drop(x, z, it) { const g = new T.Group(), m = picMesh(picOf(it)); g.add(m, new T.Mesh(beamG, beamM[it.rar])); const o = { x: x + rnd(-1.6, 1.6), z: z + rnd(-1.6, 1.6), it, g, m, t: 0, sx: x, sz: z }; clampPos(o, .5); g.position.set(x, 0, z); scene.add(g); drops.push(o); if (it.rar === 3) { sfx.leg(); shake = Math.max(shake, .25) } }
const LOOT = { foe: .145, leg: .25 }; // πόσο συχνά πέφτει αντικείμενο από απλό νεκρό, και πόσο συχνά δίνει θρυλικό ο δύσκολος. Τα υπόλοιπα κρύβονται σε σεντούκια (sentoukia.js)
const rollR = (b = 0) => { const r = rnd() - b; return r < .045 ? 3 : r < .2 ? 2 : r < .6 ? 1 : 0 };
function take(o) { const it = o.it; if (!P.eq[it.slot]) { P.eq[it.slot] = it; stats() } else if (P.bag.length < 16) P.bag.push(it); else { if (!o.w) { o.w = 1; num(P.x, 2.4, P.z, 'Ο ντορβάς γέμισε', '#f0d861', 17) } return } sfx.get(); num(P.x, 2.5, P.z, it.name, RC[it.rar], 18, 1.8); scene.remove(o.g); o.gone = 1; ui.bag() }

/* ---------- εχθροί ---------- */
const ELG = new T.PlaneGeometry(2.6, 2.6).rotateX(-PI / 2), ELM = {}; // λάμψη κάτω από τους δύσκολους
/* δυσκολία, όλη εδώ. hp, dmg, sp: πολλαπλασιαστές για κάθε εχθρό. lvHp, lvDmg: επιπλέον ανά επίπεδο του ήρωα πάνω από το 5. gear: πόσο ακολουθούν τα όπλα σου
   cd: πόσο πιο γρήγορα ξαναχτυπούν. wind: πόσο πιο σύντομη η προειδοποίηση. mix: πόσοι μένουν όρθιοι όταν έρχεται το επόμενο κύμα */
const HARD = { hp: 1.08, dmg: 1.12, sp: 1.05, lvHp: .055, lvDmg: .042, gear: .75, hero: .45, pow: .16, cd: .3, wind: 0, mix: 1 }; // hero: πόσο ακολουθούν τη ζωή σου. pow: ανά θρυλική δύναμη
const hardK = () => clamp(((P.lv - 1) / 8) ** 1.7, .08, 1); // οι πρώτες μάχες μένουν βατές, η δυσκολία ανεβαίνει ως το επίπεδο 9
const hardUp = e => { const K = hardK(); const h = TUNE.hero, over = Math.max(0, P.lv - 5), hs = P.hst ? 1.45 : 1, n = Object.values(P.eq).filter(i => i && i.power).length, pw = clamp(S.dmg * S.as / hs * (1 + S.crit / 100) / (h.dmg + (P.lv - 1) * h.dmgLv), 1, 5) ** (HARD.gear * K) * (1 + n * HARD.pow), body = clamp(S.hp / (h.hp + (P.lv - 1) * h.hpLv), 1, 3) ** (HARD.hero * K); e.max *= (1 + (HARD.hp - 1) * K) * (1 + over * HARD.lvHp) * (e.boss ? Math.sqrt(pw) : pw); e.hp = e.max; e.dmg *= (e.boss ? .8 : 1) * (1 + (HARD.dmg - 1) * K) * (1 + over * HARD.lvDmg) * (e.boss ? Math.sqrt(body) : body); e.sp *= 1 + (HARD.sp - 1) * K };
function spawn(k, x, z, o = {}) {
  const el = k !== k.toLowerCase(); k = k.toLowerCase(); const t = TUNE[k], g = 'xsdqgσ'.includes(k), dif = diff + nightLevel(), s = 1 + (region - 1) * .28 + dif * .95; const e = rig(k), m = g ? 1 + dif : s * (el ? 5 : 1);
  Object.assign(e, { k, boss: g, dif, x, z, a: rnd(TAU), t, el, max: t.hp * m, r: t.r * (el ? 1.1 : 1), dmg: t.dmg * (1 + (region - 1) * .16 + dif * .65) * (el ? 1.5 : 1), sp: t.speed * rnd(.9, 1.12) * (el ? 1.1 : 1), st: 'rise', tm: g ? 2.2 : rnd(.7, 1.2), walk: rnd(9), kx: 0, kz: 0, fl: 0, cd: rnd(.3, 1.2), side: rnd() < .5 ? -1 : 1, name: el ? t.name + ' ' + pick(ELITE) : t.name, sc: k === 'q' ? 2.3 : k === 'g' ? 1.27 : k === 'r' ? rnd(1.2, 1.4) * (el ? 1.2 : 1) : k === 'd' ? 1.32 : k === 's' ? 2.1 : g ? 1.85 : k === 'v' ? rnd(1.14, 1.24) * (el ? 1.07 : 1) : k === 'c' ? rnd(1.02, 1.18) * (el ? 1.1 : 1) : k === 'γ' ? rnd(1.15, 1.3) * (el ? 1.12 : 1) : k === 'π' ? (el ? 1.55 : rnd(1.1, 1.25)) : k === 'σ' ? 1.29 : el ? 1.3 : 1.24, // όλοι στο μπόι του ήρωα (1.24), πάνω κάτω. Οι δύσκολοι ξεχωρίζουν από χρώμα, όνομα και λάμψη στα πόδια
    seq: 0, dt: 0, slam: 0 }); e.hp = e.max; clampPos(e, e.r); e.rise0 = e.tm; e.g.scale.setScalar(e.sc); if (k === 'd') e.g.scale.x = e.g.scale.z = e.sc * 1.07; e.tint = el ? pick(['#5a0d12', '#0d4a52', '#4d3405']) : null; if (el) { const m = new T.Mesh(ELG, ELM[e.tint] || (ELM[e.tint] = new T.MeshBasicMaterial({ map: puff, color: new T.Color(e.tint).multiplyScalar(4), transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false }))); m.position.y = .07; m.renderOrder = 2; e.g.add(m) } if (o.fast) e.tm = e.rise0 = .5;
  scene.add(e.g); E.push(e); spark(e.x, .1, e.z, g ? 60 : 12, k === 'l' ? '#3aa090' : k === 's' ? '#ff8a5a' : g ? '#8fd6ea' : '#8a7a5a', { v: g ? 7 : 2.5, up: 3, k: g ? 2 : .5, s: .22 }); if (g) boss = e; gear7(e); hardUp(e); return e
}
function hurtE(e, d, o = {}) {
  if (e.st === 'dead' || (e.boss && (e.st === 'rise' || e.st === 'sky'))) return; const cr = rnd(100) < S.crit + (o.crit || 0); d = d * rnd(.88, 1.14) * (cr ? 2 : 1); e.hp -= d; e.fl = e.boss ? .35 : 1; num(e.x + rnd(-.3, .3), e.k === 'q' ? 2.4 : e.k === 'r' || e.k === 'γ' || e.k === 'π' ? 1.3 : e.sc * 1.75, e.z, Math.round(d), cr ? '#ffcf4a' : '#fff4df', cr ? 29 : 20);
  const a = o.a === undefined ? angTo(P, e) : o.a, kb = (o.kb || 3.5) * (e.boss ? 0 : e.el ? .35 : 1); e.kx += Math.sin(a) * kb; e.kz += Math.cos(a) * kb; spark(e.x, e.k === 'q' ? 1 : e.k === 'r' ? .4 : e.sc, e.z, cr ? 16 : 8, { r: '#7c1420', q: '#7c1420', h: '#7f97a6', g: '#3a3d55', v: '#7c1420', c: '#8a1220', l: '#2fae86', x: '#8fd6ea', s: '#ffb08a', d: '#4f8a68', υ: '#3a2a1c' }[e.k] || '#7c1420', { a, v: 5, k: 1.7, s: .15 });
  at(e, cr ? sfx.crit : sfx.hit); if (!calm) { slow = Math.max(slow, cr ? .07 : .035); shake = Math.max(shake, cr ? .22 : .1) } if (!e.boss && !e.el && e.st !== 'rise' && (o.stun || (time > (e.po || 0) && (cr || (e.st !== 'wind' && rnd() < .45 - .05 * hardK()))))) { e.po = time + .8 * hardK(); e.st = 'stag'; e.tm = o.stun || .28; clearOwn(e) }
  if (o.melee) { P.hp = Math.min(S.hp, P.hp + S.loh) } if (e.boss && e.hp > 0) { const q = Math.ceil(e.hp / e.max * 6); if (q < (e.fq || 6)) { e.fq = q; fysAdd(2) } } if (e.hp <= 0) kill(e, a)
}
const clearOwn = e => { for (const d of decals) if (d.own === e) d.t = d.life };
function kill(e, a) {
  e.st = 'dead'; e.tm = e.boss ? 3.4 : 1; e.da = a; clearOwn(e); P.kills++; at(e, sfx.die); if (rnd() < TUNE.gun.find + S.pow / 100) fysAdd(1); if (e.el && P.keg < TUNE.keg.max) { P.keg++; num(P.x, 3.2, P.z, '+1 βαρέλι', '#f0b060', 17, 1.3) } gain(Math.round(e.t.xp * (e.el ? 5 : 1) * (1 + e.dif * .5))); if (++P.rk >= 11 && P.raki < TUNE.raki.max) { P.rk = 0; P.raki++; num(P.x, 2.6, P.z, 'Βρήκες ρακή', '#cfe8ea', 17) }
  spark(e.x, e.k === 'q' || e.k === 'r' ? .5 : .9 * e.sc, e.z, 20, { r: '#7c1420', q: '#7c1420', h: '#7f97a6', g: '#3a3d55', v: '#c8a850', c: '#e0402a', l: '#4affc0', x: '#8fe6ff', s: '#ff8a5a', d: '#7fd0a4', υ: '#a8b070', δ: '#c8ff9a' }[e.k] || '#9a8a6a', { v: 2.4, up: 3.5, g: -1, l: 1, k: 1.6 }); const lv = P.lv;
  { const c = Math.round({ v: rnd(3, 7), c: rnd(1, 4), l: rnd(4, 9), r: rnd(1, 2), h: rnd(3, 7), q: rnd(5, 10), g: 60, π: rnd(1, 3), β: rnd(4, 9), φ: rnd(4, 9), δ: rnd(3, 7), υ: rnd(2, 5), γ: 1, σ: 30 }[e.k] * (e.el ? 5 : 1) * (1 + e.dif * .5) || (e.k === 'd' ? 40 : 120)); P.gold += c; num(e.x, 1.6, e.z, '+' + c + ' γρόσια', '#d9b45a', 15, 1.1) }
  if (e.k === 'd') return divarasDead(e); if (e.k === 'q') return ratDead(e); if (e.k === 'g') return scribeDead(e);
  if (e.el) drop(e.x, e.z, item(lv + 1, rnd() < LOOT.leg ? 3 : 2)); else if (rnd() < LOOT.foe) drop(e.x, e.z, item(lv, Math.max(1, rollR())));
  if (has('burst')) later(.12, () => blast(e.x, e.z, 2.4, S.dmg * .8, '#ff5a3a', .5))
}
function gain(x) { P.xp += x; while (P.xp >= need()) { P.xp -= need(); P.lv++; stats(); P.hp = S.hp; fysAdd(4, 1); sfx.lvl(); decal(3, P.x, P.z, 0, 6, 6, .8, '#ffc860'); spark(P.x, .4, P.z, 50, '#ffcf70', { v: 3, up: 6, g: 1, l: 1.2 }); num(P.x, 3, P.z, 'Επίπεδο ' + P.lv, '#ffd98a', 27, 2) } }
function blast(x, z, r, d, c = '#ff8a30', k = 1) { decal(3, x, z, 0, r * 1.25, r * 1.25, .45, c); spark(x, .5, z, 46 * k + 8 | 0, c, { v: r * 2.6, up: 6, s: .3, k: 3 }); spark(x, .6, z, 22 * k | 0, '#ffd9a0', { v: r, up: 5, s: .5, k: 1.6, g: -1, l: .5 }); flash.position.set(x, 2, z); flash.intensity = 7 * k + 1; flash.color.set(c); k > .8 ? sfx.boom() : nz(.35, 900, .5, .5, 80, 'lowpass'); if (!calm) shake = Math.max(shake, .5 * k); for (const e of [...E]) { const q = hyp(e.x - x, e.z - z); if (q < r + e.r) hurtE(e, d, { a: Math.atan2(e.x - x, e.z - z), kb: 9 * k, stun: .5 }) } }
function hurtP(d, src) { if (P.inv > 0 || P.dead || !run) return; d *= rnd(.88, 1.12) * S.def; P.hp -= d; P.by = now7 ? { k: now7.k, el: !!now7.el, shot: shot7 } : null; hurt = Math.min(1, hurt + .35 + d / S.hp); if (!calm) shake = Math.max(shake, .22); sfx.ouch(); num(P.x, 2.3, P.z, Math.round(d), '#ff6a5c', 21); spark(P.x, 1.1, P.z, 9, '#8d0f16', { v: 3.5, k: 1.6 }); if (P.hp <= 0) { P.hp = 0; P.dead = .001; sfx.bell(); later(2.3, fall) } }
let shot7 = 0; const shot = (o) => { o.by = o.foe ? now7 : null; const m = new T.Mesh(o.geo || sph, o.geo ? SILVER : glow(o.c, o.k || 3)); m.scale.setScalar(o.scl || o.s); if (o.geo) { m.rotation.y = o.a; m.castShadow = true; if (o.flat) m.rotation.set(-PI / 2, 0, 0) } m.position.set(o.x, (o.y || 1.1) + fxY, o.z); scene.add(m); o.m = m; o.hit = new Set; o.l0 = o.life; shots.push(o) };

let now7 = null; // ποιος κουνιέται αυτή τη στιγμή: έτσι ξέρουμε ποιος σε χτύπησε
function enemy(e, dt) {
  now7 = e; const st0 = e.st;
  const J = e.J, g = e.g; e.fl = Math.max(0, e.fl - dt * (e.boss ? 14 : 7)); e.mat.emissive.set(e.tint || '#000').multiplyScalar(.55); e.mat.emissive.r += e.fl * .3; e.mat.emissive.g += e.fl * .15; e.mat.emissive.b += e.fl * .1;
  if (e.st === 'dead') { e.tm -= dt; const D = e.boss ? 3.4 : 1, t = 1 - e.tm / D; if (e.k === 's') { g.position.y = t * t * 7; g.rotation.y += dt * (1 + t * 9); g.scale.setScalar(e.sc * (1 - t * t * .9)); spark(e.x, 2 + t * 6, e.z, 5, '#ffb08a', { w: 1.2, v: 2, up: 1, g: 2, l: 1.4, s: .16, k: 2.5 }) } else if (e.boss && e.k !== 'q') { g.position.y = -t * 2.2; g.rotation.y += dt * t * 7; if (e.k === 'n') { g.rotation.x = -t * .35; if (rnd() < .3) splash(e.x + rnd(-1, 1), e.z + rnd(-1, 1), 8, .8) } spark(e.x, 2 - t, e.z, 3, '#8fe6ff', { w: .9, v: 1.5, up: 5, g: -2, l: 1.2 }) } else { g.rotation.set(0, 0, 0); g.rotateOnAxis(new T.Vector3(Math.cos(e.da), 0, -Math.sin(e.da)), Math.min(1.5, t * 5)); g.rotateY(e.a); g.position.y = t > .5 ? -(t - .5) * 2.4 : .1 } if (e.tm <= 0) { scene.remove(g); e.gone = 1; e.mat.dispose(); g.traverse(o => o.skeleton && o.skeleton.dispose()) } return }
  e.tm -= dt * (e.st === 'wind' && !e.boss ? 1 + HARD.wind * hardK() : 1); e.cd -= dt * (e.st === 'go' ? 1 + HARD.cd * hardK() : 1); e.x += e.kx * dt; e.z += e.kz * dt; const f = Math.exp(-dt * 8); e.kx *= f; e.kz *= f;
  const d = dist(e, P), a = angTo(e, P), turn = (r) => { e.a += clamp(adiff(e.a, a), -r * dt, r * dt) }; let mv = 0; const go = (ang, s) => { if (e.st === 'go' && !e.boss) [ang, s] = steer7(e, ang, s, d, a); if (e.stk > 0 && e.st === 'go') ang += 1.5 * e.sd; mv = s / e.sp; e.x += Math.sin(ang) * s * dt; e.z += Math.cos(ang) * s * dt };
  let lift = e.lift || 0, swing = 0; const live = !P.dead;
  if (e.st === 'rise') { const q = Math.max(0, e.tm / e.rise0); lift = e.k === 's' ? 15 * q * q : -Math.pow(q, 1.4) * (e.boss ? 2.6 : 2.1); if (e.k === 's') { e.open = 1; spark(e.x, lift + 1, e.z, 3, '#ff9a6a', { w: 1, v: .6, up: .4, g: 1, k: 2, s: .25, l: .8 }) } if (rnd() < .3) spark(e.x, .1, e.z, 1, '#6a5c40', { v: 1.6, k: .5, w: .4 }); if (e.boss) e.a = a; if (e.tm <= 0) e.st = 'go' }
  else if (e.st === 'stag') { if (e.tm <= 0) e.st = 'go' }
  else if (live && !e.boss && tact7(e, dt, d, a, turn, go)) { /* machi.js: πλαγιοκόπηση, υποχώρηση, αντεπίθεση */ }
  else if (e.k === 'v' || e.k === 'h') {
    const reach = 1.5 * e.sc + .35; if (e.st === 'go') { turn(5); if (d > reach * .8) go(e.a + Math.sin(time * .8 + e.walk) * .22, e.sp * (d < 5 ? 1.35 : 1)); else if (e.cd <= 0 && live) { e.st = 'wind'; e.tm = .55; e.w0 = .55 } }
    else if (e.st === 'wind') { swing = -(1 - e.tm / e.w0); turn(1.5); if (e.tm <= 0) { e.st = 'rec'; e.tm = .5; if (d < reach + .3 && Math.abs(adiff(e.a, a)) < .95) hurtP(e.dmg); nz(.15, 500, 1, .22, 1300); go(e.a, 14) } } else if (e.st === 'rec') { swing = e.tm / .5; if (e.tm <= 0) { e.st = 'go'; e.cd = rnd(.4, 1) } }
  } else if (e.k === 'c' || e.k === 'r') {
    if (e.st === 'go') { turn(9); if (d > 3.4 || !live) go(e.a + Math.sin(time * 2.4 + e.walk) * .5, e.sp); else if (e.cd <= 0) { e.st = 'wind'; e.tm = e.w0 = .34 } else go(a + PI / 2 * e.side, e.sp * .75) }
    else if (e.st === 'wind') { swing = -(1 - e.tm / e.w0); turn(7); if (e.tm <= 0) { e.st = 'leap'; e.tm = .36; e.bit = 0; e.la = e.a } } else if (e.st === 'leap') { go(e.la, 10.5); lift = Math.sin((1 - e.tm / .36) * PI) * .95; swing = 1; if (!e.bit && d < e.r + .85) { e.bit = 1; hurtP(e.dmg) } if (e.tm <= 0) { e.st = 'go'; e.cd = rnd(1.1, 2.1); e.side *= -1 } }
  } else if (e.k === 'l') {
    turn(4); if (e.st === 'go') { if (d < 5) go(a + PI, e.sp); else if (d > 9.5) go(a, e.sp); else go(a + PI / 2 * e.side, e.sp * .45); if (e.cd <= 0 && d < 12 && live) { e.st = 'wind'; e.tm = e.w0 = .7 } }
    else if (e.st === 'wind') { swing = -(1 - e.tm / e.w0); spark(e.x + Math.sin(e.a) * .5, 1.6 * e.sc, e.z + Math.cos(e.a) * .5, 1, '#4affc0', { v: .8, up: 1, g: 0, l: .3, k: 2 }); if (e.tm <= 0) { e.st = 'go'; e.cd = rnd(1.6, 2.6); const n = e.el ? 5 : 1; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * .28; shot({ x: e.x + Math.sin(q) * .7, z: e.z + Math.cos(q) * .7, a: q, v: 7.6, s: .19, c: '#4affb4', life: 2.6, foe: 1, d: e.dmg }) } sfx.bolt() } }
  } else if (AI7[e.k]) AI7[e.k](e, dt, d, a, turn, go, v => swing = v, live); else (e.k === 'q' ? ratQueen : e.k === 'g' ? scribe : e.k === 'd' ? divaras : e.k === 's' ? seraph  : reaper)(e, dt, d, a, turn, go, v => swing = v, live);
  if (e.st !== st0) turn7(e, st0); for (const o of E) if (o !== e && o.st !== 'dead') { const dx = e.x - o.x, dz = e.z - o.z, q = hyp(dx, dz), R = e.r + o.r; if (q < R && q > .001) { const s = (R - q) * .5 / q * (e.boss ? 0 : 1); e.x += dx * s; e.z += dz * s } }
  if (e.st !== 'leap' && d < e.r + P.r && d > .01 && !e.boss) { const s = (e.r + P.r - d) / d; e.x += (e.x - P.x) * s; e.z += (e.z - P.z) * s }
  e.stk = (e.stk || 0) - dt; if (!(e.boss && (e.st === 'rush' || e.st === 'sky'))) { const x = e.x, z = e.z; clampPos(e, e.r); if (e.st === 'go' && mv > .3 && !e.boss && hyp(e.x - x, e.z - z) > e.sp * dt * .5) { if (!e.sd || e.stk < -1) e.sd = Math.random() < .5 ? -1 : 1; e.stk = .9 } }
  // στάση
  e.mv = lerp(e.mv || 0, mv, Math.min(1, dt * 10)); e.walk += dt * (e.k === 'c' ? 15 : 7.5) * e.mv; const w = Math.sin(e.walk) * e.mv; g.position.set(e.x, lift, e.z); g.rotation.set(0, e.a, 0); e.sw = lerp(e.sw || 0, swing, Math.min(1, dt * 20)); const s = e.sw;
  if (e.k === 'r' || e.k === 'q') poseRat(e, s, w);
  if (e.k === 'v' || e.k === 'h') { J.lL.rotation.x = w * .7; J.lR.rotation.x = -w * .7; J.aL.rotation.set(-1.05 + s * .9 + w * .15, 0, .15); J.aR.rotation.set(-.8 - Math.max(0, -s) * 1.9 + Math.max(0, s) * .3 - w * .15, 0, -.15 - s * .5); J.body.rotation.set(s * .3, s * .5, w * .08); J.head.rotation.z = Math.sin(time * 1.3 + e.max) * .2 }
  if (e.k === 'c') { J.lL.rotation.x = w * 1.1; J.lR.rotation.x = -w * 1.1; J.aL.rotation.set(-.5 + (s < 0 ? s : -s * 2) * 1.1 - w * .5, 0, .5); J.aR.rotation.set(-.5 + (s < 0 ? s : -s * 2) * 1.1 + w * .5, 0, -.5); J.hip.position.y = .42 + Math.abs(w) * .13 + Math.min(0, s) * .16; J.body.rotation.x = .25 + s * .35; J.head.rotation.z = Math.sin(time * 5 + e.max) * .16 }
  if (e.k === 'l') { J.aL.rotation.set(-.4 + s * 2, 0, .35 - s * .35); J.aR.rotation.set(-.4 + s * 2, 0, -.35 + s * .35); J.body.rotation.set(-s * .15, Math.sin(time * 1.6 + e.walk) * .16, 0) }
  if (!e.boss) flex(e, time); if (POSE7[e.k]) POSE7[e.k](e, s, w);
  if (e.k === 'd') { flex(e, time); poseDivaras(e, s, w) } if (e.k === 'g') { flex(e, time); poseScribe(e, s, w) } if (e.k === 'q') flex(e, time);
  if (e.k === 's' || e.k === 'n') { flex(e, time); poseBoss(e, s, w) }
  if (e.k === 'x') { J.body.rotation.set(.1, s * -1.05, Math.sin(time * 1.4) * .03); J.aR.rotation.set(-1.15 + Math.min(0, s) * .5, 0, -.35 - s * .75); J.aL.rotation.set(-.75 - Math.abs(s) * .3 - (e.cast || 0) * 1.7, 0, .3); J.head.rotation.y = s * .7; J.sc.rotation.set(-.3 + Math.abs(s) * 1.25, 0, 0); flex(e, time); g.position.y += Math.sin(time * 1.7) * .07; if (rnd() < .5) spark(e.x, .3, e.z, 1, '#5fa9bd', { w: 1, v: .6, up: 1.2, g: -.5, l: 1, k: 1, s: .2 }) }
}
function reaper(e, dt, d, a, turn, go, sw, live) {
  const mad = e.hp < e.max * .5; e.cast = lerp(e.cast || 0, e.st === 'cast' ? 1 : 0, dt * 6); if (mad && !e.mad) { e.mad = 1; toast('Ο Χάρος θύμωσε', 'Σηκώνει τους νεκρούς του αλωνιού'); sfx.warn(); e.st = 'cast'; e.tm = 1.1; e.what = 'dead'; return }
  if (e.st === 'go') { turn(3.2); if (d > 3.3) go(e.a, e.sp * (mad ? 1.35 : 1)); if (e.cd <= 0 && live) { e.seq++; const c = d < 5 ? (e.seq % 4 === 0 ? 'ring' : 'sweep') : pick(mad ? ['rush', 'ring', 'dead', 'rain'] : ['rush', 'ring', 'rain']);
    if (c === 'sweep') { e.st = 'wind'; e.tm = e.w0 = mad ? .62 : .8; e.a = a; e.dir = 1; decal(1, e.x, e.z, e.a, 5.6, 5.6, e.w0, '#c81e28', { h: 1.35, own: e }); sfx.warn() } else if (c === 'rush') { e.st = 'aim'; e.tm = e.w0 = mad ? .6 : .8; e.a = a; const L = Math.min(d + 4, 15) / 2; e.len = L * 2; decal(2, e.x + Math.sin(a) * L, e.z + Math.cos(a) * L, a, 1.4, L, e.w0, '#c81e28', { own: e }); sfx.warn() } else { e.st = 'cast'; e.tm = .9; e.what = c; sfx.warn() } } }
  else if (e.st === 'wind') { sw(-(1 - e.tm / e.w0)); if (e.tm <= 0) { e.st = 'rec'; e.tm = .7; decal(0, e.x, e.z, e.a, 5.8, 5.8, .34, '#9fe4f4', { h: 1.5, d: -1, y: 1.3 }); sfx.swing(); nz(.4, 300, .7, .6, 1500); if (d < 5.6 + P.r && Math.abs(adiff(e.a, a)) < 1.4) hurtP(e.dmg); if (!calm) shake = Math.max(shake, .25) } }
  else if (e.st === 'aim') { sw(-.6); if (e.tm <= 0) { e.st = 'rush'; e.tm = e.len / 21; e.bit = 0; sfx.dash() } }
  else if (e.st === 'rush') { sw(1); const I = ARENA; go(e.a, 21); const q = hyp(e.x - I.x, e.z - I.z); if (q > I.r - 1) { e.x = I.x + (e.x - I.x) / q * (I.r - 1); e.z = I.z + (e.z - I.z) / q * (I.r - 1); } spark(e.x, 1, e.z, 4, '#8fe6ff', { w: .7, v: 1, up: 1, g: 0, k: 1.6, s: .3 }); if (!e.bit && dist(e, P) < 1.9) { e.bit = 1; hurtP(e.dmg * 1.1) } if (e.tm <= 0) { e.st = 'rec'; e.tm = .8 } }
  else if (e.st === 'cast') { if (e.tm <= 0) { e.st = 'rec'; e.tm = .6; if (e.what === 'ring') { const n = mad ? 18 : 13, o = rnd(1), R = mad ? 2 : 1; for (let w = 0; w < R; w++) later(w * .55, () => { if (e.st === 'dead') return; for (let i = 0; i < n; i++) { const q = o + (i + w * .5) / n * TAU; shot({ x: e.x + Math.sin(q) * 1.2, z: e.z + Math.cos(q) * 1.2, a: q, v: 6.2, s: .24, c: '#7fdcff', life: 3, foe: 1, d: e.dmg * .55 }) } sfx.bolt() }) }
    if (e.what === 'dead') { const I = ARENA; if (E.length < 9) for (let i = 0; i < 4; i++) { const q = i / 4 * TAU + rnd(1); spawn(i % 2 ? 'v' : 'c', I.x + Math.sin(q) * 11, I.z + Math.cos(q) * 11, { fast: 1 }) } }
    if (e.what === 'rain') for (let i = 0; i < (mad ? 9 : 6); i++) { const x = P.x + (i ? rnd(-5, 5) : 0), z = P.z + (i ? rnd(-5, 5) : 0), dl = i * .12; later(dl, () => { decal(1, x, z, 0, 1.9, 1.9, .95, '#c81e28'); later(.95, () => { decal(3, x, z, 0, 2.6, 2.6, .4, '#7fdcff'); spark(x, .2, z, 16, '#8fe6ff', { v: 3, up: 8, s: .24 }); nz(.3, 700, .6, .35, 90, 'lowpass'); if (hyp(P.x - x, P.z - z) < 2.1) hurtP(e.dmg * .7) }) }) } } }
  else if (e.st === 'rec') { sw(e.tm > .35 ? 1 : e.tm / .35); if (e.tm <= 0) { e.st = 'go'; e.cd = mad ? rnd(.25, .7) : rnd(.6, 1.2) } }
}

/* ---------- ήρωας ---------- */
const hero = rig('k'); hero.g.scale.setScalar(1.24); scene.add(hero.g); // λίγο μεγαλύτερος για να διαβάζεται
const mouse = { x: 0, y: 0, down: false, right: false, wx: 0, wz: 0, tgt: null, seen: false }, key = {}, stick = { x: 0, y: 0, on: false }; let touch = false, hitHold = false;
const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), v2 = new T.Vector2(), v3 = new T.Vector3();
function aim() { if (touch) { let b = null, q = 9; for (const e of E) if (e.st !== 'dead') { const d = dist(e, P); if (d < q) { q = d; b = e } } mouse.tgt = b; mouse.wx = b ? b.x : P.x + Math.sin(P.a) * 5; mouse.wz = b ? b.z : P.z + Math.cos(P.a) * 5; return } ray.setFromCamera(v2.set(mouse.x / W * 2 - 1, 1 - mouse.y / H * 2), cam); if (ray.ray.intersectPlane(ground, v3)) { mouse.wx = v3.x; mouse.wz = v3.z } let b = null, q = 1e9; for (const e of E) if (e.st !== 'dead') { v3.set(e.x, e.sc * .8, e.z).project(cam); const px = (v3.x + 1) / 2 * W, py = (1 - v3.y) / 2 * H, d = hyp(px - mouse.x, (py - mouse.y) * .7), R = 46 * e.sc * (H / 800) / zoom; if (d < R && d < q) { q = d; b = e } } mouse.tgt = b }
// στόχοι κουμπούρας: πρώτα όποιος είναι κάτω από τον κέρσορα, μετά οι κοντινότεροι που δεν κρύβονται πίσω από τοίχο
const clearShot = (a, b) => { const n = Math.ceil(dist(a, b) / .3); for (let i = 1; i < n; i++) { const x = lerp(a.x, b.x, i / n), z = lerp(a.z, b.z, i / n); for (const q of BOX) if (Math.abs(x - q.x) < q.w && Math.abs(z - q.z) < q.d) return false } return true };
const gunTargets = () => E.filter(e => e.st !== 'dead' && !(e.boss && (e.st === 'rise' || e.st === 'sky')) && dist(e, P) < TUNE.gun.reach && clearShot(P, e)).sort((a, b) => (!touch && b === mouse.tgt) - (!touch && a === mouse.tgt) || dist(a, P) - dist(b, P));
/* ---------- μπαρουτοβάρελο: ένα τη φορά. Πρώτο πάτημα το πετάς, δεύτερο το σκας. Σπαθιά το κυλά, βολή ή φωτιά το ανάβει ---------- */
let keg7 = null; const NOFIRE = () => place === 'baruti' ? 'Εδώ μέσα; Τρελάθηκες;' : place === 'church' || place === 'school' ? 'Όχι εδώ μέσα' : '';
const BARH = .38; // μισό ύψος του βαρελιού, για να κυλά γύρω από το κέντρο του
function kegThrow() {
  const dx = mouse.wx - P.x, dz = mouse.wz - P.z, d = hyp(dx, dz), k = d > 9 ? 9 / d : 1, o = { x: P.x + dx * k, z: P.z + dz * k }; P.a = Math.atan2(dx, dz); P.shoot = .25; clampPos(o, .4);
  const g = new T.Group(), m = new T.Mesh(BAR, PROP); m.scale.setScalar(.8); m.position.y = -.3; m.castShadow = true; g.add(m); scene.add(g); sfx.dash();
  keg7 = { g, x: P.x, z: P.z, x0: P.x, z0: P.z, x1: o.x, z1: o.z, t: 0, life: TUNE.keg.fuse, st: 'fly', v: 0, a: 0, spin: 0, r: .4, ring: decal(1, o.x, o.z, 0, TUNE.keg.r, TUNE.keg.r, TUNE.keg.fuse + .45, '#e08a2a') }; if (!KHS.kegTip) { KHS.kegTip = 1; toast('Το βαρέλι στέκει', touch ? 'Πάτα ξανά το ίδιο κουμπί και σκάει. Με σπαθιά το κυλάς' : 'Ξανά Q και σκάει. Με σπαθιά το κυλάς') }
}
function kegDrop() { if (!keg7) return; scene.remove(keg7.g); keg7.ring.t = keg7.ring.life; keg7.gone = 1; keg7 = null }
function kegBoom() { const b = keg7; if (!b) return; if (b.st === 'fly') { b.now = 1; return } kegDrop(); const R = TUNE.keg.r; blast(b.x, b.z, R, S.dmg * TUNE.keg.mult); zones.push({ x: b.x, z: b.z, r: R * .55, t: 2.6, d: S.dmg * .45, k: .45 }); if (boss && hyp(boss.x - b.x, boss.z - b.z) < R + boss.r) daze(boss) }
function daze(e) { if (['rise', 'sky', 'dead', 'crouch'].includes(e.st) || time < (e.dz || 0)) return; e.dz = time + 7; clearOwn(e); rest(e, 1.7); num(e.x, e.sc * 2.2, e.z, 'Ζαλίστηκε', '#ffd98a', 22, 1.3) }
function kegKick(R) { const b = keg7; if (!b || b.st === 'fly' || dist(P, b) > R + .5 || Math.abs(adiff(P.a, angTo(P, b))) > 1.3) return; b.st = 'roll'; b.v = 13; b.a = P.a; b.hit = new Set; nz(.12, 260, .9, .5, 160, 'lowpass'); spark(b.x, .4, b.z, 8, '#c9a070', { a: b.a, v: 4, k: .8 }) }
function kegStep(dt) {
  const b = keg7; if (!b) return; b.t += dt; const g = b.g;
  if (b.st === 'fly') { const t = Math.min(1, b.t / .42); b.x = lerp(b.x0, b.x1, t); b.z = lerp(b.z0, b.z1, t); g.position.set(b.x, .3 + lerp(1.2, 0, t) + Math.sin(t * PI) * 2.2, b.z); g.rotation.set(t * TAU, b.a, 0); if (t === 1) { b.st = 'set'; g.rotation.set(0, 0, 0); nz(.12, 180, .8, .5, 100, 'lowpass'); spark(b.x, .1, b.z, 8, '#8a7a5a', { v: 2, up: 1, k: .5 }); if (b.now) return kegBoom() } }
  else if (b.st === 'roll') { b.v = Math.max(0, b.v - dt * 9); const x = b.x, z = b.z, go = b.v * dt; b.x += Math.sin(b.a) * go; b.z += Math.cos(b.a) * go; clampPos(b, .34); if (hyp(b.x - x, b.z - z) < go * .4) b.v = Math.min(b.v, 1.5); b.spin += go / .26; g.position.set(b.x, .27, b.z); g.quaternion.setFromEuler(kegE.set(0, b.a, 0)).multiply(kegQ.setFromAxisAngle(kegX, b.spin)).multiply(kegZ);
    if (b.v > 2) for (const e of [...E]) if (e.st !== 'dead' && !b.hit.has(e) && dist(e, b) < e.r + .55) { b.hit.add(e); b.v *= .72; hurtE(e, S.dmg * .9, { a: b.a, kb: 9, stun: .6 }) } if (b.v <= 0) b.st = 'set' }
  const q = 1 - b.t / b.life; spark(g.position.x + Math.sin(time * 9) * .05, g.position.y + .45, g.position.z, q < .25 ? 2 : 1, '#ffc060', { v: 1, up: 2, k: 4, s: .12 }); b.ring.m.position.set(b.st === 'fly' ? b.x1 : b.x, .05, b.st === 'fly' ? b.z1 : b.z); if (b.t > b.life) kegBoom()
}
const kegE = new T.Euler, kegQ = new T.Quaternion, kegX = new T.Vector3(1, 0, 0), kegZ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), PI / 2);
const dry = () => { if (!KHS.dry) { KHS.dry = 1; toast('Σώθηκαν τα φυσέκια', 'Γεμίζεις στην μπαρουταποθήκη, κοντά στο παζάρι. Κάποιοι νεκροί κρατούν κι αυτοί') } poor('Δεν έχεις φυσέκι') };
/* πάτημα λίγο πριν την ώρα του δεν χάνεται: μένει στη μνήμη για μια στιγμή και γίνεται μόλις μπορεί */
const ready7 = k => k === 'gun' ? P.cd.gun <= 0 && P.dash <= 0 && (P.atk <= 0 || P.struck) : P.cd[k] <= 0 && P.dash <= 0, press7 = k => { if (ready7(k) || (k === 'keg' && keg7)) { P.buf = null; cast[k]() } else P.buf = { k, t: time + .4 } }, tap7 = () => { if (P.atk > 0) P.tap = time + .3 };
const cast = {
  gun() { if (P.cd.gun > 0 || P.dash > 0 || (P.atk > 0 && !P.struck)) return; if (NOFIRE()) return poor(NOFIRE()); const tg = gunTargets(); if (keg7 && keg7.st === 'set' && !touch && hyp(mouse.wx - keg7.x, mouse.wz - keg7.z) < 1.4 && dist(P, keg7) < TUNE.gun.reach) tg.unshift(keg7); if (!tg.length) return poor('Κανείς σε απόσταση βολής'); if (!P.fys) return dry(); P.atk = 0; P.fys--; P.cd.gun = TUNE.gun.cd; P.a = angTo(P, tg[0]); P.shoot = .38; const n = has('tri') ? 3 : 1; for (let i = 0; i < n; i++) { const a = P.a + (i - (n - 1) / 2) * .2; shot({ x: P.x + Math.sin(P.a) * .9, z: P.z + Math.cos(P.a) * .9, y: 1.35, a, v: 30, s: .1, c: '#ffc56a', k: 6, life: .5, d: S.dmg * TUNE.gun.mult * S.gun * (n > 1 ? .7 : 1), kb: 8, tg: tg[i % tg.length], trail: '#ffa850' }) } const X = P.x + Math.sin(P.a), Z = P.z + Math.cos(P.a); spark(X, 1.35, Z, 18, '#ffb050', { a: P.a, v: 9, up: 1.5, k: 3 }); spark(X, 1.4, Z, 12, '#8a8a80', { a: P.a, v: 2, up: 1.2, g: -.5, l: 1.3, k: .35, s: .7 }); flash.position.set(X, 1.6, Z); flash.intensity = 5; flash.color.set('#ffb050'); sfx.gun(); if (!calm) shake = Math.max(shake, .2) },
  dash() { if (P.cd.dash > 0 || P.dash > 0) return; if (P.root > 0) return poor('Σε κρατά το δίχτυ'); P.cd.dash = TUNE.dash.cd; let a; const m = moveKeys(); a = m ? Math.atan2(m[0], m[1]) : Math.atan2(mouse.wx - P.x, mouse.wz - P.z); P.a = P.da = a; P.dash = .24; P.inv = .32; P.atk = 0; P.dh = new Set; sfx.dash() },
  keg() { if (keg7) return kegBoom(); if (P.cd.keg > 0 || P.dash > 0) return; if (NOFIRE()) return poor(NOFIRE()); if (!P.keg) return poor('Δεν έχεις άλλο βαρέλι'); P.keg--; P.cd.keg = TUNE.keg.cd; kegThrow() },
  raki() { if (P.cd.raki > 0 || !P.raki || P.hp >= S.hp) return; P.raki--; P.cd.raki = TUNE.raki.cd; P.hp = Math.min(S.hp, P.hp + S.hp * TUNE.raki.heal); num(P.x, 2.4, P.z, '+' + Math.round(S.hp * TUNE.raki.heal), '#9fe08a', 24); spark(P.x, 1, P.z, 24, '#cfe8ea', { v: 1.4, up: 3, g: -1, l: .9, k: 1.4 }); sfx.drink() }
};
let poorT = 0; const poor = (t = 'Όχι ακόμα') => { if (time - poorT > .8) { poorT = time; num(P.x, 2.4, P.z, t, '#e0913a', 17); tn(140, 120, .1, .2, 'square') } };
const CA = Math.atan2(9, 13); // κλίση κάμερας: πλήκτρα κίνησης ως προς την οθόνη
function moveKeys() { let x = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), y = (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0); if (stick.on) { x = stick.x; y = stick.y } const l = hyp(x, y); if (l < .15) return null; x /= Math.max(1, l); y /= Math.max(1, l); return [x * Math.cos(CA) + y * Math.sin(CA), y * Math.cos(CA) - x * Math.sin(CA)] }
function strike() { // το είδος της σπαθιάς διαλέγεται στο next7 (machi.js)
  if (!MOVE7[P.move]) P.move = 'kesa'; const t = TUNE.hero, m = MOVE7[P.move], heavy = P.combo === 0, R = t.range + (m.reach || 0); P.swing *= -1; if (P.move === 'spin') decal(0, P.x, P.z, P.a + PI, R + .45, R + .45, .32, '#ffd9a0', { h: PI, d: P.swing, y: 1.15 }); else trail7(P.move, heavy); sfx.swing(); if (m.snd) m.snd();
  for (const e of [...E]) { if (e.st === 'dead') continue; const d = dist(e, P) - e.r; if (d < R && (d < .25 || Math.abs(adiff(P.a, angTo(P, e))) < m.arc)) hurtE(e, S.dmg * m.k * (heavy ? 1.5 : 1), { melee: 1, kb: heavy ? 8 : 3.5, crit: m.crit, stun: heavy && m.stun }) }
  kegKick(R); if (heavy && has('wave')) shot({ x: P.x, z: P.z, y: .7, a: P.a, v: 14, s: .5, c: '#ff7a28', k: 2.4, life: .75, d: S.dmg * 1.3, kb: 5, trail: '#ff7a28' })
}
function player(dt) {
  for (const k in P.cd) P.cd[k] = Math.max(0, P.cd[k] - dt * (has('pena') ? 1.1 : 1)); P.inv -= dt; P.shoot = Math.max(0, P.shoot - dt); const J = hero.J; let mv = 0;
  if (P.dead) { P.dead += dt; hero.g.rotation.x = -Math.min(1.5, P.dead * 3); hero.g.position.y = .1; return }
  aim(); const mk = moveKeys(), T0 = TUNE.hero.atk / S.as; let want = false;
  if (P.dash > 0) { P.dash -= dt; const v = TUNE.dash.dist / .24; for (let i = 0; i < 3; i++) { P.x += Math.sin(P.da) * v * dt / 3; P.z += Math.cos(P.da) * v * dt / 3; clampPos(P, P.r) } spark(P.x, 1, P.z, 3, '#cfe0dc', { w: .4, v: .5, up: .6, g: 0, k: .7, s: .3, l: .4 }); for (const e of [...E]) if (!P.dh.has(e) && e.st !== 'dead' && dist(e, P) < e.r + 1.1) { P.dh.add(e); hurtE(e, S.dmg * TUNE.dash.mult, { kb: 7, stun: .45, melee: 1 }) } if (has('trail') && rnd() < .7) zones.push({ x: P.x, z: P.z, r: 1.3, t: 2.4, d: S.dmg * .5, k: 0 }) }
  else {
    if (P.atk > 0) { P.atk -= dt; if (!P.struck && P.atk < T0 * .68) { P.struck = 1; strike() } }
    if (P.buf && time < P.buf.t && ready7(P.buf.k)) { const k = P.buf.k; P.buf = null; cast[k](); if (P.dash > 0) return player(0) } const press = (touch ? hitHold : mouse.down) || time < (P.tap || 0), tg = P.lock && P.lock.st !== 'dead' ? P.lock : mouse.tgt; let ma = null, sp = 1; let nr = null, nd = TUNE.hero.range * .92; for (const e of E) if (e.st !== 'dead') { const d = dist(e, P) - e.r; if (d < nd) { nd = d; nr = e } }
    if (mk) { ma = Math.atan2(mk[0], mk[1]); sp = Math.min(1, hyp(mk[0], mk[1])) }
    if (press) { if (!P.lock && mouse.tgt && !P.moving) P.lock = mouse.tgt; if (P.lock && P.lock.st === 'dead') { P.lock = null; if (!touch && !mk && mouse.tgt) P.lock = mouse.tgt }
      if (touch && !mk && tg && dist(P, tg) - tg.r > TUNE.hero.range * .75 && dist(P, tg) < 7) ma = angTo(P, tg); /* στο κινητό πλησιάζει μόνος του */ else if (key.ShiftLeft || mk || touch) want = true; else if (P.lock) { if (dist(P, P.lock) - P.lock.r < TUNE.hero.range * .75) want = true; else ma = angTo(P, P.lock) } else if (nr && hyp(mouse.wx - P.x, mouse.wz - P.z) < 4) want = true; else { P.moving = 1; if (hyp(mouse.wx - P.x, mouse.wz - P.z) > .35) ma = Math.atan2(mouse.wx - P.x, mouse.wz - P.z); else sp = 0 } } else { P.lock = null; P.moving = 0 }
    if (want && P.atk <= 0 && P.shoot < .15) { P.a = tg ? angTo(P, tg) : nr ? angTo(P, nr) : touch && mk ? ma : Math.atan2(mouse.wx - P.x, mouse.wz - P.z); P.atk = T0; P.struck = 0; next7() }
    if (ma !== null && P.shoot < .2) { const s = P.root > 0 ? 0 : S.ms * marsh() * sp * (P.atk > 0 ? .38 : 1); P.x += Math.sin(ma) * s * dt; P.z += Math.cos(ma) * s * dt; mv = s / S.ms; if (P.atk <= 0) P.a += adiff(P.a, ma) * Math.min(1, dt * 14) }
    if (mouse.right && !touch) cast.gun();
  }
  clampPos(P, P.r); if (boss && boss.st !== 'dead' && boss.st !== 'rush' && boss.st !== 'sky') { const d = dist(P, boss), R = boss.r + P.r; if (d < R && d > .01) { P.x = boss.x + (P.x - boss.x) / d * R; P.z = boss.z + (P.z - boss.z) / d * R } }
  // στάση
  P.mv = lerp(P.mv || 0, P.dash > 0 ? 1.4 : mv, Math.min(1, dt * 12)); P.walk += dt * 11.5 * P.mv; const w = Math.sin(P.walk) * P.mv, br = Math.sin(time * 2) * .02; let sw = 0, atk = P.atk > 0 ? 1 - P.atk / T0 : -1;
  hero.g.position.set(P.x, P.y + Math.abs(Math.cos(P.walk)) * .06 * P.mv, P.z); hero.g.rotation.set(0, P.a, 0); J.lL.rotation.x = w * .85; J.lR.rotation.x = -w * .85; J.hip.rotation.x = P.mv * .1 + (P.dash > 0 ? .4 : 0); J.body.scale.y = 1 + br;
  if (atk >= 0 && P.move === 'spin') { const s = P.struck ? P.swing : -P.swing, u = clamp((atk - .32) / .48, 0, 1), sp = u * (2 - u), wind = atk < .32 ? atk / .32 : 1 - sp, out = Math.sin(Math.min(1, u * 1.1) * PI); hero.g.rotation.y = P.a + s * TAU * sp; J.body.rotation.set(.12 + out * .1, -s * wind * .8, 0); J.aR.rotation.set(-1.45, 0, -.15 - s * wind * .7 - out * .55); J.blade.rotation.set(-.35 + out * .2, 0, 0); J.aL.rotation.set(.3, 0, .5 + out * .75); J.head.rotation.y = s * wind * .5; J.lL.rotation.x += out * .35; J.lR.rotation.x -= out * .35 }
  else { J.body.rotation.set(0, w * .1, 0); J.aR.rotation.set(-.25 - w * .6, 0, -.16); J.blade.rotation.set(-1.35, 0, 0); J.aL.rotation.set(w * .6, 0, .16); J.head.rotation.y = 0 }
  J.pistol.visible = P.shoot > 0; if (P.shoot > 0) { J.aL.rotation.set(-1.5 - Math.max(0, P.shoot - .2) * 2.5, 0, 0); J.pistol.rotation.x = PI / 2 } J.cape.rotation.x = .1 + P.mv * .42 + Math.sin(time * 3) * .04 + (P.dash > 0 ? .5 : 0); J.cape.rotation.z = Math.sin(P.walk * .5) * .06 * P.mv; flex(hero, time); if (P.shoot > 0) J.eL.rotation.x = -.05; if (atk >= 0 && P.move === 'spin') J.eR.rotation.x = -.12; swing7(J, P.move === 'spin' ? -1 : atk, dt)
}

/* ---------- ροή παιχνιδιού ---------- */
function toast(h, p = '') { const t = $('#toast'); t.children[0].textContent = h; t.children[1].textContent = p; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200) }
function goal() { if (place !== 'isles') return townGoal(); const n = lit.slice(1).filter(Boolean).length; $('#place').textContent = ISL[region].name; $('#goal').textContent = n < 3 ? `Άναψε τα καντήλια: ${n} από 3` : nightGoal() || churchGoal() }
function light(k, quiet) { lit[k] = true; const c = candles[k]; c.fl.visible = true; c.lit = true; c.base = 2.6; if (quiet) return; sfx.bell(); spark(c.x, 1.7, c.z, 60, '#ffb050', { v: 3, up: 5, g: 1, l: 1.3 }); decal(3, c.x, c.z, 0, 12, 12, 1.2, '#ffb050'); P.hp = S.hp; P.raki = Math.max(P.raki, TUNE.raki.max); P.fys = Math.max(P.fys, 8); P.keg = Math.max(P.keg, 1); drop(c.x + 1.4, c.z + 1.8, item(P.lv + 1, Math.max(2, rollR()))); if (lit.every(Boolean)) churchOpens(); else toast('Το καντήλι άναψε', 'Οι νεκροί εδώ ησύχασαν'); goal(); save() }
function regions(dt) {
  if (place !== 'isles') return townStep(dt);
  for (let k = 0; k < 4; k++) if (hyp(P.x - ISL[k].x, P.z - ISL[k].z) < ISL[k].r - 1.5 && region !== k) { region = k; goal(); if (!E.length) toast(ISL[k].name) }
  if (P.dead) return; const k = region, WV = k && wavesOf(k); if (!k || !WV || (wave[k] && wave[k].done) || hyp(P.x - ISL[k].x, P.z - ISL[k].z) > ISL[k].r - 2) return; const w = wave[k] || (wave[k] = { n: 0, t: .3 }), L = WV, alive = E.filter(e => e.st !== 'dead').length;
  if (alive > (w.n && w.n < L.length ? (P.lv > 7 ? HARD.mix : 1) : 0)) return; w.t -= dt; if (w.t > 0) return;
  if (w.n < L.length) { const I = ISL[k]; for (const c of L[w.n]) { let x, z, i = 0; do { const a = rnd(TAU), r = rnd(3, I.r - 2); x = I.x + Math.sin(a) * r; z = I.z + Math.cos(a) * r } while (hyp(x - P.x, z - P.z) < 5 && i++ < 20); spawn(c, x, z) } w.n++; w.t = .9 } else { w.done = 1; lit[k] ? quiet7(k) : light(k) }
}
function clearFoes() { E.forEach(e => scene.remove(e.g)); shots.forEach(s => scene.remove(s.m)); decals.forEach(d => d.t = d.life); E = []; shots = []; zones = []; kegDrop(); boss = null; $('#boss').hidden = true; timers = []; clearFx() }
function fall() { P.root = P.pois = 0; if (inside()) { const pl = place; P.hp = S.hp; P.fys = Math.max(P.fys, 6); P.keg = Math.max(P.keg, 1); P.raki = Math.max(P.raki, 3); goOut(pl); toast(pl === 'cellar' ? 'Ξύπνησες έξω απ’ την καταπακτή' : 'Σε τράβηξαν έξω απ’ την αποθήκη', 'Μπορείς να ξαναμπείς'); return } if (place === 'pelada') { P.hp = S.hp; P.fys = Math.max(P.fys, 6); P.keg = Math.max(P.keg, 1); P.raki = Math.max(P.raki, 3); if (Q1 < 5) Q1 = 2; toTown(TC.x + 2.4, 37); toast('Ο Νικολός σε τράβηξε απ’ το νερό', 'Μπορείς να ξαναπάς'); return } clearFoes(); let k = 0; for (let i = 1; i < 4; i++) if (lit[i] && (i <= region || !region)) k = i; for (const i in wave) if (!wave[i].done) delete wave[i]; P.x = candles[k].x + 1.6; P.z = candles[k].z + 2.2; region = k; P.dead = 0; P.hp = S.hp; P.fys = Math.max(P.fys, 6); P.keg = Math.max(P.keg, 1); P.raki = Math.max(P.raki, 3); P.inv = 1.5; P.atk = P.dash = 0; P.lock = null; toast('Ο Χάρος σ’ άφησε να φύγεις', 'Αυτή τη φορά'); goal() }
const KEY = 'haropalema1'; function save() { try { localStorage.setItem(KEY, JSON.stringify({ lv: P.lv, xp: P.xp, eq: P.eq, bag: P.bag, lit, diff, kills: P.kills, t: clockT, ...extraSave() })) } catch (e) { } }
function load() { try { return JSON.parse(localStorage.getItem(KEY)) } catch (e) { return null } }
function start(s) { audio(); $('#title').hidden = true; $('#hud').hidden = false; run = true; if (s) { Object.assign(P, { lv: s.lv, xp: s.xp, eq: s.eq || {}, bag: s.bag || [], kills: s.kills || 0 }); extraLoad(s); diff = s.diff || 0; clockT = s.t || 0; s.lit.forEach((v, i) => { if (v && i) light(i, true) }) } else { P.eq = { blade: { slot: 'blade', rar: 0, lv: 1, af: [['dmg', 2]], name: 'Το γιαταγάνι του πατέρα', power: '', txt: '' } } } stats(); P.hp = S.hp; ui.bag(); if (!s || s.place === 'town') { if (s) toTown(); else toTown(TC.x + 1.3, 21) } else { place = 'isles'; toIsles() } }

/* ---------- διεπαφή ---------- */
const SK = [['blade', 'Αριστερό', 'Γιαταγάνι'], ['gun', 'Δεξί', 'Κουμπούρα'], ['dash', 'Κενό', 'Γιουρούσι'], ['keg', 'Q', 'Μπαρουτοβάρελο'], ['raki', 'E', 'Ρακή']];
$('#sk').innerHTML = SK.map(([k, l, n]) => `<button class="s" data-k="${k}" aria-label="${n}" title="${n}">${pic(SKILLPIC[k])}<u></u><b></b><em>${l}</em></button>`).join(''); $('#hit').innerHTML = pic(SKILLPIC.blade);
$('#keys').innerHTML = [['Αριστερό κλικ', 'περπάτα, χτύπα (κράτα το για σειρά)'], ['Δεξί κλικ', 'κουμπούρα, σημαδεύει μόνη της'], ['Κενό', 'γιουρούσι, περνάς μέσα απ’ όλους'], ['Q', 'πέτα βαρέλι, ξανά Q και σκάει'], ['E', 'ρακή, γιατρεύει'], ['I', 'ντορβάς με τα λάφυρα'], ['M', 'δείξε ή κρύψε τον χάρτη']].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');
const skEl = [...document.querySelectorAll('#sk .s')]; const ui = { sel: null };
const line = a => `<li>+${a[1]}${AF[a[0]][0][0] === '%' ? '' : ' '}${AF[a[0]][0]}</li>`;
ui.bag = () => {
  ['blade', 'gun'].forEach((k, n) => { const h = pic(P.eq[k] ? picOf(P.eq[k]) : SKILLPIC[k]); skEl[n].firstElementChild.outerHTML = h; if (!n) $('#hit').innerHTML = h }); // η μπάρα δείχνει το όπλο που κρατάς
  $('#bInv').textContent = P.bag.length ? `Ντορβάς ${P.bag.length}` : 'Ντορβάς'; if ($('#inv').hidden) return;
  $('#eq').innerHTML = Object.keys(SLOT).map(k => { const i = P.eq[k]; return `<button data-e="${k}" class="${ui.sel && ui.sel === i ? 'sel' : ''}">${i ? pic(picOf(i)) : pic(SKILLPIC[k] || (k === 'garb' ? 'c1' : 'fylachto'), 'none')}<span class="r${i ? i.rar : 0}"><small>${SLOT[k]}</small>${i ? i.name : 'Τίποτα ακόμα'}</span></button>` }).join('');
  $('#stats').innerHTML = `Γρόσια <b>${P.gold}</b>, επίπεδο <b>${P.lv}</b>, ζημιά <b>${Math.round(S.dmg)}</b>, ζωή <b>${S.hp}</b>, καίριο <b>${S.crit}%</b>, ταχύτητα επίθεσης <b>+${Math.round((S.as - 1) * 100)}%</b>`;
  $('#bag').innerHTML = Array.from({ length: 16 }, (_, n) => { const i = P.bag[n]; return i ? `<button data-b="${n}" class="${ui.sel === i ? 'sel' : ''}" style="background:linear-gradient(${RC[i.rar]}30,#0a1211)" aria-label="${i.name}">${pic(picOf(i))}${worth(i) > worth(P.eq[i.slot]) ? '<b>▲</b>' : ''}</button>` : '<button disabled></button>' }).join('');
  const i = ui.sel, on = i && P.eq[i.slot] === i, c = i && !on && P.eq[i.slot]; $('#det').innerHTML = i ? `${picHead(i)}<ul>${i.af.map(line).join('')}${i.txt ? `<li class="pw">${i.txt}</li>` : ''}</ul>${on ? 'Το φοράς.' : `<button class="btn" id="wear">Φόρεσέ το</button> <button class="btn q" id="toss">Πέτα το</button>${c ? `<ul><li>Τώρα φοράς: <span class="r${c.rar}">${c.name}</span></li>${c.af.map(line).join('')}</ul>` : ''}`}` : P.bag.length ? 'Διάλεξε ένα λάφυρο για να δεις τι κάνει. Διπλό κλικ για να το φορέσεις.' : 'Άδειος ακόμα. Τα λάφυρα τα μαζεύεις περνώντας από πάνω τους.';
};
function wear(i) { const n = P.bag.indexOf(i); if (n < 0) return; const o = P.eq[i.slot]; P.eq[i.slot] = i; o ? P.bag[n] = o : P.bag.splice(n, 1); stats(); sfx.get(); save(); ui.bag() }
$('#inv').addEventListener('click', e => { const b = e.target.closest('button'); if (e.target.id === 'inv' || b && b.id === 'invX') return inv(false); if (!b) return; if (b.dataset.e) ui.sel = P.eq[b.dataset.e] || null; else if (b.dataset.b) { const i = P.bag[b.dataset.b]; if (ui.sel === i && time0() - ui.t < 400) return wear(i); ui.sel = i; ui.t = time0() } else if (b.id === 'wear') return wear(ui.sel); else if (b.id === 'toss') { P.bag.splice(P.bag.indexOf(ui.sel), 1); ui.sel = null; save() } ui.bag() });
const time0 = () => performance.now();
function inv(o) { if (!run || P.dead || talking || going) return; const v = o === undefined ? $('#inv').hidden : o; $('#inv').hidden = !v; paused = v; $('#bPause').textContent = 'Παύση'; mouse.down = mouse.right = false; ui.sel = null; ui.bag() }
function pause() { if (!$('#inv').hidden || talking || going) return; paused = !paused; $('#bPause').textContent = paused ? 'Συνέχεια' : 'Παύση'; if (paused) toast('Παύση') }
$('#bInv').onclick = () => inv(); $('#bPause').onclick = pause; $('#bSnd').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : .55; $('#bSnd').textContent = muted ? 'Σίγαση' : 'Ήχος' };
const sv = load(); if (sv && sv.lit) { $('#start').textContent = 'Συνέχισε, επίπεδο ' + (sv.lv | 0); $('#fresh').hidden = false; $('#fresh').onclick = () => start() } $('#start').onclick = () => start(sv && sv.lit ? sv : null);
$('#start').disabled = false; if (!(sv && sv.lit)) $('#start').textContent = 'Ξεκίνα';
const gl = $('#gl');
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mouse.x = e.clientX; mouse.y = e.clientY } });
gl.addEventListener('pointerdown', e => { if (!run || paused) return; if (e.pointerType === 'touch') { setTouch(); return } mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 0) { mouse.down = true; tap7() } if (e.button === 2) mouse.right = true });
addEventListener('pointerup', e => { if (e.pointerType === 'touch') return; if (e.button === 0) mouse.down = false; if (e.button === 2) mouse.right = false });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => { mouse.down = mouse.right = false; for (const k in key) key[k] = false });
document.addEventListener('visibilitychange', () => { if (document.hidden && run && !paused) pause() });
addEventListener('keydown', e => { if (!run) return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) && !paused) e.preventDefault(); if (e.repeat) return; key[e.code] = true; if (e.code === 'KeyI' || (e.code === 'Tab' && !paused)) return inv(); if (e.code === 'Escape') return $('#inv').hidden ? pause() : inv(false); if (e.code === 'KeyP') return pause(); if (paused || P.dead) return; const k = { Space: 'dash', KeyQ: 'keg', KeyE: 'raki' }[e.code]; if (k) press7(k) });
addEventListener('keyup', e => key[e.code] = false); addEventListener('wheel', e => { if (run && !paused) zoom = clamp(zoom + e.deltaY * .0007, .62, 1.35) }, { passive: true });
function setTouch() { touch = true; document.body.classList.add('touch') } if (matchMedia('(pointer:coarse)').matches) { setTouch(); $('#keys').innerHTML = '<b>Αριστερά</b><span>μοχλός για να περπατάς</span><b>Δεξιά</b><span>κράτα το για να χτυπάς</span><b>Κάτω</b><span>κουμπούρα, γιουρούσι, βαρέλι (ξανά και σκάει), ρακή</span>' }
skEl.forEach(b => b.addEventListener('pointerdown', e => { if (!run || paused || P.dead) return; const k = b.dataset.k; if (cast[k]) { aim(); press7(k) } }));
{ const s = $('#stick'), n = s.firstElementChild, mv = e => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - 64) / 50, y = (e.clientY - r.top - 64) / 50; const l = Math.max(1, hyp(x, y)); stick.x = x / l; stick.y = y / l; n.style.transform = `translate(${stick.x * 42}px,${stick.y * 42}px)` }, up = () => { stick.on = false; n.style.transform = '' }; s.addEventListener('pointerdown', e => { s.setPointerCapture(e.pointerId); stick.on = true; mv(e) }); s.addEventListener('pointermove', e => stick.on && mv(e)); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); const h = $('#hit'); h.addEventListener('pointerdown', e => { h.setPointerCapture(e.pointerId); hitHold = true; tap7() }); for (const k of ['pointerup', 'pointercancel']) h.addEventListener(k, () => hitHold = false) }

function num(x, y, z, t, c, s, l = .85) { y += fxY; nums.push({ x, y, z, t: String(t), c, s, l, m: l, vx: rnd(-.5, .5) }); if (nums.length > 60) nums.shift() }
const scr = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z] };
function overlay(dt) {
  cx.clearRect(0, 0, W, H); if (!run) return; cx.textAlign = 'center'; cx.lineJoin = 'round'; const txt = (t, x, y, c, s, a = 1, f = '700', fam = 'Alegreya Sans') => { cx.globalAlpha = a; cx.font = `${f} ${s}px "${fam}",sans-serif`; cx.lineWidth = Math.max(3, s * .17); cx.strokeStyle = '#080c0bdd'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y) };
  for (const e of E) { if (e.st === 'dead' || e.boss) continue; const h = e === mouse.tgt; if (!h && !e.el && e.hp >= e.max) continue; const [x, y] = scr(e.x, e.sc * (e.k === 'c' || e.k === 'γ' ? 1.3 : 2.15), e.z), w = e.el ? 84 : 46; cx.globalAlpha = .95; cx.fillStyle = '#080c0bd0'; cx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8); cx.fillStyle = e.el ? '#e07a2a' : '#b3202a'; cx.fillRect(x - w / 2, y, w * clamp(e.hp / e.max, 0, 1), 5); if (e.el || h) txt(e.name, x, y - 8, e.el ? '#ffb469' : '#ece3cf', 16, 1, '500') }
  const boxes = []; cx.font = '500 16px "Alegreya Sans",sans-serif'; // ετικέτες λαφύρων, χωρίς επικάλυψη
  for (const d of [...drops].sort((a, b) => b.it.rar - a.it.rar)) { if (dist(d, P) > (boss && boss.st !== 'dead' ? 2.5 : 13)) continue; let [x, y] = scr(d.x, 1.55, d.z); const w = cx.measureText(d.it.name).width + 14; let hit; for (let k = 0; k < 12 && (hit = boxes.find(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < 23)); k++) y = hit.y - 24; boxes.push({ x, y, w }); cx.globalAlpha = .8; cx.fillStyle = '#080d0c'; cx.fillRect(x - w / 2, y - 15, w, 22); cx.globalAlpha = 1; cx.fillStyle = RC[d.it.rar]; cx.fillText(d.it.name, x, y + 1) }
  for (const n of nums) { n.l -= dt; n.y += dt * 1.5; n.x += n.vx * dt; const [x, y] = scr(n.x, n.y, n.z), f = n.l / n.m, k = f > .85 ? 1 + (f - .85) * 4 : 1; txt(n.t, x, y, n.c, n.s * k, clamp(f * 2.2, 0, 1)) } nums = nums.filter(n => n.l > 0);
  if (keg7 && keg7.st !== 'fly') { const [x7, y] = scr(keg7.x, 1.5, keg7.z), x = clamp(x7, 70, W - 70), left = keg7.life - keg7.t; txt(left < 2.5 ? '!' : touch ? 'ξανά και σκάει' : 'Q και σκάει', x, y, left < 2.5 && time * 6 % 1 > .5 ? '#ff6a3a' : '#ffc870', left < 2.5 ? 30 : 16, 1, '500') }
  // δείκτης προς τον επόμενο στόχο
  const arrow = a => { const [x, y] = scr(P.x + Math.sin(a) * 2.6, P.y + .1, P.z + Math.cos(a) * 2.6), [x2, y2] = scr(P.x + Math.sin(a) * 3.3, P.y + .1, P.z + Math.cos(a) * 3.3); belos7(x, y, Math.atan2(y2 - y, x2 - x)) }; // velos.js
  if (place !== 'isles') { labels(txt); if (!E.length && !P.dead) townArrow(arrow) } else { labels(txt); if (!E.length && !P.dead) { let k = 1; while (k < 4 && lit[k]) k++; const go = k > 3 && churchTarget(); if (go) k = go.k; if (go && region === k) { if (hyp(go.x - P.x, go.z - P.z) > 4) arrow(Math.atan2(go.x - P.x, go.z - P.z)) } else if (region !== k) { const b = BR[clamp(region, 0, 2)], here = region < k ? b : BR[region - 1], A = ISL[region], on = hyp(P.x - A.x, P.z - A.z) < A.r - 1, tx = region < k ? (on ? b.ax + Math.sin(b.ang) * (A.r + 1) : ISL[region + 1].x) : here.ax, tz = region < k ? (on ? b.az + Math.cos(b.ang) * (A.r + 1) : ISL[region + 1].z) : here.az, a = Math.atan2(tx - P.x, tz - P.z); arrow(a) } } } cx.globalAlpha = 1; drawMap()
}
const hpI = $('#hp i'), hpT = $('#hp span'), pwI = $('#pw i'), pwT = $('#pw span'), xpI = $('#xp i');
function hud() { hpI.style.height = P.hp / S.hp * 100 + '%'; hpT.textContent = Math.ceil(P.hp); pwI.style.height = P.fys / fysMax() * 100 + '%'; pwT.firstChild.data = P.fys; xpI.style.width = P.xp / need() * 100 + '%'; skEl.forEach(b => { const k = b.dataset.k, c = P.cd[k], m = (TUNE[k] && TUNE[k].cd) || 1; b.children[1].style.height = c ? c / m * 100 + '%' : 0; b.classList.toggle('no', k === 'raki' ? !P.raki : k === 'gun' ? !P.fys : k === 'keg' ? !P.keg && !keg7 : false) }); skEl[4].children[2].textContent = P.raki; skEl[3].children[2].textContent = keg7 ? '✹' : P.keg; skEl[3].classList.toggle('lit', !!keg7); if (boss) $('#bossF').style.width = clamp(boss.hp / boss.max, 0, 1) * 100 + '%' }

/* ---------- βρόχος ---------- */
// όποιος εχθρός σφηνώσει κάπου όπου δεν φτάνεις, ξαναβγαίνει από το χώμα δίπλα σου. Αλλιώς το κύμα δεν θα τελείωνε ποτέ
let wdT = 0; function unstick(dt) { if ((wdT += dt) < 1 || P.dead) return; wdT = 0; for (const e of E) { if (e.boss || e.st !== 'go') continue; const d = dist(e, P), moved = hyp(e.x - (e.ux || 1e6), e.z - (e.uz || 1e6)) > .8, hurt = e.uh !== e.hp; if (moved || hurt || d > 20 || d < 3.2 && clearShot(e, P)) { e.ux = e.x; e.uz = e.z; e.uh = e.hp; e.ut = 0; continue } if ((e.ut = (e.ut || 0) + 1) < 7) continue; for (let i = 0; i < 14; i++) { const a = rnd(TAU), r = rnd(3.5, 6), o = { x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r }; clampPos(o, e.r); if (hyp(o.x - P.x, o.z - P.z) < 2.5 || !clearShot(o, P)) continue; e.x = o.x; e.z = o.z; e.st = 'rise'; e.tm = e.rise0 = .7; e.ut = 0; spark(e.x, .1, e.z, 12, '#8a7a5a', { v: 2.5, up: 3, k: .5, s: .22 }); break } } }
const look = new T.Vector3(0, 0, 0); let camK = 0;
function step(dt) {
  time += dt; clockT += dt; for (const t of timers) t.t -= dt; const due = timers.filter(t => t.t <= 0); timers = timers.filter(t => t.t > 0); due.forEach(t => t.f());
  stepFx(dt); afflict(dt); player(dt); kegStep(dt); regions(dt); for (const e of [...E]) at(e, () => enemy(e, dt)); E = E.filter(e => !e.gone); unstick(dt); if (boss && boss.gone) boss = null;
  for (const s of shots) { s.life -= dt; 
    if (keg7 && keg7.st !== 'fly' && hyp(s.x - keg7.x, s.z - keg7.z) < .75 + s.s * .5) { s.life = 0; kegBoom() }
    if (s.fn) at(s, () => s.fn(s, dt));
    if (s.tg && (s.tg.st === 'dead' || s.tg.gone || s.hit.has(s.tg))) s.tg = null; let go = s.v * dt; if (s.tg) { s.a = angTo(s, s.tg); go = Math.min(go, dist(s, s.tg)) } // το βόλι ακολουθεί τον στόχο του
    s.x += Math.sin(s.a) * go; s.z += Math.cos(s.a) * go; s.m.position.x = s.x; s.m.position.z = s.z; if (s.trail) spark(s.x, s.m.position.y, s.z, 2, s.trail, { v: .6, up: .5, g: 0, l: .3, w: s.s * .7, s: s.s * 1.3 + .06 }); else if (rnd() < .5) spark(s.x, 1.1, s.z, 1, s.c, { v: .3, up: .2, g: 0, l: .35, k: 1.5 });
    if (s.foe) { if (hyp(s.x - P.x, s.z - P.z) < s.s + P.r && P.inv <= 0 && !s.cut) { if (s.pierce) s.cut = 1; else s.life = 0; if (s.net) freeze(s.net); now7 = s.by; shot7 = 1; hurtP(s.d); shot7 = 0 } } else for (const e of [...E]) if (e.st !== 'dead' && !s.hit.has(e) && hyp(s.x - e.x, s.z - e.z) < e.r + s.s + .35) { s.hit.add(e); hurtE(e, s.d, { a: s.a, kb: s.kb, crit: 8 }) }
    for (const b of BOX) if (Math.abs(s.x - b.x) < b.w && Math.abs(s.z - b.z) < b.d) s.life = 0 } shots = shots.filter(s => s.life > 0 || (scene.remove(s.m), s.geo || s.m.material.dispose(), false));
  for (const z of zones) { z.t -= dt; z.k -= dt; if (rnd() < .5) spark(z.x + rnd(-.8, .8), .1, z.z + rnd(-.8, .8), 1, '#ff7a28', { v: .4, up: 2.4, g: -1, l: .5, s: .26 }); if (z.k <= 0) { z.k = .5; for (const e of [...E]) if (e.st !== 'dead' && hyp(e.x - z.x, e.z - z.z) < z.r + e.r && time - (e.dt || 0) > .4) { e.dt = time; hurtE(e, z.d, { kb: .1 }) } } } zones = zones.filter(z => z.t > 0);
  for (const d of drops) { d.t += dt; const t = Math.min(1, d.t / .5); d.g.position.set(lerp(d.sx, d.x, t), 0, lerp(d.sz, d.z, t)); d.m.position.y = .72 + Math.sin(t * PI) * 1.7 + Math.sin(time * 2.5) * .06; d.m.quaternion.copy(cam.quaternion); if (t >= 1 && d.t > .7 && !P.dead && hyp(d.x - P.x, d.z - P.z) < 1.35) take(d) } drops = drops.filter(d => !d.gone)
}
function world(dt, rdt) {
  for (const d of decals) { d.t += dt; d.m.material.uniforms.p.value = Math.min(1, d.t / d.life) } decals = decals.filter(d => d.t < d.life || (scene.remove(d.m), pool[d.mode].push(d.m), false)); particles(dt);
  stepU.value.set(P.x, P.z); windU.value = flameM.uniforms.t.value = waterU.t.value = grade.uniforms.t.value = time % 1000; candles.forEach((c, i) => { if (c.lit && place === 'isles') c.L.intensity = lerp(c.L.intensity, c.base * (.88 + Math.sin(time * 11 + i) * .06 + Math.sin(time * 17.3) * .06), .2) }); flash.intensity *= Math.exp(-rdt * 9); if (rnd() < .35) spark(-3.4 + rnd(-.3, .3), .8, -.4, 1, '#ff8a30', { v: .4, up: 3, g: -.6, l: 1.5, s: .06, k: 4 });
  const rx = look.x + rnd(-15, 15), rz = look.z + rnd(-15, 12); if (rnd() < .4) spark(rx, rnd(.3, 2), rz, 1, '#c8e070', { v: .5, up: .3, g: -.05, l: 3, s: .07, k: 1.6 });
  for (const g of greens) { const I = g.I || ISL[g.k]; g.im.visible = hyp(look.x - I.x, look.z - I.z) < I.r + g.far && !(poorGfx && g.far < 20) }
  for (const m of mists) { m.position.x += m.userData.v * dt; if (m.position.x > 70 + mistO) m.position.x = mistO - 50 }
  camK = lerp(camK, run ? 1 : 0, Math.min(1, rdt * 2.2)); if (run && camK > .995) camK = 1; const as = Math.max(1, 1.25 / (W / H)), Z = zoom * Math.min(1.45, as) * .8 * ((place === 'pelada' || inside()) && boss ? 1.15 : 1), duel = run && boss && boss.st !== 'dead' && (place === 'pelada' || inside()), tx = run ? P.x + (duel ? clamp(boss.x - P.x, -12, 12) * .36 : 0) : 0, tz = run ? P.z + (duel ? clamp(boss.z - P.z, -12, 12) * .34 - .3 : 0) : 0; look.x = lerp(look.x, tx, 1 - Math.exp(-rdt * 7)); look.z = lerp(look.z, tz, 1 - Math.exp(-rdt * 7));
  look.y = lerp(look.y, run ? P.y : 0, 1 - Math.exp(-rdt * 7)); shake = Math.max(0, shake - rdt * 1.1); const s = shake * shake * 1.6, a = Math.sin(time * .12) * .12, nar = W < 700;
  // εξώφυλλο: ο ήρωας δίπλα στη φωτιά
  const ax = (nar ? -.6 : -1.2) + Math.sin(a) * 5, ay = 1.75, az = nar ? 9.5 : 7.6; cam.position.set(lerp(ax, look.x + 9 * Z, camK) + rnd(-s, s), lerp(ay, 18 * Z + look.y, camK) + rnd(-s, s), lerp(az, look.z + 13 * Z, camK)); cam.lookAt(lerp(nar ? -.9 : -2.9, look.x, camK), lerp(nar ? .3 : 1.5, .6 + look.y, camK), lerp(0, look.z, camK));
  moonAt(look.x, look.z - 2); townWorld(dt, rdt); lantern.position.set(P.x + .4, P.y + 2.3, P.z + .6); lantern.intensity = run ? 1.2 + Math.sin(time * 9) * .05 : .5; waterU.c.value.copy(cam.position);
  hurt = Math.max(0, hurt - rdt * 1.4); grade.uniforms.hurt.value = run && S.hp ? Math.max(hurt, P.hp < S.hp * .3 ? .45 + Math.sin(time * 5) * .15 : 0) : 0; grade.uniforms.dead.value = lerp(grade.uniforms.dead.value, P.dead ? 1 : 0, .06); pts.material.uniforms.h.value = H * PR * 1.55;
}
// το φως ακολουθεί με βήμα ίσο με ένα εικονοστοιχείο της σκιάς, για να μην τρεμοπαίζουν οι άκρες της όταν περπατάς
const mvx = new T.Vector3, mvy = new T.Vector3, mvz = new T.Vector3, mvp = new T.Vector3; function moonAt(x, z) { const st = 44 / moon.shadow.mapSize.x, L = moon.target.position; mvz.set(sun.x, sun.y, sun.z + 2).normalize(); mvx.set(mvz.z, 0, -mvz.x).normalize(); mvy.crossVectors(mvz, mvx); mvp.set(x, 0, z); const u = mvp.dot(mvx), v = mvp.dot(mvy); L.copy(mvp).addScaledVector(mvx, Math.round(u / st) * st - u).addScaledVector(mvy, Math.round(v / st) * st - v); moon.position.set(L.x + sun.x, L.y + sun.y, L.z + sun.z + 2) }
function titlePose() { P.x = -1.55; P.z = -.55; P.a = .35; const J = hero.J; hero.g.position.set(P.x, 0, P.z); hero.g.rotation.y = P.a; J.aR.rotation.set(-.15, 0, -.3); J.blade.rotation.x = -.25; J.aL.rotation.set(-.1, 0, .32); J.cape.rotation.x = .1 + Math.sin(time * 1.7) * .05; J.body.scale.y = 1 + Math.sin(time * 1.8) * .006; J.head.rotation.y = -.2 + Math.sin(time * .5) * .08; J.lL.rotation.set(-.05, 0, .06); J.lR.rotation.set(.05, 0, -.05); flex(hero, time) }
/* ποιότητα: βαθμίδες από το πλήρες ως το ελαφρύ. Κατεβαίνει γρήγορα όταν δεν προλαβαίνει, ανεβαίνει όταν περισσεύει, και θυμάται πού βρήκε ισορροπία */
let poorGfx = false, last = 0; stats(); P.hp = S.hp;
const GKEY = 'haropalema_g', TIERS = [[1.5, 1, 1, 1, 0], [1.25, 1, 1, 1, 0], [1, 0, 1, 1, 0], [1, 0, 0, 1, 0], [.85, 0, 0, 1, 0], [.7, 0, 0, 0, 0], [.6, 0, 0, 0, 1]], perf = { t: 0, n: 0, good: 0, tried: 99 }; let tier = 0; // ανάλυση, καθρέφτης νερού, βερνίκι, λάμψη, χωρίς ψιλό χορτάρι
function tierSet(k) { k = clamp(k, 0, TIERS.length - 1); const [q, mir, coat, bl, poor] = TIERS[k]; tier = k; if (Math.abs(PR - Math.min(devicePixelRatio || 1, q)) > .01) resize(q); mirrorOn = !!mir && !COARSE; if (!COARSE && coats[0].clearcoat !== coat) coats.forEach(m => { m.clearcoat = coat; m.needsUpdate = true }); bloom.enabled = !!bl; poorGfx = !!poor; try { localStorage.setItem(GKEY, k) } catch (e) { } }
try { tierSet(+(localStorage.getItem(GKEY) || 0) || 0) } catch (e) { }
function pace(r) { if (document.hidden) return; perf.t += r; if (++perf.n < 40) return; const a = perf.t / perf.n; perf.t = perf.n = 0; if (a > .0225 && tier < TIERS.length - 1) { perf.good = 0; if (perf.up) { perf.tried = tier; perf.up = 0 } tierSet(tier + (a > .04 ? 2 : 1)) } else { perf.good = a < .0178 ? perf.good + 1 : 0; if (perf.up && perf.good > 4) perf.up = 0; if (perf.good > 45 && tier > 0 && tier - 1 !== perf.tried - 1 && !E.length) { perf.good = 0; perf.up = 1; tierSet(tier - 1) } } }
let shadeOn = false; renderer.shadowMap.autoUpdate = false; // οι σκιές ξαναζωγραφίζονται κάθε δεύτερο καρέ: το φως δεν κουνιέται, μόνο τα σώματα
function tick(rdt, draw = true) { rdt = Math.min(rdt, .05); let dt = rdt; if (slow > 0) { slow -= rdt; dt *= .08 } if (run && !paused) { step(dt); hud() } else if (!run) { time += rdt; titlePose() } else if (cine) { time += rdt; cine.step(rdt); stepFx(rdt) } if (!paused || !run || cine) world(dt, rdt); music(rdt); ambience(rdt); overlay(paused ? 0 : dt); if (draw) { shadeOn = !shadeOn || slow > 0; renderer.shadowMap.needsUpdate = shadeOn; mirror(); comp.render() } }
function frame(t) { if (window.__stop) return; requestAnimationFrame(frame); const r = (t - last) / 1000; last = t; if (r > .5) return; pace(r); tick(r) }
function boot() {
// ζεστό ξεκίνημα: τα υλικά των εχθρών μεταγλωττίζονται από τώρα, όχι στην πρώτη μάχη
const warm = ['v', 'c', 'l', 'r', 'd', 'h', 'q', 'g', 'β', 'φ', 'υ', 'γ', 'π'].map((k, i) => { const o = rig(k); o.k = k; gear7(o); o.g.position.set(-6 + i * 1.6, 0, -8); scene.add(o.g); return o }); for (const k in FXD) effect(k, 0, 0, 1, '#fff'); { const b = new T.Mesh(BAR, PROP); scene.add(b); renderer.compile(scene, cam); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); scene.remove(b) } /* και ζωγραφίζονται μία φορά, για να ανέβουν στην κάρτα πριν από την πρώτη μάχη */ warm.forEach(o => scene.remove(o.g)); clearFx();
waterU.TR.value.set(SHORE); waterU.pel.value.set(PEL.x, PEL.z, PEL.r); waterU.tc.value.set(TC.x, TC.z);
requestAnimationFrame(frame);
}
