/* Required Notice: Copyright 2026 Damien K. Metzler
   Kryptax — licence PolyForm Noncommercial 1.0.0 (voir le fichier LICENSE) : usage commercial interdit. */
// node testplatforms.js — v3.03 : un fichier ENTIÈREMENT FICTIF par format de plateforme (structure des exports, valeurs inventées).
// Chaque ligne lue est comparée à l'attendu (France), puis les mêmes fichiers passent dans les modes US, UK, DE, CA, AU.
const F = require('./formats.js'), E = require('./engine.js'), PR = require('./profiles.js'); let ok = true, n = 0; const chk = (c, m) => { ok = ok && !!c; console.log((c ? 'OK  ' : 'ÉCHEC ') + m); };
const T = 'T', bom = '\ufeff';
/* Attendu : « TYPE CRYPTO quantité [€valeur] [fee frais €] [fq frais en crypto] [devise:montant] @mm-jj hh:mm » */
const show = t => [t.type, t.asset, +t.qty.toPrecision(10), t.eur ? '€' + +t.eur.toFixed(6) : '', t.fee ? 'fee' + +t.fee.toFixed(6) : '', t.feeQty ? 'fq' + +t.feeQty.toPrecision(8) : '', t.fxPending ? t.cur + ':' + +t.valCur.toFixed(6) + (t.feeCur ? '-' + t.feeCur : '') : '', '@' + new Date(t.date).toISOString().slice(5, 16).replace(T, ' ')].filter(x => x !== '').join(' ');
const CASES = [
['cryptocom', bom + `Timestamp (UTC),Transaction Description,Currency,Amount,To Currency,To Amount,Native Currency,Native Amount,Native Amount (in USD),Transaction Kind,Transaction Hash
2026-01-05 10:00:00,Buy BTC,BTC,0.01,,,EUR,500,540,crypto_purchase,
2026-01-06 10:00:00,EUR -> ETH,EUR,-300,ETH,0.1,EUR,300,324,viban_purchase,
2026-01-07 10:00:00,ETH -> CRO,ETH,-0.02,CRO,600,EUR,60,65,crypto_exchange,
2026-01-08 10:00:00,BTC -> EUR,BTC,-0.002,EUR,120,EUR,120,130,crypto_viban_exchange,
2026-01-09 10:00:00,CRO Stake Rewards,CRO,2,,,EUR,0.2,0.21,mco_stake_reward,
2026-01-10 10:00:00,Card Cashback,CRO,5,,,EUR,0.5,0.54,referral_card_cashback,
2026-01-11 10:00:00,Card top up,CRO,-100,,,EUR,-10,-10.8,card_top_up,
2026-01-12 10:00:00,Withdraw BTC,BTC,-0.001,,,EUR,-60,-65,crypto_withdrawal,
2026-01-13 10:00:00,Deposit ETH,ETH,0.05,,,EUR,150,162,crypto_deposit,
2026-01-14 10:00:00,Convert Dust,CRO,10,,,EUR,1,1.1,dust_conversion_credited,
2026-01-14 10:00:00,Convert Dust,ETH,-0.0003,,,EUR,-1,-1.1,dust_conversion_debited,
2026-01-15 10:00:00,Crypto Earn Allocation,CRO,-100,,,EUR,-10,-10.8,crypto_earn_program_created,
2026-01-16 10:00:00,Truc inconnu,CRO,-1,,,EUR,-0.1,-0.1,truc_inconnu,
`, ['BUY BTC 0.01 €500 @01-05 10:00', 'BUY ETH 0.1 €300 @01-06 10:00', 'EXCH_OUT ETH 0.02 @01-07 10:00', 'EXCH_IN CRO 600 @01-07 10:00', 'SELL BTC 0.002 €120 @01-08 10:00', 'STAKING CRO 2 €0.2 @01-09 10:00', 'INTEREST CRO 5 €0.5 @01-10 10:00', 'PAY CRO 100 €10 @01-11 10:00', 'SEND BTC 0.001 @01-12 10:00', 'RECEIVE ETH 0.05 @01-13 10:00', 'EXCH_OUT ETH 0.0003 @01-14 10:00', 'EXCH_IN CRO 10 @01-14 10:00'], 1],
['bitstamp', `ID,Account,Type,Subtype,Datetime,Amount,Amount currency,Value,Value currency,Rate,Rate currency,Fee,Fee currency,Order ID
1,Main,Market,Buy,2026-01-05T10:00:00Z,0.01,BTC,500,EUR,50000,EUR,2,EUR,9
2,Main,Market,Sell,2026-01-06T10:00:00Z,0.002,BTC,120,EUR,60000,EUR,0.5,EUR,9
3,Main,Withdrawal,,2026-01-07T10:00:00Z,0.001,BTC,,,,,,,
4,Main,Staking reward,,2026-01-08T10:00:00Z,0.0001,ETH2R,,,,,,,
5,Main,Deposit,,2026-01-04T10:00:00Z,1000,EUR,,,,,,,
`, ['BUY BTC 0.01 €500 fee2 @01-05 10:00', 'SELL BTC 0.002 €120 fee0.5 @01-06 10:00', 'SEND BTC 0.001 @01-07 10:00', 'STAKING ETH 0.0001 @01-08 10:00'], 0],
['bitstamp-old', `Type,Datetime,Account,Amount,Value,Rate,Fee,Sub Type
Deposit,"Jan. 28, 2026, 12:13 AM",Main Account,2.00000000 ETH,,,,
Market,"Jan. 28, 2026, 12:31 PM",Main Account,1.00000000 ETH,2214.01 EUR,2214.01 EUR,10.87005 EUR,Sell
`, ['RECEIVE ETH 2 @01-28 00:13', 'SELL ETH 1 €2214.01 fee10.87005 @01-28 12:31'], 0],
['kucoin-trades', `UID,Account Type,Order ID,Symbol,Side,Order Type,Avg. Filled Price,Filled Amount,Filled Volume,Filled Volume (USDT),Filled Time(UTC+08:00),Fee,Tax,Maker/Taker,Fee Currency
1,m,a,BTC-EUR,BUY,LIMIT,50000,0.01,500,540,2026-01-05 18:00:00,0.5,,TAKER,EUR
1,m,b,BTC-USDT,SELL,LIMIT,60000,0.002,120,120,2026-01-06 18:00:00,0.12,,TAKER,USDT
`, ['BUY BTC 0.01 €500 fee0.5 @01-05 10:00', 'EXCH_OUT BTC 0.002 @01-06 10:00', 'EXCH_IN USDT 120 @01-06 10:00', 'FEE USDT 0.12 @01-06 10:00'], 0, 1],
['kucoin-trades-old', `tradeCreatedAt,orderId,symbol,side,price,size,funds,fee,liquidity,feeCurrency,orderType
2026-01-05 18:00:00,a,ETH-BTC,buy,0.05,1,0.05,0.00005,taker,BTC,limit
`, ['EXCH_OUT BTC 0.05 @01-05 10:00', 'EXCH_IN ETH 1 @01-05 10:00', 'FEE BTC 0.00005 @01-05 10:00'], 0],
['kucoin-convert', `UID,Account Type,Payment Account,Sell,Buy,Price,Tax,Time of Update(UTC+00:00),Status
1,m,Trading,100 USDT,0.002 BTC,50000,,2026-01-05 10:00:00,SUCCESS
`, ['EXCH_OUT USDT 100 @01-05 10:00', 'EXCH_IN BTC 0.002 @01-05 10:00'], 0],
['kucoin-moves', `UID,Account Type,Time(UTC+00:00),Coin,Amount,Fee,Hash,Withdrawal Address/Account,Transfer Network,Status,Remarks
1,m,2026-01-05 10:00:00,BTC,0.001,0.0001,h,adr,BTC,SUCCESS,
1,m,2026-01-06 10:00:00,BTC,0.001,0.0001,h,adr,BTC,FAILED,
`, ['SEND BTC 0.001 fq0.0001 @01-05 10:00'], 0],
['okx-trading', `UID: 1,Account Type: Unified,Time Zone:UTC+2
id,Order id,Time,Trade Type,Symbol,Action,Amount,Trading Unit,Filled Price,PnL,Fee,Fee Unit,Position Change,Position Balance,Balance Change,Balance,Balance Unit
1,77,2026-01-05 12:00:00,Spot,BTC-EUR,Buy,0.01,BTC,50000,0,-0.00001,BTC,0,0,0.00999,0.00999,BTC
2,88,2026-01-05 12:00:00,Spot,ETH-EUR,Buy,0.1,ETH,3000,0,0,ETH,0,0,0.1,0.1,ETH
3,77,2026-01-05 12:00:00,Spot,BTC-EUR,Sell,500,EUR,50000,0,0,EUR,0,0,-500,1500,EUR
4,88,2026-01-05 12:00:00,Spot,ETH-EUR,Sell,300,EUR,3000,0,0,EUR,0,0,-300,1200,EUR
5,,2026-01-06 12:00:00,Transfer,,Transfer out,1,BTC,0,0,0,BTC,0,0,-0.001,0,BTC
6,99,2026-01-07 12:00:00,Perpetual,BTC-USDT-SWAP,Buy,1,Cont,1,0,-1,USDT,0,0,-1,0,USDT
`, ['BUY BTC 0.01 €500 fq0.00001 @01-05 10:00', 'BUY ETH 0.1 €300 @01-05 10:00'], 0, 0, /1 ligne.*dérivés/],
['okx-funding', `UID: 1,Account Type: Funding
id,Time,Type,Amount,Before Balance,After Balance,Symbol
1,2026-01-05 10:00:00,Deposit,0.01,0,0.01,BTC
2,2026-01-06 10:00:00,Withdrawal,-0.002,0.01,0.008,BTC
3,2026-01-07 10:00:00,Simple Earn subscription,-0.001,0,0,BTC
4,2026-01-08 10:00:00,Transfer to unified trading account,-0.001,0,0,BTC
`, ['RECEIVE BTC 0.01 @01-05 10:00', 'SEND BTC 0.002 @01-06 10:00'], 0, 0, /fuseau des heures non indiqué/],
['bybit-uta', `UID: 1,Company Name: x,Country: FR
Uid,Currency,Contract,Type,Direction,Quantity,Position,Filled Price,Funding,Fee Paid,Cash Flow,Change,Wallet Balance,Action,Time(UTC)
1,BTC,BTCEUR,TRADE,BUY,0.01,0,50000,0,-0.00001,0.01,0.00999,1,--,2026-01-05 10:00:00
1,EUR,BTCEUR,TRADE,BUY,-500,0,50000,0,0,-500,-500,1,--,2026-01-05 10:00:00
1,BTC,--,--,--,-0.001,0,0,0,0,-0.001,-0.001,1,--,2026-01-06 10:00:00
1,USDT,BTCUSDT,TRADE,BUY,0.01,0.01,50000,0,-0.3,0,-0.3,1,OPEN,2026-01-07 10:00:00
1,USDT,--,TRANSFER_IN,--,5,0,0,0,0,5,5,1,--,2026-01-08 10:00:00
`, ['BUY BTC 0.01 €500 fq0.00001 @01-05 10:00'], 0, 0, /1 ligne.*dérivés/],
['bybit-funding', `UID: 1,Company Name: x
Uid,Date & Time(UTC),Coin,QTY,Type,Account Balance,Description
1,2026-01-05 10:00:00,EUR,-100,Convert,0,Convert
1,2026-01-05 10:00:01,USDC,110,Convert,110,Convert
1,2026-01-06 10:00:00,USDC,3E-7,Earn,1,Easy Earn | Flexible Interest Distribution
1,2026-01-07 10:00:00,USDC,-20,Bybit Card,1,Purchase
1,2026-01-07 10:00:01,EUR,18,Bybit Card,1,Coin Purchase
1,2026-01-07 10:00:02,EUR,-18,Bybit Card,1,Purchase
1,2026-01-08 10:00:00,USDC,-30,Withdraw,1,Withdrawal
1,2026-01-08 11:00:00,USDC,30,Withdraw,1,Withdrawal Canceled
1,2026-01-09 10:00:00,USDC,-10,Withdraw,1,Withdrawal
1,2026-01-10 10:00:00,USDC,-10,Transfer,1,Transfer to Unified Trading Account
`, ['INTEREST USDC 3e-7 @01-06 10:00', 'SEND USDC 10 @01-09 10:00', 'BUY USDC 110 €100 @01-05 10:00', 'PAY USDC 20 €18 @01-07 10:00'], 0],
['bybit-spot', `UID: 1
Uid,Type,Coin,Amount,Wallet Balance,Time(UTC)
1,trade,BTC,0.01,1,2026-01-05 10:00:00
1,tradingFee,BTC,-0.00001,1,2026-01-05 10:00:00
1,trade,EUR,-500,1,2026-01-05 10:00:00
1,airdropAssetIncrease,XYZ,10,1,2026-01-06 03:00:00
1,,BTC,-0.001,1,2026-01-07 10:00:00
1,internalAccountTransferDeposit,BTC,1,1,2026-01-08 10:00:00
`, ['SEND BTC 0.001 @01-07 10:00', 'BUY BTC 0.01 €500 fq0.00001 @01-05 10:00', 'AIRDROP XYZ 10 @01-06 03:00'], 0],
['gate-trades', bom + `No,Time,Trade type,Role,Market,Deal price,Deal amount,Total,Fee
1\t,2026-01-05 10:00:00,Buy,taker,AME/USDT,0.5\t,400 AME,200 USDT,0.4 POINT
2\t,2026-01-06 10:00:00,Sell,taker,AME/USDT,0.6\t,100 AME,60 USDT,0.06 USDT
`, ['EXCH_OUT USDT 200 @01-05 10:00', 'EXCH_IN AME 400 @01-05 10:00', 'EXCH_OUT AME 100 @01-06 10:00', 'EXCH_IN USDT 60 @01-06 10:00', 'FEE USDT 0.06 @01-06 10:00'], 0, 1],
['gate-withdrawals', `Order ID\tTime\tNetwork\tAddress\tAddress Name\tTxID\tCoin\tAmount\tTrading Fee\tAmount Received\tStatus
1\t2026-01-05 10:00:00\tXLM\ta\tn\tt\tXLM\t100\t1\t99\tSuccess
`, ['SEND XLM 99 fq1 @01-05 10:00'], 0],
['gate-deposits', `Order ID\tTime\tAddress\tTxID\tCoin\tAmount\tStatus
1\t2026-01-05 10:00:00\ta\tt\tXLM\t100\tCredited
`, ['RECEIVE XLM 100 @01-05 10:00'], 0],
['gate', `no,time,action_desc,action_data,type,change_amount,amount,total
1,2026-01-05 10:00:00,Order Placed,55,EUR,-500,0,0
2,2026-01-05 10:00:00,Order Filled,55,BTC,0.01,0,0
3,2026-01-05 10:00:00,Trading Fees,55,BTC,-0.00002,0,0
4,2026-01-06 10:00:00,Withdrawals,,BTC,-0.001,0,0
`, ['SEND BTC 0.001 @01-06 10:00', 'BUY BTC 0.01 €500 fq0.00002 @01-05 10:00'], 0],
['bitget', bom + `\torder,Date,Coin,Type,Amount,Fee,Available
1,2026-01-05 10:00:00,EUR,Buy,-500,0,0
2,2026-01-05 10:00:00,BTC,Buy,0.01,-0.00001,0
3,2026-01-06 10:00:00,BTC,Interest,0.0000001,0,0
4,2026-01-07 10:00:00,BTC,Ordinary Withdrawal,-0.001,0,0
5,2026-01-08 10:00:00,BTC,Financial,-0.001,0,0
`, ['INTEREST BTC 1e-7 @01-06 10:00', 'SEND BTC 0.001 @01-07 10:00', 'BUY BTC 0.01 €500 fq0.00001 @01-05 10:00'], 0, 0, /fuseau/],
['mexc-trades', `UID,Pairs,Time,Side,Filled Price,Executed Amount,Total,Fee,Role
1,BTC_USDC,2026-01-05 10:00:00,Buy,50000,0.01,500,0.5USDC,Taker
`, ['EXCH_OUT USDC 500 @01-05 10:00', 'EXCH_IN BTC 0.01 @01-05 10:00', 'FEE USDC 0.5 @01-05 10:00'], 0, 0, /fuseau/],
['mexc-withdrawals', `UID,Status,Time,Crypto,Network,Request Amount,Withdrawal Address,memo,TxID,Trading Fee,Settlement Amount,Withdrawal Descriptions
1,Withdrawal Successful,2026-01-05 10:00:00,BTC,BTC,0.01,a,,t,0.0001,0.0099,
`, ['SEND BTC 0.0099 fq0.0001 @01-05 10:00'], 0, 0, /fuseau/],
['mexc-deposits', `UID,Status,Time,Crypto,Network,Deposit Amount,TxID,Progress
1,Credited Successfully,2026-01-05 10:00:00,BTC,BTC,0.01,t,1/1
`, ['RECEIVE BTC 0.01 @01-05 10:00'], 0, 0, /fuseau/],
['bitfinex-trades', `#,PAIR,AMOUNT,PRICE,FEE,FEE PERC,FEE CURRENCY,DATE,ORDER ID
1,BTC/EUR,0.01,50000,-0.00002,0.2,BTC,05-01-26 10:00:00,1
2,BTC/EUR,-0.002,60000,-0.24,0.2,EUR,06-01-26 10:00:00,2
`, ['BUY BTC 0.01 €500 fq0.00002 @01-05 10:00', 'SELL BTC 0.002 €120 fee0.24 @01-06 10:00'], 0],
['bitfinex-moves', `#,DATE,CURRENCY,STATUS,AMOUNT,FEES,DESCRIPTION,TRANSACTION ID
1,05-01-26 10:00:00,BTC,COMPLETED,-0.01,-0.0004,adr,t
2,06-01-26 10:00:00,BTC,CANCELED,-0.01,-0.0004,adr,t
`, ['SEND BTC 0.01 fq0.0004 @01-05 10:00'], 0],
['gemini', `Date,Time (UTC),Type,Symbol,Specification,Liquidity Indicator,Trading Fee Rate (bps),EUR Amount EUR,Fee (EUR) EUR,EUR Balance EUR,BTC Amount BTC,Fee (BTC) BTC,BTC Balance BTC
2026-01-05 10:00:00,2026-01-05 10:00:00,Buy,BTCEUR,,Taker,35,(€500.00),(€1.75),1,0.01 BTC,,0.01
2026-01-06 10:00:00,2026-01-06 10:00:00,Debit,BTC,Withdrawal (BTC),,,,,,(0.001 BTC),,0.009
`, ['BUY BTC 0.01 €500 fee1.75 @01-05 10:00', 'SEND BTC 0.001 @01-06 10:00'], 0],
['swissborg', `Local time,Time in UTC,Type,Currency,Gross amount,Gross amount (EUR),Fee,Fee (EUR),Net amount,Net amount (EUR),Note
2026-01-05 11:00:00,2026-01-05 10:00:00,Sell,EUR,500,500,0,0,500,500,Exchanged to BTC
2026-01-05 11:00:00,2026-01-05 10:00:00,Buy,BTC,0.01,500,0.0001,5,0.0099,495,Exchanged from EUR
2026-01-06 11:00:00,2026-01-06 10:00:00,Payouts,BTC,0.00001,0.5,0,0,0.00001,0.5,Yield payouts
2026-01-07 11:00:00,2026-01-07 10:00:00,Withdrawal,BTC,0.002,100,0.0001,5,0.0019,95,
`, ['STAKING BTC 0.00001 €0.5 @01-06 10:00', 'SEND BTC 0.0019 fq0.0001 @01-07 10:00', 'BUY BTC 0.01 €500 fq0.0001 @01-05 10:00'], 0],
['nexo', `Transaction,Type,Input Currency,Input Amount,Output Currency,Output Amount,USD Equivalent,Fee,Fee Currency,Details,Date / Time (UTC)
1,Deposit To Exchange,EUR,500,EURX,500,$540,-,-,approved / EUR Top Up,2026-01-05 8:05:00
2,Exchange,EURX,-500,BTC,0.01,$540,-,-,approved / Exchange EURX to BTC,2026-01-05 9:05:00
3,Exchange,NEXO,-100,BTC,0.001,$90,10,NEXO,approved / Exchange,2026-01-06 10:00:00
4,Interest,BTC,0.00001,BTC,0.00001,$0.5,-,-,approved / BTC Interest Earned,2026-01-07 10:00:00
5,Withdrawal,BTC,-0.002,BTC,0.002,$100,-,-,approved / BTC withdrawal,2026-01-08 10:00:00
6,Withdrawal,BTC,-0.002,BTC,0.002,$100,-,-,rejected / BTC withdrawal,2026-01-08 10:00:00
7,Exchange,xUSD,-90,USDC,90,$90,-,-,approved / Exchange xUSD to USDC,2026-01-09 10:00:00
8,Locking Term Deposit,BTC,-0.001,BTC,0.001,$50,-,-,approved / Transfer,2026-01-10 10:00:00
`, ['BUY BTC 0.01 €500 @01-05 09:05', 'EXCH_OUT NEXO 90 @01-06 10:00', 'EXCH_IN BTC 0.001 @01-06 10:00', 'FEE NEXO 10 @01-06 10:00', 'INTEREST BTC 0.00001 @01-07 10:00', 'SEND BTC 0.002 @01-08 10:00'], 1],
['nexo-pro', `id,timestamp,pair,side,type,price,executedPrice,triggerPrice,requestedAmount,filledAmount,tradingFee,feeCurrency,status,orderId
1,2026-01-05 10:00:00,BTC/USDT,buy,market,0,50000,0,0.01,0.01,0.00002,BTC,completed,1
`, ['EXCH_OUT USDT 500 @01-05 10:00', 'EXCH_IN BTC 0.01 @01-05 10:00', 'FEE BTC 0.00002 @01-05 10:00'], 0, 1],
['bitvavo', bom + `Timezone,Date,Time,Type,Currency,Amount,Quote Currency,Quote Price,Received / Paid Currency,Received / Paid Amount,Fee currency,Fee amount,Status,Transaction ID,Address
Europe/Amsterdam,2026-07-05,12:00:00.620,buy,BTC,0.01,EUR,50000,EUR,-501.25,EUR,1.25,Completed,1,
Europe/Amsterdam,2026-01-06,11:00:00,sell,BTC,-0.002,EUR,60000,EUR,119.7,EUR,0.3,Completed,2,
Europe/Amsterdam,2026-01-07,11:00:00,staking,ETH,0.0001,,,,,,,Distributed,3,
Europe/Amsterdam,2026-01-08,11:00:00,withdrawal,BTC,-0.001,,,,,BTC,0.0001,Completed,4,a
`, ['BUY BTC 0.01 €500 fee1.25 @07-05 10:00', 'SELL BTC 0.002 €120 fee0.3 @01-06 10:00', 'STAKING ETH 0.0001 @01-07 10:00', 'SEND BTC 0.001 fq0.0001 @01-08 10:00'], 0],
['ledger', `Operation Date,Status,Currency Ticker,Operation Type,Operation Amount,Operation Fees,Operation Hash,Account Name,Account xpub,Countervalue Ticker,Countervalue at Operation Date,Countervalue at CSV Export
2026-01-05T10:00:00.000Z,Confirmed,BTC,IN,0.01,0.0001,h,BTC 1,x,EUR,500,600
2026-01-06T10:00:00.000Z,Confirmed,BTC,OUT,0.0051,0.0001,h,BTC 1,x,EUR,250,300
2026-01-07T10:00:00.000Z,Confirmed,SOL,REWARD,0.1,,h,SOL 1,x,EUR,10,12
2026-01-08T10:00:00.000Z,Confirmed,ETH,FEES,0.001,0.001,h,ETH 1,x,EUR,3,3
2026-01-09T10:00:00.000Z,Failed,ETH,OUT,0.5,0.002,h,ETH 1,x,EUR,3,3
`, ['RECEIVE BTC 0.01 @01-05 10:00', 'SEND BTC 0.005 fq0.0001 @01-06 10:00', 'STAKING SOL 0.1 @01-07 10:00', 'FEE ETH 0.001 @01-08 10:00', 'FEE ETH 0.002 @01-09 10:00'], 0]
];
const rowsOf = s => F.parseCSV(new TextEncoder().encode(s)), uid = () => 'p' + n++;
for (const [id, csv, want, nbad, , note] of CASES) { const rows = rowsOf(csv), d = F.detect(rows), r = d && F.parse(rows, d, { source: id + '.csv' }, uid), got = r ? r.txs.map(show) : [];
  const good = d && d.id === id && JSON.stringify(got) === JSON.stringify(want) && r.bad.length === nbad && (note ? note.test(r.tzNote) : !r.tzNote) && r.txs.every(t => t.val === undefined);
  chk(good, `${id} : ${want.length} opérations lues comme attendu` + (nbad ? ', ligne inconnue signalée' : '')); if (!good) console.log('   format', d && d.id, 'non lues', r && r.bad, r && r.tzNote, '\n   lu      ', got.join('\n            '), '\n   attendu ', want.join('\n            ')); }
{ const ids = F.FORMATS.map(f => f.id), seen = new Set(CASES.map(c => c[0])), old = ['binance', 'binance-trades', 'binance-trades-old', 'binance-convert', 'kraken-ledgers', 'kraken-trades', 'coinbase', 'bitpanda'];
  chk(ids.every(i => seen.has(i) || old.includes(i)) && ids.every(i => PR.forFormat(i)), 'Chaque format reconnu a un fichier d’essai et un profil (' + new Set(ids).size + ' formats)'); }
{ // Retrait d'une plateforme -> dépôt sur Ledger : reconnu comme un transfert, la vente suivante garde le bon prix d'achat
  const a = rowsOf(CASES.find(c => c[0] === 'bitvavo')[1].split('\n').slice(0, 1).concat(['Europe/Paris,2026-01-05,11:00:00,buy,BTC,0.01,EUR,50000,EUR,-500,EUR,0,Completed,1,', 'Europe/Paris,2026-01-08,11:00:00,withdrawal,BTC,-0.005,,,,,BTC,0.0001,Completed,4,a', 'Europe/Paris,2026-02-08,11:00:00,sell,BTC,-0.002,EUR,60000,EUR,120,EUR,0,Completed,5,', '']).join('\n'));
  const b = rowsOf('Operation Date,Status,Currency Ticker,Operation Type,Operation Amount,Operation Fees\n2026-01-08T10:20:00.000Z,Confirmed,BTC,IN,0.005,0.0001\n'), X = F.parse(a, F.detect(a), { source: 'bitvavo.csv' }, uid).txs.concat(F.parse(b, F.detect(b), { source: 'ledger.csv' }, uid).txs);
  E.detectSwaps(X); const c = E.compute(X, () => 60000).cessions; chk(c.length === 1 && !E.openSends(X).length && !E.openReceives(X).length && Math.abs(c[0].l212 - 0.0099 * 60000) < 1e-6 && Math.abs(c[0].l224 - (120 - 500 * 120 / 594)) < 1e-6, 'Bitvavo → Ledger : transfert reconnu, plus-value exacte'); }
// Autres pays : mêmes fichiers, même nombre d'achats / ventes, montant dans la devise du fichier, aucune opération imaginaire
for (const c of ['us', 'uk', 'de', 'ca', 'au']) { const M = require('./' + c + '-engine.js'), cur = { us: 'USD', uk: 'GBP', de: 'EUR', ca: 'CAD', au: 'AUD' }[c], bad = [];
  for (const [id, csv0, want] of CASES) { const own = id === 'nexo', csv = own ? csv0 : csv0.replace(/EUR/g, cur).replace(/€/g, ''); /* Nexo : EURX n'a pas d'équivalent dans chaque devise */ let p; try { p = M.fromCSVText(new TextEncoder().encode(csv), id + '.csv'); } catch (e) { bad.push(id + ' ' + e.message); continue; }
    const k = re => want.filter(x => re.test(x)).length, g = (...t) => p.txs.filter(x => t.includes(x.type)).length, buys = p.txs.filter(x => x.type === 'BUY'), sells = p.txs.filter(x => x.type === 'SELL' || x.type === 'SPEND');
    const cx = c === 'us' ? 'usd' : 'amt'; if (buys.length !== k(/^BUY/) || sells.length !== k(/^(SELL|PAY)/) || g('CONVERT') !== k(/^EXCH_OUT/) || g('IN', 'OUT', 'TRANSFER') !== k(/^(SEND|RECEIVE)/) || (!own && buys.concat(sells).some(x => !(x[cx] > 0)))) bad.push(id + ' ' + p.txs.map(x => x.type + (x[cx] || '')).join('/')); }
  chk(!bad.length, c.toUpperCase() + ' : les ' + CASES.length + ' fichiers sont lus (achats, ventes, échanges, transferts)'); if (bad.length) console.log('   ' + bad.join('\n   ')); }
// Deux plateformes : acheté sur Binance, transféré, vendu sur Kraken -> gain = 450 - 250 = 200 partout
for (const [c, cur, z] of [['us', 'USD', 'America/New_York'], ['uk', 'GBP', 'Europe/London'], ['de', 'EUR', 'Europe/Berlin'], ['ca', 'CAD', 'America/Toronto'], ['au', 'AUD', 'Australia/Sydney']]) { const M = require('./' + c + '-engine.js'), enc = s => new TextEncoder().encode(s);
  const A = M.fromCSVText(enc(`User_ID,UTC_Time,Account,Operation,Coin,Change,Remark\n1,2025-02-05 10:05:00,Spot,Buy,${cur},-500,\n1,2025-02-05 10:05:00,Spot,Buy,BTC,0.01,\n1,2025-03-10 10:00:00,Spot,Withdraw,BTC,-0.005,\n`), 'b.csv');
  const B = M.fromCSVText(enc(`"txid","refid","time","type","subtype","aclass","asset","wallet","amount","fee","balance"\n"L1","Q1","2025-03-10 11:00:00","deposit","","currency","XXBT","spot",0.005,0,0\n"L2","T1","2025-05-10 11:00:00","trade","","currency","XXBT","spot",-0.005,0,0\n"L3","T1","2025-05-10 11:00:00","trade","","currency","Z${cur}","spot",450,0,0\n`), 'k.csv');
  const txs = A.txs.concat(B.txs).sort((x, y) => x.date - y.date), R = M.compute(txs, { fileTz: 'UTC', taxTz: z }), D = R.disposals || R.rows || R.parcels, g = (D || []).map(x => x.gain != null ? x.gain : (x.proceeds - (x.basis != null ? x.basis : x.cost)));
  chk(D && D.length === 1 && Math.abs(g[0] - 200) < 0.01, c.toUpperCase() + ' : acheté sur Binance, vendu sur Kraken : gain ' + g.map(x => +x.toFixed(2)) + ' (attendu 200)'); if (!(Math.abs(g[0] - 200) < 0.01)) console.log(JSON.stringify(D).slice(0, 500), Object.keys(R)); }
{ // Volet « Ma plateforme est-elle reconnue ? » : même liste que les profils réellement lus, dans les 6 pays ; « vrais relevés » réservé à Revolut
  const ih = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), want = [...new Set(F.FORMATS.map(f => PR.forFormat(f.id).platform))].sort().join();
  for (const id of ['plats', 'usplats', 'ukplats', 'deplats', 'caplats', 'auplats']) { const d = (ih.match(new RegExp('<details class="plats" id="' + id + '">.*?</details>', 's')) || [''])[0], li = [...d.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]).sort().join(), real = [...d.matchAll(/<li class="ok">([^<]+)</g)].map(m => m[1]).join();
    const good = li === want && real === (id === 'plats' ? 'Revolut (PDF)' : ''); chk(good, 'Volet des plateformes à jour (' + id + ')'); if (!good) console.log(li, '\n', want, real); } }
console.log(ok ? 'testplatforms : tout est OK' : 'testplatforms : ÉCHEC'); process.exit(ok ? 0 : 1);
