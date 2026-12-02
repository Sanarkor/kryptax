/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testhelp.js — v2.82 : anonymisation d'un relevé (données FICTIVES) pour « Aidez-moi à améliorer Kryptax »
const H = require('./help.js'), P = require('./pipeline.js');
let ok = true, n = 0; const chk = (c, m) => { n++; ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const L = ['Relevé de compte crypto', 'Généré le 2 déc. 2026', 'Exchange Digital Assets Europe Ltd', 'Camille Exemple', '7 rue des Lilas', 'Appartement 12', 'Période 17 mai 2026 - 2 déc. 2026', 'Fictiveville', 'Nom du compte Camille Exemple', '75999', 'FR',
  'Résumé du compte', 'Symbole Actif Valeur à l\'ouverture Montant sortant Montant entrant Valeur à la fermeture', '0 BTC 0,0497995 BTC', 'Transactions', 'Symbole Type Quantité Prix Valeur Frais Date',
  'BTC Achat 0,00073403 68116,39€ 50,00€ 1,98€ 17 mai 2026, 00:11:07', 'ETH Vente 0,0012345678 2000,00€ 2,47€ 0,01€ 18 mai 2026, 10:00:00', 'XRP Achat 81,033368 1,23€ 100,00€ 2,49€ 19 mai 2026, 12:00:00',
  'Relevé EUR', 'Généré le 2 déc. 2026', 'Camille Exemple', '7 rue des Lilas', 'IBAN FR76 3000 1007 9412 3456 7890 185', 'BIC TESTFRP1', 'Contact : camille.exemple@example.invalid ou 06 12 34 56 78',
  'Retrait vers 0x52908400098527886E0F7030069857D2E4169EE7 et bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq', 'Référence 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'Compte 123456789012',
  'Transactions', 'Date Description Argent sortant Argent entrant Solde', '20 mai 2026, 22:44:02 Transfer to Exchange Digital Assets Ltd - Achat de SOL 11,47€ 0,00€'];
const holder = P.holderFromLines(L), r = H.anonymize(L, holder), out = r.lines.join('\n');
chk(holder === 'Camille Exemple', 'Titulaire repéré dans le relevé fictif');
const secret = ['Camille', 'Exemple', 'Lilas', 'Appartement 12', 'Fictiveville', '75999', 'FR76', '3000 1007', 'TESTFRP1', 'camille.exemple', '06 12 34 56 78', '0x52908400', 'bc1qar0', '9f86d081', '123456789012'];
const left = secret.filter(x => out.includes(x));
chk(!left.length, 'Masqués : nom, adresse, ville, code postal, IBAN, BIC, e-mail, téléphone, adresses de portefeuille, identifiants, numéro de compte' + (left.length ? ' — reste : ' + left.join(', ') : ''));
const keep = L.filter(l => /(Achat|Vente) .* \d{4}, \d\d:\d\d:\d\d/.test(l) || /^0 BTC/.test(l) || /^Période/.test(l) || /Transfer to .* SOL 11,47€/.test(l));
chk(keep.length === 6 && keep.every(l => r.lines.includes(l)), 'Gardés intacts : opérations, quantités (0,0012345678), montants, dates, période, soldes, journal en euros');
chk(['Relevé de compte crypto', 'Résumé du compte', 'Transactions', 'Exchange Digital Assets Europe Ltd', 'FR'].every(l => r.lines.includes(l)), 'Gardés : titres, en-têtes de tableaux, nom de la plateforme, code pays');
chk(r.masked >= 12 && r.lines.length === L.length, 'Nombre d’éléments masqués compté, une ligne de sortie par ligne d’entrée');
chk(['fr', 'en', 'de'].every(l => H.L[l] && H.L[l].btn && H.L[l].free && H.L[l].consent && /\{file\}/.test(H.L[l].body) && /plein gré|free will|freiem Willen/.test(H.L[l].free + H.L[l].consent)) && H.TO === 'sanarkor.app@gmail.com', 'Textes FR/EN/DE : facultatif, de plein gré, consentement ; adresse de destination');
const src = require('fs').readFileSync(__dirname + '/help.js', 'utf8');
chk(!/fetch\(|XMLHttpRequest|sendBeacon|navigator\.sendBeacon|localStorage|sessionStorage|document\.cookie/.test(src), 'Aucun envoi automatique ni stockage : seulement un lien e-mail ouvert par la personne');
chk(/navigator\.share\(\{ files: \[f\]/.test(src) && /navigator\.canShare\(\{ files: \[f\] \}\)/.test(src) && /clipboard\.writeText\(TO\)/.test(src) && ['fr', 'en', 'de'].every(l => H.L[l].share && H.L[l].shareh && H.L[l].copied && H.L[l].to), 'v2.83 téléphone : menu Partager avec le fichier joint (si l’appareil le permet), adresse copiée, textes FR/EN/DE');
chk(/https:\/\/mail\.google\.com\/mail\/\?view=cm&fs=1&to=/.test(src) && /saveOnce\(\)/.test(src) && ['fr', 'en', 'de'].every(l => H.L[l].gmail && H.L[l].gmailh), 'v2.83 ordinateur : un clic télécharge le fichier et ouvre la messagerie ; brouillon Gmail pré-rempli ; FR/EN/DE');
console.log(ok ? 'testhelp : tout est OK (' + n + ')' : 'testhelp : ÉCHEC'); process.exit(ok ? 0 : 1);
