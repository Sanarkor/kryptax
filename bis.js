/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — aide au formulaire 3916-bis (France, v3.07) : liste des comptes à déclarer, déduite des fichiers importés.
   Sources : formulaire 3916-3916 bis 2026, rubrique 4 (n° de compte ou e-mail, dates d'ouverture et de clôture, plateforme choisie dans une liste, sinon nom, adresse et site) ;
   art. 1649 bis C et 1736 X du CGI (loi n° 2026-534 du 25 juin 2026) ; portefeuille personnel (clés privées détenues par l'utilisateur) : pas un compte ouvert auprès d'un tiers.
   Kryptax ne donne NI l'adresse NI la société de chaque plateforme (les listes publiées se contredisent) : à lire dans les conditions générales. */
(function (root) {
  'use strict';
  const WALLETS = ['Ledger'], esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = ms => new Date(ms).toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' }), yearOf = ms => +new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', year: 'numeric' }).format(ms);
  /* txs importées -> un élément par plateforme ; plats = { fichier: plateforme } quand elle a été reconnue dans un PDF. Un fichier sans plateforme connue reste séparé (« à préciser »). */
  function accounts(txs, year, plats) {
    const m = new Map();
    for (const t of txs || []) {
      if (!t.source || !isFinite(t.date)) continue; // saisie manuelle : pas un compte
      const pl = (plats && plats[t.source]) || (t.platform && t.platform !== 'Relevé' ? t.platform : ''), k = pl ? 'p:' + pl.toLowerCase() : 'f:' + t.source;
      let a = m.get(k); if (!a) m.set(k, a = { platform: pl, files: [], first: t.date, last: t.date, wallet: WALLETS.includes(pl) });
      if (!a.files.includes(t.source)) a.files.push(t.source); if (t.date < a.first) a.first = t.date; if (t.date > a.last) a.last = t.date;
    }
    return [...m.values()].filter(a => !year || yearOf(a.first) <= year).sort((a, b) => a.wallet - b.wallet || a.first - b.first);
  }
  const text = (A, year) => ['Comptes crypto à vérifier pour le 3916-bis (année ' + year + ')'].concat(A.filter(a => !a.wallet).map(a => '- ' + (a.platform || 'Plateforme à préciser (' + a.files.join(', ') + ')') + ' : ouvert au plus tard le ' + day(a.first) + ' ; n° de compte ou e-mail : … ; date d’ouverture exacte : … ; clôture : …')).join('\n');
  function html(A, year) {
    const C = A.filter(a => !a.wallet), W = A.filter(a => a.wallet); if (!A.length) return '';
    const n = C.length, li = a => `<li><b>${esc(a.platform || 'Plateforme à préciser')}</b>${a.platform ? '' : ` <span class="hint">(${esc(a.files.join(', '))})</span>`}<br><small>Première opération importée : ${day(a.first)} (compte ouvert à cette date ou avant)</small></li>`;
    return `<details class="note bisbox" id="bis"><summary>🌍 <b>Formulaire 3916-bis : ${n ? n + ' compte' + (n > 1 ? 's' : '') + ' à vérifier' : 'aucun compte détecté'}</b> pour ${year}</summary>`
      + (n ? `<ul>${C.map(li).join('')}</ul><p>À déclarer <b>chaque année, même sans vente</b>, si la société qui tient le compte est <b>établie hors de France</b> (son nom et son adresse sont dans vos conditions générales). Si votre contrat est avec une société établie en France, ce compte n’est en principe pas concerné.</p>`
        + '<p><b>À préparer pour chaque compte</b> (rubrique 4) : n° de compte ou e-mail d’inscription, date d’ouverture, date de clôture s’il est fermé. La plateforme se choisit dans la liste du formulaire ; si elle n’y est pas : nom, adresse et site internet.</p>'
        + '<p class="hint">Oubli : amende de 750 € par compte (1 500 € si la valeur des comptes a dépassé 50 000 € dans l’année).</p><p><button type="button" id="biscopy" class="small ghost">📋 Copier la liste</button> <span id="biscopied" role="status" aria-live="polite"></span></p>' : '')
      + (W.length ? `<p>🔑 ${W.map(a => esc(a.platform)).join(', ')} : portefeuille personnel dont vous détenez les clés, pas un compte chez un tiers : <b>pas à déclarer à ce jour</b> (règle qui peut changer, à vérifier au moment de déclarer).</p>` : '')
      + '<p class="hint">Liste déduite de vos seuls fichiers : ajoutez vos autres comptes, même vides ou fermés dans l’année. À vérifier sur impots.gouv.fr.</p></details>';
  }
  const api = { accounts, html, text, yearOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KryptaxBis = api;
})(this);
