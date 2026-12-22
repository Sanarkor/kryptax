/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
/* Kryptax — lecture des fichiers CSV/xlsx : colonnes génériques (Date, Crypto, Quantité, Montant…) et formats de plateformes
   reconnus d'après leurs en-têtes publiés (aucun fichier réel : voir les tests fictifs). Navigateur et Node. */
(function (root) {
  'use strict';
  const E = root.KryptaxEngine || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const FIAT = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD', 'JPY'];
  const QUOTES = ['USDT', 'USDC', 'FDUSD', 'BUSD', 'TUSD', 'DAI', 'EURC', 'EURI', 'EUR', 'USD', 'GBP', 'CHF', 'TRY', 'BRL', 'BTC', 'ETH', 'BNB', 'XBT', 'SOL'];

  /* ---------- Texte et nombres ---------- */
  const norm = s => String(s == null ? '' : s).replace(/^\ufeff/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/["']/g, '').replace(/[_\s]+/g, ' ').trim();
  const num = (v, mode) => { const n = E.parseNum(typeof v === 'string' ? v.replace(/^[A-Z]{0,3}\$|^-[A-Z]{0,3}\$/, m => m[0] === '-' ? '-' : '') : v, mode); return n; };
  const dash = v => v == null || String(v).trim() === '' || String(v).trim() === '-';
  /* Dates de plateformes : sans fuseau = UTC (en-têtes « UTC »), sinon fuseau du fichier. */
  function utc(v) {
    if (v instanceof Date) return v.getTime(); if (typeof v === 'number') return v > 1e12 ? v : v > 1e9 ? v * 1000 : NaN;
    const s = String(v || '').trim().replace(/\s*UTC$/i, 'Z');
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?$/);
    if (m) { if (m[8]) return Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] || '00'}${m[8] === 'Z' ? 'Z' : m[8].replace(/^([+-]\d{2})(\d{2})$/, '$1:$2')}`);
      return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return Date.parse(s + 'T00:00:00Z');
    if (/^\d{9,10}(\.\d+)?$/.test(s)) return Math.round(parseFloat(s) * 1000);
    return E.parseDate(s, undefined, 'UTC');
  }
  /* Codes Kraken : XXBT -> BTC, XETH -> ETH, ZEUR -> EUR, XXDG -> DOGE, ETH2.S -> ETH2.S (suffixes gérés par le moteur de cours) */
  const KR = { XXBT: 'BTC', XBT: 'BTC', XXDG: 'DOGE', XDG: 'DOGE', XETH: 'ETH', XETC: 'ETC', XLTC: 'LTC', XXRP: 'XRP', XXLM: 'XLM', XXMR: 'XMR', XZEC: 'ZEC', XREP: 'REP', XMLN: 'MLN', ZEUR: 'EUR', ZUSD: 'USD', ZGBP: 'GBP', ZCAD: 'CAD', ZJPY: 'JPY', ZCHF: 'CHF', ZAUD: 'AUD' };
  const kAsset = a => { a = String(a || '').trim().toUpperCase(); return KR[a] || a; };
  const up = a => String(a || '').trim().toUpperCase();
  /* « 0.01000000BTC » -> [0.01, 'BTC'] ; « 500 EUR » -> [500, 'EUR'] */
  function qtyCoin(v) { const m = String(v || '').replace(/,/g, '').trim().match(/^(-?[\d.]+(?:e-?\d+)?)\s*([A-Za-z0-9]+)$/i); return m ? [Math.abs(parseFloat(m[1])), m[2].toUpperCase()] : [NaN, '']; }
  function splitPair(p, hint) {
    p = up(p).replace(/[-_]/g, '/');
    if (p.includes('/')) { const [b, q] = p.split('/'); return [kAsset(b), kAsset(q)]; }
    if (hint && p.startsWith(hint)) return [hint, p.slice(hint.length)];
    for (const q of [...Object.keys(KR).filter(k => k.length === 4), ...QUOTES]) if (p.length > q.length && p.endsWith(q)) return [kAsset(p.slice(0, -q.length)), kAsset(q)];
    return [p, ''];
  }

  /* ---------- Colonnes génériques (Date, Type, Crypto, Quantité, Montant…) ---------- */
  const CUR = /(\(|\s|^)(eur|euros?|€|usd|\$|gbp|£|chf)(\)|\s|$)/g;
  const bare = h => norm(h).replace(/[()\[\]:]/g, ' ').replace(CUR, ' ').replace(/\s+/g, ' ').trim();
  const SYN = {
    date: ['date', 'date utc', 'utc time', 'timestamp', 'time', 'horodatage', 'datetime', 'date et heure', 'date heure', 'completed date', 'started date', 'jour', 'date de l operation', 'date operation'],
    type: ['type', 'transaction type', 'type de transaction', 'operation', 'type d operation', 'side', 'sens', 'nature', 'kind', 'action'],
    asset: ['crypto', 'cryptomonnaie', 'crypto monnaie', 'asset', 'actif', 'coin', 'symbol', 'symbole', 'token', 'jeton', 'currency', 'devise', 'monnaie', 'ticker', 'crypto asset'],
    qty: ['quantite', 'quantity', 'qty', 'qte', 'quantity transacted', 'amount asset', 'montant crypto', 'quantite crypto', 'nombre', 'volume', 'vol', 'executed', 'units', 'unites', 'crypto amount', 'amount crypto'],
    price: ['prix unitaire', 'unit price', 'price', 'prix', 'cours', 'rate', 'taux', 'spot price', 'price at transaction', 'spot price at transaction', 'prix par unite', 'market price'],
    eur: ['montant', 'montant total', 'montant fiat', 'valeur', 'valeur totale', 'value', 'total', 'total value', 'amount fiat', 'fiat amount', 'fiat amount inc fees', 'fiat value', 'subtotal', 'sous total', 'prix total', 'cout', 'cout total', 'cost', 'proceeds', 'net amount', 'montant net', 'somme'],
    fee: ['frais', 'fee', 'fees', 'commission', 'commissions', 'fees and or spread', 'frais de transaction'],
    ref: ['order id', 'trade id', 'id ordre', 'id de l ordre', 'reference ordre', 'order reference', 'numero d ordre'], // v2.62 : identifiant d'ordre liant vente et achat d'un échange
    desc: ['description', 'notes', 'note', 'remarque', 'remark', 'libelle', 'commentaire', 'comment', 'product', 'details']
  };
  const ORDER = ['date', 'type', 'asset', 'qty', 'eur', 'price', 'fee', 'ref', 'desc'];
  /* Devise d'une colonne de montant d'après son en-tête (« Montant USD », « Total ($) ») ; € par défaut. */
  const headCur = h => { const s = norm(h); return /usd|\$/.test(s) ? 'USD' : /gbp|£/.test(s) ? 'GBP' : /chf/.test(s) ? 'CHF' : 'EUR'; };
  function guessMap(head) {
    const h = head.map(bare), m = {}, used = new Set();
    const take = (f, i) => { m[f] = i; used.add(i); };
    for (const f of ORDER) { const i = SYN[f].map(c => h.findIndex((x, j) => x === c && !used.has(j))).find(i => i > -1); if (i != null && i > -1) take(f, i); }
    // « Amount » seul : quantité s'il n'y en a pas d'autre, sinon montant
    const am = h.findIndex((x, j) => (x === 'amount' || x === 'montant crypto') && !used.has(j));
    if (am > -1) { if (m.qty == null) take('qty', am); else if (m.eur == null) take('eur', am); }
    for (const f of ORDER) if (m[f] == null) { const i = h.findIndex((x, j) => !used.has(j) && x && SYN[f].some(c => c.length > 3 && (x.startsWith(c + ' ') || x.endsWith(' ' + c)))); if (i > -1) take(f, i); }
    if (m.eur != null) m.cur = headCur(head[m.eur]);
    return m;
  }
  /* Ligne d'en-têtes : la première des 25 premières lignes qui contient une date et une quantité/un montant reconnus. */
  function headerRow(rows) {
    for (let i = 0; i < Math.min(rows.length, 25); i++) { const r = rows[i] || [], m = guessMap(r.map(String)); if (m.date != null && (m.qty != null || m.asset != null) && r.filter(x => String(x).trim()).length >= 3) return i; }
    return 0;
  }

  /* ---------- CSV : octets bruts → texte (BOM UTF-8/UTF-16, UTF-8 strict, repli windows-1252) ---------- */
  function decodeCSV(buf) {
    const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf), dec = (e, o) => new TextDecoder(e, o).decode(b);
    let text, enc;
    if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) { text = dec('utf-8'); enc = 'UTF-8 (BOM)'; }
    else if (b[0] === 0xFF && b[1] === 0xFE) { text = dec('utf-16le'); enc = 'UTF-16 LE'; }
    else if (b[0] === 0xFE && b[1] === 0xFF) { text = dec('utf-16be'); enc = 'UTF-16 BE'; }
    else {
      let z0 = 0, z1 = 0; const n = Math.min(b.length, 4000); for (let k = 0; k < n; k++) if (!b[k]) (k % 2 ? z1++ : z0++);
      if (n > 3 && z1 > n / 6 && z0 < n / 50) { text = dec('utf-16le'); enc = 'UTF-16 LE'; }
      else if (n > 3 && z0 > n / 6 && z1 < n / 50) { text = dec('utf-16be'); enc = 'UTF-16 BE'; }
      else { try { text = dec('utf-8', { fatal: true }); enc = 'UTF-8'; } catch (e) { text = dec('windows-1252'); enc = 'windows-1252'; } }
    }
    const repl = (text.match(/\ufffd/g) || []).length;
    return { text: normText(text), enc, repl };
  }
  /* retours ligne, espaces insécables/fines, signes moins unicode */
  const normText = s => String(s).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/[\u00a0\u202f\u2007\u2009]/g, ' ').replace(/\u2212|[\u2012-\u2014](?=\s*\d)/g, '-');
  /* ---------- CSV : séparateur , ; tabulation ou |, guillemets, préambule, lignes courtes ---------- */
  function parseCSV(text) {
    if (text && typeof text === 'object' && !(typeof text === 'string')) { const d = decodeCSV(text); const r = parseCSV(d.text); r.info.enc = d.enc; r.info.repl = d.repl; return r; }
    text = normText(text);
    const split = d => { const rows = []; let row = [], f = '', q = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
        else if (c === '"' && f.trim() === '') { q = true; f = ''; } else if (c === d) { row.push(f); f = ''; }
        else if (c === '\n') { row.push(f); f = ''; if (row.some(x => x.trim() !== '')) rows.push(row); row = []; }
        else f += c;
      }
      row.push(f); if (row.some(x => x.trim() !== '')) rows.push(row); return rows; };
    // séparateur : le plus grand nombre de lignes au même nombre de colonnes (> 1) sur les 30 premières
    let best = null;
    for (const d of [';', ',', '\t', '|']) { const R = split(d).slice(0, 30), cnt = {}; R.forEach(r => { if (r.length > 1) cnt[r.length] = (cnt[r.length] || 0) + 1; });
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]; const sc = top ? top[1] * 1000 + +top[0] : 0; if (!best || sc > best.sc) best = { d, sc }; }
    const rows = split(best.d).map(r => r.map(x => x.trim())), info = { delim: best.d, short: [] };
    // lignes courtes après l'en-tête : cellules manquantes complétées par des champs vides (signalées), jamais décalées
    const hi = headerRow(rows), w = (rows[hi] || []).length;
    // ligne trop longue d'un champ : nombre décimal non mis entre guillemets (« 104 190,5 » coupé en deux) → recollé et signalé
    info.merged = [];
    for (let k = hi + 1; k < rows.length; k++) if (rows[k].length === w + 1 && best.d === ',') { const r = rows[k]; for (let j = 0; j < r.length - 1; j++) if (/^-?\d{1,3}(?: \d{3})*$|^-?\d+$/.test(r[j]) && /^\d+$/.test(r[j + 1])) { r.splice(j, 2, r[j] + ',' + r[j + 1]); info.merged.push(k + 1); break; } }
    for (let k = hi + 1; k < rows.length; k++) if (rows[k].length < w) { info.short.push(k + 1); while (rows[k].length < w) rows[k].push(''); }
    rows.info = info; return rows;
  }

  /* ---------- Formats de plateformes (en-têtes publiés) ---------- */
  const FORMATS = [
    { id: 'binance', label: 'Binance (historique des transactions)', need: ['utc time', 'account', 'operation', 'coin', 'change'] },
    /* v2.40 : export récent « Transaction History » : colonne « Time » (heure du fuseau indiqué « (UTC+1) » dans le bandeau ou le nom du fichier) */
    { id: 'binance', label: 'Binance (historique des transactions)', need: ['time', 'account', 'operation', 'coin', 'change'], localTime: true },
    { id: 'binance-trades', label: 'Binance (historique des trades)', need: ['date(utc)', 'pair', 'side', 'price', 'executed', 'amount', 'fee'] },
    { id: 'binance-trades-old', label: 'Binance (historique des trades)', need: ['date(utc)', 'market', 'type', 'price', 'amount', 'total', 'fee', 'fee coin'] },
    { id: 'binance-convert', label: 'Binance (Convert)', need: ['date', 'pair', 'sell', 'buy', 'price', 'status'] },
    { id: 'kraken-ledgers', label: 'Kraken (ledgers)', need: ['refid', 'time', 'type', 'asset', 'amount', 'fee'] },
    { id: 'kraken-trades', label: 'Kraken (trades)', need: ['pair', 'time', 'type', 'price', 'cost', 'fee', 'vol'] },
    { id: 'coinbase', label: 'Coinbase', need: ['timestamp', 'transaction type', 'asset', 'quantity transacted'] },
    { id: 'bitpanda', label: 'Bitpanda', need: ['transaction id', 'timestamp', 'transaction type', 'in/out', 'amount fiat', 'fiat', 'amount asset', 'asset'] }
  ];
  function detect(rows) {
    for (let i = 0; i < Math.min(rows.length, 25); i++) {
      const h = (rows[i] || []).map(x => norm(x));
      for (const f of FORMATS) if (f.need.every(n => n instanceof RegExp ? h.some(x => n.test(x)) : h.includes(n))) return { id: f.id, label: f.label, hi: i, col: n => h.indexOf(n), localTime: !!f.localTime };
    }
    return null;
  }

  /* Opérations « hors échange » communes */
  function kindOf(s) {
    s = norm(s);
    if (/airdrop|distribution|fork/.test(s)) return 'AIRDROP';
    if (/mining|minage/.test(s)) return 'INTEREST';
    if (/learn/.test(s)) return 'INTEREST';
    if (/stak|^earn|eth 2\.0|beth|launchpool|savings interest|simple earn.*(interest|reward)|locked rewards/.test(s)) return 'STAKING';
    if (/interest|reward|bonus|cashback|referral|commission rebate|commission history|learn|inflation|invite/.test(s)) return 'INTEREST';
    if (/gift|crypto box|cadeau|donation/.test(s)) return 'GIFT';
    return null;
  }
  /* Mouvements internes (aucun changement de propriétaire) : ignorés */
  const INTERNAL = /transfer between|transfer funds|main and funding|spot account and|subscription|redemption|savings purchase|staking purchase|allocation|deallocation|autoallocate|migration|spottostaking|stakingfromspot|stakingtospot|spotfromstaking|spottofutures|spotfromfutures|exchange deposit|exchange withdrawal|pro withdrawal|pro deposit|transfer\(stake\)|transfer\(unstake\)|transfer \(stake\)|transfer \(unstake\)|isolated margin|cross margin|futures|^margin/;

  /* Groupe de jambes (même horodatage / même refid) -> achat, vente ou échange. legs : { asset, d (signé), fee? } */
  function fromLegs(legs, base, push, opt) {
    const net = {}; legs.forEach(l => { if (l.asset) net[l.asset] = (net[l.asset] || 0) + l.d; });
    const fees = {}; (opt.fees || []).forEach(l => { if (l.asset) fees[l.asset] = (fees[l.asset] || 0) + Math.abs(l.d); });
    const ins = Object.keys(net).filter(a => net[a] > 1e-12), outs = Object.keys(net).filter(a => net[a] < -1e-12);
    const fIn = ins.filter(a => FIAT.includes(a)), fOut = outs.filter(a => FIAT.includes(a)), cIn = ins.filter(a => !FIAT.includes(a)), cOut = outs.filter(a => !FIAT.includes(a));
    const val = (fiat, q) => fiat === 'EUR' ? { eur: q } : { eur: 0, cur: fiat, valCur: q, fxPending: true };
    const feeOf = (a, fiat) => { const o = {}; if (fees[fiat] && fiat === 'EUR') { o.fee = fees[fiat]; delete fees[fiat]; } else if (fees[fiat]) { o.feeCur = fees[fiat]; delete fees[fiat]; } if (fees[a]) { o.feeQty = fees[a]; delete fees[a]; } return o; };
    let ok = false;
    if (fOut.length === 1 && cIn.length === 1 && !cOut.length) { const q = net[cIn[0]], fe = feeOf(cIn[0], fOut[0]); if (fe.feeQty) fe.feeQty = Math.min(fe.feeQty, q); push(Object.assign({ type: 'BUY', asset: cIn[0], qty: q }, val(fOut[0], -net[fOut[0]]), fe)); ok = true; }
    else if (cOut.length === 1 && fIn.length === 1 && !cIn.length) { push(Object.assign({ type: opt.pay ? 'PAY' : 'SELL', asset: cOut[0], qty: -net[cOut[0]] }, val(fIn[0], net[fIn[0]]), feeOf(cOut[0], fIn[0]))); ok = true; }
    else if (cOut.length >= 1 && cIn.length >= 1 && !fIn.length && !fOut.length) { cOut.forEach((a, k) => push({ type: 'EXCH_OUT', asset: a, qty: -net[a], eur: 0, seq: k })); cIn.forEach((a, k) => push({ type: 'EXCH_IN', asset: a, qty: net[a], eur: 0, seq: 10 + k })); ok = true; }
    else if (!cOut.length && !cIn.length) ok = true; // change de devises fiat : ignoré
    else { cIn.forEach(a => push({ type: 'RECEIVE', asset: a, qty: net[a], eur: 0 })); cOut.forEach(a => push({ type: 'SEND', asset: a, qty: -net[a], eur: 0 })); }
    Object.keys(fees).filter(a => !FIAT.includes(a) && fees[a] > 0).forEach(a => push({ type: 'FEE', asset: a, qty: fees[a], eur: 0, rawType: 'Frais' }));
    return ok;
  }

  /* v2.40 : décalage fixe « (UTC+1) », « (UTC-05:00) »… lu dans le bandeau au-dessus de l'en-tête, sinon dans le nom du fichier.
     Décalage FIXE (ms) : « UTC+1 » ne veut pas dire heure de Paris (pas de passage à l'heure d'été). null si absent ou ambigu. */
  function fixedOffset(rows, hi, name) {
    const RE = /\(\s*UTC\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?\s*\)/gi, found = new Set();
    const scan = s => { for (const m of String(s == null ? '' : s).matchAll(RE)) { const h = +m[2], mi = +(m[3] || 0); if (h <= 14 && mi < 60) found.add((m[1] === '-' ? -1 : 1) * (h * 60 + mi) * 60000); } };
    const fromRows = new Set(); (rows || []).slice(0, Math.max(0, hi)).forEach(r => (r || []).forEach(scan)); found.forEach(x => fromRows.add(x));
    if (fromRows.size === 1) return [...fromRows][0]; if (fromRows.size > 1) return null;
    scan(name); return found.size === 1 ? [...found][0] : null;
  }
  /* ---------- v3.03 : autres plateformes ----------
     Colonnes, signes et frais d'après la structure des exports (documentation des plateformes et lecteurs open source ; aucun code repris, aucun fichier réel).
     Règle commune : une opération inconnue n'est jamais devinée, elle est signalée « non lue ». Les produits dérivés ne sont pas traités et sont signalés. */
  const TIME = /^,?(filled )?time( of update)?\(utc([+-]\d{2}:\d{2})?\)$/;
  FORMATS.push(
    { id: 'cryptocom', label: 'Crypto.com (application)', need: ['timestamp (utc)', 'transaction description', 'currency', 'amount', 'to currency', 'to amount', 'native currency', 'native amount', 'transaction kind'] },
    { id: 'bitstamp', label: 'Bitstamp', need: ['type', 'subtype', 'datetime', 'amount', 'amount currency', 'value', 'value currency', 'fee', 'fee currency'] },
    { id: 'bitstamp-old', label: 'Bitstamp (ancien export)', need: ['type', 'datetime', 'account', 'amount', 'value', 'rate', 'fee', 'sub type'] },
    { id: 'kucoin-trades', label: 'KuCoin (ordres exécutés)', need: ['symbol', 'side', 'filled amount', 'filled volume', 'fee', 'fee currency'] },
    { id: 'kucoin-trades-old', label: 'KuCoin (ancien export)', need: ['tradecreatedat', 'symbol', 'side', 'price', 'size', 'funds', 'fee', 'feecurrency'] },
    { id: 'kucoin-convert', label: 'KuCoin (Convert)', need: ['payment account', 'sell', 'buy', 'status', TIME] },
    { id: 'kucoin-moves', label: 'KuCoin (dépôts, retraits)', need: ['uid', 'account type', 'coin', 'amount', 'fee', 'transfer network', 'status'] },
    { id: 'okx-trading', label: 'OKX (compte Trading)', need: ['order id', 'time', 'trade type', 'amount', 'fee', 'balance change', 'balance'] },
    { id: 'okx-funding', label: 'OKX (compte Funding)', need: ['time', 'type', 'amount', 'before balance', 'after balance', 'symbol'] },
    { id: 'bybit-uta', label: 'Bybit (compte Unified Trading)', need: ['currency', 'contract', 'type', 'direction', 'filled price', 'fee paid', 'cash flow', 'change'] },
    { id: 'bybit-funding', label: 'Bybit (compte Funding)', need: ['date & time(utc)', 'coin', 'qty', 'type', 'account balance', 'description'] },
    { id: 'bybit-spot', label: 'Bybit (compte Spot)', need: ['type', 'coin', 'amount', 'wallet balance', 'time(utc)'] },
    { id: 'gate-trades', label: 'Gate.io (historique Spot)', need: ['time', 'trade type', 'market', 'deal amount', 'total', 'fee'] },
    { id: 'gate-withdrawals', label: 'Gate.io (retraits)', need: ['time', 'coin', 'amount', 'trading fee', 'amount received', 'status'] },
    { id: 'gate-deposits', label: 'Gate.io (dépôts)', need: ['order id', 'time', 'address', 'txid', 'coin', 'amount', 'status'] },
    { id: 'gate', label: 'Gate.io (journal)', need: ['time', 'action desc', 'action data', 'type', 'change amount'] },
    { id: 'bitget', label: 'Bitget', need: ['order', 'date', 'coin', 'type', 'amount', 'fee', 'available'] },
    { id: 'mexc-trades', label: 'MEXC (trades)', need: ['pairs', 'side', 'filled price', 'executed amount', 'total', 'fee', 'role'] },
    { id: 'mexc-deposits', label: 'MEXC (dépôts)', need: ['status', 'crypto', 'network', 'deposit amount', 'txid'] },
    { id: 'mexc-withdrawals', label: 'MEXC (retraits)', need: ['status', 'crypto', 'network', 'request amount', 'trading fee', 'settlement amount'] },
    { id: 'bitfinex-trades', label: 'Bitfinex (trades)', need: ['pair', 'amount', 'price', 'fee', 'fee currency', 'date', 'order id'] },
    { id: 'bitfinex-moves', label: 'Bitfinex (dépôts, retraits)', need: ['currency', 'status', 'amount', 'fees', 'description', 'transaction id'] },
    { id: 'gemini', label: 'Gemini', need: ['date', 'time (utc)', 'type', 'symbol', 'specification', 'liquidity indicator'] },
    { id: 'swissborg', label: 'SwissBorg', need: ['local time', 'time in utc', 'type', 'currency', 'gross amount', 'fee', 'net amount', 'note'] },
    { id: 'nexo', label: 'Nexo', need: ['transaction', 'type', 'input currency', 'input amount', 'output currency', 'output amount', 'details'] },
    { id: 'nexo-pro', label: 'Nexo Pro (trades)', need: ['timestamp', 'pair', 'side', 'executedprice', 'filledamount', 'tradingfee', 'feecurrency', 'status'] },
    { id: 'bitvavo', label: 'Bitvavo', need: ['timezone', 'date', 'time', 'type', 'currency', 'amount', 'received / paid currency', 'received / paid amount', 'fee currency', 'fee amount'] },
    { id: 'ledger', label: 'Ledger (Ledger Live)', need: ['operation date', 'currency ticker', 'operation type', 'operation amount', 'operation fees'] }
  );
  /* Heure murale (sans fuseau) d'une zone IANA -> instant UTC (changement d'heure compris) */
  function zoned(ms, tz) {
    const f = zoned[tz] || (zoned[tz] = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const wall = t => { const p = {}; f.formatToParts(t).forEach(x => { p[x.type] = +x.value; }); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); };
    let u = ms; for (let k = 0; k < 2; k++) u += ms - wall(u); return u;
  }
  const NO_TZ = 'fuseau des heures non indiqué : heures lues en UTC, à vérifier';
  /* c : { rows, head, body, hi, col, g, push, single, bad, skipped, out, setLine, note } */
  function parsePlatform(id, c) {
    const { g, push, single, bad, skipped } = c, n = (r, k) => num(g(r, k), 'EN'), abs = (r, k) => { const x = Math.abs(n(r, k)); return isFinite(x) ? x : 0; };
    let deriv = 0; const groups = new Map();
    const t0 = v => utc(String(v == null ? '' : v).trim().replace(/^(\d{4}-\d{2}-\d{2}[ T])(\d):/, '$10$2:'));
    const each = f => c.body.forEach((r, i) => { if (!r || !r.some(x => String(x == null ? '' : x).trim() !== '') || /^no matching records/i.test(String(r[0] || ''))) return; c.setLine(c.hi + i + 2); if (f(r, i) === false) bad.push(i); });
    const trade = (date, raw, legs, fees, opt) => fromLegs(legs, null, t => push(Object.assign(t, opt && opt.val && /^EXCH/.test(t.type) ? { val: opt.val } : {}), date, raw), Object.assign({ fees: (fees || []).filter(x => x.asset && x.d > 0) }, opt || {}));
    const pairTrade = (date, raw, buy, b, bq, q, qq, fa, fq, opt) => { if (!isFinite(date) || !b || !q || !(bq > 0) || !(qq >= 0)) return false; trade(date, raw, [{ asset: b, d: buy ? bq : -bq }, { asset: q, d: buy ? -qq : qq }], [{ asset: fa, d: fq }], opt); };
    const move = (date, raw, isIn, a, q, fee, opt) => { if (!isFinite(date) || !a || !(q >= 0)) return false; if (FIAT.includes(a)) { skipped.push(raw); return; } if (q > 0) push(Object.assign({ type: isIn ? 'RECEIVE' : 'SEND', asset: a, qty: q, eur: 0 }, !isIn && fee > 0 ? { feeQty: fee } : {}, opt || {}), date, raw); };
    const reward = (date, raw, a, q, type, val) => { if (!isFinite(date) || !a || !isFinite(q)) return false; if (FIAT.includes(a) || !q) { skipped.push(raw); return; } push(Object.assign({ type: q < 0 ? 'FEE' : type || kindOf(raw) || 'INTEREST', asset: a, qty: q, eur: q > 0 && val && val.cur === 'EUR' ? val.amt : 0 }, val ? { val } : {}), date, raw); };
    /* Jambes sur plusieurs lignes : même clé, ou même famille à « tol » ms près et de sens opposé */
    const leg = (key, date, raw, a, d, fee, o) => { o = o || {}; let G = groups.get(key);
      if (!G && o.tol) for (const [k, x] of groups) if (x.fam === o.fam && Math.abs(x.date - date) <= o.tol && x.legs.every(l => Math.sign(l.d) !== Math.sign(d))) { G = x; key = k; break; }
      if (!G) { G = { date, raw, legs: [], fees: [], fam: o.fam, pay: o.pay, line: c.line(), i: o.i }; groups.set(key, G); }
      if (d) G.legs.push({ asset: a, d }); if (fee > 0) G.fees.push({ asset: a, d: fee }); };
    const flush = lone => { for (const G of groups.values()) { c.setLine(G.line); const s = new Set(G.legs.map(l => Math.sign(l.d))); if (!G.legs.length && !G.fees.length) continue; if (s.size < 2 && lone && lone(G)) continue; trade(G.date, G.raw, G.legs, G.fees, { pay: G.pay }); } };
    const cancel = (a, q) => { for (let j = c.out.length - 1; j >= 0; j--) { const t = c.out[j]; if (t.type === 'SEND' && t.asset === a && Math.abs(t.qty - q) <= 1e-9 * Math.max(1, q)) { c.out.splice(j, 1); return true; } } return false; };
    const okSt = s => /success|succeed|complete|credited|done|confirmed|executed|filled/i.test(s) && !/fail|unsuccess|incomplete/i.test(s);

    if (id === 'cryptocom') {
      each((r, i) => { const date = t0(g(r, 'timestamp (utc)')), k = norm(g(r, 'transaction kind')).replace(/ /g, '_'), raw = g(r, 'transaction kind') || g(r, 'transaction description'), a = up(g(r, 'currency')), q = n(r, 'amount'), b = up(g(r, 'to currency')), bq = n(r, 'to amount');
        const cur = up(g(r, 'native currency')), nv = abs(r, 'native amount'), val = nv && FIAT.includes(cur) ? { cur, amt: nv } : null;
        if (!isFinite(date) || !a || !isFinite(q)) return false;
        if (/(^|_)(swap)_(credited|debited)$/.test(k)) { leg(k.replace(/_(credited|debited)$/, '') + date, date, raw, a, q, 0); return; }
        if (/^dust_conversion/.test(k)) { leg('dust' + date, date, raw, a, q, 0); return; }
        if (b && isFinite(bq) && bq > 0) return pairTrade(date, raw, true, b, bq, a, Math.abs(q), '', 0, { val });
        if (/lock$|_precredit|earn_program|supercharger_(deposit|withdrawal)|council_node|dpos\.(un)?staking|dpos_lock|lockup_upgrade/.test(k)) { skipped.push(raw); return; }
        if (/crypto_purchase/.test(k)) return val ? pairTrade(date, raw, q > 0, a, Math.abs(q), cur, nv, '', 0) : false;
        if (/^(crypto_payment|card_top_up)/.test(k) && q < 0) return FIAT.includes(a) ? undefined : val ? trade(date, raw, [{ asset: a, d: q }, { asset: cur, d: nv }], [], { pay: true }) && undefined : false;
        if (/revert/.test(k)) return reward(date, raw, a, q, 'INTEREST', val);
        if (/interest|reward|referral|cashback|bonus_paid|rebate|reimbursement|admin_wallet_credited|rewards_platform/.test(k) && !/exchange_deposit/.test(k)) return reward(date, raw, a, q, /interest.*dpos|dpos.*interest|supercharger|stake/.test(k) ? 'STAKING' : 'INTEREST', val);
        if (/deposit|withdrawal|transfer/.test(k)) return move(date, raw, q > 0, a, Math.abs(q), 0);
        if (FIAT.includes(a)) { skipped.push(raw); return; } return false; });
      flush();
    }
    else if (id === 'bitstamp' || id === 'bitstamp-old') {
      const old = id === 'bitstamp-old', qa = (r, k) => old ? qtyCoin(g(r, k)) : [abs(r, k), up(g(r, k + ' currency'))];
      const bd = v => { const m = String(v || '').match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4}), (\d{1,2}):(\d{2}) ?([AP]M)$/i); return m ? Date.UTC(+m[3], 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase()) / 3, +m[2], +m[4] % 12 + (/pm/i.test(m[6]) ? 12 : 0), +m[5]) : t0(v); };
      each(r => { const date = bd(g(r, 'datetime')), ty = norm(g(r, 'type')), sub = norm(g(r, old ? 'sub type' : 'subtype')), [q, a] = qa(r, 'amount'), [v, b] = qa(r, 'value'), [f, fa] = qa(r, 'fee');
        if (ty === 'market') return /^(buy|sell)$/.test(sub) ? pairTrade(date, sub.toUpperCase(), sub === 'buy', a, q, b, v, fa, f || 0) : false;
        if (/deposit/.test(ty)) return move(date, g(r, 'type'), true, a, q); if (/withdrawal|payment/.test(ty)) return move(date, g(r, 'type'), false, a, q, fa === a ? f : 0);
        if (/reward/.test(ty)) return reward(date, g(r, 'type'), a.replace(/^ETH2R?$/, 'ETH'), q, 'STAKING'); return false; });
    }
    else if (/^kucoin/.test(id)) {
      const hx = c.head.findIndex(h => id === 'kucoin-trades' ? /^filled time/.test(h) : /^,?time/.test(h)), of = (c.head[hx] || '').match(/\(utc([+-])?(\d{2})?:?(\d{2})?\)/);
      const off = of ? (of[1] === '-' ? -1 : 1) * ((+of[2] || 0) * 60 + (+of[3] || 0)) * 60000 : 8 * 3600e3, dt = v => t0(v) - off; // sans fuseau : KuCoin écrivait en UTC+8
      if (id === 'kucoin-trades' || id === 'kucoin-trades-old') { const o = id === 'kucoin-trades-old';
        each(r => { const [b, q] = splitPair(g(r, 'symbol')), side = norm(g(r, 'side')); if (!/^(buy|sell)$/.test(side)) return false;
          return pairTrade(dt(o ? g(r, 'tradecreatedat') : r[hx]), side.toUpperCase(), side === 'buy', b, abs(r, o ? 'size' : 'filled amount'), q, abs(r, o ? 'funds' : 'filled volume'), up(g(r, o ? 'feecurrency' : 'fee currency')), abs(r, 'fee')); }); }
      else if (id === 'kucoin-convert') each(r => { if (!okSt(g(r, 'status'))) { skipped.push('Convert ' + g(r, 'status')); return; } const [sq, s] = qtyCoin(g(r, 'sell')), [bq, b] = qtyCoin(g(r, 'buy')); return pairTrade(dt(r[hx]), 'Convert', true, b, bq, s, sq, '', 0); });
      else { const out = c.col('withdrawal address/account') > -1;
        each(r => { if (!okSt(g(r, 'status'))) { skipped.push((out ? 'Withdrawal ' : 'Deposit ') + g(r, 'status')); return; } return move(dt(r[hx]), out ? 'Withdrawal' : 'Deposit', !out, up(g(r, 'coin')), abs(r, 'amount'), abs(r, 'fee')); }); }
    }
    else if (/^okx/.test(id)) {
      const pre = c.rows.slice(0, c.hi).flat().join(' ').match(/time zone\s*:?\s*UTC\s*([+-]\s*\d{1,2})?(?::?(\d{2}))?/i), off = pre ? ((+String(pre[1] || '0').replace(/\s/g, '')) * 60) * 60000 : 0; if (!pre) c.note(NO_TZ); const dt = v => t0(v) - off;
      if (id === 'okx-funding') each(r => { const date = dt(g(r, 'time')), ty = g(r, 'type'), nt = norm(ty), a = up(g(r, 'symbol')), q = n(r, 'amount'); if (!isFinite(q)) return false;
        if (/subscription|redemption|^stake$|^redeem|unified trading account|trading account|^(to|from) /.test(nt)) { skipped.push(ty); return; }
        if (/^deposit|^received/.test(nt)) return move(date, ty, true, a, Math.abs(q)); if (/^withdrawal/.test(nt)) return move(date, ty, false, a, Math.abs(q), abs(r, 'fee'));
        if (/yield|interest|rebate|reward|earn|airdrop|bonus/.test(nt)) return reward(date, ty, a, q, /airdrop/.test(nt) ? 'AIRDROP' : /yield|earn/.test(nt) ? 'STAKING' : 'INTEREST'); return false; });
      else { const ux = c.col('balance unit') > -1 ? c.col('balance unit') : c.head.lastIndexOf('unit'), act = c.col('action') > -1 ? 'action' : 'type';
        each(r => { const tt = norm(g(r, 'trade type')), side = norm(g(r, act)), a = up(r[ux]), date = dt(g(r, 'time')); if (/^transfer/.test(tt)) { skipped.push('Transfer'); return; }
          if (tt !== 'spot') { deriv++; return; } let d = n(r, 'balance change'); if (!isFinite(date) || !a) return false; const f = abs(r, 'fee'), fu = c.col('fee unit') > -1 ? up(g(r, 'fee unit')) : a;
          if (!d) d = (side === 'sell' ? -1 : 1) * abs(r, 'amount'); else if (d > 0 && fu === a) d += f; // solde net de frais -> brut, frais à part
          leg('o' + (g(r, 'order id') || date), date, side === 'buy' || side === 'sell' ? 'Spot' : 'Convert', a, d, 0); if (f) groups.get('o' + (g(r, 'order id') || date)).fees.push({ asset: fu || a, d: f }); });
        flush(); }
    }
    else if (id === 'bybit-uta') { const act = c.col('action') > -1, tx = c.head.findIndex(h => /^time/.test(h));
      each((r, i) => { const date = t0(r[tx]), ty = norm(g(r, 'type')).replace(/ /g, ''), ac = act ? norm(g(r, 'action')) : '', a = up(g(r, 'currency')), d = n(r, 'change'), f = abs(r, 'fee paid'); if (!isFinite(date) || !a) return false;
        if (/^transfer/.test(ty)) { skipped.push('Transfer'); return; }
        if (ty === 'deposit' || ty === 'withdraw') return move(date, ty, ty === 'deposit', a, abs(r, 'cash flow') || Math.abs(d), f);
        if (/^exchange(in|out)$/.test(ty)) { leg('x' + date, date, 'Convert', a, d, 0); return; }
        if (ty === 'trade' && act && !/open|close/.test(ac)) { if (!isFinite(d)) return false; leg('t' + date + g(r, 'contract'), date, 'Spot', a, d > 0 ? d + f : d, f); return; }
        if (ty === '--' || ty === '') { leg('d' + date, date, '--', a, d, 0); return; }
        if (/trade|settlement|funding|liquidation|delivery|bonus/.test(ty)) { deriv++; return; } return false; });
      flush(G => { if (G.raw !== '--') return false; skipped.push('Earn'); return true; }); // ligne « -- » seule : souscription/rachat interne
    }
    else if (id === 'bybit-funding') {
      each((r, i) => { const date = t0(g(r, 'date & time(utc)')), ty = g(r, 'description') || g(r, 'type'), nt = norm(ty), a = up(g(r, 'coin')), q = n(r, 'qty'); if (!isFinite(date) || !a || !isFinite(q)) return false;
        if (/^convert$|auto-conversion/.test(nt)) { leg('c' + i, date, 'Convert', a, q, 0, { tol: 1500, fam: 'c' }); return; }
        if (nt === 'purchase' || nt === 'coin purchase') { if (FIAT.includes(a) && q < 0) { skipped.push(ty); return; } leg('p' + i, date, 'Bybit Card', a, q, 0, { tol: 1500, fam: 'p', pay: true }); return; }
        if (/withdrawal cancel/.test(nt)) return cancel(a, Math.abs(q)) ? undefined : false;
        if (/interest|yield/.test(nt)) return reward(date, ty, a, q, /yield/.test(nt) ? 'STAKING' : 'INTEREST'); if (/airdrop/.test(nt)) return reward(date, ty, a, q, 'AIRDROP');
        if (/^transfer (to|from)|subscription|redemption|launchpool|freeze|refund/.test(nt)) { skipped.push(ty); return; }
        if (nt === 'deposit' || nt === 'withdrawal') return move(date, ty, nt === 'deposit', a, Math.abs(q)); if (/bonus|reward|rebate|cashback|referral/.test(nt)) return reward(date, ty, a, q, 'INTEREST'); return false; });
      flush();
    }
    else if (id === 'bybit-spot') {
      each((r, i) => { const date = t0(g(r, 'time(utc)')), ty = g(r, 'type'), nt = norm(ty), a = up(g(r, 'coin')), q = n(r, 'amount'); if (!isFinite(date) || !a || !isFinite(q)) return false;
        if (nt === 'trade') { leg('t' + date, date, 'Spot', a, q, 0); return; } if (nt === 'tradingfee') { leg('t' + date, date, 'Spot', a, 0, Math.abs(q)); return; }
        if (/smallbalance/.test(nt)) { leg('s' + i, date, 'Convert', a, q, 0, { tol: 1500, fam: 's' }); return; }
        if (/^commitmentforlaunchpad$|^airdropassetincrease$/.test(nt)) { leg('l' + i, date, 'Launchpad', a, q, 0, { tol: 1500, fam: 'l' }); return; }
        if (/internalaccounttransfer|savings/.test(nt)) { skipped.push(ty); return; } if (nt === 'userdeposit') return move(date, ty, true, a, Math.abs(q)); if (nt === 'userwithdrawal' || (nt === '' && q < 0)) return move(date, ty || 'Withdrawal', false, a, Math.abs(q)); return false; });
      flush(G => { if (G.fam !== 'l' || !G.legs.length || G.legs[0].d < 0) return false; G.legs.forEach(l => push({ type: 'AIRDROP', asset: l.asset, qty: l.d, eur: 0 }, G.date, 'Airdrop')); return true; });
    }
    else if (id === 'gate-trades') each(r => { const side = norm(g(r, 'trade type')), [bq, b] = qtyCoin(g(r, 'deal amount')), [qq, q] = qtyCoin(g(r, 'total')), [fq, fa] = qtyCoin(g(r, 'fee')); if (!/^(buy|sell)$/.test(side)) return false;
      return pairTrade(t0(g(r, 'time')), side.toUpperCase(), side === 'buy', b, bq, q, qq, fa === 'POINT' ? '' : fa, fq || 0); }); // POINT : points de réduction Gate, pas une crypto
    else if (id === 'gate-deposits' || id === 'gate-withdrawals') { const out = id === 'gate-withdrawals'; each(r => { if (!okSt(g(r, 'status'))) { skipped.push(g(r, 'status')); return; } const f = out ? abs(r, 'trading fee') : 0; return move(t0(g(r, 'time')), out ? 'Withdrawal' : 'Deposit', !out, up(g(r, 'coin')), abs(r, 'amount') - f, f); }); }
    else if (id === 'gate') {
      each(r => { const date = t0(g(r, 'time')), ty = g(r, 'action desc'), nt = norm(ty), a = up(g(r, 'type')), q = n(r, 'change amount'), key = g(r, 'action data') || date; if (!isFinite(date) || !a || !isFinite(q)) return false;
        if (/^order|^trad(e|ing) fee/.test(nt)) { if (a === 'POINT') return; if (/fee/.test(nt)) leg('o' + key, date, 'Spot', a, 0, Math.abs(q)); else leg('o' + key, date, 'Spot', a, q, 0); return; }
        if (/^dust swap/.test(nt)) { leg('d' + key, date, 'Dust Swap', a, q, 0); return; } if (/^deposit/.test(nt)) return move(date, ty, true, a, Math.abs(q)); if (/^withdraw/.test(nt)) return move(date, ty, false, a, Math.abs(q));
        if (/airdrop/.test(nt)) return reward(date, ty, a, q, 'AIRDROP'); if (/interest|rebate|reward|bonus/.test(nt)) return reward(date, ty, a, q, 'INTEREST'); return false; });
      flush();
    }
    else if (id === 'bitget') { c.note(NO_TZ);
      each((r, i) => { const date = t0(g(r, 'date')), ty = g(r, 'type'), nt = norm(ty), a = up(g(r, 'coin')), q = n(r, 'amount'), f = abs(r, 'fee'); if (!isFinite(date) || !a || !isFinite(q)) return false;
        if (/^(buy|sell|exchange (spending|income)|consumption|gains|launchx (expense|income))$/.test(nt)) { const k = (/^(buy|sell)$/.test(nt) ? 's' : /^exch/.test(nt) ? 'x' : /^launch/.test(nt) ? 'l' : 'c') + date; leg(k, date, /^(buy|sell)$/.test(nt) ? 'Spot' : 'Convert', a, q, f); return; }
        if (/^(financial|subscribe|redeem|redemption|pre-deposit|deposit frozen)$/.test(nt)) { skipped.push(ty); return; } if (/fee deduct/.test(nt)) return reward(date, ty, a, -Math.abs(q));
        if (/^interest|voucher|reward|airdrop/.test(nt)) return reward(date, ty, a, q, /airdrop/.test(nt) ? 'AIRDROP' : 'INTEREST'); if (/trading bot/.test(nt)) return false;
        if (/deposit|withdrawal|transfer (in|out)|^received/.test(nt)) return move(date, ty, q > 0, a, Math.abs(q), f); return false; });
      flush();
    }
    else if (/^mexc/.test(id)) { const tx = c.head.findIndex(h => /^time/.test(h)), of = (c.head[tx] || '').match(/utc([+-]\d{2}):?(\d{2})/), off = of ? +of[1] * 3600e3 : 0; if (!of) c.note(NO_TZ); const dt = v => t0(v) - off;
      if (id === 'mexc-trades') each(r => { const [b, q] = splitPair(g(r, 'pairs')), side = norm(g(r, 'side')), F0 = qtyCoin(g(r, 'fee')); if (!/^(buy|sell)$/.test(side)) return false; return pairTrade(dt(r[tx]), side.toUpperCase(), side === 'buy', b, abs(r, 'executed amount'), q, abs(r, 'total'), F0[1] || q, F0[1] ? F0[0] : abs(r, 'fee')); });
      else { const out = id === 'mexc-withdrawals'; each(r => { if (!okSt(g(r, 'status'))) { skipped.push(g(r, 'status')); return; } const net = out ? abs(r, 'settlement amount') || abs(r, 'request amount') - abs(r, 'trading fee') : abs(r, 'deposit amount'); return move(dt(r[tx]), out ? 'Withdrawal' : 'Deposit', !out, up(g(r, 'crypto')).replace(/[-(].*$/, ''), net, out ? abs(r, 'trading fee') : 0); }); }
    }
    else if (/^bitfinex/.test(id)) { const dk = id === 'bitfinex-trades' || c.col('date') > -1 ? 'date' : 'updated', BF = a => ({ UST: 'USDT', UDC: 'USDC' })[a] || a;
      const two = c.body.map(r => String(g(r, dk) || '').match(/^(\d{2})-(\d{2})-(\d{2,4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/)), us = two.some(m => m && +m[2] > 12); // JJ-MM-AA par défaut ; MM-JJ-AA si le fichier le prouve
      const dt = v => { const m = String(v || '').match(/^(\d{2})-(\d{2})-(\d{2,4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/); return m ? Date.UTC(m[3].length === 2 ? 2000 + +m[3] : +m[3], (us ? +m[1] : +m[2]) - 1, us ? +m[2] : +m[1], +m[4], +m[5], +(m[6] || 0)) : t0(v); };
      if (id === 'bitfinex-trades') each(r => { const [b, q] = String(g(r, 'pair')).split(/[/:]/).map(x => BF(up(x))), d = n(r, 'amount'); return pairTrade(dt(g(r, 'date')), d > 0 ? 'BUY' : 'SELL', d > 0, b, Math.abs(d), q, Math.abs(d) * abs(r, 'price'), BF(up(g(r, 'fee currency'))), abs(r, 'fee')); });
      else each(r => { if (!okSt(g(r, 'status'))) { skipped.push(g(r, 'status')); return; } const d = n(r, 'amount'); if (!d) return false; return move(dt(g(r, dk)), d > 0 ? 'Deposit' : 'Withdrawal', d > 0, BF(up(g(r, 'currency'))), Math.abs(d), abs(r, 'fees')); });
    }
    else if (id === 'gemini') { const cell = (r, k) => { const x = String(g(r, k) == null ? '' : g(r, k)).replace(/[^\d.eE+-]/g, ''); return Math.abs(parseFloat(x)) || 0; };
      each(r => { const ty = norm(g(r, 'type')), sy = up(g(r, 'symbol')); if (!ty && !sy) return; if (/PERP$/.test(sy)) { deriv++; return; } const date = t0(g(r, 'date')), amt = a => cell(r, norm(a + ' amount ' + a)), fee = a => cell(r, norm('fee (' + a + ') ' + a));
        if (ty === 'buy' || ty === 'sell') { let b = '', q = ''; for (const h of c.head) { const m = h.match(/^(\S+) amount \1$/); if (m && sy.endsWith(up(m[1])) && sy.length > m[1].length && c.col(norm(sy.slice(0, -m[1].length) + ' amount ' + sy.slice(0, -m[1].length))) > -1) { q = up(m[1]); b = sy.slice(0, -q.length); } }
          return b ? pairTrade(date, ty.toUpperCase(), ty === 'buy', b, amt(b), q, amt(q), q, fee(q)) : false; }
        if (ty === 'credit' || ty === 'debit') return /earn|interest|reward|staking/i.test(g(r, 'specification')) ? /redeem|redemption|transfer/i.test(g(r, 'specification')) ? void skipped.push(g(r, 'specification')) : reward(date, g(r, 'specification'), sy, ty === 'credit' ? amt(sy) : -amt(sy), 'INTEREST') : move(date, g(r, 'type'), ty === 'credit', sy, amt(sy), fee(sy)); return false; });
    }
    else if (id === 'swissborg') { const cx = c.head.findIndex(h => /^gross amount \(\w{3}\)/.test(h)), cur = cx > -1 ? up(c.head[cx].match(/\((\w{3})\)/)[1]) : '';
      each(r => { const date = t0(g(r, 'time in utc')), ty = g(r, 'type'), nt = norm(ty), a = up(g(r, 'currency')), q = abs(r, 'gross amount'), f = abs(r, 'fee'), v = cx > -1 ? Math.abs(num(r[cx], 'EN')) : NaN, val = v > 0 && FIAT.includes(cur) ? { cur, amt: v } : null; if (!isFinite(date) || !a) return false;
        if (nt === 'buy' || nt === 'sell') { leg('t' + date, date, 'Exchange', a, nt === 'buy' ? q : -q, f); return; } if (nt === 'deposit') return move(date, ty, true, a, q - f); if (nt === 'withdrawal') return move(date, ty, false, a, q - f, f);
        if (/payout|fee adjustment/.test(nt)) return reward(date, ty, a, q - f, /yield/i.test(g(r, 'note')) ? 'STAKING' : 'INTEREST', val); return false; });
      flush();
    }
    else if (id === 'nexo') { const ux = c.col('date / time (utc)'), X = a => ({ EURX: 'EUR', GBPX: 'GBP', BNBN: 'BNB', NEXONEXO: 'NEXO', NEXOBNB: 'NEXO', NEXOBEP2: 'NEXO', USDTERC: 'USDT' })[a] || a; // EURX / GBPX : solde en monnaie chez Nexo
      each(r => { const ty = g(r, 'type'), nt = norm(ty).replace(/ /g, ''), raw = String(g(r, 'details') || ''); if (/rejected/i.test(raw)) { skipped.push('rejected'); return; }
        const date = ux > -1 ? t0(r[ux]) : zoned(t0(g(r, 'date / time')), 'Europe/Zurich'), ia = up(g(r, 'input currency')), oa = up(g(r, 'output currency')), a = X(ia), b = X(oa), iq = n(r, 'input amount'), oq = abs(r, 'output amount'), f = abs(r, 'fee'), fa = X(up(g(r, 'fee currency')));
        const usd = parseFloat(String(g(r, 'usd equivalent') || '').replace(/[$,]/g, '')), val = usd > 0 ? { cur: 'USD', amt: usd } : null; if (!isFinite(date) || !a || !isFinite(iq)) return false; const q = Math.abs(iq) || oq;
        if (/^(lockingtermdeposit|unlockingtermdeposit|transferin|transferout|exchangedepositedon)$/.test(nt)) { skipped.push(ty); return; }
        if (/^(USDX|XUSD)$/.test(ia)) { if (FIAT.includes(b) || /^(USDX|XUSD)$/.test(oa)) { skipped.push(ty); return; } return false; } // ligne de crédit : jamais devinée
        if (/^(exchange|exchangecollateral|creditcardstatus|deposittoexchange|exchangetowithdraw)$/.test(nt)) { if (a === b) { skipped.push(ty); return; } return /^(USDX|XUSD)$/.test(oa) ? false : pairTrade(date, ty, true, b, oq, a, q - (fa === a ? f : 0), fa, f, { val }); }
        if (/cashback|interest|dividend|bonus|assimilation/.test(nt)) return reward(date, ty, a, iq < 0 ? -q : q, 'INTEREST', val);
        if (/^(deposit|topupcrypto)$/.test(nt)) return /airdrop|campaign rewards|welcome bonus|cash-?back/i.test(raw) ? reward(date, ty, a, q, 'INTEREST', val) : /credit|null/i.test(raw) && !FIAT.includes(a) ? false : move(date, ty, true, a, q);
        if (/^(withdrawal|withdrawexchanged|transfertoprowallet)$/.test(nt)) return move(date, ty, false, a, q - (fa === a ? f : 0), fa === a ? f : 0); if (nt === 'transferfromprowallet') return move(date, ty, true, a, q); if (FIAT.includes(a)) { skipped.push(ty); return; } return false; });
    }
    else if (id === 'nexo-pro') each(r => { const [b, q] = splitPair(g(r, 'pair')), side = norm(g(r, 'side')), bq = abs(r, 'filledamount'); if (!bq) { skipped.push(g(r, 'status')); return; } if (!/^(buy|sell)$/.test(side)) return false; return pairTrade(t0(g(r, 'timestamp')), side.toUpperCase(), side === 'buy', b, bq, q, bq * abs(r, 'executedprice'), up(g(r, 'feecurrency')), abs(r, 'tradingfee')); });
    else if (id === 'bitvavo') each(r => { const st = g(r, 'status'), ty = g(r, 'type'), nt = norm(ty), a = up(g(r, 'currency')), q = n(r, 'amount'), b = up(g(r, 'received / paid currency')), v = abs(r, 'received / paid amount'), fa = up(g(r, 'fee currency')), f = abs(r, 'fee amount');
      if (/cancel|reject|fail|pending/i.test(st)) { skipped.push(ty + ' ' + st); return; } let date = NaN; try { date = zoned(t0(String(g(r, 'date')).trim() + ' ' + String(g(r, 'time')).trim().replace(/^(\d{2}:\d{2})$/, '$1:00')), g(r, 'timezone') || 'UTC'); } catch (e) {} if (!isFinite(date) || !a || !isFinite(q)) return false;
      if (nt === 'buy' || nt === 'sell') { const buy = nt === 'buy', s = fa === b ? f : 0; return pairTrade(date, nt.toUpperCase(), buy, a, Math.abs(q), b, buy ? Math.max(0, v - s) : v + s, fa, f); } // montant payé frais compris, montant reçu net de frais
      if (/withdrawal cancel/.test(nt)) return cancel(a, Math.abs(q)) ? undefined : false; if (nt === 'deposit' || nt === 'withdrawal') return move(date, ty, nt === 'deposit', a, Math.abs(q), fa === a ? f : 0);
      if (/staking|affiliate|rebate|distribution|reward|campaign|lending/.test(nt)) return reward(date, ty, a, q, /staking/.test(nt) ? 'STAKING' : 'INTEREST'); return false; });
    else if (id === 'ledger') each(r => { const ty = up(g(r, 'operation type')), a = up(g(r, 'currency ticker')), date = t0(g(r, 'operation date')), q = abs(r, 'operation amount'), f = abs(r, 'operation fees'), st = norm(g(r, 'status')); if (!isFinite(date) || !a) return false;
      const fee = () => { if (f > 0) push({ type: 'FEE', asset: a, qty: f, eur: 0 }, date, 'Frais'); else skipped.push(ty); };
      if (st && st !== 'confirmed') { if (/fail/.test(st) && ty !== 'IN') fee(); else skipped.push(st); return; } if (ty === 'IN') return move(date, 'IN', true, a, q); if (ty === 'OUT') return move(date, 'OUT', false, a, Math.max(0, q - f), f); // montant OUT : frais compris
      if (/^REWARD|SLASH/.test(ty)) return reward(date, ty, a, ty === 'SLASH' ? -q : q, 'STAKING'); if (/^FEES?$/.test(ty)) { if (f > 0 || q > 0) push({ type: 'FEE', asset: a, qty: f || q, eur: 0 }, date, 'Frais'); return; }
      if (/BOND|DELEGATE|STAKE|FREEZE|VOTE|REVEAL|APPROVE|NOMINATE|CHILL|OPT_|ACTIVATE|LOCK|NFT|SET_|REGISTER|NONE/.test(ty)) { fee(); return; } return false; });
    if (deriv) c.note(deriv + ' ligne(s) de produits dérivés (marge, contrats, financement) non traitée(s) : gains et soldes correspondants à vérifier');
  }
  function parse(rows, fmt, o, uid) {
    o = o || {}; uid = uid || (() => Math.random().toString(36).slice(2));
    const head = rows[fmt.hi].map(x => norm(x)), body = rows.slice(fmt.hi + 1), c = n => head.indexOf(n), g = (r, n) => { const i = c(n); return i < 0 ? '' : r[i]; };
    const out = [], bad = [], skipped = []; let seq = 0;
    /* v2.40 : Binance « Time » = heure locale du fichier ; converti en UTC avec le décalage fixe lu, sinon lu en UTC et signalé */
    let tzShift = 0, tzNote = '';
    if (fmt.localTime) { const off = fixedOffset(rows, fmt.hi, o.source); if (off == null) tzNote = 'fuseau des heures non indiqué (colonne « Time ») : heures lues en UTC, à vérifier'; else { tzShift = off; tzNote = 'heures du fichier en UTC' + (off < 0 ? '-' : '+') + (Math.abs(off) / 3600000) + ' (décalage fixe), converties en UTC'; } }
    const base = { platform: fmt.label.split(' (')[0], source: o.source, qtyStatus: 'ok', feeInKind: false };
    let curLine = 0, curVal = null; /* v2.41 : n° de ligne du fichier, seulement si o.withLines (adaptateur U.S./U.K.) ; le mode France ne change pas */
    const push = (t, date, rawType) => out.push(Object.assign({ id: uid(), seq: seq++, date, rawType }, base, t, curVal && !/^(BUY|SELL|PAY|SEND|RECEIVE)$/.test(t.type) ? { val: curVal } : {}, { qty: Math.abs(t.qty), seq: seq }, o.withLines ? { srcLine: curLine } : {}));
    const single = (date, raw, asset, q, opt) => {
      opt = opt || {}; const k = kindOf(raw), a = asset;
      if (FIAT.includes(a)) { skipped.push(raw); return true; }
      if (INTERNAL.test(norm(raw)) && k !== 'GIFT') { skipped.push(raw); return true; } // v2.40 : « Gift Card Redemption » = réception (pas un mouvement interne)
      if (k === 'GIFT') push({ type: q >= 0 ? 'RECEIVE' : 'SEND', asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else if (k && q > 0) push({ type: k, asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else if (/fee|frais/.test(norm(raw)) && q < 0) push({ type: 'FEE', asset: a, qty: q, eur: 0 }, date, raw);
      else if (/deposit|receive|incoming|depot|reception/.test(norm(raw)) || (q > 0 && /transfer|withdraw/.test(norm(raw)) === false && opt.loose)) push({ type: 'RECEIVE', asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else if (/withdraw|send|outgoing|retrait|envoi/.test(norm(raw))) push({ type: 'SEND', asset: a, qty: q, eur: opt.eur || 0, ...(opt.feeQty ? { feeQty: opt.feeQty } : {}) }, date, raw);
      else if (/card spending|card payment|paiement/.test(norm(raw)) && q < 0) push({ type: 'PAY', asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else if (q > 0 && /transfer/.test(norm(raw))) push({ type: 'RECEIVE', asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else if (q < 0 && /transfer/.test(norm(raw))) push({ type: 'SEND', asset: a, qty: q, eur: opt.eur || 0 }, date, raw);
      else return false;
      return true;
    };
    const TRADE_B = /^(buy|sell|fee|transaction (related|buy|spend|revenue|sold|fee)|small assets exchange bnb|binance convert|sell crypto to fiat|large otc trading|auto-invest transaction|binance card spending|card spending|convert|p2p trading|fiat (deposit|withdraw)?)$/;

    if (fmt.id === 'binance' || fmt.id === 'kraken-ledgers') {
      const groups = new Map(), order = [];
      body.forEach((r, i) => {
        const kr = fmt.id === 'kraken-ledgers';
        const date = (kr ? utc(g(r, 'time')) : fmt.localTime ? utc(g(r, 'time')) - tzShift : utc(g(r, 'utc time'))), op = kr ? (g(r, 'type') + (g(r, 'subtype') ? ' ' + g(r, 'subtype') : '')) : g(r, 'operation');
        const asset = kr ? kAsset(g(r, 'asset')) : up(g(r, 'coin')), d = num(kr ? g(r, 'amount') : g(r, 'change'), 'EN'), fee = kr ? Math.abs(num(g(r, 'fee'), 'EN')) || 0 : 0;
        if (!isFinite(date) || !asset || !isFinite(d)) { bad.push(i); return; }
        curLine = fmt.hi + i + 2;
        const nop = norm(op), isTrade = kr ? /^(trade|spend|receive|adjustment)\b/.test(nop) && !/staking|earn/.test(nop) : TRADE_B.test(nop);
        if (isTrade) {
          let key = kr ? 'r' + g(r, 'refid') : 'b' + date;
          /* v2.40 : jambes d'une même opération Binance à 1-2 s d'écart (ex. « Sell Crypto to Fiat » : EUR à hh:mm:48, BTC à hh:mm:49) :
             rattachées au groupe de même opération encore à sens unique dont l'heure est à 2 s près, si la jambe est de sens opposé */
          if (!kr && !groups.has(key) && !/fee/.test(nop)) for (let j = order.length - 1; j >= 0 && j >= order.length - 6; j--) { const G0 = groups.get(order[j]);
            if (norm(G0.op) !== nop || Math.abs(G0.date - date) > 2000 || !G0.legs.length) continue;
            const sg = G0.legs.map(l => Math.sign(l.d)); if (sg.every(x => x === sg[0]) && sg[0] !== Math.sign(d)) { key = order[j]; break; } }
          if (!groups.has(key)) { groups.set(key, { date, op, legs: [], fees: [], pay: /card/.test(nop), line: curLine }); order.push(key); }
          const G = groups.get(key);
          if (/fee/.test(nop) && !kr) G.fees.push({ asset, d }); else G.legs.push({ asset, d });
          if (fee) G.fees.push({ asset, d: fee });
        } else {
          if (kr && fee && !FIAT.includes(asset)) push({ type: 'FEE', asset, qty: fee, eur: 0 }, date, 'Frais');
          if (!single(date, op, asset, d)) { if (FIAT.includes(asset)) skipped.push(op); else bad.push(i); }
        }
      });
      for (const k of order) { const G = groups.get(k); curLine = G.line; fromLegs(G.legs, base, t => push(t, G.date, G.op), { fees: G.fees, pay: G.pay }); }
    }
    else if (fmt.id === 'binance-trades' || fmt.id === 'binance-trades-old') {
      body.forEach((r, i) => {
        const date = utc(g(r, 'date(utc)')); let bq, b, qq, q, fq, f;
        if (fmt.id === 'binance-trades') { [bq, b] = qtyCoin(g(r, 'executed')); [qq, q] = qtyCoin(g(r, 'amount')); [fq, f] = qtyCoin(g(r, 'fee')); }
        else { [b, q] = splitPair(g(r, 'market')); bq = Math.abs(num(g(r, 'amount'), 'EN')); qq = Math.abs(num(g(r, 'total'), 'EN')); fq = Math.abs(num(g(r, 'fee'), 'EN')) || 0; f = up(g(r, 'fee coin')); }
        const side = norm(g(r, 'side') || g(r, 'type'));
        if (!isFinite(date) || !b || !q || !isFinite(bq) || !isFinite(qq) || !/buy|sell/.test(side)) { bad.push(i); return; }
        const buy = /buy/.test(side), legs = [{ asset: b, d: buy ? bq : -bq }, { asset: q, d: buy ? -qq : qq }];
        fromLegs(legs, base, t => push(t, date, side.toUpperCase()), { fees: fq > 0 ? [{ asset: f, d: fq }] : [] });
      });
    }
    else if (fmt.id === 'binance-convert') {
      body.forEach((r, i) => {
        if (c('status') > -1 && !/success|succes|complet/i.test(g(r, 'status'))) { skipped.push('Convert ' + g(r, 'status')); return; }
        const date = utc(g(r, 'date')), [sq, sa] = qtyCoin(g(r, 'sell')), [bq, ba] = qtyCoin(g(r, 'buy'));
        if (!isFinite(date) || !sa || !ba || !isFinite(sq) || !isFinite(bq)) { bad.push(i); return; }
        fromLegs([{ asset: sa, d: -sq }, { asset: ba, d: bq }], base, t => push(t, date, 'Convert'), {});
      });
    }
    else if (fmt.id === 'kraken-trades') {
      body.forEach((r, i) => {
        const date = utc(g(r, 'time')), [b, q] = splitPair(g(r, 'pair')), side = norm(g(r, 'type'));
        const vol = Math.abs(num(g(r, 'vol'), 'EN')), cost = Math.abs(num(g(r, 'cost'), 'EN')), fee = Math.abs(num(g(r, 'fee'), 'EN')) || 0;
        if (!isFinite(date) || !b || !q || !isFinite(vol) || !isFinite(cost) || !/buy|sell/.test(side)) { bad.push(i); return; }
        const buy = side === 'buy';
        fromLegs([{ asset: b, d: buy ? vol : -vol }, { asset: q, d: buy ? -cost : cost }], base, t => push(t, date, side.toUpperCase()), { fees: fee ? [{ asset: q, d: fee }] : [] });
      });
    }
    else if (fmt.id === 'coinbase') {
      const pc = c('price currency') > -1 ? 'price currency' : 'spot price currency';
      body.forEach((r, i) => {
        const date = utc(g(r, 'timestamp')), ty = g(r, 'transaction type'), nt = norm(ty), a = up(g(r, 'asset')), q = Math.abs(num(g(r, 'quantity transacted'), 'EN'));
        const cur = up(g(r, pc)) || 'EUR', sub = Math.abs(num(g(r, 'subtotal'), 'EN')), fee = Math.abs(num(g(r, 'fees and/or spread') || g(r, 'fees'), 'EN')) || 0, notes = String(g(r, 'notes') || '');
        if (!isFinite(date) || !a || !isFinite(q)) { bad.push(i); return; }
        const v = isFinite(sub) ? sub : 0, money = cur === 'EUR' ? { eur: v, fee } : { eur: 0, cur, valCur: v, feeCur: fee, fee: 0, fxPending: true };
        curVal = v ? { cur, amt: v } : null;
        if (FIAT.includes(a)) { skipped.push(ty); return; }
        // « Bought 0.01 BTC for 500 EUR on BTC-EUR » / « Sold … » / « Converted 0.02 BTC to 0.4 ETH »
        const mc = notes.replace(/,(?=\d{3}\b)/g, '').match(/converted\s+([\d.]+)\s+([A-Z0-9]+)\s+to\s+([\d.]+)\s+([A-Z0-9]+)/i);
        const mt = notes.replace(/,(?=\d{3}\b)/g, '').match(/(bought|sold)\s+([\d.]+)\s+([A-Z0-9]+)\s+for\s+[^\d]*([\d.]+)\s+([A-Z0-9]+)/i);
        if (/convert/.test(nt)) {
          if (mc) fromLegs([{ asset: up(mc[2]), d: -parseFloat(mc[1]) }, { asset: up(mc[4]), d: parseFloat(mc[3]) }], base, t => push(t, date, ty), {});
          else push({ type: 'EXCH_OUT', asset: a, qty: q, eur: 0 }, date, ty);
        } else if (/buy|sell/.test(nt) && mt && !FIAT.includes(up(mt[5]))) {
          const buy = /bought/i.test(mt[1]); fromLegs([{ asset: up(mt[3]), d: buy ? +mt[2] : -mt[2] }, { asset: up(mt[5]), d: buy ? -mt[4] : +mt[4] }], base, t => push(t, date, ty), {});
        } else if (/^(advanced trade )?buy$|^buy$|recurring buy/.test(nt)) push(Object.assign({ type: 'BUY', asset: a, qty: q }, money), date, ty);
        else if (/^(advanced trade )?sell$/.test(nt)) push(Object.assign({ type: 'SELL', asset: a, qty: q }, money), date, ty);
        else if (/coinbase card|card spend|retail|pay/.test(nt)) push(Object.assign({ type: 'PAY', asset: a, qty: q }, money), date, ty);
        else if (!single(date, ty, a, /send|withdraw/.test(nt) ? -q : q, { eur: cur === 'EUR' ? v : 0 })) bad.push(i);
      });
    }
    else if (fmt.id === 'bitpanda') {
      body.forEach((r, i) => {
        const date = utc(g(r, 'timestamp')), ty = g(r, 'transaction type'), nt = norm(ty), io = norm(g(r, 'in/out')), cls = norm(g(r, 'asset class'));
        const a = up(g(r, 'asset')), q = dash(g(r, 'amount asset')) ? NaN : Math.abs(num(g(r, 'amount asset'), 'EN')), fiat = up(g(r, 'fiat')) || 'EUR', v = dash(g(r, 'amount fiat')) ? 0 : Math.abs(num(g(r, 'amount fiat'), 'EN'));
        if (!isFinite(date)) { bad.push(i); return; }
        if (cls && !/crypto/.test(cls)) { skipped.push(ty + ' (' + (g(r, 'asset class') || '') + ')'); return; }
        if (!a || !isFinite(q)) { bad.push(i); return; }
        const fa = up(g(r, 'fee asset')), fq = dash(g(r, 'fee')) ? 0 : Math.abs(num(g(r, 'fee'), 'EN')) || 0;
        const money = fiat === 'EUR' ? { eur: v } : { eur: 0, cur: fiat, valCur: v, fxPending: true };
        const extra = fq && fa === a ? { feeQty: fq } : {}; curVal = v ? { cur: fiat, amt: v } : null;
        if (fq && fa && fa !== a && !FIAT.includes(fa)) push({ type: 'FEE', asset: fa, qty: fq, eur: 0 }, date, 'Frais');
        if (nt === 'buy') push(Object.assign({ type: 'BUY', asset: a, qty: q }, money, extra), date, ty);
        else if (nt === 'sell') push(Object.assign({ type: 'SELL', asset: a, qty: q }, money, extra), date, ty);
        else if (!single(date, ty + (nt === 'transfer' ? (io === 'incoming' ? ' incoming' : ' outgoing') : ''), a, io === 'outgoing' ? -q : q, { eur: fiat === 'EUR' ? v : 0, feeQty: io === 'outgoing' ? extra.feeQty : 0 })) bad.push(i); // v3.03 : frais de retrait en crypto déduits
      });
    }
    else parsePlatform(fmt.id, { rows, head, body, hi: fmt.hi, col: c, g, push, single, bad, skipped, out, setLine: l => { curLine = l; }, line: () => curLine, note: x => { tzNote += (tzNote ? ' ; ' : '') + x; } }); // v3.03
    if (!o.withLines) out.forEach(t => { delete t.val; }); // valeur indicative du fichier : modes hors France seulement
    return { txs: out, bad, skipped, format: fmt.label, tzNote };
  }

  /* v2.41 : adaptateur neutre Binance « Transaction History » pour les modes U.S. et U.K. (aucune règle fiscale ici).
     Réutilise la lecture partagée (en-têtes, bandeau, colonnes vides, fuseau fixe, paires de jambes, mouvements internes) et rend des
     événements avec le montant et la DEVISE SOURCE (jamais une valeur en euros présumée) : chaque mode convertit avec ses propres outils.
     date = instant UTC si le fuseau du fichier est connu (tz: 'UTC'), sinon heure du fichier (tz: null, le fuseau choisi dans la page s'applique).
     null si les lignes ne sont pas un historique Binance « Transaction History ». */
  /* v3.03 : même adaptateur pour toutes les plateformes reconnues (o.skip : formats lus autrement par le mode appelant).
     « val » : valeur indicative donnée par le fichier pour un échange ou une récompense, dans SA devise. */
  function binanceLedger(rows, name, o) {
    const d = detect(rows); if (!d || ((o && o.skip) || []).includes(d.id)) return null; const bin = d.id === 'binance';
    const r = parse(rows, d, { source: name || '', withLines: true }, (() => { let n = 0; return () => 'b' + (++n); })());
    const tzKnown = bin ? !d.localTime || /converties en UTC/.test(r.tzNote || '') : !/non indiqu/.test(r.tzNote || ''), tz = tzKnown ? 'UTC' : null, ev = [], skipped = [];
    const fiatOf = t => t.cur ? { cur: t.cur, amt: +t.valCur } : { cur: 'EUR', amt: +t.eur }; /* fromLegs : EUR -> champ eur ; autre devise -> cur/valCur */
    const T = r.txs, vOf = t => t.val && t.val.amt > 0 ? { cur: t.val.cur, amt: +t.val.amt } : { cur: '', amt: NaN };
    for (let i = 0; i < T.length; i++) { const t = T[i], line = t.srcLine, base = { line, date: t.date, tz, rawType: t.rawType || '', asset: t.asset, qty: t.qty };
      if (t.type === 'BUY' || t.type === 'SELL' || t.type === 'PAY') { const f = fiatOf(t);
        ev.push(Object.assign(base, { type: t.type === 'BUY' ? 'BUY' : t.type === 'PAY' ? 'SPEND' : 'SELL', cur: f.cur, amt: f.amt, feeAmt: t.fee > 0 ? +t.fee : 0, feeCur: t.fee > 0 ? 'EUR' : '', feeCurAmt: t.feeCur || 0, feeQty: t.feeQty || 0 })); if (t.type !== 'BUY' && t.feeQty > 0) skipped.push({ line, why: 'fee of ' + +(+t.feeQty).toPrecision(10) + ' ' + t.asset + ' paid in tokens: not handled, to verify', kept: true }); }
      else if (t.type === 'EXCH_OUT') { /* jambes d'un même groupe : sorties puis entrées, même date */
        const outs = [t]; let j = i + 1; while (j < T.length && T[j].type === 'EXCH_OUT' && T[j].date === t.date) outs.push(T[j++]);
        const ins = []; while (j < T.length && T[j].type === 'EXCH_IN' && T[j].date === t.date) ins.push(T[j++]);
        if (outs.length === 1 && ins.length === 1) ev.push(Object.assign(base, { type: 'CONVERT', toAsset: ins[0].asset, toQty: ins[0].qty, cur: vOf(t).cur, amt: vOf(t).amt }));
        else skipped.push({ line, why: 'exchange with ' + outs.length + ' token(s) out and ' + ins.length + ' token(s) in: not read, to verify' });
        i = j - 1; }
      else if (t.type === 'EXCH_IN') skipped.push({ line, why: 'token received in an exchange without the token given: not read, to verify' });
      else if (t.type === 'STAKING' || t.type === 'INTEREST') ev.push(Object.assign(base, { type: 'INCOME', cur: vOf(t).cur, amt: vOf(t).amt }));
      else if (t.type === 'AIRDROP') ev.push(Object.assign(base, { type: 'AIRDROP', cur: vOf(t).cur, amt: vOf(t).amt }));
      else if (t.type === 'RECEIVE' || t.type === 'SEND') ev.push(Object.assign(base, { type: 'TRANSFER', dir: t.type === 'RECEIVE' ? 'in' : 'out', cur: '', amt: NaN }));
      else if (t.type === 'FEE') skipped.push({ line, why: 'fee of ' + +(+t.qty).toPrecision(10) + ' ' + t.asset + ' paid in tokens: not handled, to verify', kept: true });
      else skipped.push({ line, why: 'operation not read (' + t.type + '), to verify' }); }
    r.bad.forEach(i => skipped.push({ line: d.hi + i + 2, why: 'unreadable line (date, coin or change), to verify' }));
    return { events: ev, skipped, internal: r.skipped.length, tz, tzNote: r.tzNote || '', platform: bin ? 'Binance Transaction History' : d.label.replace('ancien export', 'old export').replace('historique des transactions', 'transactions').replace('historique des trades', 'trades').replace('ordres exécutés', 'filled orders').replace('dépôts, retraits', 'deposits, withdrawals').replace('retraits', 'withdrawals').replace('dépôts', 'deposits').replace('historique', 'history').replace('journal', 'ledger').replace('compte ', '').replace('application', 'app'), short: d.label.split(' (')[0] };
  }
  /* v2.42 : relevé PDF Binance « Transaction History » (texte lisible, une ligne par opération après regroupement pdf.js) -> lignes du tableur,
     puis même lecture que le CSV/Excel. Chaque ligne commence par l'ID utilisateur (chiffres), puis « AAAA-MM-JJ hh:mm:ss », le compte (un mot),
     l'opération (plusieurs mots), le jeton (majuscules/chiffres), la variation signée, puis une remarque facultative. En-têtes répétés à chaque
     page ignorés ; bandeau (dont « Period(UTC+1) ») gardé au-dessus de l'en-tête pour le fuseau. null si ce n'est pas ce relevé. */
  const BN_PDF_HEAD = /^User ID\s+Time\s+Account\s+Operation\s+Coin\s+Change(?:\s+Remark)?$/i;
  const BN_PDF_ROW = /^(\d+)\s+(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+([A-Za-z][\w-]*)\s+(.+?)\s+([A-Z0-9][A-Z0-9.]{0,19})\s+(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)(?:\s+(.*))?$/;
  function binancePdfRows(lines) {
    const L = (lines || []).map(x => String(x).replace(/\s+/g, ' ').trim()), hi = L.findIndex(x => BN_PDF_HEAD.test(x));
    if (hi < 0 || !L.slice(0, hi).some(x => /binance|transaction history/i.test(x))) return null;
    const rows = L.slice(0, hi).map(x => [x]), info = { lines: 0, heads: 0, other: [] };
    rows.push(['User ID', 'Time', 'Account', 'Operation', 'Coin', 'Change', 'Remark']);
    for (let i = hi + 1; i < L.length; i++) { const x = L[i]; if (!x) continue;
      if (BN_PDF_HEAD.test(x)) { info.heads++; continue; }
      const m = BN_PDF_ROW.exec(x); if (m) { rows.push([m[1], m[2].replace(/\s+/, ' '), m[3], m[4], m[5], m[6], m[7] || '']); info.lines++; continue; }
      if (/^www\.binance\.com|^Page \d+\/\d+$/i.test(x)) continue;
      if (/^\d+\s+\d{4}-\d{2}-\d{2}/.test(x)) info.other.push(x.slice(0, 0)); /* ligne d'opération illisible : comptée, jamais recopiée */ }
    if (!info.lines) return null;
    rows.info = { binancePdf: true, lines: info.lines, unread: info.other.length }; return rows;
  }
  const api = { binancePdfRows, binanceLedger, fixedOffset, norm, utc, kAsset, qtyCoin, splitPair, guessMap, headCur, headerRow, parseCSV, decodeCSV, detect, parse, kindOf, FORMATS };
  if (typeof module !== 'undefined') module.exports = api; else root.KryptaxFormats = api;
})(this);
