/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testchoice.js — v3.11 : choix des cookies publicitaires et vraies annonces
const C = require('./choice.js'), fs = require('fs'), R = f => fs.readFileSync(__dirname + '/' + f, 'utf8'); let ok = true; const chk = (c, m) => { ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const p = { name: 'R', ver: 2 }, now = 1e12, s = (o = {}) => JSON.stringify({ n: 'R', v: 2, c: 1, t: now - 1000, ...o });
chk(C.parse(s(), p, now) === 1 && C.parse(s({ c: 0 }), p, now) === 0, 'Accord et refus relus');
chk([s({ t: now - C.KEEP_MS }), s({ v: 1 }), s({ n: 'X' }), s({ c: 'oui' }), s({ t: now + 5 }), 'x', null].every(x => C.parse(x, p, now) === null) && C.parse(s(), null, now) === null, 'Choix redemandé après 6 mois, si la régie ou la version change, ou s’il est illisible');
chk(C.safeSrc('https://pub.example/a', 'https://sanarkor.github.io') && ['http://pub.example/a', 'https://sanarkor.github.io/x', 'javascript:alert(1)', 'data:text/html,x', '/a', ''].every(u => C.safeSrc(u, 'https://sanarkor.github.io') === ''), 'Annonce : https et autre origine obligatoires');
chk(['fr', 'en', 'de'].every(l => C.TX[l].length === 7 && C.TX[l].every(Boolean)), 'Textes FR, EN, DE complets');
const src = R('choice.js'), H = R('index.html'), P = R('pause.js');
chk(/no = mk\('button', 'btn', t\[2\]\), yes = mk\('button', 'btn', t\[3\]\)/.test(src) && /f\.append\(no, yes\)/.test(src), 'Refuser et accepter : même bouton, même niveau');
chk(C.PROVIDER === null ? /id="kxcookies-w" hidden/.test(H) && !/frame-src/.test(H) : /frame-src https:/.test(H), 'Aucune régie : rien n’est demandé et aucun cadre externe n’est autorisé');
chk(/sandbox/.test(P) && /KxChoice\.frame\(\)/.test(P) && H.indexOf('choice.js') < H.indexOf('pause.js') && H.includes('choice.js'), 'Cadre publicitaire isolé, seulement après accord');
console.log(ok ? 'testchoice : tout est OK' : 'testchoice : ÉCHEC'); process.exit(ok ? 0 : 1);
