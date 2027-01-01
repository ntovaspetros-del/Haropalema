// Κειμήλια στον ντορβά: δική τους θήκη, δεν πιάνουν θέση ανάμεσα στα λάφυρα και δεν χάνονται στο σεντούκι. Μαζί και ό,τι κουβαλάς για μια αποστολή.
// Νέο αντικείμενο αποστολής: μια γραμμή στο KEY9. i: εικόνα, on: πόσο το κρατάς.
const KEY9 = [
  { i: 'leipsanothiki', n: 'Το κασέλι της Κυρα-Λένης', t: 'Βαρύ, και κουδουνίζει. Το περιμένει στο παζάρι.', on: () => Q3 === 3 },
  { i: 'tsarouchia', n: 'Ένα τσαρούχι', t: 'Μασημένο ως τη φούντα. Ίσως το γνωρίζει η Κυρα-Λένη.', on: () => shoe === 1 },
  { i: 'tefteri', n: 'Παλιό χαρτί', t: 'Στεγνό, γεμάτο προσθέσεις. Το θέλει ο Καψάλης για φυσέκια.', on: () => KHS.xarti === 2 },
  { i: 'posi', n: 'Κόκκινο ζωνάρι', t: 'Τρεις κόμποι στην άκρη. Ο μπαρμπα-Θύμιος στα καμίνια ξέρει να τους διαβάζει.', on: () => ZYG.son === 2 },
  { i: 'pougki', n: 'Οθωμανικό πουγκί', t: 'Από το κοιμητήρι του Ζυγού. Κάποιος πληρώνει γι’ αυτή τη δουλειά.', on: () => !!ZYG.pougki },
  { i: 'voulokeri', n: 'Το γράμμα του Νικόλα', t: 'Κόκκινο βουλοκέρι, κανένα όνομα απ’ έξω. Πρέπει να καεί, όχι να διαβαστεί.', on: () => ZYG.st === 7 },
  { i: 'sakouli', n: 'Η στάχτη της Πάργας', t: 'Μικρό σακούλι με μαύρη κλωστή. Να αφεθεί στην άκρη της Σκάλας.', on: () => FILO.pg === 1 },
  { i: 'avgo', n: 'Ένα ζευγάρι αυγοτάραχο', t: 'Από το καλό του Γιακουμή. Για το τραπέζι του αγά.', on: () => FILO.sf === 3 },
  { i: 'lyra', n: 'Τρίχα αλόγου για τη λύρα', t: 'Από άλογο του βουνού. Την περιμένει ο Γερο-Ζήσης.', on: () => FILO.ly === 2 },
  { i: 'katalogos', n: 'Ο κατάλογος των ρωτημένων', t: 'Οι πεθαμένοι που ρώτησαν στη δεξαμενή, και τι απάντησε ο καθένας.', on: () => !!FILO.dl && FILO.dx < 6 },
  { i: 'fyllo9', n: 'Μισοκαμένο φύλλο από το κατάστιχο', t: 'Στο περιθώριο, διορθώσεις από άλλο χέρι. Το «ο» μένει ανοιχτό από πάνω, σαν πέταλο. Όποιος γράφει έτσι είναι στην Πάτρα.', on: () => FILO.rt > 1 || FILO.dx > 1 },
  { i: 'dema', n: 'Το δέμα για την Πάτρα', t: 'Κερωμένος σπάγκος, άγνωστη σφραγίδα. Πρέπει να το δει ο Παπαρρηγόπουλος.', on: () => FILO.dx === 5 },
  { i: 'haimali', n: 'Το χαϊμαλί του αγωγιάτη', t: 'Ασημένια θήκη, φαγωμένη στις γωνιές. Δυο λεπτές γραμμές σμίγουν και τραβούν μαζί ως τη μύτη της.', on: () => !!FILO.kc }
];
P.kei = P.kei || [];
function sweep9() { // ό,τι κειμήλιο βρεθεί στα λάφυρα ή στο σεντούκι γυρίζει στη θήκη του
  for (const L of [P.bag, chest]) for (let i = L.length - 1; i >= 0; i--) if (isKeim(L[i])) { const [k] = L.splice(i, 1); P.kei.push(k) }
}
{ const old = armatose; armatose = k => { P.bag.push(...P.kei.splice(0)); old(k) } }
{ const old = wear; wear = i => { const n = P.kei.indexOf(i); if (n < 0) return old(i); const o = P.eq[i.slot]; if (o && !isKeim(o) && P.bag.length >= 16) { $('#det').insertAdjacentHTML('beforeend', '<p class="pw">Ο ντορβάς είναι γεμάτος. Άδειασε μια θέση για να βγάλεις αυτό που φοράς.</p>'); return } P.kei.splice(n, 1); P.bag.push(i); old(i) } }
let key9 = null; { const d = document.createElement('div'); d.id = 'kei9'; $('#bag').after(d); }
{ const old = ui.bag; ui.bag = () => { sweep9(); old(); if ($('#inv').hidden) { key9 = null; return } const K = KEY9.filter(q => q.on()), D = $('#kei9'); if (sel7 || key9 && !K.includes(key9)) key9 = null; D.hidden = !P.kei.length && !K.length;
    D.innerHTML = `<h3>Κειμήλια</h3><p>Δεν πιάνουν θέση και δεν χάνονται</p><div class="bag">${P.kei.map((i, n) => `<button data-k9="${n}" class="${ui.sel === i ? 'sel' : ''}" aria-label="${i.name}">${pic(picOf(i))}${worth(i) > worth(P.eq[i.slot]) ? '<b>▲</b>' : ''}</button>`).join('')}${K.map(q => `<button data-q9="${KEY9.indexOf(q)}" class="${key9 === q ? 'sel' : ''}" aria-label="${q.n}">${pic(q.i)}</button>`).join('')}</div>`;
    if (key9) $('#det').innerHTML = `<div class="ihead"><span class="frame" style="--rc:#cfae6c">${pic(key9.i)}</span><div><h3>${key9.n}</h3>Για αποστολή</div></div><p>${key9.t}</p>` } }
$('#inv').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k9 !== undefined) { e.stopImmediatePropagation(); const i = P.kei[b.dataset.k9]; key9 = null; if (sel7) { $('#det').textContent = `${i.name}: κειμήλιο, μένει μαζί σου.`; return } if (ui.sel === i && time0() - ui.t < 400) return wear(i); ui.sel = i; ui.t = time0(); return ui.bag() } if (b.dataset.q9 !== undefined) { e.stopImmediatePropagation(); ui.sel = null; key9 = KEY9[b.dataset.q9]; return ui.bag() } key9 = null }, true);
{ const old = start; start = s => { if (!s) P.kei = []; old(s) } }
