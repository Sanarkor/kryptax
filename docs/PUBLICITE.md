# Publicité et cookies : ce qui est prêt, ce qu'il reste à faire
État au 23/12/2026. Notes de travail, pas un avis juridique.

## Déjà dans le code
- `choice.js` : choix des cookies, **le même dans les 6 pays** (modèle français, le plus strict). « Tout refuser » et « Tout accepter » ont le même bouton, rien n'est chargé avant l'accord, refuser ne bloque rien, le choix est gardé 6 mois et modifiable par « Gérer les cookies ». Le signal Global Privacy Control vaut refus. **Inactif tant que `PROVIDER` vaut `null`.**
- `pause.js` : une vraie annonce porte la mention « Publicité » et le nom de l'annonceur (`by`). Une régie s'affiche dans un cadre isolé d'une autre origine, qui ne peut pas lire la page.

## Annonce directe, sans cookie (le plus simple)
Dans `ADS` de `pause.js` : `title`, `text`, `cta`, `url`, `by`, et `img` (image placée dans le dépôt). Aucun choix de cookies à demander. Adapter aussi `note` et les textes qui disent que les annonces sont fictives.

## Régie avec cookies
1. Renseigner `PROVIDER` dans `choice.js`.
2. Ajouter `frame-src https://hote-de-la-regie` à la CSP de `index.html`.
3. Nommer la régie dans « Publicité et cookies » (FR, EN, DE).

**AdSense** : ce module ne suffit pas. Google exige un outil de consentement certifié (TCF) pour les annonces personnalisées dans l'EEE, au Royaume-Uni et en Suisse : https://support.google.com/adsense/answer/13554116

## À régler avant la première vraie annonce
- **Éditeur** : avec des revenus publicitaires, l'éditeur n'est plus un simple particulier. Mentions légales à compléter (nom, adresse, téléphone, numéro d'entreprise).
- **Hébergement** : GitHub Pages n'est pas prévu pour une activité commerciale : https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits
- **Annonceurs crypto** : en France, publicité réservée aux prestataires agréés (art. L222-16-1 et L222-16-2 du code de la consommation). Au Royaume-Uni, promotion encadrée par la FCA. Vérifier l'agrément avant d'accepter.

## Par pays
| Pays | Cookies publicitaires |
|---|---|
| France, Allemagne | accord préalable |
| Royaume-Uni | accord préalable (la publicité reste hors des exceptions de 2026) |
| Canada | accord préalable au Québec (loi 25) |
| États-Unis | plutôt un droit d'opposition, selon l'État et la taille |
| Australie | non confirmé |
