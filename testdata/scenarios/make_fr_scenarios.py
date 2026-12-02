# Génère les scénarios FICTIFS de testdata/scenarios/fr (01 à 08) : relevé PDF façon Revolut + CSV de plateformes. Données inventées.
import sys, os
from decimal import Decimal as D, ROUND_HALF_UP
from reportlab.pdfgen import canvas
OUT=sys.argv[1] if len(sys.argv) > 1 else "testdata/scenarios/fr"  # python3 testdata/scenarios/make_fr_scenarios.py
q8=lambda x: x.quantize(D('0.00000001'), rounding=ROUND_HALF_UP)
c2=lambda x: x.quantize(D('0.01'), rounding=ROUND_HALF_UP)
fr=lambda x,n=2: (f"{x:.{n}f}").replace('.',',')
def fq(x): s=f"{q8(x):f}".rstrip('0').rstrip('.'); return s.replace('.',',')
MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.']
def dt(y,m,d,h=10,mi=0,s=0): return f"{d} {MOIS[m-1]} {y}, {h:02d}:{mi:02d}:{s:02d}"

# ---------- 01 : relevé Revolut fictif (PDF), achats appli + échange + staking + ventes en € ----------
rows=[]; held={'BTC':D(0),'ETH':D(0)}; out={'BTC':D(0),'ETH':D(0)}; inn={'BTC':D(0),'ETH':D(0)}; ledger=[]
def achat(a,qty,price,fee,when,typ='Achat'):
    v=c2(qty*price); cred=q8(qty*(1-fee/v)); rows.append(f"{a} {typ} {fq(qty)} {fr(price)}€ {fr(v)}€ {fr(fee)}€ {when}"); held[a]+=cred; inn[a]+=cred; return v
def vente(a,qty,price,fee,when,typ='Vente',fiat=True):
    v=c2(qty*price); rows.append(f"{a} {typ} {fq(qty)} {fr(price)}€ {fr(v)}€ {fr(fee)}€ {when}"); held[a]-=qty; out[a]+=qty
    if fiat: ledger.append(f"{when} Transfer from Exchange Digital Assets Ltd - Vente de {a} {fr(v-fee)}€ 0,00€")
    return v
achat('BTC',D('0.01'),D('60000'),D('9.00'),dt(2026,1,10))
ledger.append(f"{dt(2026,1,10)} Transfer to Exchange Digital Assets Ltd - Achat de BTC 600,00€ 0,00€")
btc=held['BTC']
vente('BTC',btc,D('66000'),D('9.75'),dt(2026,2,14,15,30,5),fiat=False)              # échange BTC -> ETH (même seconde, sans ligne « Vente de »)
achat('ETH',D('0.245'),D('2650'),D('9.74'),dt(2026,2,14,15,30,5))
rows.append(f"ETH Staking 0,0021 {dt(2026,4,1,8)}"); held['ETH']+=D('0.0021'); inn['ETH']+=D('0.0021')
vente('ETH',D('0.1'),D('3000'),D('4.50'),dt(2026,5,20,11))
vente('ETH',q8(held['ETH']),D('3200'),D('5.00'),dt(2026,9,3,16,45))
L=['Relevé de compte crypto (FICTIF - données inventées)','Généré le 15 oct. 2026','Exchange Digital Assets Ltd','Camille Exemple','1 rue Imaginaire','Période 1 janv. 2026 - 15 oct. 2026','Résumé du compte',
   "Symbole Actif Valeur à l'ouverture Montant sortant Montant entrant Valeur à la fermeture"]
for a,name in (('BTC','Bitcoin'),('ETH','Ether')):
    L+= [f"0 {a} {fq(held[a]) if held[a]>0 else '0'} {a}", f"{a} {name} {fq(out[a])} {a} {fq(inn[a])} {a}", "0,00€ 0,00€"]
L+=['Transactions','Symbole Type Quantité Prix Valeur Frais Date']+rows+['Page 1 sur 2']
cv=canvas.Canvas(os.path.join(OUT,'01_revolut_releve_fictif.pdf'),invariant=1); y=800
for l in L: cv.drawString(30,y,l); y-=18
cv.showPage(); y=800
for l in ['Relevé EUR (FICTIF)','Période 1 janv. 2026 - 15 oct. 2026','Transactions','Date Description Argent sortant Argent entrant Solde']+ledger:
    cv.drawString(30,y,l); y-=18
cv.save()
print('Revolut closing', {a:str(q8(h)) for a,h in held.items()})

def w(name, txt): open(os.path.join(OUT,name),'w',encoding='utf-8',newline='\n').write(txt)
# ---------- 02 : Binance (historique des transactions) ----------
w('02_binance_fictif.csv', """User_ID,UTC_Time,Account,Operation,Coin,Change,Remark
100000001,2026-01-05 10:00:00,Spot,Deposit,EUR,2000,
100000001,2026-01-05 10:05:00,Spot,Buy,EUR,-1000,
100000001,2026-01-05 10:05:00,Spot,Buy,BTC,0.02,
100000001,2026-01-05 10:05:00,Spot,Fee,BTC,-0.00002,
100000001,2026-02-10 09:00:00,Spot,Transaction Spend,BTC,-0.01998,
100000001,2026-02-10 09:00:00,Spot,Transaction Buy,ETH,0.4,
100000001,2026-02-10 09:00:00,Spot,Transaction Fee,ETH,-0.0004,
100000001,2026-03-01 08:00:00,Spot,Simple Earn Flexible Interest,ETH,0.0014,Binance Earn
100000001,2026-04-01 08:00:00,Spot,Simple Earn Flexible Interest,ETH,0.0010,Binance Earn
100000001,2026-06-15 12:00:00,Spot,Sell,ETH,-0.2,
100000001,2026-06-15 12:00:00,Spot,Sell,EUR,700,
100000001,2026-06-15 12:00:00,Spot,Fee,EUR,-0.70,
100000001,2026-10-02 12:00:00,Spot,Sell,ETH,-0.202,
100000001,2026-10-02 12:00:00,Spot,Sell,EUR,646.40,
100000001,2026-10-02 12:00:00,Spot,Fee,EUR,-0.65,
""")
# ---------- 03 : Kraken (ledgers) ----------
w('03_kraken_fictif.csv', '''"txid","refid","time","type","subtype","aclass","asset","wallet","amount","fee","balance"
"LFAKE1-00001","QFAKE1-00001","2026-01-03 09:00:00","deposit","","currency","ZEUR","spot / main",1500.0000,0.0000,1500.0000
"LFAKE1-00002","TFAKE1-00001","2026-01-04 10:00:00","trade","","currency","ZEUR","spot / main",-1200.0000,3.1200,296.8800
"LFAKE1-00003","TFAKE1-00001","2026-01-04 10:00:00","trade","","currency","XETH","spot / main",0.4000000000,0.0000000000,0.4000000000
"LFAKE1-00004","SFAKE1-00001","2026-03-01 00:00:00","earn","reward","currency","ETH","earn / flexible",0.0015000000,0.0000000000,0.4015000000
"LFAKE1-00005","SFAKE1-00002","2026-04-01 00:00:00","earn","reward","currency","ETH","earn / flexible",0.0015000000,0.0000000000,0.4030000000
"LFAKE1-00006","TFAKE1-00002","2026-07-07 10:00:00","trade","","currency","XETH","spot / main",-0.4030000000,0.0000000000,0.0000000000
"LFAKE1-00007","TFAKE1-00002","2026-07-07 10:00:00","trade","","currency","ZEUR","spot / main",1410.5000,3.6700,1703.7100
''')
# ---------- 04 : Coinbase ----------
w('04_coinbase_fictif.csv', """
Transactions
User,00000000-0000-0000-0000-000000000000
ID,Timestamp,Transaction Type,Asset,Quantity Transacted,Price Currency,Price at Transaction,Subtotal,Total (inclusive of fees and/or spread),Fees and/or Spread,Notes
cbf-1,2026-01-12 10:00:00 UTC,Buy,SOL,10,EUR,€120.00,€1200.00,€1218.00,€18.00,Bought 10 SOL for €1218.00 EUR
cbf-2,2026-02-12 10:00:00 UTC,Staking Income,SOL,0.08,EUR,€130.00,€10.40,€10.40,€0.00,
cbf-3,2026-03-12 10:00:00 UTC,Staking Income,SOL,0.07,EUR,€140.00,€9.80,€9.80,€0.00,
cbf-4,2026-05-12 10:00:00 UTC,Sell,SOL,-4,EUR,€150.00,€600.00,€591.00,€9.00,Sold 4 SOL for €591.00 EUR
cbf-5,2026-11-02 10:00:00 UTC,Sell,SOL,-6.15,EUR,€100.00,€615.00,€605.78,€9.22,Sold 6.15 SOL for €605.78 EUR
""")
# ---------- 05 : Bitpanda ----------
w('05_bitpanda_fictif.csv', """Bitpanda transaction history
Created at,2026-11-01
User,fictif@example.invalid
"Transaction ID",Timestamp,"Transaction Type",In/Out,"Amount Fiat",Fiat,"Amount Asset",Asset,"Asset market price","Asset market price currency","Asset class","Product ID",Fee,"Fee asset",Spread,"Spread Currency","Tax Fiat"
TF-0001,2026-01-08T10:00:00+01:00,deposit,incoming,1000.00,EUR,-,EUR,-,-,Fiat,-,-,-,-,-,-
TF-0002,2026-01-09T10:00:00+01:00,buy,outgoing,600.00,EUR,0.01000000,BTC,60000.00,EUR,Cryptocurrency,1,-,-,3.00,EUR,-
TF-0003,2026-03-09T10:00:00+01:00,reward,incoming,0.65,EUR,0.00001000,BTC,65000.00,EUR,Cryptocurrency,1,-,-,-,-,-
TF-0004,2026-08-09T10:00:00+02:00,sell,incoming,707.07,EUR,0.01001000,BTC,70700.00,EUR,Cryptocurrency,1,-,-,3.50,EUR,-
""")
# ---------- 06-08 : tableur générique (format FR) ----------
w('06_exonere_moins_de_305_fictif.csv', '"Date";"Type";"Crypto";"Quantité";"Montant EUR"\n"10/01/2026 10:00";"Achat";"BTC";"0,004";"240,00 €"\n"20/06/2026 10:00";"Vente";"BTC";"0,004";"280,00 €"\n')
w('07_moins_value_fictif.csv', '"Date";"Type";"Crypto";"Quantité";"Montant EUR"\n"10/01/2026 10:00";"Achat";"ETH";"0,5";"1 600,00 €"\n"15/09/2026 10:00";"Vente";"ETH";"0,5";"900,00 €"\n')
w('08_deux_annees_fictif.csv', '"Date";"Type";"Crypto";"Quantité";"Montant EUR"\n"15/03/2025 10:00";"Achat";"BTC";"0,02";"1 200,00 €"\n"10/11/2025 10:00";"Vente";"BTC";"0,01";"800,00 €"\n"05/04/2026 10:00";"Vente";"BTC";"0,01";"900,00 €"\n')
