/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — « Aidez-moi à améliorer Kryptax » (v2.82). Facultatif : la personne choisit un relevé, Kryptax l'anonymise DANS LE NAVIGATEUR
   (nom, adresse, IBAN/BIC, e-mails, téléphones, identifiants, adresses de portefeuille), affiche le résultat pour vérification, le
   télécharge, puis ouvre sa messagerie vers l'adresse ci-dessous avec un message pré-rempli ; elle joint elle-même le fichier.
   Rien n'est envoyé par Kryptax : aucun serveur, aucun service tiers, aucune requête. */
(function (root) {
  'use strict';
  const TO = 'sanarkor.app@gmail.com';
  const L = {
    fr: { btn: 'Aidez-moi à améliorer Kryptax', title: 'Aidez-moi à améliorer Kryptax 🤝',
      intro: 'Kryptax est vérifié sur des cas types, mais pas encore sur assez de vrais relevés. Si vous le souhaitez, vous pouvez m’envoyer votre relevé anonymisé : il servira uniquement à vérifier et améliorer la lecture des fichiers et les calculs.',
      free: 'C’est entièrement facultatif : aucune obligation, aucune contrepartie. Si vous l’envoyez, c’est de votre plein gré.',
      s1: '1. Choisissez votre relevé (PDF, CSV ou Excel)', s1h: 'Il est lu et anonymisé dans votre navigateur : rien n’est envoyé à ce stade.',
      s2: '2. Vérifiez le résultat anonymisé', s2h: 'Nom, adresse, IBAN, e-mails, téléphones, identifiants et adresses de portefeuille sont masqués. Les dates, opérations et montants sont gardés : ils sont nécessaires pour reproduire un problème. Relisez avant d’envoyer et effacez tout ce qui vous gêne.',
      dl: 'Télécharger le fichier anonymisé', consent: 'J’ai relu le fichier anonymisé et je l’envoie de mon plein gré, sans obligation.',
      s3: '3. Envoyez-le par e-mail', mail: 'Préparer l’e-mail', mailh: 'Un clic : le fichier anonymisé se télécharge et votre messagerie s’ouvre avec un message pré-rempli. Glissez le fichier dans le message, puis envoyez.', gmail: 'Ouvrir dans Gmail', gmailh: 'Gmail dans le navigateur : brouillon pré-rempli (destinataire, objet, message) ; le fichier se télécharge aussi, glissez-le dans le brouillon.',
      privacy: 'Ce que je fais de votre fichier : il sert uniquement à améliorer Kryptax (reconnaissance des formats, tests). Il n’est jamais publié ni partagé : je le supprime de mes appareils, même anonymisé, dès que je l’ai testé, et à tout moment sur simple demande à la même adresse.',
      share: '📤 Envoyer avec la pièce jointe', shareh: 'Choisissez Gmail ou Mail : le fichier est déjà joint et le message pré-rempli. L’adresse sanarkor.app@gmail.com est copiée : collez-la dans « À ».', copied: 'Adresse copiée : collez-la dans « À ».', orMail: 'Ou, sans pièce jointe automatique :', to: 'Destinataire',
      close: 'Fermer', none: 'Aucun texte lisible dans ce fichier.', masked: 'éléments masqués', reading: 'Lecture du fichier…',
      subject: 'Kryptax : relevé anonymisé pour améliorer l’appli', body: 'Bonjour,\n\nVoici un relevé anonymisé pour aider à améliorer Kryptax (fichier joint : {file}).\nJe l’envoie de mon plein gré, sans obligation.\n\nPays de la page : {page}\nPlateforme : \nProblème rencontré (facultatif) : \n\n' },
    en: { btn: 'Help me improve Kryptax', title: 'Help me improve Kryptax 🤝',
      intro: 'Kryptax is checked on sample cases, but not yet on enough real statements. If you wish, you can send me your anonymized statement: it will only be used to check and improve how files are read and how amounts are computed.',
      free: 'This is entirely optional: no obligation, nothing in return. If you send it, you do so of your own free will.',
      s1: '1. Choose your statement (PDF, CSV or Excel)', s1h: 'It is read and anonymized in your browser: nothing is sent at this stage.',
      s2: '2. Check the anonymized result', s2h: 'Name, address, IBAN, emails, phone numbers, identifiers and wallet addresses are masked. Dates, operations and amounts are kept: they are needed to reproduce a problem. Read it before sending and delete anything you are not comfortable with.',
      dl: 'Download the anonymized file', consent: 'I have read the anonymized file and I send it of my own free will, with no obligation.',
      s3: '3. Send it by email', mail: 'Prepare the email', mailh: 'One click: the anonymized file is downloaded and your email app opens with a prefilled message. Drag the file into the message, then send.', gmail: 'Open in Gmail', gmailh: 'Gmail in the browser: prefilled draft (recipient, subject, message); the file is downloaded too, drag it into the draft.',
      privacy: 'What I do with your file: it is only used to improve Kryptax (file formats, tests). It is never published or shared: I delete it from my devices, even anonymized, as soon as I have tested it, and at any time on request at the same address.',
      share: '📤 Send with the attachment', shareh: 'Choose Gmail or Mail: the file is already attached and the message prefilled. The address sanarkor.app@gmail.com is copied: paste it into “To”.', copied: 'Address copied: paste it into “To”.', orMail: 'Or, without an automatic attachment:', to: 'To',
      close: 'Close', none: 'No readable text in this file.', masked: 'items masked', reading: 'Reading the file…',
      subject: 'Kryptax: anonymized statement to improve the app', body: 'Hello,\n\nHere is an anonymized statement to help improve Kryptax (attached file: {file}).\nI send it of my own free will, with no obligation.\n\nCountry page: {page}\nPlatform: \nProblem encountered (optional): \n\n' },
    de: { btn: 'Helfen Sie mir, Kryptax zu verbessern', title: 'Helfen Sie mir, Kryptax zu verbessern 🤝',
      intro: 'Kryptax ist an Beispielfällen geprüft, aber noch nicht an genügend echten Kontoauszügen. Wenn Sie möchten, können Sie mir Ihren anonymisierten Auszug senden: Er dient nur dazu, das Einlesen der Dateien und die Berechnungen zu prüfen und zu verbessern.',
      free: 'Das ist völlig freiwillig: keine Verpflichtung, keine Gegenleistung. Wenn Sie ihn senden, tun Sie es aus freiem Willen.',
      s1: '1. Wählen Sie Ihren Auszug (PDF, CSV oder Excel)', s1h: 'Er wird in Ihrem Browser gelesen und anonymisiert: In diesem Schritt wird nichts gesendet.',
      s2: '2. Prüfen Sie das anonymisierte Ergebnis', s2h: 'Name, Adresse, IBAN, E-Mails, Telefonnummern, Kennungen und Wallet-Adressen werden maskiert. Daten, Vorgänge und Beträge bleiben erhalten: Sie sind nötig, um ein Problem nachzuvollziehen. Lesen Sie vor dem Senden alles durch und löschen Sie, was Sie nicht teilen möchten.',
      dl: 'Anonymisierte Datei herunterladen', consent: 'Ich habe die anonymisierte Datei gelesen und sende sie aus freiem Willen, ohne Verpflichtung.',
      s3: '3. Per E-Mail senden', mail: 'E-Mail vorbereiten', mailh: 'Ein Klick: Die anonymisierte Datei wird heruntergeladen und Ihr E-Mail-Programm öffnet sich mit einer vorbereiteten Nachricht. Ziehen Sie die Datei in die Nachricht und senden Sie sie.', gmail: 'In Gmail öffnen', gmailh: 'Gmail im Browser: vorbereiteter Entwurf (Empfänger, Betreff, Nachricht); die Datei wird ebenfalls heruntergeladen, ziehen Sie sie in den Entwurf.',
      privacy: 'Was ich mit Ihrer Datei mache: Sie dient nur zur Verbesserung von Kryptax (Dateiformate, Tests). Sie wird nie veröffentlicht oder weitergegeben: Ich lösche sie, auch anonymisiert, von meinen Geräten, sobald ich sie getestet habe, und jederzeit auf Anfrage an dieselbe Adresse.',
      share: '📤 Mit Anhang senden', shareh: 'Wählen Sie Gmail oder Mail: Die Datei ist bereits angehängt und die Nachricht vorbereitet. Die Adresse sanarkor.app@gmail.com ist kopiert: Fügen Sie sie bei „An“ ein.', copied: 'Adresse kopiert: Fügen Sie sie bei „An“ ein.', orMail: 'Oder ohne automatischen Anhang:', to: 'An',
      close: 'Schließen', none: 'Kein lesbarer Text in dieser Datei.', masked: 'Elemente maskiert', reading: 'Datei wird gelesen…',
      subject: 'Kryptax: anonymisierter Auszug zur Verbesserung der App', body: 'Hallo,\n\nhier ist ein anonymisierter Auszug, um Kryptax zu verbessern (angehängte Datei: {file}).\nIch sende ihn aus freiem Willen, ohne Verpflichtung.\n\nLänderseite: {page}\nPlattform: \nAufgetretenes Problem (optional): \n\n' }
  };
  /* Page affichée et langue : section visible d'un autre pays (avec son attribut lang), sinon la page France */
  const PAGES = [['usmode', 'U.S.A.', 'en'], ['ukmode', 'U.K.', 'en'], ['demode', 'Deutschland', 'de'], ['camode', 'Canada', 'fr'], ['aumode', 'Australia', 'en']];
  function current(doc) { for (const [id, name, def] of PAGES) { const s = doc.getElementById(id); if (s && !s.hidden) { const l = (s.getAttribute('lang') || def).slice(0, 2); return { lang: L[l] ? l : 'en', page: name }; } } return { lang: 'fr', page: 'France' }; }

  /* ---------- Anonymisation (fonction pure, testée) ---------- */
  const STREET = /\b(rue|avenue|av\.|boulevard|bd|chemin|allée|allee|impasse|place|quai|route|cours|lieu-dit|résidence|residence|appartement|appt|apt|bâtiment|batiment|étage|etage|street|st\.|road|rd\.|lane|drive|dr\.|court|apartment|suite|unit|floor|straße|strasse|str\.|weg|gasse|platz|allee|wohnung)\b/i;
  function anonymize(lines, holder) {
    let n = 0; const rep = (s, re, by) => s.replace(re, () => { n++; return by; });
    const words = String(holder || '').split(/[\s,]+/).filter(w => w.length >= 3).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const nameRe = words.length ? new RegExp('\\b(' + words.join('|') + ')\\b', 'gi') : null;
    /* En-tête d'un relevé (jusqu'au premier tableau) : une ligne faite seulement d'un à trois mots (ville, pays…) est masquée, sauf mots-clés connus.
       L'en-tête recommence à chaque « Relevé… / Généré le… » (relevés de plusieurs pages ou plusieurs comptes). */
    const HEAD_START = /^\s*(relev|statement|kontoauszug|account statement)|g[ée]n[ée]r[ée] le|generated on|erstellt am/i,
      HEAD_END = /r[ée]sum[ée]|summary|zusammenfassung|transactions|symbole|symbol|^\s*date\b|datum|description|beschreibung|produit|product/i,
      KEEP = /relev|g[ée]n[ée]r|p[ée]riod|zeitraum|ltd|limited|inc\b|gmbh|sas\b|crypto|statement|account|compte|konto|nom\b|name|bank|banque|digital|europe|succursale|branch|^[A-Z]{2}$|^(EUR|USD|GBP|CHF|CAD|AUD)$/i;
    let head = true;
    const out = (lines || []).map(raw => {
      let s = String(raw);
      if (HEAD_START.test(s)) head = true; else if (HEAD_END.test(s)) head = false;
      if (head && /^\s*[A-Za-zÀ-ÿ'’-]{2,}(?:\s+[A-Za-zÀ-ÿ'’-]{2,}){0,2}\s*$/.test(s) && !KEEP.test(s)) { n++; return '[adresse postale]'; }
      s = rep(s, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[e-mail]');
      s = rep(s, /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g, '[IBAN]');
      s = rep(s, /\b(?:BIC|SWIFT)\b\s*:?\s*[A-Z0-9]{8,11}\b/gi, 'BIC [BIC]');
      s = rep(s, /\b0x[a-fA-F0-9]{16,}\b/g, '[adresse]');
      s = rep(s, /\b(?:bc1|tb1)[a-z0-9]{20,}\b/g, '[adresse]');
      s = rep(s, /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/g, '[adresse]');
      s = rep(s, /\b[a-fA-F0-9]{32,}\b/g, '[identifiant]');
      s = rep(s, /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '[identifiant]');
      s = rep(s, /(?<![\d.,])(?:\+\d{1,3}[ .]?)?(?:\(?0\d\)?[ .-]?)(?:\d{2}[ .-]?){4}(?![\d.,]\d)/g, '[téléphone]');
      s = rep(s, /(?<![\d.,])\d{9,}(?![.,]?\d)/g, '[numéro]');
      if (nameRe) s = rep(s, nameRe, '[nom]');
      if (STREET.test(s) && /\d/.test(s) && !/\d{1,2}:\d{2}/.test(s) && !/[€$£]/.test(s)) { n++; s = '[adresse postale]'; }
      else if (/^\s*\d{4,5}\s*$/.test(s) || /^\s*\d{4,5}\s+[A-Za-zÀ-ÿ' -]{2,}\s*$/.test(s)) { n++; s = '[code postal, ville]'; }
      return s;
    });
    return { lines: out, masked: n };
  }

  /* ---------- Lecture du fichier (PDF, CSV, Excel) dans le navigateur ---------- */
  async function readLines(file) {
    const KP = root.KryptaxPipeline;
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
      if (!root.pdfjsLib && root.KxLib) await root.KxLib.load('pdfjs');
      root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
      const doc = await root.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise; let lines = []; const pages = [];
      for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i), c = await pg.getTextContent(), v = pg.view || [0, 0, 595.28, 841.89];
        if (KP && KP.itemsToRows) { const rows = KP.itemsToRows(c.items); pages.push({ w: v[2] - v[0], h: v[3] - v[1], rows }); lines = lines.concat(rows.map(L => L.parts.map(p => p.s.trim()).join(' '))); }
        else lines = lines.concat(c.items.map(x => x.str)); }
      return { lines, kind: 'pdf', pages: pages.length === doc.numPages ? pages : null };
    }
    if (/\.xlsx?$/i.test(file.name)) {
      if (!root.XLSX && root.KxLib) await root.KxLib.load('xlsx');
      const wb = root.XLSX.read(await file.arrayBuffer(), { cellDates: true });
      return { lines: wb.SheetNames.flatMap(nm => root.XLSX.utils.sheet_to_csv(wb.Sheets[nm]).split(/\r?\n/)), kind: 'csv' };
    }
    return { lines: (await file.text()).split(/\r?\n/), kind: 'csv' };
  }

  /* v2.92 : PDF anonymisé à la mise en page du relevé : chaque texte est redessiné à sa place d'origine (même page, même position, même taille),
     à partir des SEULES lignes anonymisées. Rien n'est recopié du fichier d'origine (ni image, ni police, ni métadonnées) : il ne peut rien y rester de masqué.
     Une ligne modifiée garde ses colonnes intactes autour de la partie masquée. Kryptax relit ce PDF exactement comme les lignes anonymisées. */
  const win = s => String(s).replace(/[\u2000-\u200b\u202f\u205f]/g, ' ').replace(/[−–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[^\x00-\xff€šŠžŽœŒŸ‚„…†‡ˆ‰‹›•˜™]/g, c => { const b = c.normalize('NFD')[0]; return /[\x20-\x7e]/.test(b) ? b : '?'; }); // jeu de caractères des polices PDF standard
  function rowParts(L, a) {
    const P = L.parts.map(p => Object.assign({}, p, { s: p.s.trim() })), n = P.length; if (a === P.map(p => p.s).join(' ')) return P;
    let k = 0, pos = 0; while (k < n && a.startsWith(P[k].s, pos) && (pos + P[k].s.length === a.length || a[pos + P[k].s.length] === ' ')) { pos += P[k].s.length + 1; k++; }
    let m = 0, end = a.length; while (m < n - k && end - P[n - 1 - m].s.length >= pos && a.endsWith(P[n - 1 - m].s, end) && (end - P[n - 1 - m].s.length === 0 || a[end - P[n - 1 - m].s.length - 1] === ' ')) { end -= P[n - 1 - m].s.length + 1; m++; }
    const mid = a.slice(Math.min(pos, a.length), Math.max(pos, end)).trim(), base = P[k] || P[n - 1], out = P.slice(0, k);
    if (mid) out.push(Object.assign({}, base, { s: mid, w: 0 })); out.push(...P.slice(n - m));
    return out.map(p => p.s).filter(Boolean).join(' ') === a ? out : [Object.assign({}, P[0], { s: a, w: 0 })];
  }
  function anonPdf(jsPDF, pages, anon) {
    let i = 0, pdf = null;
    for (const pg of pages) {
      const o = { unit: 'pt', format: [pg.w, pg.h], orientation: pg.w > pg.h ? 'landscape' : 'portrait' };
      if (!pdf) pdf = new jsPDF(Object.assign({ compress: true }, o)); else pdf.addPage(o.format, o.orientation);
      for (const L of pg.rows) {
        const a = anon[i++]; if (a == null || !String(a).trim()) continue;
        for (const p of rowParts(L, String(a))) {
          const t = win(p.s); if (!t.trim()) continue; let sz = p.size || 9; pdf.setFont('helvetica', sz >= 12 ? 'bold' : 'normal'); pdf.setFontSize(sz);
          if (p.w > 0) { const tw = pdf.getTextWidth(t); if (tw > p.w * 1.02) { sz = Math.max(sz * 0.7, sz * p.w / tw); pdf.setFontSize(sz); } }
          pdf.text(t, p.x, pg.h - L.y);
        }
      }
    }
    pdf.setProperties({ title: 'Relevé anonymisé', subject: 'Copie anonymisée générée par Kryptax', creator: 'Kryptax', author: '' });
    return pdf.output('blob');
  }

  let dlg = null;
  const el = (doc, tag, cls, txt) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function open(doc) {
    const { lang, page } = current(doc), T = L[lang];
    if (!dlg) { dlg = el(doc, 'dialog', 'kxhelp'); dlg.id = 'kxhelp'; dlg.setAttribute('aria-labelledby', 'kxhelp-t'); doc.body.appendChild(dlg); }
    dlg.setAttribute('lang', lang);
    dlg.innerHTML = '<div class="kxh-in"><div class="kxh-head"><h2 id="kxhelp-t"></h2><button type="button" class="small ghost kxh-x"></button></div><p class="kxh-intro"></p><p class="kxh-free"></p>'
      + '<h3 class="kxh-s1"></h3><p class="hint kxh-s1h"></p><input type="file" class="kxh-file" accept=".pdf,.csv,.xlsx,.xls,.txt,text/csv,application/pdf">'
      + '<div class="kxh-res" hidden><h3 class="kxh-s2"></h3><p class="hint kxh-s2h"></p><p class="kxh-count"></p><textarea class="kxh-prev" rows="9" spellcheck="false"></textarea><p><button type="button" class="btn kxh-dl"></button></p>'
      + '<label class="kxh-ok"><input type="checkbox" class="kxh-consent"> <span></span></label><h3 class="kxh-s3"></h3><div class="kxh-sharebox" hidden><p><button type="button" class="btn kxh-share" disabled></button></p><p class="hint kxh-shareh"></p><p class="kxh-copied" role="status" aria-live="polite"></p><p class="hint kxh-or"></p></div><p class="hint kxh-mailh"></p><p class="kxh-mailrow"><a class="btn kxh-mail" aria-disabled="true"></a> <a class="btn ghost kxh-gmail" target="_blank" rel="noopener noreferrer" aria-disabled="true"></a></p><p class="hint kxh-gmailh"></p></div>'
      + '<p class="kxh-privacy"></p></div>';
    const q = s => dlg.querySelector(s);
    q('#kxhelp-t').textContent = T.title; q('.kxh-x').textContent = '✕'; q('.kxh-x').setAttribute('aria-label', T.close);
    q('.kxh-intro').textContent = T.intro; q('.kxh-free').textContent = T.free; q('.kxh-s1').textContent = T.s1; q('.kxh-s1h').textContent = T.s1h;
    q('.kxh-s2').textContent = T.s2; q('.kxh-s2h').textContent = T.s2h; q('.kxh-dl').textContent = T.dl; q('.kxh-ok span').textContent = T.consent;
    q('.kxh-s3').textContent = T.s3; q('.kxh-share').textContent = T.share; q('.kxh-shareh').textContent = T.shareh; q('.kxh-or').textContent = T.orMail; q('.kxh-mailh').textContent = T.mailh; q('.kxh-gmail').textContent = T.gmail; q('.kxh-gmailh').textContent = T.gmailh; q('.kxh-mail').textContent = T.mail; q('.kxh-privacy').textContent = T.privacy;
    let outName = '', ready = false, kind = 'pdf';
    const mail = q('.kxh-mail'), consent = q('.kxh-consent'), share = q('.kxh-share');
    /* v2.83 : téléphone (et navigateurs qui savent partager un fichier) : menu Partager du système, fichier déjà joint, adresse copiée */
    let pdfBlob = null; const blob = () => pdfBlob || new Blob([q('.kxh-prev').value], { type: (kind === 'pdf' ? 'text/plain' : 'text/csv') + ';charset=utf-8' });
    const file = () => { try { return new root.File([blob()], outName, { type: pdfBlob ? 'application/pdf' : kind === 'pdf' ? 'text/plain' : 'text/csv' }); } catch (e) { return null; } };
    const canShare = () => { try { const f = file(); return !!(f && root.navigator && root.navigator.share && root.navigator.canShare && root.navigator.canShare({ files: [f] })); } catch (e) { return false; } };
    share.addEventListener('click', async () => { if (share.disabled) return; const f = file(); if (!f) return;
      try { if (root.navigator.clipboard && root.navigator.clipboard.writeText) { await root.navigator.clipboard.writeText(TO); q('.kxh-copied').textContent = T.copied; } } catch (e) {}
      try { await root.navigator.share({ files: [f], title: T.subject, text: T.to + (lang === 'fr' ? ' : ' : ': ') + TO + '\n\n' + T.body.replace('{file}', outName).replace('{page}', page) }); } catch (e) {} });
    const upd = () => { const on = ready && consent.checked; q('.kxh-sharebox').hidden = !(ready && canShare()); share.disabled = !on; mail.setAttribute('aria-disabled', String(!on)); mail.classList.toggle('off', !on);
      gmail.setAttribute('aria-disabled', String(!on)); gmail.classList.toggle('off', !on);
      if (on) { const body = T.body.replace('{file}', outName).replace('{page}', page); mail.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(body);
        gmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(TO) + '&su=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(body); }
      else { mail.removeAttribute('href'); gmail.removeAttribute('href'); } };
    consent.addEventListener('change', upd); q('.kxh-file').addEventListener('change', () => { saved = false; });
    const gmail = q('.kxh-gmail');
    /* v2.83 : ordinateur sans menu Partager : un clic télécharge le fichier et ouvre la messagerie (ou Gmail dans le navigateur) */
    let saved = false; const saveOnce = () => { if (!saved && ready) { saved = true; q('.kxh-dl').click(); } };
    mail.addEventListener('click', e => { if (mail.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; } saveOnce(); });
    gmail.addEventListener('click', e => { if (gmail.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; } saveOnce(); });
    q('.kxh-x').addEventListener('click', () => dlg.close());
    q('.kxh-file').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return; ready = false; consent.checked = false; upd(); q('.kxh-res').hidden = false; q('.kxh-count').textContent = T.reading; q('.kxh-prev').value = '';
      try {
        const rd = await readLines(f), lines = rd.lines, KP = root.KryptaxPipeline, holder = KP && KP.holderFromLines ? KP.holderFromLines(lines) : '', r = anonymize(lines, holder);
        if (!r.lines.join('').trim()) { q('.kxh-count').textContent = T.none; return; }
        /* v2.84 : sortie réimportable dans Kryptax comme l'original : PDF -> lignes précédées du repère (relues par le lecteur de PDF), CSV/Excel -> vrai .csv */
        kind = rd.kind; pdfBlob = null; q('.kxh-prev').value = (kind === 'pdf' ? (KP && KP.ANON_MARK || '#KRYPTAX-LIGNES-PDF v1') + '\n' : '') + r.lines.join('\n'); q('.kxh-count').textContent = r.masked + ' ' + T.masked;
        /* v2.92 : relevé PDF -> PDF anonymisé à la même mise en page (repli sur le .txt réimportable si la génération échoue) */
        if (kind === 'pdf' && rd.pages) { try { if (!(root.jspdf && root.jspdf.jsPDF) && root.KxLib) await root.KxLib.load('jspdf'); pdfBlob = anonPdf(root.jspdf.jsPDF, rd.pages, r.lines); } catch (x) { pdfBlob = null; } }
        const d = new Date(), z = n => String(n).padStart(2, '0'); outName = `kryptax-releve-anonymise_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` + (pdfBlob ? '.pdf' : kind === 'pdf' ? '.txt' : '.csv'); ready = true; upd();
      } catch (x) { q('.kxh-count').textContent = T.none; }
    });
    q('.kxh-dl').addEventListener('click', () => { if (!ready) return; const b = blob(), a = doc.createElement('a');
      a.href = URL.createObjectURL(b); if (pdfBlob) { a.target = '_blank'; a.rel = 'noopener'; } a.download = outName; doc.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000); });
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  }
  /* v2.82 : bouton à côté de « Bêta » dans le bandeau de chaque pays en bêta (remis si le bandeau est réécrit au changement de langue) ;
     en pied de page seulement sur la page France (pas de bandeau bêta). */
  function mount(doc) {
    /* v2.84 : page France : ligne en haut de page, au même niveau que le bandeau « Bêta » des autres pays (sans étiquette Bêta) */
    const main = doc.querySelector('main'); if (!main || doc.getElementById('kxhelpbtn')) return;
    const bar = el(doc, 'p', 'kxfrbar'); bar.id = 'kxfrbar';
    const b = el(doc, 'button', 'small kxhelpbeta kxhelpbtn'); b.type = 'button'; b.id = 'kxhelpbtn'; b.setAttribute('aria-haspopup', 'dialog');
    bar.appendChild(b); bar.appendChild(el(doc, 'span', 'kxfrbar-t', 'Vérifié sur des cas types : vos relevés anonymisés m’aident à fiabiliser Kryptax (facultatif).'));
    main.parentNode.insertBefore(bar, main); b.addEventListener('click', () => open(doc));
    const beta = () => { for (const [id, , def] of PAGES) { const sec = doc.getElementById(id), ban = sec && sec.querySelector('.usbeta'); if (!ban) continue;
      const l = ((sec.getAttribute('lang') || def).slice(0, 2)), lang = L[l] ? l : 'en', txt = '🤝 ' + L[lang].btn;
      let x = ban.querySelector('.kxhelpbeta'); if (!x) { x = el(doc, 'button', 'small kxhelpbeta'); x.type = 'button'; x.setAttribute('aria-haspopup', 'dialog'); x.addEventListener('click', () => open(doc));
        const tag = ban.querySelector('.betatag'); if (tag) tag.insertAdjacentElement('afterend', x); else ban.insertBefore(x, ban.firstChild); }
      if (x.textContent !== txt) x.textContent = txt; } };
    const sync = () => { const c = current(doc); b.textContent = '🤝 ' + L[c.lang].btn; bar.hidden = c.page !== 'France' || !!main.hidden; beta(); };
    sync();
    if (root.MutationObserver) { const mo = new root.MutationObserver(sync); PAGES.forEach(([id]) => { const sec = doc.getElementById(id); if (sec) { mo.observe(sec, { attributes: true, attributeFilter: ['hidden', 'lang'] }); mo.observe(main, { attributes: true, attributeFilter: ['hidden'] }); const ban = sec.querySelector('.usbeta'); if (ban) mo.observe(ban, { childList: true }); } }); }
  }
  const api = { L, TO, anonymize, current, anonPdf, rowParts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KryptaxHelp = api; if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); } }
})(this);
