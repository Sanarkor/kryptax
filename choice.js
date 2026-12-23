/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — choix des cookies publicitaires (v3.11), même règle dans les 6 pays : rien avant l'accord, refuser est aussi simple qu'accepter,
   refuser ne bloque rien, choix gardé 6 mois puis redemandé, modifiable à tout moment (lien « Gérer les cookies »).
   INACTIF tant que PROVIDER vaut null : aucun cookie n'existe, donc rien n'est demandé. Activation : docs/PUBLICITE.md. */
(function (root) {
  'use strict';
  const PROVIDER = null; // { name: 'Régie', policy: 'https://…', src: 'https://…', ver: 1 } ; changer ver redemande le choix
  const KEY = 'kx-cookies', KEEP_MS = 182 * 864e5;
  const TX = {
    fr: ['Cookies publicitaires', 'Kryptax est gratuit grâce à la publicité. Avec votre accord, {n} peut déposer des cookies et recevoir des données techniques (adresse IP, navigateur) pour afficher et mesurer ses annonces. Le contenu de vos relevés n’est jamais transmis. Si vous refusez, Kryptax fonctionne de la même façon.', 'Tout refuser', 'Tout accepter', 'Politique de {n}', 'Votre choix est gardé 6 mois. Vous pouvez le changer à tout moment avec « Gérer les cookies », en bas de page.', 'Gérer les cookies'],
    en: ['Advertising cookies', 'Kryptax is free thanks to advertising. If you agree, {n} may set cookies and receive technical data (IP address, browser) to show and measure its ads. The content of your statements is never passed on. If you refuse, Kryptax works the same way.', 'Reject all', 'Accept all', '{n} policy', 'Your choice is kept for 6 months. You can change it at any time with “Manage cookies” at the bottom of the page.', 'Manage cookies'],
    de: ['Werbe-Cookies', 'Kryptax ist dank Werbung kostenlos. Mit Ihrer Einwilligung kann {n} Cookies setzen und technische Daten erhalten (IP-Adresse, Browser), um Anzeigen zu zeigen und zu messen. Der Inhalt Ihrer Auszüge wird nie weitergegeben. Wenn Sie ablehnen, funktioniert Kryptax genauso.', 'Alle ablehnen', 'Alle akzeptieren', 'Richtlinie von {n}', 'Ihre Wahl wird 6 Monate gespeichert. Sie können sie jederzeit über „Cookies verwalten“ unten auf der Seite ändern.', 'Cookies verwalten']
  };
  /* parse : choix encore valable (même régie, même version, moins de 6 mois), sinon null */
  const parse = (raw, p, now) => { try { const o = JSON.parse(raw); return o && p && o.n === p.name && o.v === p.ver && (o.c === 0 || o.c === 1) && now >= o.t && now - o.t < KEEP_MS ? o.c : null; } catch (e) { return null; } };
  /* Cadre isolé : https et autre origine obligatoires, sinon la régie pourrait lire les relevés */
  const safeSrc = (src, origin) => { try { const u = new URL(src); return u.protocol === 'https:' && u.origin !== origin ? u.href : ''; } catch (e) { return ''; } };
  let mem = null;
  const gpc = () => !!(root.navigator && root.navigator.globalPrivacyControl);
  const read = () => { let s = mem; try { s = root.localStorage.getItem(KEY) || mem; } catch (e) {} const c = parse(s, PROVIDER, Date.now()); return c === null && gpc() ? 0 : c; }; // signal « ne pas vendre ni partager » du navigateur = refus, sauf accord explicite
  const frame = () => PROVIDER && read() === 1 ? safeSrc(PROVIDER.src, root.location.origin) : '';
  function mount(doc) {
    const link = doc.getElementById('kxcookies'), wrap = doc.getElementById('kxcookies-w'); if (!PROVIDER || !link || !wrap) return;
    let box = null; const T = () => TX[doc.documentElement.lang] || TX.en, fill = s => s.replace(/\{n\}/g, PROVIDER.name);
    const mk = (t, c, x) => { const e = doc.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
    const close = () => { if (box) { box.remove(); box = null; } };
    const set = c => { const s = JSON.stringify({ n: PROVIDER.name, v: PROVIDER.ver, c, t: Date.now() }); mem = s; try { root.localStorage.setItem(KEY, s); } catch (e) {} close(); };
    const open = focus => { close(); const t = T(); box = mk('section', 'kxck', ''); box.id = 'kxck'; box.setAttribute('role', 'region'); box.setAttribute('aria-labelledby', 'kxck-t');
      const h = mk('h2', '', t[0]), no = mk('button', 'btn', t[2]), yes = mk('button', 'btn', t[3]), a = mk('a', '', fill(t[4])), f = mk('div', 'kxck-f', ''); h.id = 'kxck-t'; no.id = 'kxck-no'; yes.id = 'kxck-yes'; no.type = yes.type = 'button';
      a.href = PROVIDER.policy; a.target = '_blank'; a.rel = 'noopener noreferrer'; no.addEventListener('click', () => { set(0); link.focus(); }); yes.addEventListener('click', () => { set(1); link.focus(); });
      f.append(no, yes); box.append(h, mk('p', '', fill(t[1])), f, mk('p', 'hint', t[5] + ' '), a); doc.body.appendChild(box); if (focus) no.focus(); };
    const lab = () => { link.textContent = T()[6]; if (box) open(false); }; wrap.hidden = false; lab(); new root.MutationObserver(lab).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    link.addEventListener('click', e => { e.preventDefault(); open(true); }); if (read() === null) open(false);
  }
  const api = { PROVIDER, TX, KEEP_MS, parse, safeSrc, frame };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KxChoice = api; if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => mount(root.document)); else mount(root.document); }
})(this);
