/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — « Essayer avec un exemple » (v3.07), 6 pays : un relevé ENTIÈREMENT FICTIF passe par le même chemin qu'un vrai fichier (import, validation, annonce, calcul).
   Il n'est jamais mélangé à de vrais relevés : bouton inactif s'il y a déjà un fichier, et exemple retiré dès qu'un vrai fichier est ajouté. */
(function (root) {
  'use strict';
  const NAME = 'EXEMPLE-FICTIF.csv', NAMES = { fr: NAME, en: 'SAMPLE-FICTITIOUS.csv', de: 'BEISPIEL-FIKTIV.csv' }, ALL = Object.values(NAMES);
  const L = {
    fr: { go: '🧪 Essayer avec un exemple', quit: '✕ Quitter l’exemple', hint: 'Pas de relevé sous la main ? Relevé fictif, rien à fournir.', on: 'Exemple fictif chargé : ces montants sont inventés.', busy: 'Retirez vos fichiers pour essayer l’exemple.', mark: '🧪 EXEMPLE FICTIF : ne pas déclarer' },
    en: { go: '🧪 Try with a sample', quit: '✕ Leave the sample', hint: 'No statement at hand? Fictitious statement, nothing to provide.', on: 'Fictitious sample loaded: these amounts are made up.', busy: 'Remove your files to try the sample.', mark: '🧪 FICTITIOUS SAMPLE: do not file' },
    de: { go: '🧪 Mit einem Beispiel testen', quit: '✕ Beispiel verlassen', hint: 'Kein Auszug zur Hand? Fiktiver Auszug, nichts nötig.', on: 'Fiktives Beispiel geladen: Diese Beträge sind erfunden.', busy: 'Entfernen Sie Ihre Dateien, um das Beispiel zu testen.', mark: '🧪 FIKTIVES BEISPIEL: nicht abgeben' }
  };
  /* Montants inventés, d'un ordre de grandeur plausible (k = conversion approximative depuis l'euro) */
  const CUR = { '': ['EUR', 1], us: ['USD', 1.1], uk: ['GBP', .85], de: ['EUR', 1], ca: ['CAD', 1.5], au: ['AUD', 1.65] };
  const OPS = [['2024-02-05 10:00:00', 'Buy', 'BTC', .05, 1980], ['2024-06-10 14:30:00', 'Buy', 'ETH', .6, 2050], ['2024-11-20 09:15:00', 'Buy', 'SOL', 5, 1120],
    ['2025-01-20 16:00:00', 'Sell', 'BTC', .015, 1500], ['2025-04-08 11:20:00', 'Sell', 'SOL', 2, 192], ['2025-08-14 18:45:00', 'Sell', 'ETH', .3, 1170]];
  function csv(c) { const [cur, k] = CUR[c], row = (d, op, coin, n) => `1,${d},Spot,${op},${coin},${n},\n`; let s = 'User_ID,UTC_Time,Account,Operation,Coin,Change,Remark\n';
    s += row('2024-02-01 09:00:00', 'Deposit', cur, +(5200 * k).toFixed(2));
    for (const [d, op, a, q, v] of OPS) { const b = op === 'Buy', m = +(v * k).toFixed(2); s += row(d, op, cur, b ? -m : m) + row(d, op, a, b ? q : -q) + row(d, 'Fee', cur, -(m * .001).toFixed(2)); } return s; }
  const P = [['', null, 'fr', 'files', 'flist', 'results'], ['us', 'usmode', 'en'], ['uk', 'ukmode', 'en'], ['de', 'demode', 'de'], ['ca', 'camode', 'fr'], ['au', 'aumode', 'en']].map(x => x[3] ? x : x.concat([x[0] + 'file', x[0] + 'flist', x[0] + 'result']));
  /* v3.08 : pas d'annonce sur l'exemple. État en mémoire, posé par le bouton seulement : un vrai fichier portant le même nom garde l'annonce. */
  const live = {}, active = id => { const m = /^(us|uk|de|ca|au)/.exec(id || ''), f = live[m ? m[1] : '']; return !!(f && f()); };
  function mount(doc) {
    for (const [c, secId, def, fileId, listId, outId] of P) {
      const inp = doc.getElementById(fileId), lab = inp && inp.closest('label'), list = doc.getElementById(listId), out = doc.getElementById(outId), sec = secId && doc.getElementById(secId); if (!lab || !list || !out || doc.getElementById(c + 'demo')) continue;
      const lang = () => { const l = ((sec && sec.getAttribute('lang')) || def).slice(0, 2); return L[l] ? l : 'en'; };
      const box = doc.createElement('div'), b = doc.createElement('button'), t = doc.createElement('span'); box.className = 'demobox'; b.type = 'button'; b.className = 'small ghost'; b.id = c + 'demo'; t.className = 'kxhelphint'; t.setAttribute('role', 'status'); box.append(b, t); lab.insertAdjacentElement('afterend', box);
      const rows = () => [...list.querySelectorAll('li')], isD = li => ALL.some(n => li.textContent.includes(n)), demoLi = () => rows().find(isD);
      let on = false, mine = false; live[c] = () => on && !!demoLi() && rows().every(isD);
      const quit = () => { on = false; const li = demoLi(), x = li && li.querySelector('button'); if (x) x.click(); };
      const draw = () => { const T = L[lang()], d = !!demoLi(), other = rows().some(li => !isD(li)); const set = (e, x) => { if (e.textContent !== x) e.textContent = x; };
        set(b, d ? T.quit : T.go); b.disabled = !d && other; set(t, d ? T.on : other ? T.busy : T.hint); if (d) out.dataset.demo = T.mark; else delete out.dataset.demo; };
      b.addEventListener('click', () => { if (demoLi()) { quit(); draw(); return; } if (rows().length) return;
        const dt = new root.DataTransfer(); dt.items.add(new root.File([csv(c)], NAMES[lang()], { type: 'text/csv' })); inp.files = dt.files; on = mine = true; inp.dispatchEvent(new root.Event('change')); mine = false;
        /* même bouton que l'utilisateur ; s'il manque un choix obligatoire (US, Australie), la page le demande et l'utilisateur valide lui-même */
        let n = 0; const go = () => { const v = doc.getElementById(c + 'validate'); if (demoLi() && v && !v.disabled) { v.click(); return; } if (++n < 20) root.setTimeout(go, 150); else if (v && v.scrollIntoView) v.scrollIntoView({ block: 'center' }); }; root.setTimeout(go, 150); });
      const real = F => F && F.length && !mine;
      root.addEventListener('change', e => { if (e.target === inp && real(inp.files)) quit(); }, true); // vrai fichier choisi : l'exemple part d'abord
      root.addEventListener('drop', e => { if (e.dataTransfer && real(e.dataTransfer.files) && !(sec && sec.hidden)) quit(); }, true);
      if (root.MutationObserver) { new root.MutationObserver(draw).observe(list, { childList: true, subtree: true }); if (sec) new root.MutationObserver(draw).observe(sec, { attributes: true, attributeFilter: ['lang'] }); }
      if (demoLi()) quit(); // exemple resté d'une visite précédente (France : données gardées dans le navigateur)
      draw();
    }
  }
  const api = { active, csv, NAMES, L, isDemo: n => ALL.includes(n) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KryptaxDemo = api; if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); } }
})(this);
