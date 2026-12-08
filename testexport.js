/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testexport.js — génère le PDF (jeu FICTIF, 18 cessions) et vérifie par pdftotext : synthèse, récapitulatif + GLOBAL,
// un cadre détaillé par cession avec les lignes 211 à 224 et leurs valeurs, pas d'échanges/soldes/revenus, aucune mention de plateforme
global.window = global; global.navigator = { userAgent: 'node' };
const { jsPDF } = require('./jspdf.umd.min.js'); const at = require('./jspdf.plugin.autotable.min.js'); if (at.applyPlugin) at.applyPlugin(jsPDF);
const E = require('./engine.js'), X = require('./export.js'), fs = require('fs'), T = require('./testdata/fake_many.js')();
const P = (a) => ({ AAA: 6, BBB: 7, CCC: 8, DDD: 9, EEE: 10 })[a];
const r = E.compute(T, P), Y = E.byYear(r), S = {}; for (const y in Y) S[y] = E.summary(T, r, P, +y);
const x = X.exportData(Y, S, () => [], T);
fs.writeFileSync('/tmp/kryptax-test.pdf', Buffer.from(X.makePdf(jsPDF, x, X.title(2026), undefined, { simple: true }).output('arraybuffer'))); // v2.76 : le formulaire 2086 (version simple) tient sur une page
const txt = require('child_process').execSync('pdftotext -layout /tmp/kryptax-test.pdf -').toString(), pages = txt.split('\f');
let ok = true; const chk = (c, m) => { ok = ok && c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const t = x.totals[0];
chk(pages.filter(p => p.trim()).length === 1, 'PDF 18 cessions : une seule page A4 paysage');
{ const full = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x, X.title(2026)).output('arraybuffer')) }).toString(), fr = full.split('\n').filter(l => /^\s*\d+\s+[A-Z]{3}\s+[\d,]+\s+\d\d\/\d\d\/2026/.test(l));
  chk(fr.length === 18 && /Détail du calcul de chaque cession/.test(full) && full.includes(X.fr(t.l224)), 'PDF complet 18 cessions : même tableau (18 lignes) suivi du détail du calcul'); }
chk(/Kryptax/.test(pages[0]) && /Formulaire 2086 pour la fiscalit/.test(pages[0]), 'En-tête : logo Kryptax et sous-titre');
chk(/Total global plus-value nette/.test(pages[0]) && /3AN|3BN/.test(pages[0]) && /305/.test(pages[0]) && txt.indexOf('GLOBAL') < txt.indexOf('Total global plus-value'), 'Résumé (total, 3AN/3BN, 305 €) sous le tableau');
chk(/GLOBAL/.test(txt) && txt.includes(X.fr(t.l213)) && txt.includes(X.fr(t.l218)) && txt.includes(X.fr(t.l224)), 'Récapitulatif : ligne GLOBAL (213, 218, 224)');
const tab = txt, rows = tab.split('\n').filter(l => /^\s*\d+\s+[A-Z]{3}\s+[\d,]+\s+\d\d\/\d\d\/2026/.test(l));
chk(rows.length === 18, 'Tableau 2086 : ' + rows.length + ' lignes de cession (attendu 18)');
chk(['211', '212', '213', '214', '215', '216', '217', '218', '220', '221', '222', '223', '224'].every(n => tab.includes(n + ' ')), 'Tableau 2086 : colonnes 211 à 224 présentes');
const bad = x.cessions.filter((c, i) => !['l212', 'l213', 'l214', 'l215', 'l216', 'l217', 'l218', 'l220', 'l221', 'l222', 'l223', 'l224'].every(k => (rows[i] || '').includes(X.fr(c[k]))));
chk(!bad.length, 'Tableau 2086 : chaque ligne porte les 12 valeurs 212-224' + (bad.length ? ' (KO: ' + bad.map(c => c.n) + ')' : ''));
chk(/GLOBAL.*\d/.test(tab) && !/Cession 1 \(/.test(txt), 'Tableau 2086 : ligne GLOBAL en bas, pas de fiche par cession');
chk(!/RENSEIGNER/.test(txt), 'Aucune ligne « À RENSEIGNER » (jeu fictif complet)');
chk(!/Soldes|Revenus/.test(txt) && /exclus\s+4 \(non imposables\)/.test(txt), 'Pas de liste d’échanges, soldes ni revenus (simple compteur)');
chk(!new RegExp(['rev', 'olut'].join(''), 'i').test(txt), 'PDF : aucune mention de la plateforme');
// Année choisie : titre et année vide (fictif)
{ const xy = X.exportData(Y, S, () => [], T, 2026), ty = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, xy, X.title(2026)).output('arraybuffer')) }).toString();
  chk(/Annee 2026 - declaration 2027|Année 2026 - déclaration 2027/.test(ty), 'PDF : titre « Année 2026 — déclaration 2027 »');
  const xe = X.exportData(Y, S, () => [], T, 2027), te = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, xe, X.title(2027)).output('arraybuffer')) }).toString();
  chk(/Aucune cession imposable en 2027/.test(te) && /GLOBAL/.test(te) && /0 cession/.test(te) && /2027 - d.claration 2028/.test(te), 'PDF année sans cession : message et GLOBAL à 0'); }
// Beaucoup de cessions (fictif) : plusieurs pages, en-têtes répétés, GLOBAL sur la dernière
{ const TT = [{ id: 0, date: Date.UTC(2026, 0, 2), type: 'BUY', asset: 'AAA', qty: 100, eur: 1000, fee: 0 }];
  for (let i = 1; i <= 45; i++) TT.push({ id: i, date: Date.UTC(2026, 0, 3 + i * 6), type: 'SELL', asset: 'AAA', qty: 1, eur: 20 + i, fee: 0.1 });
  const rr = E.compute(TT, () => 20), YY = E.byYear(rr), xm = X.exportData(YY, {}, () => [], TT, 2026);
  const tm = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, xm, X.title(2026)).output('arraybuffer')) }).toString(), pg = tm.split('\f').filter(p => p.trim());
  chk(xm.cessions.length === 45 && pg.length > 1, 'PDF 45 cessions : ' + pg.length + ' pages (> 1)');
  chk(pg.every(p => /224 Plus ou/.test(p) || !/^\s*\d+\s+AAA/m.test(p)), 'PDF multi-pages : en-têtes de colonnes répétés');
  const lastTab = pg.map((p, i) => /^\s*GLOBAL/m.test(p) ? i : -1).filter(i => i >= 0); chk(lastTab.length === 1 && !pg.slice(lastTab[0] + 1).some(p => /^\s*\d+\s+AAA/m.test(p)), 'PDF multi-pages : GLOBAL après la dernière cession'); }
// v2.61 : origine des cours = mention commune sur la 1re page, exceptions seules ; plus d'annexe ni de page dédiée (fictif, 6 actifs)
{ const KP = require('./pipeline.js'), T3 = [Date.UTC(2026, 6, 1, 10), Date.UTC(2026, 7, 1, 10), Date.UTC(2026, 8, 1, 10)], AS = ['BTC', 'ETH', 'SOL', 'ADA', 'DOT'];
  const C = T3.map(d => ({ date: d, asset: 'AAA', detail212: AS.map(asset => ({ asset })).concat([{ asset: 'AAA', implied: true }]) }));
  const std = new Map(); AS.forEach((a, j) => T3.forEach((d, i) => std.set(a + '|' + d, { k: (i + j) % 2 ? 'minute' : 'seconde', src: i === 2 ? 'OKX' : 'Binance' })));
  const pdf = how => { const ps = KP.priceSummary({ how }, C), xs = Object.assign({}, x, { sources: ps.exc, srcNote: ps.mention }); return require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, xs, X.title(2026)).output('arraybuffer')) }).toString(); };
  const base = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x, X.title(2026)).output('arraybuffer')) }).toString(), pgs = t => t.split('\f').filter(p => p.trim()).length;
  const ts = pdf(std), one = s => s.replace(/\s+/g, ' ');
  chk(!/Annexe/.test(ts) && !/^\s*(BTC|ETH|SOL|ADA|DOT)\s{2,}/m.test(ts) && /Cours r.cup.r.s . la minute ou . la seconde ; actif vendu valoris. au prix de la cession elle-m.me\./.test(one(ts)) && !/hors minute/.test(ts) && pgs(ts) === pgs(base), 'PDF tout standard (6 actifs) : mention seule, aucune ligne par actif, aucune annexe, ' + pgs(ts) + ' page(s) = sans origine');
  chk(one(ts.split('\f')[0]).includes('Origine des cours (l. 212) : Cours r') || /Origine des cours \(l\. 212\) : Cours r/.test(one(ts.split('\f')[0])), 'PDF : mention sur la première page');
  const strip = t => t.split('\n').filter(l => !/Origine des cours|Cours r.cup|vendu valoris|Exceptions|horaire|estim/.test(l)).join('\n').replace(/\s+/g, ' ').replace(/^.*?Kryptax/, '');
  const mx = new Map(std); mx.set('BTC|' + T3[1], { k: 'horaire', src: 'CoinGecko', dh: 2 }); mx.set('ETH|' + T3[2], { k: 'estimé', src: 'opération' }); const tm = pdf(mx);
  chk(/Cours hors minute\/seconde \(l\. 212\) BTC : horaire CoinGecko, . 2 h ; ETH : ~ estim. \(vos op.rations < 30 j\)\./.test(one(tm)) && /sauf exceptions signal.es/.test(one(tm)) && !/SOL :|ADA :|DOT :/.test(tm), 'PDF mixte : seules les exceptions BTC (horaire, à 2 h) et ETH (≈ estimé) visibles');
  const za = new Map(); AS.forEach(a => T3.forEach(d => za.set(a + '|' + d, { k: 'inconnu' }))); const Cz = C.map(c => Object.assign({}, c, { detail212: c.detail212.filter(d => !d.implied) })), psz = KP.priceSummary({ how: za }, Cz);
  const tz = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, Object.assign({}, x, { sources: psz.exc, srcNote: psz.mention }), X.title(2026)).output('arraybuffer')) }).toString();
  chk(!/r.cup.r.s/.test(tz) && /ADA : aucun cours trouv. \(0 .\)/.test(one(tz)), 'PDF tout manquant : pas de fausse mention de récupération, actifs signalés');
  chk(/Kryptax - page \d+ \/ \d+/.test(ts) && /GLOBAL/.test(ts), 'PDF : pied de page et GLOBAL conservés'); }
/* Logo : mot « Kryptax » vectoriel noir à contour gris métallique, sans icône ni couleur ; analyse des pixels de la zone du logo (pdftoppm) */
{ const cp = require('child_process'), zone = buf => { require('fs').writeFileSync('/tmp/kx-logo.pdf', buf); cp.execSync('pdftoppm -r 72 -f 1 -l 1 -x 0 -y 0 -W 170 -H 50 -singlefile /tmp/kx-logo.pdf /tmp/kx-logo'); const ppm = require('fs').readFileSync('/tmp/kx-logo.ppm'); let i = 0, nl = 0; while (nl < 3) if (ppm[i++] === 10) nl++;
    let col = 0, dark = 0, grey = 0; for (; i + 2 < ppm.length; i += 3) { const r = ppm[i], g = ppm[i + 1], b = ppm[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn > 60) col++; else if (mx < 60) dark++; else if (mx < 230) grey++; } return { col, dark, grey }; };
  const pv = Buffer.from(X.makePdf(jsPDF, x, X.title(2026)).output('arraybuffer')), zv = zone(pv), src = require('fs').readFileSync(__dirname + '/export.js', 'utf8');
  chk(!/\/Subtype \/Image/.test(pv.toString('latin1')), 'Logo vectoriel : aucune image dans le PDF (pas de canvas)');
  chk(zv.col < 20 && zv.dark > 200 && zv.grey > 50, 'Logo : « Kryptax » noir à contour gris, sans couleur (' + [zv.col, zv.dark, zv.grey].join('/') + ')');
  chk(!/roundedRect\(x0, top/.test(src) && /renderingMode: 'fillThenStroke'/.test(src) && /logo\(doc, M, 15, 24\)/.test(src), 'Logo : sans icône K, aligné sur la marge gauche');
}
// Opérations particulières (jeu FICTIF) : détection par type/libellé, exclues des cessions, note courte en bas de la page paysage unique
{ const D = (m, d) => Date.UTC(2026, m, d, 10), T2 = [{ id: 's1', date: D(0, 2), type: 'BUY', asset: 'AAA', qty: 10, eur: 100, fee: 0, rawType: 'Achat' },
    { id: 's2', date: D(5, 1), type: 'SELL', asset: 'AAA', qty: 2, eur: 40, fee: 0, rawType: 'Vente' },
    ...[1, 2, 3].map(k => ({ id: 'st' + k, date: D(2, k), type: 'STAKING', asset: 'AAA', qty: .1, eur: 0, fee: 0, rawType: 'Staking reward' })),
    { id: 'a1', date: D(3, 1), type: 'AIRDROP', asset: 'BBB', qty: 5, eur: 0, fee: 0, rawType: 'Airdrop' },
    { id: 'm1', date: D(3, 2), type: 'INTEREST', asset: 'AAA', qty: .01, eur: 0, fee: 0, rawType: 'Mining reward' },
    { id: 'g1', date: D(3, 3), type: 'RECEIVE', asset: 'AAA', qty: 1, eur: 0, fee: 0, rawType: 'Gift' },
    { id: 'f1', date: D(3, 4), type: 'FEE', asset: 'AAA', qty: .01, eur: 0, fee: 0, rawType: 'Network fee' },
    { id: 'w1', date: D(3, 5), type: 'SEND', asset: 'AAA', qty: 1, eur: 0, fee: 0, rawType: 'Withdrawal' },
    { id: 'd1', date: D(3, 6), type: 'RECEIVE', asset: 'AAA', qty: 1, eur: 0, fee: 0, rawType: 'Deposit' },
    { id: 'p1', date: D(6, 1), type: 'PAY', asset: 'AAA', qty: 1, eur: 20, fee: 0, rawType: 'Card payment' },
    { id: 'x1', date: D(3, 7), type: 'FEE', asset: 'AAA', qty: .5, eur: 0, fee: 0, adjust: true },
    { id: 'o1', date: Date.UTC(2025, 3, 1), type: 'STAKING', asset: 'AAA', qty: 1, eur: 0, fee: 0, rawType: 'Staking' }];
  const sp = X.special(T2, 2026), by = Object.fromEntries(sp.cats.map(c => [c.key, c.n]));
  chk(by.staking === 3 && by.airdrop === 1 && by.minage === 1 && by.cadeaux === 1 && by.frais === 1 && by.transferts === 2 && by.paiements === 1, 'Particulières : catégories ' + JSON.stringify(by));
  chk(sp.n === 9 && sp.pay === 1, 'Particulières : 9 hors cessions + 1 paiement à vérifier (ajustement de solde et autre année ignorés)');
  chk(X.special(T2, 2025).n === 1 && X.special([], 2026).n === 0, 'Particulières : filtrées par année');
  const P2 = a => ({ AAA: 20, BBB: 1 })[a], r2 = E.compute(T2, P2), Y2 = E.byYear(r2), x2 = X.exportData(Y2, {}, () => [], T2, 2026);
  chk(x2.cessions.length === 2, 'Particulières exclues des cessions (restent : 1 vente + 1 paiement) : ' + x2.cessions.length);
  const tp = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x2, X.title(2026)).output('arraybuffer')) }).toString(), one = tp.replace(/\s+/g, ' ');
  chk(tp.split('\f').filter(s => s.trim()).length === 1, 'PDF avec note particulières : une seule page paysage');
  chk(/non traitees comme des cessions : staking 3 ; airdrops 1 ; minage 1 ; cadeaux et dons 1 ; frais payes en crypto 1 ; depots et retraits entre comptes 2|non traitées comme des cessions : staking 3 ; airdrops 1 ; minage 1 ; cadeaux et dons 1 ; frais payés en crypto 1 ; dépôts et retraits entre comptes 2/.test(one), 'PDF : liste des catégories et nombres');
  chk(/n'est pas calcul. par Kryptax/.test(one) && /. v.rifier : 1 paiement en crypto/.test(one), 'PDF : régime propre non calculé + paiement à vérifier');
  require('fs').writeFileSync('/tmp/kx-sp.pdf', Buffer.from(X.makePdf(jsPDF, x2, X.title(2026)).output('arraybuffer')));
  chk(!new RegExp(['rev', 'olut'].join(''), 'i').test(tp) && !/conseil fiscal personnalis/i.test(tp), 'PDF : ni plateforme ni conseil');
}
chk(/Montants en euros \(€\)/.test(txt), 'PDF : « Montants en euros (€) » bien visible en en-tête');
{ const X2 = require('./export.js'); const S = (require('fs').readFileSync(__dirname + '/export.js', 'utf8').match(/const SHORT = \[([^\]]*)\]/) || [, ''])[1];
  const n = (S.match(/\(€\)'/g) || []).length; chk(n === 12 && !/211 Date[^']*€/.test(S), 'PDF : « (€) » dans les 12 en-têtes de montants (212 à 224), pas sur la date (' + n + ')'); }
// Seuil 305 € dans le PDF : même règle que l'écran (somme des lignes 218, frais déduits). Cession fictive de 310 € avec 10 € de frais -> exonérée.
{ const T3 = [{ id: 1, date: E.fromParis(2025, 0, 10), type: 'BUY', asset: 'AAA', qty: 1, eur: 100, fee: 0 }, { id: 2, date: E.fromParis(2025, 5, 10), type: 'SELL', asset: 'AAA', qty: 1, eur: 310, fee: 10 }];
  const Y3 = E.byYear(E.compute(T3, () => null)), x3 = X.exportData(Y3, {}, () => [], T3, 2025);
  const t3 = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x3, X.title(2025)).output('arraybuffer')) }).toString();
  chk(Y3[2025].exonere === true && x3.totals[0].exonere === true && /<= 305|≤ 305/.test(t3) && !/3AN|3BN/.test(t3.replace(/3AN\/3BN/g, '')) && /exon/i.test(t3), 'PDF : 310 € avec 10 € de frais (218 = 300 €) exonéré, comme à l’écran'); }
// Impôt estimé dans le PDF = même calcul que « Prélèvement estimé selon le calcul » à l'écran (app.js)
{ const AP = fs.readFileSync(__dirname + '/app.js', 'utf8'), scr = t => t.exonere || t.l224 <= 0 ? 0 : t.report * (t.year >= 2025 ? 0.314 : 0.30);
  chk(AP.includes('const prelev = X.impot(t);') && (AP.match(/\$\{eur\(prelev\)\}/g) || []).length >= 2 && !/0\.314/.test(AP), 'écran : prélèvement estimé = X.impot (même formule que le PDF, taux centralisés)');
  const C = [{ year: 2025, exonere: true, l224: 50, report: 0 }, { year: 2025, exonere: false, l224: -120, report: 120 }, { year: 2024, exonere: false, l224: 1000.4, report: 1000 }, { year: 2025, exonere: false, l224: 1000.4, report: 1000 }];
  chk(C.every(c => X.impot(c) === scr(c)), 'PDF : impôt estimé = montant de l’écran (≤ 305 €, perte, 2024, 2025)');
  chk(JSON.stringify(C.map(X.impotTxt)) === JSON.stringify(['0,00 € (cessions ≤ 305 €)', '0,00 € (pas de plus-value)', '300,00 € (30 % de 1000 €)', '314,00 € (31,4 % de 1000 €)']), 'PDF : ligne impôt estimé, un seul taux, celui de l’année');
  const tt = x.totals[0]; chk(/Imp.t estim. \(. v.rifier\)/.test(txt) && txt.includes(X.impotTxt(tt).replace(/ /g, ' ').split(' (')[0].replace(/ /g, ' ')), 'PDF : ligne « Impôt estimé (à vérifier) » présente avec le montant'); }
{ const fs2 = require('fs'), AP = fs2.readFileSync(__dirname + '/app.js', 'utf8'), UE = fs2.readFileSync(__dirname + '/us-engine.js', 'utf8'), CS = fs2.readFileSync(__dirname + '/style.css', 'utf8');
  chk(AP.includes('const prelev = X.impot(t);') && AP.includes('${eur(prelev)}'), 'PC : bandeau = même formule que le cadre (aucun nouveau calcul)');
  const ks = [...AP.matchAll(/localStorage\.setItem\(([^,]+),/g)].map(m => m[1].trim()); chk(AP.includes("KT = 'kx-theme'") && ks.includes('KT') && /v === 'light' \|\| v === 'dark'/.test(AP), 'thème : clé kx-theme seule, valeur invalide ignorée');
  chk(/(^|\n)\.kxkpi\{display:none\}/.test(CS) && /@media \(min-width:1024px\)\{\nheader,main,\.banner\{max-width:1400px\}/.test(CS) && /@media print\{\.kxkpi,\.themebtn\{display:none!important\}\}/.test(CS), 'PC : bandeau caché sous 1024 px et à l’impression');
  chk(CS.includes(':root[data-theme="light"]{') && CS.includes('@media (prefers-color-scheme: light){'), 'thème : clair par préférence système ou choix mémorisé');
  chk(!/data-theme|kx-theme/.test(fs2.readFileSync(__dirname + '/export.js', 'utf8') + fs2.readFileSync(__dirname + '/us-export.js', 'utf8')), 'thème : PDF/CSV/Excel non concernés');
  chk(UE.includes("side.innerHTML = wide() ? guideHtml(res) + checksHtml(res) : ''") && UE.includes("(wide() ? '' : guideHtml(res) + checksHtml(res))"), 'U.S. PC : To verify + What to copy dans le panneau latéral, une seule fois'); }
{ const AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), src = AP.match(/  function frBarData\(Y, yc\) \{[\s\S]*?\n  \}\n/)[0];
  const frBarData = new Function('window', src + 'return frBarData;')({ KryptaxExport: X }), all = X.exportData(Y, {}, () => [], []).totals.filter(t => t.n);
  const res = all.map(t => { const D = frBarData(Y, Y[t.year].cessions), s = D.assets.reduce((a, i) => a + i.v, 0); return Math.abs(s - t.l224) <= 0.01 * D.assets.length + 1e-9 && D.years.length === all.length && D.years.every((b, i) => b.v === all[i].l224); });
  chk(res.length > 0 && res.every(Boolean), 'graphiques : somme des barres par crypto = total global de l’année ; barres par année = totaux de l’année (aucun nouveau calcul)');
  chk(!/kxchart|kxBars/.test(require('fs').readFileSync(__dirname + '/export.js', 'utf8') + require('fs').readFileSync(__dirname + '/us-export.js', 'utf8')) && /@media print\{\.kxcharts\{display:none!important\}\}/.test(require('fs').readFileSync(__dirname + '/style.css', 'utf8')), 'graphiques : écran seulement (ni PDF/CSV/Excel, ni impression)'); }
{ const IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8') + require('fs').readFileSync(__dirname + '/us-engine.js', 'utf8') + require('fs').readFileSync(__dirname + '/us-export.js', 'utf8');
  chk(/<a id="pvopen"[^>]*target="_blank" rel="noopener"/.test(IH) && !/location\.(href\s*=|assign|replace)/.test(AP), 'PDF : ouverture dans un nouvel onglet (target=_blank, noopener), jamais à la place de la page'); }
{ const IH = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), AP = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), C = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  chk(/id="pvclose"[^>]*>✕ Fermer</.test(IH) && /id="pvback"[^>]*>← Retour au résultat</.test(IH) && /bk\.onclick = pvx/.test(AP) && /d\.addEventListener\('click', e => \{ if \(e\.target === d\) pvx\(\); \}\)/.test(AP) && /@media \(min-width:768px\)\{#pdfview\{width:min\(1000px/.test(C), 'v2.99 : aperçu PDF en fenêtre sur PC, « ✕ Fermer » visible, « ← Retour au résultat », clic à côté pour fermer'); }
{ const PL = require('fs').readFileSync(__dirname + '/pipeline.js', 'utf8');
  chk(/checks\.push\(checkAsset\(n\.asset\)/.test(PL) && /await Promise\.all\(checks\)/.test(PL) && /running < 2/.test(PL) && /minuteConcurrency \|\| 12/.test(PL) && /G\.some\(g => g\.length > r\)/.test(PL), 'v2.99 : contrôle DefiLlama lancé dès qu’un actif est complet (au plus 2 à la fois), cours minute à tour de rôle entre actifs, 12 en parallèle'); }
{ const C = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  chk(/main>#results:empty\{display:flex/.test(C) && /main>#results:empty::before\{content:"2\. Résultat et export/.test(C) && /\)>#results:empty\{display:none\}/.test(C) && !/section:first-of-type>\.fhelp-l\{grid-column:2/.test(C), 'PC, état initial : carte « 2. Résultat et export » vide avec message d’attente (masquée pendant un calcul), « Quel fichier choisir ? » dans la colonne gauche'); }
{ const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), C = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  chk(/matchMedia\('\(min-width: 1024px\)'\)/.test(A) && /hd\.appendChild\(kf\)/.test(A) && /home\.insertBefore\(kf, nx\)/.test(A) && /header \.kofifoot\.kofitop\{grid-column:3;grid-row:1/.test(C), 'PC : Pourquoi / Soutenir déplacés (pas copiés) en haut à droite de l’en-tête, retour en bas de page sur mobile'); }
chk((A => !/window\.open\(pvUrl/.test(A) && /a\.download = pvName/.test(A))(require('fs').readFileSync(__dirname + '/app.js', 'utf8')), 'PDF (v2.44) : aperçu intégré, enregistrement nommé — ancien : nouvel onglet ouvert dans le clic, opener coupé, repli sur l’aperçu si bloqué');
{ const X = require('./export.js'), L = Array.from({ length: 90 }, (_, i) => ({ asset: 'ALPINE', date: Date.UTC(2022, 3, 4, 9) + i * 864e5 })).concat([{ asset: 'USDT', date: Date.UTC(2024, 4, 2, 10) }]), S = X.rwSummary(L);
  chk(S === 'ALPINE : 90 opérations (du 04/04/2022 au 02/07/2022) ; USDT : 1 opération (02/05/2024)' && S.length < 120, 'Récompenses sans cours : résumé par actif, pas de liste (90 opérations fictives)'); }
chk(require('./export.js').pdfName(2024, new Date(Date.UTC(2026, 10, 7, 21, 14))) === 'kryptax-formulaire-2086-2024-sur-2025-07-11-2026-22-14.pdf', 'Nom du PDF : Kryptax, année, date et heure de Paris');
// v2.70 : vente en dollars (FICTIVE) : taux BCE du jour gardé (jour, origine) et tableau « Ventes en devise » dans le PDF
{ const T2 = [{ id: 'b', date: Date.UTC(2026, 9, 1, 10), type: 'BUY', asset: 'ZZZ', qty: 100, eur: 40, fee: 0 },
    { id: 's', date: Date.UTC(2026, 9, 7, 4, 7), type: 'SELL', asset: 'ZZZ', qty: 100, eur: 53.68 * 0.8947, fee: 0, cur: 'USD', valCur: 53.68, fx: 0.8947, fxDay: '2026-10-06', fxSrc: 'BCE (Frankfurter)' }];
  const r2 = E.compute(T2, () => null), Y2 = E.byYear(r2), x2 = X.exportData(Y2, {}, () => [], T2, 2026), c2 = x2.cessions[0];
  chk(c2.fx && c2.fx.cur === 'USD' && c2.fx.amount === 53.68 && c2.fx.rate === 0.8947 && c2.fx.day === '2026-10-06' && c2.fx.src === 'BCE (Frankfurter)', 'Vente en $ : montant reçu, taux, jour et origine du taux transmis au PDF');
  const t2 = require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x2, X.title(2026)).output('arraybuffer')) }).toString();
  chk(/Ventes en devise converties en euros \(ligne 213\)/.test(t2) && /BCE \(Frankfurter\)/.test(t2) && /53,68 \$/.test(t2) && /0,8947/.test(t2) && /06\/10\/2026/.test(t2) && /48,03/.test(t2), 'PDF : tableau des ventes en devise (53,68 $ × 0,8947 du 06/10/2026 = 48,03 €)');
  const x3 = X.exportData(E.byYear(E.compute(T2.map(t => Object.assign({}, t, { cur: undefined, fx: undefined })), () => null)), {}, () => [], T2, 2026);
  chk(!x3.cessions[0].fx && !/Ventes en devise/.test(require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x3, X.title(2026)).output('arraybuffer')) }).toString()), 'Vente en € : pas de tableau des devises'); }
// v2.76 : deux PDF. Formulaire 2086 seul (simple) / version complète avec explications (défaut de makePdf)
{ const T2 = [{ id: 'b', date: Date.UTC(2026, 9, 1, 10), type: 'BUY', asset: 'ZZZ', qty: 100, eur: 40, fee: 0 },
    { id: 's', date: Date.UTC(2026, 9, 7, 4, 7), type: 'SELL', asset: 'ZZZ', qty: 100, eur: 53.68 * 0.8947, fee: 0, cur: 'USD', valCur: 53.68, fx: 0.8947, fxDay: '2026-10-06', fxSrc: 'BCE (Frankfurter)' }];
  const x2 = Object.assign(X.exportData(E.byYear(E.compute(T2, () => null)), {}, () => [], T2, 2026), { prec: 'Précision fictive', sources: ['ZZZ : horaire'], srcNote: 'Mention fictive' });
  const txt = o => require('child_process').execSync('pdftotext -layout - -', { input: Buffer.from(X.makePdf(jsPDF, x2, X.title(2026), undefined, o).output('arraybuffer')) }).toString();
  const S = txt({ simple: true }), F = txt();
  chk(/211 Date de la/.test(S) && /Total global plus-value nette/.test(S) && /Case 2042-C/.test(S) && /conseil fiscal/.test(S), 'PDF simple : tableau 211-224, synthèse, case 2042-C et avertissement');
  chk(!/Ventes en devise/.test(S) && !/Détail du calcul/.test(S) && !/Comment lire/.test(S) && !/Précision des cours/.test(S) && !/Libellés officiels/.test(S) && !/version complète/.test(S), 'PDF simple : sans taux de change, détail du calcul, explications, précision des cours ni libellés officiels');
  chk(/version complète, avec explications/.test(F) && /Ventes en devise/.test(F) && /Comment lire ce document/.test(F) && /Détail du calcul de chaque cession/.test(F) && /Précision des cours/.test(F), 'PDF complet : explications, taux de change, détail du calcul, précision des cours');
  chk(X.pdfName(2026, new Date(Date.UTC(2026, 11, 2, 10, 5)), true) === 'kryptax-formulaire-2086-complet-2026-sur-2027-02-12-2026-11-05.pdf' && X.pdfName(2026, new Date(Date.UTC(2026, 11, 2, 10, 5))) === 'kryptax-formulaire-2086-2026-sur-2027-02-12-2026-11-05.pdf', 'Noms des deux PDF : « -complet » seulement pour la version complète'); }
// v2.70 : fxRange garde l'origine du taux (BCE via Frankfurter), sans changer les valeurs
(async () => { const Pp = require('./pipeline.js'), f = async u => ({ ok: true, status: 200, json: async () => /frankfurter/.test(u) ? { rates: { '2026-10-06': { EUR: 0.8947 } } } : {} });
  const m = await Pp.makeSources(f, { gap: 0 }).fxRange('USD', Date.UTC(2026, 9, 7), Date.UTC(2026, 9, 7));
  chk(m['2026-10-06'] === 0.8947 && m.src === 'BCE (Frankfurter)' && Object.keys(m).join() === '2026-10-06', 'fxRange : taux BCE, origine gardée (propriété non énumérée)');
  process.exit(ok ? 0 : 1); })();
