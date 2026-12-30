// Ο ντορβάς: αυτόματο αρμάτωμα, κειμήλια, μαζικό πέταμα. Οι έμποροι που αποχαιρετούν. Τα ιερά κειμήλια και από πού έρχονται.
/* ---------- κειμήλια: ούτε πετιούνται ούτε πουλιούνται ---------- */
const KEIM = ['Το γιαταγάνι του πατέρα', 'Το Φυλαχτό του Διβαρά', 'Η Πέννα του Σχολάρχη'], isKeim = i => !!i && (!!i.kei || KEIM.includes(i.name));
const PATER = () => ({ slot: 'blade', rar: 0, lv: 1, af: [['dmg', 2]], name: 'Το γιαταγάνι του πατέρα', power: '', txt: '' });
/* ---------- αρμάτωμα με έναν τρόπο. Βάρη ανά χαρακτηριστικό, pw: πόσο μετρά κάθε θρυλική δύναμη ---------- */
const TROP = {
  epi: { n: 'Επίθεση', s: 'ζημιά, καίρια, ταχύτητα', w: { dmg: 1.7, crit: 1.4, as: 1.5, gun: 1, loh: .4, ms: .4, pow: .6, hp: .2 }, pw: { wave: 8, tri: 7, burst: 8, trail: 5 } },
  amy: { n: 'Άμυνα', s: 'ζωή και αντοχή', w: { hp: 2, loh: 1.7, ms: .9, dmg: .45, crit: .3, as: .5, gun: .3, pow: .4 }, pw: { divari: 7, trail: 4, burst: 3, wave: 3, tri: 3 } },
  iso: { n: 'Ισορροπία', s: 'λίγο απ’ όλα', w: { dmg: 1.15, hp: 1.15, crit: 1, as: 1, gun: .8, loh: 1, ms: .8, pow: .7 }, pw: { wave: 6, tri: 5, burst: 6, trail: 5, divari: 4 } }
};
const axia = (i, t) => i ? i.af.reduce((s, a) => s + a[1] / AF[a[0]][1] * (t.w[a[0]] || 0), 0) + (t.pw[i.power] || 0) : -1;
function armatose(k) {
  const t = TROP[k], b = { d: S.dmg, h: S.hp, c: S.crit, a: S.as }; let n = 0; for (const s of Object.keys(SLOT)) { const best = P.bag.filter(i => i.slot === s).sort((x, y) => axia(y, t) - axia(x, t))[0]; if (!best || axia(best, t) <= axia(P.eq[s], t) + .01) continue; const o = P.eq[s], at7 = P.bag.indexOf(best); P.eq[s] = best; o ? P.bag[at7] = o : P.bag.splice(at7, 1); n++ }
  stats(); const D = (x, y, u = '') => Math.round(x) === Math.round(y) ? '' : `${Math.round(x)}${u} → <b>${Math.round(y)}${u}</b>`, L = [['ζημιά', D(b.d, S.dmg)], ['ζωή', D(b.h, S.hp)], ['καίριο', D(b.c, S.crit, '%')], ['ταχύτητα', D((b.a - 1) * 100, (S.as - 1) * 100, '%')]].filter(q => q[1]); ui.sel = null; sel7 = null; if (n) sfx.get(); save(); ui.bag();
  $('#det').innerHTML = n ? `<h3>${t.n}</h3><p>${n === 1 ? 'Άλλαξε ένα κομμάτι.' : `Άλλαξαν ${n} κομμάτια.`}</p><ul>${L.map(q => `<li>${q[0]} ${q[1]}</li>`).join('')}</ul>` : `<h3>${t.n}</h3><p>Φοράς ήδη ό,τι καλύτερο έχεις.</p>`
}
/* ---------- παράθυρο ---------- */
let sel7 = null, sure7 = 0; // sel7: Set όταν διαλέγεις πολλά
{
  const st = document.createElement('style'); st.textContent = `
#arm{margin:0 0 14px}#arm>span{display:block;color:#cfae6c;font-weight:700;margin-bottom:6px}#arm div{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}#arm button{padding:8px 6px;min-height:52px;background:#101b19;box-shadow:0 0 0 1px #77694a;border-radius:3px;font-size:17px;line-height:1.15;color:var(--ink)}#arm button small{display:block;color:var(--dim);font-size:13px;margin-top:2px}#arm button:hover,#arm button:focus-visible{box-shadow:0 0 0 2px #d9a94a}
#many{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 9px}#many button{padding:9px 14px;min-height:44px;background:#101b19;box-shadow:0 0 0 1px #5f573e;border-radius:3px;font-size:16px}#many button.go{font-family:inherit;background:#7e1a22;box-shadow:0 0 0 1px #c8564a;color:#fbeedb}#many button:disabled{opacity:.45}
.bag button.mk{box-shadow:0 0 0 3px #d2483c}.bag button.mk::after{content:"✓";position:absolute;left:4px;top:0;color:#ffb0a4;font-size:18px;font-weight:800}.bag.many button.kei{opacity:.4}.bag button.kei i.kk{position:absolute;left:3px;bottom:1px;width:15px;height:15px}.bag button i.kk svg{width:15px;height:15px;position:static;display:block}
#sure .box{width:min(430px,100%)}#sure p{font-size:18px;line-height:1.45;color:#ded3ba;margin:12px 0 20px}#sure .row{display:flex;gap:10px;flex-wrap:wrap}#sure{z-index:20}
#fade{white-space:pre-line}@media(max-width:700px){#arm button small{font-size:12px}}`; document.head.append(st);
  const a = document.createElement('div'); a.id = 'arm'; a.innerHTML = `<span>Αρματώσου μόνος σου</span><div>${Object.entries(TROP).map(([k, t]) => `<button data-arm="${k}">${t.n}<small>${t.s}</small></button>`).join('')}</div>`; $('#eq').before(a); const m = document.createElement('div'); m.id = 'many'; $('#bag').before(m);
  const q = document.createElement('div'); q.id = 'sure'; q.className = 'veil'; q.hidden = true; q.setAttribute('role', 'alertdialog'); q.innerHTML = '<div class="box"><h2>Είσαι σίγουρος;</h2><p></p><div class="row"><button class="btn" data-y="1">Πέτα τα</button><button class="btn q" data-y="0">Όχι, κράτα τα</button></div></div>'; document.body.append(q);
}
const KEIC = '<i class="kk"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#7e1a22" stroke="#e2c48a" stroke-width="1.6"/><path d="M8 4.500v7M5.500 7h5" stroke="#f3dca6" stroke-width="1.500"/></svg></i>'.replace('M8 4.500v7M5.500 7h5', 'M5 8.200l2.200 2.300L11.200 5.800');
{ const old = ui.bag; ui.bag = () => {
  old(); if ($('#inv').hidden) { sel7 = null; return } const B = $('#bag'); B.classList.toggle('many', !!sel7); [...B.children].forEach((b, n) => { const i = P.bag[n]; if (!i) return; if (isKeim(i)) { b.classList.add('kei'); b.insertAdjacentHTML('beforeend', KEIC) } if (sel7) { b.classList.remove('sel'); b.classList.toggle('mk', sel7.has(i)); b.setAttribute('aria-pressed', sel7.has(i)) } });
  const M7 = $('#many'), k = sel7 ? sel7.size : 0; M7.innerHTML = sel7 ? `<button class="go" data-m="toss" ${k ? '' : 'disabled'}>${k ? `Πέτα ${k}` : 'Πέτα'}</button><button data-m="r0">Όλα τα κοινά</button><button data-m="r1">Κοινά και μαγικά</button><button data-m="off">Άκυρο</button>` : `<button data-m="on" ${P.bag.some(i => !isKeim(i)) ? '' : 'disabled'}>Πέτα πολλά μαζί</button>`;
  if (sel7) $('#det').textContent = 'Πάτησε όσα θέλεις να πετάξεις. Τα κειμήλια δεν διαλέγονται.'; else if (ui.sel && isKeim(ui.sel)) { const t = $('#toss'); if (t) t.outerHTML = '<p class="pw">Κειμήλιο. Δεν πετιέται και δεν πουλιέται.</p>'; else $('#det').insertAdjacentHTML('beforeend', '<p class="pw">Κειμήλιο. Δεν πετιέται και δεν πουλιέται.</p>') }
} }
$('#inv').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.arm) { e.stopImmediatePropagation(); return armatose(b.dataset.arm) }
  if (b.dataset.m) { e.stopImmediatePropagation(); const m = b.dataset.m; if (m === 'on') { sel7 = new Set; ui.sel = null } else if (m === 'off') sel7 = null; else if (m === 'toss') return ask7(); else { const r = +m[1], L = P.bag.filter(i => i.rar <= r && !isKeim(i)), all = L.length && L.every(i => sel7.has(i)); L.forEach(i => all ? sel7.delete(i) : sel7.add(i)) } return ui.bag() }
  if (sel7 && b.dataset.b) { e.stopImmediatePropagation(); const i = P.bag[b.dataset.b]; if (isKeim(i)) { $('#det').textContent = `${i.name}: κειμήλιο, μένει μαζί σου.`; return } sel7.has(i) ? sel7.delete(i) : sel7.add(i); ui.bag() }
}, true);
function ask7() { const L = [...sel7].filter(i => P.bag.includes(i) && !isKeim(i)), n = L.length; if (!n) return; const h = L.filter(i => i.rar > 1).length, q = $('#sure'); q.querySelector('p').textContent = (n === 1 ? 'Θα χαθεί ένα αντικείμενο για πάντα.' : `Θα χαθούν ${n} αντικείμενα για πάντα.`) + (h ? ` ${h === 1 ? 'Το ένα είναι σπάνιο ή θρυλικό.' : `Τα ${h} είναι σπάνια ή θρυλικά.`}` : '') + ' Τα κειμήλια και όσα χρειάζονται οι αποστολές μένουν.'; q.hidden = false; q.querySelector('[data-y="0"]').focus({ preventScroll: true }) }
$('#sure').addEventListener('click', e => { const b = e.target.closest('button'); if (!b && e.target.id !== 'sure') return; $('#sure').hidden = true; if (b && b.dataset.y === '1' && sel7) { for (const i of sel7) { const n = P.bag.indexOf(i); if (n >= 0 && !isKeim(i)) P.bag.splice(n, 1) } sel7 = null; nz(.25, 500, .8, .35, 160); save() } ui.bag() });
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('#sure').hidden) { e.stopImmediatePropagation(); $('#sure').hidden = true } }, true);
{ const old = drawShop; drawShop = () => { old(); if (sMode === 'shop' && sSel && P.bag.includes(sSel) && isKeim(sSel)) $('#sGo').outerHTML = '<p class="pw">Κειμήλιο. Δεν πουλιέται, όσα γρόσια κι αν δίνουν.</p>' } }

/* ---------- οι έμποροι αποχαιρετούν ---------- */
// on: πότε ταιριάζει. b: μόνο αν αγόρασες ή πούλησες κάτι
const XYN = { night: () => !!night, fil: () => isFilikos(), taf: () => ZYG.st > 4, zyg: () => ZYG.st > 0, poor: () => P.gold < 15, hurt: () => P.hp < S.hp * .5, div: () => Q1 > 5, dry: () => P.raki < 2 };
const GEIA = {
  'Κυρα-Βασίλω': ['Με το καλό να μας ξανάρθεις.', 'Κράτα και κανένα γρόσι για τις δύσκολες μέρες.', 'Στο καλό και καλοστρατιά.', 'Ό,τι πάρεις δε γυρίζει. Ό,τι δώσεις, πάλι δε γυρίζει.', 'Άμα δεις τον Νικολό, πες του πως μου χρωστά.', 'Μην το δείξεις στο παζάρι. Θα πουν πως σε έκλεψα.', { b: 1, t: 'Καλοφόρετα, παλικάρι.' }, { b: 1, t: 'Με γεια σου. Και να το φας με ψωμί, που λέει ο λόγος.' }, { b: 1, t: 'Καλά το παζάρεψες. Άλλος θα το ’παιρνε μισά.' },
    { on: 'poor', t: 'Αλαφρό το κιμέρι σου. Μην κάνεις βερεσέδια με τον Χάρο.' }, { on: 'night', t: 'Νύχτα μεγάλη. Πάνε από τον φωτισμένο δρόμο.' }, { on: 'fil', t: 'Άλλο περπάτημα έχεις τούτες τις μέρες. Δε ρωτώ.' }, { on: 'taf', t: 'Παίρνουν πολλοί λιβάνι τελευταία. Κι όσοι δεν έχουν πεθαμένο.' }, { on: 'div', t: 'Οι ψαράδες ξαναβγαίνουν νύχτα. Πουλώ δίχτυα χάρη σε σένα.' }],
  'Χρήστος Καψάλης': ['Μπαρούτι μυρίζει ο τόπος… Έχε τον νου σου.', 'Στεγνό το φυσέκι, στεγνό και το στόμα.', 'Άντε στο καλό. Και κλείσε σιγά, μη μας ακούσει το βαρέλι.', 'Μην τα ρίξεις όλα την πρώτη μέρα. Πίκρα που θα ’χει ο δεύτερος.', 'Να ξανάρθεις. Με δυο πόδια, όπως έφυγες.', { on: 'fil', t: 'Ό,τι γεμίζουμε τώρα, κάποτε θα χρειαστεί. Στο καλό, παιδί μου.' }, { on: 'taf', t: 'Στον Ζυγό μη φείδεσαι μολύβι. Κράτα όμως ένα στην άκρη.' }, { on: 'night', t: 'Δίχως δαυλό έξω από την πόρτα μου. Και νύχτα και μέρα.' }],
  'Κώστας Λαγουμιτζής': ['Ε; Φεύγεις; Κι εγώ καλά είμαι, δόξα τω Θεώ.', 'Αν ακούσεις μπαμ, ήμουν εγώ. Αν δεν ακούσεις, πάλι εγώ ήμουν.', 'Μέτρα ως το τέσσερα και σκύψε. Στο τρία, άμα βιάζεσαι.'],
  'Κυρα-Λένη': ['Στο καλό, παιδάκι μου. Κι αργά να με ξαναχρειαστείς.', 'Η Παναγιά μαζί σου.', 'Φάε και κάτι. Με τη ρακή δε θρέφει το κορμί.', 'Να βάνεις και κανένα γρόσι στην μπάντα. Τα γεράματα δεν έχουν φίλους.', { on: 'hurt', t: 'Έτσι ματωμένος πού πας; Πιες πρώτα μια γουλιά, να σε χαρώ.' }, { on: 'dry', t: 'Μονάχα ένα γιατρικό σου έμεινε, το είδα. Εγώ σ’ το ’πα.' }, { on: 'taf', t: 'Αν βρεις τόπο με σκαμμένο χώμα, μην πατήσεις πάνω. Γύρω να περάσεις.' }, { on: 'night', t: 'Ανταμωθήκαμε κι απόψε. Αύριο, ένας Θεός ξέρει.' }],
  'Μπάρμπα-Λάμπρος': ['Ανταμωθήκαμε σήμερα. Αύριο, ένας Θεός ξέρει.', 'Ώρα καλή. Η πόρτα μένει ακούμπητη.', 'Σύρε στο καλό. Το πιάτο σου θα το φυλάω ζεστό ίσαμε τα μεσάνυχτα.', 'Άμα γυρίσεις με συντροφιά, να με φωνάξεις πρώτα.', 'Καλό κατευόδιο. Και τα πόδια σου να τα σκουπίσεις σαν έρθεις.', { on: 'fil', t: 'Τα μάτια σου δεκατέσσερα. Οι τοίχοι τούτο τον χειμώνα έχουν αυτιά.' }, { on: 'hurt', t: 'Έτσι που είσαι, το στρώμα σού πρέπει κι όχι ο δρόμος.' }, { on: 'zyg', t: 'Για τον Ζυγό τραβάς; Πάρε ψωμί. Εκεί πάνω δε φιλεύουν.' }, { on: 'night', t: 'Κι αν ακούσεις τ’ όνομά σου απ’ τη λίμνη, εσύ τον δρόμο σου.' }]
};
let deal7 = 0, barWho = 'Χρήστος Καψάλης'; const geia = who => { const L = GEIA[who].filter(q => (!q.on || XYN[q.on]()) && (!q.b || deal7)), sp = L.filter(q => q.t && !(SAID[who] || []).includes(q.t)); const q = fresh7(who, sp.length && rnd() < .5 ? sp : L); deal7 = 0; line7(who, q.t || q) };
$('#shop').addEventListener('click', e => { if (e.target.id === 'sGo') deal7 = 1 }, true);
{ const old = bye; bye = () => { const n = talking; old(); if (!n || !GEIA[n.name] || cine) return; if (n.place === 'baruti') { barWho = n.name; return } if (n.name === 'Κυρα-Λένη' && Q3 < 4) return; setTimeout(() => { if (!going && !talking && !paused && place === 'town' && !P.bed7 && !guest7) geia(n.name) }, 90) } }
{ const old = enter; enter = (...a) => { const p = place, met = KHS.kaps; old(...a); if (p === 'baruti' && a[0] === 'town' && met && !P.dead) { setTimeout(() => place === 'town' && geia(barWho), calm ? 60 : 650) } } }

/* ---------- ιερά κειμήλια: μόνο από χέρι που τα είχε, και με την ιστορία τους ---------- */
// who: ποιος το δίνει. on: πότε. Κάθε νέο ιερό αντικείμενο, όποιας πίστης, μπαίνει εδώ και ποτέ στα τυχαία λάφυρα
const IERA = [
  { k: 'tama', who: 'Ψαράς', on: () => Q1 > 5, say: ['Εσύ δεν είσαι που έσβησες τα φώτα στο διβάρι;', '(Βγάζει από τον κόρφο του ένα μικρό ασημένιο τάμα, φαγωμένο στις άκρες.)\n\nΤο είχε τάξει η μάνα μου στον Άη-Νικόλα, όταν χάθηκε η βάρκα μας. Εγώ γύρισα. Ο αδελφός μου όχι, κι εκείνη δεν το κρέμασε ποτέ.', 'Κράτα το εσύ. Όταν τελειώσεις, κρέμασέ το όπου δεις τον άγιο. Θα καταλάβει.'], it: { rar: 1, lv: 3, af: [['crit', 4], ['hp', 16]], name: 'Το τάμα του ψαρά', txt: 'Ταμένο στον Άη-Νικόλα για δυο γιους. Γύρισε ο ένας.' } },
  { k: 'stavrothiki', who: 'Παπάς', on: () => isFilikos(), say: ['Στάσου μια στιγμή, παιδί μου.', 'Δε θα σε ρωτήσω τίποτα. Είδα φως στην εκκλησιά πέρα, και τέτοια ώρα λειτουργία δεν έχει.', '(Σου βάζει στην παλάμη μια μικρή σταυροθήκη, τυλιγμένη σε λινό.)\n\nΉταν του προκατόχου μου. Την είχε πάνω του στα Ορλωφικά, όταν έβαζαν φωτιά στις εκκλησιές. Βγήκε από τον καπνό. Κι αυτή κι εκείνος.', 'Δεν είναι για να σε φυλάει. Είναι για να θυμάσαι τι φυλάς εσύ.'], it: { rar: 2, lv: 6, af: [['crit', 7], ['hp', 34], ['loh', 1]], name: 'Η σταυροθήκη του παπά', txt: 'Βγήκε από τη φωτιά του 1770 στα χέρια ενός ιερέα.' } },
  { k: 'triptycho', who: 'Καλόγερος του Άη-Συμιού', on: () => ZYG.st > 4, say: ['Τους είδες, λοιπόν, τους ανοιγμένους τάφους. Το βλέπω στον τρόπο που στέκεσαι.', '(Ανοίγει ένα μικρό ξύλινο τρίπτυχο. Η μπογιά έχει φύγει εκεί που το φιλούσαν.)\n\nΤο κουβαλούσαν οι πατέρες μας στα πανηγύρια, πόρτα πόρτα, για τους αρρώστους που δεν μπορούσαν να ανέβουν.', 'Στο παλιό ξωκλήσι ξύσανε τα πρόσωπα των αγίων. Ετούτο έχει ακόμη τα δικά του. Πάρ’ το μαζί σου. Να τα βλέπει κάποιος.'], it: { rar: 2, lv: 8, af: [['crit', 8], ['hp', 46], ['ms', 4]], name: 'Το τρίπτυχο του Άη-Συμιού', txt: 'Πήγαινε από πόρτα σε πόρτα στους αρρώστους. Τα πρόσωπα είναι ακέραια.' } }
];
for (const q of IERA) { const n = NPCS.find(n => n.name === q.who); if (!n) continue; const old = n.talk, mk = n.mark, ok = () => q.on() && !(FILO.iera || '').includes(q.k); n.mark = () => ok() ? '!' : mk ? mk() : ''; n.talk = m => { if (!ok()) return old(m); tell(m, q.say, [['Πάρε το', () => { FILO.iera = (FILO.iera || '') + q.k + ','; const it = { slot: 'charm', power: '', kei: 1, ico: q.k, ...q.it, af: q.it.af.map(a => [...a]) }; P.bag.length < 16 ? P.bag.push(it) : chest.push(it); bye(); sfx.leg(); toast(it.name, P.bag.includes(it) ? 'Κειμήλιο, στον ντορβά σου' : 'Κειμήλιο, στο σεντούκι σου'); ui.bag(); save() }], ['Όχι ακόμα', bye]]) } }
// παλιές αποθηκεύσεις: το επιμάνικο και τα εκκλησιαστικά που είχαν πέσει τυχαία γίνονται απλά φυλαχτά με τα ίδια χαρίσματα. Το γιαταγάνι του πατέρα, αν είχε πεταχτεί, περιμένει στο σεντούκι
const OLDI = ['Επιμάνικο', 'Σταυροθήκη', 'Τρίπτυχο', 'Εγκόλπιο', 'Τάμα', 'Λείψανο'], SWAP = ['fylachto', 'chaimali', 'giorntani', 'dachtylidi'];
function kathara() {
  const fix = i => { if (!i || i.kei || i.slot !== 'charm') return; const w = OLDI.find(o => i.name.startsWith(o)); if (!w) return; const k = SWAP[(i.lv + i.name.length) % SWAP.length]; i.ico = k; i.name = ITEM[k].name + i.name.slice(w.length) }; [...Object.values(P.eq), ...P.bag, ...chest].forEach(fix);
  if (![...Object.values(P.eq), ...P.bag, ...chest].some(i => i && i.name === KEIM[0])) chest.push(PATER())
}
{ const old = extraLoad; extraLoad = s => { old(s); kathara() } }

/* ---------- μουσική ανά τόπο ---------- */
// μένει όποιος τόπος έχει δικό του κομμάτι. Η μάχη και οι μεγάλοι εχθροί προηγούνται πάντα
function song7() {
  if (place === 'church' && !isFilikos()) return 'orkos'; if (place === 'isles' && churchUnlocked() && !isFilikos() && hyp(P.x - CHURCH.door.x, P.z - CHURCH.door.z) < (songOn === 'orkos' ? 19 : 15)) return 'orkos';
  if (place === 'zygos') { const X = ZDI.xoklisi, K = ZDI.tafoi; return Math.min(hyp(P.x - X.x, P.z - X.z), hyp(P.x - K.x, P.z - K.z) + 5) < (songOn === 'teleti' ? 19 : 15) && ZYG.st < 10 ? 'teleti' : 'tafoi' } return place === 'spilia' ? 'tafoi' : ''
}
