# Dossier de conception — Logiciel de caisse épicerie

## 1. Analyse du besoin

### Fonctionnalités principales

| Fonctionnalité                   | Description                                                          |
| -------------------------------- | -------------------------------------------------------------------- |
| Gestion du catalogue             | Ajouter, modifier, archiver des produits avec prix, stock, image     |
| Enrichissement via OpenFoodFacts | Scan code-barres → récupération automatique des infos produit        |
| Saisie manuelle                  | Si produit introuvable sur OpenFoodFacts → saisie complète à la main |
| Encaissement                     | Composer une note, gérer les quantités, valider la vente             |
| Historique des ventes            | Consulter par jour / semaine / mois / ticket précis                  |
| Export comptable                 | Exporter les données en CSV et PDF                                   |
| Bilingue FR/EN                   | L'app se souvient de la langue choisie                               |
| Thème clair / sombre             | L'app se souvient du thème choisi                                    |
| Notifications                    | Alertes sur les actions importantes                                  |
| Mode hors-ligne                  | L'app fonctionne sans connexion internet                             |
| Installeur                       | Distribution via un vrai installeur (pas un terminal)                |

### Cas limites identifiés

| Cas                                   | Comportement attendu                              |
| ------------------------------------- | ------------------------------------------------- |
| Prix négatif ou nul                   | Bloquer la saisie et afficher un message d'erreur |
| Quantité négative                     | Bloquer la saisie et expliquer pourquoi           |
| Rupture de stock                      | Empêcher la vente ou avertir la gérante           |
| Produit introuvable sur OpenFoodFacts | Permettre la saisie manuelle complète             |
| Infos OpenFoodFacts incomplètes       | Permettre de corriger ou compléter manuellement   |
| Export PDF en mode hors-ligne         | Garder les données localement, retenter plus tard |
| Perte de connexion pendant une vente  | La vente continue et est sauvegardée localement   |

---

## 2. Modèle de données

### Produit

```json
{
  "id": "uuid",
  "nom": "string",
  "prix": "number",
  "quantite": "number",
  "image": "string (chemin local)",
  "codeBarre": "string",
  "description": "string",
  "unite": "string (pièce / kg / litre)",
  "categorie": "string",
  "marque": "string",
  "dateAjout": "datetime",
  "statut": "actif | archivé | rupture",
  "source": "openFoodFacts | manuel"
}
```

### Vente

```json
{
  "id": "uuid",
  "date": "datetime",
  "total": "number",
  "modePaiement": "cash | carte | autre",
  "statut": "finalisée | annulée | en attente",
  "remise": "number",
  "tva": "number",
  "commentaire": "string"
}
```

### LigneVente

```json
{
  "id": "uuid",
  "venteId": "uuid",
  "produitId": "uuid",
  "quantite": "number",
  "prixUnitaire": "number",
  "totalLigne": "number",
  "nomProduit": "string (snapshot au moment de la vente)"
}
```

### Paramètres

```json
{
  "langue": "fr | en",
  "theme": "clair | sombre",
  "devise": "string (€, $...)",
  "notifications": "boolean",
  "impressionParDefaut": "string",
  "autosaveVente": "boolean"
}
```

---

## 3. Architecture

### Structure des fichiers

```
caisse-app/
├── package.json
├── src/
│   ├── main.js                  # Main process
│   ├── preload.js               # Pont sécurisé
│   ├── services/
│   │   ├── produits.js          # Logique métier produits
│   │   ├── ventes.js            # Logique métier ventes
│   │   ├── openFoodFacts.js     # Appel API externe
│   │   ├── export.js            # Export CSV / PDF
│   │   └── parametres.js        # Gestion des paramètres
│   ├── database/
│   │   └── db.js                # Connexion SQLite
│   └── renderer/
│       ├── index.html
│       ├── app.js
│       └── style.css
├── assets/
├── tests/
└── CONCEPTION.md
```

### Canaux IPC

| Canal                  | Sens            | Description                         |
| ---------------------- | --------------- | ----------------------------------- |
| `get-produits`         | Renderer → Main | Lister tous les produits            |
| `ajouter-produit`      | Renderer → Main | Ajouter un produit                  |
| `modifier-produit`     | Renderer → Main | Modifier un produit                 |
| `supprimer-produit`    | Renderer → Main | Archiver un produit                 |
| `search-openfoodfacts` | Renderer → Main | Chercher un produit par code-barres |
| `get-ventes`           | Renderer → Main | Lister les ventes                   |
| `creer-vente`          | Renderer → Main | Enregistrer une vente               |
| `export-csv`           | Renderer → Main | Exporter en CSV                     |
| `export-pdf`           | Renderer → Main | Exporter en PDF                     |
| `get-parametres`       | Renderer → Main | Lire les paramètres                 |
| `set-parametres`       | Renderer → Main | Sauvegarder les paramètres          |
| `notification`         | Main → Renderer | Pousser une notification            |

---

## 4. Choix techniques justifiés

| Choix                             | Justification                                                             |
| --------------------------------- | ------------------------------------------------------------------------- |
| **SQLite** (via `better-sqlite3`) | Base de données locale, fonctionne hors-ligne, pas de serveur à installer |
| **OpenFoodFacts API**             | Gratuite, publique, enrichit le catalogue automatiquement via code-barres |
| **electron-builder**              | Génère un vrai installeur (.exe, .dmg) sans terminal                      |
| **i18next**                       | Gestion de la traduction FR/EN, se souvient du choix                      |
| **pdfkit**                        | Génération de PDF côté Main, sans dépendance externe                      |
| **contextIsolation + IPC**        | Sécurité : la page n'a jamais accès à Node.js directement                 |

---

## 5. Étapes de développement

| Étape       | Contenu                                              |
| ----------- | ---------------------------------------------------- |
| **Étape 1** | Squelette Electron, fenêtre, preload, SQLite branché |
| **Étape 2** | CRUD produits complet + recherche OpenFoodFacts      |
| **Étape 3** | Module encaissement (composer note, valider vente)   |
| **Étape 4** | Historique des ventes + filtres                      |
| **Étape 5** | Export CSV et PDF                                    |
| **Étape 6** | Traduction FR/EN + thème clair/sombre                |
| **Étape 7** | Notifications + mode hors-ligne                      |
| **Étape 8** | Installeur + README + tests                          |
