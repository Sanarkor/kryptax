/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testmulti.js — v3.03 : clients FICTIFS aléatoires (graine fixe) avec Binance + Kraken + Coinbase + Bitpanda : achats, ventes, échanges, transferts entre comptes.
// Les fichiers sont lus par le même chemin que l'appli ; le résultat attendu (2086) est recalculé ici sans engine.js ni pipeline.js.
const R='./'; const E=require(R+'engine.js'),P=require(R+'pipeline.js'),KF=require(R+'formats.js');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const D=n=>new Date(n).toISOString(), T0=Date.UTC(2025,0,5,10), H=3600e3;
const base={BTC:50000,ETH:2500,SOL:120};
const price=(a,ts)=>base[a]*(1+0.4*Math.sin(ts/(H*24*37)+a.charCodeAt(0)));
const f8=x=>x.toFixed(8), r8=x=>Math.round(x*1e8)/1e8, r2=x=>Math.round(x*100)/100;
const XK={BTC:'XXBT',ETH:'XETH',SOL:'SOL'};
function gen(seed,o){ const r=rng(seed), ex=['binance','kraken','coinbase','bitpanda'], bal={}, files={binance:[],kraken:[],coinbase:[],bitpanda:[]}; ex.forEach(e=>bal[e]={BTC:0,ETH:0,SOL:0});
  const ev=[]; let t=T0,k=0; const pick=L=>L[Math.floor(r()*L.length)], as=['BTC','ETH','SOL'];
  const w={ binance:(ts,op,c,ch)=>files.binance.push([1,D(ts).slice(0,19).replace('T',' '),'Spot',op,c,ch,''].join(',')),
    kraken:(ts,ref,ty,c,a,f)=>files.kraken.push([`"L${++k}"`,`"${ref}"`,`"${D(ts).slice(0,19).replace('T',' ')}"`,`"${ty}"`,'""','"currency"',`"${c}"`,'"spot / main"',a,f,0].join(',')),
    coinbase:(ts,ty,c,q,p,sub,tot,fee,n)=>files.coinbase.push([`cb-${++k}`,D(ts).slice(0,19).replace('T',' ')+' UTC',ty,c,q,'EUR',p,sub,tot,fee,n].join(',')),
    bitpanda:(ts,ty,dir,eur,q,a,fee,fa)=>files.bitpanda.push([`T-${++k}`,D(ts).slice(0,19)+'+00:00',ty,dir,eur,'EUR',q,a,'-','EUR','Cryptocurrency',5,fee,fa,'-','EUR','-'].join(',')) };
  const buy=(e,a,eur)=>{const p=price(a,t); let q=r8(eur/p),fee=0,net=q; 
    if(e==='binance'){const fq=r8(q*0.001);net=r8(q-fq);w.binance(t,'Buy','EUR',-eur);w.binance(t,'Buy',a,f8(q));w.binance(t,'Fee',a,-f8(fq));}
    if(e==='kraken'){fee=r2(eur*0.0026);const ref='T'+(++k);w.kraken(t,ref,'trade','ZEUR',-eur,fee);w.kraken(t,ref,'trade',XK[a],f8(q),0);}
    if(e==='coinbase'){fee=r2(eur*0.01);w.coinbase(t,'Buy',a,f8(q),p.toFixed(2),eur.toFixed(2),(eur+fee).toFixed(2),fee.toFixed(2),`Bought ${f8(q)} ${a}`);}
    if(e==='bitpanda')w.bitpanda(t,'buy','outgoing',eur.toFixed(2),f8(q),a,'-','-');
    bal[e][a]=r8(bal[e][a]+net); ev.push({t,k:'buy',a,cost:eur+fee,q:net,e});};
  const sell=(e,a,q)=>{const p=price(a,t),eur=r2(q*p);let fee=0;if(eur<5)return;
    if(e==='binance'){fee=r2(eur*0.001);w.binance(t,'Sell',a,-f8(q));w.binance(t,'Sell','EUR',eur);w.binance(t,'Fee','EUR',-fee);}
    if(e==='kraken'){fee=r2(eur*0.0026);const ref='T'+(++k);w.kraken(t,ref,'trade',XK[a],-f8(q),0);w.kraken(t,ref,'trade','ZEUR',eur,fee);}
    if(e==='coinbase'){fee=r2(eur*0.01);w.coinbase(t,'Sell',a,'-'+f8(q),p.toFixed(2),eur.toFixed(2),(eur-fee).toFixed(2),fee.toFixed(2),`Sold ${f8(q)} ${a}`);}
    if(e==='bitpanda')w.bitpanda(t,'sell','incoming',eur.toFixed(2),f8(q),a,'-','-');
    bal[e][a]=r8(bal[e][a]-q); ev.push({t,k:'sell',a,q,eur,fee,e});};
  const swap=(e,a,b,q)=>{const p=price(a,t),q2=r8(q*p/price(b,t));if(q*p<5)return;
    if(e==='binance'){w.binance(t,'Binance Convert',a,-f8(q));w.binance(t,'Binance Convert',b,f8(q2));}
    else if(e==='kraken'){const ref='T'+(++k);w.kraken(t,ref,'trade',XK[a],-f8(q),0);w.kraken(t,ref,'trade',XK[b],f8(q2),0);}
    else if(e==='coinbase'){const v=(q*p).toFixed(2);w.coinbase(t,'Convert',a,'-'+f8(q),p.toFixed(2),v,v,'0.00',`Converted ${f8(q)} ${a} to ${f8(q2)} ${b}`);} else return;
    bal[e][a]=r8(bal[e][a]-q);bal[e][b]=r8(bal[e][b]+q2);ev.push({t,k:'swap',a,b,q,q2,e});};
  const NET=o.bigfee?{BTC:0.0005,ETH:0.004,SOL:0.05}:{BTC:0.00001,ETH:0.0001,SOL:0.001};
  const xfer=(e,g,a,q)=>{const nf=NET[a];if(q<=nf*(o.bigfee?1.5:40))return;const got=r8(q-nf),t2=t+Math.round((0.1+r()*(o.slow?70:5))*H);
    if(e==='binance')w.binance(t,'Withdraw',a,-f8(q)); if(e==='kraken')w.kraken(t,'W'+(++k),'withdrawal',XK[a],-f8(got),f8(nf));
    if(e==='coinbase')w.coinbase(t,'Send',a,'-'+f8(q),price(a,t).toFixed(2),(q*price(a,t)).toFixed(2),(q*price(a,t)).toFixed(2),'0.00',''); if(e==='bitpanda')w.bitpanda(t,'withdrawal','outgoing','-',f8(got),a,f8(nf),a);
    if(g==='binance')w.binance(t2,'Deposit',a,f8(got)); if(g==='kraken')w.kraken(t2,'Q'+(++k),'deposit',XK[a],f8(got),0);
    if(g==='coinbase')w.coinbase(t2,'Receive',a,f8(got),price(a,t2).toFixed(2),(got*price(a,t2)).toFixed(2),(got*price(a,t2)).toFixed(2),'0.00',''); if(g==='bitpanda')w.bitpanda(t2,'deposit','incoming','-',f8(got),a,'-','-');
    bal[e][a]=r8(bal[e][a]-q);bal[g][a]=r8(bal[g][a]+got);ev.push({t,k:'xfer',a,q:nf,e,g});if(!o.transit)t=t2; };
  const n=o.n||40; for(let i=0;i<n;i++){t+=Math.round((1+r()*200)*H);t-=t%1000;const e=pick(ex),x=r();
    const own=as.filter(a=>bal[e][a]*price(a,t)>20);
    if(!own.length||x<0.35){buy(e,pick(as),r2(100+r()*900));continue;}
    const a=pick(own),q=r8(bal[e][a]*(0.1+r()*0.6));
    if(x<0.6)sell(e,a,q);else if(x<0.75)swap(e,a,pick(as.filter(z=>z!==a)),q);else{const tt=t;xfer(e,pick(ex.filter(z=>z!==e)),a,q);
      if(o.transit&&r()<0.8){const o2=ex.flatMap(z=>as.filter(b=>z!==e&&b!==a&&bal[z][b]*price(b,t)>20).map(b=>[z,b]));if(o2.length){t+=180e3;const[z,b]=pick(o2);sell(z,b,r8(bal[z][b]*0.3));}t+=80*H;}}}
  // attendu
  const h={BTC:0,ETH:0,SOL:0};let A=0,F=0;const want=[];
  for(const v of ev){if(v.k==='buy'){h[v.a]+=v.q;A+=v.cost;}else if(v.k==='swap'){h[v.a]-=v.q;h[v.b]+=v.q2;}else if(v.k==='xfer')h[v.a]-=v.q;
    else{let V=0;for(const a in h)V+=h[a]*(a===v.a?v.eur/v.q:price(a,v.t));const fr=(A-F)*v.eur/V;want.push({t:v.t,V,A,F,g:v.eur-v.fee-fr});F+=fr;h[v.a]-=v.q;}}
  const HD={binance:'User_ID,UTC_Time,Account,Operation,Coin,Change,Remark',kraken:'"txid","refid","time","type","subtype","aclass","asset","wallet","amount","fee","balance"',
    coinbase:'\nTransactions\nUser,0000\nID,Timestamp,Transaction Type,Asset,Quantity Transacted,Price Currency,Price at Transaction,Subtotal,Total (inclusive of fees and/or spread),Fees and/or Spread,Notes',
    bitpanda:'"Transaction ID",Timestamp,"Transaction Type",In/Out,"Amount Fiat",Fiat,"Amount Asset",Asset,"Asset market price","Asset market price currency","Asset class","Product ID",Fee,"Fee asset",Spread,"Spread Currency","Tax Fiat"'};
  const out={};for(const e of ex)if(files[e].length)out[e+'.csv']=HD[e]+'\n'+files[e].join('\n')+'\n';return{files:out,want,ev,bal};}
let u=0;const uid=()=>'m'+u++;
function run(files){let txs=[],dup=0,skipped=[];for(const f in files){const rows=KF.parseCSV(new TextEncoder().encode(files[f])),fm=KF.detect(rows);if(!fm)throw Error('non reconnu '+f);const p=KF.parse(rows,fm,{source:f},uid);skipped=skipped.concat(p.skipped||[]);const m=P.mergeImport(txs,p.txs);dup+=m.dup;txs=m.txs;}
  const pr=E.detectSwaps(txs);if(E.detectTransfers)E.detectTransfers(txs);return{txs,dup,skipped,pend:(pr&&pr.pending||[]).length,out:E.compute(txs,(a,ts)=>price(a,ts),null,{}),open:E.openSends(txs).length,orphan:txs.filter(t=>t.type==='RECEIVE'&&!t.xferWith).length};}

let good=true;const chk=(c,m)=>{good=good&&!!c;console.log((c?'OK  ':'ÉCHEC ')+m);};
for(const [lab,o] of [['transferts simples',{}],['ventes pendant un transfert en cours',{transit:1}],['frais de réseau élevés (> 3 %)',{bigfee:1}],['transferts longs (jusqu’à 3 jours)',{slow:1}]]){
  let ok=0,cs=0,worst=0;const N=100;for(let s=1;s<=N;s++){const g=gen(s,o),r=run(g.files),c=r.out.cessions;cs+=c.length;let d=c.length===g.want.length?0:Infinity;
    if(!d)g.want.forEach((w,i)=>{d=Math.max(d,c[i].l224==null?Infinity:Math.abs(c[i].l224-w.g),Math.abs(c[i].l212-w.V));});if(d<0.02)ok++;worst=Math.max(worst,d);}
  chk(ok===N,`4 exchanges, ${lab} : ${ok}/${N} clients au centime (${cs} ventes, lignes 212 et 224, écart max ${worst.toFixed(4)} €)`);}
{ // Dépôt sans retrait : signalé ; retrait à frais élevés : dépôt proposé, puis apparié seulement si l'utilisateur le désigne
  const D=d=>Date.UTC(2026,0,d,10),mk=()=>[{id:'b',date:D(1),type:'BUY',asset:'BTC',qty:0.01,eur:500,fee:0,source:'a'},{id:'w',date:D(2),type:'SEND',asset:'BTC',qty:0.01,eur:0,source:'a'},{id:'r',date:D(5),type:'RECEIVE',asset:'BTC',qty:0.009,eur:0,source:'b'},{id:'s',date:D(4),type:'SELL',asset:'ETH',qty:1,eur:2000,fee:0,source:'b'}];
  const T=mk();E.detectSwaps(T);chk(E.openSends(T).length===1&&E.openReceives(T).length===1&&E.xferCands(T[1],T).map(x=>x.id).join()==='r','retrait et dépôt à 10 % d’écart et 3 jours : proposés, jamais appariés d’office');
  T[1].xferPick='r';E.detectSwaps(T);const c=E.compute(T,()=>50000).cessions[0];chk(!E.openSends(T).length&&!E.openReceives(T).length&&T[2].xferWith==='w'&&Math.abs(c.l212-(2000*0+0.009*50000))<1e-6,'dépôt désigné : apparié, la crypto en route reste dans la ligne 212');
  delete T[1].xferPick;E.detectSwaps(T);chk(E.openSends(T).length===1&&T[1].xferLoss==null&&!T[2].xferIn,'choix annulé : retour à l’état initial');}
{ // Relevé PDF + autre exchange : les soldes de clôture ne portent que sur le compte du relevé
  const D=d=>Date.UTC(2026,0,d,10),T=[{id:'1',date:D(1),type:'BUY',asset:'BTC',qty:1,eur:100,platform:'Relevé',source:'r.pdf'},{id:'2',date:D(2),type:'SEND',asset:'BTC',qty:0.4,platform:'Relevé',source:'r.pdf'},{id:'3',date:D(2)+3600e3,type:'RECEIVE',asset:'BTC',qty:0.4,platform:'Binance',source:'b.csv'},{id:'4',date:D(3),type:'BUY',asset:'ETH',qty:2,eur:50,platform:'Binance',source:'b.csv'}];
  E.detectSwaps(T);const S=E.statementTxs(T);chk(T[1].xferWith==='3'&&E.checkBalances(S,{BTC:0.6},D(9)).every(b=>b.ok)&&!E.balanceAdjustments(S,{BTC:0.6},D(9)).length&&T[1].xferWith==='3','soldes du relevé : autres exchanges exclus, aucun faux écart ni ajustement');}
console.log(good?'testmulti : tout est OK':'testmulti : ÉCHEC');process.exit(good?0:1);
