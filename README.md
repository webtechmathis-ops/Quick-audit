# Audit SEO/GEO express

Outil statique : `index.html`, `app.js`, `bm.js`. Aucun serveur, aucune base de données, aucun build. L'analyse du crawl et des logs se fait dans le navigateur de l'utilisateur.

## Mettre en ligne sur Vercel

### Option A : GitHub + Vercel (recommandée)

1. Crée un dépôt GitHub (privé ou public) et pousse ces fichiers à la racine.
2. Sur vercel.com : Add New, Project, puis importe le dépôt.
3. Framework Preset : Other. Laisse Build Command et Output Directory vides.
4. Deploy. Chaque push sur la branche principale redéploie.

### Option B : en ligne de commande

Depuis ce dossier :

```
npx vercel        # déploiement de prévisualisation
npx vercel --prod # mise en production
```

## Fichiers

- `vercel.json` : en-têtes de sécurité (CSP stricte : scripts limités au site et à cdnjs, aucune requête sortante, pas d'intégration en iframe).
- Le bouton « Synthèse client par Claude » n'apparaît pas hors de claude.ai : il dépend de Claude. Tout le reste fonctionne.

## Indexation

La page est indexable par défaut. Pour la garder privée aux moteurs, ajoute dans `<head>` de `index.html` :

```
<meta name="robots" content="noindex">
```

## Limites connues

- Le favori (bookmarklet) crawle depuis le navigateur sur le site ouvert : même domaine uniquement.
- Les logs sont lus en local : fichiers Apache / Nginx (combined), JSON par ligne, .gz.
- Googlebot est identifié par son user-agent ; les IP hors 66.249.* sont mises à part comme « à vérifier ».
