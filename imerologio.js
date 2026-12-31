// Ημερολόγιο: τι έγινε ως εδώ, τι μένει, ποιους γνώρισες. Γεμίζει μόνο του από την πρόοδο και δεν δείχνει τίποτα που δεν έχει γίνει ακόμα.
// Νέο κεφάλαιο: μια γραμμή στο ISTO (ίδιο γράμμα με το MILE του sosimo.js), μία στο ERGA, και όποιος νέος στο PROS.
const lit7 = () => lit.slice(1).filter(Boolean).length, kant7 = () => FILO.kantilia || lit7() > 2;
/* ---------- η ιστορία ---------- */
const ISTO = { // κεφάλαιο, κείμενο
  d: [0, () => 'Τη νύχτα έβγαιναν πράσινα φώτα στο παρατημένο διβάρι. Εκεί περίμενε ο Πνιγμένος Διβαράς, και τον νίκησα.' + (Q1 > 5 ? ' Ο Μπάρμπα-Λάμπρος μού άφησε το φυλαχτό του.' : '')],
  g: [0, () => 'Κάτω από τις αποθήκες άλατος ο Σίμος ο Γραμματικός, πεθαμένος δεκατρία χρόνια, έγραφε ονόματα ζωντανών. Τον σταμάτησα και η πένα σώπασε.'],
  l: [0, () => 'Στην αποθήκη της Σκάλας είχαν φωλιάσει ποντικοί με την Ποντικομάνα τους. Βρήκα το κασέλι με τα γιατρικά της Κυρα-Λένης.'],
  k: [0, () => 'Άναψα ξανά τα τρία καντήλια στα νησάκια. Άνοιξε η εκκλησία της λιμνοθάλασσας.'],
  o: [1, () => 'Ο Ιωάννης Παπαρρηγόπουλος με όρκισε στη Φιλική Εταιρεία, μέσα στην εκκλησία.'],
  p: [1, () => ZYG.desp === 2 ? 'Στους πρόποδες του Ζυγού ληστές έστησαν ενέδρα στη Δέσπω. Πρόλαβα και τη γλίτωσα. Μου χάρισε το φυλαχτό της.' : 'Στους πρόποδες του Ζυγού ληστές έστησαν ενέδρα στη Δέσπω. Δεν πρόλαβα να τη σώσω.'],
  m: [1, () => 'Βρήκα τη στάνη του Μήτρου. Εκεί χτύπησαν τον Νικόλα. Ένας από τους ληστές έφαγε βόλι από κοντά και συνέχισε να περπατά.'],
  e: [1, () => 'Ο Στραβο-Λιάς, που ρήμαζε τον δρόμο του Ζυγού, έπεσε μέσα στο λημέρι του.'],
  t: [1, () => 'Στο κοιμητήρι πίσω από το παλιό ξωκλήσι κάποιος είχε ανοίξει τους τάφους. Οι νεκροί σηκώθηκαν και τους ξαναέριξα.'],
  n: [1, () => 'Βρήκα τον Νικόλα ζωντανό στη σπηλιά. Πήρα το γράμμα κάτω από την πέτρα και το έκαψα.'],
  r: [2, () => 'Ο Παπαρρηγόπουλος κατάλαβε πού διαρρέουν τα μυστικά: οι πεθαμένοι γυρίζουν και θυμούνται όσα ήξεραν. Μου ζήτησε να δω τον τάφο του Αντρέα του ράφτη.']
};
/* ---------- αποστολές: τίτλος, αν φαίνεται, αν τελείωσε, βήματα [κείμενο, έγινε] ---------- */
const ERGA = [
  ['Τα τρία καντήλια', () => 1, kant7, () => [[`Άναψε τα καντήλια στα νησάκια: ${kant7() ? 3 : lit7()} από 3`, kant7()]]],
  ['Τα φώτα στο διβάρι', () => Q1 > 0, () => Q1 > 5, () => [['Μίλα με τον βαρκάρη στη Σκάλα', Q1 > 1], ['Πέρνα νύχτα στην πελάδα και νίκησε τον Πνιγμένο Διβαρά', Q1 > 4], ['Πες στον Μπάρμπα-Λάμπρο τι βρήκες', Q1 > 5]]],
  ['Τα γιατρικά της Κυρα-Λένης', () => Q3 > 0, () => Q3 > 3, () => [['Βρες το κασέλι στην αποθήκη της Σκάλας', Q3 > 2], ['Δώσε το κασέλι στην Κυρα-Λένη, στο παζάρι', Q3 > 3]]],
  ['Το τεφτέρι των πεθαμένων', () => Q2 > 0, () => Q2 > 3, () => [['Ρώτα τον Μπάρμπα-Λάμπρο για την πένα', Q2 > 1], ['Σταμάτησε όποιον γράφει κάτω από τις αποθήκες άλατος', Q2 > 2], ['Γύρνα στον Μπάρμπα-Λάμπρο', Q2 > 3]]],
  ['Χαρτί για φυσέκια', () => KHS.xarti > 0, () => KHS.xarti > 2, () => [['Ζήτα παλιό χαρτί από τον Λάμπρο, στην Παλαμαϊκή Σχολή', KHS.xarti > 1], ['Πήγαινε το χαρτί στον Καψάλη, στην μπαρουταποθήκη', KHS.xarti > 2]]],
  ['Ο άνδρας με την κάπα', () => kant7(), () => FILO.filikiMember, () => [['Μίλα με τον άγνωστο στην εκκλησία της λιμνοθάλασσας', FILO.paparrigopoulosMet || FILO.filikiMember], ['Δώσε τον όρκο', FILO.filikiMember]]],
  ['Ο χαμένος αγγελιοφόρος', () => ZYG.st > 0, () => ZYG.st > 9, () => [['Βρες τη στάνη του Μήτρου στον Ζυγό', ZYG.st > 1], ['Ψάξε το παλιό ξωκλήσι και τους τάφους του', ZYG.st > 4], ['Βρες τη σπηλιά του Νικόλα', ZYG.st > 5], ['Κάψε το γράμμα', ZYG.st > 7], ['Δώσε αναφορά στον Παπαρρηγόπουλο', ZYG.st > 9]]],
  ['Ο Στραβο-Λιάς', () => KHS.makris > 2 || ZYG.mak || ZYG.lias, () => ZYG.lias > 1, () => [['Ρίξε τον στο λημέρι του, αριστερά από τη μεγάλη βελανιδιά', ZYG.lias > 0], ['Πάρε την αμοιβή από τον Μακρή, στο χάνι', ZYG.lias > 1]]],
  ['Επικήρυξη', () => BNTY[ZYG.bn], () => 0, () => { const b = BNTY[ZYG.bn]; return [[`${b.t}: ${Math.min(ZYG.bc, b.n)} από ${b.n}`, ZYG.bc >= b.n], ['Πάρε την αμοιβή από τον πίνακα στο χάνι', 0]] }],
  ['Οι ανοιγμένοι τάφοι', () => ZYG.gr, () => 0, () => [['Δες τον τάφο του Αντρέα του ράφτη. Συνεχίζεται σε επόμενο κεφάλαιο', 0]]]
];
/* ---------- πρόσωπα ---------- */
const PROS = [
  ['Μπάρμπα-Λάμπρος', () => Q1 > 0 || Q2 > 1, () => 'Ο χανιτζής. ' + (Q2 > 3 ? 'Φαΐ και κρασί μού τα κερνά από τότε που σώπασε η πένα.' : 'Ξέρει τι λέει ο κόσμος και τι φοβάται.')],
  ['Νικολός', () => Q1 > 1 || lit7() > 0 && place !== 'isles', () => 'Ο βαρκάρης. Με περνά στα νησάκια και πίσω.'],
  ['Κυρα-Λένη', () => Q3 > 0, () => 'Γιάτρισσα στο παζάρι. ' + (Q3 > 3 ? 'Πουλά γιατρικά για τον δρόμο.' : 'Περιμένει το κασέλι της.')],
  ['Σίμος ο Γραμματικός', () => Q2 > 1, () => Q2 > 2 ? 'Έγραφε στο τεφτέρι του δεκατρία χρόνια μετά τον θάνατό του. Ησύχασε.' : 'Κρατούσε τα κατάστιχα της πόλης. Πέθανε πριν δεκατρία χρόνια, μα η πένα του ακούγεται ακόμα.'],
  ['Δημήτριος Μακρής', () => KHS.makris > 0 || ZYG.mak, () => 'Καπετάνιος. Μένει στο χάνι και πληρώνει τις επικηρύξεις.'],
  ['Χρήστος Καψάλης', () => KHS.kaps || KHS.xarti > 0, () => 'Φυλά το μπαρούτι της πόλης.' + (KHS.xarti > 2 ? ' Μου έδωσε την παλάσκα του πατέρα του.' : '')],
  ['Ιωάννης Παπαρρηγόπουλος', () => FILO.paparrigopoulosMet || FILO.filikiMember, () => FILO.filikiMember ? 'Της Φιλικής Εταιρείας. Αυτός με όρκισε και αυτός με στέλνει.' : 'Ο άνδρας με την κάπα, στην εκκλησία της λιμνοθάλασσας.'],
  ['Νικόλας', () => ZYG.st > 0, () => 'Αγγελιοφόρος της Εταιρείας. ' + (ZYG.st > 8 ? 'Λαβωμένος, μα γύρισε ζωντανός.' : ZYG.st > 5 ? 'Τον βρήκα λαβωμένο στη σπηλιά.' : 'Χάθηκε στον Ζυγό με ένα γράμμα.')],
  ['Μήτρος', () => ZYG.st > 1, () => 'Τσοπάνης στον Ζυγό. Είδε ποιοι χτύπησαν τον Νικόλα.'],
  ['Δέσπω', () => ZYG.desp > 1, () => ZYG.desp === 2 ? 'Τη γλίτωσα από την ενέδρα. Φορώ το φυλαχτό της.' : 'Έπεσε στην ενέδρα, στους πρόποδες.'],
  ['Στραβο-Λιάς', () => KHS.makris > 2 || ZYG.mak || ZYG.lias, () => ZYG.lias ? 'Αρχιληστής του Ζυγού. Νεκρός.' : 'Αρχιληστής του Ζυγού. Από το ζερβί μάτι δε βλέπει.'],
  ['Αντρέας ο ράφτης', () => ZYG.st > 9, () => 'Θάφτηκε στο Μισολόγγι, κι όμως τον είδαν στον Ζυγό.']
];
/* ---------- παράθυρο ---------- */
{ const s = document.createElement('style'); s.textContent = `
#jr{z-index:31;place-items:start center}#jr .box{width:min(720px,100%);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden}#jr h2{font-size:30px}#jr .now{margin:12px 0 0;padding:11px 15px;background:#7e1a2244;border-left:3px solid #d9a94a;font-size:18px;line-height:1.35}#jr .now small{display:block;color:#cfae6c;font-size:14px;font-weight:700;letter-spacing:.03em}
#jr .tabs{display:flex;gap:6px;margin:14px 0 0;border-bottom:1px solid #5f573e}#jr .tabs button{padding:9px 14px;min-height:44px;font-size:17px;color:#cdc3aa;border-radius:3px 3px 0 0}#jr .tabs button[aria-selected=true]{background:#26302d;color:#f3e2b4;box-shadow:inset 0 -2px #d9a94a}
#jr .pg{overflow:auto;padding:4px 4px 8px 0;touch-action:pan-y;font-size:18px;line-height:1.45;flex:1 1 auto;min-height:0}#jr .pg h3{font-size:21px;margin:18px 0 4px;color:#f3e2b4}#jr .pg h3 small{font:700 14px 'Alegreya Sans',sans-serif;color:#cfae6c;display:block}#jr .pg p{margin:7px 0;max-width:38em}#jr .pg p.last{color:#fff4d8}#jr .pg p.last::before{content:"Τελευταίο. ";color:#d9a94a;font-weight:700}
#jr ul{list-style:none;margin:4px 0 0;padding:0}#jr li{padding:3px 0 3px 27px;position:relative}#jr li::before{content:"";position:absolute;left:3px;top:10px;width:11px;height:11px;box-shadow:0 0 0 1.5px #d9a94a;border-radius:2px}#jr li.ok{color:#a59d88}#jr li.ok::before{box-shadow:none;content:"✓";top:2px;left:2px;color:#8fc77a;font-weight:700}#jr .fin{color:#a59d88}#jr dl{margin:6px 0 0}#jr dt{color:#cfae6c;font-weight:700;margin-top:11px}#jr dd{margin:0}
#jr details{border-bottom:1px solid #39382b;padding:9px 0}#jr summary{cursor:pointer;min-height:28px;color:#f3e2b4}#jr details p{white-space:pre-line;color:#d5cbb4}
#bJour{position:relative;display:grid;place-items:center}#bJour.new7::after{content:"";position:absolute;right:-3px;top:-3px;width:11px;height:11px;border-radius:50%;background:#f2b84c;box-shadow:0 0 0 2px #101b19}
@media(max-width:700px){#jr{padding:10px}#jr .box{padding:14px;max-height:calc(100dvh - 20px)}#jr h2{font-size:25px}#jr .tabs{gap:2px}#jr .tabs button{padding:8px 5px;font-size:15.5px;flex:1 1 auto}#jr .pg{font-size:17px}#tr #bJour{min-width:40px;padding:0 7px}#tr button{padding:0 7px}}`; document.head.append(s) }
const JR = el7('jr', '<div class="box"><div class="top"><h2>Ημερολόγιο</h2><button class="btn q" id="jrX">Κλείσιμο</button></div><div class="now"></div><div class="tabs" role="tablist"></div><div class="pg"></div></div>'); let jrTab = 'story', jrBack = null;
const jrIn = () => { const s = { Q1, Q2, Q3, lit, fil: FILO, zyg: ZYG }, L = [...MS7].filter(k => ISTO[k]); for (const m of MILE) if (ISTO[m.k] && m.on(s) && !L.includes(m.k)) L.push(m.k); return L.filter(k => MILE.find(m => m.k === k).on(s)) };
const jrSig = () => jrIn().join('') + ERGA.map(q => q[1]() ? (q[2]() ? 'x' : q[3]().filter(s => s[1]).length) : '-').join('') + PROS.filter(p => p[1]()).length + (ZYG.lore || '').length + (FILO.tp || '').length + (ZYG.pougki ? 1 : 0);
// με δυο λόγια: τι γίνεται ως τώρα, για όποιον έχασε το νήμα
const sofar7 = () => { const F = FILO, z = ZYG.st;
  if (F.dx > 5) return 'Κάποιος στην Πάτρα πληρώνει για να ξεθάβουν τους πεθαμένους μας και να τους ρωτούν ποιος κουβαλάει τα κρυφά γράμματα της Εταιρείας. Τη δεξαμενή όπου τους ρωτούσαν την έκλεισα. Μένει να μάθουμε ποιος είναι αυτός στην Πάτρα.';
  if (F.dx > 3) return 'Στη δεξαμενή κάτω από το Παλιόκαστρο ρωτούσαν τους πεθαμένους. Έτσι έμαθαν για τον Νικόλα και το γράμμα. Όσα έμαθαν τα έστελναν σε κάποιον στην Πάτρα.';
  if (F.vs > 3) return 'Ξεθάβουν πεθαμένους και τους κρατούν στο αλάτι για να μη λιώσουν. Τους ρωτούν κάπου κάτω από το Παλιόκαστρο όσα ήξεραν όταν ζούσαν, και στέλνουν τις απαντήσεις στην Πάτρα. Πρέπει να βρω το μέρος όπου τους ρωτούν.';
  if (F.vs > 0) return 'Κάποιος πληρώνει δέκα γρόσια για κάθε πεθαμένο που ξεθάβουν. Το χαρτί που το λέει γράφτηκε με θαλασσινό νερό, άρα μάλλον στο Βασιλάδι. Πάω να δω ποιος το έγραψε.';
  if (z > 8) return 'Οι πεθαμένοι γυρίζουν και θυμούνται όσα ήξεραν. Ο Αντρέας ο ράφτης, πεθαμένος, είπε στους ληστές πού έκρυβε το γράμμα ο Νικόλας. Έτσι χάνονται τα μυστικά της Φιλικής Εταιρείας.';
  if (z > 0) return 'Ο Νικόλας, που κουβαλούσε ένα κρυφό γράμμα της Φιλικής Εταιρείας, χάθηκε στον Ζυγό. Πρέπει να τον βρω και να κάψω το γράμμα, πριν το πάρουν οι Τούρκοι.';
  if (F.filikiMember) return 'Μπήκα στη Φιλική Εταιρεία, που ετοιμάζει κρυφά τον ξεσηκωμό. Οι άνθρωποι του πασά ανοίγουν τάφους και σηκώνουν τους πεθαμένους, για να μην τολμά κανείς να κυκλοφορήσει τη νύχτα.';
  return 'Στα νησάκια έσβησαν τρία καντήλια, κι από τότε βγαίνουν πεθαμένοι. Αν τα ανάψω, θα ησυχάσουν.' };
const PAGES = {
  story: ['Ιστορία', () => { return `<h3>Με δυο λόγια</h3><p>${sofar7()}</p>` + story7() }],
};
const story7 = () => { const L = jrIn(), end = L[L.length - 1], s = pack7(); return CHAP.map((c, i) => { if (!c[2](s)) return ''; const K = L.filter(k => ISTO[k][0] === i); return `<h3><small>${c[0]}</small>${c[1]}</h3>${i ? '' : `<p>Έφτασα ξένος στο Μισολόγγι, το 1819. Τα καντήλια στα νησάκια είχαν σβήσει, κι από τότε οι νεκροί δεν ησυχάζουν.</p>`}${K.map(k => `<p${k === end ? ' class="last"' : ''}>${esc7(ISTO[k][1]())}</p>`).join('')}` }).join('') };
Object.assign(PAGES, {
  quests: ['Αποστολές', () => { const V = ERGA.filter(q => q[1]()), on = V.filter(q => !q[2]()), off = V.filter(q => q[2]()); return (on.map(q => { const st = q[3](), n = st.findIndex(s => !s[1]); return `<h3>${q[0]}</h3><ul>${st.filter((s, i) => i <= n).map(s => `<li${s[1] ? ' class="ok"' : ''}>${esc7(s[0])}</li>`).join('')}</ul>` }).join('') || '<p>Καμία ανοιχτή αποστολή. Ρώτα στο χάνι και στο παζάρι.</p>') + (off.length ? `<h3>Τελείωσαν</h3><ul>${off.map(q => `<li class="ok">${q[0]}</li>`).join('')}</ul>` : '') }],
  people: ['Πρόσωπα', () => { const L = PROS.filter(p => p[1]()); return L.length ? `<dl>${L.map(p => `<dt>${p[0]}</dt><dd>${esc7(p[2]())}</dd>`).join('')}</dl>` : '<p>Δεν γνώρισα κανέναν ακόμα.</p>' }],
  notes: ['Γραφτά', () => { const L = [...DIARY.filter(d => !d.list && d.on()).map(d => [d.t, d.x()]), ...Object.keys(LORE).filter(k => (ZYG.lore || '').includes(k)).map(k => [LORE[k][1], LORE[k][3]])]; return L.length ? L.map(([t, x]) => `<details><summary>${esc7(t)}</summary><p>${esc7(x)}</p></details>`).join('') : '<p>Ό,τι χαρτί ή επιγραφή διαβάσεις στον Ζυγό μένει εδώ.</p>' }]
});
function jrDraw() {
  const Tb = JR.querySelector('.tabs'), pg = JR.querySelector('.pg'), g = questTarget && $('#goal').textContent; JR.querySelector('.now').innerHTML = `<small>Τώρα, ${esc7($('#place').textContent)}</small>${esc7(g || '')}`;
  Tb.innerHTML = Object.entries(PAGES).map(([k, p]) => `<button role="tab" data-k="${k}" aria-selected="${k === jrTab}">${p[0]}</button>`).join(''); pg.innerHTML = PAGES[jrTab][1](); pg.scrollTop = 0; if (jrTab === 'story') { const l = pg.querySelector('.last'); if (l) pg.scrollTop = Math.max(0, l.offsetTop - pg.offsetTop - pg.clientHeight + l.offsetHeight + 24) }
}
function jour(back) { if (!run || P.dead || cine || going || talking || !JR.hidden || (paused && !back)) return; jrBack = back || null; paused = true; mouse.down = mouse.right = false; hitHold = false; goal(); JR.hidden = false; FILO.jr = jrSig(); $('#bJour').classList.remove('new7'); $('#toast').classList.remove('on'); jrDraw(); $('#jrX').focus({ preventScroll: true }) }
function jrClose() { JR.hidden = true; const f = jrBack; jrBack = null; if (f) return f(); paused = false; for (const k in key) key[k] = false }
JR.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === JR || (b && b.id === 'jrX')) return jrClose(); if (b && b.dataset.k) { jrTab = b.dataset.k; jrDraw(); JR.querySelector('[aria-selected=true]').focus({ preventScroll: true }) } });
$('#bJour').onclick = e => { e.currentTarget.blur(); jour() };
addEventListener('keydown', e => { if (!run || e.repeat) return; if (!JR.hidden) { if (e.code === 'Escape' || e.code === 'KeyJ') { jrClose(); e.preventDefault() } else if (['ArrowLeft', 'ArrowRight'].includes(e.code)) { const K = Object.keys(PAGES); jrTab = K[(K.indexOf(jrTab) + (e.code === 'ArrowRight' ? 1 : K.length - 1)) % K.length]; jrDraw(); e.preventDefault() } if (e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') e.stopImmediatePropagation(); else e.stopPropagation(); return } if (e.code === 'KeyJ' && !paused) { jour(); e.stopImmediatePropagation() } }, true);
// από την παύση και από τον ντορβά
{ const b = document.createElement('button'); b.className = 'btn q'; b.textContent = 'Ημερολόγιο'; PM.querySelector('.menu button').after(b); b.onclick = e => { e.stopPropagation(); PM.hidden = true; jour(() => { PM.hidden = false; pmText() }) } }
{ $('#dbtn').onclick = e => { e.stopPropagation(); inv(false); jour() }; const old = ui.bag; ui.bag = () => { old(); $('#dbtn').hidden = false } }
// κουκκίδα όταν γράφτηκε κάτι νέο
let jrT = 0; { const old = tick; tick = (rdt, draw) => { old(rdt, draw); if (run && !paused && (jrT -= rdt) < 0) { jrT = .7; const s = jrSig(); if (FILO.jr === undefined || FILO.jr === 0) FILO.jr = s; $('#bJour').classList.toggle('new7', FILO.jr !== s) } } }
