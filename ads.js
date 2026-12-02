/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — annonce intégrée, ignorable (v2.79). Affichée pendant le calcul, après un clic sur le bouton de validation de chaque pays ;
   le résultat reste masqué derrière jusqu'à ce que la personne la passe (possible après 5 s). Aucune régie, aucun script externe,
   aucun cookie, aucun traceur, aucun stockage : le contenu (texte, image locale facultative, lien) est déclaré ci-dessous.
   Pour une annonce de partenaire : remplacer title/text/cta/url (et img, image placée dans le dépôt) dans ADS. */
(function (root) {
  'use strict';
  const SKIP_AFTER = 5, MIN_GAP_MS = 10 * 60 * 1000; // passer après 5 s ; au plus une annonce toutes les 10 minutes (mémoire vive seulement)
  const ADS = {
    fr: { label: 'Publicité', title: 'Kryptax reste gratuit grâce à vous ☕', text: 'Sans compte, sans pistage, vos fichiers restent chez vous. Si Kryptax vous fait gagner du temps, un café sur Ko-fi aide à le garder ainsi.', cta: 'Offrir un café', url: 'https://ko-fi.com/sanarkor', img: '',
      wait: 'Votre résultat se prépare…', skipIn: 'Passer dans {n} s', skip: 'Passer l’annonce ›', note: 'Annonce intégrée à la page : aucun cookie, aucun traceur.' },
    en: { label: 'Advertisement', title: 'Kryptax stays free thanks to you ☕', text: 'No account, no tracking, your files stay on your device. If Kryptax saves you time, a coffee on Ko-fi helps keep it that way.', cta: 'Buy a coffee', url: 'https://ko-fi.com/sanarkor', img: '',
      wait: 'Your result is being prepared…', skipIn: 'Skip in {n} s', skip: 'Skip ad ›', note: 'Ad built into the page: no cookies, no trackers.' },
    de: { label: 'Werbung', title: 'Kryptax bleibt dank Ihnen kostenlos ☕', text: 'Kein Konto, kein Tracking, Ihre Dateien bleiben bei Ihnen. Wenn Kryptax Ihnen Zeit spart, hilft ein Kaffee auf Ko-fi, dass es so bleibt.', cta: 'Einen Kaffee spendieren', url: 'https://ko-fi.com/sanarkor', img: '',
      wait: 'Ihr Ergebnis wird vorbereitet…', skipIn: 'Überspringen in {n} s', skip: 'Anzeige überspringen ›', note: 'In die Seite eingebaute Anzeige: keine Cookies, keine Tracker.' }
  };
  /* Boutons de validation de chaque pays et section qui donne la langue (null = page France) */
  const TRIGGERS = { validate: [null, 'fr'], usvalidate: ['usmode', 'en'], ukvalidate: ['ukmode', 'en'], devalidate: ['demode', 'de'], cavalidate: ['camode', 'fr'], auvalidate: ['aumode', 'en'] };
  let dlg = null, last = -Infinity, timer = null, waiters = [];
  const isOpen = () => !!(dlg && dlg.open);
  function finish() { if (timer) { root.clearInterval(timer); timer = null; } if (dlg && dlg.open) dlg.close(); const w = waiters; waiters = []; w.forEach(f => { try { f(); } catch (e) {} }); }
  function show(doc, lang, force) {
    const now = Date.now(); if (isOpen() || (!force && now - last < MIN_GAP_MS)) return false; last = now;
    const A = ADS[lang] || ADS.en;
    if (!dlg) { dlg = doc.createElement('dialog'); dlg.className = 'kxad'; dlg.id = 'kxad'; dlg.setAttribute('aria-labelledby', 'kxad-t'); doc.body.appendChild(dlg);
      dlg.addEventListener('cancel', e => { if (dlg.dataset.ready !== '1') e.preventDefault(); else finish(); }); } // Échap seulement quand on peut passer
    dlg.setAttribute('lang', lang); dlg.dataset.ready = '0';
    dlg.innerHTML = '<div class="kxad-in"><p class="kxad-lab"></p>' + (A.img ? '<img class="kxad-img" alt="">' : '<div class="kxad-ico" aria-hidden="true">☕</div>')
      + '<h2 id="kxad-t" class="kxad-t"></h2><p class="kxad-p"></p><p class="kxad-cta"><a class="btn kxad-go" target="_blank" rel="sponsored noopener noreferrer"></a></p>'
      + '<div class="kxad-bar"><span class="kxad-wait"></span><button type="button" class="kxad-skip" disabled></button></div><p class="kxad-note"></p></div>';
    const q = s => dlg.querySelector(s);
    q('.kxad-lab').textContent = A.label; q('.kxad-t').textContent = A.title; q('.kxad-p').textContent = A.text; q('.kxad-note').textContent = A.note; q('.kxad-wait').textContent = A.wait;
    const go = q('.kxad-go'); go.textContent = A.cta; go.href = A.url; if (A.img) q('.kxad-img').src = A.img;
    const sk = q('.kxad-skip'); let n = SKIP_AFTER; sk.textContent = A.skipIn.replace('{n}', n);
    sk.addEventListener('click', () => { if (!sk.disabled) finish(); });
    timer = root.setInterval(() => { n--; if (n > 0) { sk.textContent = A.skipIn.replace('{n}', n); return; } root.clearInterval(timer); timer = null; sk.disabled = false; sk.textContent = A.skip; dlg.dataset.ready = '1'; sk.focus(); }, 1000);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    return true;
  }
  /* after(cb) : exécute cb quand l'annonce est fermée (ou tout de suite s'il n'y en a pas) — ex. la fenêtre « formulaire généré » */
  const after = cb => { if (isOpen()) waiters.push(cb); else cb(); };
  function mount(doc) {
    doc.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (!b || !TRIGGERS[b.id] || b.disabled) return;
      const [sec, def] = TRIGGERS[b.id], s = sec && doc.getElementById(sec), l = ((s && s.getAttribute('lang')) || def).slice(0, 2); show(doc, ADS[l] ? l : def); }, true);
  }
  const api = { ADS, TRIGGERS, SKIP_AFTER, MIN_GAP_MS, show: (lang, force) => show(root.document, lang, force), after, isOpen, finish };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KxAd = api; if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); } }
})(this);
