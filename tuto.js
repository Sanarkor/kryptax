/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — tutoriel par pays (v2.74) : bouton « Voir le tuto » à côté du mode d'emploi de chaque page, dans la langue de la page.
   Fenêtre par étapes (icône, titre, texte, astuce), Précédent / Suivant, flèches du clavier, Échap pour fermer. Aucun stockage, aucune requête. */
(function (root) {
  'use strict';
  const L = {
    fr: { btn: 'Voir le tuto', title: 'Tutoriel', step: 'Étape', of: 'sur', prev: 'Précédent', next: 'Suivant', go: 'C’est parti !', close: 'Fermer le tutoriel', tip: 'Astuce' },
    en: { btn: 'See the tutorial', title: 'Tutorial', step: 'Step', of: 'of', prev: 'Back', next: 'Next', go: 'Let’s go!', close: 'Close the tutorial', tip: 'Tip' },
    de: { btn: 'Tutorial ansehen', title: 'Tutorial', step: 'Schritt', of: 'von', prev: 'Zurück', next: 'Weiter', go: 'Los geht’s!', close: 'Tutorial schließen', tip: 'Tipp' }
  };
  /* [icône, titre, texte, astuce facultative] */
  const T = {
    'FR-fr': { name: 'France', flag: '🇫🇷', steps: [
      ['🗂️', 'Récupérez vos relevés', 'Dans chaque plateforme, exportez l’historique complet depuis votre premier achat : relevé de compte PDF (Revolut), ou CSV (Binance, Kraken, Coinbase, Bitpanda). Prenez tous vos comptes crypto : la valeur globale du portefeuille (ligne 212) doit tout inclure.', 'Le PDF est le plus fiable. Un CSV ne doit pas être ouvert puis réenregistré dans un tableur.'],
      ['📥', 'Importez vos fichiers', 'Glissez vos fichiers sur « Choisir des fichiers », ou cliquez dessus. Plusieurs fichiers à la fois, c’est possible. Pour un tableur générique, vérifiez les colonnes proposées puis touchez « Importer ces lignes ».'],
      ['✅', 'Validez', 'Touchez « Valider mes imports » : Kryptax récupère les cours historiques et calcule le formulaire.', 'Vos fichiers ne quittent jamais votre navigateur : seuls un symbole et une date partent vers des sites de cours publics.'],
      ['🔍', 'Vérifiez', 'Confirmez les échanges crypto→crypto proposés, ouvrez « Soldes de clôture » (relevé PDF) et lisez les points à vérifier. Récompenses (staking, intérêts) : coût d’acquisition 0 € par défaut, une case permet d’ajouter leur valeur.'],
      ['📊', 'Lisez le résultat', 'Total des cessions inférieur ou égal à 305 € : exonéré, rien à reporter. Sinon, reportez la plus-value en case 3AN de la 2042-C (une moins-value en case 3BN). Le prélèvement est estimé à titre indicatif.'],
      ['📄', 'Téléchargez le PDF', '« Voir le PDF » donne les lignes 211 à 224 à recopier sur le formulaire 2086, avec le détail des cours et des taux de change.', 'Pensez au formulaire 3916-bis pour chaque compte ouvert à l’étranger, même sans vente.']] },
    'US-en': { name: 'U.S.A.', flag: '🇺🇸', steps: [
      ['🗂️', 'Export your history', 'From each exchange or wallet, export your full transaction history (CSV, Excel or PDF) with the date, type, asset, quantity, total or price, and fee in USD. Include every account.'],
      ['⚙️', 'Set the options first', 'Choose the time zone of your file and your tax time zone, the lot method (FIFO by default) and your filing status. The filing status is required: it sets the deductible capital loss.'],
      ['📥', 'Import and confirm', 'Drop your files, then click “Confirm imports”.', 'Your files never leave your browser.'],
      ['🔍', 'Check every sale', 'Each sale is matched to its lots: short term (held one year or less) or long term. Staking and airdrops are listed as income. Lines without a cost or a value are flagged “to verify”.'],
      ['📊', 'Read the result', 'Short-term and long-term totals, a Schedule D draft, and the capital loss limit ($3,000, or $1,500 if married filing separately). No tax is computed.'],
      ['📄', 'Download', 'Get the PDF (Form 8949 and Schedule D tables), a CSV or an Excel file.', 'Beta: less tested than the French version, check every figure.']] },
    'UK-en': { name: 'U.K.', flag: '🇬🇧', steps: [
      ['🗂️', 'Export your history', 'From each exchange or wallet, export your full transaction history (CSV, Excel or PDF), from your very first purchase.'],
      ['📥', 'Import and confirm', 'Drop your files, then click “Confirm imports”.', 'Your files never leave your browser.'],
      ['🔁', 'Matching is automatic', 'HMRC rules are applied in order: same-day acquisitions, then acquisitions in the next 30 days, then the Section 104 pool at average cost.'],
      ['📅', 'Pick the tax year', 'The U.K. tax year runs from 6 April to 5 April. Choose the year at the top of the result.'],
      ['📊', 'Read the result', 'Copy the SA108 boxes shown. The annual exempt amount is £3,000. Report if your proceeds exceed £50,000 or your gains exceed the allowance.'],
      ['📄', 'Download', 'Get the PDF summary or a CSV.', 'Beta: less tested than the French version, check every figure.']] },
    'DE-de': { name: 'Deutschland', flag: '🇩🇪', steps: [
      ['🗂️', 'Historie exportieren', 'Exportieren Sie bei jeder Börse und Wallet Ihre vollständige Transaktionshistorie (CSV, Excel oder PDF) seit dem ersten Kauf.'],
      ['📥', 'Importieren und bestätigen', 'Dateien hineinziehen, dann auf „Importe bestätigen“ klicken.', 'Ihre Dateien verlassen nie Ihren Browser.'],
      ['⏳', 'Haltefrist von einem Jahr', 'Verkäufe nach mehr als einem Jahr sind steuerfrei. Die Coins werden nach FIFO zugeordnet (zuerst gekauft, zuerst verkauft).'],
      ['🎯', 'Freigrenze 1.000 €', 'Liegt der Gesamtgewinn des Jahres unter 1.000 €, ist er steuerfrei; ab 1.000 € ist alles steuerpflichtig. Staking: sonstige Einkünfte, Freigrenze 256 €.'],
      ['📊', 'Ergebnis ablesen', 'Übernehmen Sie die angezeigten Werte in die Anlage SO. Es wird keine Steuer berechnet.'],
      ['📄', 'Herunterladen', 'PDF-Zusammenfassung oder CSV herunterladen.', 'Beta: weniger getestet als die französische Version, prüfen Sie jeden Betrag.']] },
    'DE-en': { name: 'Germany', flag: '🇩🇪', steps: [
      ['🗂️', 'Export your history', 'From each exchange or wallet, export your full transaction history (CSV, Excel or PDF), from your very first purchase.'],
      ['📥', 'Import and confirm', 'Drop your files, then click “Confirm imports”.', 'Your files never leave your browser.'],
      ['⏳', 'One-year holding period', 'Sales after more than one year are tax-free. Coins are matched first in, first out (FIFO).'],
      ['🎯', '€1,000 exemption limit', 'If the year’s total gain is below €1,000 it is tax-free; from €1,000, all of it is taxable. Staking: other income, €256 limit.'],
      ['📊', 'Read the result', 'Copy the values shown into Anlage SO. No tax is computed.'],
      ['📄', 'Download', 'Get the PDF summary or a CSV.', 'Beta: less tested than the French version, check every figure.']] },
    'CA-fr': { name: 'Canada', flag: '🇨🇦', steps: [
      ['🗂️', 'Exportez votre historique', 'Dans chaque plateforme ou portefeuille, exportez l’historique complet (CSV, Excel ou PDF), jusqu’à au moins 30 jours après votre dernière vente.', 'Ces 30 jours servent à repérer les pertes apparentes.'],
      ['🕐', 'Réglez les fuseaux', 'Choisissez le fuseau horaire de vos fichiers et votre fuseau fiscal (province).'],
      ['📥', 'Importez et validez', 'Glissez vos fichiers, puis touchez « Valider les imports ».', 'Vos fichiers ne quittent jamais votre navigateur.'],
      ['⚖️', 'PBR et pertes apparentes', 'Le coût est le prix de base rajusté (PBR) moyen de chaque actif. Une perte suivie ou précédée d’un rachat dans les 30 jours est refusée et ajoutée au PBR des unités rachetées.'],
      ['📊', 'Lisez le résultat', 'Gain net, gain imposable (taux d’inclusion de 1/2) et la feuille de calcul pour l’Annexe 3. Aucun impôt n’est calculé.'],
      ['📄', 'Téléchargez', 'Le PDF ou le CSV.', 'Bêta : moins testé que la version française, vérifiez chaque montant.']] },
    'CA-en': { name: 'Canada', flag: '🇨🇦', steps: [
      ['🗂️', 'Export your history', 'From each exchange or wallet, export your full history (CSV, Excel or PDF), up to at least 30 days after your last sale.', 'Those 30 days are used to detect superficial losses.'],
      ['🕐', 'Set the time zones', 'Choose the time zone of your files and your tax time zone (province).'],
      ['📥', 'Import and confirm', 'Drop your files, then click “Confirm imports”.', 'Your files never leave your browser.'],
      ['⚖️', 'ACB and superficial losses', 'The cost is the average adjusted cost base (ACB) of each asset. A loss with a repurchase within 30 days before or after is denied and added to the ACB of the units bought back.'],
      ['📊', 'Read the result', 'Net gain, taxable gain (1/2 inclusion rate) and the worksheet for Schedule 3. No tax is computed.'],
      ['📄', 'Download', 'Get the PDF or the CSV.', 'Beta: less tested than the French version, check every figure.']] },
    'AU-en': { name: 'Australia', flag: '🇦🇺', steps: [
      ['🗂️', 'Export your history', 'From each exchange or wallet, export your full transaction history (CSV, Excel or PDF), from your very first purchase.'],
      ['🏠', 'Confirm your residency', 'Choose your tax residency: it is required, because it decides the 50% CGT discount. Enter any net capital losses from earlier years.'],
      ['📥', 'Import and confirm', 'Drop your files, then click “Confirm imports”. Parcels are matched first in, first out for each token.', 'Your files never leave your browser.'],
      ['📅', 'Income year and 12 months', 'The income year runs from 1 July to 30 June. A parcel held at least 12 months (not counting the day bought and the day sold) is eligible for the discount.'],
      ['📊', 'Read the result', 'Losses come first, then the 50% discount, then your net capital gain. No income tax is computed.'],
      ['📄', 'Download', 'Get the PDF or the CSV.', 'Beta: less tested than the French version, check every figure.']] }
  };
  /* Page de chaque pays : bouton d'aide à côté duquel placer « Voir le tuto », et section dont l'attribut lang donne la langue */
  const PAGES = [['FR', 'helpbtn', null, 'fr'], ['US', 'ushelpbtn', 'usmode', 'en'], ['UK', 'ukhelpbtn', 'ukmode', 'en'], ['DE', 'dehelpbtn', 'demode', 'de'], ['CA', 'cahelpbtn', 'camode', 'fr'], ['AU', 'auhelpbtn', 'aumode', 'en']];
  const langOf = (doc, sec, def) => { const s = sec && doc.getElementById(sec), l = (s && s.getAttribute('lang') || def || 'en').slice(0, 2); return L[l] ? l : 'en'; };
  const pick = (c, l) => T[c + '-' + l] || T[c + '-en'] || T[c + '-fr'];
  let dlg = null, cur = null, idx = 0, opener = null;
  const el = (doc, tag, cls, txt) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function build(doc) {
    dlg = el(doc, 'dialog', 'kxtuto'); dlg.id = 'kxtuto'; dlg.setAttribute('aria-labelledby', 'kxtuto-t');
    dlg.innerHTML = '<div class="kxt-in"><div class="kxt-head"><span class="kxt-flag" aria-hidden="true"></span><h2 id="kxtuto-t" class="kxt-title"></h2><button type="button" class="small ghost kxt-x"></button></div>'
      + '<div class="kxt-dots" role="tablist"></div><div class="kxt-card" aria-live="polite"><div class="kxt-ico" aria-hidden="true"></div><p class="kxt-n"></p><h3 class="kxt-h"></h3><p class="kxt-p"></p><p class="kxt-tip" hidden></p></div>'
      + '<div class="kxt-foot"><button type="button" class="ghost kxt-prev"></button><button type="button" class="btn kxt-next"></button></div></div>';
    doc.body.appendChild(dlg);
    dlg.querySelector('.kxt-x').addEventListener('click', () => close());
    dlg.querySelector('.kxt-prev').addEventListener('click', () => go(idx - 1));
    dlg.querySelector('.kxt-next').addEventListener('click', () => { if (idx < cur.data.steps.length - 1) go(idx + 1); else { close(); const f = doc.getElementById(cur.file); if (f && f.closest) { const z = f.closest('label') || f; if (z.focus) z.focus(); } } });
    dlg.querySelector('.kxt-dots').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); // clic sur le fond
    dlg.addEventListener('close', () => { if (opener && opener.focus) opener.focus(); });
  }
  function go(i) {
    const S = cur.data.steps, t = L[cur.lang]; idx = Math.max(0, Math.min(S.length - 1, i)); const [ico, h, p, tip] = S[idx], q = s => dlg.querySelector(s);
    q('.kxt-ico').textContent = ico; q('.kxt-n').textContent = `${t.step} ${idx + 1} ${t.of} ${S.length}`; q('.kxt-h').textContent = h; q('.kxt-p').textContent = p;
    const tp = q('.kxt-tip'); tp.hidden = !tip; tp.textContent = tip ? '💡 ' + t.tip + ' : ' + tip : '';
    if (cur.lang !== 'fr' && tip) tp.textContent = '💡 ' + t.tip + ': ' + tip;
    q('.kxt-prev').disabled = idx === 0; q('.kxt-prev').textContent = '← ' + t.prev; q('.kxt-next').textContent = idx === S.length - 1 ? t.go : t.next + ' →';
    q('.kxt-dots').innerHTML = S.map((_, k) => `<button type="button" class="kxt-dot${k === idx ? ' on' : ''}" data-i="${k}" role="tab" aria-selected="${k === idx}" aria-label="${t.step} ${k + 1}"></button>`).join('');
    const c = q('.kxt-card'); c.classList.remove('kxt-anim'); void c.offsetWidth; c.classList.add('kxt-anim');
  }
  /* v2.77 : sur PC (≥ 1024 px), visite guidée de point en point : chaque étape met en lumière le vrai élément de la page
     (le reste est assombri) avec une bulle d'explication à côté. « file:id » = libellé du champ fichier ; « a|b » = premier visible. */
  const TARGETS = {
    FR: ['file:files', 'file:files', '#validate', '#swaps:not([hidden])|#balances details|#results', '#results', '#pdfx|#results'],
    US: ['file:usfile', '#usopts|.usopts', '#usvalidate', '#usresult', '#usresult', '#uspdfmain|#usresult'],
    UK: ['file:ukfile', 'file:ukfile', '#ukvalidate', '#ukresult', '#ukresult', '#ukpdf|#ukresult'],
    DE: ['file:defile', 'file:defile', '#devalidate', '#deresult', '#deresult', '#depdf|#deresult'],
    CA: ['file:cafile', '#catz|#cataxtz', '#cavalidate', '#caresult', '#caresult', '#capdf|#caresult'],
    AU: ['file:aufile', '#auresid', '#auvalidate', '#auresult', '#auresult', '#aupdf|#auresult']
  };
  const visible = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && root.getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]'); };
  function target(doc, spec) {
    for (const one of String(spec || '').split('|')) {
      let e = null; if (one.startsWith('file:')) { const f = doc.getElementById(one.slice(5)); e = f && (f.closest('label') || f.closest('section') || f); } else { try { e = doc.querySelector(one); } catch (x) { e = null; } }
      if (visible(e)) return e;
    }
    return null;
  }
  let tour = null;
  function tourStart(doc, page, data, lang, btn) {
    const t = L[lang], S = data.steps, specs = TARGETS[page[0]] || []; let i = 0;
    const o = el(doc, 'div', 'kxtour'); o.setAttribute('lang', lang);
    o.innerHTML = '<div class="kxtour-spot" aria-hidden="true"></div><div class="kxtour-pop" role="dialog" aria-modal="true" aria-labelledby="kxtour-h"><div class="kxtour-top"><span class="kxtour-ico" aria-hidden="true"></span><p class="kxt-n"></p><button type="button" class="small ghost kxt-x"></button></div><h3 id="kxtour-h" class="kxt-h"></h3><p class="kxt-p"></p><p class="kxt-tip" hidden></p><div class="kxt-dots"></div><div class="kxt-foot"><button type="button" class="ghost kxt-prev"></button><button type="button" class="btn kxt-next"></button></div></div>';
    doc.body.appendChild(o); const q = s => o.querySelector(s), spot = q('.kxtour-spot'), pop = q('.kxtour-pop');
    const place = () => {
      const e = target(doc, specs[i]), vw = root.innerWidth, vh = root.innerHeight, pw = Math.min(380, vw - 32);
      pop.style.width = pw + 'px';
      if (!e) { spot.hidden = true; o.classList.add('kxtour-dim'); pop.style.left = Math.round((vw - pw) / 2) + 'px'; pop.style.top = Math.round(Math.max(16, (vh - pop.offsetHeight) / 2)) + 'px'; return; }
      o.classList.remove('kxtour-dim'); spot.hidden = false; const r = e.getBoundingClientRect(), pad = 8;
      Object.assign(spot.style, { left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px' });
      const ph = pop.offsetHeight, gap = 18; let x, y;
      if (r.right + gap + pw <= vw - 12) { x = r.right + gap; y = r.top; }
      else if (r.left - gap - pw >= 12) { x = r.left - gap - pw; y = r.top; }
      else { x = Math.min(Math.max(12, r.left), vw - pw - 12); y = r.bottom + gap + ph <= vh - 12 ? r.bottom + gap : Math.max(12, r.top - gap - ph); }
      pop.style.left = Math.round(x) + 'px'; pop.style.top = Math.round(Math.min(Math.max(12, y), vh - ph - 12)) + 'px';
    };
    const show = k => {
      i = Math.max(0, Math.min(S.length - 1, k)); const [ico, h, p, tip] = S[i];
      q('.kxtour-ico').textContent = ico; q('.kxt-n').textContent = `${t.step} ${i + 1} ${t.of} ${S.length}`; q('.kxt-h').textContent = h; q('.kxt-p').textContent = p;
      const tp = q('.kxt-tip'); tp.hidden = !tip; tp.textContent = tip ? '💡 ' + t.tip + (lang === 'fr' ? ' : ' : ': ') + tip : '';
      q('.kxt-prev').disabled = i === 0; q('.kxt-prev').textContent = '← ' + t.prev; q('.kxt-next').textContent = i === S.length - 1 ? t.go : t.next + ' →';
      q('.kxt-dots').innerHTML = S.map((_, n) => `<button type="button" class="kxt-dot${n === i ? ' on' : ''}" data-i="${n}" aria-label="${t.step} ${n + 1}"></button>`).join('');
      const e = target(doc, specs[i]); if (e && e.scrollIntoView) { const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > root.innerHeight - 70) e.scrollIntoView({ block: 'center' }); }
      pop.classList.remove('kxt-anim'); void pop.offsetWidth; pop.classList.add('kxt-anim'); root.requestAnimationFrame(place); q('.kxt-next').focus();
    };
    const end = () => { root.removeEventListener('resize', place); root.removeEventListener('scroll', place, true); doc.removeEventListener('keydown', key, true); o.remove(); tour = null; if (btn && btn.focus) btn.focus(); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); } };
    q('.kxt-x').textContent = '✕'; q('.kxt-x').setAttribute('aria-label', t.close); q('.kxt-x').addEventListener('click', end);
    q('.kxt-prev').addEventListener('click', () => show(i - 1)); q('.kxt-next').addEventListener('click', () => { if (i < S.length - 1) show(i + 1); else end(); });
    q('.kxt-dots').addEventListener('click', e => { const d = e.target.closest('[data-i]'); if (d) show(+d.dataset.i); });
    root.addEventListener('resize', place); root.addEventListener('scroll', place, true); doc.addEventListener('keydown', key, true);
    tour = { end }; show(0);
  }
  function open(doc, page, btn) {
    if (tour) tour.end();
    { const lang0 = langOf(doc, page[2], page[3]), d0 = pick(page[0], lang0); if (d0 && root.matchMedia && root.matchMedia('(min-width: 1024px)').matches) return tourStart(doc, page, d0, lang0, btn); }
    if (!dlg) build(doc); const lang = langOf(doc, page[2], page[3]), data = pick(page[0], lang), t = L[lang]; if (!data) return;
    cur = { data, lang, file: (page[0] === 'FR' ? '' : page[0].toLowerCase()) + (page[0] === 'FR' ? 'files' : 'file') }; opener = btn;
    dlg.setAttribute('lang', lang); dlg.querySelector('.kxt-flag').textContent = data.flag; dlg.querySelector('.kxt-title').textContent = t.title + ' — ' + data.name;
    const x = dlg.querySelector('.kxt-x'); x.textContent = '✕'; x.setAttribute('aria-label', t.close);
    go(0); if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); dlg.querySelector('.kxt-next').focus();
  }
  function close() { if (!dlg) return; if (dlg.close && dlg.open) dlg.close(); else dlg.removeAttribute('open'); }
  function mount(doc) {
    for (const page of PAGES) {
      const help = doc.getElementById(page[1]); if (!help || doc.getElementById('tuto-' + page[0])) continue;
      const b = el(doc, 'button', 'small tutobtn'); b.type = 'button'; b.id = 'tuto-' + page[0]; b.setAttribute('aria-haspopup', 'dialog');
      const label = () => { b.textContent = '🎓 ' + L[langOf(doc, page[2], page[3])].btn; }; label();
      help.parentNode.insertBefore(b, help); b.addEventListener('click', () => open(doc, page, b));
      const sec = page[2] && doc.getElementById(page[2]); if (sec && root.MutationObserver) new root.MutationObserver(label).observe(sec, { attributes: true, attributeFilter: ['lang'] });
    }
  }
  const api = { T, L, PAGES, TARGETS, pick, langOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KryptaxTuto = api; if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); } }
})(this);
