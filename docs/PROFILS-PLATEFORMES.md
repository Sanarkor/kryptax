# Profils de plateformes (mode France), v2.63

Les formats d'import, conventions de frais et hypothèses propres à chaque plateforme sont déclarés dans `profiles.js`. Chaque règle porte un statut :
- **source** : écrit par la plateforme dans un document public ;
- **constat** : vérifié sur les soldes d'un relevé réel (pas une source publiée) ;
- **hypothèse** : non confirmée par la plateforme, choisie par Kryptax ;
- **convention** : choix de lecture de Kryptax.

La v2.63 se contente de déplacer des constantes déjà codées en dur : aucun résultat ne change (tests existants et golden identiques). Les modules U.S., U.K., Allemagne, Canada et Australie gardent leurs propres règles.

| Profil | Règle | Statut | Résumé |
|---|---|---|---|
| `revolut-releve` | `achat-frais-inclus` | constat | v2.66 : à l'achat, « Valeur » frais inclus (220 = Valeur) ; quantité créditée = quantité affichée × (1 − Frais / Valeur). Seule lecture qui retrouve les quantités entrantes du « Résumé du compte » d'un relevé réel. Remplace l'hypothèse v2.59 « Valeur hors frais » pour l'achat. |
| `revolut-releve` | `vente-frais-deduits` | hypothèse | Vente (hors « … X ») : 213 = Valeur, frais déduits une fois (214). Pas encore vérifiable : aucune vente en € avec sa ligne « Vente de » dans un relevé lu. |
| `revolut-releve` | `frais-eur-seulement` | convention | Lignes en $ (hors « … X ») : frais comptés à part. |
| `revolut-releve` | `heures-utc` | convention | Heures du relevé lues en UTC. |
| `revolut-releve` | `echange-meme-seconde` | hypothèse | v2.65 : même seconde, même relevé, correspondance unique, valeur ±8 % et journal en devises présent **sans** ligne « Vente de / Achat de » pour les deux jambes : échange reconnu sans question. Ligne « Vente de / Achat de » à ±2 s : vente ou achat en €, pas un échange. Autres cas (pas de journal, 1–5 s, plusieurs correspondances) : à confirmer. (v2.62 demandait toujours confirmation : 19 échanges d'un relevé réel devenaient des cessions provisoires.) |
| `revolut-x` | `taker-0-09` | hypothèse | 0,09 % prélevés en nature sur l'actif reçu, lignes en € **et en $** (v2.66) ; montant payé ou reçu = Valeur (journal en devises). Taux non publié sur une grille lue ; cohérent avec les soldes d'un relevé réel. |
| `revolut-tableaux` | `frais-colonne` | convention | Tableaux à date en tête : frais comptés comme un CSV. |
| `csv-generique` | `colonne-frais` | convention | Colonne de frais présente : comptée (l. 220 / l. 214). |
| `csv-generique` | `releve-sans-frais` | convention | « Relevé » sans colonne de frais : frais en nature. |
| `binance` | `heure-locale` | convention | « Time » dans le fuseau indiqué, converti en UTC, sinon UTC signalé. |
| `binance` | `jambes-1-2-s` | convention | Jambes d'une même opération à 1-2 s regroupées. |
| `binance` | `frais-explicites` | convention | Frais comptés explicitement. |
| `kraken` | `codes-actifs` | convention | XXBT → BTC, XETH → ETH, ZEUR → EUR ; suffixes .S/.M/.F/.P. |
| `kraken` | `frais-explicites` | convention | Frais comptés explicitement. |
| `coinbase` | `frais-explicites` | convention | Frais comptés explicitement. |
| `bitpanda` | `frais-explicites` | convention | Frais comptés explicitement. |
| `cryptocom` | `carte` | convention | Recharge de carte ou paiement en crypto : cession, valeur en monnaie du fichier. |
| `cryptocom` | `swap-mco` | convention | Échanges MCO → CRO regroupés ; blocages (« lock », Earn, Supercharger) : mouvements internes ignorés. |
| `cryptocom` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `bitstamp` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `kucoin` | `fuseau` | convention | Fuseau lu dans l’en-tête « Time(UTC+08:00) » ; sinon UTC+8. |
| `kucoin` | `retrait` | convention | Montant retiré = net reçu, frais de réseau en plus. |
| `kucoin` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `okx` | `fuseau` | convention | Fuseau lu dans la première ligne (« Time Zone:UTC+2 ») ; sinon lu en UTC et signalé. |
| `okx` | `ordre` | convention | Les deux jambes d’un échange sont reliées par le n° d’ordre. |
| `okx` | `derives` | convention | Produits dérivés non traités, signalés. |
| `okx` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `bybit` | `comptes` | convention | Virements entre comptes Bybit et souscriptions Earn : ignorés. Importer le fichier de chaque compte. |
| `bybit` | `derives` | convention | Produits dérivés non traités, signalés. |
| `bybit` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `gate` | `points` | convention | Frais payés en POINT (points de réduction, pas une crypto) : ignorés. |
| `gate` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `bitget` | `seconde` | convention | Les jambes d’un échange sont reliées par la même seconde ; fuseau non indiqué : lu en UTC et signalé. |
| `bitget` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `mexc` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `bitfinex` | `dates` | convention | Dates JJ-MM-AA par défaut ; MM-JJ-AA si le fichier le prouve. |
| `bitfinex` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `gemini` | `derives` | convention | Produits dérivés non traités, signalés. |
| `gemini` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `swissborg` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `nexo` | `eurx` | convention | EURX et GBPX : solde en monnaie chez Nexo, traité comme de l’euro ou de la livre. |
| `nexo` | `credit` | convention | Opérations de crédit ou de prêt : jamais devinées, signalées « non lues ». |
| `nexo` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `bitvavo` | `frais` | convention | Montant payé frais compris, montant reçu net de frais. |
| `bitvavo` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |
| `ledger` | `envoi` | convention | Envoi : montant frais de réseau compris. |
| `ledger` | `frais-explicites` | convention | Frais du fichier comptés explicitement. |

Plateformes ajoutées en v3.03 : structure des exports d’après leur documentation et des lecteurs open source (BittyTax, rotki, GiacenzeCrypto ; aucun code repris) ; pas encore essayées sur de vrais relevés. Essais : `node testplatforms.js`.

Tests : `node testprofiles.js` (un bloc par profil, fichiers fictifs).
