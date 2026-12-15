/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testreq.js — v2.74 : champs obligatoires avant le calcul (jsdom, sans navigateur). Données FICTIVES.
// Australie : résidence fiscale (réduction de 50 %) ; U.S.A. : filing status (perte déductible, Schedule D ligne 21).
const fs = require('fs'), R = __dirname + '/';
let JSDOM; try { JSDOM = require(process.env.JSDOM_PATH || 'jsdom').JSDOM; } catch (e) { JSDOM = require(require('child_process').execSync('npm root -g').toString().trim() + '/jsdom').JSDOM; }
let ok = true, n = 0; const chk = (c, m) => { n++; ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const SCRIPTS = (fs.readFileSync(R + 'index.html', 'utf8').match(/<script src="([^"?]+)/g) || []).map(s => s.slice(13)).filter(f => !/\.min\.js$/.test(f));
function boot(region) {
  const html = fs.readFileSync(R + 'index.html', 'utf8').replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.invalid/kryptax/', pretendToBeVisual: true }), w = dom.window;
  w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, addListener() {} }); w.TextDecoder = TextDecoder; w.requestAnimationFrame = f => setTimeout(f, 0);
  w.confirm = () => true; w.fetch = async () => { throw new Error('hors ligne'); }; w.addEventListener('error', e => e.preventDefault());
  w.HTMLCanvasElement.prototype.getContext = () => ({ measureText: () => ({ width: 10 }), getImageData: () => ({ data: [] }), fillText() {}, clearRect() {} });
  w.Range.prototype.getClientRects = () => []; w.Range.prototype.getBoundingClientRect = () => ({ width: 0, left: 0, right: 0 });
  w.localStorage.setItem('kx-region', region);
  for (const f of SCRIPTS) { try { w.eval(fs.readFileSync(R + f, 'utf8')); } catch (e) {} }
  return { w, d: w.document };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function load(b, pre, csv, name) { const inp = b.d.getElementById(pre + 'file'), f = new b.w.File([csv], name, { type: 'text/csv' });
  Object.defineProperty(inp, 'files', { value: [f], configurable: true }); inp.dispatchEvent(new b.w.Event('change', { bubbles: true })); await wait(600); }
const pick = (b, id, v) => { const s = b.d.getElementById(id); s.value = v; s.dispatchEvent(new b.w.Event('change', { bubbles: true })); };
(async () => {
  { const b = boot('AU'); await wait(400);
    await load(b, 'au', 'Date,Type,Asset,Quantity,Total (AUD),Fee (AUD)\n2024-07-01 10:00,Buy,BTC,1,60000,0\n2025-07-02 10:00,Sell,BTC,1,70000,0\n', 'au_fictif.csv');
    const v = b.d.getElementById('auvalidate'), q = b.d.getElementById('aureq'), s = b.d.getElementById('auresid');
    chk(v && v.disabled && q && !q.hidden && s.classList.contains('kxmissing') && s.getAttribute('aria-required') === 'true', 'Australie : fichier importé mais résidence non choisie -> bouton désactivé, message visible, champ signalé');
    v.disabled = false; chk(v.disabled, 'Australie : le bouton reste désactivé même si le code le réactive (résidence manquante)');
    pick(b, 'auresid', 'yes'); chk(!v.disabled && q.hidden && !s.classList.contains('kxmissing'), 'Australie : résidence choisie -> bouton actif, message masqué');
    pick(b, 'auresid', ''); chk(v.disabled && !q.hidden, 'Australie : retour à « Choose » -> de nouveau bloqué'); }
  { const b = boot('US'); await wait(400);
    await load(b, 'us', 'Date,Type,Asset,Quantity,Total (USD),Fee (USD)\n01/10/2024,Buy,BTC,1,30000,0\n03/10/2025,Sell,BTC,1,35000,0\n', 'us_fictif.csv');
    const v = b.d.getElementById('usvalidate'), q = b.d.getElementById('usreq'), s = b.d.getElementById('usfstat');
    chk(v && !v.disabled && q && q.hidden && s && s.value === 'other' && !s.classList.contains('kxmissing'), 'U.S.A. v3.02 : $3,000 présélectionné -> bouton actif dès l’import');
    pick(b, 'usfstat', ''); chk(v.disabled && !q.hidden && s.classList.contains('kxmissing') && /Choose \(required\)/.test(s.options[0].text), 'U.S.A. : filing status remis à « Choose (required) » -> bouton désactivé, message visible');
    pick(b, 'usfstat', 'other'); chk(!v.disabled && q.hidden && !s.classList.contains('kxmissing'), 'U.S.A. : filing status choisi -> bouton actif');
    chk(JSON.parse(b.w.localStorage.getItem('kryptax.us.settings') || '{}').fstat === 'other', 'U.S.A. : le choix est gardé (réglages de la page)'); }
  // v2.74 : tutoriel par pays, bouton « Voir le tuto » dans la langue de la page
  { const K = require('./tuto.js'), want = { 'FR-fr': 1, 'US-en': 1, 'UK-en': 1, 'DE-de': 1, 'DE-en': 1, 'CA-fr': 1, 'CA-en': 1, 'AU-en': 1 };
    chk(Object.keys(want).every(k => K.T[k] && K.T[k].steps.length === 6 && K.T[k].steps.every(st => st[0] && st[1] && st[2])), 'Tuto : 6 étapes complètes pour chaque pays et chaque langue (FR, US, UK, DE de/en, CA fr/en, AU)');
    chk(K.L.fr.btn === 'Voir le tuto' && K.L.en.btn === 'See the tutorial' && K.L.de.btn === 'Tutorial ansehen', 'Tuto : libellés du bouton en français, anglais et allemand');
    chk(/obligatoire|required|required/i.test(K.T['AU-en'].steps.map(x => x[2]).join(' ')) && /required/i.test(K.T['US-en'].steps.map(x => x[2]).join(' ')), 'Tuto : les champs obligatoires (résidence AU, filing status US) sont annoncés');
    for (const [reg, lab] of [['FR', 'Voir le tuto'], ['US', 'See the tutorial'], ['AU', 'See the tutorial']]) { const b = boot(reg); await wait(300); const t = b.d.getElementById('tuto-' + reg);
      chk(t && t.textContent.includes(lab), 'Tuto ' + reg + ' : bouton « ' + lab + ' » présent');
      t.click(); await wait(50); const dl = b.d.getElementById('kxtuto'); chk(dl && dl.querySelectorAll('.kxt-dot').length === 6 && dl.querySelector('.kxt-n').textContent.includes('1'), 'Tuto ' + reg + ' : fenêtre ouverte, 6 étapes, étape 1'); } }
  console.log(ok ? 'testreq : tout est OK (' + n + ')' : 'testreq : ÉCHEC'); process.exit(ok ? 0 : 1);
})();
