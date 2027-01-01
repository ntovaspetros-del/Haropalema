/* Δύο γλώσσες. Το παιχνίδι γράφεται και σκέφτεται ΠΑΝΤΑ στα ελληνικά· τα αγγλικά μπαίνουν μόνο τη στιγμή που ένα κείμενο φτάνει στην οθόνη.
   Έτσι τα σωσίματα, τα ονόματα και οι συγκρίσεις μέσα στον κώδικα δεν αλλάζουν ποτέ.

   ΚΑΝΟΝΑΣ: κάθε νέο ή αλλαγμένο ελληνικό κείμενο θέλει και τη γραμμή του στο en.js: 'ελληνικό': 'αγγλικό'.
     #   στη θέση κάθε αριθμού.
     {}  στη θέση κάθε μεταβλητού κομματιού (μεταφράζεται κι αυτό μόνο του). Ίδια σειρά και στις δύο γλώσσες.
     Κείμενο με ετικέτες HTML: μία γραμμή για κάθε κομμάτι ανάμεσα στις ετικέτες.
   Έλεγχος πριν από κάθε ανέβασμα: node tools/leipei.js (λέει ποια κείμενα του κώδικα δεν έχουν αγγλικά).
   Ό,τι λείπει μένει ελληνικό και μαζεύεται στο GLOSSA.miss (γράψε στην κονσόλα: [...GLOSSA.miss]).

   ΓΛΩΣΣΑΡΙ: βρικόλακας vrykolakas · καλικάντζαρος kalikantzaros · κλέφτης klepht · ληστής bandit · Χάρος Charos · στοιχειό stoicheio · ντορβάς satchel
   φυσέκι cartridge · γρόσι grosi, grosia · καντήλι shrine lamp · διβάρι weir · πελάδα pelada, hut · γαΐτα lagoon boat · Σκάλα the Landing · χάνι inn
   Φιλική Εταιρεία Filiki Eteria, the Eteria · κειμήλιο heirloom · γιατρικό remedy · Ρούμελη Roumeli · Ζυγός Zygos · Άη-Συμιός Saint Symeon
   Κυρα- Kyra- · Μπάρμπα- Barba- · Στραβο-Λιάς One-Eyed Lias · κασέλι, σεντούκι chest · παλικάρι μου lad · παιδί μου my child
   ΥΦΟΣ: απλά, παλιά αγγλικά της Βρετανίας, σύντομες φράσεις, όχι σαιξπηρικά και όχι σημερινή αργκό. */
const GLOSSA = (() => {
  const KEYL = 'haropalema_lang', GR = /[\u0370-\u03ff\u1f00-\u1fff]/, W2 = /[\u0370-\u03ff\u1f00-\u1fff]{2}/, D = new Map(), PAT = [], cache = new Map(), miss = new Set(); let lang = 'el';
  try { if (localStorage.getItem(KEYL) === 'en') lang = 'en' } catch (e) { } if (typeof LG0 !== 'undefined') lang = LG0; // LG0: η επιλογή στο πρώτο άνοιγμα, από το index.html
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const k in EN) { const v = EN[k]; if (k.includes('{}')) PAT.push({ n: k.replace(/\{\}|#/g, '').length, v, r: new RegExp('^' + k.split(/(\{\}|#)/).map(p => p === '{}' ? '([\\s\\S]*?)' : p === '#' ? '(\\d+)' : esc(p)).join('') + '$'), h: k.match(/\{\}|#/g) }); else D.set(k, v) }
  PAT.sort((a, b) => b.n - a.n);
  const fill = (v, L) => { let i = 0; return v.replace(/\{\}|#/g, () => L[i++]) };
  // δίνει null όταν κάτι μένει αμετάφραστο, ώστε να μη βγει ποτέ μισή φράση
  function one0(s, deep) {
    if (!GR.test(s)) return s; const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), a = m[1], t = m[2], z = m[3]; let r = D.get(t); if (r !== undefined) return a + r + z;
    const N = t.match(/\d+/g); if (N && (r = D.get(t.replace(/\d+/g, '#'))) !== undefined) return a + fill(r, N) + z;
    if (deep > 6) return null;
    for (const p of PAT) { const q = t.match(p.r); if (!q) continue; const L = []; let ok = true; for (let i = 1; i < q.length && ok; i++) { const x = p.h[i - 1] === '#' ? q[i] : one(q[i], deep + 1); if (x === null) ok = false; else L.push(x) } if (ok) return a + fill(p.v, L) + z }
    const c = t.match(/^([^:\n]{2,24}:) (\S[\s\S]*)$/); if (c && (r = D.get(c[1])) !== undefined) { const x = one(c[2], deep + 1); if (x !== null) return a + r + ' ' + x + z } // «Μίλα: » + όνομα
    const n = t.match(/^([+\-]?[\d.,:]+)(\s*)(\S[\s\S]*)$/); if (n && (r = one(n[3], deep + 1)) !== null) return a + n[1] + n[2] + r + z;
    for (let i = t.indexOf(' '); i > 0; i = t.indexOf(' ', i + 1)) { const x = D.get(t.slice(0, i)), y = D.get(t.slice(i + 1)); if (x !== undefined && y !== undefined && /^(of |the )/.test(y)) return a + x + ' ' + y + z } // «Γιαταγάνι» + «του Λύκου»
    if (/[^.]\.$/.test(t) && (r = one(t.slice(0, -1), deep + 1)) !== null) return a + r + '.' + z;
    // κείμενο που ο κώδικας το ένωσε από έτοιμα κομμάτια: παράγραφοι, προτάσεις, «ετικέτα: τιμή», λίστες
    for (const g of ['\n\n', '. ', ': ', ', ']) for (let i = t.indexOf(g); i > 0; i = t.indexOf(g, i + 1)) { const k = g === '. ' ? 1 : 0, x = one(t.slice(0, i + k), deep + 1); if (x === null) continue; const y = one(t.slice(i + g.length), deep + 1); if (y !== null) return a + x + (k ? ' ' : g) + y + z }
    return null
  }
  const memo = new Map(), one = (s, d) => { const k = d + '|' + s; let r = memo.get(k); if (r === undefined) { r = one0(s, d); if (memo.size > 20000) memo.clear(); memo.set(k, r) } return r };
  function T(s) { if (lang === 'el' || typeof s !== 'string' || !W2.test(s)) return s; let r = cache.get(s); if (r === undefined) { r = one(s, 0); if (r === null) { miss.add(s.trim()); r = s } if (cache.size > 6000) cache.clear(); cache.set(s, r) } return r }

  /* ---------- η σελίδα ---------- */
  const seen = new WeakMap(), ATT = ['title', 'aria-label', 'alt'];
  const own = e => !!(e && e.closest('[data-l]')); // κουμπιά γλώσσας: μένουν όπως είναι
  const node = n => { if (own(n.parentElement)) return; const p = seen.get(n); if (p && p.o === n.data) return; const o = T(n.data); if (o !== n.data) { seen.set(n, { s: n.data, o }); n.data = o } else if (p) seen.delete(n) };
  const attr = (e, k) => { const v = e.getAttribute(k); if (!v || own(e)) return; const m = seen.get(e) || {}; if (m[k] && m[k].o === v) return; const o = T(v); if (o !== v) { m[k] = { s: v, o }; seen.set(e, m); e.setAttribute(k, o) } };
  const walk = (r, f, g) => { if (r.nodeType === 3) return f(r); if (r.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(r.tagName)) return; const w = document.createTreeWalker(r, 5); for (let n = r; n; n = w.nextNode()) if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) f(n) } else for (const k of ATT) if (n.hasAttribute(k)) g(n, k) };
  const OB = new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(n => walk(n, node, attr)); else if (m.type === 'characterData') node(m.target); else attr(m.target, m.attributeName) });
  const src = n => { const p = seen.get(n); return p && p.o === n.data ? p.s : n.data };
  function put() {
    OB.disconnect(); document.documentElement.lang = lang; document.title = lang === 'en' ? 'Haropalema' : 'Χαροπάλεμα'; cache.clear();
    walk(document.body, n => { const p = seen.get(n); if (p && p.o === n.data) n.data = p.s; seen.delete(n) }, (e, k) => { const m = seen.get(e); if (m && m[k] && m[k].o === e.getAttribute(k)) { e.setAttribute(k, m[k].s); delete m[k] } });
    AFI0.forEach((q, i) => { q[2] = T(AFI[i]) });
    if (lang === 'en') { walk(document.body, node, attr); OB.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATT }) }
    for (const b of BT) if (b.id === 'lgT') for (const q of b.children) q.setAttribute('aria-pressed', q.dataset.g === lang); else { b.lastElementChild.textContent = lang === 'en' ? 'Ελληνικά' : 'English'; b.lang = lang === 'en' ? 'el' : 'en' }
  }

  /* ---------- όσα δεν περνούν ολόκληρα από τη σελίδα: γράμμα γράμμα, ή ζωγραφισμένα ---------- */
  const AFI = AFI0.map(q => q[2]);
  { const old = write7; write7 = (el, t) => old(el, T(String(t))) }
  { const old = whis0; whis0 = (s, t, ...a) => old(s, T(t), ...a) }
  for (const k of ['fillText', 'strokeText', 'measureText']) { const P2 = CanvasRenderingContext2D.prototype, old = P2[k]; P2[k] = function (t, ...a) { return old.call(this, lang === 'en' && this.canvas && (this.canvas.id === 'map' || this.canvas.id === 'ov') ? T(String(t)) : t, ...a) } } // οι ταμπέλες του κόσμου μένουν ελληνικές
  { const e = document.getElementById('place'), d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); Object.defineProperty(e, 'textContent', { configurable: true, get() { return [...this.childNodes].map(src).join('') }, set(v) { d.set.call(this, v) } }) } // το σώσιμο γράφει τον τόπο στα ελληνικά

  /* ---------- κουμπιά ---------- */
  const BT = [], mk = id => { const b = document.createElement('button'); b.className = 'btn q'; b.id = id; b.dataset.l = ''; b.innerHTML = '<i class="g7"></i><span></span>'; b.onclick = () => set(lang === 'en' ? 'el' : 'en'); BT.push(b); return b };
  { const d = document.createElement('div'); d.id = 'lgT'; d.dataset.l = ''; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Γλώσσα. Language'); d.innerHTML = '<button class="btn q" data-g="el" lang="el">Ελληνικά</button><button class="btn q" data-g="en" lang="en">English</button>'; d.onclick = e => { const q = e.target.closest('[data-g]'); if (q && q.dataset.g !== lang) set(q.dataset.g) }; BT.push(d); document.getElementById('title').append(d) }
  { const M = PM.querySelector('.menu'); M.insertBefore(mk('lgP'), M.querySelector('[data-a=home]')) }
  const st = document.createElement('style'); st.textContent = '#lgT{position:absolute;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));display:flex;gap:6px}#lgT .btn{min-height:44px;padding:8px 16px;color:var(--ink-2)}#lgT .btn[aria-pressed=true]{color:var(--ivory);box-shadow:inset 0 -2px 0 var(--brass,#a88a4e)}#pm #lgP .g7{--i:var(--i-journal)}html[lang=en] #jr .pg p.last::before{content:"Latest. "}'; document.head.append(st);
  function set(l) { if (l !== 'en') l = 'el'; lang = l; try { localStorage.setItem(KEYL, l) } catch (e) { } put(); if (!PM.hidden) { pmText(); if (lang === 'en') walk(PM, node, attr) } }
  put(); return { T, miss, set, get lang() { return lang } }
})();
