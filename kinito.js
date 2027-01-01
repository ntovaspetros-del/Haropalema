// Ταχύτητα σε κινητό, και η κάμερα που ανασαίνει με τη σκηνή. Φορτώνει τελευταίο: τυλίγει ό,τι υπάρχει ήδη.

/* ---------- ό,τι δεν φαίνεται δεν υπολογίζεται ---------- */
// οι πέντε χιλιάδες κόμβοι της σκηνής ξαναϋπολόγιζαν τη θέση τους κάθε καρέ, ακόμα κι όσοι ανήκουν σε άλλον τόπο
let skip9 = false;
{ const old = T.Object3D.prototype.updateMatrixWorld; T.Object3D.prototype.updateMatrixWorld = function (f) { if (skip9 && !this.visible) return; old.call(this, f) }
  const sc = scene.updateMatrixWorld; scene.updateMatrixWorld = function (f) { skip9 = true; try { sc.call(this, f) } finally { skip9 = false } } }

if (COARSE) {
  /* ---------- σκιές: το φως κοιτάζει μόνο όσο έδαφος δείχνει η οθόνη ---------- */
  const fit9 = () => { // πόσο μακριά από το κέντρο φτάνει η εικόνα πάνω στο χώμα, με περιθώριο για ψηλά σπίτια και για το πιο ανοιχτό ζουμ
    const k = Math.min(1.45, Math.max(1, 1.25 / (W / H))) * .9 * 1.1, y = 18 * k, z = 13 * k, x = 9 * k, D = new T.Vector3(-x, .6 - y, -z).normalize(), R = new T.Vector3().crossVectors(D, new T.Vector3(0, 1, 0)).normalize(), U = new T.Vector3().crossVectors(R, D), t = Math.tan(18 * PI / 180); let m = 0;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const v = D.clone().addScaledVector(R, a * t * W / H).addScaledVector(U, b * t), s = y / Math.max(.15, -v.y); m = Math.max(m, hyp(x + v.x * s, z + v.z * s + 2)) }
    const c = moon.shadow.camera, e = clamp(Math.ceil(Math.min(m, 24) * .86 + 1.5), 13, 22); if (c.right === e) return; c.left = c.bottom = -e; c.right = c.top = e; c.updateProjectionMatrix() };
  fit9(); addEventListener('resize', fit9);
  // και ζωγραφίζει σκιά μόνο για ό,τι μπορεί να τη ρίξει μέσα στην εικόνα: η σφαίρα του σώματος, συρμένη ως το χώμα κατά τη φορά του φωτός
  { const F = new T.Frustum(), M = new T.Matrix4(), S0 = new T.Sphere(), D = new T.Vector3(), A = new T.Vector3(), base = moon.shadow.getFrustum.bind(moon.shadow), wrap = { intersectsObject(o) {
      const B = base(); if (!B.intersectsObject(o)) return false; if (o.isSkinnedMesh) return true; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); S0.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); const L = Math.max(0, S0.center.y + S0.radius - look.y + 3) / Math.max(.2, -D.y); A.copy(S0.center).addScaledVector(D, L); for (const q of F.planes) if (q.distanceToPoint(S0.center) < -S0.radius && q.distanceToPoint(A) < -S0.radius) return false; return true } };
    moon.shadow.getFrustum = () => { cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); D.copy(moon.target.position).sub(moon.position).normalize(); return wrap } }

  // ένα καρφί ή μια ραφή δεν φαίνεται στη σκιά: κάθε ακίνητο σχήμα έχει και χοντρό σχήμα 3,5 εκατοστών, μόνο για εκεί. Φτιάχνονται λίγα λίγα, στην οθόνη του τίτλου και μετά
  const SG9 = new WeakMap, Q9 = []; let CA9 = [], sc9 = 0;
  const coarse9 = (g, cell) => { const p = g.attributes.position, n = p.count, L = g.attributes.aL, K = g.attributes.aM; if (L && K) for (let i = 0; i < n; i += 3) if (K.getX(i) > 19.5) return null; /* φυλλωσιές: κρατούν το δικό τους σχήμα */ let A = p.array; if (L) { A = A.slice(); const C = g.attributes.aC; for (let i = 0; i < n; i++) { const z = L.getZ(i); if (z < -.2 && z > -.4) { A[i * 3] = C.getX(i); A[i * 3 + 1] = C.getY(i); A[i * 3 + 2] = C.getZ(i) } } } const ix = g.index, N = ix ? ix.count : n, H = new Map, pos = [], id = new Uint32Array(n), out = []; for (let i = 0; i < n; i++) { const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2], k = (Math.round(x / cell) + 32768) * 4294967296 + (Math.round(y / cell) + 32768 & 65535) * 65536 + (Math.round(z / cell) + 32768 & 65535); let j = H.get(k); if (j === undefined) { j = pos.length / 3; H.set(k, j); pos.push(x, y, z) } id[i] = j }
    for (let i = 0; i < N; i += 3) { if (L && L.getZ(ix ? ix.getX(i) : i) < -1.5) continue; const a = id[ix ? ix.getX(i) : i], b = id[ix ? ix.getX(i + 1) : i + 1], c = id[ix ? ix.getX(i + 2) : i + 2]; if (a !== b && b !== c && a !== c) out.push(a, b, c) } if (out.length > N * .8 && pos.length / 3 > n * .6) return null; const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(out); if (!g.boundingSphere) g.computeBoundingSphere(); o.boundingSphere = g.boundingSphere; return o };
  const scan9 = () => { CA9 = []; scene.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || m.customDepthMaterial && !m.geometry.attributes.aL || !m.castShadow && !m.userData.mat9 || Array.isArray(m.material)) return; const g = m.geometry, p = g.attributes.position; if (!p || p.isInterleavedBufferAttribute || p.usage !== T.StaticDrawUsage || (g.index ? g.index.count : p.count) < 900 || g.drawRange.count !== Infinity || g.groups.length) return; CA9.push(m); if (!SG9.has(g)) { SG9.set(g, null); Q9.push([g, .035 / Math.max(.2, m.isInstancedMesh ? 1 : m.getWorldScale(mvp).x), p.version]) } }) };
  { const old = tick; tick = (r, d) => { if (d !== false) { if ((sc9 -= r) < 0) { sc9 = 4; scan9() } const t = performance.now(); while (Q9.length && performance.now() - t < (run ? 1.5 : 8)) { const [g, c, v] = Q9.pop(); if (g.attributes.position.version === v) SG9.set(g, coarse9(g, c)) } } old(r, d) } }
  { const sm = renderer.shadowMap, old = sm.render; sm.render = function (...a) { if (!sm.needsUpdate && !sm.autoUpdate) return old.apply(this, a); const L = []; for (const m of CA9) { const g = m.geometry, o = m.visible && SG9.get(g); if (o && (gvU.value || !g.attributes.aL)) { L.push(m, g, m.customDepthMaterial); m.geometry = o; m.customDepthMaterial = undefined } } try { old.apply(this, a) } finally { for (let i = 0; i < L.length; i += 3) { L[i].geometry = L[i + 1]; L[i].customDepthMaterial = L[i + 2] } } } }

  /* ---------- λάμψη από μικρότερη εικόνα, εξομάλυνση ακμών ανάλογα με τη βαθμίδα ---------- */
  { const old = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => old(w * .6, h * .6); bloom.setSize(W * PR, H * PR) }
  const aa9 = () => { const n = tier < 5 ? 4 : 2; for (const r of [comp.renderTarget1, comp.renderTarget2]) if (r.samples !== n) { r.samples = n; r.dispose() } };
  { const old = tierSet; tierSet = k => { old(k); aa9() }; aa9() }

  /* ---------- το φύλλο με τα νούμερα πάνω από τη σκηνή υπάρχει μόνο όταν γράφει κάτι ---------- */
  let ink = 0; for (const k of ['fillText', 'fillRect', 'fill', 'stroke', 'drawImage']) cx[k] = function (...a) { ink = 30; return CanvasRenderingContext2D.prototype[k].apply(this, a) } /* όχι αντίγραφο: το glossa.js αλλάζει τη fillText αργότερα */
  { const old = overlay; overlay = dt => { ink--; old(dt); const v = ink > 0 ? '' : 'hidden'; if (ov.style.visibility !== v) ov.style.visibility = v } }
}

/* ---------- μετρητής καρέ: από την παύση, για να ξέρουμε τι βλέπει η κάθε συσκευή ---------- */
const FPS9 = { el: document.createElement('div'), t: 0, n: 0, on: 0 };
{ const e = FPS9.el; e.id = 'fps9'; e.hidden = true; document.body.append(e); const b = document.createElement('button'); b.className = 'btn q'; b.id = 'fpsB'; b.innerHTML = '<i class="g7"></i><span></span>'; const set = v => { FPS9.on = v; e.hidden = !v; b.lastElementChild.textContent = 'Μετρητής καρέ: ' + (v ? 'ναι' : 'όχι'); try { localStorage.setItem('haropalema_fps', v ? '1' : '') } catch (x) { } }; let v = 0; try { v = localStorage.getItem('haropalema_fps') ? 1 : 0 } catch (x) { } set(v); b.onclick = () => set(FPS9.on ? 0 : 1); const M = PM.querySelector('.menu'); M.insertBefore(b, M.querySelector('[data-a=home]'));
  const old = pace; pace = r => { old(r); if (!FPS9.on) return; FPS9.t += r; if (++FPS9.n < 15) return; const g = (perf.gpu.match(/Mali-\w+|Adreno[^0-9]*\d+|PowerVR[^,)]*|Apple \w+ ?\w*/) || [''])[0]; e.textContent = `${Math.round(FPS9.n / FPS9.t)} καρέ · εικόνα ${TIERS.length - tier}/${TIERS.length}${g ? ' · ' + g : ''}`; FPS9.t = FPS9.n = 0 } }

/* ---------- η κάμερα ανασαίνει ---------- */
// ίδια γωνία πάντα. Αλλάζει μόνο η απόσταση, το πολύ 8%, τόσο αργά που δεν τη βλέπεις να κινείται. Κοντά: κουβέντα, κίνδυνος, μονομαχία. Μακριά: πολλοί εχθροί, ανοιχτός τόπος
const DRA = { k: 1, v: 0, to: 1, now: 1, fight: 0 };
function mood9(dt) {
  if (!run || P.dead) return P.dead ? .94 : 1; if (place === 'prol' || cine && !cine.ritual) return 1; // ο πρόλογος και οι σκηνές του έχουν δικό τους κάδρο
  if (cine) return .94; if (talking) return .935;
  let n = 0, d = 99; for (const e of E) if (e.st !== 'dead') { const q = dist(e, P); if (q < 11) n++; if (q < d) d = q } DRA.fight = n ? Math.min(1, DRA.fight + dt * 1.2) : Math.max(0, DRA.fight - dt * .22);
  const low = S.hp && P.hp < S.hp * .3 ? .03 : 0; if (boss && boss.st !== 'dead' && dist(boss, P) < 16) return 1.02 - low;
  if (DRA.fight > .25) return (n >= 5 ? 1.07 : n >= 3 ? 1.035 : n === 2 ? .99 : .955) - low;
  const calm9 = inside() ? .955 : place === 'zygos' ? 1.04 : place === 'isles' ? .985 : place === 'pelada' ? .97 : 1.0; return calm9 - low + Math.sin(time * .17) * .008
}
function zoom9(dt) { if (calm) return 1; DRA.to = mood9(dt); const w = talking || cine ? 1.5 : DRA.fight > .25 ? 1.15 : .7; DRA.v += ((DRA.to - DRA.k) * w * w - 2 * w * DRA.v) * dt; DRA.v = clamp(DRA.v, -.026, .026); DRA.k = clamp(DRA.k + DRA.v * dt, .92, 1.08); return DRA.k }
const DL9 = new T.Vector3, zap9 = k => { DL9.set(look.x, look.y + .6, look.z); cam.position.sub(DL9).multiplyScalar(k).add(DL9); waterU.c.value.copy(cam.position) };
{ const old = world; world = (dt, rdt) => { old(dt, rdt); DRA.now = lerp(1, zoom9(rdt), camK); zap9(DRA.now); DRA.up = 1 } }
{ const old = tick; tick = (rdt, draw = true) => { DRA.up = 0; const d = draw && { f: 0 }; if (!d) { old(rdt, false); if (!DRA.up && run && talking) keep9(rdt); return } const r = comp.render; comp.render = (...a) => { if (!DRA.up && run && talking) keep9(Math.min(rdt, .05)); r.apply(comp, a) }; try { old(rdt, true) } finally { comp.render = r } } }
function keep9(dt) { const k = lerp(1, zoom9(dt), camK); if (DRA.now > 0) zap9(k / DRA.now); DRA.now = k } // σε κουβέντα ο κόσμος στέκεται, η κάμερα όμως πλησιάζει

trod7(); // town.js: όλα χτίστηκαν, γράφεται η φθορά γύρω από τα σπίτια
