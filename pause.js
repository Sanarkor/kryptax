/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — annonce intégrée, ignorable (v2.79 ; v2.87 : PUB FICTIVE pendant la bêta, lancée par la génération d'un PDF).
   Au clic sur un bouton PDF, l'annonce s'affiche d'abord ; le PDF est produit quand on la ferme (possible après 5 s).
   v2.88 : au clic sur le bouton de calcul, le résultat reste flouté tant que l'annonce n'est pas fermée.
   Son bouton reste inactif tant que le décompte n'est pas fini, et ne mène nulle part : l'annonce est fictive.
   v3.06 : fichier renommé (nom neutre). Si un bloqueur masque la fenêtre, ou empêche ce fichier de se charger, app.js (KxStop) suspend le calcul et le PDF avec un message.
   État actuel (bêta) : aucune régie, aucun script externe, aucun cookie, aucun stockage. De vraies annonces, avec cookies, sont prévues par les textes (« Publicité et cookies ») :
   v3.11 : le choix du visiteur (choice.js) et l'annonce isolée (cadre d'une autre origine, qui ne peut pas lire les relevés) sont prêts mais inactifs.
   Pour une vraie annonce : remplacer title/text/cta (et img, image placée dans le dépôt) dans ADS, donner une url et l'annonceur (by). Marche à suivre : docs/PUBLICITE.md. */
(function (root) {
  'use strict';
  const SKIP_AFTER = 5, MIN_GAP_MS = 5 * 60 * 1000; // passer après 5 s ; au plus une annonce toutes les 5 minutes (mémoire vive seulement)
  const ADS = {
    fr: { label: 'Pub fictive', real: 'Publicité', by: '', title: 'Votre marque ici', text: 'Exemple d’emplacement publicitaire. Kryptax est en bêta : toutes les publicités affichées sont fictives, aucune marque réelle n’est présentée.', cta: 'Découvrir l’offre', url: '', img: '',
      wait: 'Votre PDF se prépare : une petite pub pour patienter, que vous pourrez passer dans un instant.', waitCalc: 'Votre résultat se prépare : une petite pub pour patienter, que vous pourrez passer dans un instant.', waitRead: 'Lecture de votre fichier : une petite pub pour patienter, que vous pourrez passer dans un instant.', reading: 'Lecture de votre fichier…', skipIn: 'Passer dans {n} s', skip: 'Passer l’annonce ›', fake: 'Pub fictive : ce bouton mènera au site de l’annonceur.', note: 'Pub fictive (bêta). Le contenu de vos relevés n’est jamais transmis aux annonceurs.' },
    en: { label: 'Mock ad', real: 'Advertisement', by: '', title: 'Your brand here', text: 'Sample ad slot. Kryptax is in beta: every ad shown is a mock-up, no real brand is advertised.', cta: 'See the offer', url: '', img: '',
      wait: 'Your PDF is on its way: a short ad while you wait, which you can skip in a moment.', waitCalc: 'Your result is on its way: a short ad while you wait, which you can skip in a moment.', waitRead: 'Reading your file: a short ad while you wait, which you can skip in a moment.', reading: 'Reading your file…', skipIn: 'Skip in {n} s', skip: 'Skip ad ›', fake: 'Mock ad: this button will lead to the advertiser’s site.', note: 'Mock ad (beta). The content of your statements is never passed on to advertisers.' },
    de: { label: 'Fiktive Werbung', real: 'Werbung', by: '', title: 'Ihre Marke hier', text: 'Beispiel für einen Werbeplatz. Kryptax ist in der Beta: Alle angezeigten Anzeigen sind fiktiv, es wird keine echte Marke beworben.', cta: 'Zum Angebot', url: '', img: '',
      wait: 'Ihr PDF wird vorbereitet: eine kurze Anzeige zum Überbrücken, die Sie gleich überspringen können.', waitCalc: 'Ihr Ergebnis wird vorbereitet: eine kurze Anzeige zum Überbrücken, die Sie gleich überspringen können.', waitRead: 'Ihre Datei wird gelesen: eine kurze Anzeige zum Überbrücken, die Sie gleich überspringen können.', reading: 'Ihre Datei wird gelesen…', skipIn: 'Überspringen in {n} s', skip: 'Anzeige überspringen ›', fake: 'Fiktive Werbung: Dieser Knopf führt später zur Website des Werbenden.', note: 'Fiktive Werbung (Beta). Der Inhalt Ihrer Auszüge wird nie an Werbende weitergegeben.' }
  };
  /* Boutons qui génèrent un PDF dans chaque pays et section qui donne la langue (null = page France) */
  const TRIGGERS = { pdfx: [null, 'fr'] };
  [['us', 'usmode', 'en'], ['uk', 'ukmode', 'en'], ['de', 'demode', 'de'], ['ca', 'camode', 'fr'], ['au', 'aumode', 'en']].forEach(([c, s, l]) => { TRIGGERS[c + 'pdf'] = TRIGGERS[c + 'pdffull'] = [s, l]; });
  TRIGGERS.uspdfmain = TRIGGERS.uspdffullmain = ['usmode', 'en'];
  /* v2.88 : boutons de calcul — le résultat s'affiche flouté derrière l'annonce et redevient net quand on la ferme */
  [['validate', null, 'fr', 'results'], ['usvalidate', 'usmode', 'en', 'usresult'], ['ukvalidate', 'ukmode', 'en', 'ukresult'], ['devalidate', 'demode', 'de', 'deresult'],
   ['cavalidate', 'camode', 'fr', 'caresult'], ['auvalidate', 'aumode', 'en', 'auresult']].forEach(([id, s, l, r]) => { TRIGGERS[id] = s ? [s, l, r, 1] : [s, l, r]; });
  /* v3.01 : US, UK, DE, CA, AU (calcul instantané) — l'annonce sert d'écran de chargement : derrière elle, « Lecture de votre fichier… » et une barre qui avance pendant le décompte ; le résultat apparaît à la fermeture. France : résultat flouté (inchangé). */
  let dlg = null, last = -Infinity, timer = null, waiters = [], replay = false;
  const isOpen = () => !!(dlg && dlg.open);
  function finish() { if (timer) { root.clearInterval(timer); timer = null; } if (dlg && dlg.open) dlg.close(); const w = waiters; waiters = []; w.forEach(f => { try { f(); } catch (e) {} }); }
  const hidden = doc => { try { const c = doc.defaultView.getComputedStyle(dlg); return c.display === 'none' || c.visibility === 'hidden' || c.opacity === '0'; } catch (e) { return false; } };
  function show(doc, lang, force, calc, read) {
    const now = Date.now(); if (isOpen() || (!force && now - last < MIN_GAP_MS)) return false; last = now;
    const A = ADS[lang] || ADS.en, fr = root.KxChoice ? root.KxChoice.frame() : ''; // fr : annonce d'une régie, seulement après accord
    if (!dlg) { dlg = doc.createElement('dialog'); dlg.className = 'kxad'; dlg.id = 'kxad'; dlg.setAttribute('aria-labelledby', 'kxad-t'); doc.body.appendChild(dlg);
      dlg.addEventListener('cancel', e => { if (dlg.dataset.ready !== '1') e.preventDefault(); else finish(); }); } // Échap seulement quand on peut passer
    dlg.setAttribute('lang', lang); dlg.dataset.ready = '0';
    dlg.innerHTML = '<div class="kxad-in"><p class="kxad-lab"></p>' + (A.img ? '<img class="kxad-img" alt="">' : '<div class="kxad-ico" aria-hidden="true">📣</div>')
      + '<h2 id="kxad-t" class="kxad-t"></h2><p class="kxad-p"></p><p class="kxad-cta">' + (A.url ? '<a class="btn kxad-go" target="_blank" rel="sponsored noopener noreferrer" aria-disabled="true"></a>' : '<button type="button" class="btn kxad-go" disabled></button>') + '</p>'
      + '<div class="kxad-bar"><span class="kxad-wait"></span><button type="button" class="kxad-skip" disabled></button></div><p class="kxad-note"></p></div>';
    const q = s => dlg.querySelector(s);
    q('.kxad-lab').textContent = fr || A.url ? A.real + (!fr && A.by ? ' · ' + A.by : '') : A.label; q('.kxad-t').textContent = A.title; q('.kxad-p').textContent = A.text; q('.kxad-note').textContent = A.note; q('.kxad-wait').textContent = read ? A.waitRead : calc ? A.waitCalc : A.wait;
    const go = q('.kxad-go'); go.textContent = A.cta; if (A.img) q('.kxad-img').src = A.img;
    if (fr) { const i = doc.createElement('iframe'); i.className = 'kxad-frame'; i.title = A.real; i.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'); i.referrerPolicy = 'no-referrer'; i.src = fr; // autre origine imposée par choice.js
      const im = q('.kxad-img') || q('.kxad-ico'); im.replaceWith(i); q('.kxad-t').textContent = A.real; q('.kxad-t').classList.add('kxad-vh'); q('.kxad-p').remove(); q('.kxad-cta').remove(); q('.kxad-note').remove(); }
    go.addEventListener('click', e => { if (dlg.dataset.ready !== '1') { e.preventDefault(); return; } if (!A.url) q('.kxad-note').textContent = A.fake; }); // inactif pendant le décompte
    const sk = q('.kxad-skip'); let n = SKIP_AFTER; sk.textContent = A.skipIn.replace('{n}', n);
    sk.addEventListener('click', () => { if (!sk.disabled) finish(); });
    timer = root.setInterval(() => { n--; if (n > 0) { sk.textContent = A.skipIn.replace('{n}', n); return; } root.clearInterval(timer); timer = null; sk.disabled = false; sk.textContent = A.skip; dlg.dataset.ready = '1'; if (A.url) { go.href = A.url; go.removeAttribute('aria-disabled'); } else go.disabled = false; sk.focus(); }, 1000);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    if (hidden(doc)) { root.clearInterval(timer); timer = null; last = -Infinity; dlg.close ? dlg.close() : dlg.removeAttribute('open'); return null; } // masquée par un bloqueur
    return true;
  }
  /* after(cb) : exécute cb quand l'annonce est fermée (ou tout de suite s'il n'y en a pas) — ex. la fenêtre « formulaire généré » */
  const after = cb => { if (isOpen()) waiters.push(cb); else cb(); };
  function mount(doc) {
    doc.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button');
      if (replay || !b || !TRIGGERS[b.id] || b.disabled || b.getAttribute('aria-disabled') === 'true' || (root.KryptaxDemo && root.KryptaxDemo.active(b.id))) return; // v3.08 : pas d'annonce sur l'exemple fictif
      const [sec, def, blur, load] = TRIGGERS[b.id], s = sec && doc.getElementById(sec), l = ((s && s.getAttribute('lang')) || def).slice(0, 2), L = ADS[l] ? l : def;
      const shown = show(doc, L, false, !!blur, !!load);
      if (shown === null && root.KxStop) { e.preventDefault(); e.stopImmediatePropagation(); root.KxStop(L); return; }
      if (!shown) return;
      if (blur && load) { const r = doc.getElementById(blur), sd = doc.getElementById(blur.replace('result', 'side')); if (sd) { sd.classList.add('kxhide'); after(() => sd.classList.remove('kxhide')); } /* US : panneau « What to copy and where » masqué aussi */
        if (r) { r.dataset.kxload = ADS[L].reading; r.classList.add('kxload'); r.setAttribute('aria-busy', 'true'); after(() => { r.classList.remove('kxload'); r.removeAttribute('aria-busy'); delete r.dataset.kxload; }); } return; }
      if (blur) { const r = doc.getElementById(blur); if (r) { r.classList.add('kxblur'); r.setAttribute('aria-hidden', 'true'); after(() => { r.classList.remove('kxblur'); r.removeAttribute('aria-hidden'); }); } return; } // le calcul continue dessous
      e.preventDefault(); e.stopImmediatePropagation(); // le PDF attend la fin de l'annonce, puis le même bouton est rejoué
      after(() => { replay = true; try { b.click(); } finally { replay = false; } }); }, true);
  }
  const api = { ADS, TRIGGERS, SKIP_AFTER, MIN_GAP_MS, show: (lang, force) => show(root.document, lang, force), after, isOpen, finish };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KxAd = api; if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); } }
})(this);
