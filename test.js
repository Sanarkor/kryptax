/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node test.js — vérifie le moteur avec l'exemple officiel de la notice 2086 (revenus 2025)
const E = require('./engine.js'); let ok = true;
const eq = (a, b, m) => { const p = Math.abs(a - b) < 1e-6; ok = ok && p; console.log((p ? 'OK  ' : 'ÉCHEC ') + m + ' : ' + a + ' (attendu ' + b + ')'); };
// Notice : achat 1000 € en janvier ; mars : portefeuille 1200 €, cession 450 € -> PV 75 ; août : portefeuille 1300 €, cession totale 1300 € -> PV 675
const tx = [
  { id: 1, date: Date.UTC(2025, 0, 10), type: 'BUY', asset: 'BTC', qty: 1, eur: 1000, fee: 0 },
  { id: 2, date: Date.UTC(2025, 2, 10), type: 'SELL', asset: 'BTC', qty: 0.375, eur: 450, fee: 0 }, // 0,375 BTC à 1200 €/BTC
  { id: 3, date: Date.UTC(2025, 7, 10), type: 'SELL', asset: 'BTC', qty: 0.625, eur: 1300, fee: 0 } // 0,625 BTC à 2080 €/BTC = 1300 €
];
let r = E.compute(tx, () => null);
eq(r.cessions[0].l212, 1200, 'Cession 1 ligne 212'); eq(r.cessions[0].l224, 75, 'Cession 1 ligne 224');
eq(r.cessions[1].l221, 375, 'Cession 2 ligne 221'); eq(r.cessions[1].l223, 625, 'Cession 2 ligne 223');
eq(r.cessions[1].l212, 1300, 'Cession 2 ligne 212'); eq(r.cessions[1].l224, 675, 'Cession 2 ligne 224');
// Multi-actifs + échange non imposable + frais + cours externe
const tx2 = [
  { id: 1, date: 1, type: 'BUY', asset: 'BTC', qty: 1, eur: 990, fee: 10 },
  { id: 2, date: 2, type: 'EXCH_OUT', asset: 'BTC', qty: 0.5 }, { id: 3, date: 2, seq: 1, type: 'EXCH_IN', asset: 'ETH', qty: 5 },
  { id: 4, date: 3, type: 'SELL', asset: 'ETH', qty: 2, eur: 800, fee: 8 }
];
r = E.compute(tx2, (a) => a === 'BTC' ? 2000 : null);
eq(r.cessions[0].l212, 0.5 * 2000 + 5 * 400, 'Multi 212'); eq(r.cessions[0].l218, 792, 'Multi 218');
eq(r.cessions[0].l224, 792 - 1000 * 800 / 3000, 'Multi 224 (frais hors quotient)');
r = E.compute(tx2, () => null); eq(r.cessions[0].status === 'à renseigner' ? 1 : 0, 1, 'Cours manquant -> à renseigner');
eq(E.parseNum('€1,234.56'), 1234.56, 'nombre EN'); eq(E.parseNum('1 234,56 €'), 1234.56, 'nombre FR'); eq(E.parseNum('0,5'), 0.5, 'virgule décimale');
// parseNum : notation scientifique (les petites quantités crypto), signe moins Unicode, unités en suffixe. Valeurs mises à l'échelle : eq() tolère 1e-6.
eq(E.parseNum('1e-8') * 1e8, 1, 'notation scientifique 1e-8'); eq(E.parseNum('1.5E-07') * 1e7, 1.5, 'notation scientifique 1.5E-07');
eq(E.parseNum('1,5E-7') * 1e7, 1.5, 'notation scientifique à virgule 1,5E-7'); eq(E.parseNum('2.5e3'), 2500, 'notation scientifique 2.5e3');
eq(E.parseNum('1e-8 BTC') * 1e8, 1, 'notation scientifique avec unité'); eq(E.parseNum('-1.2e-5') * 1e5, -1.2, 'notation scientifique négative');
eq(E.parseNum('−0.5'), -0.5, 'signe moins Unicode (U+2212)'); eq(Number.isNaN(E.parseNum('–')) ? 1 : 0, 1, 'tiret seul = cellule vide');
eq(E.parseNum('0.5 BTC'), 0.5, 'unité en suffixe'); eq(E.parseNum('3ETH'), 3, 'actif collé au nombre (E non pris pour un exposant)'); eq(E.parseNum('1 234,56 EUR'), 1234.56, 'nombre FR avec EUR');
eq(new Date(E.parseDate('13/01/2024 15:45')).getMonth(), 0, 'date FR'); eq(new Date(E.parseDate('Jan 13, 2024, 3:45:12 PM')).getHours(), 15, 'date EN');
// Format relevé .xlsx (valeurs fictives)
eq(E.parseNum('68â_x0080_¯116,39â_x0082_¬'), 68116.39, 'montant mojibake'); eq(E.currencyOf(E.fixText('20,19$')) === 'USD' ? 1 : 0, 1, 'devise USD');
eq(E.guessType('RÃ©compenseÂ\u00a0Apprendre') === 'INTEREST' ? 1 : 0, 1, 'récompense Learn'); eq(E.guessType('Vendre - Plateforme X') === 'SELL' ? 1 : 0, 1, 'Vendre (plateforme X)');
eq(new Date(E.parseDate('15 juil. 2026, 12:30:25')).getMonth(), 6, 'date FR juil.'); eq(E.parisParts(E.parseDate('17 mai 2026, 00:09:10')).day, 17, 'date FR mai');
eq(E.fixQty(81033368, 1.23, 100).qty, 81.033368, 'quantité tronquée XRP'); eq(E.fixQty(73403, 68116.39, 50).qty, 0.00073403, 'quantité tronquée BTC');
// Détection des échanges crypto→crypto (données fictives)
const T0 = Date.UTC(2026, 4, 21, 10, 0, 0);
const sw = [
  { id: 'b0', date: T0 - 86400e3, type: 'BUY', asset: 'AAA', qty: 100, eur: 300, fee: 0 },
  { id: 's1', date: T0, type: 'SELL', asset: 'AAA', qty: 50, eur: 150, fee: 0 },            // échange AAA → BBB (même seconde)
  { id: 'b1', date: T0, type: 'BUY', asset: 'BBB', qty: 10, eur: 148.5, fee: 1.5 },
  { id: 's2', date: T0 + 3600e3, type: 'SELL', asset: 'BBB', qty: 5, eur: 80, fee: 0.8 },   // vraie vente en € (achat CCC à +27 s)
  { id: 'b2', date: T0 + 3600e3 + 27e3, type: 'BUY', asset: 'CCC', qty: 7, eur: 79, fee: 0 },
  { id: 's3', date: T0 + 7200e3, type: 'SELL', asset: 'AAA', qty: 10, eur: 30, fee: 0 },    // deux ventes, un seul achat : un-pour-un
  { id: 's4', date: T0 + 7200e3 + 1e3, type: 'SELL', asset: 'AAA', qty: 10, eur: 40, fee: 0 },
  { id: 'b3', date: T0 + 7200e3 + 1e3, type: 'BUY', asset: 'DDD', qty: 1, eur: 39.6, fee: 0 },
  { id: 'u1', date: T0, type: 'IGNORE', asset: 'USD', qty: 0, eur: 150 }
];
const ty = id => sw.find(t => t.id === id).type, byId = id => sw.find(t => t.id === id);
{ const p0 = E.detectSwaps(sw); eq(p0.length === 0 && p0.pending.length === 2 && ty('s1') === 'SELL' && byId('s1').swapPending && !p0.pending.some(x => x.multi) ? 1 : 0, 1, 'v2.62 : rapprochements temps/valeur À CONFIRMER, rien d’appliqué sans choix (calcul provisoire vente + achat)'); }
E.setSwapChoices({ [E.swapKey(byId('s1'), byId('b1'))]: 'swap', [E.swapKey(byId('s4'), byId('b3'))]: 'swap' });
const pairs = E.detectSwaps(sw);
eq(pairs.length, 2, 'Échanges détectés');
eq(ty('s1') === 'EXCH_OUT' && ty('b1') === 'EXCH_IN' ? 1 : 0, 1, 'Même seconde -> échange');
eq(ty('s2') === 'SELL' && ty('b2') === 'BUY' ? 1 : 0, 1, 'Achat à +27 s non apparié, vente en € imposable');
eq(ty('s4') === 'EXCH_OUT' && ty('s3') === 'SELL' && ty('u1') === 'IGNORE' ? 1 : 0, 1, 'Appariement un-pour-un (valeur la plus proche)');
r = E.compute(sw, (a) => ({ BBB: 16, CCC: 11, DDD: 40 })[a]);
eq(r.total220, 300 + 79, 'Achat d’un échange hors ligne 220'); eq(r.cessions.length, 2, 'Cessions imposables');
sw.find(t => t.id === 's1').swapForce = 'taxable'; sw.find(t => t.id === 'b1').swapForce = 'taxable'; E.detectSwaps(sw);
eq(ty('s1') === 'SELL' && ty('b1') === 'BUY' ? 1 : 0, 1, 'Forcer imposable');
const fz = E.parseFiatSales('Transfer from Exchange Digital Assets Ltd - Vente de BBB;21/05/2026 11:00:01;80,00\nautre ligne\n21/05/2026 12:00:00 Vente de ZZZ 5');
E.detectSwaps(sw); const cc = E.crossCheck(sw, fz.map(x => Object.assign(x, { date: x.asset === 'BBB' ? T0 + 3600e3 + 1e3 : x.date })));
eq(fz.length, 2, 'Relevé € : lignes Vente de'); eq(cc.confirmed.length, 1, 'Vente confirmée par le relevé €'); eq(cc.sellNoFiat.length, 2, 'Ventes absentes du relevé € signalées (s1 forcée, s3)'); eq(cc.fiatNoSell.length, 1, 'Ligne € sans vente signalée');
E.setSwapChoices({});
// État reporté au 31/12 : historique complet sur 2 ans == calcul 2027 à partir de l'état exporté (données fictives)
{
  const P = (a, ts) => a === 'AAA' ? (ts < Date.UTC(2027, 0, 1) ? 10 : 20) : a === 'BBB' ? 5 : null;
  const full = [
    { id: 'a', date: Date.UTC(2026, 1, 1), type: 'BUY', asset: 'AAA', qty: 100, eur: 800, fee: 0 },
    { id: 'b', date: Date.UTC(2026, 2, 1), type: 'BUY', asset: 'BBB', qty: 50, eur: 200, fee: 0 },
    { id: 'c', date: Date.UTC(2026, 5, 1), type: 'SELL', asset: 'AAA', qty: 10, eur: 100, fee: 0 },
    { id: 'd', date: Date.UTC(2027, 2, 1), type: 'BUY', asset: 'BBB', qty: 10, eur: 50, fee: 0 },
    { id: 'e', date: Date.UTC(2027, 4, 1), type: 'SELL', asset: 'AAA', qty: 20, eur: 400, fee: 0 }];
  const ref = E.compute(full, P), st = E.stateAt(full, P, 2026);
  const back = E.validateState(JSON.parse(JSON.stringify(st)));
  const only27 = full.filter(t => t.date >= Date.UTC(2027, 0, 1)), r27 = E.compute(only27, P, back);
  eq(st.holdings.AAA, 90, 'État 31/12 : solde AAA'); eq(st.l220, 1000, 'État 31/12 : ligne 220'); eq(st.l221, ref.cessions[1].l221, 'État 31/12 : ligne 221');
  eq(r27.cessions[0].l224, ref.cessions[1].l224, 'Plus-value 2027 identique avec l’état reporté');
  eq(r27.cessions[0].l212, ref.cessions[1].l212, 'Ligne 212 2027 identique');
  const ign = E.compute(full, P, back); eq(ign.cessions.length, 1, 'Opérations ≤ 31/12 ignorées si état chargé');
  eq(E.checkBalances(only27, { AAA: 70, BBB: 60 }, Infinity, back).every(b => b.ok) ? 1 : 0, 1, 'Soldes de clôture avec état reporté');
  let err = 0; try { E.validateState({ foo: 1 }); } catch (x) { err = 1; } eq(err, 1, 'État invalide refusé');
}
// Synthèse annuelle (données fictives)
{
  const T = [
    { id: 1, date: Date.UTC(2026, 0, 5), type: 'BUY', asset: 'AAA', qty: 10, eur: 100, fee: 1, feeInKind: true, rawType: 'Achat' },
    { id: 2, date: Date.UTC(2026, 1, 5), type: 'INTEREST', asset: 'CCC', qty: 2, eur: 0, rawType: 'Récompense Apprendre' },
    { id: 3, date: Date.UTC(2026, 2, 5), type: 'EXCH_OUT', asset: 'AAA', qty: 2, eur: 30, swapAuto: true },
    { id: 4, date: Date.UTC(2026, 2, 5), type: 'EXCH_IN', asset: 'BBB', qty: 3, eur: 30 },
    { id: 5, date: Date.UTC(2026, 3, 5), type: 'SELL', asset: 'AAA', qty: 4, eur: 80, fee: 0.5 },
    { id: 6, date: Date.UTC(2026, 4, 5), type: 'SEND', asset: 'BBB', qty: 1 }];
  const P = a => ({ AAA: 20, BBB: 10, CCC: 3 })[a];
  const r = E.compute(T, P), S = E.summary(T, r, P, 2026);
  eq(S.nCessions, 1, 'Synthèse : nombre de cessions'); eq(S.produit, 80, 'Synthèse : produit');
  eq(S.net, r.cessions[0].l224, 'Synthèse : plus-value nette'); eq(S.acquisition, r.cessions[0].fraction, 'Synthèse : prix d’acquisition des actifs cédés');
  eq(S.fees.inKind, 1, 'Synthèse : frais en nature'); eq(S.fees.explicit, 0.5, 'Synthèse : frais explicites');
  eq(S.incomeTotal, 6, 'Synthèse : revenus (2 CCC × 3 €)'); eq(S.swaps, 1, 'Synthèse : échanges exclus');
  eq(S.outcome.SEND.eur, 10, 'Synthèse : sortie transfert'); eq(S.closing.find(c => c.asset === 'BBB').qty, 2, 'Synthèse : solde BBB');
  const S2 = E.summary(T, r, () => null, 2026); eq(S2.incomeUnknown.length, 1, 'Synthèse : revenu sans cours signalé (pas inventé)');
}
// Export : toutes les cessions et toutes les sections (données fictives, 18 cessions)
{
  const X = require('./export.js'), T = require('./testdata/fake_many.js')(), P = (a, ts) => ({ AAA: 6, BBB: 7, CCC: 8, DDD: 9, EEE: 10 })[a];
  const r = E.compute(T, P), Y = E.byYear(r), S = {}; for (const y in Y) S[y] = E.summary(T, r, P, +y);
  const rows = s => [['Plus-values', 'Gains', '', s.gains], ['Frais', 'Frais totaux', '', s.fees.total], ['Revenus (income)', 'Total', '', s.incomeTotal], ['Sorties (outcome)', 'Ventes', '', s.outcome.SELL.eur], ['Soldes', 'Total', '', s.closingTotal]];
  const x = X.exportData(Y, S, rows, T);
  eq(r.cessions.length, 18, 'Export : 18 cessions calculées'); eq(x.cessions.length, 18, 'Export : 18 lignes de cession exportées');
  eq(x.swapCount, 4, 'Export : 4 échanges exclus comptés (non listés)'); eq(Object.keys(x).join(',') === 'cessions,totals,year,swapCount,special,feeExcl' ? 1 : 0, 1, 'Export : pas de soldes ni de revenus (cessions, totaux, compteurs)');
  eq(x.totals[0].n, 18, 'Export : GLOBAL = 18 cessions'); eq(typeof X.makeCsv + typeof X.makeXlsx === 'undefinedundefined' ? 1 : 0, 1, 'Export CSV/xlsx retiré (PDF seul)');
  eq(X.FORM.map(f => f[0]).join(',') === '211,212,213,214,215,216,217,218,220,221,222,223,224' ? 1 : 0, 1, 'Export : lignes 211 à 224 de la 2086 dans l’ordre');
}
// Année fiscale (données fictives sur plusieurs années) : calcul cumulatif, export de la seule année choisie
{
  const X = require('./export.js'), P = (a, ts) => ({ AAA: 100 })[a] || 100;
  eq(X.pdfName(2026, new Date(Date.UTC(2026, 9, 25, 18, 48))) === 'kryptax-formulaire-2086-2026-sur-2027-25-10-2026-19-48.pdf' ? 1 : 0, 1, 'Nom du PDF : année, déclaration, date/heure de Paris (hiver)');
  eq(X.pdfName(2025, new Date(Date.UTC(2026, 6, 3, 22, 5))) === 'kryptax-formulaire-2086-2025-sur-2026-04-07-2026-00-05.pdf' ? 1 : 0, 1, 'Nom du PDF : heure d’été de Paris, sans accents ni espaces');
  eq(/X\.pdfName\(fyear, new Date\(\)(, pvFull)?\)/.test(require('fs').readFileSync(__dirname + '/app.js', 'utf8')) && !/kryptax-2086-/.test(require('fs').readFileSync(__dirname + '/app.js', 'utf8')) ? 1 : 0, 1, 'Nom du PDF appliqué partout (téléchargement, partage, ouverture)');
  { const fs = require('fs'), AP = fs.readFileSync(__dirname + '/app.js', 'utf8'), CS = fs.readFileSync(__dirname + '/style.css', 'utf8'), R = (/\.usguide,\.halo\{[^}]*\}/.exec(CS) || [''])[0];
    eq(AP.includes('class="note total-global halo"><b>Total global') && /rgba\(34,211,238/.test(R) && /rgba\(250,204,21/.test(R) && /rgba\(249,115,22/.test(R) ? 1 : 0, 1, 'Halo du résultat France : même règle que le bloc U.S. (cyan, doré, orange)'); }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), B = (/function cmpBlock\(Y\) \{[\s\S]*?\n  \}/.exec(AP) || [''])[0], TH = (B.match(/<th>[^<]*<\/th>/g) || []).join('|');
    eq(JSON.stringify([/🔎 Comparer avec un autre calcul \(facultatif\)/.test(B), TH, /ne changent aucun calcul/.test(B), /'<\/div>' \+ rwWarn\(Y\) \+ oldWarn[^;]*\+ cmpBlock\(Y\) \+ exportsHtml/.test(AP), /id === 'cmpfile'/.test(AP)]) === JSON.stringify([true, '<th>Année</th>|<th>Total prix de cession (Kryptax)</th>|<th>Autre calcul</th>|<th>Plus/moins-value (Kryptax)</th>|<th>Autre calcul</th>', true, true, true]) ? 1 : 0, 1, 'Bloc de comparaison neutre : « autre calcul », aucun nom d\'outil, sans effet sur le calcul'); }
  { const n1 = X.stateName('2025-12-31', new Date(2026, 10, 1, 10, 33, 59)), n2 = X.stateName('2025-12-31', new Date(2026, 10, 1, 10, 34, 0)), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    eq(n1 === 'kryptax-etat-2025-12-31_2026-11-01_10-33.json' && /^kryptax-etat-\d{4}-\d\d-\d\d_\d{4}-\d\d-\d\d_\d\d-\d\d\.json$/.test(n2) && !/[\\/:*?"<>| ]/.test(n1) ? 1 : 0, 1, 'Nom de l’état JSON : préfixe + date de l’état + date/heure locale à la minute, sans caractère interdit');
    eq(n1 !== n2 && X.pdfName(2025, new Date(Date.UTC(2026, 10, 1, 9, 33))) !== X.pdfName(2025, new Date(Date.UTC(2026, 10, 1, 9, 34))) ? 1 : 0, 1, 'Exports France : deux minutes différentes donnent des noms différents');
    eq(AP.includes('X.stateName(st.date, new Date())') && !AP.includes("'kryptax-etat-' +") ? 1 : 0, 1, 'Nom horodaté appliqué à l’export d’état'); }
  const T = [{ id: 1, date: Date.UTC(2025, 0, 5), type: 'BUY', asset: 'AAA', qty: 10, eur: 500, fee: 0 },
    { id: 2, date: Date.UTC(2025, 5, 5), type: 'SELL', asset: 'AAA', qty: 1, eur: 100, fee: 0 },
    { id: 3, date: Date.UTC(2026, 2, 5), type: 'SELL', asset: 'AAA', qty: 2, eur: 200, fee: 0 },
    { id: 4, date: Date.UTC(2026, 8, 5), type: 'SELL', asset: 'AAA', qty: 1, eur: 100, fee: 0 },
    { id: 5, date: Date.UTC(2028, 1, 5), type: 'SELL', asset: 'AAA', qty: 2, eur: 200, fee: 0 }];
  const r = E.compute(T, P), Y = E.byYear(r);
  const NOW = 2026; // date du jour simulée
  for (const [now, a, b] of [[2026, 2021, 2026], [2028, 2023, 2028], [2031, 2026, 2031], [2060, 2055, 2060]]) { const yo = X.yearOptions(Y, now);
    eq(yo.length, 6, `Date simulée ${now} : 6 années`); eq(yo[0], a, `Date simulée ${now} : commence en ${a}`); eq(yo[5], b, `Date simulée ${now} : finit en ${b} (aucune année future)`); eq(yo.every(y => X.selectable(y, now)) ? 1 : 0, 1, `Date simulée ${now} : toutes sélectionnables`); }
  eq(X.selectable(2027, NOW) ? 1 : 0, 0, 'Année future refusée');
  eq(X.defaultYear(Y, NOW), 2026, 'Défaut en 2026 : 2026 (cession 2028 future ignorée)'); eq(X.defaultYear(Y, 2028), 2028, 'Défaut en 2028 : 2028, la plus récente avec cessions'); eq(X.defaultYear(Y, 2031), 2028, 'Défaut en 2031 : 2028'); eq(X.defaultYear(Y, 2060), 2060, 'Défaut en 2060 : année en cours (cessions trop anciennes)'); eq(X.defaultYear({}, NOW), 2026, 'Défaut sans cession : année en cours');
  const x26 = X.exportData(Y, {}, () => [], T, 2026), all = X.exportData(Y, {}, () => [], T);
  eq(x26.cessions.length, 2, 'Export 2026 : seulement les 2 cessions de 2026'); eq(x26.totals.length, 1, 'Export 2026 : une seule ligne GLOBAL');
  eq(x26.cessions.every(c => c.year === 2026) ? 1 : 0, 1, 'Export 2026 : aucune cession d’une autre année');
  const c26 = all.cessions.filter(c => c.year === 2026); eq(x26.cessions[0].l221, c26[0].l221, 'Cumulatif : l. 221 de 2026 tient compte de la cession 2025');
  eq(x26.cessions[0].l221 > 0 ? 1 : 0, 1, 'Cumulatif : l. 221 > 0 grâce à 2025'); eq(x26.cessions[0].l220, 500, 'Cumulatif : prix total d’acquisition depuis le premier achat');
  eq(x26.totals[0].l213, 300, 'GLOBAL 2026 : 213 = 300'); eq(x26.totals[0].l224, +(x26.cessions[0].l224 + x26.cessions[1].l224).toFixed(2), 'GLOBAL 2026 = somme des 224 de 2026');
  eq(X.title(2026) === 'Année 2026 — déclaration 2027' ? 1 : 0, 1, 'Titre « Année 2026 — déclaration 2027 »');
  const x27 = X.exportData(Y, {}, () => [], T, 2027); eq(x27.cessions.length, 0, 'Année sans cession : aucune ligne'); eq(x27.totals[0].n, 0, 'Année sans cession : GLOBAL à 0 cession'); eq(x27.totals[0].l224, 0, 'Année sans cession : total 0');
}
// Messages après calcul : « ✅ Aucune erreur » ou erreur courte, pas de compteur ni « Calcul terminé »
{ const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  eq(A.includes('✅ Aucune erreur') ? 1 : 0, 1, 'Message « ✅ Aucune erreur » présent'); eq(/textContent = 'Calcul terminé|transactions importées, dont/.test(A) ? 1 : 0, 0, 'Pas de « Calcul terminé » ni de compteur de transactions'); }
// Page : plus de bandeau « conseil fiscal », pas d'icône ℹ️, pas d'icône œil
{ const fs = require('fs'), H = fs.readFileSync(__dirname + '/index.html', 'utf8'), A = fs.readFileSync(__dirname + '/app.js', 'utf8');
  eq(/id="helpbtn" class="small ghost" aria-expanded="false" aria-controls="helppanel">Mode d’emploi<\/button><button id="reset" class="small ghost"/.test(H) && !/Mode d'emploi et aide|details class="help"/.test(H) ? 1 : 0, 1, 'Mode d’emploi : bouton à gauche de Réinitialiser, même style');
  eq(/pas un conseil fiscal|class="banner/.test(H.replace(/<dialog id="privacy"[\s\S]*?<\/dialog>/, '').replace(/<span class="disclaim">[^<]*<\/span>/, '')) ? 1 : 0, 0, 'Bandeau « Outil d’aide… » retiré de la page'); eq(H.includes('ℹ️') ? 1 : 0, 0, 'Icône ℹ️ retirée'); { const C = fs.readFileSync(__dirname + '/style.css', 'utf8'); eq(/summary\{list-style:none\}/.test(C) && /-webkit-details-marker\{display:none\}/.test(C) && /::marker\{content:""\}/.test(C) ? 1 : 0, 1, 'Triangle des <summary> masqué'); } eq(H.includes('id="helppanel" class="help" hidden') ? 1 : 0, 1, 'Mode d’emploi conservé (replié)');
  eq(/peek|showPeek|👁/.test(A + fs.readFileSync(__dirname + '/style.css', 'utf8') + H) ? 1 : 0, 0, 'Icône œil (aperçu flouté) supprimée avec sa logique'); }
// Multi-import (fictif) : cumul, remplacement du même fichier, dédoublonnage des relevés qui se chevauchent
{ /* Lecture CSV/Excel : valeurs absentes, virgules perdues, ambiguïtés (données synthétiques) */
  const KP = require('./pipeline.js'); let n = 0; const u = () => 'r' + n++, mp = { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, H = ['Symbol', 'Type', 'Quantity', 'Price', 'Value', 'Fees', 'Date'];
  const rows = [['AAA', 'Achat', '1\u202f234,5', '2,00€', '2\u00a0469,00€', '1,00€', '3 mars 2026, 10:00:00'], ['BBB', 'Acheter - Plateforme X', '#######', '0,50$', '10,00$', '0,01$', '4 mars 2026, 11:00:00'],
    ['CCC', 'Vente', '12,5', '0,00€', '0,25€', '0,01€', '5 mars 2026, 12:00:00'], ['DDD', 'Achat', 12345, '10,00€', '12,35€', '0,10€', '6 mars 2026, 13:00:00'],
    ['EEE', 'Achat', '3', '', '30,00€', '0,10€', '7 mars 2026, 14:00:00'], ['FFF', 'Achat', '2', '5,00€', '', '0,10€', '8 mars 2026, 15:00:00'], ['USD', 'Autre', '100,00$', '', '100,00$', '0,00$', '9 mars 2026, 16:00:00'],
    ['GGG', 'Achat', 77777, '1,00€', '50,00€', '0,10€', '10 mars 2026, 10:00:00']];
  const r = KP.importRows(rows, mp, { xlsx: true, strict: true, source: 'f.xlsx', head: H }, u), T = Object.fromEntries(r.txs.map(x => [x.asset, x]));
  eq(r.bad.length, 0, 'CSV/Excel : aucune ligne refusée (symboles € $, espaces fines, #######, prix vide ou arrondi à 0)');
  eq(T.AAA.qty, 1234.5, 'espace fine de milliers + virgule décimale'); eq(T.BBB.qty, 20, '####### : quantité reconstruite par valeur ÷ prix'); eq(T.BBB.recon[0].method === 'valeur ÷ prix' ? 1 : 0, 1, 'reconstruction signalée');
  eq(T.CCC.unitPrice, 0.02, 'prix arrondi à 0 → montant ÷ quantité'); eq(T.DDD.qty, 1.2345, 'virgule perdue 12345 → 1,2345'); eq(T.DDD.recon[0].raw === '12345' ? 1 : 0, 1, 'valeur d’origine gardée');
  eq(T.EEE.unitPrice, 10, 'prix vide reconstruit'); eq(T.FFF.eur, 10, 'montant vide = quantité × prix'); eq(T.USD.type === 'IGNORE' ? 1 : 0, 1, 'ligne « Autre » en devise ignorée');
  eq(!!T.GGG.reconPending && T.GGG.reconPending.choices.length > 1, true, 'hypothèse peu sûre → à confirmer, plusieurs choix');
  const c = KP.importRows([['HHH', 'Achat', '12345', '10,00', '123450,00', '0', '2026-03-06 13:00']], mp, { strict: true, source: 'f.csv', head: H }, u).txs[0];
  eq(c.qty, 12345, 'CSV : entier court cohérent non modifié');
  const c2 = KP.importRows([['HHH', 'Achat', '123450', '10,00', '12,35', '0', '2026-03-06 13:00']], mp, { strict: true, source: 'f.csv', head: H }, u).txs[0];
  eq(c2.qty, 1.2345, 'CSV : virgule perdue corrigée'); eq(c2.recon && c2.recon[0].conf === 'élevée' ? 1 : 0, 1, 'CSV : correction signalée');
  // récompenses sans valeur : ambiguïté → à confirmer ; ligne jumelle d'un relevé PDF → reprise
  const R = [['KKK', 'Autre', 1234567891, '', '', '', '11 mars 2026, 09:00:00']].map(x => (x[1] = 'Récompense', x));
  const rw = KP.importRows(R, mp, { xlsx: true, strict: true, source: 'g.xlsx', head: H }, u).txs;
  KP.resolveRecon(rw, rw.filter(x => x.qtyStatus === 'à reconstruire'), () => 0.01);
  eq(!!rw[0].reconPending, true, 'récompense sans valeur ni ligne jumelle : à confirmer'); eq(rw[0].reconPending.choices[0], 12.34567891, 'hypothèse de tête : 8 décimales');
  const pdf = { id: 'p', source: 'r.pdf', asset: 'KKK', type: rw[0].type, date: rw[0].date + 7200e3, qty: 12.34567891, eur: 0 };
  const m = KP.mergeImport([pdf], rw); eq(rw[0].qty, 12.34567891, 'ligne jumelle du relevé PDF : quantité reprise'); eq(rw[0].reconPending === undefined ? 1 : 0, 1, 'plus rien à confirmer'); eq(rw[0].recon[0].conf === 'élevée' ? 1 : 0, 1, 'méthode jumelle, confiance élevée');
  eq(KP.reconList(r.txs).length >= 6, true, 'liste des valeurs reconstruites (affichage + PDF)');
}
{ const KP = require('./pipeline.js'), D = (m, d) => Date.UTC(2026, m, d, 10);
  const f1 = [{ source: 'a.pdf', type: 'BUY', asset: 'AAA', date: D(0, 5), qty: 2, eur: 100 }, { source: 'a.pdf', type: 'SELL', asset: 'AAA', date: D(1, 5), qty: 1, eur: 70 }];
  const f2 = [{ source: 'b.csv', type: 'SELL', asset: 'AAA', date: D(1, 5), qty: 1, eur: 70 }, { source: 'b.csv', type: 'BUY', asset: 'BBB', date: D(2, 1), qty: 5, eur: 50 }];
  let m = KP.mergeImport([], f1); eq(m.txs.length, 2, 'Import 1 : 2 transactions');
  m = KP.mergeImport(m.txs, f2); eq(m.txs.length, 3, 'Import 2 : cumulé sans écraser (3)'); eq(m.dup, 1, 'Chevauchement : vente commune ignorée (1 doublon)');
  m = KP.mergeImport(m.txs, f1.map(t => Object.assign({}, t))); eq(m.txs.length, 3, 'Même fichier ré-importé : pas de doublon'); eq(m.replaced, 2, 'Même fichier ré-importé : remplace l’ancien');
  const f3 = [{ source: 'c.pdf', type: 'SELL', asset: 'AAA', date: D(3, 1), qty: 1, eur: 80 }, { source: 'c.pdf', type: 'SELL', asset: 'AAA', date: D(3, 1), qty: 1, eur: 80 }];
  m = KP.mergeImport(m.txs, f3); eq(m.txs.length, 5, 'Deux opérations identiques dans un même fichier : conservées');
  const L = KP.fileList(m.txs); eq(L.length, 3, 'Liste des fichiers : 3'); eq(L.map(f => f.name).sort().join(',') === 'a.pdf,b.csv,c.pdf' ? 1 : 0, 1, 'Liste des fichiers : noms');
  const after = m.txs.filter(t => t.source !== 'b.csv'); eq(KP.fileList(after).length, 2, 'Retirer un fichier (✕)');
  { // rapprochement tolérant CSV/Excel + relevé PDF (données fictives)
    const T = (h, mi) => Date.UTC(2026, 4, 3, h, mi, 17), X = (o) => Object.assign({ type: 'SELL', asset: 'ZZZ', qty: 0.12345678, eur: 41.07 }, o);
    const csv = [X({ source: 'x.csv', tab: 1, date: T(10, 0) }), X({ source: 'x.csv', tab: 1, date: T(10, 0), eur: 41.071 }), X({ source: 'x.csv', tab: 1, date: T(12, 0), qty: 0.2 })];
    const pdf = [X({ source: 'y.pdf', date: T(11, 0) }), X({ source: 'y.pdf', date: T(10, 1), eur: 41.08 }), X({ source: 'y.pdf', date: T(12, 0), qty: 0.2, asset: 'WWW' })];
    let r = KP.mergeImport(csv.map(t => Object.assign({}, t)), pdf.map(t => Object.assign({}, t)));
    eq(r.txs.length, 4, 'CSV + PDF : heure décalée (fuseau) et centimes près fusionnés un-pour-un');
    eq(r.txs.filter(t => t.source === 'y.pdf').length, 3, 'CSV + PDF : le PDF reste maître');
    r = KP.mergeImport([X({ source: 'x.csv', tab: 1, date: T(10, 0) })], [X({ source: 'y.pdf', date: T(10, 0), qty: 0.1235 }), X({ source: 'y.pdf', date: T(13, 30) }), X({ source: 'y.pdf', date: T(10, 0), type: 'BUY' })]);
    eq(r.txs.length, 4, 'CSV + PDF : quantité, heure ou type différents -> pas de fusion');
    r = KP.mergeImport([X({ source: 'x.pdf', date: T(10, 0) })], [X({ source: 'y.pdf', date: T(11, 0) })]);
    eq(r.txs.length, 2, 'Deux PDF : pas de rapprochement tolérant');
    r = KP.mergeImport([X({ source: 'x.csv', tab: 1, date: T(10, 0) })], [X({ source: 'y.csv', tab: 1, date: T(11, 0) })]);
    eq(r.txs.length, 2, 'Deux CSV : pas de rapprochement tolérant');
  }
  { const A9 = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), H9 = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), C9 = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
    eq(/role="progressbar"[^>]*aria-valuenow/.test(H9) && /id="progress" aria-live="polite"/.test(H9) && !/<progress id="bar"/.test(H9) ? 1 : 0, 1, 'Progression : barre pleine largeur accessible, texte annoncé');
    eq(!/sur \$\{tot\}|Cours récupérés/.test(A9) && /Lecture de vos fichiers…/.test(A9) && /Récupération des cours…/.test(A9) && /Génération du formulaire 2086…/.test(A9) && !/Calcul de vos plus-values/.test(A9) && /lecture: \[0, 25\], cours: \[25, 90\], fin: \[90, 100\]/.test(A9) && /bar\.at\(98\); await breathe\(\); renderResults\(\); bar\.end\(!failed\)/.test(A9) && !/Math\.min\(97/.test(A9) && /if \(v > val\)/.test(A9) && /if \(tot !== lastT\) \{ lo = val;/.test(A9) && !/kxshine/.test(C9) ? 1 : 0, 1, 'Progression : réelle pondérée, sans numéros, jamais de recul, pas de plafond arbitraire');
    eq(/requestAnimationFrame\(tick\)/.test(A9) && !/setInterval\(/.test(A9.slice(A9.indexOf('function progBar'), A9.indexOf("$('#run').onclick"))) ? 1 : 0, 1, 'Progression : animation requestAnimationFrame, sans minuterie à paliers');
    { /* Simulation : rAF factice, réponses de cours irrégulières (rafale puis attente) */
      const src = A9.slice(A9.indexOf('  const SEG ='), A9.indexOf('  const PLABEL')) + A9.slice(A9.indexOf('  function progBar'), A9.indexOf("  $('#run').onclick"));
      let now = 0, q = []; const el = () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, hidden: true, textContent: '', className: '' });
      const els = { '#barwrap': el(), '#bar': el(), '#barfill': el(), '#progress': el() };
      const sb = { $: s => els[s], Date: { now: () => now }, window: {}, requestAnimationFrame: f => { q.push(f); return q.length; }, performance: { now: () => now }, cancelAnimationFrame() {}, setTimeout: (f) => 1, clearTimeout() {}, clearInterval() {}, PLABEL: () => '' };
      const pb = new Function(...Object.keys(sb), src + '; return progBar;')(...Object.values(sb))();
      const vals = []; const run = ms => { for (let i = 0; i < ms / 16; i++) { now += 16; const f = q; q = []; f.forEach(g => g(now)); vals.push(parseFloat((els['#barfill'].style.transform || 'scaleX(0)').slice(7)) * 100); } };
      pb.start(false); pb.unit('lecture', 1, 1); run(2100); pb.unit('cours', 0, 10);
      pb.unit('cours', 5, 10); run(300); const afterBurst = vals[vals.length - 1]; run(4000); const afterWait = vals[vals.length - 1];
      let back = 0, maxJump = 0; for (let i = 1; i < vals.length; i++) { if (vals[i] < vals[i - 1] - 1e-9) back++; maxJump = Math.max(maxJump, vals[i] - vals[i - 1]); }
      eq(back, 0, 'Progression fluide : jamais de recul');
      eq(afterBurst < 25 + 65 * 5 / 10 + 0.01 && afterWait > afterBurst + 1 && afterWait < 25 + 65 * 6 / 10 ? 1 : 0, 1, 'Progression fluide : avance douce pendant l’attente, sans dépasser la prochaine réponse');
      eq(maxJump < 6 ? 1 : 0, 1, 'Progression fluide : pas de saut brutal (' + maxJump.toFixed(2) + ')');
      pb.unit('cours', 10, 10); pb.at(90); run(200); const g0 = vals[vals.length - 1]; run(3000); const g1 = vals[vals.length - 1];
      eq(g1 > g0 + 1 && g1 < 98 ? 1 : 0, 1, 'Génération : avance continue vers 98 % sans se figer (' + g0.toFixed(1) + ' → ' + g1.toFixed(1) + ')');
      pb.end(true); const e0 = vals.length; run(32); const firstAfter = vals[vals.length - 1]; run(500);
      let jEnd = 0; for (let i = e0; i < vals.length; i++) jEnd = Math.max(jEnd, vals[i] - vals[i - 1]);
      eq(firstAfter < 100 && jEnd < 2 && els['#barfill'].style.transform === 'scaleX(1.0000)' ? 1 : 0, 1, 'Progression : fin en glissement (~400 ms) jusqu’à 100 %, sans saut');
      eq(/const breathe = \(\) => new Promise\(r => requestAnimationFrame\(\(\) => setTimeout\(r, 0\)\)\)/.test(A9) && (A9.match(/await breathe\(\)/g) || []).length >= 5 ? 1 : 0, 1, 'Génération : l’interface respire entre les gros calculs'); }
    eq(/READ_MIN_MS = 2000/.test(A9) && /25 \* el \/ READ_MIN_MS/.test(A9) && /prefers-reduced-motion/.test(A9) && /setTimeout\(fin, rest\)/.test(A9) ? 1 : 0, 1, 'Progression : « Lecture de vos fichiers… » affichée au moins 2 s, montée fluide 0 → 25 %');
    eq(/linear-gradient\(90deg,#22d3ee,#10b981\);box-shadow:[^;]*;transition:transform \.12s linear/.test(C9) && /prefers-reduced-motion:reduce\)\{\.kxfill\{transition:none\}/.test(C9) ? 1 : 0, 1, 'Progression : bleu-vert avec halo, fluide, mouvement réduit respecté');
    eq(/header \.sub\{font-size:1\.04em;font-weight:700[^}]*color:#fff[^}]*text-shadow/.test(C9) && !/header \.sub\{[^}]*animation/.test(C9) && !/#f59e0b\)?;box-shadow|kxfill\{[^}]*#f59e0b/.test(C9) ? 1 : 0, 1, 'Sous-titre blanc sobre, contour gris, sans animation ; barre sans orange'); }
  const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8'); eq(/function autoRun\(\)[^]*?\$\('#run'\)\.click\(\)[^]*?function renderFiles/.test(A) ? 1 : 0, 0, 'L’import ne lance plus le calcul'); }
// CSP : chaque hôte appelé par le code doit figurer dans connect-src
{
  const fs = require('fs'), html = fs.readFileSync(__dirname + '/index.html', 'utf8'), csp = (html.match(/connect-src ([^;"]*)/) || [])[1] || '';
  const hosts = [...new Set((fs.readFileSync(__dirname + '/pipeline.js', 'utf8') + fs.readFileSync(__dirname + '/app.js', 'utf8')).match(/https:\/\/[a-z0-9.-]+/g).concat(['uk-engine.js', 'de-engine.js', 'ca-engine.js', 'us-engine.js'].flatMap(f => [...fs.readFileSync(__dirname + '/' + f, 'utf8').matchAll(/(?:fetch|getJson)\('(https:\/\/[a-z0-9.-]+)/g)].map(m => m[1]))))] // v2.54 : moteurs pays inclus (la Banque du Canada manquait).filter(h => !/impots|github|ko-fi\.com/.test(h)); // ko-fi.com : simple lien de navigation, jamais appelé
  { const H = fs.readFileSync(__dirname + '/index.html', 'utf8'), D = (H.match(/<dialog id="privacy"[\s\S]*?<\/dialog>/) || [''])[0], A = fs.readFileSync(__dirname + '/app.js', 'utf8'), P = fs.readFileSync(__dirname + '/pipeline.js', 'utf8');
    eq(D ? 1 : 0, 1, 'Panneau vie privée présent');
    eq(H.includes('<footer><span class="law">Art. 150 VH bis CGI') && !/footline|Fiscalité Française<\/span>/.test(H) ? 1 : 0, 1, 'Pied de page sans répétition du titre');
    eq(/<\/footer>\s*(<p class="kofifoot">[\s\S]*?<\/p>\s*)?(<dialog id="why"[\s\S]*?<\/dialog>\s*)?<p class="privlink">(<span id="kxcopy">[^<]*<\/span> · )?<a href="#vie-privee" id="privopen">/.test(H) ? 1 : 0, 1, 'Lien discret sous le pied de page'); eq(!/class="signature"/.test(H) ? 1 : 0, 1, 'Plus de signature en pied de page (seulement sous le logo)'); eq(/<h1>Kry<span class="ptax">ptax<\/span><\/h1>/.test(H) && !/class="hsig"|Made by/.test(H) && /<span id="kxcopy">© 2026 Damien K\. Metzler · Usage commercial interdit<\/span> · <a href="#vie-privee" id="privopen">Mentions légales<\/a><span id="kxcookies-w" hidden> · <a href="#cookies" id="kxcookies">Gérer les cookies<\/a><\/span> · <a href="mailto:sanarkor\.app@gmail\.com" id="kxcontact">Contact<\/a>/.test(H) ? 1 : 0, 1, 'v2.85 : plus de signature sous le logo ; pied de page « © 2026 Damien K. Metzler · Usage commercial interdit · Mentions légales · Contact »'); { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'); eq(/addEventListener\('resize', run\)/.test(AP) && /fonts\.ready\.then\(run\)/.test(AP) && /new ResizeObserver\(run\)/.test(AP) && /addEventListener\('load', run\)/.test(AP) && /getImageData/.test(AP) && /setTimeout\(run, 300\); setTimeout\(run, 1000\)/.test(AP) && /canvasFont\(h, 'ptax'/.test(AP) && /const L = L0 \+ \(PC \? 0\.16 \* px : 0\);/.test(AP) && /a0\[0\] \* k \+ \(PC \? 38 : 0\)/.test(AP) && /matchMedia\('\(min-width: 768px\)'\)\.matches && !matchMedia\('\(pointer: coarse\)'\)/.test(AP) ? 1 : 0, 1, 'Signature : de la hampe du p au bord du x, mesurée (encre réelle), recalculée au resize et après les polices'); } eq((H.match(/seul responsable de la vérification de ses données et de sa déclaration auprès de l'administration fiscale/g) || []).length, 2, 'Avertissement de non-responsabilité : pied de page + mentions légales');
    eq(new RegExp(['rev', 'olut'].join(''), 'i').test(D + H.replace(/<details class="plats"[\s\S]*?<\/details>/g, '').replace(/<[^>]*>/g, '')) || /code ouvert/i.test(D + H.replace(/<[^>]*>/g, '')) ? 1 : 0, 0, 'Ni nom de plateforme (hors volet des plateformes reconnues, v3.03) ni « code ouvert »');
    eq(/style="/.test(H + A) ? 1 : 0, 0, 'Aucun style inline (CSP)');
    eq(/goatcounter|gtag|plausible|analytics|document\.cookie|cryptocompare|cckey/i.test(H + A + P) ? 1 : 0, 0, 'Pas de mesure d’audience, cookie ni clé API');
    const names = {'api.binance.com':'Binance','data-api.binance.vision':'Binance','api.gateio.ws':'Gate.io','www.okx.com':'OKX','coins.llama.fi':'DefiLlama','api.bitget.com':'Bitget','www.bitstamp.net':'Bitstamp','api.crypto.com':'Crypto.com','api.exchange.coinbase.com':'Coinbase','api.kraken.com':'Kraken','api.coingecko.com':'CoinGecko','api.geckoterminal.com':'GeckoTerminal','api.frankfurter.dev':'Frankfurter','www.bankofcanada.ca':'Banque du Canada'};
    const used = [...new Set((P + A).match(/https:\/\/[a-z0-9.-]+/g).map(u => u.slice(8)).concat(['www.bankofcanada.ca']))].filter(h => h !== 'ko-fi.com'); // lien de don (navigation), pas une source de cours
    eq(used.filter(h => !names[h] || !D.includes(names[h])).length, 0, 'Chaque source appelée est citée');
    eq(Object.keys(names).filter(h => !used.includes(h)).length, 0, 'Aucune source citée non appelée');
    eq(D.includes('Réinitialiser') && D.includes('un conseil fiscal') ? 1 : 0, 1, 'Réinitialiser + aide au calcul cités'); }
  { const A2 = fs.readFileSync(__dirname + '/app.js', 'utf8'); eq(/Aucune erreur<\/div>'\)[^\n]*\.join\(''\) \+ specialNote\(X\.special\(txs, fyear\)\) \+ tot/.test(A2) && /<details class="note spec" id="special">/.test(A2) && A2.includes('Voir le PDF') ? 1 : 0, 1, 'Message replié « opérations particulières » sous « Aucune erreur »'); }
  eq(/connect-src [^;"]*\*/.test(html) || / https:\/\/[^ ;"]*\/[^ ;"]/.test((html.match(/connect-src [^;"]*/) || [''])[0]) || hosts.length < 14 ? 1 : 0, 0, 'CSP connect-src : origines exactes, sans joker (' + hosts.length + ' hôtes, dont www.bankofcanada.ca : ' + hosts.includes('https://www.bankofcanada.ca') + ')');
  const miss = hosts.filter(h => !csp.split(/\s+/).includes(h)); eq(miss.length, 0, 'CSP connect-src couvre tous les hôtes appelés' + (miss.length ? ' (manque ' + miss.join(', ') + ')' : ''));
}

/* Cours : table d'identifiants, alias, ordre DefiLlama, contrôle croisé > 30 % (sources simulées, données fictives) */
(async () => {
  const P = require('./pipeline.js'), IDS = require('./ids.js'), H = 3600000, t0 = Date.UTC(2025, 0, 10, 12);
  eq(Object.keys(IDS.ids).length > 900 ? 1 : 0, 1, 'Table symbole→id embarquée (top 1000)');
  eq(IDS.ids.BTC === 'bitcoin' ? 1 : 0, 1, 'Table : BTC → bitcoin');
  function mock(binPrice, llamaPrice) {
    const calls = [];
    const f = async u => { calls.push(u); const R = (j, st = 200) => ({ status: st, json: async () => j });
      if (/coingecko\.com\/api\/v3\/search/.test(u)) return R({ coins: [] });
      if (/klines\?symbol=EURUSDT/.test(u)) { const st = +u.match(/startTime=(\d+)/)[1]; return R(st > t0 + 5 * H ? [] : Array.from({ length: 12 }, (_, i) => [t0 - 5 * H + i * H, '1'])); }
      const m = u.match(/klines\?symbol=([A-Z0-9]+)&.*startTime=(\d+)/);
      if (m) { if (!binPrice || !/USDT$/.test(m[1]) || !/^(XMR|ETH|ONE)USDT$/.test(m[1])) return R({ code: -1121 }); const st = +m[2]; return R(st > t0 + 5 * H ? [] : Array.from({ length: 12 }, (_, i) => [t0 - 5 * H + i * H, String(binPrice)])); }
      const l = u.match(/coins\.llama\.fi\/chart\/coingecko:([a-z0-9-]+)/);
      if (l) return R({ coins: llamaPrice ? { ['coingecko:' + l[1]]: { prices: Array.from({ length: 12 }, (_, i) => ({ timestamp: (t0 - 5 * H + i * H) / 1000, price: llamaPrice })) } } : {} });
      return R({ code: '51001', label: 'INVALID', error: 'x' }, 400);
    }; f.calls = calls; return f;
  }
  let f = mock(0, 150), S = P.makeSources(f, { gap: 0 }), r = await S.series('XMR', t0, t0);
  eq(r && r.src === 'DefiLlama' ? 1 : 0, 1, 'XMR (absent de Binance) : DefiLlama via id monero');
  eq(f.calls.some(u => /gateio|okx\.com|bitget/.test(u)) ? 1 : 0, 0, 'Id connu : DefiLlama essayé avant Gate.io / OKX / Bitget');
  eq(f.calls.some(u => /coingecko\.com\/api\/v3\/search/.test(u)) ? 1 : 0, 0, 'Aucune recherche CoinGecko à l’exécution');
  f = mock(100, 105); S = P.makeSources(f, { gap: 0 }); r = await S.series('XMR', t0, t0);
  eq(r && r.src === 'Binance USDT' && !r.suspect ? 1 : 0, 1, 'Écart < 30 % : Binance gardé, pas d’alerte');
  f = mock(100, 300); S = P.makeSources(f, { gap: 0 }); r = await S.series('XMR', t0, t0);
  eq(r && r.src === 'DefiLlama' && r.suspect ? 1 : 0, 1, 'Écart > 30 % : DefiLlama retenu et actif « à vérifier »');
  f = mock(100, 105); S = P.makeSources(f, { gap: 0 }); r = await S.series('XMR', t0 - 48 * H, t0);
  eq(r && r.partial && S.assetDiag.XMR.some(x => /partiel, complété/.test(x)) && r.s[Math.floor(t0 / H)] > 0 ? 1 : 0, 1, 'Série partielle (paire listée tard) : complétée par les sources suivantes, pas acceptée telle quelle');
  { // cours à la minute / à la seconde (sources simulées, aucune donnée réelle)
    const M0 = Date.UTC(2025, 2, 3, 14, 27), calls = [];
    const fm = async u => { calls.push(u); const R = (j, st = 200) => ({ status: st, json: async () => j }), st = +((u.match(/startTime=(\d+)/) || [])[1] || 0);
      if (/ticker\/price/.test(u)) return R(['AAAEUR', 'EURUSDT', 'BBBUSDT'].concat(Array.from({ length: 60 }, (_, i) => 'PAD' + i + 'USDT')).map(symbol => ({ symbol, price: '1' })));
      if (/aggTrades\?symbol=AAAEUR/.test(u)) return R([{ p: '12.5', T: st + 300 }]);
      if (/klines\?symbol=AAAEUR&interval=1m/.test(u)) return R([[st, '12', '12', '12', '12']]);
      if (/klines\?symbol=EURUSDT&interval=1m/.test(u)) return R([[st, '1.25']]);
      if (/klines\?symbol=BBBUSDT&interval=1m/.test(u)) return R([[st + 86400e3, '9']]); // paire listée plus tard : bougie d'une autre minute, refusée
      if (/klines|aggTrades/.test(u)) return R({ code: -1121 }, 400);
      if (/okx\.com.*BBB-USDT&bar=1m/.test(u)) return R({ code: '0', data: [[String(M0), '5']] });
      return R({ code: '51001', data: [] });
    };
    const S2 = P.makeSources(fm, { gap: 0 });
    let q = await S2.minute('AAA', M0 + 7000); eq(q && q.k === 'seconde' && q.p === 12.5 && q.src === 'Binance' ? 1 : 0, 1, 'Minute : relevé avec secondes → cours à la seconde (Binance aggTrades)');
    q = await S2.minute('AAA', M0); eq(q && q.k === 'minute' && q.p === 12 ? 1 : 0, 1, 'Minute : bougie Binance 1 min de la minute exacte');
    q = await S2.minute('BBB', M0 + 20e3); eq(q && q.k === 'minute' && q.src === 'OKX' && q.p === 4 ? 1 : 0, 1, 'Minute : bougie d’une autre minute refusée, repli OKX 1 min converti en € (USDT → €)');
    q = await S2.minute('CCC', M0); eq(q, null, 'Minute : aucune source → null (repli sur le cours horaire)');
    eq(calls.filter(u => /binance/.test(u) && /symbol=(CCC|AAAUSDT|BBBEUR)/.test(u)).length + calls.filter(u => /ticker\/price/.test(u)).length, 1, 'Paires Binance inexistantes jamais demandées (liste des paires chargée une seule fois)');
    eq(calls.some(u => /coinbase|bitstamp/.test(u) && /AAA|aaa|BBB|bbb/.test(u)) ? 1 : 0, 0, 'Minute : Binance/OKX ont la bougie → aucun appel Coinbase/Bitstamp (calcul inchangé)');
    { // repli € Coinbase puis Bitstamp (sources simulées) ; USDT/EUR via Bitstamp si Binance n'a pas EURUSDT
      const S = M0 / 1000, c3 = [];
      const fb = async u => { c3.push(u); const R = (j, st = 200) => ({ status: st, json: async () => j });
        if (/ticker\/price/.test(u)) return R(['GGGUSDT'].concat(Array.from({ length: 60 }, (_, i) => 'PAD' + i + 'USDT')).map(symbol => ({ symbol, price: '1' })));
        if (/klines|aggTrades/.test(u)) return R({ code: -1121 }, 400);
        if (/coinbase.*DDD-EUR/.test(u)) return R([[S + 60, 1, 1, 21, 21, 3], [S, 1, 1, 20, 20.5, 2]]);
        if (/coinbase.*FFF-EUR/.test(u)) throw new Error('réseau simulé');
        if (/coinbase/.test(u)) return R([]);
        if (/bitstamp.*eeeeur/.test(u)) return R({ data: { ohlc: [{ timestamp: String(S - 60), open: '7', close: '7.5', volume: '1' }] } });
        if (/bitstamp.*usdteur/.test(u)) return R({ data: { ohlc: [{ timestamp: String(S), open: '0.8', close: '0.8', volume: '5' }] } });
        if (/bitstamp/.test(u)) return R({ data: { ohlc: [] } });
        if (/okx\.com.*GGG-USDT&bar=1m/.test(u)) return R({ code: '0', data: [[String(M0), '10']] });
        return R({ code: '51001', data: [] });
      };
      const S3 = P.makeSources(fb, { gap: 0 });
      eq(P.precLabel({ k: 'minute', src: 'Bitstamp ±1 min' }) + ' | ' + P.precLabel({ k: 'minute', src: 'Coinbase' }) === 'cours à la minute (Bitstamp ±1 min) | cours à la minute (Coinbase)' ? 1 : 0, 1, 'Minute repli : source exacte dans le libellé de précision');
      let r = await S3.minute('DDD', M0); eq(r && r.k === 'minute' && r.src === 'Coinbase' && r.p === 20 ? 1 : 0, 1, 'Minute repli : Coinbase €, bougie de la minute exacte (ouverture)');
      r = await S3.minute('EEE', M0); eq(r && r.k === 'minute' && r.src === 'Bitstamp ±1 min' && r.p === 7.5 ? 1 : 0, 1, 'Minute repli : Bitstamp € à ±1 min (clôture de la minute d’avant), source « Bitstamp ±1 min »');
      r = await S3.minute('FFF', M0); eq(r == null ? 1 : 0, 1, 'Minute repli : échec réseau Coinbase et rien chez Bitstamp → pas de cours minute (repli sur le cours horaire)');
      r = await S3.minute('GGG', M0); eq(r && r.src === 'OKX' && Math.abs(r.p - 8) < 1e-9 ? 1 : 0, 1, 'Minute : USDT/EUR absent chez Binance → repli Bitstamp USDT/EUR (10 USDT × 0,8 = 8 €)');
      eq(c3.some(u => /api\.exchange\.coinbase\.com|www\.bitstamp\.net/.test(u)) && !c3.some(u => /[?&](amount|qty|quantity)=/.test(u)) ? 1 : 0, 1, 'Minute repli : seuls la paire et l’horodatage partent (aucun montant)');
    }
    eq(P.hasTime(M0 + 7000) && !P.hasTime(Date.UTC(2025, 2, 3)) ? 1 : 0, 1, 'Heure présente détectée ; date seule → cours journalier');
    const cache = { ['AAA|m' + Math.floor(M0 / 60e3)]: 12, ['AAA|m' + Math.floor(M0 / 60e3) + 's']: 'minute|Binance', ['BBB|h' + Math.floor(M0 / 36e5)]: 4, 'BBB|src': 'OKX' };
    const fn = P.priceLookup([], cache, {}, { zeroIfUnknown: true }); fn('AAA', M0); fn('BBB', M0); fn('ZZZ', M0);
    const cp = P.cessionPrec(fn, { date: M0, detail212: [{ asset: 'AAA' }, { asset: 'BBB' }] });
    eq(cp.n === 2 && cp.nMin === 1 && cp.k === 'horaire' && P.precLabel(cp) === 'cours horaire (OKX)' && P.precLabel(fn.prec.get('AAA|' + M0)) === 'cours à la minute (Binance)' ? 1 : 0, 1, 'Précision par cession : la moins précise l’emporte, 1 opération à la minute sur 2');
    eq(P.cessionPrec(fn, { date: M0, detail212: [{ asset: 'ZZZ' }] }).k === 'estimé' ? 1 : 0, 1, 'Précision : cours introuvable → « cours estimé »');
  }
  f = mock(2000, 2000); S = P.makeSources(f, { gap: 0 }); r = await S.series('ETH2.S', t0, t0);
  eq(r && f.calls.some(u => /symbol=ETHUSDT/.test(u)) ? 1 : 0, 1, 'Alias Kraken ETH2.S → ETH');
  f = mock(0, 0.5); S = P.makeSources(f, { gap: 0 }); r = await S.series('MATIC', t0, t0);
  eq(f.calls.some(u => /coingecko:matic-network/.test(u)) ? 1 : 0, 1, 'MATIC → id matic-network (renommé POL)');
  f = mock(0, 0.5); S = P.makeSources(f, { gap: 0 }); await S.series('ONE', t0, t0); await S.series('MKR', t0, t0); await S.series('FXS', t0, t0);
  eq(['coingecko:harmony', 'coingecko:maker', 'coingecko:frax-share'].every(x => f.calls.some(u => u.includes(x))) ? 1 : 0, 1, 'Homonymes corrigés : ONE→harmony, MKR→maker, FXS→frax-share');
  /* Titulaire des relevés (noms fictifs) */
  const hA = P.holderFromLines(['Relevé de compte crypto', 'Nom du compte Alice Martin', 'Période 1 mai 2026']);
  const hB = P.holderFromRows([['Date', 'Crypto', 'Titulaire'], ['2026-01-01', 'AAA', 'MARTIN  Alicé']]);
  const hC = P.holderFromRows([['Date', 'Crypto', 'Account name'], ['2026-01-01', 'AAA', 'Bruno Petit']]);
  const hN = P.holderFromLines(['Relevé crypto (FICTIF)', 'Symbole Type Quantité']);
  eq(hA === 'Alice Martin' ? 1 : 0, 1, 'Titulaire lu dans l’en-tête PDF');
  eq(P.normName(hA) === P.normName(hB) ? 1 : 0, 1, 'Mêmes noms (casse, accents, ordre prénom/nom inversé) : identiques');
  eq(hN, '', 'Relevé sans nom : aucun titulaire');
  let HH = P.checkHolders({ 'a.pdf': hA, 'b.csv': hB, 'n.pdf': hN }, ['a.pdf', 'b.csv', 'n.pdf']);
  eq(HH.status === 'ok' && HH.n === 2 ? 1 : 0, 1, 'Même titulaire sur 2 fichiers (le relevé sans nom ne bloque rien)');
  HH = P.checkHolders({ 'a.pdf': hA, 'b.csv': hB, 'c.csv': hC }, ['a.pdf', 'b.csv', 'c.csv']);
  eq(HH.status === 'conflict' && HH.bad.join() === 'c.csv' && HH.a === 'A. M.' && HH.b === 'B. P.' ? 1 : 0, 1, 'Noms différents : conflit, fichier fautif repéré, noms masqués');
  eq(P.checkHolders({ 'x.pdf': '', 'y.pdf': '' }).status === 'none' ? 1 : 0, 1, 'Aucun nom : pas de message');
  eq(P.checkHolders({ 'a.pdf': 'Alice Martin', 'c.pdf': 'Anna Moreau' }).a.includes('…') ? 1 : 0, 1, 'Mêmes initiales : masque plus long pour distinguer');
  const appS = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  eq(/sigs\[nm\(k\)\] === curSig/.test(appS) && /même nom qu’un fichier déjà ajouté mais contenu différent/.test(appS) && /id="openrecv"/.test(appS) && /E\.checkBalances\(E\.statementTxs\(txs\)/.test(appS) ? 1 : 0, 1, 'v3.03 : plusieurs exchanges — même nom de fichier accepté si contenu différent, dépôts orphelins signalés, soldes du relevé isolés');
  eq(/Fichier déjà ajouté, ignoré/.test(appS) && /H.status === 'conflict'/.test(appS) ? 1 : 0, 1, 'Doublon de fichier ignoré, Valider bloqué en cas de conflit');
  /* Reprise automatique : sources en échec intermittent (simulées) */
  {
    const T = Date.UTC(2026, 1, 3, 10), txr = [{ id: 'r1', date: T - 86400e3, type: 'BUY', asset: 'AAA', qty: 2, eur: 20, fee: 0 }, { id: 'r2', date: T, type: 'SELL', asset: 'AAA', qty: 1, eur: 0, fee: 0 }, { id: 'r3', date: T, type: 'SELL', asset: 'ZZZ', qty: 1, eur: 0, fee: 0 }, { id: 'r0', date: T - 2 * 86400e3, type: 'BUY', asset: 'ZZZ', qty: 1, eur: 5, fee: 0 }];
    let calls = 0; const rot = [], waits = [];
    const mk = k => { rot.push(k); return { series: async (a, f, t) => { if (a === 'ZZZ') return null; calls++; if (calls < 3) return undefined; const s = {}; for (let h = Math.floor(f / 3600e3) - 3; h <= Math.floor(t / 3600e3) + 3; h++) s[h] = 12; return { s, src: 'Test' }; }, fxRange: async () => ({}), stats: {}, assetDiag: {} }; };
    const c = {}, r = await P.prepareRetry(txr, mk, c, () => {}, { unit: 1, onRetry: k => waits.push(k), concurrency: 1 });
    eq(r.failed.length, 0, 'Échec réseau intermittent : reprise automatique jusqu’au succès');
    eq(r.tries, 2, 'Deux nouvelles tentatives');
    eq(rot.join() === '0,1,2' ? 1 : 0, 1, 'Nouvelles sources (rotation) à chaque tentative');
    eq(c['ZZZ|none'], 1, '« Aucun cours existant » : pas de boucle sur cet actif');
    { // périmètre : seulement les cryptos identifiées des imports, aux dates utiles (données fictives)
      const D = 86400e3, T1 = Date.UTC(2025, 5, 10, 9, 14), T2 = Date.UTC(2026, 2, 5, 15, 2), asked = [];
      const tx = [{ id: 'p1', date: T1 - 9 * D, type: 'BUY', asset: 'AAA', qty: 3, eur: 30, fee: 0 }, { id: 'p2', date: T1 - 8 * D, type: 'BUY', asset: 'BBB', qty: 1, eur: 10, fee: 0 }, { id: 'p3', date: T1 - 7 * D, type: 'BUY', asset: 'QQQ', qty: 1, eur: 4, fee: 0 },
        { id: 'p4', date: T1 - 5 * D, type: 'STAKING', asset: 'CCC', qty: 1, eur: 0, fee: 0 }, { id: 'p5', date: T1, type: 'SELL', asset: 'AAA', qty: 1, eur: 12, fee: 0 }, { id: 'p6', date: T2, type: 'SELL', asset: 'AAA', qty: 1, eur: 15, fee: 0 }];
      const src = { known: async a => a !== 'QQQ', series: async (a, f, t) => { asked.push(['h', a, f, t]); const o = {}; for (let h = Math.floor(f / 36e5) - 3; h <= Math.floor(t / 36e5) + 3; h++) o[h] = 7; return { s: o, src: 'Test' }; },
        minute: async (a, ts) => { asked.push(['m', a, ts]); return a === 'BBB' ? { p: 9, src: 'Test', k: 'minute' } : null; }, fxRange: async () => ({}), stats: {}, assetDiag: {} };
      const c2 = {}, fz = await P.prepare(tx, src, c2, () => {}, { until: Date.UTC(2026, 0, 1), check: false });
      eq(asked.some(x => x[1] === 'QQQ') ? 1 : 0, 0, 'Périmètre : aucune requête pour un symbole non identifié (signalé)');
      eq(fz.unknown.join() === 'QQQ' ? 1 : 0, 1, 'Périmètre : symbole non identifié remonté à l’interface');
      eq(asked.some(x => x[1] === 'CCC' && (x[2] === T1 - 5 * D)) ? 1 : 0, 0, 'Périmètre : aucun cours demandé à la date d’un revenu (staking)');
      eq(asked.some(x => x[1] === 'CCC' && x[2] === T1) ? 1 : 0, 1, 'Crypto reçue en staking puis détenue : valorisée à la cession');
      eq(asked.some(x => (x[2] || 0) >= Date.UTC(2026, 0, 1) || (x[3] || 0) >= Date.UTC(2026, 0, 1)) ? 1 : 0, 0, 'Périmètre : aucune requête pour une date hors de l’année choisie');
      eq(asked.every(x => tx.some(t => t.asset === x[1])) ? 1 : 0, 1, 'Journal des requêtes : seulement des symboles présents dans le fichier importé');
      eq(asked.filter(x => x[0] === 'h' && x[1] === 'BBB').length, 0, 'Cours horaire inutile quand le cours à la minute est trouvé');
      eq(asked.some(x => x[0] === 'm' && x[1] === 'BBB' && x[2] === T1) ? 1 : 0, 1, 'Valeur du portefeuille à la cession : crypto détenue (non vendue) bien demandée');
    }
    { // alerte ≈ / relance : seulement les cryptos qui comptent (données fictives)
      const D = 86400e3, T1 = Date.UTC(2026, 5, 10, 9, 14);
      const tx = [{ id: 'q1', date: T1 - 9 * D, type: 'BUY', asset: 'AAA', qty: 3, eur: 30, fee: 0 }, { id: 'q2', date: T1 - 8 * D, type: 'INTEREST', asset: 'RWD', qty: 5, eur: 0, fee: 0 },
        { id: 'q3', date: T1 - 7 * D, type: 'BUY', asset: 'HLD', qty: 1, eur: 4, fee: 0 }, { id: 'q4', date: T1, type: 'SELL', asset: 'AAA', qty: 1, eur: 12, fee: 0 }];
      const c3 = { ['AAA|h' + Math.floor(T1 / 36e5)]: 10 }, fq = P.priceLookup(tx, c3, {}, { zeroIfUnknown: true }), rq = E.compute(tx, fq), yq = E.byYear(rq)[2026].cessions;
      const A1 = P.alertAssets(tx, yq, fq, c3, {});
      eq(rq.cessions.length === 1 && isFinite(yq[0].l224) ? 1 : 0, 1, 'Récompense sans cours : résultat calculé');
      eq(A1.ign.join() === 'RWD' && !A1.est.includes('RWD') && !A1.retry.includes('RWD') ? 1 : 0, 1, 'Récompense seule sans cours : pas d’alerte ≈ ni de relance, signalée à part');
      eq(A1.est.includes('HLD') && A1.retry.includes('HLD') ? 1 : 0, 1, 'Crypto détenue (achetée) sans cours, nécessaire à la 212 : alerte et relance');
      const tx2 = tx.concat([{ id: 'q5', date: T1 + D, type: 'SELL', asset: 'HLD', qty: 1, eur: 5, fee: 0 }]), f2 = P.priceLookup(tx2, c3, {}, { zeroIfUnknown: true }), y2 = E.byYear(E.compute(tx2, f2))[2026].cessions;
      const A2 = P.alertAssets(tx2, y2, f2, c3, {}); eq(A2.est.includes('HLD') && A2.retry.includes('HLD') ? 1 : 0, 1, 'Crypto cédée sans cours : alerte et relance');
      const A3 = P.alertAssets(tx2, y2, f2, Object.assign({ 'HLD|none': 1 }, c3), {}); eq(A3.est.includes('HLD') && !A3.retry.includes('HLD') ? 1 : 0, 1, 'Cours inexistant (aucune source) : alerte mais pas de relance');
      const c4 = Object.assign({ [P.minKey('RWD', T1 - 30 * 60e3)]: 2 }, c3), f4 = P.priceLookup(tx, c4, {}, { zeroIfUnknown: true }); E.byYear(E.compute(tx, f4));
      eq(f4('RWD', T1) === 2 && !f4.unvalued.has('RWD') ? 1 : 0, 1, 'Récompense : cours à la minute proche réutilisé (valeur incluse à la 212)');
    }
    let n2 = 0; const mkFail = () => ({ series: async () => { n2++; return undefined; }, fxRange: async () => ({}), stats: {}, assetDiag: {} });
    const r2 = await P.prepareRetry(txr.slice(0, 2).concat([{ id: 'r9', date: T - 86400e3, type: 'BUY', asset: 'BBB', qty: 1, eur: 5, fee: 0 }]), mkFail, {}, () => {}, { unit: 1, maxTries: 4 });
    eq(r2.tries === 4 && r2.failed.length === 1 ? 1 : 0, 1, 'Plafond de tentatives : arrêt puis cours ≈ et « Relancer »');
  }
  { const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), C = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
    eq((A.match(/makePdf\(/g) || []).length, 1, 'PDF : un seul point de génération');
    const d = A.slice(A.indexOf('function downloadPdf'), A.indexOf('makePdf('));
    eq(/currentBlockers\(\)[\s\S]*if \(b\.length\) \{ pdfRefused\(b\); return false; \}[\s\S]*if \(pdfBusy\) return false/.test(d) ? 1 : 0, 1, 'PDF : blocage imposé dans la génération (erreur, double clic)');
    { const dd = A.slice(A.indexOf('function downloadPdf'), A.indexOf('function specialNote')), ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
      eq(/showPdf\(/.test(dd) && !/\.download\s*=/.test(dd) ? 1 : 0, 1, 'PDF : affiché d’abord (aperçu), pas de téléchargement direct');
      eq(/id="pdfview"/.test(ih) && /id="pvsave"[^>]*>Enregistrer le PDF</.test(ih) ? 1 : 0, 1, 'Aperçu : bouton « Enregistrer le PDF » dans l’aperçu');
      eq(/a\.download = pvName/.test(A) && /getDocument\(/.test(A.slice(A.indexOf('async function showPdf'))) ? 1 : 0, 1, 'Aperçu rendu en images (pdf.js), enregistrement seulement sur demande'); }
    eq(/if \(e\.target\.id === 'pdfx'\) downloadPdf\(\);/.test(A) && !/alert\(/.test(d) ? 1 : 0, 1, 'PDF : le bouton lance directement la génération, message non bloquant');
    eq(/const RETRY_DELAY_MS = 1000, AUTO_MAX = 10;/.test(A) && /k <= 5 \? RETRY_DELAY_MS : RETRY_DELAY_MS \* Math\.min\(2 \*\* \(k - 5\), 10\)/.test(A) && !/Nouvelle tentative \$\{k\}/.test(A) && /après \$\{AUTO_MAX\} tentatives automatiques/.test(A) ? 1 : 0, 1, 'Relance auto : 1 s, plafond 10, backoff après la 5e, message final');
    eq(['fyear = +e.target.value', 'dirty = true; window.__kxDone', "data-del')) return; cancelAuto()", 'cancelAuto(); txs = []', 'cancelAuto(); save(); dirty = !!txs.length', 'seront effacés.\')) return; cancelAuto();'].filter(x => { const i = A.indexOf(x); return i > 0 && A.slice(Math.max(0, i - 60), i + x.length + 20).includes('cancelAuto()'); }).length, 6, 'Relance auto annulée : année, import, retrait de fichier, effacement, réinitialisation');
    eq(/renderResults\(\); bar\.end\(!failed\); scheduleAuto\(failed\);/.test(A) && /lastEst = new Set\(AA\.retry\.filter\(x => !unk\.includes\(x\)\)\)/.test(A) ? 1 : 0, 1, 'Relance auto : déclenchée après chaque calcul tant qu’un cours est estimé');
    const XP = require('fs').readFileSync(__dirname + '/export.js', 'utf8');
    eq(/id="precsum">\$\{esc\(precText\(PP\)\)\}<\/p>/.test(A) && !/`C\$\{i \+ 1\} \(/.test(A) ? 1 : 0, 1, 'Interface : résumé de précision seul, sans liste C1…Cn');
    eq(/c\.date\.slice\(0, 16\) \+ \(c\.prec \? '\\n' \+ c\.prec : ''\)/.test(XP) && /\['Précision des cours', x\.prec\]/.test(XP) && /pris à la minute pour \$\{P\.m\} cession/.test(A) && /const SHOW_PREC = false;/.test(A) && /withPrec\(X\.exportData/.test(A) ? 1 : 0, 1, 'PDF et interface : précision par cession + « Cours pris à la minute pour X opérations sur Y »');
    eq(['calc', 'imports', 'holders', 'import', 'cours', 'estime'].every(k => A.includes("k: '" + k + "'")) ? 1 : 0, 1, 'PDF : 6 causes bloquantes');
    eq(/#pdfx\.off\{/.test(C) && /aria-disabled/.test(A) ? 1 : 0, 1, 'PDF : bouton grisé + aria-disabled');
    }
  { const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), C = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
    eq(/<p class="sub2">[^<]*<\/p><div class="kxsafe" id="kxsafe"><p class="kxsafe-h"><span class="kxsafe-i" aria-hidden="true">🔒<\/span><span id="kxsafe-h">Vos relevés ne quittent jamais votre appareil<\/span><\/p><p class="kxsafe-p" id="kxsafe-p">À l’heure des cyberattaques[^<]*sans transmettre vos relevés à aucun organisme[^<]*<\/p><\/div><p class="kxpc" id="kxpc">💻 Astuce : Kryptax fonctionne très bien sur téléphone, mais il est encore plus confortable sur ordinateur[^<]*<\/p><\/header>/.test(ih) && /\['#kxpc', '💻 Tip: Kryptax works well on a phone/.test(AP) && /\['#kxpc', '💻 Tipp: Kryptax funktioniert gut auf dem Handy/.test(AP) && /@media \(max-width:767\.98px\)\{header \.kxpc\{display:block\}\}/.test(C) && /\['#kxsafe-h', 'Your statements never leave your device'\], \['#kxsafe-p', 'In an age of cyberattacks/.test(AP) && /\['#kxsafe-h', 'Ihre Auszüge verlassen nie Ihr Gerät'\], \['#kxsafe-p', 'In Zeiten von Cyberangriffen/.test(AP) && /header \.kxsafe\{/.test(C) && /header \.kxsafe-h\{[^}]*font-size:1\.05em/.test(C) ? 1 : 0, 1, 'v2.94–v2.95 : bandeau sécurité (titre + texte) et mention « plus confortable sur ordinateur » sur téléphone, FR, EN, DE'); }
  { const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    eq(/const old = Object\.keys\(Y\)\.filter\(k => \+k < 2019\)/.test(AP) && /Ancien investisseur : ventes antérieures à 2019 détectées/.test(AP) && /ne se déclarent pas sur le formulaire 2086/.test(AP)
      && /<p class="whylim" id="whylim">Limites connues : [^<]*ventes antérieures à 2019 relèvent d’un autre régime[^<]*<\/p><\/div><\/dialog>/.test(ih) && /\['#whylim', 'Known limits: /.test(AP) && /\['#whylim', 'Bekannte Grenzen: /.test(AP) ? 1 : 0, 1, 'v2.96 : avertissement « ancien investisseur » (ventes avant 2019, France) + « Limites connues » dans Pourquoi Kryptax (FR, EN, DE)'); }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(/const file = \{ name: anonName\(file0\.name, holder0 \+ ' ' \+ hw\) \}/.test(AP) && /anonKeep\(r\.fiat, holder0\)\.join\('\\n'\); localStorage\.setItem\('kryptax\.fiat'/.test(AP) && /const name = uniqName\(anonName\(name0, KP\.holderFromRows\(rows\)\)\)/.test(AP)
      && /Ce qui est gardé est anonymisé automatiquement/.test(ih) && /sur un ordinateur partagé, cochez « Ne rien mémoriser »/.test(ih) && /What is kept is anonymized automatically/.test(AP) && /Was gespeichert wird, wird automatisch anonymisiert/.test(AP) ? 1 : 0, 1, 'v2.97 : anonymisation automatique de ce qui est conservé (nom de fichier, lignes du relevé) + conseil ordinateur partagé (FR, EN, DE)'); }
  { const pv = (require('fs').readFileSync(__dirname + '/index.html', 'utf8').match(/<dialog id="privacy"[\s\S]*?<\/dialog>/) || [''])[0];
    eq(!/pub vidéo|régie/i.test(pv) && !/pas de publicité/.test(pv) && /annonce peut s'afficher au calcul \(résultat flouté jusqu'à sa fermeture\) ou à la génération d'un PDF/.test(pv) && /Pendant la bêta, toutes les annonces sont fictives et ne déposent aucun cookie\. Par la suite, de vraies annonces pourront s'afficher/.test(pv) && /Votre choix vous sera demandé avant/.test(pv) && /Le contenu de vos relevés n'est jamais transmis aux annonceurs/.test(pv) && !/pas de cookie|pas de traceur|pas de pistage|mesure d'audience/.test(pv) && !new RegExp(['rev', 'olut'].join(''), 'i').test(pv) ? 1 : 0, 1, 'Vie privée : annonce intégrée décrite honnêtement (v2.79 : sans cookie, sans traceur, aucune donnée)'); }
  { const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), C = require('fs').readFileSync(__dirname + '/style.css', 'utf8'), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    eq(!/adslot|adrail|adimg|adhit|admsg|adrimg|emplacement réservé/.test(ih + C) && !/CHOC|Barthyl/.test(ih + AP) ? 1 : 0, 1, 'Pub : aucun encart permanent (latéraux, bas, mobile)');
    { const AD = require('fs').readFileSync(__dirname + '/pause.js', 'utf8'), K = require('./pause.js');
      eq(/<script src="pause\.js\?v=/.test(ih) && !/<script[^>]+src="https?:/.test(ih) && !/fetch\(|XMLHttpRequest|sendBeacon|document\.cookie|localStorage|sessionStorage|indexedDB|createElement\('script'\)/.test(AD) ? 1 : 0, 1, 'Pub v2.79 : annonce intégrée, aucun script externe, aucune requête, aucun cookie ni stockage');
      eq(K.SKIP_AFTER === 5 && K.MIN_GAP_MS === 300000 && ['fr', 'en', 'de'].every(l => K.ADS[l] && /fi[ck]tiv|Mock/i.test(K.ADS[l].label) && /fi[ck]tiv|mock/i.test(K.ADS[l].text) && K.ADS[l].url === '' && K.ADS[l].skip && K.ADS[l].fake) && /rel="sponsored noopener noreferrer"/.test(AD)
        && ['pdfx', 'uspdf', 'uspdffull', 'uspdfmain', 'uspdffullmain', 'ukpdf', 'ukpdffull', 'depdf', 'depdffull', 'capdf', 'capdffull', 'aupdf', 'aupdffull'].every(k => K.TRIGGERS[k]) && [['validate', 'results'], ['usvalidate', 'usresult'], ['ukvalidate', 'ukresult'], ['devalidate', 'deresult'], ['cavalidate', 'caresult'], ['auvalidate', 'auresult']].every(([k, r]) => K.TRIGGERS[k] && K.TRIGGERS[k][2] === r && new RegExp('id="' + r + '"').test(ih)) && /\.kxblur\{filter:blur/.test(C) && /stopImmediatePropagation\(\)/.test(AD) ? 1 : 0, 1, 'Pub v2.87 : PUB FICTIVE (FR/EN/DE, sans lien) lancée par chaque bouton PDF des 6 pays, ignorable après 5 s, au plus toutes les 5 min, le PDF attend la fin ; v2.88 : résultat flouté derrière l’annonce au calcul');
      eq(['usvalidate', 'ukvalidate', 'devalidate', 'cavalidate', 'auvalidate'].every(k => K.TRIGGERS[k][3] === 1) && K.TRIGGERS.validate[3] == null && ['fr', 'en', 'de'].every(l => /^(Lecture|Reading|Ihre Datei)/.test(K.ADS[l].waitRead) && /…$/.test(K.ADS[l].reading))
        && /r\.classList\.add\('kxload'\)/.test(AD) && /sd\.classList\.add\('kxhide'\)/.test(AD) && /\.kxload>\*\{visibility:hidden\}/.test(require('fs').readFileSync(__dirname + '/style.css', 'utf8')) ? 1 : 0, 1, 'Pub v3.01 : US/UK/DE/CA/AU, l’annonce sert d’écran de chargement (« Lecture de votre fichier… » + barre derrière, résultat à la fermeture) ; France inchangée');
      { const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), H = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), re = new RegExp((A.match(/RE = \/(\^\(us\|uk[^/]+)\//) || [])[1] || 'x^'); // v3.06
        eq(Object.keys(K.TRIGGERS).every(k => re.test(k)) && !/["\/]ads?\.js/.test(H) && /src="pause\.js\?v=/.test(H) && /if \(window\.KxAd\) return;/.test(A) && /shown === null && root\.KxStop/.test(AD) ? 1 : 0, 1, 'v3.06 : bloqueur de publicité : chaque bouton de calcul et de PDF est suspendu avec un message ; nom de fichier neutre'); }
      eq(/if \(window\.KxAd && KxAd\.isOpen\(\)\) \{ KxAd\.after\(showDone\); return; \}/.test(AP) ? 1 : 0, 1, 'Pub v2.79 : la fenêtre « formulaire généré » attend la fin de l’annonce'); } }
  { const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'); eq(/<footer><span class="law">Art\. 150 VH bis CGI[^<]*art\. 200 C CGI[^<]*<\/span>(<span class="law uslaw" lang="en" hidden>Sources: [^<]*<\/span>)?(<span class="law uklaw" lang="en" hidden>Sources: [^<]*<\/span>)?(<span class="law delaw" lang="en" hidden>Sources: [^<]*<\/span>)?(<span class="law calaw" lang="fr" hidden>Sources : [^<]*<\/span>)?(<span class="law aulaw" lang="en" hidden>Sources: [^<]*<\/span>)?(<span class="disclaim">[^<]*<\/span>)?<\/footer>/.test(ih) && !(/code ouvert/i.test(ih.match(/<footer>[\s\S]*<\/footer>/)[0]) || new RegExp(['rev', 'olut'].join(''), 'i').test(ih.match(/<footer>[\s\S]*<\/footer>/)[0])) ? 1 : 0, 1, 'Pied de page : articles de loi (150 VH bis, 200 C)'); }
  { // Fuseaux (données fictives) : relevés en UTC, affichage et année fiscale en heure de Paris
    const u = (s, tz) => E.parseDate(s, 'DMY', tz);
    eq(E.fmtParis(u('27 sept. 2026, 00:13:00', 'UTC')) === '27/09/2026 02:13' ? 1 : 0, 1, 'Relevé UTC 27/09 00:13 → 02:13 heure de Paris (été, UTC+2)');
    eq(E.fmtParis(u('03/06/2026 09:14', 'UTC')) === '03/06/2026 11:14' ? 1 : 0, 1, 'Relevé UTC 03/06 09:14 → 11:14 heure de Paris');
    eq(E.fmtParis(u('15/01/2026 09:14', 'UTC')) === '15/01/2026 10:14' ? 1 : 0, 1, 'Hiver : UTC+1');
    eq(u('03/06/2026 09:14', 'UTC') === Date.UTC(2026, 5, 3, 9, 14) ? 1 : 0, 1, 'Instant UTC exact pour les cours (pas 2 h trop tôt)');
    eq(u('03/06/2026 11:14', 'Paris') === Date.UTC(2026, 5, 3, 9, 14) ? 1 : 0, 1, 'Heure de Paris saisie → même instant UTC');
    eq(E.fmtParis(Date.UTC(2026, 2, 29, 0, 59)) === '29/03/2026 01:59' && E.fmtParis(Date.UTC(2026, 2, 29, 1, 0)) === '29/03/2026 03:00' ? 1 : 0, 1, 'Bascule été (29/03/2026) : 01:59 → 03:00');
    eq(E.fmtParis(Date.UTC(2026, 9, 25, 0, 30)) === '25/10/2026 02:30' && E.fmtParis(Date.UTC(2026, 9, 25, 1, 30)) === '25/10/2026 02:30' ? 1 : 0, 1, 'Bascule hiver (25/10/2026) : 02:30 deux fois');
    eq(u('25/10/2026 04:00', 'Paris') === Date.UTC(2026, 9, 25, 3) && u('24/10/2026 23:00', 'Paris') === Date.UTC(2026, 9, 24, 21) ? 1 : 0, 1, 'Jour de bascule : Paris → UTC correct de part et d’autre');
    eq(E.fmtParis(u('05/07/2026 22:41', 'UTC')) === '06/07/2026 00:41' ? 1 : 0, 1, 'Changement de jour : 22:41 UTC → lendemain 00:41 à Paris');
    const tY = u('31/12/2025 23:30', 'UTC');
    eq(E.parisYear(tY) === 2026 && new Date(tY).getUTCFullYear() === 2025 ? 1 : 0, 1, 'Frontière du 31/12 : 23:30 UTC = 01/01 00:30 à Paris → année fiscale 2026');
    const TY = [{ id: 'y1', date: Date.UTC(2025, 0, 2), type: 'BUY', asset: 'AAA', qty: 2, eur: 20, fee: 0 }, { id: 'y2', date: tY, type: 'SELL', asset: 'AAA', qty: 1, eur: 30, fee: 0 }];
    const BY = E.byYear(E.compute(TY, () => 30)); eq(BY[2026] && !BY[2025] ? 1 : 0, 1, 'Cession 31/12 23:30 UTC rangée en 2026 (date de cession en heure de Paris)');
  }
  const app = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  eq(/id="csv"|id="xlsx"/.test(app) ? 1 : 0, 0, 'Interface : export PDF seul (CSV et xlsx retirés)');
  eq(/isUnlocked|cadenas|🔒/.test(app) ? 1 : 0, 0, 'PDF sans verrou');
  { const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), d = (ih.match(/<dialog id="donepop"[\s\S]*?<\/dialog>/) || [''])[0];
    eq(/Formulaire 2086 généré avec succès/.test(d) && /id="donego"[^>]*>Voir mon formulaire/.test(d) && /aria-live="polite"/.test(d) && /id="doneclose"/.test(d) && !/style=|<script/.test(d) ? 1 : 0, 1, 'Popup de fin : titre, bouton résultats, croix, aria-live, sans inline');
    eq(/scheduleAuto\(failed\); if \(!failed\) showDone\(\);/.test(app) && /end\(ok\) \{ clearInterval\(timer\); if \(!ok\) \{ live = false;/.test(app) && /const fin = \(\) => \{ fin0 = performance\.now\(\);/.test(app) && /if \(live && /.test(app) ? 1 : 0, 1, 'Fin de calcul : cadre de chargement retiré, popup seulement si réussi'); }
  eq(!/Nouvelle tentative \$\{k\}/.test(app) && /const quiet = autoTry > 0;/.test(app) && /if \(!quiet\) w\.hidden = false/.test(app) && /autoInd\(true\)/.test(require('fs').readFileSync(__dirname + '/app.js', 'utf8')) && /id="autoind"[^>]*aria-live="polite"[^>]*hidden>/.test(require('fs').readFileSync(__dirname + '/index.html', 'utf8')) ? 1 : 0, 1, 'Relance auto discrète : ni barre ni compte à rebours, petit indicateur');
  eq(/if \(btn && !b\.length && !runCtl\) \{ btn\.click\(\); return; \}/.test(app) && /if \(btn && b\.length\) pdfRefused\(b\);/.test(app) ? 1 : 0, 1, 'Popup : « Voir mon formulaire » = parcours Voir le PDF (pub puis aperçu), sinon explique pourquoi');
  // Transferts entre mes comptes (données FICTIVES) : jamais une cession, PRU et 212 corrects
  { const D = (m, d) => Date.UTC(2025, m, d, 10), P = a => a === 'BTC' ? 40000 : null, H = 3600e3;
    const base = () => [{ id: 'b1', date: D(0, 5), type: 'BUY', asset: 'BTC', qty: 1, eur: 30000, fee: 100 }], sell = () => ({ id: 's9', date: D(5, 1), type: 'SELL', asset: 'BTC', qty: 0.1, eur: 4000, fee: 0 });
    const ref = E.compute([...base(), sell()], P).cessions[0];
    let T = [...base(), { id: 'w1', date: D(1, 1), type: 'SEND', asset: 'BTC', qty: 0.9995, feeQty: 0.0005, eur: 0, source: 'A.csv' }, { id: 'd1', date: D(1, 1) + 10 * 60e3, type: 'RECEIVE', asset: 'BTC', qty: 0.9995, eur: 0, source: 'B.csv' }, sell()];
    E.detectSwaps(T); let r = E.compute(T, P);
    eq(T[1].xferWith === 'd1' && T[2].xferWith === 'w1' && !E.openSends(T).length ? 1 : 0, 1, 'Transfert : retrait A + dépôt B appariés');
    eq(r.cessions.length, 1, 'Transfert : seule la vente est une cession'); eq(r.cessions[0].l212, 0.9995 * 40000, 'Transfert : 212 = solde réel (frais réseau déduits)');
    eq(r.cessions[0].l220, 30100, 'Transfert : 220 inchangé'); eq(r.cessions[0].l221, 0, 'Transfert : 221'); eq(r.cessions[0].l224, 4000 - 30100 * 4000 / (0.9995 * 40000), 'Transfert : 224');
    T = [...base(), { id: 'w2', date: D(1, 1), type: 'SEND', asset: 'BTC', qty: 1, eur: 0 }, { id: 'f2', date: D(1, 1), type: 'FEE', asset: 'BTC', qty: 0.0005, eur: 0 }, { id: 'd2', date: D(1, 1) + 2 * H, type: 'RECEIVE', asset: 'BTC', qty: 0.9995, eur: 0 }, sell()];
    E.detectSwaps(T); r = E.compute(T, P); eq(T[1].xferWith === 'd2' && r.cessions.length === 1 ? 1 : 0, 1, 'Transfert : frais réseau en ligne séparée, apparié, non imposable');
    T = [...base(), { id: 'w3', date: D(1, 1), type: 'SEND', asset: 'BTC', qty: 1, eur: 35000 }, { id: 'd3', date: D(1, 1) + 1, type: 'RECEIVE', asset: 'BTC', qty: 1, eur: 35000 }, sell()];
    E.detectSwaps(T); r = E.compute(T, P); eq(r.cessions.length === 1 && r.cessions[0].l220 === 30100 ? 1 : 0, 1, 'Transfert valorisé : ni cession ni 220 gonflé');
    T = [...base(), { id: 'w4', date: D(1, 1), type: 'SEND', asset: 'BTC', qty: 1 }, { id: 'd4', date: D(1, 1) + 49 * H, type: 'RECEIVE', asset: 'BTC', qty: 1 }, { id: 'w5', date: D(2, 1), type: 'SEND', asset: 'BTC', qty: 0.5 }, { id: 'd5', date: D(2, 1) + H, type: 'RECEIVE', asset: 'BTC', qty: 0.6 }];
    E.detectSwaps(T); eq(E.openSends(T).length, 2, 'Transfert : dépôt après 48 h ou supérieur au retrait non apparié');
    for (const s of ['Withdrawal', 'Deposit', 'Transfer out', 'Transfer in', 'Retrait', 'Dépôt']) eq(['SEND', 'RECEIVE'].includes(E.guessType(s, true)) ? 1 : 0, 1, 'Type transfert reconnu : ' + s);
    // Retrait seul (portefeuille B non importé) : à qualifier ; sans choix, 212 serait sous-évalué
    const one = c => { const L = [{ id: 'b1', date: D(0, 5), type: 'BUY', asset: 'BTC', qty: 1, eur: 30000, fee: 0 }, { id: 'w6', date: D(1, 1), type: 'SEND', asset: 'BTC', qty: 0.9, feeQty: 0.001, eur: 0 }, { id: 's6', date: D(5, 1), type: 'SELL', asset: 'BTC', qty: 0.1, eur: 4000, fee: 0 }]; if (c) L[1].sendChoice = c; E.detectSwaps(L); return { L, r: E.compute(L, () => 40000).cessions[0] }; };
    eq(E.openSends(one().L).length, 1, 'Retrait sans dépôt : signalé, à qualifier'); eq(E.openSends(one('own').L).length, 0, 'Retrait qualifié : plus bloquant');
    eq(one('own').r.l212, 0.999 * 40000, 'Retrait « vers mon portefeuille non importé » : reste dans 212 (hors frais)'); eq(one('own').r.l224, 4000 - 30000 * 4000 / 39960, 'Retrait « mon portefeuille » : 224 correct');
    { const g = one('gift'), rg = E.compute(g.L, () => 40000); eq(g.r.l212, 0.099 * 40000, 'Retrait « Frais, perte ou don » : retiré du solde'); eq(rg.cessions.length === 1 && rg.cessions[0].tx.id === 's6' && rg.cessions[0].l220 === 30000 ? 1 : 0, 1, 'Retrait « Frais, perte ou don » : aucune ligne 211+, 220 inchangé'); }
    { const sl = one('sale'), rs = E.compute(sl.L, () => 40000), c0 = rs.cessions[0], need = E.neededPrices(sl.L);
      eq(rs.cessions.length, 2, 'Retrait « Paiement ou vente oubliée » : devient une cession (211+)'); eq(c0.tx.id === 'w6' && c0.fromSend ? 1 : 0, 1, 'Retrait « Paiement ou vente oubliée » : cession à la date du retrait');
      eq(c0.l213, 0.9 * 40000, 'Retrait « Paiement ou vente oubliée » : 213 = quantité × cours du moment'); eq(c0.l212, 40000, 'Retrait « Paiement ou vente oubliée » : 212 = portefeuille avant la sortie');
      eq(c0.l224, 36000 - 30000 * 36000 / 40000, 'Retrait « Paiement ou vente oubliée » : 224'); eq(need.some(n => n.asset === 'BTC' && n.txId === 'w6') ? 1 : 0, 1, 'Retrait « Paiement ou vente oubliée » : cours du moment demandé aux fournisseurs');
      const rn = E.compute(sl.L, () => null).cessions[0]; eq(rn.l224 === null && rn.missing.includes('BTC') ? 1 : 0, 1, 'Retrait « Paiement ou vente oubliée » sans cours : à renseigner, jamais 0 €'); } eq(one('ignore').r.l212, 40000, 'Retrait « Ignorer » : aucun effet');
    const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(/E\.openSends\(txs\)\.length; if \(n\) b\.push\(\{ k: 'xfer'/.test(AP) && /Vers mon portefeuille non importé/.test(AP) && /Frais, perte ou don/.test(AP) && /'sale', 'Paiement ou vente oubliée'/.test(AP) && /'ignore', 'Ignorer'/.test(AP) && /id="xfers"/.test(IH) ? 1 : 0, 1, 'Retraits sans dépôt : choix obligatoire avant l’export PDF'); }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(/<p class="kofifoot"><button type="button" id="whyopen"[^>]*>.*Pourquoi Kryptax \?.*<\/button><button type="button" id="kofi2"[^>]*aria-haspopup="dialog" aria-label="Soutenir Kryptax, merci"><span aria-hidden="true">🍺 Soutenir Kryptax<\/span><\/button><\/p>/.test(IH) && /<button type="button" id="kofi" class="btn kofi" aria-haspopup="dialog" aria-label="Soutenir Kryptax, merci">🍺 Soutenir Kryptax<\/button>/.test(IH) && /<dialog id="merci"[^>]*>[\s\S]*Merci pour ton soutien 🙏<\/h2><p id="mercitext">Si Kryptax t’a rendu service, tu peux m’offrir une bière sur Ko-fi \(site externe, ouvert dans un nouvel onglet\)\.<\/p>[\s\S]*id="mercikofi"[^>]*>🍺 Offre-moi une bière sur Ko-fi<\/a><button type="button" id="merciok" class="btn ghost">Fermer<\/button>/.test(IH) && !/ko-fi\.com/i.test(AP) && /<dialog id="why" aria-labelledby="whytitle">[\s\S]*Pourquoi j'ai créé Kryptax<\/h2><p>Débutant dans la crypto en 2026[\s\S]*puisse se remplir simplement et gratuitement, jusqu'au PDF\.[\s\S]*Si ça t'a servi, une petite bière fait toujours plaisir 🍺<\/p>/.test(IH) && !new RegExp(['rev', 'olut'].join(''), 'i').test(IH.replace(/<details class="plats"[\s\S]*?<\/details>/g, '')) && !/srcbtn|Code source/.test(IH + AP) && /const KOFI_NOTE = true;/.test(AP) && /\['#kofi', '#kofi2'\]\.forEach/.test(AP) ? 1 : 0, 1, 'Soutenir : 2 boutons → fenêtre « Merci pour ton soutien » avec lien Ko-fi, bio à jour, mention « Dons » affichée');
    eq(/function savePdf\(\) \{ showKofi\(\);/.test(AP) && /<div id="kofinote" hidden>/.test(IH) && /const KOFI_NOTE = true;/.test(AP) ? 1 : 0, 1, 'Soutenir : bouton affiché après l’enregistrement du PDF, mention « Dons » affichée');
    eq(/<a id="mercikofi" class="btn kofi" href="https:\/\/ko-fi\.com\/sanarkor" target="_blank" rel="noopener noreferrer">/.test(IH) && (IH.match(/ko-fi\.com\/[a-z]+/g) || []).every(u => u === 'ko-fi.com/sanarkor') ? 1 : 0, 1, 'Soutenir : lien Ko-fi unique, nouvel onglet, noopener noreferrer'); }
  eq(require('fs').readFileSync(__dirname + '/index.html', 'utf8').includes('<p>Éditeur : Damien M. alias « Sanarkor ». Hébergement : GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis).</p>') ? 1 : 0, 1, 'Mentions : éditeur Damien M. alias « Sanarkor »');
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(AP.includes('const prelev = X.impot(t);') && AP.includes('${eur(prelev)}') && AP.includes('Prélèvement estimé (${X.frRate(t.year).label} %)') ? 1 : 0, 1, 'Prélèvement estimé : cadre et bandeau via X.impot / X.frRate (31,4 % dès 2025, 30 % avant)');
    eq(AP.includes('${window.KryptaxExport.frRate(y.year).detail}') && !/0\.314|0\.30\b|31,4|18,6/.test(AP) && !/\d %/.test((IH.match(/<footer>.*?<\/span>/) || [''])[0].replace('12,8 %', '')) && !(AP + IH).includes('30 % avant') ? 1 : 0, 1, 'Textes : un seul taux selon l’année (note, via X.frRate), aucun taux en dur dans app.js ni dans le pied de page');
    const XS = require('fs').readFileSync(__dirname + '/export.js', 'utf8'), XR = require('./export.js'), R = y => XR.frRate(y), tt = (y, r) => XR.impot({ year: y, report: 1000, l224: 1000, exonere: false });
    eq((XS.match(/\$\{frRate\(t\.year\)\.detail\}/g) || []).length === 2 && !/30 % ou 31,4/.test(XS) && (XS.match(/0\.314/g) || []).length === 1 && !/t\.year >= 2025/.test(XS) ? 1 : 0, 1, 'PDF : un seul taux selon l’année du rapport, table FR_RATES unique (export.js)');
    eq([2023, 2024].every(y => R(y).total === 0.30 && R(y).ir === 0.128 && R(y).ps === 0.172 && R(y).label === '30') && [2025, 2026, 2027].every(y => R(y).total === 0.314 && R(y).ir === 0.128 && R(y).ps === 0.186 && R(y).label === '31,4') && XR.FR_RATES.every(r => Math.abs(r.ir + r.ps - r.total) < 1e-12) ? 1 : 0, 1, 'Taux par année : 2024 = 30 % (12,8 + 17,2), 2025 et 2026 = 31,4 % (12,8 + 18,6)');
    eq((Math.round(tt(2024) * 100) + '/' + Math.round(tt(2025) * 100) + '/' + Math.round(tt(2026) * 100) + '/' + XR.impotTxt({ year: 2025, report: 1000, l224: 1000, exonere: false }).replace(/\s/g, ' ') === '30000/31400/31400/314,00 € (31,4 % de 1000 €)') ? 1 : 0, 1, 'Impôt indicatif inchangé (30 % / 31,4 %) et texte PDF'); }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(/<div class="regions" role="group" aria-label="Pays"><div class="regpick"><button type="button" id="regbtn" class="small ghost region on" aria-haspopup="menu" aria-expanded="false" aria-controls="regmenu"[^>]*><span class="regcur" lang="fr"><svg class="flag"[^>]*aria-hidden="true"[\s\S]*?<\/svg>France<\/span>[\s\S]*?<ul id="regmenu" class="regmenu" role="menu"[^>]*hidden><li role="none"><button type="button" id="regfr" class="regopt on" role="menuitemradio" aria-checked="true"[^>]*lang="fr"><svg class="flag"[^>]*aria-hidden="true"[\s\S]*?<\/svg>France<\/button><\/li><li role="none"><button type="button" id="regus" class="regopt" role="menuitemradio" aria-checked="false"[^>]*lang="en"><svg class="flag"[^>]*aria-hidden="true"[\s\S]*?<\/svg>U\.S\.A\.<\/button><\/li><li role="none"><button type="button" id="reguk" class="regopt" role="menuitemradio" aria-checked="false"[^>]*lang="en"><svg class="flag"[^>]*aria-hidden="true"[\s\S]*?<\/svg>U\.K\.<\/button><\/li>(?:<li role="none"><button type="button" id="regca"[^>]*lang="fr"><svg class="flag"[\s\S]*?<\/svg>Canada<\/button><\/li>)?(<li role="none"><button type="button" id="regau"[^>]*lang="en"><svg class="flag"[\s\S]*?<\/svg>Australia<\/button><\/li>)?<li role="none"><button type="button" id="regde"[\s\S]*?<\/button><\/li><\/ul><\/div><\/div><\/div>/.test(IH) && /aria-expanded', 'true'/.test(AP) && /e\.key === 'Escape'/.test(AP) && /<section id="usmode" class="usmode" hidden lang="en"><p class="usbeta">/.test(IH) && /K = 'kx-region'/.test(AP) && /m\.hidden = u/.test(AP) && /documentElement\.lang = gl \? 'de' : u(?: \|\| ce)? \? 'en' : 'fr'/.test(AP) && /const gl = !!d && deLang\(\)/.test(AP) ? 1 : 0, 1, 'Sélecteur pays unique (drapeau + pays, menu clavier/Échap) : FRANCE par défaut, halo sur le bouton, U.S.A. en anglais, choix mémorisé');
    { const uk = IH.slice(IH.indexOf('<section id="ukmode"'), IH.indexOf('</section>', IH.indexOf('<section id="ukmode"')));
      eq(/<section id="ukmode" class="usmode ukm" hidden lang="en">/.test(IH) && /id="ukfile"/.test(IH) && !/[éèàçù]|impôt|année/i.test(uk) ? 1 : 0, 1, 'U.K. : page en anglais avec import (v2.32), aucun texte français');
      eq(/if \(s === 'US' \|\| s === 'FR' \|\| s === 'UK' \|\| s === 'DE'( \|\| s === 'CA')?( \|\| s === 'AU')?\) v0 = s;/.test(AP) && /localStorage\.setItem\(K, (a \? 'AU' : )?(c \? 'CA' : )?d \? 'DE' : g \? 'UK' : u \? 'US' : 'FR'\)/.test(AP) && /uk\.addEventListener\('click', \(\) => \{ set\('UK', true\)/.test(AP) && /if \(ukp\) ukp\.hidden = !g/.test(AP) && /page\.hidden = !us0/.test(AP) ? 1 : 0, 1, 'Menu pays à 3 entrées : bascule U.K. et retour, kx-region = UK mémorisé'); }
    { const i0 = IH.indexOf('<section id="demode"'), de = IH.slice(i0, IH.indexOf('<section id="ukmode"'));
      eq(/<button type="button" id="regde" class="regopt" role="menuitemradio"[^>]*lang="de"><svg class="flag"[^>]*>[\s\S]*?fill="#000"[\s\S]*?fill="#dd0000"[\s\S]*?fill="#ffce00"[\s\S]*?<\/svg><span class="rl">Deutschland<\/span><span class="rs"[^>]*>DE<\/span><\/button><\/li><\/ul>/.test(IH) ? 1 : 0, 1, 'Allemagne (v2.38) : 4e entrée du menu pays, drapeau et libellé Deutschland');
      eq(i0 > 0 && /<section id="demode" class="usmode ukm dem" hidden lang="en">/.test(IH) && /id="defile"/.test(de) && /id="deresult"/.test(de) && /Anlage SO/.test(de) && !/[éèàçù]|coming soon|under construction/.test(de) ? 1 : 0, 1, 'Allemagne : page anglaise Anlage SO avec import, sans français');
      eq(/de\.addEventListener\('click', \(\) => \{ set\('DE', true\)/.test(AP) && /if \(dep\) dep\.hidden = !d/.test(AP) && /u = v === 'US' \|\| g \|\| d/.test(AP) ? 1 : 0, 1, 'Allemagne : bascule DE, kx-region = DE mémorisé, page FR masquée'); }
    eq(!/>FRANCE</.test(IH) && /aria-label="Pays : France"/.test(IH) && /'Pays : France'/.test(AP) && />U\.S\.A\.</.test(IH) && />U\.K\.</.test(IH) ? 1 : 0, 1, 'Libellé pays « France » (majuscule initiale, v2.39), U.S.A. et U.K. inchangés');
    { const ENs = AP.slice(AP.indexOf('const EN = ['), AP.indexOf('const fr = $(\'#regfr\')')); eq(ENs.length > 500 && !/2086|2042|3AN|3BN|305|CGI|impots|prélèvement|France only|BOI|CSS/i.test(ENs.replace(/'#[^']*'|'\.[^']*'|'header[^']*'|'footer[^']*'/g, '')) ? 1 : 0, 1, 'U.S.A. : aucun texte anglais ne cite une loi, un formulaire ou un seuil français'); } }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    const src = AP.match(/const FR_TZ = \[[^\]]*\];\n  const CA_TZ = \[[^\]]*\];\n  \/\*[^\n]*\*\/\n  function autoRegion[\s\S]*?return 'US'; \}\n/)[0], AR = new Function(src + 'return autoRegion;')();
    const cs = [[['fr-FR'], 'America/New_York', 'FR'], [['fr'], '', 'FR'], [['en-US', 'fr-CA'], 'America/Chicago', 'CA'], [['en-US'], 'Europe/Paris', 'FR'], [['en-GB'], 'Indian/Reunion', 'FR'],
      [['de-DE'], 'America/Martinique', 'FR'], [['en'], 'America/Guadeloupe', 'FR'], [['en'], 'America/Cayenne', 'FR'], [['es'], 'Indian/Mayotte', 'FR'], [['en'], 'Pacific/Tahiti', 'FR'], [['en'], 'Pacific/Noumea', 'FR'],
      [['en-US'], 'America/New_York', 'US'], [['en-GB'], 'Europe/London', 'UK'], [['en'], 'Europe/London', 'UK'], [['de-DE'], 'Europe/Berlin', 'DE'], [['de'], 'America/New_York', 'DE'], [['en'], 'Europe/Berlin', 'DE'], [['en-AU'], 'Australia/Sydney', 'AU'], [['en'], 'Australia/Perth', 'AU'], [['en-AU'], 'America/Chicago', 'AU'], [['fr-CA'], 'America/Montreal', 'CA'], [['en-CA'], 'America/Toronto', 'CA'], [['en-US'], 'America/Vancouver', 'CA'], [['en-US'], 'America/Los_Angeles', 'US'], [['fr-CA'], 'Europe/Paris', 'FR'], [['fy-NL'], 'Europe/Amsterdam', 'US'], [[], '', 'US'], [[undefined], undefined, 'US'], [['FR-be'], 'Europe/Brussels', 'FR']];
    for (const [l, z, w] of cs) eq(AR(l, z) === w ? 1 : 0, 1, 'Région auto ' + JSON.stringify(l) + ' / ' + z + ' -> ' + w);
    eq(/if \(save\) try \{ localStorage\.setItem\(K/.test(AP) && AP.includes("set('FR', true)") && AP.includes("set('US', true)") && !/set\(v0, true\)|set\('US', true\); fr\.add/.test(AP) ? 1 : 0, 1, 'Région : seul le clic est mémorisé, choix mémorisé prioritaire');
    eq(/fetch\(|XMLHttpRequest|geolocation|ipapi|ipinfo/i.test(src + AP.slice(AP.indexOf("const fr = $('#regfr')"), AP.indexOf('/* Signature sous le logo'))) || /géoloc|détect|geoloc|detect/i.test(require('fs').readFileSync(__dirname + '/index.html', 'utf8')) ? 1 : 0, 0, 'Région auto : aucun appel réseau ni géolocalisation'); }
  { // Seuil 305 € : somme des lignes 218 (prix de cession nets de frais), même règle à l'écran et dans le PDF
    const X = require('./export.js'), T = [{ id: 1, date: E.fromParis(2025, 0, 10), type: 'BUY', asset: 'AAA', qty: 1, eur: 100, fee: 0 }, { id: 2, date: E.fromParis(2025, 5, 10), type: 'SELL', asset: 'AAA', qty: 1, eur: 310, fee: 10 }];
    const R = E.compute(T, () => null), Y = E.byYear(R), x = X.exportData(Y, {}, () => [], T);
    eq(Y[2025].total218, 300, 'Seuil : cession 310 € - 10 € de frais -> ligne 218 = 300 €'); eq(Y[2025].exonere ? 1 : 0, 1, 'Seuil : 310 € avec 10 € de frais exonéré à l’écran');
    eq(x.totals[0].exonere && x.totals[0].report === 0 && x.totals[0].box === 'aucune (≤ 305 €)' ? 1 : 0, 1, 'Seuil : 310 € avec 10 € de frais exonéré dans le PDF');
    eq(E.isExempt(305) && !E.isExempt(305.01) ? 1 : 0, 1, 'Seuil : 305 € exonéré, 305,01 € imposable');
    const T2 = [T[0], { id: 2, date: E.fromParis(2025, 5, 10), type: 'SELL', asset: 'AAA', qty: 1, eur: 320, fee: 10 }], Y2 = E.byYear(E.compute(T2, () => null)), x2 = X.exportData(Y2, {}, () => [], T2);
    eq(!Y2[2025].exonere && !x2.totals[0].exonere ? 1 : 0, 1, 'Seuil : 320 € - 10 € = 310 € imposable (écran et PDF)');
    eq(/l213 <= 305/.test(require('fs').readFileSync(__dirname + '/export.js', 'utf8')) ? 1 : 0, 0, 'PDF : plus de seuil testé sur la ligne 213'); }
  { // Fuseau : résultats identiques quel que soit le fuseau du navigateur
    const cp = require('child_process'), out = ['UTC', 'America/Los_Angeles', 'Asia/Tokyo', 'Europe/Paris'].map(z => cp.execFileSync(process.execPath, [__dirname + '/testdata/tzprobe.js', __dirname], { env: Object.assign({}, process.env, { TZ: z }) }).toString().trim());
    eq(new Set(out).size, 1, 'Fuseau : crossCheck / parisYear / fromParis identiques sous UTC, Los Angeles, Tokyo, Paris');
    eq(JSON.parse(out[0]).slice(0, 3).join(',') === '1,1,1' ? 1 : 0, 1, 'Fuseau : jour civil de Paris (31/12 23h30 ≠ 01/01 ; 10/06 00h15 = 10/06)');
    const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    eq(AP.includes('const now = E.parisYear(Date.now())') && AP.includes('return E.fromParis(scopedYear + 1, 0, 1);') ? 1 : 0, 1, 'scopeUntil : année et 1er janvier en heure de Paris');
    eq((AP.match(/getDocument\(\{[^}]*isEvalSupported: false/g) || []).length === (AP.match(/getDocument\(/g) || []).length ? 1 : 0, 1, 'pdf.js : isEvalSupported:false à chaque appel');
    const IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
    eq(/object-src 'none'; base-uri 'none'; form-action 'none'">/.test(IH) && IH.includes('<meta name="referrer" content="no-referrer">') && !/<form/i.test(IH) ? 1 : 0, 1, 'CSP : object-src, base-uri, form-action, referrer, aucun formulaire'); }
  { // Frais d'un CSV/Excel importé par le dialogue : colonne « Fees » explicite comptée (ligne 214), même avec la plateforme par défaut « Relevé »
    const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), KP = require('./pipeline.js');
    eq(AP.includes('if (mp.fee != null) o.feeInKind = false;') && AP.includes("KPF.importOpts('revolut-releve', { source: file.name })") && JSON.stringify(require('./profiles.js').importOpts('revolut-releve', { source: 'f' })) === JSON.stringify({ platform: 'Relevé', feeInKind: true, feeInKindEurOnly: true, feeExcl: true, dmode: 'DMY', nmode: 'FR', tz: 'UTC', source: 'f' }) ? 1 : 0, 1, 'Frais : colonne explicite comptée en CSV/Excel, relevé PDF : frais en euros = hypothèse valeur hors frais (v2.59), frais des ventes en dollars à part (v2.36)');
    const head = ['Symbol', 'Type', 'Quantity', 'Price', 'Value', 'Fees', 'Date'], mp = { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 };
    const rows = [['AAA', 'Achat', '10', '10,00€', '100,00€', '1,00€', '10 mars 2026, 10:00:00'], ['AAA', 'Vente', '10', '40,00€', '400,00€', '2,00€', '10 juin 2026, 10:00:00']];
    let n = 0; const imp = o => KP.importRows(rows, mp, Object.assign({ platform: 'Relevé', tz: 'UTC', cur: 'EUR', strict: true, head }, o), () => 'q' + (++n)).txs;
    const c1 = E.compute(imp({ feeInKind: false }), () => null).cessions[0], c0 = E.compute(imp({}), () => null).cessions[0];
    eq(c1.l214, 2, 'Frais CSV : ligne 214 = 2 € (colonne Fees)'); eq(c1.l218, 398, 'Frais CSV : ligne 218 = 400 - 2 = 398 €'); eq(c1.l220, 101, 'Frais CSV : prix d’acquisition 220 = 100 + 1 € de frais');
    eq(c1.l224, 297, 'Frais CSV : plus-value 224 = 398 - 101 = 297 €'); eq(c0.l214, 0, 'Sans le correctif (frais en nature) : ligne 214 = 0 (ancien comportement CSV, toujours celui du relevé PDF)'); }
  { // v2.66 relevé Revolut (feeExcl) : achat = Valeur frais inclus, quantité créditée nette des frais (constaté sur le résumé d'un relevé réel) ; vente = frais déduits une fois (hypothèse v2.59 conservée) — cas fictifs calculés à la main
    const eqs = (a, b, m) => eq(a === b ? 1 : 0, 1, m + ' [' + a + ']');
    const B = (id, d, type, asset, qty, eur, fee, x) => Object.assign({ id, date: Date.UTC(2026, 0, d), type, asset, qty, eur, fee, feeInKind: true, feeExcl: true, platform: 'Relevé', rawType: type === 'BUY' ? 'Acheter' : 'Vendre' }, x || {});
    const a = E.compute([B(1, 5, 'BUY', 'AAA', 1, 100, 2), B(2, 9, 'SELL', 'AAA', 0.98, 120, 2)], () => null).cessions[0]; // achat 100 € dont 2 € de frais (0,98 crédité) / vente 120 − 2, tout vendu
    eqs([a.l212, a.l213, a.l214, a.l218, a.l220, +a.fraction.toFixed(2), +a.l224.toFixed(2)].join(), '120,120,2,118,100,100,18', 'Revolut : 220 = 100 (frais inclus), 214 = 2, 218 = 118, PV = 18 (portefeuille entièrement vendu)');
    const P = (as) => as === 'BBB' ? 80 : null, b = E.compute([B(1, 5, 'BUY', 'AAA', 1, 100, 2), B(3, 6, 'BUY', 'BBB', 1, 100, 0), B(2, 9, 'SELL', 'AAA', 0.98, 120, 2)], P).cessions[0];
    eqs([b.l212, b.l220, +b.fraction.toFixed(2), +b.l224.toFixed(2)].join(), '200,200,120,-2', 'Portefeuille partiel : quotient 200 × 120 (brut, pas 118) / 200 = 120 ; PV 118 − 120 = −2 ; frais d’achat jamais ajoutés à la Valeur');
    const x = E.compute([B(1, 5, 'BUY', 'XXX', 1, 100, 0, { rawType: 'Acheter - Plateforme X' }), B(2, 9, 'SELL', 'XXX', 0.5, 200, 0, { rawType: 'Vendre - Plateforme X' })], () => null).cessions[0];
    eq(+x.l212.toFixed(2), 399.64, 'Plateforme X : frais taker 0,09 % en nature conservés (0,9991 × 400)');
    const old = E.compute([B(1, 5, 'BUY', 'AAA', 1, 100, 2, { feeExcl: false }), B(2, 9, 'SELL', 'AAA', 1, 120, 2, { feeExcl: false })], () => null).cessions[0];
    eqs([old.l214, old.l220].join(), '0,100', 'Sans feeExcl (autres sources « en nature ») : comportement inchangé');
    const sw = f => { const T = [B(1, 5, 'BUY', 'AAA', 1, 100, 2, { feeExcl: f }), B(2, 9, 'SELL', 'AAA', 1, 120, 2, { feeExcl: f }), B(3, 9, 'BUY', 'BBB', 2, 120, 2, { feeExcl: f })], ch = { choices: { [E.swapKey(T[1], T[2])]: 'swap' } }; E.detectSwaps(T, ch); T.ch = ch; return T; };
    const s1 = sw(true), s0 = sw(false); E.detectSwaps(s1, s1.ch);
    eqs([s1.map(t => t.type).join(), JSON.stringify(E.compute(s1, () => null).cessions), E.compute(s1, () => null).total220 - 100].join('|'), [s0.map(t => t.type).join(), '[]', 0].join('|'), 'Échange Revolut (vente+achat même seconde) : deux jambes EXCH, aucun frais ajouté deux fois, aucune cession'); }
  { // staking (fictif) : achat 1 ETH 1 000 €, staking 0,1 ETH = 200 €, vente 0,5 ETH 1 000 € — coût 0 € inchangé, avertissement court, signalement sans cours
    const T = [{ id: 1, date: Date.UTC(2025, 0, 5), type: 'BUY', asset: 'ETH', qty: 1, eur: 1000, fee: 0 }, { id: 2, date: Date.UTC(2025, 1, 5), type: 'STAKING', asset: 'ETH', qty: 0.1, eur: 200, fee: 0 }, { id: 3, date: Date.UTC(2025, 2, 5), type: 'SELL', asset: 'ETH', qty: 0.5, eur: 1000, fee: 0 }], P = a => a === 'ETH' ? 2000 : null;
    const d = E.compute(T, P);
    eq(d.cessions[0].l212, 2200, 'Staking : 212 inclut la récompense'); eq(d.total220, 1000, 'Staking : 220 = 1000 (coût 0 €, inchangé)'); eq(+d.cessions[0].l224.toFixed(2), 545.45, 'Staking : PV 545,45 (inchangée)');
    eq(d.warnings.some(w => /150 VH bis III-B/.test(w.msg) && /BOI-RPPM-PVBMC-30-20/.test(w.msg) && /À vérifier/.test(w.msg) && !/confirm/.test(w.msg)) ? 1 : 0, 1, 'Staking : avertissement court cite l’article et le BOFiP, « à vérifier »');
    eq(d.warnings.some(w => /sans cours connu/.test(w.msg)) ? 1 : 0, 0, 'Staking avec valeur : pas de signalement sans cours');
    const U = [T[0], Object.assign({}, T[1], { eur: 0 }), T[2]], du = E.compute(U, (a, ts) => ts === T[2].date ? 2000 : null);
    eq(du.warnings.some(w => /sans cours connu/.test(w.msg) && /STAKING/.test(w.msg)) ? 1 : 0, 1, 'Récompense sans cours : signalée'); eq(du.total220, 1000, 'Récompense sans cours : 220 inchangé');
    eq(E.compute(U, P).warnings.some(w => /sans cours connu/.test(w.msg)) ? 1 : 0, 0, 'Récompense sans montant mais cours connu : pas signalée');
    const o = E.compute(T, P, null, { rewardCost: true }), b = E.compute(T.filter(t => t.id !== 2), P), b2 = E.compute(T.filter(t => t.id !== 2), P, null, { rewardCost: true });
    eq(o.total220, 1200, 'Staking case cochée : 220 = 1200'); eq(+o.cessions[0].l224.toFixed(2), 454.55, 'Staking case cochée : PV 454,55');
    eq(b2.cessions[0].l224, b.cessions[0].l224, 'Sans staking : case sans effet'); eq(b.cessions[0].l224, 500, 'Sans staking : PV 500');
    eq(o.warnings.some(w => /case cochée/.test(w.msg) && /150 VH bis III-B/.test(w.msg) && /À vérifier/.test(w.msg)) ? 1 : 0, 1, 'Staking case cochée : avertissement « à vérifier » avec l’article');
    eq(E.compute(U, (a, ts) => ts === T[2].date ? 2000 : null, null, { rewardCost: true }).total220, 1000, 'Récompense sans cours, case cochée : rien ajouté à 220');
    eq(E.compute(U, (a, ts) => ts === T[2].date || ts === T[1].date ? 2000 : null, null, { rewardCost: true }).total220, 1200, 'Récompense sans montant, case cochée : valeur au cours de réception (0,1 × 2000)');
    eq(+E.stateAt(T, P, 2025, null, { rewardCost: true }).l220, 1200, 'stateAt transmet la case'); }
  { const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'); // v2.70 : case l.220 décochée par défaut (coût 0 €) ; seul un « 1 » enregistré (cochage explicite) l'active
    eq(AP.includes('function rwOn() { return manual.rewardCost === 1; }') && AP.includes('manual.rewardCost = e.target.checked ? 1 : 0;') && !AP.includes('!!manual.rewardCost') ? 1 : 0, 1, 'Case ligne 220 : décochée par défaut (coût 0 €), cochage explicite conservé'); }
  { // v2.42 : cours implicite de la cession (213/qté) jamais « ≈ » même si la synthèse a valorisé l'actif cédé au même instant ; 3 retraits « Ignorer » (fictif)
    const KP = require('./pipeline.js'), T0 = Date.UTC(2024, 0, 10, 9), TS = Date.UTC(2024, 11, 5, 10, 20, 48);
    const X = [{ id: 'a', date: T0, type: 'BUY', asset: 'BTC', qty: 0.1, eur: 4000 }, { id: 'b', date: T0 + 1e3, type: 'BUY', asset: 'SOL', qty: 2, eur: 200 },
      { id: 'c', date: T0 + 2e3, type: 'BUY', asset: 'GMT', qty: 100, eur: 20 },
      ...['BTC', 'SOL', 'GMT'].map((a, i) => ({ id: 's' + i, date: T0 + 864e5 * (30 + i), type: 'SEND', asset: a, qty: a === 'BTC' ? 0.01 : 1, sendChoice: 'ignore' })),
      { id: 'v', date: TS, type: 'SELL', asset: 'BTC', qty: 0.05, eur: 4500 }];
    const run = cache => { const lp = KP.priceLookup(X, cache, {}, { zeroIfUnknown: true }), out = E.compute(X, (a, ts) => lp(a, ts));
      E.summary(X, out, (a, ts) => lp(a, ts), 2024, null, (a, ts) => lp.approx.has(a + '|' + ts)); return { c: out.cessions[0], A: KP.alertAssets(X, out.cessions, lp, cache, {}), lp }; };
    const mk = (a, p) => ({ [a + '|m' + Math.floor(TS / 60e3)]: p, [a + '|m' + Math.floor(TS / 60e3) + 's']: 'seconde|Test' });
    let R = run(Object.assign(mk('SOL', 200), mk('GMT', 0.2)));
    eq(R.c.detail212.find(d => d.asset === 'BTC').price, 90000, 'Cours BTC = prix de cession / quantité'); eq(R.lp.approx.has('BTC|' + TS) ? 1 : 0, 1, 'La synthèse a bien valorisé BTC ≈ au même instant (cas réel)');
    eq(R.A.est.length, 0, 'Retraits ignorés : aucun « ≈ » bloquant pour l’actif cédé'); eq(R.c.detail212.find(d => d.asset === 'BTC').qty, 0.1, 'Ignorer : BTC retiré reste en portefeuille');
    R = run(mk('GMT', 0.2)); eq(R.A.est.join() === 'SOL' ? 1 : 0, 1, 'Sans vraie source pour SOL : reste bloquant');
  }
  process.exit(ok ? 0 : 1);
})();
{const h=require('fs').readFileSync(__dirname+'/index.html','utf8');if(!/<p class="sub2">Gratuit, sans compte, code source disponible : vos relevés restent sur votre appareil\.<\/p>/.test(h))throw new Error('sub2 manquant');if(/vos relevés restent sur votre appareil/.test(require('fs').readFileSync(__dirname+'/export.js','utf8')))throw new Error('sub2 dans PDF');console.log('sub2 ok');}
{const C=require('fs').readFileSync(__dirname+'/style.css','utf8');const h=/0 0 6px rgba\(255,255,255,\.35\)/;const a=(C.match(/header \.sub\{font-size:1\.04em[^}]*\}/)||[''])[0],b=(C.match(/header \.sub2\{[^}]*\}/)||[''])[0];if(!h.test(a)||!h.test(b))throw new Error('halo sous-titres');console.log('halo ok');}
