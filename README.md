# 🎲 La Ludothèque — boardgame-selecter

Application web responsive pour suivre ses parties de jeux de société :
quels jeux on joue le plus, avec qui, et lesquels on risque d'oublier.

## Stack

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4**
- Stockage local du navigateur (localStorage) + export/import JSON de sauvegarde

## Fonctionnalités

- **Jeux** : les 60 jeux du Google Sheet avec leurs images, recherche et filtres
  (nombre de joueurs, durée max), tri « À jouer en priorité » qui reproduit la logique
  du sheet (jamais joués d'abord, puis du moins récemment joué au plus récent),
  et bouton « 🎲 Surprise ! » pour tirer un jeu au sort.
- **Parties** : enregistrement d'une partie (date + joueurs) depuis chaque fiche jeu.
- **Stats** : classement des jeux les plus joués, stats par joueur (avec jeu préféré),
  liste des jeux jamais joués, historique des dernières parties (supprimable).
- **Joueurs** : gestion des partenaires de jeu (ajout, renommage, suppression).
- **Sauvegardes** : export/import JSON dans l'onglet Stats, avec copie de secours
  locale avant chaque import.

## Développement

```bash
npm install
npm run dev      # serveur de dev http://localhost:5173
npm run build    # typecheck + build de production dans dist/
npm run preview  # sert le build de production
npm test         # stockage + mises à jour d'état
```

## Données

- Jeux : `src/data/games.ts` (repris du Google Sheet, ordre = rang dans le sheet).
- Images : `public/images/somy-*.jpg`.
- Joueurs et parties : stockés dans le `localStorage` du navigateur
  (clé `boardgame-selecter:shared-cache:v1`), avec décodage strict avant toute
  modification. L'ancienne clé `boardgame-selecter:v1` est reprise automatiquement
  si le cache est absent.
- Sauvegardes : onglet **Stats → Sauvegarde**. L'import valide tout le fichier,
  conserve les anciens `gameId` et crée une copie locale avant remplacement.

## Sécurité et limites

- Les données vivent dans le navigateur : chaque appareil/navigateur a sa propre
  ludothèque. Le nettoyage du stockage du navigateur efface les données — pensez
  aux exports JSON réguliers.
- Le site est protégé par mot de passe côté serveur (`.htaccess` alwaysdata),
  mais toute personne disposant du mot de passe partage le même accès.

## Déploiement

Le site est hébergé sur [alwaysdata](https://alwaysdata.com) (offre Free, site « Fichiers statiques »
servant `/www/boardgame-selector/`) à l'adresse **https://somy.alwaysdata.net/boardgame-selector/**.

Le déploiement est automatisé via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) :
à chaque push sur `main`, GitHub Actions build le projet (`npm run build`) puis synchronise
`dist/` vers `/www/boardgame-selector/` sur alwaysdata via rsync sur SSH. Le `.htaccess`
du mot de passe est préservé par un `--exclude` lors de la synchronisation.

### Configuration initiale (une seule fois)

1. Créer un compte alwaysdata `somy` (offre Free) et un site
   « Fichiers statiques » sur `/www/boardgame-selector/` avec l'adresse
   `somy.alwaysdata.net/boardgame-selector`.
2. Générer une clé SSH dédiée au déploiement :
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/alwaysdata_selector_deploy -N ""
   ```
3. Ajouter la clé **publique** (`~/.ssh/alwaysdata_selector_deploy.pub`) dans l'admin alwaysdata :
   **Remote access > SSH > Add**.
4. Ajouter la clé **privée** (contenu complet de `~/.ssh/alwaysdata_selector_deploy`) comme secret
   `ALWAYSDATA_SSH_KEY` dans GitHub : **Settings > Secrets and variables > Actions > New repository secret**.
5. Protéger le site par mot de passe : créer `.htaccess` et `.htpasswd` dans `/www/`
   (voir « Mot de passe » ci-dessous).

### Mot de passe

Sur le serveur, dans `/www/boardgame-selector/` (via SSH ou l'éditeur de fichiers alwaysdata) :

- `.htaccess` :
  ```apache
  AuthType Basic
  AuthName "La Ludothèque"
  AuthUserFile /home/somy/www/boardgame-selector/.htpasswd
  Require valid-user
  ```
- `.htpasswd` : générer le hash localement puis le copier :
  ```bash
  printf 'ludo:%s\n' "$(openssl passwd -apr1 'MOT_DE_PASSE')"
  ```
