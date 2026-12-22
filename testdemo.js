/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testdemo.js — v3.07 : exemple fictif (6 pays) et liste des comptes 3916-bis (France)
const D = require('./demo.js'), B = require('./bis.js'), F = require('./formats.js'), E = require('./engine.js'); let ok = true, n = 0; const chk = (c, m) => { ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const enc = s => new TextEncoder().encode(s), uid = () => 'd' + n++;
{ const r = F.parseCSV(enc(D.csv(''))), d = F.detect(r), x = F.parse(r, d, { source: D.NAMES.fr }, uid); E.detectSwaps(x.txs);
  const px = { BTC: 100000, ETH: 3000, SOL: 200 }, c = E.compute(x.txs, a => px[a]).cessions, S = c.map(y => y.l224);
  chk(d.id === 'binance' && !x.bad.length && !x.tzNote && x.txs.filter(t => t.type === 'BUY').length === 3 && c.length === 3 && S.every(isFinite), 'France : exemple lu sans avertissement, 3 achats et 3 cessions');
  /* 1re cession refaite à la main : 220 = achats + frais ; 212 = portefeuille avant cession */
  const p220 = 1980 + 1.98 + 2050 + 2.05 + 1120 + 1.12, v212 = .05 * 100000 + .6 * 3000 + 5 * 200, w = 1500 - 1.5 - p220 * 1500 / v212; chk(Math.abs(c[0].l224 - w) < 0.02, 'Exemple : 1re cession conforme au calcul manuel (' + w.toFixed(2) + ')'); }
for (const c of ['us', 'uk', 'de', 'ca', 'au']) { const p = require('./' + c + '-engine.js').fromCSVText(enc(D.csv(c)), 'x.csv'), k = t => p.txs.filter(x => x.type === t).length; chk(k('BUY') === 3 && k('SELL') === 3 && p.txs.length === 6, c.toUpperCase() + ' : exemple lu, 3 achats et 3 ventes'); }
{ const t = (source, platform, iso) => ({ source, platform, date: Date.parse(iso), type: 'BUY' });
  const T = [t('b1.csv', 'Binance', '2025-03-01T10:00:00Z'), t('b2.csv', 'Binance', '2024-02-01T10:00:00Z'), t('l.csv', 'Ledger', '2025-01-01T10:00:00Z'), t('r.pdf', 'Relevé', '2025-05-01T10:00:00Z'), t('x.csv', 'Relevé', '2025-12-31T23:30:00Z'), t(undefined, 'Binance', '2023-01-01T10:00:00Z')], P = { 'r.pdf': 'Revolut' };
  const A = B.accounts(T, 2025, P), h = B.html(A, 2025), G = B.accounts(T, 2024, P);
  chk(A.length === 3 && A[0].platform === 'Binance' && A[0].files.length === 2 && A[0].first === T[1].date && A[1].platform === 'Revolut' && A[2].wallet, '3916-bis : un compte par plateforme, fichiers regroupés, 31/12 à 23 h 30 UTC = année suivante (heure de Paris)');
  chk(G.length === 1 && B.accounts(T, 2026, P).length === 4 && B.accounts([], 2025).length === 0 && B.html([], 2025) === '', '3916-bis : seuls les comptes ouverts à la fin de l’année choisie ; compte gardé les années suivantes');
  chk(/2 comptes à vérifier/.test(h) && /Ledger : portefeuille personnel/.test(h) && !/Ledger/.test(B.text(A, 2025)) && /Binance : ouvert au plus tard le 01\/02\/2024/.test(B.text(A, 2025)), '3916-bis : Ledger à part, liste à copier sans lui');
  const X = B.html(B.accounts([t('<img src=x onerror=1>.csv', 'Relevé', '2025-05-01T10:00:00Z')], 2025), 2025); chk(!/<img/.test(X) && /à préciser/.test(X), '3916-bis : plateforme inconnue « à préciser », nom de fichier échappé'); }
console.log(ok ? 'testdemo : tout est OK' : 'testdemo : ÉCHEC'); process.exit(ok ? 0 : 1);
