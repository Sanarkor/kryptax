/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testscenarios.mjs — v2.80 : scénarios de référence FICTIFS (testdata/scenarios/fr), importés par le même chemin que l'appli
// (PDF de relevé, CSV reconnu, tableur générique avec colonnes devinées), résultats calculés à la main. Hors ligne, déterministe :
// au moment de chaque vente une seule crypto est détenue (ligne 212 = prix de la vente elle-même), récompenses à 0 € (défaut v2.70).
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const fs = require('fs'), path = require('path'), DIR = new URL('./testdata/scenarios/fr/', import.meta.url).pathname;
const pdfjs = require('./pdf.min.js'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.js', import.meta.url).pathname;
const E = require('./engine.js'), P = require('./pipeline.js'), KF = require('./formats.js'), KPF = require('./profiles.js');
let ok = true, n = 0; const chk = (c, m) => { n++; ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
let u = 0; const uid = () => 's' + u++;
async function load(file) {
  const f = path.join(DIR, file);
  if (/\.pdf$/i.test(file)) {
    const doc = await pdfjs.getDocument({ verbosity: 0, isEvalSupported: false, data: new Uint8Array(fs.readFileSync(f)) }).promise; let lines = [];
    for (let i = 1; i <= doc.numPages; i++) lines = lines.concat(P.itemsToLines((await (await doc.getPage(i)).getTextContent()).items));
    const r = P.parsePdfLines(lines), res = P.importRows(r.rows, { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, KPF.importOpts('revolut-releve', { source: file }), uid);
    if (r.fiat.length) E.markStatementLegs(res.txs, r.fiat.join('\n'));
    return { txs: res.txs, balances: r.balances };
  }
  const rows = KF.parseCSV(new Uint8Array(fs.readFileSync(f))), fmt = KF.detect(rows);
  if (fmt) return { txs: KF.parse(rows, fmt, { source: file }, uid).txs };
  const head = rows[0], mp = KF.guessMap(head); delete mp.cur; // tableur générique : colonnes devinées, réglages par défaut de l'écran « Vérifiez les colonnes »
  const o = { dmode: '', tz: 'UTC', nmode: '', platform: 'Relevé', cur: mp.eur != null ? KF.headCur(head[mp.eur]) : 'EUR', source: file, strict: true, head, line0: 2 };
  if (mp.fee != null) o.feeInKind = false;
  return { txs: P.importRows(rows.slice(1), mp, o, uid).txs };
}
async function run(files) {
  let txs = [], balances = null; for (const f of files) { const r = await load(f); txs = txs.concat(r.txs); if (r.balances) balances = r.balances; }
  E.detectSwaps(txs); const fn = P.priceLookup(txs, {}, {}, { zeroIfUnknown: true }), out = E.compute(txs, (a, ts) => fn(a, ts), null, {});
  return { txs, out, Y: E.byYear(out), balances };
}
const r2 = x => Math.round(x * 100) / 100;
/* [fichiers, { année: [total 218, total 224, exonéré] }, contrôle supplémentaire facultatif, description] */
const S = [
  [['01_revolut_releve_fictif.pdf'], { 2026: [749.46, 149.46, false] }, R => R.txs.filter(t => t.type === 'EXCH_OUT').length === 1 && R.txs.some(t => t.type === 'STAKING') && E.checkBalances(R.txs, R.balances.closing, R.balances.to).every(b => b.ok), 'Relevé PDF : achat frais en nature, échange BTC→ETH prouvé (non imposable), staking, 2 ventes, soldes du résumé retrouvés'],
  [['02_binance_fictif.csv'], { 2026: [1345.05, 345.05, false] }, R => R.txs.some(t => t.type === 'EXCH_OUT'), 'Binance : Convert BTC→ETH non imposable, intérêts Simple Earn, frais en crypto'],
  [['03_kraken_fictif.csv'], { 2026: [1406.83, 203.71, false] }, null, 'Kraken : récompenses earn, vente totale, frais'],
  [['04_coinbase_fictif.csv'], { 2026: [1196.78, -21.22, false] }, null, 'Coinbase : staking valorisé dans le fichier (coût 0 € par défaut), 2 ventes, moins-value'],
  [['05_bitpanda_fictif.csv'], { 2026: [707.07, 107.07, false] }, null, 'Bitpanda : récompense, vente totale'],
  [['06_exonere_moins_de_305_fictif.csv'], { 2026: [280, 40, true] }, null, 'Tableur générique : total ≤ 305 €, exonéré'],
  [['07_moins_value_fictif.csv'], { 2026: [900, -700, false] }, null, 'Tableur générique : vente à perte (3BN)'],
  [['08_deux_annees_fictif.csv'], { 2025: [800, 200, false], 2026: [900, 300, false] }, null, 'Tableur générique : deux années, ligne 221 reportée'],
  // Transfert entre deux de ses portefeuilles (deux fichiers) : pas une cession ; la ligne 212 compte les 0,02 BTC (0,01 sur chaque plateforme) :
  // 212 = 0,02 × 70 000 = 1 400 ; fraction = 1 000 × 700 / 1 400 = 500 ; plus-value = 700 − 500 = 200.
  [['09a_transfert_binance_fictif.csv', '09b_transfert_kraken_fictif.csv'], { 2026: [700, 200, false] }, R => R.out.cessions.length === 1 && Math.abs(R.out.cessions[0].l212 - 1400) < 0.01, 'Transfert Binance → Kraken (deux fichiers) : pas une cession, 212 = tout le portefeuille (1 400 €)']
];
for (const [files, want, extra, label] of S) {
  let R; try { R = await run(files); } catch (e) { chk(false, label + ' — erreur : ' + e.message); continue; }
  const got = {}; for (const y in R.Y) got[y] = [r2(R.Y[y].total218), R.Y[y].total224 == null ? null : r2(R.Y[y].total224), !!R.Y[y].exonere];
  const same = Object.keys(want).length === Object.keys(got).length && Object.keys(want).every(y => got[y] && got[y].every((v, i) => v === want[y][i]));
  chk(same && (!extra || extra(R)), label + (same ? '' : ' — attendu ' + JSON.stringify(want) + ', obtenu ' + JSON.stringify(got)) + (same && extra && !extra(R) ? ' — contrôle supplémentaire en échec' : ''));
}
// v2.84 : le relevé PDF anonymisé (« Aidez-moi à améliorer Kryptax ») se réimporte exactement comme l'original
{ const H = require('./help.js'), f = path.join(DIR, '01_revolut_releve_fictif.pdf');
  const doc = await pdfjs.getDocument({ verbosity: 0, isEvalSupported: false, data: new Uint8Array(fs.readFileSync(f)) }).promise; let lines = [];
  for (let i = 1; i <= doc.numPages; i++) lines = lines.concat(P.itemsToLines((await (await doc.getPage(i)).getTextContent()).items));
  const an = H.anonymize(lines, P.holderFromLines(lines)), txt = P.ANON_MARK + '\n' + an.lines.join('\n'), back = P.anonLines(new TextEncoder().encode(txt));
  const r = P.parsePdfLines(back), res = P.importRows(r.rows, { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, KPF.importOpts('revolut-releve', { source: 'anon.txt' }), uid);
  if (r.fiat.length) E.markStatementLegs(res.txs, r.fiat.join('\n')); E.detectSwaps(res.txs);
  const fn = P.priceLookup(res.txs, {}, {}, { zeroIfUnknown: true }), Y = E.byYear(E.compute(res.txs, (a, ts) => fn(a, ts), null, {})), y = Y[2026];
  chk(!/Camille|Exemple|Imaginaire/.test(txt) && y && r2(y.total218) === 749.46 && r2(y.total224) === 149.46 && res.txs.filter(t => t.type === 'EXCH_OUT').length === 1 && E.checkBalances(res.txs, r.balances.closing, r.balances.to).every(b => b.ok),
    'Relevé PDF anonymisé puis réimporté : même résultat que l’original (749,46 € / +149,46 €, échange prouvé, soldes), sans le nom ni l’adresse');
  // v2.92 : PDF anonymisé à la mise en page du relevé (jsPDF), relu par pdf.js : mêmes lignes que l'anonymisation, même résultat, ni nom ni adresse
  { globalThis.window = globalThis; const { jsPDF } = require('./jspdf.umd.min.js'); const pages = [];
    for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i), v = pg.view; pages.push({ w: v[2] - v[0], h: v[3] - v[1], rows: P.itemsToRows((await pg.getTextContent()).items) }); }
    const buf = new Uint8Array(await H.anonPdf(jsPDF, pages, an.lines).arrayBuffer()), raw = Buffer.from(buf).toString('latin1');
    const d2 = await pdfjs.getDocument({ verbosity: 0, isEvalSupported: false, data: buf }).promise; let L2 = [];
    for (let i = 1; i <= d2.numPages; i++) L2 = L2.concat(P.itemsToLines((await (await d2.getPage(i)).getTextContent()).items));
    const q2 = P.parsePdfLines(L2), res2 = P.importRows(q2.rows, { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, KPF.importOpts('revolut-releve', { source: 'anon.pdf' }), uid);
    if (q2.fiat.length) E.markStatementLegs(res2.txs, q2.fiat.join('\n')); E.detectSwaps(res2.txs);
    const fn2 = P.priceLookup(res2.txs, {}, {}, { zeroIfUnknown: true }), y2 = E.byYear(E.compute(res2.txs, (a, ts) => fn2(a, ts), null, {}))[2026];
    chk(/^%PDF-/.test(raw) && d2.numPages === doc.numPages && L2.join('\n') === an.lines.filter(s => s.trim()).join('\n') && !/Camille|Exemple|Imaginaire/.test(raw + L2.join(' ')) && y2 && r2(y2.total218) === 749.46 && r2(y2.total224) === 149.46,
      'PDF anonymisé (même mise en page) relu par Kryptax : mêmes lignes, même résultat (749,46 € / +149,46 €), sans le nom ni l’adresse'); }
  chk(P.anonLines('Date,Type\n1,2') === null && P.anonLines('\uFEFF' + P.ANON_MARK + '\nA\r\nB\n\n').join('|') === 'A|B', 'Repère des fichiers anonymisés : reconnu (BOM, CRLF), CSV ordinaire ignoré'); }
console.log(ok ? 'testscenarios : tout est OK (' + n + ')' : 'testscenarios : ÉCHEC'); process.exit(ok ? 0 : 1);
