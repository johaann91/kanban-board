# Tableau — Kanban (React + Node)

Tableau Kanban avec colonnes personnalisables et design façon apple.com
(police système, cartes arrondies, blancs/gris épurés). Pas de compte
utilisateur : un seul tableau, partagé, stocké côté serveur dans un
fichier JSON.

## Structure

```
kanban-board/
├── client/     → application React (Vite)
├── server/     → API Node/Express (colonnes, cartes)
```

## Fonctionnalités

- **Colonnes personnalisables** : renommage en un clic, ajout, suppression
  (avec confirmation si elle contient des cartes). Trois colonnes par
  défaut : À faire / En cours / Terminé.
- **Cartes** : titre, description, label coloré (couleur déterminée
  automatiquement à partir du texte du label), date d'échéance avec
  surlignage si en retard.
- **Déplacement des cartes** : glisser-déposer natif d'une colonne à
  l'autre, ou sélecteur "Déplacer vers" dans la fiche détaillée de la
  carte (accessible, fonctionne aussi sans souris).
- Fiche carte en modale : édition complète, suppression.

## Lancer le projet en local

Deux terminaux : un pour le serveur, un pour le client.

### 1. Le serveur

```bash
cd server
npm install
npm start
```

Écoute sur `http://localhost:5000`. Le tableau est persisté dans
`server/data/board.json`.

### 2. Le client

```bash
cd client
npm install
npm run dev
```

Le site est accessible sur `http://localhost:5173`. Il appelle l'API sur
`http://localhost:5000` par défaut — modifiable via `client/.env` (voir
`client/.env.example`).

## Build de production

```bash
cd client
npm run build
```

## API

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/board` | Colonnes triées, chacune avec ses cartes triées |
| POST | `/api/columns` | Créer une colonne `{ name }` |
| PUT | `/api/columns/:id` | Renommer une colonne |
| DELETE | `/api/columns/:id` | Supprimer une colonne et ses cartes |
| PUT | `/api/columns-order` | Réordonner les colonnes `{ orderedIds }` |
| POST | `/api/cards` | Créer une carte `{ columnId, title, description?, label?, dueDate? }` |
| PUT | `/api/cards/:id` | Modifier une carte |
| DELETE | `/api/cards/:id` | Supprimer une carte |
| PUT | `/api/cards/:id/move` | Déplacer une carte `{ columnId, position }` |

Toutes les routes de modification renvoient l'état complet du tableau
(`{ columns: [...] }`), ce qui simplifie la synchronisation côté client.

## Personnaliser le design

Les couleurs vivent dans `client/src/index.css`. La palette des labels
colorés est dans `client/src/utils.js` (`LABEL_PALETTE`).
# kanban-board
