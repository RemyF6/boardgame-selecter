# 🎲 La Ludothèque — boardgame-selecter

Application web responsive pour suivre ses parties de jeux de société :
quels jeux on joue le plus, avec qui, et lesquels on risque d'oublier.

## Stack

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4**
- Persistance **localStorage** (aucun backend) + export/import JSON de secours

## Fonctionnalités

- **Jeux** : les 60 jeux du Google Sheet avec leurs images, recherche et filtres
  (nombre de joueurs, durée max), tri « À jouer en priorité » qui reproduit la logique
  du sheet (jamais joués d'abord, puis du moins récemment joué au plus récent),
  et bouton « 🎲 Surprise ! » pour tirer un jeu au sort.
- **Parties** : enregistrement d'une partie (date + joueurs) depuis chaque fiche jeu.
- **Stats** : classement des jeux les plus joués, stats par joueur (avec jeu préféré),
  liste des jeux jamais joués, historique des dernières parties (supprimable).
- **Joueurs** : gestion des partenaires de jeu (ajout, renommage, suppression).

## Développement

```bash
npm install
npm run dev      # serveur de dev http://localhost:5173
npm run build    # typecheck + build de production dans dist/
npm run preview  # sert le build de production
```

## Données

- Jeux : `src/data/games.ts` (repris du Google Sheet, ordre = rang dans le sheet)
- Images : `public/images/somy-*.jpg`
- Sauvegardes : onglet **Stats → Sauvegarde** (export/import JSON)
