/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — interface. Tout est stocké dans localStorage, rien n'est envoyé. */
(function () {
  'use strict';
  /* Région par défaut (sans réseau) : FR si une langue du navigateur commence par « fr » ou si le fuseau horaire est français, sinon US */
  const FR_TZ = ['Europe/Paris', 'Indian/Reunion', 'America/Martinique', 'America/Guadeloupe', 'America/Cayenne', 'Indian/Mayotte', 'Pacific/Tahiti', 'Pacific/Noumea', 'Pacific/Marquesas', 'Pacific/Gambier', 'Pacific/Wallis', 'America/Miquelon', 'America/St_Barthelemy', 'America/Marigot', 'Indian/Kerguelen'];
  const CA_TZ = ['America/Toronto', 'America/Montreal', 'America/Vancouver', 'America/Edmonton', 'America/Winnipeg', 'America/Halifax', 'America/St_Johns', 'America/Regina', 'America/Moncton', 'America/Glace_Bay', 'America/Goose_Bay', 'America/Whitehorse', 'America/Dawson', 'America/Dawson_Creek', 'America/Fort_Nelson', 'America/Iqaluit', 'America/Rankin_Inlet', 'America/Resolute', 'America/Cambridge_Bay', 'America/Inuvik', 'America/Yellowknife', 'America/Swift_Current', 'America/Atikokan', 'America/Creston', 'America/Nipigon', 'America/Thunder_Bay', 'America/Rainy_River', 'America/Pangnirtung', 'America/Blanc-Sablon'];
  /* v3.02 : pays de départ (1re visite, rien d'enregistré) d'après les seuls réglages du navigateur, jamais l'IP : fuseau français, puis langue (fr-CA, fr, de, en-GB, en-AU, en-CA), puis fuseau (Londres, Allemagne, Australie, Canada), sinon USA */
  function autoRegion(langs, tz) { if (FR_TZ.includes(tz)) return 'FR'; const L = [].concat(langs || []).filter(x => typeof x === 'string').map(x => x.trim().toLowerCase().replace('_', '-'));
    for (const x of L) { if (/^fr-ca\b/.test(x)) return 'CA'; if (/^fr(\b|-|$)/.test(x)) return 'FR'; if (/^de(\b|-|$)/.test(x)) return 'DE'; if (/^en-gb\b/.test(x)) return 'UK'; if (/^en-au\b/.test(x)) return 'AU'; if (/^en-ca\b/.test(x)) return 'CA'; }
    const z = String(tz || ''); if (z === 'Europe/London') return 'UK'; if (z === 'Europe/Berlin' || z === 'Europe/Busingen') return 'DE'; if (/^Australia\//.test(z)) return 'AU'; if (CA_TZ.includes(z) || /^Canada\//.test(z)) return 'CA'; return 'US'; }
  const SHOW_PREC = false; // précision des cours masquée (écran et PDF) pour l'instant : passer à true pour la réafficher
  const KOFI_NOTE = true; // mention légale « Dons » affichée (#kofinote) : les dons passent par Ko-fi (lien dans la fenêtre #merci)
  const E = window.KryptaxEngine, KP = window.KryptaxPipeline, $ = s => document.querySelector(s);
  /* Boutons FRANCE / U.S.A. (en-tête) : U.S.A. = page en construction en anglais, sans aucune référence fiscale française ; FRANCE reste inchangé.
     EN : [sélecteur, texte anglais | null = masqué en U.S.A.]. Le texte français d'origine est gardé et restauré au retour en FRANCE. */
  const EN = [
    ['header .sub', 'Form 8949 & Schedule D for U.S. crypto taxes (estimate)'], ['header .sub2', 'Free, no account, source-available: your statements stay on your device.'], ['#kxsafe-h', 'Your statements never leave your device'], ['#kxsafe-p', 'In an age of cyberattacks and data leaks, Kryptax does every calculation and builds your PDF in your browser: no account, no server, your statements shared with no organization. And anyone can check its code.'], ['#kxpc', '💻 Tip: Kryptax works well on a phone, but it is even more comfortable on a computer (bigger screen, files easier to find).'],
    ['.regions', null, 'aria-label', 'Country'],
    ['footer .law', null], ['footer .disclaim', 'Kryptax is a free, source-available tool. It is not tax, financial or legal advice. You remain solely responsible for checking your data.'],
    ['#whyopen .fl', 'Why Kryptax?'], ['#whyopen .fs', 'Why?'],
    ['#kofi2 > span', '🍺 Support Kryptax'], ['#kofi2', '', 'aria-label', 'Support Kryptax, thank you'],
    ['#whyclose', '', 'aria-label', 'Close'], ['#whytitle', 'Why I built Kryptax'], ['#whylim', 'Known limits: combining several exchanges is checked on simulated cases, not yet on real combined statements. Kryptax is mainly checked on recent histories. With old purchases, closed exchanges or coins that no longer exist, prices may be missing: Kryptax will ask you for them. Large or very complex histories have been tested less. Check every amount.'],
    ['#why .pv-in > p:nth-of-type(2)', 'I started with crypto in 2026 and found that getting a simple report often costs money. So I built my own tool and I give it to everyone.'],
    ['#why .pv-in > p:nth-of-type(3)', 'Free, source-available, no account, and your statements stay on your device. The U.S.A. version is under construction: we’re building it together. If it helped you, a cold beer is always appreciated 🍺'],
    ['#merciclose', '', 'aria-label', 'Close'], ['#mercititle', 'Thanks for your support 🙏'],
    ['#mercitext', 'If Kryptax helped you, you can buy me a beer on Ko-fi (external site, opens in a new tab).'],
    ['#merci .merci-legal', 'Kryptax stays free. A donation is a simple voluntary thank-you, with nothing in return, and it cannot be refunded or cancelled.'],
    ['#mercikofi', '🍺 Buy me a beer on Ko-fi'], ['#merciok', 'Close'],
    ['#privopen', 'Legal notice'], ['#kxcopy', '© 2026 Damien K. Metzler · Commercial use prohibited'], ['#kxcontact', 'Contact'],
    ['#privtitle', 'Legal notice and privacy'],
    ['#privacy .pv-in > :nth-child(2)', 'Your files stay with you'], ['#privacy .pv-in > :nth-child(3)', 'Everything runs in your browser. No file, transaction or amount is sent to a Kryptax server: Kryptax has no server, it is a simple web page.'],
    ['#privacy .pv-in > :nth-child(4)', 'Crypto prices'], ['#privacy .pv-in > :nth-child(5)', 'To find the value of a crypto at a given date, your browser asks public price sources directly, with no account or key; to convert another currency into GBP (U.K. version), it asks Frankfurter for the European Central Bank reference rates; on the Canada page, it asks the Bank of Canada for its daily exchange rates. On the Australia page, it asks Frankfurter (ECB rates) only if you did not import the RBA exchange-rate file, which is read locally. Only the symbol or currency and the date or period are sent, never your amounts, quantities or name. Like any website, these services see your IP address.'],
    ['#privacy .pv-in > :nth-child(6)', 'Data kept in this browser'], ['#privacy .pv-in > :nth-child(7)', 'Your transactions, entries and prices already found are saved in this browser’s local storage, on this device only. What is kept is anonymized automatically: the account holder’s name is never saved, it is removed from the remembered file name, and the text lines kept from the statement are cleaned (name, address, IBAN, email, phone). This data can still be read by anyone using this browser: on a shared computer, tick “Don’t remember anything” or click “Clear my data” when you leave. The reset button erases everything.'],
    ['#privacy .pv-in > :nth-child(8)', 'Advertising and cookies'], ['#privacy .pv-in > :nth-child(9)', 'No account. Kryptax is funded by advertising: an ad may be shown when calculating (result blurred until it is closed) or when a PDF is generated, skippable after a few seconds. During the beta, all ads are mock-ups and set no cookies. Later on, real ads may be shown: their providers may then use cookies or similar technologies and receive technical data (IP address, browser). You will be asked for your choice first, refusing will be as easy as accepting and will not block anything, and this page will be updated. The content of your statements is never passed on to advertisers.'], ['#privhelp-h', 'Helping improve Kryptax (optional)'], ['#privhelp-p', 'If you wish, the “Help me improve Kryptax” button lets you anonymize a statement in your browser and then send it to me yourself by email (sanarkor.app@gmail.com). Nothing is sent automatically. The file received is only used to improve how statements are read and how amounts are computed, is never published or shared, and I delete it from my devices, even anonymized, as soon as I have tested it, and at any time on request at the same address.'],
    ['#privacy .pv-in > :nth-child(10)', 'Responsibility'], ['#privacy .pv-in > :nth-child(11)', 'Kryptax is a free, source-available tool. It is not tax, financial or legal advice. You remain solely responsible for checking your data.'],
    ['#kofinote > h3', 'Donations'], ['#kofinote > p', 'A “Support Kryptax” button leads to Ko-fi (external site, opens in a new tab). A donation is a small thank-you given from the heart: it is free and voluntary, gives no right to any service or benefit, and because it is made of your own free will it cannot be refunded or cancelled. Kryptax sends no data to Ko-fi: only your browser opens the page, if you click.'],
    ['#privacy .pv-in > :nth-child(13)', 'Publisher and hosting'], ['#privacy .pv-in > :nth-child(14)', 'Publisher: Damien M. aka “Sanarkor”. Hosting: GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA).'], ['#privrights', 'Your rights: for any question about your data, or to access or delete a file you sent me, write to sanarkor.app@gmail.com. You can also complain to the data protection authority of your country (in France, the CNIL: cnil.fr).'],
    ['#privclose', 'Close']];
  /* Thème clair / sombre : défaut = préférence du système ; un clic mémorise le choix (clé kx-theme, rien d'autre). Icône seule, libellé anglais neutre. */
  { const KT = 'kx-theme', root = document.documentElement, regs = document.querySelector('.regions');
    const sys = () => { try { return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; } catch (e) { return 'dark'; } };
    let saved = null; try { const v = localStorage.getItem(KT); if (v === 'light' || v === 'dark') saved = v; } catch (e) {}
    if (saved) root.dataset.theme = saved;
    const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g></svg>';
    if (regs) { const b = document.createElement('button'); b.type = 'button'; b.id = 'themebtn'; b.className = 'small ghost themebtn';
      const draw = () => { const cur = root.dataset.theme || sys(); b.innerHTML = cur === 'light' ? MOON : SUN; const deP = document.documentElement.lang === 'de'; b.setAttribute('aria-label', cur === 'light' ? (deP ? 'Dunkler Modus' : 'Dark mode') : (deP ? 'Heller Modus' : 'Light mode')); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-pressed', cur === 'light' ? 'true' : 'false'); };
      b.addEventListener('click', () => { const nx = (root.dataset.theme || sys()) === 'light' ? 'dark' : 'light'; root.dataset.theme = nx; try { localStorage.setItem(KT, nx); } catch (e) {} draw(); });
      try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', draw); } catch (e) {}
      regs.appendChild(b); b.__draw = draw; draw(); } }
  // v2.26 PC (>= 1024 px) : « Pourquoi / Soutenir » en haut à droite de l'en-tête, au-dessus des pays ; mobile : retour en bas de page (même élément, pas de doublon)
  { const kf = document.querySelector('.kofifoot'), hd = document.querySelector('header'); if (kf && hd && window.matchMedia) { const home = kf.parentNode, nx = kf.nextSibling, mq = matchMedia('(min-width: 1024px)');
    const place = () => { if (mq.matches) { if (kf.parentNode !== hd) hd.appendChild(kf); kf.classList.add('kofitop'); } else if (kf.parentNode !== home) { home.insertBefore(kf, nx); kf.classList.remove('kofitop'); } };
    place(); try { mq.addEventListener('change', place); } catch (e) { try { mq.addListener(place); } catch (x) {} } } }
  { const fr = $('#regfr'), us = $('#regus'), uk = $('#reguk'), ukp = $('#ukmode'), de = $('#regde'), dep = $('#demode'), ca = $('#regca'), cap = $('#camode'), au = $('#regau'), aup = $('#aumode'), rb = $('#regbtn'), rm = $('#regmenu'), page = $('#usmode'), m = document.querySelector('main'), K = 'kx-region', keep = new Map();
    const tr = (u, g) => { for (const [sel, en, attr, enA] of EN) { const el = $(sel); if (!el) continue;
        if (!keep.has(el)) keep.set(el, { h: el.innerHTML, hid: el.hidden, a: attr ? el.getAttribute(attr) : null });
        const k = keep.get(el), gA = g && attr ? DEG.get(sel + '|' + attr) : null, gH = g ? DEG.get(sel) : null;
        if (attr) { el.setAttribute(attr, u ? (gA || enA) : k.a); if (en === '') continue; }
        if (en === null) { if (!attr) el.hidden = u ? true : k.hid; continue; }
        el.innerHTML = u ? (gH || en) : k.h; } };
    /* v2.46: German texts of the shared parts, used only on the Germany page when its language is German (kx-de-lang); France, U.S.A. and U.K. unchanged. */
    const DEG = new Map([['header .sub2', 'Kostenlos, ohne Konto, Quellcode verfügbar: Ihre Auszüge bleiben auf Ihrem Gerät.'], ['#kxsafe-h', 'Ihre Auszüge verlassen nie Ihr Gerät'], ['#kxsafe-p', 'In Zeiten von Cyberangriffen und Datenlecks rechnet Kryptax alles und erstellt Ihr PDF in Ihrem Browser: ohne Konto und ohne Server, ohne Ihre Auszüge an irgendeine Stelle weiterzugeben. Und jeder kann den Code prüfen.'], ['#kxpc', '💻 Tipp: Kryptax funktioniert gut auf dem Handy, ist am Computer aber noch angenehmer (größerer Bildschirm, Dateien leichter zu finden).'], ['.regions|aria-label', 'Land'],
      ['footer .disclaim', 'Kryptax ist ein kostenloses Werkzeug mit verfügbarem Quellcode. Es ist keine Steuer-, Finanz- oder Rechtsberatung. Sie bleiben allein verantwortlich für die Prüfung Ihrer Daten.'],
      ['#whyopen .fl', 'Warum Kryptax?'], ['#whyopen .fs', 'Warum?'], ['#kofi2 > span', '🍺 Kryptax unterstützen'], ['#kofi2|aria-label', 'Kryptax unterstützen, danke'],
      ['#whyclose|aria-label', 'Schließen'], ['#whytitle', 'Warum ich Kryptax gebaut habe'], ['#whylim', 'Bekannte Grenzen: Mehrere Börsen zusammen sind an simulierten Fällen geprüft, noch nicht an echten kombinierten Auszügen. Kryptax ist vor allem an jüngeren Verläufen geprüft. Bei alten Käufen, geschlossenen Börsen oder nicht mehr existierenden Coins können Kurse fehlen: Kryptax fragt Sie danach. Sehr große oder komplexe Verläufe sind weniger getestet. Prüfen Sie jeden Betrag.'],
      ['#why .pv-in > p:nth-of-type(2)', 'Ich habe 2026 mit Krypto angefangen und festgestellt, dass ein einfacher Bericht oft Geld kostet. Also habe ich mein eigenes Werkzeug gebaut und gebe es allen.'],
      ['#why .pv-in > p:nth-of-type(3)', 'Kostenlos, Quellcode verfügbar, ohne Konto, und Ihre Auszüge bleiben auf Ihrem Gerät. Die U.S.A.-Version ist im Aufbau: wir bauen sie gemeinsam. Wenn es Ihnen geholfen hat, ist ein kühles Bier immer willkommen 🍺'],
      ['#merciclose|aria-label', 'Schließen'], ['#mercititle', 'Danke für Ihre Unterstützung 🙏'],
      ['#mercitext', 'Wenn Kryptax Ihnen geholfen hat, können Sie mir auf Ko-fi ein Bier spendieren (externe Website, öffnet sich in einem neuen Tab).'],
      ['#merci .merci-legal', 'Kryptax bleibt kostenlos. Eine Spende ist ein einfaches freiwilliges Dankeschön ohne Gegenleistung und kann weder erstattet noch storniert werden.'],
      ['#mercikofi', '🍺 Ein Bier auf Ko-fi spendieren'], ['#merciok', 'Schließen'], ['#privopen', 'Impressum'], ['#kxcopy', '© 2026 Damien K. Metzler · Kommerzielle Nutzung untersagt'], ['#kxcontact', 'Kontakt'], ['#privtitle', 'Impressum und Datenschutz'],
      ['#privacy .pv-in > :nth-child(2)', 'Ihre Dateien bleiben bei Ihnen'], ['#privacy .pv-in > :nth-child(3)', 'Alles läuft in Ihrem Browser. Keine Datei, keine Transaktion und kein Betrag wird an einen Kryptax-Server gesendet: Kryptax hat keinen Server, es ist eine einfache Webseite.'],
      ['#privacy .pv-in > :nth-child(4)', 'Kryptokurse'], ['#privacy .pv-in > :nth-child(5)', 'Um den Wert einer Kryptowährung zu einem Datum zu finden, fragt Ihr Browser öffentliche Kursquellen direkt ab, ohne Konto oder Schlüssel; um eine andere Währung umzurechnen (zum Beispiel in EUR auf der Deutschland-Seite), fragt er Frankfurter nach den Referenzkursen der Europäischen Zentralbank; auf der Kanada-Seite fragt er die Bank of Canada nach ihren Tageskursen. Auf der Australien-Seite fragt er Frankfurter (EZB-Kurse) nur, wenn Sie die RBA-Kursdatei nicht importiert haben; diese wird lokal gelesen. Gesendet werden nur das Symbol oder die Währung und das Datum oder der Zeitraum, nie Ihre Beträge, Mengen oder Ihr Name. Wie jede Website sehen diese Dienste Ihre IP-Adresse.'],
      ['#privacy .pv-in > :nth-child(6)', 'In diesem Browser gespeicherte Daten'], ['#privacy .pv-in > :nth-child(7)', 'Ihre Transaktionen, Eingaben und bereits gefundenen Kurse werden im lokalen Speicher dieses Browsers gespeichert, nur auf diesem Gerät. Was gespeichert wird, wird automatisch anonymisiert: Der Name des Kontoinhabers wird nie gespeichert, er wird aus dem gemerkten Dateinamen entfernt, und die aus dem Auszug behaltenen Textzeilen werden bereinigt (Name, Adresse, IBAN, E-Mail, Telefon). Diese Daten kann jeder lesen, der diesen Browser benutzt: Auf einem gemeinsam genutzten Computer „Nichts speichern“ ankreuzen oder beim Verlassen „Meine Daten löschen“ klicken. Die Schaltfläche zum Zurücksetzen löscht alles.'],
      ['#privacy .pv-in > :nth-child(8)', 'Werbung und Cookies'], ['#privacy .pv-in > :nth-child(9)', 'Kein Konto. Kryptax finanziert sich durch Werbung: Bei der Berechnung (Ergebnis bis zum Schließen unscharf) oder beim Erstellen eines PDF kann eine Anzeige erscheinen, nach wenigen Sekunden überspringbar. Während der Beta sind alle Anzeigen fiktiv und setzen keine Cookies. Später können echte Anzeigen erscheinen: Deren Anbieter können dann Cookies oder ähnliche Techniken verwenden und technische Daten erhalten (IP-Adresse, Browser). Sie werden vorher nach Ihrer Wahl gefragt, Ablehnen wird so einfach sein wie Akzeptieren und nichts blockieren, und diese Seite wird aktualisiert. Der Inhalt Ihrer Auszüge wird nie an Werbende weitergegeben.'], ['#privhelp-h', 'Helfen, Kryptax zu verbessern (freiwillig)'], ['#privhelp-p', 'Mit der Schaltfläche „Helfen Sie mir, Kryptax zu verbessern“ können Sie, wenn Sie möchten, einen Auszug in Ihrem Browser anonymisieren und ihn mir dann selbst per E-Mail senden (sanarkor.app@gmail.com). Nichts wird automatisch gesendet. Die erhaltene Datei dient nur dazu, das Einlesen der Auszüge und die Berechnungen zu verbessern, wird nie veröffentlicht oder weitergegeben; ich lösche sie, auch anonymisiert, von meinen Geräten, sobald ich sie getestet habe, und jederzeit auf Anfrage an dieselbe Adresse.'],
      ['#privacy .pv-in > :nth-child(10)', 'Verantwortung'], ['#privacy .pv-in > :nth-child(11)', 'Kryptax ist ein kostenloses Werkzeug mit verfügbarem Quellcode. Es ist keine Steuer-, Finanz- oder Rechtsberatung. Sie bleiben allein verantwortlich für die Prüfung Ihrer Daten.'],
      ['#kofinote > h3', 'Spenden'], ['#kofinote > p', 'Eine Schaltfläche „Kryptax unterstützen“ führt zu Ko-fi (externe Website, öffnet sich in einem neuen Tab). Eine Spende ist ein kleines Dankeschön von Herzen: sie ist kostenlos und freiwillig, begründet keinen Anspruch auf eine Leistung oder einen Vorteil und kann, da sie aus freiem Willen erfolgt, weder erstattet noch storniert werden. Kryptax sendet keine Daten an Ko-fi: nur Ihr Browser öffnet die Seite, wenn Sie klicken.'],
      ['#privacy .pv-in > :nth-child(13)', 'Herausgeber und Hosting'], ['#privacy .pv-in > :nth-child(14)', 'Herausgeber: Damien M. alias „Sanarkor“. Hosting: GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA).'], ['#privrights', 'Ihre Rechte: Bei Fragen zu Ihren Daten oder um eine mir gesendete Datei einzusehen oder löschen zu lassen, schreiben Sie an sanarkor.app@gmail.com. Sie können sich auch bei der Datenschutzbehörde Ihres Landes beschweren (in Frankreich die CNIL: cnil.fr).'],
      ['#privclose', 'Schließen']]);
    const deLang = () => { try { return localStorage.getItem('kx-de-lang') !== 'en'; } catch (e) { return true; } }; // v2.47 : allemand par défaut, anglais seulement si choisi
    const caEn = () => { try { return localStorage.getItem('kx-ca-lang') === 'en'; } catch (e) { return false; } }; // v2.54 : Canada en français par défaut, anglais seulement si choisi (clé propre au Canada)
    let curReg = null, TITLE0 = null, CALAW0 = null;
    const set = (v, save) => { const g = v === 'UK' && uk && ukp, d = v === 'DE' && de && dep, a = v === 'AU' && au && aup, u = v === 'US' || g || d || !!a, us0 = v === 'US', c = v === 'CA' && ca && cap, ce = !!c && caEn(); // v2.54 : Canada en français ou en anglais (ce)
      [[fr, !u && !c], [us, us0], [uk, g], [de, d], [ca, !!c], [au, !!a]].forEach(([b, on]) => { if (b) { b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); } });
      if (rb) { const rc = rb.querySelector('.regcur'), src = a ? au : d ? de : g ? uk : c ? ca : u ? us : fr; if (rc && src) { rc.innerHTML = src.innerHTML; rc.lang = u || ce ? 'en' : 'fr'; } rb.setAttribute('aria-label', d ? (deLang() ? 'Land: Deutschland' : 'Country: Deutschland') : g ? 'Country: U.K.' : a ? 'Country: Australia' : u ? 'Country: U.S.A.' : c ? (ce ? 'Country: Canada' : 'Pays : Canada') : 'Pays : France'); }
      const gl = !!d && deLang(); curReg = v; if (TITLE0 == null) TITLE0 = document.title; document.title = a ? 'Kryptax – Crypto capital gains tax in Australia, CGT summary (estimate)' : d ? (gl ? 'Kryptax – Anlage SO für Krypto-Steuern in Deutschland (Schätzung)' : 'Kryptax – Anlage SO summary for German crypto taxes (estimate)') : us0 ? 'Kryptax – Form 8949 & Schedule D for U.S. crypto taxes (estimate)' : c ? (ce ? 'Kryptax – Crypto capital gains in Canada, Schedule 3 worksheet (estimate)' : 'Kryptax – Gains en capital crypto au Canada, feuille de calcul Annexe 3 (estimation)') : TITLE0; // v2.51 : onglet U.S.A. en anglais, retour France/DE inchangé
      document.documentElement.lang = gl ? 'de' : u || ce ? 'en' : 'fr'; tr(u || ce, gl); { const tb = $('#themebtn'); if (tb && tb.__draw) tb.__draw(); }
      { const ul = $('footer .uslaw'); if (ul) ul.hidden = !us0; } { const kl = $('footer .uklaw'); if (kl) kl.hidden = !g; } { const dl = $('footer .delaw'); if (dl) dl.hidden = !d; } if (page) page.hidden = !us0; if (m) m.hidden = u; if (ukp) ukp.hidden = !g; if (dep) dep.hidden = !d; if (cap) cap.hidden = !c; if (aup) aup.hidden = !a; { const al = $('footer .aulaw'); if (al) al.hidden = !a; } document.documentElement.classList.toggle('kx-au', !!a); if (c && m) m.hidden = true; document.documentElement.classList.toggle('kx-ca', !!c); document.documentElement.classList.toggle('kx-uk', !!g);
      { const fl = $('footer .law'), cl = $('footer .calaw'); if (cl) { if (CALAW0 == null) CALAW0 = cl.innerHTML; cl.hidden = !c; cl.innerHTML = ce ? 'Sources: CRA, crypto-assets (tax obligations, value, mining and staking) · CRA, capital losses and superficial loss · Income Tax Act, s. 38(a) · Folio S5-F4-C1 (Bank of Canada rates) · details: docs/CA-RULES.md' : CALAW0; cl.lang = ce ? 'en' : 'fr'; } if ((c || a) && fl) fl.hidden = true; } document.documentElement.classList.toggle('kx-de', !!d);
      if (g) { const sb = $('header .sub'); if (sb) sb.innerHTML = 'SA108 Capital Gains Tax summary for U.K. crypto taxes'; }
      if (d) { const sb = $('header .sub'); if (sb) sb.innerHTML = gl ? 'Zusammenfassung Anlage SO für Krypto-Steuern in Deutschland (Schätzung)' : 'Anlage SO summary for German crypto taxes (estimate)'; }
      if (c) { const sb = $('header .sub'); if (sb) sb.innerHTML = ce ? 'Schedule 3 worksheet for crypto in Canada (estimate)' : 'Feuille de calcul de l’Annexe 3 pour la crypto au Canada (estimation)'; const dc = $('footer .disclaim'); if (dc) dc.innerHTML = ce ? 'Kryptax is a free, source-available tool. It is not tax, financial or legal advice. You remain solely responsible for checking your data and your return to the CRA.' : 'Kryptax est un outil gratuit, à code source disponible. Ce n’est pas un conseil fiscal, financier ou juridique. Vous restez seul responsable de la vérification de vos données et de votre déclaration à l’ARC.'; }
      if (a) { const sb = $('header .sub'); if (sb) sb.innerHTML = 'Capital gains tax (CGT) summary for crypto in Australia (estimate)'; const dc = $('footer .disclaim'); if (dc) dc.innerHTML = 'Kryptax is a free, source-available tool. It is not tax, financial or legal advice and not an ATO form; nothing is lodged. You remain solely responsible for checking your data and your tax return.'; }
      if (save) try { localStorage.setItem(K, a ? 'AU' : c ? 'CA' : d ? 'DE' : g ? 'UK' : u ? 'US' : 'FR'); } catch (e) {} };
    let v0 = null; try { const s = localStorage.getItem(K); if (s === 'US' || s === 'FR' || s === 'UK' || s === 'DE' || s === 'CA' || s === 'AU') v0 = s; } catch (e) {}
    if (!v0) { let L = [], Z = ''; try { L = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]; } catch (e) {} try { Z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} v0 = autoRegion(L, Z); }
    /* Sélecteur pays : un seul bouton (drapeau + pays choisi) qui ouvre un petit menu ; extensible à d'autres pays (ajouter un .regopt) */
    const opts = () => rm ? Array.from(rm.querySelectorAll('.regopt')) : [];
    const close = (focus) => { if (!rm || rm.hidden) return; rm.hidden = true; rb.setAttribute('aria-expanded', 'false'); if (focus) rb.focus(); };
    const open = (last) => { if (!rm) return; rm.hidden = false; rb.setAttribute('aria-expanded', 'true'); const o = opts(), i = o.findIndex(b => b.classList.contains('on')); const t = last ? o[o.length - 1] : (o[i] || o[0]); if (t) t.focus(); };
    document.addEventListener('kx-de-lang', () => { if (curReg === 'DE') set('DE'); });
    document.addEventListener('kx-ca-lang', () => { if (curReg === 'CA') set('CA'); }); // v2.54 : bascule de langue de la page Canada seulement // v2.46 : bascule de langue de la page Allemagne seulement
    if (fr && us) { if (v0 === 'US' || v0 === 'UK' || v0 === 'DE' || v0 === 'CA' || v0 === 'AU') set(v0); else set('FR');
      fr.addEventListener('click', () => { set('FR', true); close(true); }); us.addEventListener('click', () => { set('US', true); close(true); }); if (uk) uk.addEventListener('click', () => { set('UK', true); close(true); }); if (de) de.addEventListener('click', () => { set('DE', true); close(true); }); if (ca) ca.addEventListener('click', () => { set('CA', true); close(true); }); if (au) au.addEventListener('click', () => { set('AU', true); close(true); });
      if (rb && rm) { rb.addEventListener('click', () => rm.hidden ? open() : close());
        rb.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(e.key === 'ArrowUp'); } });
        rm.addEventListener('keydown', e => { const o = opts(), i = o.indexOf(document.activeElement);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = o.length; o[(i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n].focus(); }
          else if (e.key === 'Home') { e.preventDefault(); o[0].focus(); } else if (e.key === 'End') { e.preventDefault(); o[o.length - 1].focus(); }
          else if (e.key === 'Escape') { e.preventDefault(); close(true); } else if (e.key === 'Tab') close(false); });
        document.addEventListener('click', e => { if (!rm.hidden && !rb.parentNode.contains(e.target)) close(false); }); } } }
  /* Signature sous le logo : taille calculée pour que « … Grok Bot » tienne entièrement sous « ptax », quelle que soit la police */
  /* Encre réelle d'un glyphe (px, depuis l'origine) : rendu canvas puis balayage des pixels (robuste au gras synthétique, au zoom, aux polices de remplacement) */
  function inkX(ch, font, px) {
    const c = (inkX.c = inkX.c || document.createElement('canvas')), W = Math.ceil(px * 3), H = Math.ceil(px * 2); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; const o = Math.round(px);
    g.fillText(ch, o, Math.round(px * 1.4)); const d = g.getImageData(0, 0, W, H).data; let L = W, R = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 96) { if (x < L) L = x; if (x > R) R = x; }
    if (R < 0) { const m = g.measureText(ch); return [0, m.width]; } return [L - o, R + 1 - o]; }
  /* Police réellement utilisée : le canvas ne résout pas toujours « system-ui » comme le DOM (Windows, Firefox) ; on retient la famille dont la largeur canvas colle au DOM */
  function canvasFont(el, txt, domAdv, sizePx) { const cs = getComputedStyle(el), pre = cs.fontStyle + ' ' + cs.fontWeight + ' ' + sizePx + 'px ';
    const fams = [cs.fontFamily].concat(cs.fontFamily.split(',').map(f => f.trim()).filter(Boolean), ['"Segoe UI Variable Display"', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif']);
    const c = (inkX.c = inkX.c || document.createElement('canvas')), g = c.getContext('2d', { willReadFrequently: true }); let best = pre + cs.fontFamily, bd = Infinity;
    for (const f of fams) { g.font = pre + f; const d = Math.abs(g.measureText(txt).width - domAdv); if (d < bd - 1e-6) { bd = d; best = pre + f; } if (d < domAdv * 0.004) break; }
    return best; }
  function fitSig() { const p = document.querySelector('.ptax'), s = document.querySelector('.hsig'), h = p && p.closest('h1'); if (!p || !s || !h) return;
    const tn = p.firstChild; if (!tn || tn.nodeType !== 3 || tn.data !== 'ptax') return;
    const cs = getComputedStyle(h), px = parseFloat(cs.fontSize), lsH = parseFloat(cs.letterSpacing) || 0;
    const rg = k => { const r = document.createRange(); r.setStart(tn, k); r.setEnd(tn, k + 1); const q = r.getClientRects(); return q.length ? q[0] : r.getBoundingClientRect(); };
    const zoom = h.getBoundingClientRect().width / (h.offsetWidth || 1) || 1; /* transform/zoom éventuel : coordonnées écran → CSS */
    const adv = (rg(3).right - rg(0).left) / zoom - 4 * lsH, font = canvasFont(h, 'ptax', adv, px);
    const hr = h.getBoundingClientRect(), base = hr.left + h.clientLeft * zoom, ip = inkX('p', font, px), ix = inkX('x', font, px);
    const L0 = (rg(0).left - base) / zoom + ip[0], R = (rg(3).left - base) / zoom + ix[1]; /* hampe du p → bord droit du x */
    const PC = window.matchMedia && matchMedia('(min-width: 768px)').matches && !matchMedia('(pointer: coarse)').matches; /* PC : départ décalé vers la droite (~0,16 em du logo ≈ 14 px), fin toujours au bord du x ; mobile inchangé */
    const L = L0 + (PC ? 0.16 * px : 0);
    if (!(R > L)) return;
    const r0r = rg(0), lh = parseFloat(cs.lineHeight) || px * 1.2; /* bas de la ligne du logo (= ancien bloc « ptax »), indépendant du moteur */
    const nl = Math.max(0, Math.round(((r0r.top + r0r.bottom) / 2 - hr.top) / zoom / lh - 0.5)); s.style.top = (parseFloat(cs.paddingTop) || 0) + (nl + 1) * lh - 0.014 * px + 'px';
    const t = s.textContent; s.style.fontSize = '40px'; s.style.left = '0px';
    const ss = getComputedStyle(s), lsS = parseFloat(ss.letterSpacing) || 0, r0 = document.createRange(); r0.selectNodeContents(s);
    const domW = r0.getBoundingClientRect().width / zoom, sf = canvasFont(s, t, domW - t.length * lsS, 40);
    const a0 = inkX(t.charAt(0), sf, 40), aN = inkX(t.charAt(t.length - 1), sf, 40), g = inkX.c.getContext('2d'); g.font = sf; const lastAdv = g.measureText(t.charAt(t.length - 1)).width;
    const inkW = domW - a0[0] - (lastAdv - aN[1]) - lsS; /* encre du texte complet à 40 px */
    const BIG = window.matchMedia && matchMedia('(min-width: 1024px) and (min-height: 561px)').matches && !matchMedia('(pointer: coarse)').matches; /* v2.40 PC : logo +15 % (CSS), signature +25 % au total */
    const k = (R - L) / inkW * (BIG ? 1.25 / 1.15 : 1); s.style.fontSize = (40 * k).toFixed(3) + 'px'; s.style.left = (L - a0[0] * k + (PC ? 38 : 0)).toFixed(2) + 'px'; } /* PC : signature entière décalée d'environ 1 cm (38 px) vers la droite ; mobile inchangé */
  { let q = 0; const run = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; fitSig(); }); };
    fitSig(); requestAnimationFrame(() => requestAnimationFrame(run)); /* après le premier rendu */
    setTimeout(run, 300); setTimeout(run, 1000); /* secours */
    window.addEventListener('resize', run); window.addEventListener('load', run); window.addEventListener('pageshow', run);
    if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(run); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', run); }
    if (window.ResizeObserver) { const ro = new ResizeObserver(run), h = document.querySelector('header h1'); if (h) { ro.observe(h); if (h.parentElement) ro.observe(h.parentElement); } const hd = document.querySelector('header'); if (hd) ro.observe(hd); }
    if (window.matchMedia) { try { matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)').addEventListener('change', run); matchMedia('(min-width: 768px)').addEventListener('change', run); matchMedia('(pointer: coarse)').addEventListener('change', run); } catch (e) {} } }
  const LS = { tx: 'kryptax.tx', cache: 'kryptax.prices2', manual: 'kryptax.manual' };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let lastAmb = []; // v2.36 : lignes de relevé non importées (listées dans le PDF)
  let lastIgn = []; // récompenses sans cours (valeur non incluse à la 212)
  const rewardOnly = a => { const L = txs.filter(t => t.asset === a); return L.length > 0 && L.every(t => ['INTEREST', 'STAKING', 'AIRDROP'].includes(t.type)); };
  let lastEst = new Set(); // actifs au cours estimé (≈) ou absent, mis à jour par renderResults
  let txs = load(LS.tx, []), cache = load(LS.cache, {}), manual = load(LS.manual, {});
  // purge des anciens caches : 'NA' (souvent des échecs réseau mis en cache à tort) et anciens formats de clé
  for (const k in cache) if (typeof cache[k] !== 'number' || !/\|h\d+$|\|none$/.test(k)) delete cache[k];
  const save = () => { localStorage.setItem(LS.tx, JSON.stringify(txs)); localStorage.setItem(LS.manual, JSON.stringify(manual)); };
  /* v2.62 : choix « échange » / « distincts » des rapprochements temps/valeur, par identité stable des deux jambes (jamais par index). */
  let swapChoices = load('kryptax.swapChoices', {}); E.setSwapChoices(swapChoices); let swPend = [];
  const saveSwapChoices = () => { localStorage.setItem('kryptax.swapChoices', JSON.stringify(swapChoices)); E.setSwapChoices(swapChoices); };
  try { if (txs.length) E.detectSwaps(txs); } catch (e) {}
  let showAll = false, pdfBal = load('kryptax.balances', null), opening = load('kryptax.opening', null);
  const saveCache = () => { try { localStorage.setItem(LS.cache, JSON.stringify(cache)); } catch (e) {} };
  const eur = n => (n == null || !isFinite(n)) ? '—' : n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const num = n => (n == null || !isFinite(n)) ? '' : (+n).toLocaleString('fr-FR', { maximumFractionDigits: 8 });
  const dt = t => E.fmtParis(t); // heure de Paris
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const typeOpts = sel => Object.entries(E.TYPES).map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');

  /* ---------- CSV ---------- */
  const KF = window.KryptaxFormats, parseCSV = KF.parseCSV, KPF = window.KryptaxProfiles; // v2.63 : options d'import déclarées par profil (profiles.js)
  const FIELDS = { date: ['date', 'completed date', 'started date', 'time', 'horodatage'], type: ['type', 'transaction type', 'opération'], asset: ['symbol', 'currency', 'asset', 'coin', 'crypto', 'devise', 'actif'], qty: ['quantity', 'amount', 'quantité', 'montant crypto', 'qty'], price: ['price', 'prix', 'rate', 'cours'], eur: ['value', 'fiat amount (inc. fees)', 'fiat amount', 'valeur', 'total', 'montant €'], fee: ['fees', 'fee', 'frais'], ref: ['order id', 'trade id', 'id ordre'], desc: ['description', 'product', 'notes'] };
  const LABELS = { date: 'Date', type: 'Type', asset: 'Crypto', qty: 'Quantité', price: 'Prix unitaire €', eur: 'Valeur / montant €', fee: 'Frais €', ref: 'Identifiant d’ordre (optionnel : relie vente et achat d’un échange)', desc: 'Description (aide au type)' };
  const guessMap = KF.guessMap;
  /* v2.71 : le nom du titulaire n'est JAMAIS enregistré dans le navigateur : mémoire vive seulement, pour vérifier pendant la session
     que tous les fichiers importés appartiennent à la même personne. Une ancienne valeur (versions ≤ 2.70) est effacée au chargement. */
  /* v3.03 : deux exchanges exportent souvent le même nom de fichier (« transactions.csv ») : même nom + même contenu = ignoré ; même nom + contenu différent = ajouté sous « nom (2) ».
     Empreinte du contenu seulement (aucune donnée lisible). */
  let curSig = '', sigs = load('kryptax.sigs', {});
  const sigOf = u => { let a = 2166136261, b = 5381; for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = Math.imul(b, 33) + u[i] | 0; } return u.length + '-' + (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36); };
  function uniqName(name) {
    const L = KP.fileList(txs).map(f => f.name), m = name.match(/^(.*?)(\.[^.]*)?$/), nm = k => k < 2 ? name : m[1] + ' (' + k + ')' + (m[2] || ''); let k = 1;
    for (; L.includes(nm(k)); k++) if (!sigs[nm(k)] || sigs[nm(k)] === curSig) { holdInfo = 'Fichier déjà ajouté, ignoré : ' + name; renderFiles(); return null; }
    if (k > 1) holdInfo = `« ${name} » : même nom qu’un fichier déjà ajouté mais contenu différent, ajouté sous « ${nm(k)} ».`;
    sigs[nm(k)] = curSig; try { localStorage.setItem('kryptax.sigs', JSON.stringify(sigs)); } catch (e) {} return nm(k);
  }
  let plats = load('kryptax.plats', {}); // v3.07 : plateforme reconnue dans un relevé PDF (nom de la plateforme seulement), pour la liste 3916-bis
  let holders = {}, holdInfo = ''; try { localStorage.removeItem('kryptax.holders'); } catch (e) {}
  /* « Pourquoi Kryptax ? » : <dialog> modal natif (Échap, focus gardé dans la fenêtre), fermeture par la croix ou un clic hors du cadre */
  { const d = $('#why'), o = $('#whyopen'), x = $('#whyclose');
    if (d && o && x) {
      const close = () => { if (d.close) d.close(); else d.removeAttribute('open'); };
      o.addEventListener('click', () => { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); x.focus(); });
      x.addEventListener('click', close); d.addEventListener('close', () => o.focus());
      d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); });
      d.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = [...d.querySelectorAll('button,a[href]')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    } }
  /* v3.06 : bloqueur de publicité. Si l'annonce (pause.js) n'a pas pu se charger ou s'afficher, le calcul et les PDF sont suspendus avec un message, dans les 6 pays.
     Constat fait dans la page seulement : rien n'est enregistré ni transmis. */
  { const TX = {
      fr: ['Un bloqueur empêche Kryptax de fonctionner', 'Kryptax est gratuit grâce à une courte annonce, passable après 5 secondes. Désactivez votre bloqueur de publicité pour ce site, puis rechargez la page.', 'Sans bloqueur ? Un souci de connexion peut en être la cause : rechargez. Vos relevés restent sur votre appareil.', 'J’ai désactivé, recharger', 'Fermer'],
      en: ['A blocker is preventing Kryptax from working', 'Kryptax is free thanks to one short ad, which you can skip after 5 seconds. Turn off your ad blocker for this site, then reload the page.', 'No blocker? A connection problem can be the cause: reload. Your statements stay on your device.', 'It’s off, reload', 'Close'],
      de: ['Ein Werbeblocker verhindert, dass Kryptax funktioniert', 'Kryptax ist kostenlos dank einer kurzen Anzeige, die Sie nach 5 Sekunden überspringen können. Deaktivieren Sie Ihren Werbeblocker für diese Website und laden Sie die Seite neu.', 'Kein Blocker? Ein Verbindungsproblem kann die Ursache sein: Laden Sie neu. Ihre Auszüge bleiben auf Ihrem Gerät.', 'Deaktiviert, neu laden', 'Schließen'] };
    const DEF = { '': 'fr', us: 'en', uk: 'en', de: 'de', ca: 'fr', au: 'en' }, RE = /^(us|uk|de|ca|au|)(validate|pdf|pdffull|pdfmain|pdffullmain|pdfx|run|rerun)$/;
    let d = null;
    window.KxStop = lang => { const T = TX[lang] || TX.en, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
      if (!d) { d = document.createElement('dialog'); d.id = 'kxstop'; d.className = 'kxstop'; d.setAttribute('aria-labelledby', 'kxstop-t'); document.body.appendChild(d); }
      d.setAttribute('lang', TX[lang] ? lang : 'en'); d.textContent = ''; const h = mk('h2', '', '🛡️ ' + T[0]), go = mk('button', 'btn', T[3]), x = mk('button', 'btn ghost', T[4]), f = mk('p', 'kxstop-f', ''); h.id = 'kxstop-t'; go.type = x.type = 'button';
      go.addEventListener('click', () => location.reload()); x.addEventListener('click', () => { d.close ? d.close() : d.removeAttribute('open'); }); f.append(go, x); d.append(h, mk('p', '', T[1]), mk('p', 'hint', T[2]), f);
      if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); } };
    document.addEventListener('click', e => { if (window.KxAd) return; const b = e.target && e.target.closest && e.target.closest('button'), m = b && !b.disabled && RE.exec(b.id); if (!m || (window.KryptaxDemo && KryptaxDemo.active(b.id))) return;
      e.preventDefault(); e.stopImmediatePropagation(); const s = m[1] && document.getElementById(m[1] + 'mode'); window.KxStop(((s && s.getAttribute('lang')) || DEF[m[1]]).slice(0, 2)); }, true); }
  /* Mentions légales et vie privée : <dialog> natif (Échap, focus, clic hors du cadre) */
  { const d = $('#privacy'), o = $('#privopen');
    if (d && o) {
      o.onclick = e => { e.preventDefault(); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); $('#privclose').focus(); };
      $('#privclose').onclick = () => { d.close ? d.close() : d.removeAttribute('open'); o.focus(); };
      d.addEventListener('click', e => { if (e.target === d) $('#privclose').click(); });
      d.addEventListener('close', () => o.focus());
    } }
  const showErr = (m, soft) => { const n = $('#err'); if (n) { n.textContent = m || ''; n.hidden = !m; n.dataset.soft = m && soft ? '1' : ''; } }; // soft (v2.36) : lignes signalées non importées, n'empêche pas le PDF (elles y sont listées)
  async function handleFiles(files) {
    showErr('');
    holdInfo = '';
    for (const file of files) { try {
      curSig = sigOf(new Uint8Array(await file.arrayBuffer()));
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') { await importPdf(file); continue; }
      { const al = /\.(txt|kx)$/i.test(file.name) ? KP.anonLines(new Uint8Array(await file.arrayBuffer())) : null; if (al) { await importLines(file, al); continue; } } // v2.84 : relevé PDF anonymisé
      if (/\.xlsx?$/i.test(file.name)) {
        if (!window.XLSX && window.KxLib) { try { await KxLib.load('xlsx'); } catch (e) {} } // v2.68 : chargé à la demande
        if (!window.XLSX) { showErr('Lecture Excel indisponible, rechargez la page.'); continue; }
        const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true });
        /* feuille utile : la première dont l'en-tête est reconnu (date + crypto/quantité), sinon la première non vide */
        const sh = wb.SheetNames.map(n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' })).filter(r => r.length);
        const ok = sh.filter(r => KF.detect(r) || (() => { const m = guessMap((r[KF.headerRow(r)] || []).map(String)); return m.date != null && (m.qty != null || m.asset != null); })());
        if (ok.length > 1) holdInfo = file.name + ' : ' + ok.length + ' feuilles lisibles, seule la première est importée.';
        showMapping(file.name, ok[0] || sh[0] || [], true);
      } else { const rows = parseCSV(new Uint8Array(await file.arrayBuffer())), I = rows.info || {};
        const sig = [I.repl ? I.repl + ' caractère' + (I.repl > 1 ? 's' : '') + ' illisible' + (I.repl > 1 ? 's' : '') + ' « � » (encodage ' + I.enc + ')' : '', I.short && I.short.length ? I.short.length + ' ligne' + (I.short.length > 1 ? 's' : '') + ' incomplète' + (I.short.length > 1 ? 's' : '') + ' (cellules vides : ligne' + (I.short.length > 1 ? 's ' : ' ') + I.short.slice(0, 5).join(', ') + (I.short.length > 5 ? '…' : '') + ')' : '', I.merged && I.merged.length ? I.merged.length + ' quantité' + (I.merged.length > 1 ? 's' : '') + ' décimale' + (I.merged.length > 1 ? 's' : '') + ' sans guillemets recollée' + (I.merged.length > 1 ? 's' : '') + ' (ligne' + (I.merged.length > 1 ? 's ' : ' ') + I.merged.slice(0, 5).join(', ') + ')' : ''].filter(Boolean);
        if (sig.length) holdInfo = file.name + ' : ' + sig.join(' ; ') + '. Vérifiez ces lignes.';
        showMapping(file.name, rows, false); }
    } catch (err) { showErr(file.name + ' : fichier illisible. Vérifiez qu\'il s\'agit bien d\'un relevé PDF, CSV ou Excel.'); } }
  }
  $('#files').addEventListener('change', async e => { await handleFiles(Array.from(e.target.files)); e.target.value = ''; });
  /* Glisser-déposer (PC) : même chemin que « Choisir des fichiers » ; la page ne s'ouvre jamais sur le fichier */
  { const zone = $('#files').closest('section'); let depth = 0;
    const off = () => { depth = 0; zone.classList.remove('dropover'); };
    ['dragover', 'drop'].forEach(t => window.addEventListener(t, e => { if (KP.hasFileDrag(e.dataTransfer)) { e.preventDefault(); if (t === 'dragover' && !zone.contains(e.target)) e.dataTransfer.dropEffect = 'none'; } if (t === 'drop') off(); }));
    zone.addEventListener('dragenter', e => { if (!KP.hasFileDrag(e.dataTransfer)) return; depth++; zone.classList.add('dropover'); });
    zone.addEventListener('dragover', e => { if (KP.hasFileDrag(e.dataTransfer)) e.dataTransfer.dropEffect = 'copy'; });
    zone.addEventListener('dragleave', () => { if (--depth <= 0) off(); });
    zone.addEventListener('drop', e => { const f = KP.droppedFiles(e.dataTransfer); off(); if (f.length) { e.preventDefault(); e.stopPropagation(); handleFiles(f); } }); }
  /* ---------- PDF de relevé de compte (pdf.js local, rien n'est envoyé) ---------- */
  async function importPdf(file) {
    if (!window.pdfjsLib && window.KxLib) { $('#progress').textContent = 'Lecture du PDF…'; try { await KxLib.load('pdfjs'); } catch (e) {} } // v2.68 : chargé à la demande
    if (!window.pdfjsLib) return showErr('Lecture PDF indisponible, rechargez la page.');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
    $('#progress').textContent = 'Lecture du PDF…';
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    let lines = [];
    for (let i = 1; i <= doc.numPages; i++) { const c = await (await doc.getPage(i)).getTextContent(); lines = lines.concat(KP.itemsToLines(c.items)); }
    $('#progress').textContent = '';
    return importLines(file, lines);
  }
  /* v2.84 : lignes d'un relevé PDF, extraites du PDF ou relues depuis un fichier anonymisé (même traitement) */
  /* v2.97 : anonymisation automatique de ce qui est conservé : le nom du titulaire est retiré du nom de fichier mémorisé,
     et les lignes de texte gardées du relevé passent par l'anonymiseur (nom, adresse, IBAN, e-mail, téléphone…). Le calcul ne change pas. */
  const anonName = (name, holder) => { const w = String(holder || '').split(/[\s,]+/).filter(x => x.length >= 3).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return w.length ? String(name).replace(new RegExp(w.join('|'), 'gi'), 'nom') : String(name); };
  const anonKeep = (L, holder) => (window.KryptaxHelp && KryptaxHelp.anonymize ? KryptaxHelp.anonymize(L, holder).lines : L);
  async function importLines(file0, lines) {
    const holder0 = KP.holderFromLines(lines), head = lines.slice(0, 80), ah = anonKeep(head, holder0);
    const hw = head.filter((l, i) => ah[i] !== l && /^\[/.test(ah[i])).join(' ').replace(/[^A-Za-zÀ-ÿ'’ -]+/g, ' '); // mots des lignes masquées en tête (nom sans libellé, ville…)
    const file = { name: anonName(file0.name, holder0 + ' ' + hw) };
    { const B = KF.binancePdfRows && KF.binancePdfRows(lines); if (B) { showMapping(file.name, B, false); if (B.info.unread) showErr(file.name + ' : ' + B.info.unread + ' ligne(s) d’opération du PDF Binance non lue(s), à vérifier.', true); return; } } // v2.42 : relevé PDF Binance « Transaction History » = même lecture que le CSV
    { const un = uniqName(file.name); if (!un) return; file.name = un; }
    const r = KP.parsePdfLines(lines);
    if (!r.rows.length && !r.fiat.length && !r.rows2.length) return showErr(file.name + ' : aucune opération crypto trouvée dans ce PDF.' + (r.amb.length ? ' ' + r.amb.length + ' ligne(s) ambiguë(s) non importée(s) : ' + r.amb.map(a => a.why).join(' ; ') + '.' : ''));
    if (lines.some(l => /\brevolut\b/i.test(l))) { plats[file.name] = 'Revolut'; try { localStorage.setItem('kryptax.plats', JSON.stringify(plats)); } catch (e) {} }
    holders[file.name] = holder0; // en mémoire seulement (jamais enregistré, v2.71)
    const res = KP.importRows(r.rows, { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, KPF.importOpts('revolut-releve', { source: file.name }), uid);
    if (r.fiat.length) E.markStatementLegs(res.txs, r.fiat.join('\n')); // v2.65 : journal en devises du relevé -> preuve d'échange sans jambe fiat
    txs = txs.concat(res.txs);
    if (r.rows2.length) { // v2.33 : tableaux à date en tête (frais en colonne séparée : comptés comme pour un CSV ; heures lues en UTC comme le relevé connu)
      const r2 = KP.importRows(r.rows2.map(x => x.row), { asset: 0, type: 1, qty: 2, price: 3, eur: 4, fee: 5, date: 6 }, KPF.importOpts('revolut-tableaux', { source: file.name, cur: { '€': 'EUR', '$': 'USD', '£': 'GBP' }[r.rows2.cur] }), uid);
      txs = txs.concat(r2.txs); if (r2.bad.length) r.amb.push(...r2.bad.map((b, k) => ({ line: r.rows2[b].line, why: r2.why[k] })));
    }
    const nsw = E.detectSwaps(txs).length;
    if (r.amb.length) { lastAmb = lastAmb.filter(s => s.f !== file.name).concat(r.amb.filter(a => !a.kept).map(a => ({ f: file.name, t: String(a.line || '').slice(0, 90) + ' : ' + a.why }))); setTimeout(() => showErr(file.name + ' : ' + r.amb.length + ' ligne(s) à vérifier — ' + r.amb.map(a => a.why).filter((x, i, A) => A.indexOf(x) === i).join(' ; ') + '.', true), 0); }
    if (r.balances) { pdfBal = { closing: r.balances.closing, to: r.balances.to }; localStorage.setItem('kryptax.balances', JSON.stringify(pdfBal)); }
    if (r.fiat.length) { fiatText = (fiatText ? fiatText + '\n' : '') + anonKeep(r.fiat, holder0).join('\n'); localStorage.setItem('kryptax.fiat', fiatText); }
    save(); renderTx(); autoRun();
    let msg = res.txs.length + ' transactions lues dans le PDF' + (nsw ? ', ' + nsw + ' échanges crypto→crypto détectés' : '') + (r.fiat.length ? ', ' + r.fiat.length + ' lignes « Vente de / Achat de » des relevés en devises' : '') + '.';
    if (r.fiat.length) { const cc = E.crossCheck(txs, E.parseFiatSales(fiatText)); msg += ' Contre-vérification : ' + cc.confirmed.length + ' ventes confirmées, ' + (cc.swapButFiat.length + cc.sellNoFiat.length) + ' divergences (voir le tableau des échanges).'; }
    void msg; // plus d'alerte : on passe directement au calcul
  }
  let fiatText = localStorage.getItem('kryptax.fiat') || '';
  /* v2.65 : relevés importés avant v2.65 (sans marque) : marquage depuis les lignes « Vente de / Achat de » déjà conservées, sans réimport */
  try { const old = txs.filter(t => t.platform === 'Relevé' && t.stmtLedger == null); if (fiatText && old.length && E.markStatementLegs(old, fiatText)) { E.detectSwaps(txs); save(); } } catch (e) {}
  function showMapping(name0, rows, isXlsx) {
    const name = uniqName(anonName(name0, KP.holderFromRows(rows))); if (!name) return; // v2.97 : pas de nom du titulaire dans le nom de fichier conservé
    if (rows.length < 2) return showErr(name + ' : fichier vide.');
    const fmt = KF.detect(rows);
    if (fmt) {
      const res = KF.parse(rows, fmt, { source: name }, uid);
      if (!res.txs.length) return showErr(name + ' : ' + fmt.label + ' reconnu, mais aucune opération crypto lisible.');
      holders[name] = KP.holderFromRows(rows); txs = txs.concat(res.txs); E.detectSwaps(txs);
      save(); renderTx(); autoRun();
      if (res.tzNote) { holdInfo = name + ' : ' + res.tzNote + '.'; renderFiles(); } // v2.40 : fuseau fixe lu dans le fichier (ou absent : à vérifier)
      if (res.bad.length) showErr(res.bad.length + ' ligne' + (res.bad.length > 1 ? 's' : '') + ' de ' + name + ' non lue' + (res.bad.length > 1 ? 's' : '') + ' (type d’opération inconnu ou valeur manquante) : vérifiez ce fichier.');
      return;
    }
    { const sec = KP.sections(rows, KF.guessMap); // v2.33 : plusieurs tableaux dans un même fichier -> chaque tableau lu avec ses propres colonnes
      if (sec.length > 1 && sec.every(x => x.map.date != null && x.map.asset != null && x.map.qty != null && (x.map.eur != null || x.map.price != null))) {
        let all = [], bad = [];
        for (const x of sec) { const mp = Object.assign({}, x.map), o = { source: name, strict: true, head: x.head, line0: x.line0, xlsx: isXlsx, tz: 'UTC', platform: 'Relevé', cur: KF.headCur(x.head[mp.eur != null ? mp.eur : mp.price]) }; delete mp.cur; if (mp.fee != null) o.feeInKind = false;
          const res = KP.importRows(x.rows, mp, o, uid); if (res.fatal) return showErr(name + ' : fichier refusé, ' + res.fatal + '.'); all = all.concat(res.txs); if (res.bad.length) bad.push(KP.badSummary(res, x.line0)); }
        if (!all.length) return showErr(name + ' : aucune opération lisible. ' + bad.join(' '));
        holders[name] = KP.holderFromRows(rows); txs = txs.concat(all); E.detectSwaps(txs); save(); renderTx(); autoRun();
        if (bad.length) setTimeout(() => showErr(name + ' (' + sec.length + ' tableaux lus, heures en UTC) : ' + bad.join(' ') + ' Corrigez ces lignes ou saisissez-les à la main.'), 0);
        return;
      } }
    let hi0 = 0; { const hi = KF.headerRow(rows); if (hi > 0) { rows = rows.slice(hi); hi0 = hi; } }
    if (rows[0].some(h => /sent amount|received amount|montant envoy|montant re/i.test(h))) return showMapping2(name, rows);
    rows[0] = rows[0].map(x => E.fixText(String(x)));
    { const n = rows[0].length, sh = rows.slice(1).filter(r => r.slice(n).some(x => String(x).trim() !== '')).length;
      if (sh) return showErr(name + ' : colonnes décalées (' + sh + ' ligne' + (sh > 1 ? 's ont' : ' a') + ' plus de valeurs que d’en-têtes, souvent une virgule décimale dans un CSV séparé par des virgules). Exportez avec « ; » comme séparateur.'); }
    const head = rows[0], m = guessMap(head), box = document.createElement('div'); box.className = 'note';
    const sel = f => `<label>${LABELS[f]}<select data-f="${f}"><option value="">—</option>${head.map((h, i) => `<option value="${i}"${m[f] === i ? ' selected' : ''}>${esc(h)}</option>`).join('')}</select></label>`;
    box.innerHTML = `<b>${esc(name)}</b> — ${rows.length - 1} lignes. ${m.date == null || m.asset == null || m.qty == null ? '<span class="warn">Format non reconnu automatiquement : indiquez les colonnes ci-dessous.</span>' : 'Vérifiez les colonnes :'}
      <div class="grid">${Object.keys(FIELDS).map(sel).join('')}
      <label>Format des dates<select data-o="dmode"><option value="">Auto</option><option value="DMY">JJ/MM/AAAA</option><option value="MDY">MM/JJ/AAAA</option></select></label><label>Fuseau des heures <select data-o="tz"><option value="UTC">UTC (exports crypto)</option><option value="Paris">Heure de Paris</option></select></label>
      <label>Format des nombres<select data-o="nmode"><option value="">Auto</option><option value="FR">1 234,56</option><option value="EN">1,234.56</option></select></label>
      <label>Plateforme<input data-o="platform" value="Relevé"></label></div>
      ${isXlsx ? '<p class="warn">⚠️ Fichier .xlsx : la colonne Quantité est souvent tronquée (virgule perdue). Kryptax la reconstruit avec Valeur / Prix ou un cours historique, et marque les lignes douteuses. Privilégiez l’export CSV si possible.</p>' : ''}
      <div class="scroll"><table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.slice(1, 6).map(r => `<tr>${r.map(c => `<td>${esc(c instanceof Date ? c.toLocaleString('fr-FR') : E.fixText(c))}</td>`).join('')}</tr>`).join('')}</table></div>
      <button class="go">Importer ces lignes</button> <button class="ghost cancel">Annuler</button>`;
    $('#mapping').appendChild(box);
    box.querySelector('.cancel').onclick = () => box.remove();
    box.querySelector('.go').onclick = () => {
      const mp = {}; box.querySelectorAll('[data-f]').forEach(s => { if (s.value !== '') mp[s.dataset.f] = +s.value; });
      const o = {}; box.querySelectorAll('[data-o]').forEach(s => o[s.dataset.o] = s.value);
      if (mp.date == null || mp.asset == null || mp.qty == null) return alert('Format non reconnu : choisissez au moins les colonnes Date, Crypto et Quantité.');
      if (mp.eur == null && mp.price == null) return alert('Choisissez la colonne du montant en € (ou du prix) : sans elle, les achats et ventes seraient comptés à 0 €.');
      o.cur = mp.eur != null ? KF.headCur(head[mp.eur]) : mp.price != null ? KF.headCur(head[mp.price]) : 'EUR';
      o.xlsx = isXlsx; o.source = name; o.strict = true; o.head = head; o.line0 = hi0 + 2;
      if (mp.fee != null) o.feeInKind = false; // colonne de frais explicite (CSV/Excel) : frais comptés (ligne 214 à la vente, ajoutés au prix d'acquisition à l'achat). Sans colonne : règle du relevé inchangée.
      const res = KP.importRows(rows.slice(1), mp, o, uid);
      if (res.fatal) { box.remove(); return showErr(name + ' : fichier refusé, ' + res.fatal + '. Corrigez les colonnes puis réimportez.'); }
      if (!res.txs.length) { box.remove(); return showErr(name + ' : aucune opération lisible. ' + KP.badSummary(res, hi0 + 2)); }
      holders[name] = KP.holderFromRows(rows); txs = txs.concat(res.txs); const nsw = E.detectSwaps(txs).length;
      save(); box.remove(); renderTx(); autoRun();
      const sus = res.txs.filter(t => t.qtyStatus !== 'ok').length, usd = res.txs.filter(t => t.fxPending).length;
      if (res.bad.length) showErr(name + ' : ' + KP.badSummary(res, hi0 + 2) + ' Corrigez ces lignes ou saisissez-les à la main.');
    };
  }


  /* ---------- Export d'outil de suivi : une ligne = Envoyé + Reçu ---------- */
  const F2 = { date: ['date'], sa: ['sent amount', 'montant envoyé'], sc: ['sent currency', 'devise envoyée'], ra: ['received amount', 'montant reçu'], rc: ['received currency', 'devise reçue'], fa: ['fee amount', 'montant des frais'], fc: ['fee currency', 'devise des frais'], nw: ['net worth amount', 'net value', 'valeur nette', 'net worth'], nc: ['net worth currency', 'devise valeur'], label: ['label', 'tag', 'étiquette', 'type'], desc: ['description'] };
  const L2 = { date: 'Date', sa: 'Montant envoyé', sc: 'Devise envoyée', ra: 'Montant reçu', rc: 'Devise reçue', fa: 'Frais', fc: 'Devise des frais', nw: 'Valeur (€)', nc: 'Devise de la valeur', label: 'Label / type', desc: 'Description' };
  function showMapping2(name, rows) {
    const head = rows[0], h = head.map(x => x.trim().toLowerCase()), m = {};
    for (const f in F2) { const i = h.findIndex(x => F2[f].some(c => x === c || x.startsWith(c))); if (i > -1) m[f] = i; }
    const box = document.createElement('div'); box.className = 'note';
    box.innerHTML = `<b>${esc(name)}</b> — format « Envoyé / Reçu » (export d'outil de suivi) — ${rows.length - 1} lignes. Vérifiez les colonnes :
      <div class="grid">${Object.keys(F2).map(f => `<label>${L2[f]}<select data-f="${f}"><option value="">—</option>${head.map((x, i) => `<option value="${i}"${m[f] === i ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`).join('')}
      <label>Format des dates<select data-o="dmode"><option value="">Auto</option><option value="DMY">JJ/MM/AAAA</option><option value="MDY">MM/JJ/AAAA</option></select></label><label>Fuseau des heures <select data-o="tz"><option value="UTC">UTC (exports crypto)</option><option value="Paris">Heure de Paris</option></select></label>
      <label>Format des nombres<select data-o="nmode"><option value="">Auto</option><option value="FR">1 234,56</option><option value="EN">1,234.56</option></select></label>
      <label>Plateforme<input data-o="platform" value="Outil de suivi"></label>
      <label><span><input type="checkbox" data-o="prices" checked> Réutiliser les valeurs comme cours</span></label></div>
      <div class="scroll"><table><tr>${head.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${rows.slice(1, 6).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>
      <p class="hint">Achat = € envoyés → crypto reçue ; vente = crypto → € ; crypto → crypto = échange (2 lignes). Si vous importez déjà le relevé de cette plateforme, n'importez pas deux fois les mêmes opérations.</p>
      <button class="go">Importer ces lignes</button> <button class="ghost cancel">Annuler</button>`;
    $('#mapping').appendChild(box);
    box.querySelector('.cancel').onclick = () => box.remove();
    box.querySelector('.go').onclick = () => {
      const mp = {}; box.querySelectorAll('[data-f]').forEach(s => { if (s.value !== '') mp[s.dataset.f] = +s.value; });
      const o = {}; box.querySelectorAll('[data-o]').forEach(s => o[s.dataset.o] = s.type === 'checkbox' ? s.checked : s.value);
      if (mp.date == null || (mp.sa == null && mp.ra == null)) return alert('Il faut au minimum Date et Montant envoyé/reçu.');
      const FI = ['EUR', 'USD', 'GBP', 'CHF'];
      let n = 0, bad = 0, np = 0;
      rows.slice(1).forEach((r, i) => {
        const g = f => mp[f] == null ? '' : String(r[mp[f]] || '').trim();
        const date = E.parseDate(g('date'), o.dmode, o.tz); if (!isFinite(date)) { bad++; return; }
        const sa = Math.abs(E.parseNum(g('sa'), o.nmode)) || 0, sc = g('sc').toUpperCase(), ra = Math.abs(E.parseNum(g('ra'), o.nmode)) || 0, rc = g('rc').toUpperCase();
        let fee = Math.abs(E.parseNum(g('fa'), o.nmode)) || 0; const fc = g('fc').toUpperCase();
        const nwc = (g('nc') || 'EUR').toUpperCase(); let nw = Math.abs(E.parseNum(g('nw'), o.nmode)); if (nwc !== 'EUR') nw = NaN;
        const lab = g('label') + ' ' + g('desc'), base = { date, platform: o.platform, source: name, rawType: g('label') || undefined, fee: 0 };
        const sF = sa && FI.includes(sc), rF = ra && FI.includes(rc), sC = sa && sc && !sF, rC = ra && rc && !rF;
        let feeEur = fc === 'EUR' ? fee : 0, feeQty = 0;
        const push = t => { txs.push(Object.assign({ id: uid(), seq: i * 2 + (t.seq || 0) }, base, t)); n++; };
        if (sF && rC) { if (fc === rc) feeQty = fee; push({ type: 'BUY', asset: rc, qty: ra, eur: sc === 'EUR' ? sa : (nw || 0), fee: feeEur, feeQty }); }
        else if (sC && rF) { push({ type: /pay|achat|purchase/i.test(lab) ? 'PAY' : 'SELL', asset: sc, qty: sa, eur: rc === 'EUR' ? ra : (nw || 0), fee: feeEur }); }
        else if (sC && rC) { push({ type: 'EXCH_OUT', asset: sc, qty: sa, eur: nw || 0 }); push({ type: 'EXCH_IN', asset: rc, qty: ra, eur: nw || 0, seq: 1 }); }
        else if (rC) push({ type: E.guessType(g('label') || 'receive', g('desc')), asset: rc, qty: ra, eur: nw || 0 });
        else if (sC) { let ty = E.guessType(g('label') || 'send', g('desc')); if (ty === 'SELL' || ty === 'BUY') ty = 'PAY'; push({ type: ty, asset: sc, qty: sa, eur: nw || 0, fee: feeEur }); }
        else { bad++; return; }
        if (o.prices && nw > 0) {
          const c = rC ? [rc, ra] : sC ? [sc, sa] : null;
          if (c && c[1] > 0) { cache[c[0] + '|h' + Math.floor(date / 3600e3)] = nw / c[1]; np++; }
        }
      });
      saveCache(); save(); box.remove(); renderTx(); autoRun();
      if (bad) showErr(bad + ' lignes de ' + name + ' n\'ont pas pu être lues.');
    };
  }


  /* ---------- Tableau des transactions ---------- */
  /* Mobile : chaque cellule reçoit le libellé de sa colonne (data-l) pour l'affichage empilé en CSS. */
  function labelTables(root) {
    root.querySelectorAll('table:not(.form)').forEach(t => { const hr = t.querySelector('tr'); if (!hr || !hr.querySelector('th')) return; const L = [...hr.children].map(x => x.textContent.trim()); hr.classList.add('hdr');
      t.querySelectorAll('tr').forEach(r => { if (r === hr) return; [...r.children].forEach((td, i) => { if (L[i] && !td.dataset.l) td.dataset.l = L[i]; }); }); });
  }
  new MutationObserver(() => labelTables(document.body)).observe(document.body, { childList: true, subtree: true });
  let swOpen = false;
  function renderSwaps() {
    const d0 = $('#swdet'); if (d0) swOpen = d0.open;
    const el = $('#swaps'); if (!el) return;
    const byId = {}; txs.forEach(t => byId[t.id] = t);
    const outs = E.sortTx(txs).filter(t => (t.swapAuto && t.type === 'EXCH_OUT') || t.swapForce === 'taxable' && t.rawSwap === 'out');
    const chk = `<details><summary class="hint">Contre-vérifier avec le relevé en euros (optionnel)</summary><p class="hint">Collez les lignes du relevé de compte EUR/USD (ligne de type « … – Vente de GRASS », avec date et heure). Une vente vers des euros y apparaît ; un échange crypto→crypto non.</p><textarea id="fiattxt" rows="5" class="wfull">${esc(fiatText)}</textarea><button class="small" id="fiatgo">Vérifier</button><div id="fiatres"></div></details>`;
    const dsw = E.detectSwaps(txs), pend = dsw.pending || [], refd = dsw.refused || []; swPend = pend.concat(refd); // recalcul sans effet de bord (mêmes choix)
    const leg = t => `${num(t.qty)} ${esc(t.asset)} · ${eur(Math.abs(t.eur || t.valCur || 0))}${t.fee ? ' (frais ' + eur(Math.abs(t.fee)) + ')' : ''} · ${dt(t.date)} · ${esc(t.source || 'saisie')}`;
    el.hidden = !(pend.length || refd.length); // v2.65 : la liste à confirmer était masquée (écran simplifié) : impossible de choisir
    const nBulk = pend.filter(p => !p.multi).length;
    const pbox = pend.length ? `<div class="xbox xopen" id="swpend"><p class="xtitle">⚠️ ${pend.length} rapprochement${pend.length > 1 ? 's' : ''} vente / achat à confirmer</p>
      ${nBulk ? `<p><button class="btn small" id="swall" data-swall>Tout confirmer comme échanges (${nBulk})</button></p>` : ''}
      <p class="hint">Une vente et un achat d’une autre crypto proches dans le temps (≤ 5 s) et en valeur (±8 %) peuvent être un échange crypto→crypto (non imposable) <b>ou</b> une vente en euros suivie d’un achat (vente imposable). L’heure seule ne le prouve pas : vérifiez dans l’application de la plateforme. En attendant, le calcul les compte comme <b>vente + achat distincts</b> (provisoire) et l’export PDF est bloqué.<br>Échange : pas de cession, la crypto reçue entre au portefeuille sans augmenter le prix total d’acquisition (220). Vente + achat : cession imposable (213 = valeur de la vente) et l’achat s’ajoute au prix total d’acquisition (220), ce qui change aussi les cessions suivantes.</p>
      <ul class="xlist">${pend.map((p, i) => `<li data-swp="${i}"><span class="xwhat">Vendu : <b>${leg(p.out)}</b><br>Reçu : <b>${leg(p.in)}</b><br>Écart : ${(p.dt / 1000).toFixed(p.dt % 1000 ? 1 : 0)} s, valeur ${(p.gap * 100).toFixed(1)} %${p.multi ? ' · <b>plusieurs correspondances possibles</b> : choisissez au plus un échange par ligne' : ''}</span>
        <button class="small" data-swc="swap">Échange crypto→crypto</button> <button class="small ghost" data-swc="separate">Vente + achat distincts</button></li>`).join('')}</ul></div>` : '';
    const rbox = refd.length ? `<details class="hint"><summary>${refd.length} rapprochement${refd.length > 1 ? 's' : ''} refusé${refd.length > 1 ? 's' : ''} (vente + achat distincts)</summary><ul class="xlist">${refd.map((p, i) => `<li data-swp="${pend.length + i}"><span class="xwhat">${leg(p.out)} → ${leg(p.in)}</span> <button class="small ghost" data-swc="reset">Annuler ce choix</button></li>`).join('')}</ul></details>` : '';
    if (!outs.length) { el.innerHTML = pbox + rbox + (txs.length ? chk : ''); return; }
    const nAuto = outs.filter(t => t.swapAuto).length, nForced = outs.length - nAuto;
    el.innerHTML = pbox + rbox + `<p class="ok">🔁 ${nAuto} échange${nAuto > 1 ? 's' : ''} crypto→crypto (${outs.filter(t => t.swapProof).length} prouvé${outs.filter(t => t.swapProof).length > 1 ? 's' : ''} par identifiant d’ordre ou par le relevé, autres confirmés par vous), non imposable${nAuto > 1 ? 's' : ''}${nForced ? ` · ${nForced} forcé${nForced > 1 ? 's' : ''} imposable${nForced > 1 ? 's' : ''}` : ''}.</p>
      <details id="swdet"${swOpen ? ' open' : ''}><summary class="hint">Voir/corriger les échanges</summary>
      <p class="hint">Échanges prouvés (même identifiant d’ordre, ou relevé : même seconde, sans ligne « Vente de / Achat de » en euros) ou confirmés par vous. Si une ligne est fausse, forcez-la imposable.</p>
      <div class="scroll"><table><tr><th>Date</th><th>Vendu</th><th>Reçu</th><th class="n">Valeur</th><th>Traitement</th></tr>${outs.map(t => { const b = byId[t.swapWith || t.rawSwapWith]; return `<tr data-sw="${t.id}"><td>${dt(t.date)}</td><td>${num(t.qty)} ${esc(t.asset)}</td><td>${b ? num(b.qty) + ' ' + esc(b.asset) : '—'}</td><td class="n">${eur(t.eur || 0)}</td><td>${t.swapAuto ? (t.swapProof ? (t.swapProof === 'releve' ? 'Échange prouvé (relevé)' : 'Échange prouvé') : 'Échange confirmé') + ' (non imposable) <button class="small ghost" data-force>Forcer imposable</button>' : 'Vente imposable (forcée) <button class="small ghost" data-unforce>Rétablir échange</button>'}</td></tr>`; }).join('')}</table></div></details>` + chk;
  }
  /* Retraits sans dépôt correspondant : l'utilisateur choisit leur traitement avant l'export PDF */
  const XCH = [['own', 'Vers mon portefeuille non importé'], ['gift', 'Frais, perte ou don'], ['sale', 'Paiement ou vente oubliée'], ['ignore', 'Ignorer']];
  function renderXfers() {
    const el = $('#xfers'); if (!el) return;
    const L = E.sortTx(E.openSends(txs, true).concat(txs.filter(t => t.type === 'SEND' && t.xferWith && t.xferPick))), open = L.filter(t => !t.sendChoice && !t.xferWith).length, np = txs.filter(t => t.type === 'SEND' && t.xferWith).length;
    const rb = reconBox() + inBox();
    if (!L.length && !np && !rb) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = rb + (np ? `<p class="ok">↔️ ${np} transfert${np > 1 ? 's' : ''} entre vos comptes reconnu${np > 1 ? 's' : ''} (retrait + dépôt) : non imposable${np > 1 ? 's' : ''}.</p>` : '') + (L.length ? `<div class="xbox${open ? ' xopen' : ''}"><p class="xtitle">${open ? `⚠️ ${open} retrait${open > 1 ? 's' : ''} sans dépôt correspondant : que sont-ils devenus ?` : '✅ Retraits qualifiés'}</p>
      <p class="hint">Choisir avant l’export PDF. Portefeuille non importé : reste dans le portefeuille (212). Frais, perte ou don : sort sans être imposé. Paiement ou vente oubliée : cession imposable au cours du moment.</p>
      <ul class="xlist">${L.map(t => `<li data-xf="${esc(t.id)}"><span class="xwhat"><b>${num(t.qty)} ${esc(t.asset)}</b> · ${dt(t.date)}</span><select aria-label="Traitement du retrait de ${num(t.qty)} ${esc(t.asset)}"><option value="">— Choisir —</option>${E.xferCands(t, txs).slice(0, 5).map(r => `<option value="pick:${esc(r.id)}"${t.xferWith === r.id ? ' selected' : ''}>C’est le dépôt de ${num(r.qty)} ${esc(r.asset)} du ${dt(r.date)}</option>`).join('')}${XCH.map(([v, l]) => `<option value="${v}"${t.sendChoice === v ? ' selected' : ''}>${l}</option>`).join('')}</select></li>`).join('')}</ul></div>` : '');
  }
  /* v3.03 : dépôts sans retrait correspondant (plusieurs exchanges, un historique manquant) : signalés, jamais bloquants */
  function inBox() {
    const L = E.openReceives(txs); if (!L.length) return '';
    const s = L.length > 1 ? 's' : '';
    return `<div class="note warn" id="openrecv">⚠️ ${L.length} dépôt${s} de crypto sans retrait correspondant : ${L.slice(0, 5).map(t => num(t.qty) + ' ' + esc(t.asset) + ' (' + dt(t.date) + ')').join(', ')}${L.length > 5 ? '…' : ''}. Si cette crypto vient d’un autre exchange ou portefeuille à vous, importez aussi son historique : sinon son prix d’achat est compté 0 € et votre plus-value est surévaluée.</div>`;
  }
  /* Valeurs à confirmer (virgule perdue ambiguë, valeur manquante sans cours) : même principe que les retraits orphelins */
  function reconBox() {
    const L = txs.filter(t => t.reconPending && t.tab); if (!L.length) return '';
    const opt = t => { const R = t.reconPending, p = R.price; return (R.choices || []).map(q => `<option value="${q}">${num(q)} ${esc(t.asset)}${p ? ' (≈ ' + eur(q * p) + ')' : ''}</option>`).join(''); };
    return `<div class="xbox xopen" id="recons"><p class="xtitle">⚠️ ${L.length} valeur${L.length > 1 ? 's' : ''} à confirmer : la virgule ou la valeur manque dans le fichier, plusieurs hypothèses sont possibles.</p>
      <p class="hint">Choisir avant l’export PDF (comparez avec l’application de votre plateforme).</p>
      <ul class="xlist">${L.map(t => `<li data-rc="${esc(t.id)}"><span class="xwhat"><b>${esc(t.asset)}</b> · ${dt(t.date)}${t.line ? ' · ligne ' + t.line : ''} · ${esc(t.source || '')}${t.qtyRaw != null ? ' · lu « ' + esc(String(t.qtyRaw)) + ' »' : ''}</span>${(t.reconPending.choices || []).length ? `<select aria-label="Quantité de ${esc(t.asset)} du ${dt(t.date)}"><option value="">— Choisir —</option>${opt(t)}</select>` : `<label>Montant en € <input data-rce size="8"></label>`}</li>`).join('')}</ul></div>`;
  }
  $('#xfers') && $('#xfers').addEventListener('change', e => {
    const lr = e.target.closest('li[data-rc]');
    if (lr) { const t = txs.find(x => String(x.id) === lr.dataset.rc); const v = parseFloat(String(e.target.value).replace(',', '.')); if (!t || !(v >= 0)) return;
      const R = t.reconPending; if (e.target.hasAttribute('data-rce')) { t.eur = v; t.eurDone = 1; } else { t.qty = v; t.qtyManual = true; t.qtyStatus = 'confirmée'; }
      t.recon = (t.recon || []).filter(r => r.field !== R.field).concat({ field: R.field, raw: String(t.qtyRaw != null ? t.qtyRaw : '(vide)'), val: v, method: 'choisie par vous', conf: 'élevée' });
      delete t.reconPending; cancelAuto(); save(); dirty = true; window.__kxDone = false; renderTx(); pdfState(); return; }
    const li = e.target.closest('li[data-xf]'); if (!li) return; const t = txs.find(x => String(x.id) === li.dataset.xf); if (!t) return;
    delete t.xferPick; delete t.sendChoice; if (/^pick:/.test(e.target.value)) t.xferPick = e.target.value.slice(5); else if (e.target.value) t.sendChoice = e.target.value; E.detectSwaps(txs);
    cancelAuto(); save(); dirty = true; window.__kxDone = false; renderTx(); pdfState();
  });
  $('#swaps') && $('#swaps').addEventListener('click', e => {
    if (e.target.id === 'fiatgo') {
      fiatText = $('#fiattxt').value; localStorage.setItem('kryptax.fiat', fiatText); const f = E.parseFiatSales(fiatText), r = E.crossCheck(txs, f), L = (a, m) => a.length ? `<li>${m} (${a.length}) : ${a.map(x => esc((x.t ? x.t.asset + ' ' + dt(x.t.date) : x.asset + ' ' + dt(x.date)))).join(', ')}</li>` : '';
      $('#fiatres').innerHTML = `<p>${f.length} lignes « Vente de » lues. ${r.confirmed.length} ventes confirmées imposables.</p><ul>${L(r.swapButFiat, '⚠️ Détectées comme échange mais présentes dans le relevé € (à forcer imposable ?)')}${L(r.sellNoFiat, '⚠️ Ventes imposables absentes du relevé € (échange ?)')}${L(r.fiatNoSell, 'Lignes du relevé € sans vente correspondante')}</ul>`;
      save(); return;
    }
    { const li = e.target.closest('li[data-swp]'), v = e.target.dataset && e.target.dataset.swc; if (li && (v === 'swap' || v === 'separate' || v === 'reset')) { const p = swPend[+li.dataset.swp]; if (!p) return; if (v === 'reset') delete swapChoices[p.key]; else swapChoices[p.key] = v; saveSwapChoices(); E.detectSwaps(txs); cancelAuto(); save(); dirty = true; window.__kxDone = false; renderTx(); pdfState(); return; } }
    const tr = e.target.closest('tr[data-sw]'); if (!tr) return; const t = txs.find(x => x.id === tr.dataset.sw); if (!t) return;
    const b = txs.find(x => x.id === (t.swapWith || t.rawSwapWith));
    if (e.target.hasAttribute('data-force') && !t.swapProof) { const k = E.swapKey(t, b || {}); if (swapChoices[k] === 'swap') { swapChoices[k] = 'separate'; saveSwapChoices(); } E.detectSwaps(txs); cancelAuto(); save(); dirty = true; window.__kxDone = false; renderTx(); pdfState(); return; } // échange confirmé : retour à « distincts »
    if (e.target.hasAttribute('data-force')) { t.rawSwap = 'out'; t.rawSwapWith = t.swapWith; [t, b].forEach(x => { if (x) x.swapForce = 'taxable'; }); }
    else if (e.target.hasAttribute('data-unforce')) { [t, b].forEach(x => { if (x) delete x.swapForce; }); }
    else return;
    E.detectSwaps(txs); save(); renderTx();
  });
  // Import : on cumule les fichiers, le calcul ne part qu'avec « Valider mes imports »
  let dirty = false;
  function autoRun() {
    const old = txs.filter(t => t._in), fresh = txs.filter(t => !t._in); fresh.forEach(t => t._in = 1);
    const m = KP.mergeImport(old, fresh); txs = m.txs; E.detectSwaps(txs);
    cancelAuto(); save(); dirty = true; window.__kxDone = false; $('#results').innerHTML = ''; renderTx();
  }
  function renderFiles() {
    const L = KP.fileList(txs), box = $('#flist'); if (!box) return;
    for (const k in holders) if (!L.some(f => f.name === k)) { delete holders[k]; }
    const H = KP.checkHolders(holders, L.map(f => f.name)), hm = $('#holdmsg');
    if (hm) {
      const msg = H.status === 'conflict' ? `<div class="note warn">Ces relevés ne semblent pas appartenir à la même personne (${esc(H.a)} ≠ ${esc(H.b)}). Retirez le fichier concerné.</div>` : H.status === 'ok' ? `<div class="note ok">✅ Même titulaire sur les ${H.n} fichiers</div>` : '';
      hm.innerHTML = msg + (holdInfo ? `<div class="note ok">${esc(holdInfo)}</div>` : ''); hm.hidden = !hm.innerHTML;
    }
    box.innerHTML = L.map(f => `<li${H.bad.includes(f.name) ? ' class="badf"' : ''}><span>${H.bad.includes(f.name) ? '⚠️ ' : ''}${esc(f.name)}</span> <button class="small ghost" data-rmf="${esc(f.name)}" aria-label="Retirer ${esc(f.name)}">✕</button></li>`).join('');
    box.hidden = !L.length; $('#validate').disabled = !txs.length || !dirty || H.status === 'conflict';
  }
  $('#flist').addEventListener('click', e => { const n = e.target.dataset && e.target.dataset.rmf; if (n == null) return; txs = txs.filter(t => (t.source || 'Saisie manuelle') !== n); E.detectSwaps(txs); cancelAuto(); save(); dirty = !!txs.length; window.__kxDone = false; $('#results').innerHTML = ''; renderTx(); });
  $('#validate').onclick = () => { if (!txs.length || KP.checkHolders(holders, KP.fileList(txs).map(f => f.name)).status === 'conflict') return; holdInfo = ''; dirty = false; renderFiles(); $('#run').click(); };
  function renderTx() {
    renderSwaps(); renderXfers(); renderFiles();
    const all = E.sortTx(txs), sales = all.filter(E.isCess), s = showAll ? all : sales;
    $('#txcount').textContent = all.length ? '(' + all.length + ')' : '';
    $('#calc').hidden = !all.length; $('#txnote2').textContent = '';
    $('#txinfo').textContent = all.length ? (showAll ? `${all.length} transactions affichées (dont ${sales.length} ventes)` : `${sales.length} ventes affichées sur ${all.length} transactions`) : '';
    $('#txall').hidden = !all.length; $('#txall').textContent = showAll ? 'Afficher seulement les ventes' : 'Afficher toutes les transactions';
    renderBalances(); renderOpening();
    $('#txtable').innerHTML = s.length ? `<tr><th>Date</th><th>Type</th><th>Crypto</th><th class="n">Quantité</th><th class="n">Montant €</th><th class="n">Frais €</th><th>Plateforme</th><th></th></tr>` + s.map(t => `<tr data-id="${t.id}" class="${E.CHECK.includes(t.type) ? 'chk' : ''}">
      <td>${dt(t.date)}${t.example ? ' <span class="tag">exemple</span>' : ''}</td><td><select data-k="type">${typeOpts(t.type)}</select>${t.rawType ? `<br><span class="hint">${esc(t.rawType)}</span>` : ''}</td>
      <td><input data-k="asset" value="${esc(t.asset)}" size="6"></td><td class="n${t.qtyStatus && !['ok', 'corrigée'].includes(t.qtyStatus) && !t.qtyManual ? ' bad' : ''}"><input data-k="qty" value="${num(t.qty)}" size="10">${t.qtyStatus && t.qtyStatus !== 'ok' && !t.qtyManual ? `<br><span class="hint">qté ${esc(t.qtyStatus)}</span>` : ''}</td>
      <td class="n"><input data-k="eur" value="${num(t.eur)}" size="9">${t.cur ? `<br><span class="hint">${num(t.valCur)} ${t.cur}${t.fx ? ' × ' + num(t.fx) : ' (à convertir)'}</span>` : ''}</td><td class="n"><input data-k="fee" value="${num(t.fee)}" size="6"></td>
      <td>${esc(t.platform || '')}</td><td><button class="small danger" data-del>✕</button></td></tr>`).join('') : (all.length ? '<tr><td>Aucune vente (cession imposable). Cliquez « Afficher toutes les transactions ».</td></tr>' : '<tr><td>Aucune transaction. Importez un CSV ou chargez l’exemple.</td></tr>');
  }
  $('#txall').onclick = () => { showAll = !showAll; renderTx(); };
  /* ---------- Soldes de clôture du relevé PDF ---------- */
  function renderBalances() {
    const el = $('#balances'); if (!pdfBal || !txs.length) { el.innerHTML = ''; return; }
    const rows = E.checkBalances(E.statementTxs(txs), pdfBal.closing, pdfBal.to, opening), bad = rows.filter(b => !b.ok);
    el.innerHTML = `<details><summary>📊 Soldes de clôture : relevé PDF vs calculés — ${bad.length ? bad.length + ' écart(s)' : 'aucun écart ✓'}</summary>
      <p class="hint">Fin de période du relevé : ${isFinite(pdfBal.to) ? dt(pdfBal.to) : '?'}. Les petits écarts viennent des frais affichés arrondis ; un gros écart signale une opération manquante.</p>
      <div class="scroll"><table><tr><th>Actif</th><th class="n">Relevé</th><th class="n">Calculé</th><th class="n">Écart</th><th></th></tr>${rows.map(b => `<tr><td>${esc(b.asset)}</td><td class="n">${num(b.expected)}</td><td class="n">${num(b.computed)}</td><td class="n ${b.ok ? '' : 'neg'}">${b.ok ? '0' : num(b.diff)}</td><td>${b.ok ? '✓' : '⚠'}</td></tr>`).join('')}</table></div>
      ${bad.length ? '<button id="baladj" class="small">Ajouter des lignes d’ajustement pour aligner sur le relevé</button>' : ''}</details>`;
    const btn = $('#baladj'); if (btn) btn.onclick = () => { txs = txs.concat(E.balanceAdjustments(E.statementTxs(txs), pdfBal.closing, pdfBal.to, opening).map(t => Object.assign({ id: uid(), platform: 'Relevé', feeInKind: true }, t))); save(); renderTx(); };
  }
  /* ---------- État reporté au 31/12 ---------- */
  function renderOpening() {
    const el = $('#opening'), yrs = [...new Set(txs.map(t => E.parisYear(t.date)))].sort();
    el.innerHTML = `<details><summary>📅 Report d’une année sur l’autre (état au 31/12)</summary>
      ${opening ? `<p class="ok">État chargé au <b>${opening.date.split('-').reverse().join('/')}</b> : ${Object.keys(opening.holdings).length} actifs, ligne 220 = ${eur(opening.l220)}, ligne 221 = ${eur(opening.l221)}${opening.incomplete ? ' <span class="neg">(calcul de l’année précédente incomplet)</span>' : ''}. Les opérations jusqu’à cette date sont ignorées. <button id="opdel" class="small ghost">Retirer</button></p>`
        : '<p class="hint">Sans état reporté, il faut importer <b>tout l’historique</b> depuis votre premier achat de crypto : les lignes 220 et 221 cumulent toutes les années. Exportez l’état au 31/12 chaque année et réimportez-le l’année suivante.</p>'}
      <p>${yrs.map(y => `<button class="small" data-st="${y}">Exporter l’état au 31/12/${y}</button>`).join(' ')} <label class="btn small">Importer un état (.json)<input type="file" id="opfile" accept=".json,application/json" hidden></label></p>
      <p class="hint">Le fichier reste sur votre appareil (aucun envoi).</p></details>`;
    el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
      const st = E.stateAt(txs.map(t => Object.assign({}, t, { override212: manual['212@' + t.id] })), (a, ts) => priceFn(a, ts), +b.dataset.st, opening, { rewardCost: rwOn() });
      if (st.incomplete && !confirm('Des cessions de cette année sont incomplètes (cours manquants) : la ligne 221 sera fausse. Exporter quand même ?')) return;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st, null, 2)], { type: 'application/json' })); a.download = X.stateName(st.date, new Date()); a.click();
    });
    $('#opfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { opening = E.validateState(JSON.parse(await f.text())); localStorage.setItem('kryptax.opening', JSON.stringify(opening)); renderTx(); $('#results').innerHTML = ''; } catch (x) { alert('Import impossible : ' + x.message); } };
    const d = $('#opdel'); if (d) d.onclick = () => { opening = null; localStorage.removeItem('kryptax.opening'); renderTx(); $('#results').innerHTML = ''; };
  }
  $('#txtable').addEventListener('change', e => {
    const tr = e.target.closest('tr'), t = txs.find(x => x.id === tr.dataset.id), k = e.target.dataset.k; if (!t || !k) return;
    t[k] = k === 'type' ? e.target.value : k === 'asset' ? e.target.value.trim().toUpperCase() : Math.abs(E.parseNum(e.target.value)) || 0;
    if (k === 'qty') t.qtyManual = true; if (k === 'type') { t.typeManual = true; delete t.swapAuto; } if (k === 'eur' && t.cur) delete t.fxPending;
    if (k === 'type') E.detectSwaps(txs);
    save(); if (k === 'type' || k === 'qty') renderTx();
  });
  $('#txtable').addEventListener('click', e => { if (!e.target.hasAttribute('data-del')) return; cancelAuto(); txs = txs.filter(x => x.id !== e.target.closest('tr').dataset.id); save(); renderTx(); });
  $('#clearman').onclick = () => { if (confirm('Effacer les cours et montants saisis à la main ?')) { manual = {}; livePrice = null; save(); renderTx(); renderResults(); } };
  $('#reset').onclick = () => {
    if (!confirm('Tout réinitialiser ? Fichiers importés, transactions, saisies manuelles, résultats et cache de prix de ce navigateur seront effacés.')) return; cancelAuto();
    Object.keys(localStorage).filter(k => k.startsWith('kryptax.')).forEach(k => localStorage.removeItem(k));
    location.reload(); // la page revient à son état initial
  };
  $('#clear').onclick = () => { if (confirm('Effacer toutes les transactions et saisies de ce navigateur ?')) { cancelAuto(); txs = []; manual = {}; fiatText = ''; pdfBal = null; localStorage.removeItem('kryptax.fiat'); localStorage.removeItem('kryptax.balances'); swapChoices = {}; saveSwapChoices(); save(); renderTx(); $('#results').innerHTML = ''; } };

  /* ---------- Cours historiques ---------- */
  const HOUR = 3600e3;
  let livePrice = null;
  function priceFn(a, ts, txId) {
    if (manual[a + '@' + txId] != null) return manual[a + '@' + txId];
    if (manual[a] != null) return manual[a];
    if (!livePrice || livePrice.txs !== txs) { livePrice = KP.priceLookup(txs, cache, manual, { zeroIfUnknown: true }); livePrice.txs = txs; livePrice.suspect = [...new Set(txs.map(t => t.asset))].filter(x => cache[x + '|suspect']); } // même sans relancer : cache + cours observés ≈
    return livePrice(a, ts);
  }
  function renderDiag(src, fnr) {
    const rows = Object.entries(src.diag).map(([k, d]) => `<tr><td>${k}</td><td class="${d.fail ? 'neg' : 'pos'}">${d.fail ? (d.ok ? 'partiel' : 'échec') : 'OK'}</td><td class="num">${d.calls}</td><td>${d.last || ''}</td></tr>`).join('');
    const est = (fnr.failed || []).length + ((fnr.unvalued && fnr.unvalued.size) || 0);
    $('#diag').innerHTML = `<details><summary class="hint">Sources de prix : ${est ? est + ' actif' + (est > 1 ? 's' : '') + ' estimé' + (est > 1 ? 's' : '') + ' (≈)' : 'tous les cours trouvés'}</summary><table><tr><th>Source</th><th>État</th><th>Appels</th></tr>${Object.entries(src.diag).map(([k, d]) => `<tr><td>${esc(k)}</td><td>${d.ok ? 'OK' : '—'}</td><td class="num">${d.calls}</td></tr>`).join('')}</table>` +
      (src.assetDiag && Object.keys(src.assetDiag).length ? `<p class="hint">${Object.entries(src.assetDiag).map(([a, l]) => { const ok = l.find(x => / : OK$/.test(x)); return `<b>${esc(a)}</b> : ${ok ? esc(ok.replace(/ : OK$/, '')) : '≈ relevés'}`; }).join(' · ')}</p>` : '') + '</details>';
  }
  let runCtl = null, scopedYear = null;
  /* Périmètre des cours : cessions jusqu'à la fin de l'année choisie (ou de la dernière année avec cessions) ; une année plus récente relance le calcul. */
  function scopeUntil() {
    const now = E.parisYear(Date.now()), ys = txs.filter(E.isCess).map(t => E.parisYear(t.date)).filter(y => y <= now);
    scopedYear = fyear || (ys.length ? Math.max(...ys) : now); return E.fromParis(scopedYear + 1, 0, 1); // 1er janvier, heure de Paris
  }
  function binSymsCached() { try { const o = JSON.parse(localStorage.getItem('kryptax.binsyms') || 'null'); return o && Date.now() - o.t < 864e5 && o.L.length > 50 ? new Set(o.L) : null; } catch (e) { return null; } } // liste publique des paires Binance (non sensible), 24 h
  /* Relance automatique tant qu'un cours n'est qu'estimé (≈) ou absent : 1 s après la fin du calcul, plafond AUTO_MAX, backoff léger après la 5e. */
  const RETRY_DELAY_MS = 1000, AUTO_MAX = 10;
  let autoTry = 0, autoTimer = null, autoTick = null, autoFire = false;
  const retryDelay = k => k <= 5 ? RETRY_DELAY_MS : RETRY_DELAY_MS * Math.min(2 ** (k - 5), 10);
  function autoInd(on) { const i = $('#autoind'); if (i) i.hidden = !on; }
  function cancelAuto() { clearTimeout(autoTimer); clearInterval(autoTick); autoTimer = autoTick = null; autoTry = 0; autoInd(false); const p = $('#progress'); if (p && /dans \d+ s…$/.test(p.textContent)) p.textContent = ''; }
  function scheduleAuto(failed) {
    clearTimeout(autoTimer); clearInterval(autoTick); autoTimer = autoTick = null;
    const p = $('#progress'), est = [...lastEst].filter(x => x !== '*');
    if (failed || !lastEst.size) { autoInd(false); autoTry = 0; return; }
    const names = est.length ? ' pour ' + est.map(esc).join(', ') : '';
    if (autoTry >= AUTO_MAX) { p.textContent = `Cours toujours estimé (≈)${names} après ${AUTO_MAX} tentatives automatiques : saisissez le cours ou touchez « Relancer » plus tard.`; p.className = 'warn'; autoInd(false); autoTry = 0; return; }
    autoTry++; const k = autoTry, at = Date.now() + retryDelay(k);
    est.forEach(a => { delete cache[a + '|none']; }); // « aucune source » : on redemande
    autoInd(true); // relance discrète : petit indicateur dans les résultats, sans barre ni compte à rebours
    autoTimer = setTimeout(() => { clearInterval(autoTick); autoTimer = autoTick = null; if (runCtl) return; autoFire = true; $('#run').click(); }, retryDelay(k));
  }
  /* Barre = progression réelle pondérée : taux de change 0–5 %, cours à la minute 5–70 %, cours horaires 70–90 %, calcul et affichage 90–100 %.
     Une relance (étape déjà passée) répartit le reste entre la valeur atteinte et 90 % : jamais de recul, jamais d'avance sur le réel. */
  /* Barre = progression réelle : lecture 0–25 %, récupération des cours 25–90 % (chaque réponse fait avancer, total révisé sans recul), génération 90–100 %.
     Entre deux réponses, la barre glisse doucement vers la réponse suivante sans jamais l’atteindre (pas de plateau, pas d’avance sur le réel). */
  const SEG = { lecture: [0, 25], cours: [25, 90], fin: [90, 100] };
  const PLABEL = v => v < 25 ? 'Lecture de vos fichiers…' : v < 90 ? 'Récupération des cours…' : 'Génération du formulaire 2086…';
  // Popup de fin de calcul réussi (une fois par calcul) : ✓, titre, bouton vers « 2. Résultat et export »
  let doneShown = false;
  function showDone() {
    if (window.KxAd && KxAd.isOpen()) { KxAd.after(showDone); return; } // v2.79 : la fenêtre « formulaire généré » attend la fin de l'annonce
    const d = $('#donepop'); if (!d || d.open || doneShown) return;
    doneShown = true; d.showModal(); $('#donego').focus();
  }
  { const d = $('#donepop');
    if (d) {
      const close = () => { if (d.open) d.close(); };
      $('#donego').addEventListener('click', () => { // même parcours que « Voir le PDF » : aperçu direct
        close(); const b = currentBlockers(), btn = $('#pdfx');
        if (btn && !b.length && !runCtl) { btn.click(); return; }
        if (btn && b.length) pdfRefused(b);
        const m = $('#pdfmsg'), t = (m && !m.hidden) ? m : $('#results');
        if (m && !b.length) { m.textContent = 'Votre PDF n’est pas encore prêt : mise à jour des cours en cours, réessayez dans un instant.'; m.hidden = false; }
        if (t) { const rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; t.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' }); }
      });
      $('#doneclose').addEventListener('click', close);
      d.addEventListener('click', e => { if (e.target === d) close(); });
    }
  }
  /* Laisse l'interface peindre la barre avant un gros calcul synchrone (une image + tâche suivante) */
  const breathe = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  function progBar() {
    const w = $('#barwrap'), b = $('#bar'), f = $('#barfill'); let val = 0, lab = '', live = false, cap = 0, slow = false, timer = null, ph = '', lo = 0, d0 = 0, lastT = 0, tgt = 0, ts = 0, raf = 0, hold = false;
    const READ_MIN_MS = 2000; /* « Lecture de vos fichiers… » reste affichée au moins 2 s (montée fluide 0 → 25 %), seule phase avec une durée minimale */
    const paint = () => { f.style.transform = 'scaleX(' + (val / 100).toFixed(4) + ')'; b.setAttribute('aria-valuenow', String(Math.floor(val))); const t = PLABEL(val), pg = $('#progress'); if (live && (t !== lab || !pg.textContent) && !/^Nouvelle/.test(pg.textContent)) { lab = t; pg.textContent = t; pg.className = ''; } };
    const raw = v => { if (v > val) { val = Math.min(100, v); paint(); } };
    const rmo = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    /* Animation requestAnimationFrame : la valeur affichée rattrape la valeur réelle (tgt) par interpolation exponentielle, sans jamais reculer.
       Entre deux réponses, glissement asymptotique lent vers ceil (= position de la prochaine réponse attendue) : jamais atteint, donc jamais d'avance sur le réel, mais pas de blocage visible. */
    const CATCH_MS = 160, CREEP_MS = 1400, FIN_MS = 400; let ceil = 0, lastF = 0, fin0 = 0, finV = 0; /* fin : glissement de FIN_MS vers 100 %, sans saut */
    const tick = now => { raf = 0; const dt = lastF ? Math.min(100, now - lastF) : 16; lastF = now;
      const el = Date.now() - ts; if (hold && el >= READ_MIN_MS) hold = false;
      const lim = hold ? Math.min(25, rmo() ? 25 : 25 * el / READ_MIN_MS) : 100; /* lecture : au moins 2 s, jamais avant */
      let v = val; if (rmo()) v = Math.max(v, tgt); else {
        if (tgt > v) v += Math.max(0.05, (tgt - v) * (1 - Math.exp(-dt / CATCH_MS)));
        if (v > tgt) v = Math.max(val, tgt);
        if (ceil > v && v >= tgt - 0.5) v = Math.max(v, v + (ceil - v) * (1 - Math.exp(-dt / CREEP_MS))); }
      if (fin0) { const k = Math.min(1, (now - fin0) / FIN_MS); v = Math.max(val, finV + (100 - finV) * (1 - Math.pow(1 - k, 3))); if (k >= 1) v = 100; }
      raw(Math.min(v, fin0 ? 100 : lim)); if (fin0 && val >= 100) live = false; if (live && val < 100) raf = requestAnimationFrame(tick); };
    const set = (v, c) => { if (v > tgt) tgt = Math.min(100, v); ceil = Math.max(tgt, Math.min(100, c == null ? tgt : c)); if (!raf && live) { lastF = 0; raf = requestAnimationFrame(tick); } else if (!live) raw(tgt); };
    return {
      start(quiet) { val = 0; tgt = 0; ceil = 0; lastF = 0; fin0 = 0; ts = Date.now(); hold = !quiet; if (raf) { cancelAnimationFrame(raf); raf = 0; } slow = false; lab = ''; live = !quiet; cap = 0; ph = ''; w.classList.remove('done'); if (!quiet) w.hidden = false; paint(); clearInterval(timer); },
      unit(name, n, tot) {
        const sg = SEG[name]; if (!sg || val >= sg[1]) return;
        if (name !== ph) { ph = name; lo = Math.max(val, sg[0]); d0 = 0; lastT = tot; set(lo); }
        if (!tot) return;
        if (tot !== lastT) { lo = val; d0 = Math.min(n, tot); lastT = tot; } /* total révisé : la part restante est répartie à partir d’ici */
        const span = Math.max(1, tot - d0), pos = k => lo + (sg[1] - lo) * Math.max(0, k - d0) / span;
        set(pos(n), Math.min(sg[1] - 0.5, pos(Math.min(tot, n + 1)))); /* réel = unités terminées ; plafond du glissement = prochaine réponse */
      },
      step() {},
      at(v) { set(v, v >= 90 ? 98 : v); }, /* génération : glissement asymptotique vers 98 %, jamais figé */
      end(ok) { clearInterval(timer); if (!ok) { live = false; hold = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } w.hidden = true; return; }
        const fin = () => { fin0 = performance.now(); finV = val; tgt = ceil = 100; if (rmo()) { raw(100); live = false; } else if (!raf) { lastF = 0; raf = requestAnimationFrame(tick); } w.classList.add('done'); timer = setTimeout(() => { live = false; raw(100); w.hidden = true; }, FIN_MS + 600); };
        const rest = hold ? READ_MIN_MS - (Date.now() - ts) : 0; if (rest > 0) { set(100); }; if (rest > 0) timer = setTimeout(fin, rest); else fin(); } /* 100 % dès que le formulaire est prêt, sans animation d’attente */
    };
  }
  $('#run').onclick = async () => {
    if (autoFire) autoFire = false; else cancelAuto(); clearTimeout(autoTimer); clearInterval(autoTick);
    $('#run').disabled = true; $('#run').hidden = true; $('#diag').hidden = true; const quiet = autoTry > 0; $('#cancel').hidden = quiet; runCtl = new AbortController(); pdfState(); let failed = false;
    const bar = progBar(), t0 = Date.now(); bar.start(quiet); if (!autoTry) doneShown = false; /* relances auto = même calcul */
    const show = (step, n, tot) => { if (/^Nouvelle/.test($('#progress').textContent)) $('#progress').textContent = ''; bar.step(step, n, tot); };
    let src;
    try {
      const persist = () => saveCache(), sig = runCtl.signal;
      const span = txs.reduce((r, t) => { const d = +t.date; return d > 0 ? [Math.min(r[0], d), Math.max(r[1], d)] : r; }, [Infinity, 0]); if (!(span[1] > 0)) span[0] = span[1] = undefined; /* $→€ : une seule série EURUSDT couvrant toutes les dates (évite des séries $ tronquées puis complétées source par source) */
      livePrice = await KP.prepareRetry(txs, k => (src = KP.makeSources((u, o) => fetch(u, o), { signal: sig, rotate: k, from: span[0], to: span[1], binSyms: binSymsCached(), onBinSyms: L => { try { localStorage.setItem('kryptax.binsyms', JSON.stringify({ t: Date.now(), L })); } catch (e) {} } })), cache, show, { signal: sig, onUnit: (p, n, t) => bar.unit(p, n, t), concurrency: 4, onSave: persist, manual, until: scopeUntil(), maxTries: 0, // les reprises sont gérées par scheduleAuto (1 s)
       
        onRetry: (k, max, f) => { if (quiet) return; $('#progress').textContent = `Nouvelle tentative… (${k}/${max}, ${f.length} cours manquant${f.length > 1 ? 's' : ''})`; $('#progress').className = 'hint'; } });
      bar.at(90); await breathe(); livePrice.txs = txs; renderDiag(src, livePrice); bar.at(92); await breathe();
      persist(); save(); bar.at(94); await breathe(); renderTx(); bar.at(96); await breathe();
      const st = src.stats;
      $('#progress').dataset.full = `Calcul terminé en ${Math.round((Date.now() - t0) / 1000)} s (${st.calls} requêtes${st.fails ? ', ' + st.fails + ' échecs réseau' : ''}${livePrice.failed.length ? ', ' + livePrice.failed.length + ' actifs sans source joignable → cours observé ≈' : ''}).`;
    } catch (e) {
      try { saveCache(); } catch (x) {}
      if (src) renderDiag(src, { failed: [], fxMissing: txs.filter(t => t.fxPending).length });
      failed = true; $('#progress').textContent = /Annul/.test(e.message) ? 'Calcul annulé.' : 'Le calcul n\'a pas pu aboutir (connexion ?). Relancez.'; $('#progress').className = 'warn';
    }
    if (!failed) $('#progress').textContent = '';
    $('#run').disabled = false; $('#run').hidden = !failed; $('#diag').hidden = true; window.__kxDone = true; $('#cancel').hidden = true; runCtl = null; bar.at(98); await breathe(); renderResults(); bar.end(!failed); scheduleAuto(failed); if (!failed) showDone(); if (!failed && window.KxLib) KxLib.load('jspdf').catch(() => {}); /* v2.68 : générateur PDF préchargé pendant la lecture du résultat */
  };
  $('#cancel').onclick = () => { cancelAuto(); if (runCtl) runCtl.abort(); };
  /* v2.65 : « Tout confirmer comme échanges » (liste d'import ou bandeau du résultat), avec confirmation ; les correspondances multiples restent à choisir une par une */
  function confirmAllSwaps() {
    const P = (E.detectSwaps(txs).pending || []).filter(p => !p.multi); if (!P.length) return false;
    if (!confirm(`Confirmer ${P.length} rapprochement${P.length > 1 ? 's' : ''} comme échange${P.length > 1 ? 's' : ''} crypto→crypto (non imposable${P.length > 1 ? 's' : ''}) ?\n\nÀ faire seulement si, dans l’application de la plateforme, ces opérations sont bien des conversions d’une crypto vers une autre, sans passage par les euros. Vous pourrez annuler un échange ensuite (« Forcer imposable »).`)) return false;
    P.forEach(p => { swapChoices[p.key] = 'swap'; }); saveSwapChoices(); E.detectSwaps(txs); cancelAuto(); save(); dirty = true; window.__kxDone = false; renderTx(); pdfState();
    if ($('#validate') && !$('#validate').disabled) $('#validate').click(); return true;
  }
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('[data-swall]')) { e.preventDefault(); confirmAllSwaps(); } });

  /* ---------- Résultats 2086 ---------- */
  const ROWS = [
    ['211', 'Date de la cession (heure de Paris)', c => dt(c.l211), ''],
    ['212', 'Valeur globale du portefeuille au moment de la cession', c => eur(c.l212), 'Σ quantités détenues × cours, tous portefeuilles'],
    ['213', 'Prix de cession', c => eur(c.l213), ''], ['214', 'Frais de cession', c => eur(c.l214), ''],
    ['215', 'Prix de cession net des frais', c => eur(c.l215), '213 − 214'], ['216', 'Soulte reçue ou versée', c => eur(c.l216), ''],
    ['217', 'Prix de cession net des soultes', c => eur(c.l217), '213 − 216'], ['218', 'Prix de cession net des frais et soultes', c => eur(c.l218), '213 − 214 − 216'],
    ['220', 'Prix total d’acquisition', c => eur(c.l220), 'Σ achats en € (frais inclus) depuis le début'],
    ['221', 'Fractions de capital initial', c => eur(c.l221), 'Σ des [223 × 217 / 212] des cessions antérieures'],
    ['222', 'Soultes reçues lors d’échanges antérieurs', c => eur(c.l222), ''], ['223', 'Prix total d’acquisition net', c => eur(c.l223), '220 − 221 − 222'],
    ['224', 'Plus-value ou moins-value', c => c.l224 == null ? '<b class="warn">à renseigner</b>' : '<b class="' + (c.l224 >= 0 ? 'pos' : 'neg') + '">' + (c.l224 >= 0 ? '+' : '') + eur(c.l224) + '</b>', '218 − [223 × (217 / 212)]']
  ];
  let lastS = {};
  const sgn = v => (v >= 0 ? '+' : '') + eur(v);
  function summaryRows(S) { // [section, libellé, valeur texte, valeur numérique]
    const R = [], add = (sec, l, v, n) => R.push([sec, l, v, n]);
    add('Plus-values', 'Gains', eur(S.gains), S.gains); add('Plus-values', 'Pertes', eur(S.losses), S.losses);
    add('Plus-values', 'Plus-value nette' + (S.incomplete ? ' (incomplet)' : ''), sgn(S.net), S.net);
    add('Cessions', 'Nombre de cessions imposables', String(S.nCessions), S.nCessions); add('Cessions', 'Produit total des cessions (213)', eur(S.produit), S.produit);
    add('Cessions', 'Prix d’acquisition des actifs cédés (fractions 220)', eur(S.acquisition), S.acquisition);
    add('Frais', 'Frais en nature', eur(S.fees.inKind), S.fees.inKind); add('Frais', 'Frais explicites', eur(S.fees.explicit), S.fees.explicit); add('Frais', 'Frais totaux', eur(S.fees.total), S.fees.total);
    for (const g of Object.values(S.income)) add('Revenus (income)', `${g.label} (${g.n})`, (g.est ? '≈ ' : '') + eur(g.eur), g.eur);
    add('Revenus (income)', 'Total revenus' + (S.incomeUnknown.length ? ` (${S.incomeUnknown.length} sans cours)` : ''), eur(S.incomeTotal), S.incomeTotal);
    add('Sorties (outcome)', `Ventes vers euros (${S.outcome.SELL.n})`, eur(S.outcome.SELL.eur), S.outcome.SELL.eur);
    if (S.outcome.PAY.n) add('Sorties (outcome)', `Paiements en crypto (${S.outcome.PAY.n})`, eur(S.outcome.PAY.eur), S.outcome.PAY.eur);
    if (S.outcome.SEND.n) add('Sorties (outcome)', `Transferts sortants (${S.outcome.SEND.n})`, eur(S.outcome.SEND.eur) + (S.outcome.SEND.unknown ? ` + ${S.outcome.SEND.unknown} sans cours` : ''), S.outcome.SEND.eur);
    for (const c of S.closing) add(`Soldes au ${new Date(S.closingDate).toLocaleDateString('fr-FR')}`, `${num(c.qty)} ${c.asset}`, c.eur == null ? 'cours inconnu' : (c.est ? '≈ ' : '') + eur(c.eur), c.eur);
    add(`Soldes au ${new Date(S.closingDate).toLocaleDateString('fr-FR')}`, 'Valeur totale', eur(S.closingTotal), S.closingTotal);
    return R;
  }
  function summaryHtml(S) {
    const R = summaryRows(S); let h = '<div class="summary"><h4>Synthèse ' + S.year + '</h4>', sec = '';
    for (const [s, l, v] of R) { if (s !== sec) { h += (sec ? '</dl>' : '') + `<h5>${esc(s)}</h5><dl>`; sec = s; } h += `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`; }
    h += '</dl>';
    if (S.estimated || Object.values(S.income).some(g => g.est) || S.closing.some(c => c.est)) h += '<p class="hint">≈ cours estimé (tiré de vos relevés, à vérifier).</p>';
    if (S.incomeUnknown.length) h += `<p class="hint">Revenus sans cours connu : ${[...new Set(S.incomeUnknown)].map(esc).join(', ')} (non valorisés).</p>`;
    return h + '</div>';
  }
  function renderResults() {
    const out = computeWithPrices(); const Y = E.byYear(out);
    let h = '';
    if (!out.cessions.length) h += '<p>Aucune cession imposable (vente contre € ou paiement en crypto).</p>';
    for (const y of Object.values(Y).sort((a, b) => b.year - a.year)) {
      const S = E.summary(txs, out, (a, ts) => priceFn(a, ts), y.year, opening, (a, ts) => !!(livePrice && livePrice.approx && livePrice.approx.has(a + '|' + ts))); lastS[y.year] = S;
      h += `<h3>Année ${y.year} — déclaration ${y.year + 1}</h3>` + summaryHtml(S) + `<h4>Détail par cession</h4><div class="cards">${y.cessions.map((c, i) => `<div class="card${c.status !== 'ok' ? ' badc' : ''}"><h4>Cession ${i + 1} · ${num(c.qty)} ${esc(c.asset)}</h4><dl>${ROWS.map(([l, lab, f]) => `<dt><b>${l}</b> ${lab}</dt><dd>${f(c)}</dd>`).join('')}</dl></div>`).join('')}</div><div class="scroll formwrap"><table class="form"><tr><th>Ligne</th><th></th>${y.cessions.map((c, i) => `<th class="n">Cession ${i + 1}<br><span class="hint">${num(c.qty)} ${esc(c.asset)}</span></th>`).join('')}<th>Formule</th></tr>`;
      for (const [l, lab, f, fo] of ROWS) h += `<tr><td>${l}</td><td>${lab}</td>${y.cessions.map(c => `<td class="n${c.status !== 'ok' && (l === '212' || l === '224') ? ' bad' : ''}">${f(c)}</td>`).join('')}<td class="formula">${fo}</td></tr>`;
      h += '</table></div>';
      for (const c of y.cessions.filter(c => c.status !== 'ok')) {
        if (!c.missing.length) { h += `<div class="note warn">Cession du ${dt(c.date)} : calcul suspendu, une cession antérieure est incomplète (la ligne 221 en dépend).</div>`; continue; }
        h += `<div class="note warn">Cession du ${dt(c.date)} : cours introuvable pour ${c.missing.map(esc).join(', ')}. Renseignez le cours unitaire en € à ce moment : ${c.missing.map(a => `<label>${esc(a)} <input size="8" data-man="${esc(a)}@${c.tx.id}"></label>`).join(' ')} (0 si valeur négligeable) ou la valeur globale (ligne 212) : <input size="10" data-o212="${c.tx.id}"></div>`;
      }
      const ap = (a, c, d) => !(d && d.implied) && livePrice && livePrice.approx && livePrice.approx.has(a + '|' + c.date) ? '≈' : '';
      h += `<details><summary class="hint">Détail de la ligne 212 (≈ = cours tiré de vos relevés à ±30 jours, à vérifier)</summary><p class="hint">${y.cessions.map((c, i) => 'C' + (i + 1) + ' = ' + c.detail212.map(d => d.qty != null ? `${num(d.qty)} ${esc(d.asset)} × ${ap(d.asset, c, d)}${eur(d.price)}` : esc(d.asset)).join(' + ') + (SHOW_PREC && c.detail212.length ? ` <span class="prec">(${esc(KP.precLabel(KP.cessionPrec(livePrice, c)))})</span>` : '')).join(' ;<br>')}</p></details>`;
      h += `<p>Ligne 51 — total des prix de cession (218) : <b>${eur(y.total218)}</b>${y.exonere ? ' → <b>≤ 305 € : cessions exonérées</b>, pas d’autres lignes à remplir.' : ''}</p>`;
      h += `<p class="total">Ligne 52 — total des plus et moins-values : ${y.incomplete ? '<span class="warn">incomplet (cours à renseigner)</span>' : '<span class="' + (y.total224 >= 0 ? 'pos' : 'neg') + '">' + (y.total224 >= 0 ? '+' : '') + eur(y.total224) + '</span>'}</p>`;
      if (!y.incomplete && !y.exonere) h += `<div class="note">À reporter sur la <b>2042-C</b> : ${y.total224 >= 0 ? `case <b>3AN</b> = ${eur(Math.round(y.total224))}` : `case <b>3BN</b> = ${eur(Math.round(-y.total224))}`}.<br>Indicatif : impôt de 12,8 % → environ ${eur(Math.max(0, y.total224) * 0.128)}. Les prélèvements sociaux s’ajoutent à l’impôt (${window.KryptaxExport.frRate(y.year).detail}). Taux à vérifier sur impots.gouv.fr. Option barème progressif : case 3CN.</div>`;
    }
    const unv = livePrice && livePrice.unvalued ? [...livePrice.unvalued].filter(x => manual[x] == null && !rewardOnly(x)) : [];
    if (unv.length) h += `<div class="note warn">Aucun cours trouvé pour ${unv.map(esc).join(', ')} : compté 0 € dans la ligne 212 (≈, à vérifier). Cours unitaire en € si vous le connaissez : ${unv.map(x => `<label>${esc(x)} <input size="8" data-man="${esc(x)}"></label>`).join(' ')} — ou relancez le calcul plus tard.</div>`;
    h += `<div class="note">🌍 Compte ou plateforme à l’étranger : déclarez chaque compte d’actifs numériques sur le formulaire <b>3916-bis</b> (même sans cession), et les comptes bancaires étrangers sur le 3916.</div>`;
    { const R = KP.reconList(txs); if (R.length) h += `<details class="note" id="reconlist"><summary class="warn">🔧 ${R.length} valeur${R.length > 1 ? 's' : ''} reconstruite${R.length > 1 ? 's' : ''} ou devinée${R.length > 1 ? 's' : ''} (virgule perdue, valeur absente)</summary><div class="scroll"><table><tr><th>Fichier · ligne</th><th>Crypto</th><th>Champ</th><th>Valeur d’origine</th><th>Valeur retenue</th><th>Méthode</th><th>Confiance</th></tr>${R.map(r => `<tr${r.pending ? ' class="bad"' : ''}><td>${esc(r.source || '')}${r.line ? ' · ' + r.line : ''}</td><td>${esc(r.asset)}</td><td>${esc(r.field)}</td><td>${esc(r.raw)}</td><td class="n">${r.field === 'quantité' ? num(r.val) : eur(r.val)}</td><td>${esc(r.method)}</td><td>${r.pending ? 'à confirmer' : esc(r.conf)}</td></tr>`).join('')}</table></div></details>`; }
    const W = out.warnings; if (W.length) h += `<details><summary class="warn">⚠️ ${W.length} point(s) à vérifier</summary><ul>${W.map(w => `<li>${dt(w.t.date)} ${esc(w.t.asset)} : ${esc(w.msg)}</li>`).join('')}</ul><p class="hint">Staking, airdrops, intérêts : leur fiscalité est discutée (revenus BNC/BIC à la réception, ou acquisition à 0 € imposée seulement à la cession). Kryptax ne tranche pas : ils sont comptés dans les quantités avec un coût d’acquisition de 0 €. Renseignez-vous ou demandez à un professionnel.</p></details>`;
    const exportsHtml = '<p class="exports"><button id="pdfx" class="btn">Voir le PDF</button> <button id="print" class="ghost" hidden>Imprimer</button></p><p id="pdfmsg" class="note warn pdfmsg" role="status" aria-live="polite" hidden></p>';
    /* v2.96 : « ancien investisseur » — seulement s'il y a des ventes avant 2019 (régime du 2086 = cessions depuis le 1er janvier 2019) */
    const old = Object.keys(Y).filter(k => +k < 2019).sort(), oldWarn = old.length ? `<div class="note warn" id="oldinv"><b>⚠️ Ancien investisseur : ventes antérieures à 2019 détectées (${old.map(esc).join(', ')}).</b> Elles relèvent d’un autre régime fiscal et ne se déclarent pas sur le formulaire 2086. Kryptax s’en sert pour reconstituer votre historique, mais leur calcul n’est donné qu’à titre indicatif. Leur effet sur vos déclarations suivantes (ligne 221) est à faire vérifier par un professionnel ou par l’administration fiscale.</div>` : '';
    h = '<div id="detail" hidden>' + h + '</div>' + rwWarn(Y) + oldWarn + inBox().replace('id="openrecv"', 'id="openrecv2"') + cmpBlock(Y) + exportsHtml; // comparaison neutre visible, hors du détail masqué // détail masqué (gardé pour le code et l'export)
    const X = window.KryptaxExport;
    if (X) {
      const now = new Date().getFullYear(), yrs = X.yearOptions(Y, now); if (!X.selectable(fyear, now)) fyear = X.defaultYear(Y, now);
      const t = X.exportData(Y, {}, () => [], [], fyear).totals[0], yc = (Y[fyear] || { cessions: [] }).cessions;
      const est = new Set(); yc.forEach(c => (c.detail212 || []).forEach(d => { if (!d.implied && livePrice && livePrice.approx && livePrice.approx.has(d.asset + '|' + c.date)) est.add(d.asset); }));
      /* v2.65 : cours manquant ou estimé seulement pour des cessions provisoires (rapprochement à confirmer) : pas de demande de cours, on renvoie à la confirmation */
      const ycNP = yc.filter(c => !(c.tx && c.tx.swapPending)), fNull = yc.find(c => c.l224 == null), provOnly = !!(fNull && fNull.tx && fNull.tx.swapPending);
      const AA = KP.alertAssets(txs, ycNP, livePrice, cache, manual); est.clear(); AA.est.forEach(x => est.add(x)); lastIgn = AA.ign; // récompense sans cours : ignorée à la 212, sans alerte ni relance
      const unk = (livePrice && livePrice.unknown || []).filter(x => manual[x] == null && ycNP.some(c => (c.detail212 || []).some(d => d.asset === x)));
      const errs = [];
      if (t.incomplete && provOnly) errs.push('Résultat incomplet tant que les rapprochements vente / achat ne sont pas confirmés (aucun cours à saisir pour un échange crypto→crypto).');
      else if (t.incomplete) errs.push('Certains cours sont introuvables : le résultat est incomplet. Relancez le calcul plus tard.');
      else if (est.size) errs.push('Cours estimé (≈) pour ' + [...est].map(esc).join(', ') + ' : vérifiez le montant ou relancez plus tard.');
      const sus = (livePrice && livePrice.suspect || []).filter(x => ycNP.some(c => (c.detail212 || []).some(d => d.asset === x)));
      const warns = (unk.length ? ['Symbole non identifié, aucun cours demandé : ' + unk.map(esc).join(', ') + '. Saisissez son cours si besoin.'] : []).concat(sus.length ? ['Cours à vérifier pour ' + sus.map(esc).join(', ') + ' : sources de cours divergentes (> 30 %), cours DefiLlama retenu.'] : []);
      lastEst = new Set(AA.retry.filter(x => !unk.includes(x))); /* seulement les échecs transitoires des cryptos qui comptent */ if (t.incomplete) lastEst.add('*'); // symbole non identifié : pas de relance
      const PP = precOf(yc), precH = (SHOW_PREC && PP.n ? `<p class="hint" id="precsum">${esc(precText(PP))}</p>` : '') + (lastIgn.length ? `<p class="hint" id="ignsum">Cours introuvable pour ${lastIgn.map(esc).join(', ')} (récompenses, valeur ignorée à la ligne 212).</p>` : '');
      blockers = pdfBlockers(provOnly ? Object.assign({}, t, { incomplete: false }) : t, est);
      const swP = (E.detectSwaps(txs).pending || []), nProv = yc.filter(c => c.tx && c.tx.swapPending).length, nBulkR = swP.filter(p => !p.multi).length;
      const provH = swP.length ? `<div class="note warn swprov" id="swprov" role="alert"><b>⚠️ Résultat provisoire : ${nProv} cession${nProv > 1 ? 's' : ''} sur ${yc.length} ${nProv > 1 ? 'sont provisoires' : 'est provisoire'}.</b> ${swP.length} vente${swP.length > 1 ? 's' : ''} suivie${swP.length > 1 ? 's' : ''} d’un achat d’une autre crypto à quelques secondes ${swP.length > 1 ? 'sont comptées' : 'est comptée'} comme cession${swP.length > 1 ? 's' : ''} imposable${swP.length > 1 ? 's' : ''} tant que vous n’avez pas confirmé s’il s’agit d’échanges crypto→crypto (non imposables).<br>${nBulkR ? `<button class="btn small" data-swall>Tout confirmer comme échanges (${nBulkR})</button> ` : ''}<a href="#swpend">Choisir paire par paire</a></div>` : '';
      const sel = `<label class="yearsel">Année <select id="fyear">${yrs.map(y => `<option value="${y}"${y === fyear ? ' selected' : ''}>${y} (déclaration ${y + 1})</option>`).join('')}</select></label>`;
      const prelev = X.impot(t); // mêmes chiffres pour le cadre et le bandeau PC
      const kpi = t.n ? `<div class="kxkpi halo" aria-hidden="true"><div><span>Plus-value nette ${t.year}</span><b class="${t.l224 >= 0 ? 'pos' : 'neg'}">${t.l224 >= 0 ? '+' : ''}${eur(t.l224)}</b></div><div><span>${t.exonere ? 'Cessions ≤ 305 €' : 'Case ' + t.box + ' (2042-C)'}</span><b>${t.exonere ? 'exonéré' : eur(t.report)}</b></div><div><span>Prélèvement estimé (${X.frRate(t.year).label} %)</span><b>${eur(prelev)}</b></div></div>` : '';
      const tot = t.n ? `<div class="note total-global halo"><b>Total global plus-value nette ${t.year} : <span class="${t.l224 >= 0 ? 'pos' : 'neg'}">${t.l224 >= 0 ? '+' : ''}${eur(t.l224)}</span></b> (${t.n} cession${t.n > 1 ? 's' : ''}${nProv ? `, dont <b class="warn">${nProv} provisoire${nProv > 1 ? 's' : ''}</b>` : ''})${t.incomplete ? ' (incomplet)' : ''}<br>${t.exonere ? 'Total des cessions ≤ 305 € : exonéré, rien à reporter. <small class="rnd">Le seuil de 305 € vaut pour tout le foyer fiscal : si une autre personne du foyer a aussi vendu des cryptos, ses cessions s’additionnent aux tiennes.</small>' : `À remplir, case <b>${t.box}</b> de la 2042-C : <b>${eur(t.report)}</b> <small class="rnd">(arrondi à l’euro le plus proche, comme l’exige l’administration fiscale ; 0,50 compte pour 1)</small>`}<br><span class="prelev">Prélèvement estimé selon le calcul : <b>${eur(prelev)}</b></span></div>` : `<div class="note total-global">Aucune cession imposable en ${t.year} : rien à déclarer sur la 2086 pour cette année.</div>`;
      const bisH = window.KryptaxBis ? KryptaxBis.html(KryptaxBis.accounts(txs, t.year, plats), t.year) : '';
      h = '<div class="sechead"><h2>2. Résultat et export</h2>' + sel + '</div>' + provH + kpi + (errs.length || !window.__kxDone || !$('#err').hidden || blockers.some(b => b.k !== 'calc') ? '' : '<div class="note ok" id="noerr">✅ Aucune erreur</div>') + errs.map(e => `<div class="note warn">${e}${$('#run').hidden ? ' <button class="small ghost" id="rerun">↻ Relancer</button>' : ''}</div>`).join('') + warns.map(e => `<div class="note warn">${e}</div>`).join('') + specialNote(X.special(txs, fyear)) + tot + bisH + frCharts(Y, t, yc) + precH + h;
    }
    $('#results').innerHTML = h; lastOut = out; lastY = Y; pdfState();
  }
  /* v2.19 graphiques (écran seulement) : barres HTML/CSS, uniquement des montants déjà calculés (ligne 224 de chaque cession, totaux de chaque année). */
  function kxBars(id, title, items, legend) {
    if (!items.length) return ''; const mx = Math.max(...items.map(i => Math.abs(i.v)), 0.01);
    return `<figure class="kxchart" id="${id}" role="group" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption>` + items.map(i => `<div class="kxrow" role="img" aria-label="${esc(i.k + ' : ' + (i.v >= 0 ? '+' : '') + eur(i.v))}"><span class="kxk">${esc(i.k)}</span><svg class="kxtrack" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><rect class="kxb ${i.v < 0 ? 'neg' : 'pos'}" width="${Math.max(1, Math.round(Math.abs(i.v) / mx * 100))}" height="12" rx="3"/></svg><span class="kxv ${i.v < 0 ? 'neg' : 'pos'}" data-v="${i.v}">${i.v >= 0 ? '+' : ''}${eur(i.v)}</span></div>`).join('') + (legend ? `<p class="hint">${esc(legend)}</p>` : '') + '</figure>';
  }
  function frBarData(Y, yc) { // même source que l'écran et le PDF : export.js (totaux par année) et la l. 224 de chaque cession de l'année choisie
    const X = window.KryptaxExport, years = X ? X.exportData(Y, {}, () => [], []).totals.filter(t => t.n).map(t => ({ k: String(t.year), v: t.l224, inc: t.incomplete })) : [], g = new Map();
    let miss = 0; (yc || []).forEach(c => { if (c.l224 == null || !isFinite(c.l224)) { miss++; return; } g.set(c.asset, (g.get(c.asset) || 0) + c.l224); });
    const assets = [...g].map(([k, v]) => ({ k, v: +v.toFixed(2) })).sort((a, b) => b.v - a.v); return { years, assets, miss };
  }
  function frCharts(Y, t, yc) {
    if (!t.n) return ''; const D = frBarData(Y, yc);
    return '<div class="kxcharts">' + kxBars('kxyears', 'Plus-value nette par année (ligne 224)', D.years, D.years.some(x => x.inc) ? 'Année marquée incomplète : cours manquants.' : '')
      + kxBars('kxassets', `Plus-value nette ${t.year} par crypto vendue (ligne 224 de chaque cession)`, D.assets, (D.miss ? D.miss + ' cession(s) sans montant (cours manquant) non incluse(s). ' : '') + 'Somme des barres = total global (à 1 centime près par crypto).') + '</div>';
  }
  function precOf(yc) { let n = 0, m = 0; const L = (yc || []).map(c => { const p = KP.cessionPrec(livePrice, c); if (p.n) { n++; const q = p.own || p; if (q.k === 'minute' || q.k === 'seconde') m++; } return p.n ? KP.precLabel(p) : ''; }); return { L, n, m }; }
  const precText = P => `Cours de la crypto vendue pris à la minute pour ${P.m} cession${P.m > 1 ? 's' : ''} sur ${P.n} (sinon cours horaire, journalier si le relevé n’a pas l’heure, ou estimé ≈).`;
  function rwUnk() { return txs.filter(t => E.REWARDS.includes(t.type) && !(Math.abs(t.eur || 0) > 0) && !(priceFn(t.asset, t.date) > 0)); }
  function rwOpt() { // récompenses : avertissement court + celles sans cours connu (écran)
    if (!txs.some(t => E.REWARDS.includes(t.type))) return ''; const u = rwUnk();
    return (u.length ? `<p class="warn" id="rwunk">⚠️ Récompenses sans cours connu à la réception, comptées 0 € : ${u.map(t => esc(t.asset + ' ' + dt(t.date))).join(', ')} — à vérifier.</p>` : '') + `<p><label><input type="checkbox" id="rwcost"${rwOn() ? ' checked' : ''}> Ajouter leur valeur à la réception au prix d’acquisition (ligne 220) — décochée par défaut (coût 0 €, prudent) — à vérifier</label></p><p id="rwnote">Récompenses (staking, airdrops, intérêts) : ${rwOn() ? 'valeur à la réception ajoutée au prix d’acquisition (case cochée)' : 'coût d’acquisition 0 € (par défaut)'}. À vérifier : l’art. 150 VH bis III-B du CGI et le BOFiP (BOI-RPPM-PVBMC-30-20 § 80) retiennent la valeur réelle pour une acquisition à titre gratuit (succession, donation) ; le staking n’y est pas cité.</p>`;
  }
  function rwOn() { return manual.rewardCost === 1; } // v2.70 : décochée par défaut (coût 0 €) ; seul un « 1 » enregistré (cochage explicite) l'active
  /* Avertissement VISIBLE (hors détail masqué), court : récompenses sans cours connu (0 €) ou coût 0 € choisi. Aucune règle changée ; on n'affirme pas de régime. */
  function rwWarn(Y) {
    const R = txs.filter(t => E.REWARDS.includes(t.type)); if (!R.length) return ''; const u = rwUnk(), off = !rwOn();
    /* v3.02 : valeur à la réception des récompenses de l'année affichée en clair (déjà calculée dans la synthèse, aucun nouveau calcul) */
    const X0 = window.KryptaxExport, now0 = new Date().getFullYear(), yy = X0 && Y ? (X0.selectable(fyear, now0) ? fyear : X0.defaultYear(Y, now0)) : fyear;
    const S = lastS[yy], V = S && S.incomeTotal > 0 ? ` Reçues en ${yy} : <b>${(Object.values(S.income).some(g => g.est) ? '≈ ' : '') + eur(S.incomeTotal)}</b> à la réception (${Object.values(S.income).reduce((n, g) => n + g.n, 0)} récompense${Object.values(S.income).reduce((n, g) => n + g.n, 0) > 1 ? 's' : ''}${S.incomeUnknown.length ? ', ' + S.incomeUnknown.length + ' sans cours' : ''}), à déclarer éventuellement à part : régime à vérifier.` : '';
    if (!u.length && !off) return V ? `<p class="note rwwarn" id="rwwarn">ℹ️ Récompenses (staking, airdrops, intérêts) : valeur à la réception ajoutée au prix d’acquisition.${V}</p>` : '';
    const by = {}; (off ? R : u).forEach(t => { by[t.asset] = (by[t.asset] || 0) + 1; }); const L = Object.entries(by).slice(0, 6).map(([a, n]) => esc(a) + (n > 1 ? ' ×' + n : '')).join(', ') + (Object.keys(by).length > 6 ? '…' : '');
    return `<p class="note warn rwwarn" id="rwwarn">⚠️ Récompenses (staking, airdrops, intérêts) ${off ? 'comptées avec un coût d’acquisition de 0 € (par défaut, prudent ; option dans le détail pour ajouter leur valeur à la réception)' : 'sans cours connu, valorisées 0 €'} : ${L}. Leur éventuelle imposition à la réception n’est pas calculée par Kryptax : à examiner.${V}</p>`;
  }
  function rwNote() { const u = rwUnk(); return (rwOn() && txs.some(t => E.REWARDS.includes(t.type)) ? ' Récompenses (staking, airdrops, intérêts) : valeur à la réception ajoutée au prix d’acquisition (case cochée dans Kryptax ; par défaut : coût 0 €), à vérifier (art. 150 VH bis III-B CGI, BOI-RPPM-PVBMC-30-20 § 80).' : '') + (u.length ? ' Récompenses sans cours connu à la réception, comptées 0 € (à vérifier) : ' + window.KryptaxExport.rwSummary(u) + '.' : '') + (!rwOn() && txs.some(t => E.REWARDS.includes(t.type)) ? ' Récompenses (staking, airdrops, intérêts) : coût d’acquisition 0 € (par défaut).' : '') + (u.length || (!rwOn() && txs.some(t => E.REWARDS.includes(t.type))) ? ' Leur éventuelle imposition à la réception n’est pas calculée par Kryptax : à examiner.' : ''); }
  function withPrec(x) { x.demo = !!(window.KryptaxDemo && KP.fileList(txs).some(f => KryptaxDemo.isDemo(f.name))); { const F = KP.fileList(txs).map(f => f.name); x.unread = lastAmb.filter(a => F.includes(a.f)).map(a => a.t); } const P = precOf((lastY[fyear] || { cessions: [] }).cessions); x.cessions.forEach((c, i) => { c.prec = SHOW_PREC ? (P.L[i] || '') : ''; }); x.prec = (SHOW_PREC && P.n ? precText(P) : '') + (lastIgn.length ? (SHOW_PREC && P.n ? ' ' : '') + lastIgn.join(', ') + ' : cours introuvable, valeur non incluse (récompenses).' : '') + rwNote(); x.prec = x.prec.trim(); { const ps = KP.priceSummary(livePrice, (lastY[fyear] || { cessions: [] }).cessions); x.sources = ps.exc; x.srcNote = ps.mention; } return x; }
  /* ---------- Blocage du PDF tant qu'une erreur est affichée ---------- */
  let blockers = [], pdfBusy = false;
  // Erreurs bloquantes, une phrase claire par cause ; rerun = le bouton « ↻ Relancer » aide
  function pdfBlockers(t, est) {
    const b = [];
    if (runCtl || !window.__kxDone) b.push({ k: 'calc', msg: 'le calcul est en cours : attendez qu’il se termine.' });
    if (dirty) b.push({ k: 'imports', msg: 'vos imports ont changé : touchez « Valider mes imports » pour recalculer.' });
    if (KP.checkHolders(holders, KP.fileList(txs).map(f => f.name)).status === 'conflict') b.push({ k: 'holders', msg: 'vos relevés semblent appartenir à des personnes différentes : retirez le fichier concerné.' });
    if ($('#err') && !$('#err').hidden && !$('#err').dataset.soft) b.push({ k: 'import', msg: 'un fichier n’a pas été lu en entier (format non reconnu ou lignes illisibles) : corrigez ou retirez ce fichier.' });
    { const n = txs.filter(t => t.reconPending && t.tab).length; if (n) b.push({ k: 'recon', msg: `${n} valeur${n > 1 ? 's' : ''} reconstruite${n > 1 ? 's' : ''} à confirmer (plusieurs hypothèses ou confiance faible) : choisissez dans « 1. Importer ».` }); }
    { const n = (E.detectSwaps(txs).pending || []).length; if (n) b.push({ k: 'swap', msg: `${n} rapprochement${n > 1 ? 's' : ''} vente / achat à confirmer (échange crypto→crypto ou vente + achat distincts) : choisissez dans « 1. Importer » ou touchez « Tout confirmer comme échanges ». Résultat provisoire.` }); }
    { const n = E.openSends(txs).length; if (n) b.push({ k: 'xfer', msg: `${n} retrait${n > 1 ? 's' : ''} sans dépôt correspondant : choisissez leur traitement dans « 1. Importer ».` }); }
    if (t && t.incomplete) b.push({ k: 'cours', rerun: true, msg: 'des cours sont introuvables, le résultat est incomplet : relancez le calcul.' });
    else if (est && est.size) b.push({ k: 'estime', rerun: true, msg: 'un cours est seulement estimé (≈) : relancez le calcul ou saisissez le cours.' });
    return b;
  }
  function currentBlockers() { // revérifié au moment du clic (le calcul a pu démarrer depuis l’affichage)
    const b = blockers.filter(x => x.k !== 'calc');
    if (runCtl || !window.__kxDone) b.unshift({ k: 'calc', msg: 'le calcul est en cours : attendez qu’il se termine.' });
    if (!lastY) b.push({ k: 'calc', msg: 'aucun résultat calculé pour l’instant.' });
    return b;
  }
  function pdfState() {
    const btn = $('#pdfx'); if (!btn) return;
    const off = currentBlockers().length > 0;
    btn.classList.toggle('off', off); btn.setAttribute('aria-disabled', off ? 'true' : 'false');
    btn.title = off ? 'Téléchargement impossible tant qu’une erreur est affichée' : '';
    const m = $('#pdfmsg'); if (m && !off) { m.hidden = true; m.innerHTML = ''; }
  }
  function pdfRefused(b) {
    const m = $('#pdfmsg'); if (!m) return;
    const rr = b.some(x => x.rerun) && !runCtl;
    m.innerHTML = '<b>PDF indisponible</b> : corrigez d’abord l’erreur ci-dessus.' + b.map(x => '<br>• ' + esc(x.msg.charAt(0).toUpperCase() + x.msg.slice(1))).join('') + (rr ? ' <button class="small ghost" id="rerun">↻ Relancer</button>' : '');
    m.hidden = false;
  }
  /* Aperçu : pages rendues en images (pdf.js local, fonctionne sur iOS/Android), puis « Enregistrer le PDF ». */
  let pvUrl = null, pvBlob = null, pvName = '', pvFull = false;
  /* v2.76 : sélecteur de l'aperçu « Formulaire 2086 » / « Version complète (avec explications) » */
  const pvMode = () => { const a = $('#pvsimple'), b = $('#pvfull'); if (!a || !b) return; a.classList.toggle('on', !pvFull); b.classList.toggle('on', pvFull); a.setAttribute('aria-pressed', String(!pvFull)); b.setAttribute('aria-pressed', String(pvFull)); };
  async function showPdf(blob, name) {
    const d = $('#pdfview'), box = $('#pvpages'); if (pvUrl) URL.revokeObjectURL(pvUrl);
    pvBlob = blob; pvName = name; pvUrl = URL.createObjectURL(typeof File === 'function' ? new File([blob], name, { type: 'application/pdf' }) : blob); $('#pvopen').href = pvUrl;
    // v2.44 : retour à l'aperçu intégré partout (comme avant v2.20) ; « Enregistrer le PDF » garde le nom kryptax-formulaire-2086-… (un onglet blob: perdait ce nom)
    box.innerHTML = '<p class="hint">Préparation de l’aperçu…</p>'; box.setAttribute('aria-busy', 'true');
    pvMode(); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); $('#pvsave').focus(); }
    try {
      if (!window.pdfjsLib && window.KxLib) await KxLib.load('pdfjs'); // v2.68
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise; box.innerHTML = '';
      const w = Math.max(320, box.clientWidth || 340), dpr = Math.min(3, window.devicePixelRatio || 1);
      for (let i = 1; i <= doc.numPages; i++) {
        const pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: Math.max(w * dpr / v0.width, 1.5) });
        const c = document.createElement('canvas'); c.width = Math.ceil(v.width); c.height = Math.ceil(v.height); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Page ' + i + ' du PDF');
        box.appendChild(c); await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      }
    } catch (e) { box.innerHTML = '<p class="hint">Aperçu indisponible sur cet appareil : utilisez « Ouvrir dans le navigateur » ou « Enregistrer le PDF ».</p>'; }
    box.setAttribute('aria-busy', 'false');
  }
  /* Boutons « Soutenir » : petite fenêtre de remerciement avec le lien Ko-fi (nouvel onglet, aucune donnée transmise) */
  { const n = $('#kofinote'); if (n) n.hidden = !KOFI_NOTE; }
  { const d = $('#merci'), x = $('#merciclose'), ok = $('#merciok'); let from = null;
    if (d && x && ok) {
      const close = () => { if (d.close) d.close(); else d.removeAttribute('open'); };
      const open = e => { from = e.currentTarget; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); ok.focus(); };
      ['#kofi', '#kofi2'].forEach(s => { const b = $(s); if (b) b.addEventListener('click', open); });
      x.addEventListener('click', close); ok.addEventListener('click', close); d.addEventListener('close', () => { if (from) from.focus(); });
      d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); });
      d.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = [...d.querySelectorAll('button, a[href]')], a0 = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a0) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a0.focus(); } });
    } }
  const showKofi = () => { const k = $('#kofi'); if (k) k.hidden = false; };
  function savePdf() { showKofi();
    if (!pvBlob) return;
    const f = typeof File === 'function' ? new File([pvBlob], pvName, { type: 'application/pdf' }) : null;
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod/.test(navigator.userAgent)) { navigator.share({ files: [f], title: pvName }).catch(() => {}); return; } // iOS : « Enregistrer dans Fichiers »
    const a = document.createElement('a'); a.href = pvUrl; a.target = '_blank'; a.rel = 'noopener'; a.download = pvName; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000); window.__kxPdfSaved = (window.__kxPdfSaved || 0) + 1;
  }
  { const a = $('#pvsimple'), b = $('#pvfull'); if (a && b) { a.onclick = () => { if (pvFull) { pdfBusy = false; downloadPdf(false); } }; b.onclick = () => { if (!pvFull) { pdfBusy = false; downloadPdf(true); } }; } }
  { const d = $('#pdfview'); if (d) { $('#pvsave').onclick = savePdf; const pvx = () => { if (d.close) d.close(); else d.removeAttribute('open'); const p = $('#pdfx'); if (p) p.focus(); };
    $('#pvclose').onclick = pvx; const bk = $('#pvback'); if (bk) bk.onclick = pvx;
    d.addEventListener('click', e => { if (e.target === d) pvx(); }); } } /* v2.99 : aperçu en fenêtre sur PC, fermeture visible (« ✕ Fermer », « ← Retour au résultat », clic à côté, Échap) */
  // Seul point de génération du PDF : refuse s’il reste une erreur et ignore un double clic
  function downloadPdf(full) { // v2.76 : full = version complète avec explications ; sinon formulaire 2086 seul
    const b = currentBlockers(); pdfState();
    if (b.length) { pdfRefused(b); return false; }
    if (!(window.jspdf && window.jspdf.jsPDF) && window.KxLib) { KxLib.load('jspdf').then(downloadPdf, () => { const m = $('#pdfmsg'); if (m) { m.textContent = 'Export impossible, réessayez.'; m.hidden = false; } }); return false; } // v2.68 : générateur PDF chargé au premier export
    if (pdfBusy) return false; pdfBusy = true; setTimeout(() => { pdfBusy = false; }, 1500);
    const X = window.KryptaxExport, data = withPrec(X.exportData(lastY, lastS, summaryRows, txs, fyear)); pvFull = !!full;
    try { showPdf(X.makePdf(window.jspdf.jsPDF, data, X.title(fyear), undefined, { simple: !pvFull }).output('blob'), X.pdfName(fyear, new Date(), pvFull)); window.__kxPdfCount = (window.__kxPdfCount || 0) + 1; return true; }
    catch (err) { const m = $('#pdfmsg'); if (m) { m.textContent = 'Export impossible, réessayez.'; m.hidden = false; } return false; }
  }
  { const hb = $('#helpbtn'), hp = $('#helppanel'); if (hb && hp) hb.addEventListener('click', () => { const op = hp.hidden; hp.hidden = !op; hb.setAttribute('aria-expanded', String(op)); if (op) hp.scrollIntoView({ block: 'nearest' }); }); }
  /* Smartphone : un appui n'importe où dans le mode d'emploi le replie (sauf lien, bouton ou sélection de texte) */
  { const hb = $('#helpbtn'), hp = $('#helppanel'); if (hb && hp) hp.addEventListener('click', e => { if (!window.matchMedia('(max-width:700px)').matches) return; if (e.target.closest('a,button,input,label,select,textarea')) return; const sel = window.getSelection && String(window.getSelection()); if (sel) return; hp.hidden = true; hb.setAttribute('aria-expanded', 'false'); }); }
  // Opérations particulières (staking, airdrop…) : un seul message replié, discret, jamais bloquant
  function specialNote(sp) {
    if (!sp || (!sp.n && !sp.pay)) return '';
    const ex = sp.cats.filter(x => x.key !== 'paiements'), pl = (n, s, p) => n + ' ' + (n > 1 ? p : s);
    const head = sp.n ? `ℹ️ ${pl(sp.n, 'opération particulière détectée', 'opérations particulières détectées')} (${ex.slice(0, 2).map(x => x.label.split(' ')[0]).join(', ')}${ex.length > 2 ? '…' : ''}) : non ${sp.n > 1 ? 'traitées' : 'traitée'} comme des cessions. Voir le PDF`
      : `ℹ️ ${pl(sp.pay, 'paiement en crypto détecté', 'paiements en crypto détectés')} : à vérifier. Voir le PDF`;
    const li = sp.cats.map(x => `<li>${esc(x.label[0].toUpperCase() + x.label.slice(1))} : ${x.n}${x.key === 'paiements' ? ' — compté comme une vente, à vérifier' : ''}</li>`).join('');
    return `<details class="note spec" id="special"><summary>${esc(head)}</summary><ul>${li}</ul><p>Kryptax ne calcule pas leur imposition propre (revenus, etc.).</p>${rwOpt()}</details>`;
  }
  let lastOut = null, lastY = null, fyear = null;
  function cmpBlock(Y) {
    const ys = Object.keys(Y).sort().reverse(); if (!ys.length) return '';
    const d = (k, v) => { const c = manual[k]; if (c == null || v == null) return ''; const x = v - c; return ` <span class="${Math.abs(x) < 1 ? '' : 'warn'}">écart ${x >= 0 ? '+' : ''}${eur(x)}</span>`; };
    return `<details${ys.some(y => manual['cmpPV@' + y] != null) ? ' open' : ''}><summary>🔎 Comparer avec un autre calcul (facultatif)</summary><p class="hint">Saisissez les totaux d'un autre calcul que vous avez (calcul précédent, tableur, conseil) ou importez un CSV « année;prix de cession;plus-value »). Un écart vient souvent d'opérations manquantes, de types différents (staking, transferts) ou des cours. Ces chiffres servent seulement à la comparaison : ils ne changent aucun calcul.</p>
      <div class="scroll"><table><tr><th>Année</th><th>Total prix de cession (Kryptax)</th><th>Autre calcul</th><th>Plus/moins-value (Kryptax)</th><th>Autre calcul</th></tr>${ys.map(y => `<tr><td>${y}</td><td class="n">${eur(Y[y].total218)}</td><td><input size="9" data-cmp="cmpP@${y}" value="${manual['cmpP@' + y] != null ? num(manual['cmpP@' + y]) : ''}">${d('cmpP@' + y, Y[y].total218)}</td><td class="n">${Y[y].incomplete ? 'incomplet' : eur(Y[y].total224)}</td><td><input size="9" data-cmp="cmpPV@${y}" value="${manual['cmpPV@' + y] != null ? num(manual['cmpPV@' + y]) : ''}">${Y[y].incomplete ? '' : d('cmpPV@' + y, Y[y].total224)}</td></tr>`).join('')}</table></div>
      <label class="ghost btn small">Importer des totaux (CSV)<input type="file" id="cmpfile" accept=".csv" hidden></label></details>`;
  }
  function computeWithPrices() {
    const withOverride = txs.map(t => Object.assign({}, t, { override212: manual['212@' + t.id] }));
    // le moteur passe (asset, ts) ; on retrouve la cession concernée par son horodatage
    const byTs = {}; txs.forEach(t => { if (E.isCess(t)) byTs[t.date] = byTs[t.date] || t.id; });
    return E.compute(withOverride, (a, ts) => priceFn(a, ts, byTs[ts]), opening, { rewardCost: rwOn() });
  }
  $('#results').addEventListener('change', e => {
    if (e.target.id === 'rwcost') { manual.rewardCost = e.target.checked ? 1 : 0; /* v2.36 : 0 = décochée explicitement ; absent = défaut (cochée) */ save(); renderResults(); return; }
    if (e.target.id === 'fyear') { cancelAuto(); fyear = +e.target.value; if (scopedYear != null && fyear > scopedYear && !runCtl) { $('#run').click(); return; } renderResults(); return; }
    if (e.target.id === 'cmpfile') { e.target.files[0].text().then(t => { parseCSV(t).forEach(r => { const y = parseInt(r[0]); if (y > 2000) { const p = E.parseNum(r[1]), pv = E.parseNum(r[2]); if (isFinite(p)) manual['cmpP@' + y] = p; if (isFinite(pv)) manual['cmpPV@' + y] = pv; } }); save(); renderResults(); }); return; }
    const k = e.target.dataset.cmp; if (k) { const v = E.parseNum(e.target.value); if (isFinite(v)) manual[k] = v; else delete manual[k]; save(); renderResults(); return; }
    const m = e.target.dataset.man, o = e.target.dataset.o212, v = E.parseNum(e.target.value);
    if (m) { if (v >= 0) manual[m] = v; else delete manual[m]; }
    if (o) { if (v > 0) manual['212@' + o] = v; else delete manual['212@' + o]; }
    save(); renderResults();
  });
  $('#results').addEventListener('click', e => {
    if (e.target.id === 'print') window.print();
    if (e.target.id === 'rerun') $('#run').click();
    if (e.target.id === 'pdfx') downloadPdf();
    if (e.target.id === 'biscopy') { const T = KryptaxBis.text(KryptaxBis.accounts(txs, fyear, plats), fyear), ok = x => { const o = $('#biscopied'); if (o) o.textContent = x ? 'Copié.' : 'Copie impossible : sélectionnez la liste à la main.'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(T).then(() => ok(1), () => ok(0)); else ok(0); }
  });

  /* ---------- Exemple fictif ---------- */
  txs.forEach(t => t._in = 1); dirty = txs.length > 0; renderTx();
})();
