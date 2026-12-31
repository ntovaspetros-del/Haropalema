// Χάρτης πάνω δεξιά: δείχνει όλο τον τόπο όπου βρίσκεσαι, στραμμένο όπως η κάμερα. Ανοίγει και κλείνει με M ή με το κουμπί.
const mapEl = $('#map'), mx = mapEl.getContext('2d'), MAPKEY = 'haropalema_map', mapBg = document.createElement('canvas'); let mapOn = innerWidth > 700, mapFor = '', mapV = null;
try { const v = localStorage.getItem(MAPKEY); if (v) mapOn = v === '1' } catch (e) { }
function mapSet(on) { mapOn = on; mapEl.hidden = !on; $('#bMap').setAttribute('aria-pressed', on); try { localStorage.setItem(MAPKEY, on ? '1' : '0') } catch (e) { } }
const mapTurn = (x, z) => [x * Math.cos(CA) - z * Math.sin(CA), x * Math.sin(CA) + z * Math.cos(CA)], mapPt = (x, z) => { const [u, v] = mapTurn(x, z); return [(u - mapV.u) * mapV.s + mapV.c, (v - mapV.v) * mapV.s + mapV.c] };
const mapNames = () => [['Χάνι', 299, -6], ['Σχολή', 272, -24], ['Παζάρι', 267, 4], ['Μπαρούτι', 276, 20], ['Αποθήκες', LANDMARK.trap.x - 2, 12], ['Σκάλα', 301, 40], ['Κονάκι', 325, -32], ['Οικία Παλαμά', LANDMARK.gate.x - 6, LANDMARK.gate.z - 6]];
function mapBack() {
  const S = mapEl.width = mapEl.height = mapBg.width = mapBg.height = Math.round(mapEl.clientWidth * Math.min(2, devicePixelRatio || 1)), g = mapBg.getContext('2d'), rect = q => [[q.x - q.w, q.z - q.d], [q.x + q.w, q.z - q.d], [q.x + q.w, q.z + q.d], [q.x - q.w, q.z + q.d]];
  const ring = (x, z, r) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, q = typeof r === 'number' ? r : rimAt(r, a); return [x + Math.cos(a) * q, z + Math.sin(a) * q] });
  // το κρυφό δωμάτιο μένει κρυφό ώσπου να ανοίξει ο τοίχος
  const R = inside() && ROOMS[place], floors = R ? R.walk.filter((q, i) => q.door ? q.open : i < 3 || (R.doors[2] || q).open).map(rect) : W8[place] ? W8[place].D.map(q => ring(q.x, q.z, q.r)) : place === 'town' ? [ring(TC.x, 0, WALK)] : place === 'pelada' ? [ring(PEL.x, PEL.z, PEL.r)] : place === 'zygos' ? zMapD().map(q => ring(q.x, q.z, q.r)) : ISL.map(I => ring(I.x, I.z, I.r));
  const lines = W8[place] ? W8[place].C : place === 'zygos' ? zMapC().map(c => ({ ax: c.a.x, az: c.a.z, bx: c.b.x, bz: c.b.z, z: 1 })) : place === 'isles' ? BR : place === 'town' ? [PIER, ...DECK7] : [], pts = floors.flat().concat(lines.map(b => [b.bx, b.bz])).map(p => mapTurn(...p)), U = pts.map(p => p[0]), V = pts.map(p => p[1]), lo = [Math.min(...U), Math.min(...V)], hi = [Math.max(...U), Math.max(...V)];
  mapV = { u: (lo[0] + hi[0]) / 2, v: (lo[1] + hi[1]) / 2, s: S * .9 / Math.max(hi[0] - lo[0], hi[1] - lo[1]), c: S / 2, k: S / 230 };
  const path = L => { g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...mapPt(...p))) }, fill = (L, c, e) => { path(L); g.closePath(); g.fillStyle = c; g.fill(); if (e) { g.strokeStyle = e; g.lineWidth = 1.2 * mapV.k; g.stroke() } }, line = (L, w, c) => { path(L); g.strokeStyle = c; g.lineWidth = w * mapV.s; g.lineCap = g.lineJoin = 'round'; g.stroke() };
  for (const b of lines) line([[b.ax, b.az], [b.bx, b.bz]], b.z ? 5 : 3, b.z ? '#a98f5f' : '#7d5a36');
  for (const f of floors) fill(f, R ? '#a98f5f' : '#b49a68', R ? '' : '#3a2616');
  if (place === 'town') { ROADS.forEach(l => { const L = l.map(p => [TC.x + p[0], p[1]]); g.save(); path(floors[0]); g.clip(); line(L, 3, '#dcc897'); g.restore() }); PLAZA.forEach(([p, r]) => fill(ring(TC.x + p[0], p[1], r * .8), '#dcc897')); BOX.filter(b => b.x > 150 && b.z < 150 && Math.min(b.w, b.d) > 1.4).forEach(b => fill(rect(b), '#8a4a38', '#2b1812')) }
}
function drawMap() {
  if (!mapOn) return; const key = [place, mapEl.clientWidth, inside() && ROOMS[place].doors.map(q => q.open), place === 'zygos' && ZYG.seen + ZYG.st].join(); if (key !== mapFor) { mapFor = key; mapBack() }
  const k = mapV.k, dot = (o, r, c) => { mx.beginPath(); mx.arc(...mapPt(o.x, o.z), r * k, 0, TAU); mx.fillStyle = c; mx.fill(); mx.strokeStyle = '#f0e2bd'; mx.lineWidth = 1.2 * k; mx.stroke() }, word = (t, x, z, c, s, dy = 0) => { const [u, v] = mapPt(x, z); mx.font = `600 ${s * k}px "Alegreya Sans",sans-serif`; mx.lineWidth = 3.4 * k; mx.strokeStyle = '#ead9b0'; mx.strokeText(t, u, v + dy * k); mx.fillStyle = c; mx.fillText(t, u, v + dy * k) };
  mx.clearRect(0, 0, mapEl.width, mapEl.height); mx.drawImage(mapBg, 0, 0); mx.textAlign = 'center'; mx.lineJoin = 'round';
  if (place === 'town') for (const n of mapNames()) word(n[0], n[1], n[2], '#2b1c12', mapEl.clientWidth < 200 ? 15 : 12.5);
  if (place === 'zygos') for (const [n, id] of zMapN()) word(n, ZDI[id].x, ZDI[id].z, '#2b1c12', mapEl.clientWidth < 200 ? 15 : 12.5);
  if (NAM8[place]) for (const n of NAM8[place]) word(n[0], n[1], n[2], '#2b1c12', mapEl.clientWidth < 200 ? 15 : 12.5);
  if (place === 'isles') for (let i = 1; i < 4; i++) dot(candles[i], 3.6, lit[i] ? '#b5702a' : '#6f6753');
  for (const n of NPCS) if (n.place === place && zKnown(n)) dot(n, 2.6, '#3a2616'); for (const n of targets()) if (n.mark && n.mark() && zKnown(n)) word(n.mark(), n.x, n.z, '#8a1f22', 21, -4);
  for (const e of E) if (e.st !== 'dead') dot(e, e.boss ? 5 : 2.6, '#a3262a');
  const t = questTarget(); if (t) { mx.beginPath(); mx.arc(...mapPt(t.x, t.z), (6 + Math.sin(time * 4) * 1.5) * k, 0, TAU); mx.strokeStyle = '#8a1f22'; mx.lineWidth = 2.4 * k; mx.stroke() }
  const [u, v] = mapPt(P.x, P.z), [a, b] = mapTurn(Math.sin(P.a), Math.cos(P.a)); mx.save(); mx.translate(u, v); mx.rotate(Math.atan2(b, a)); mx.beginPath(); mx.moveTo(9 * k, 0); mx.lineTo(-6 * k, 5.5 * k); mx.lineTo(-3 * k, 0); mx.lineTo(-6 * k, -5.5 * k); mx.closePath(); mx.fillStyle = '#24364c'; mx.fill(); mx.strokeStyle = '#f5ead0'; mx.lineWidth = 1.8 * k; mx.stroke(); mx.restore()
}
$('#bMap').onclick = e => { mapSet(!mapOn); e.currentTarget.blur() };
addEventListener('keydown', e => { if (run && !paused && !e.repeat && e.code === 'KeyM') mapSet(!mapOn) });
mapSet(mapOn);
