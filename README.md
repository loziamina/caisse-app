# Caisse Épicerie

Application desktop de gestion de caisse pour une épicerie de quartier.
Développée avec Electron.js.

## Fonctionnalités

- Gestion du catalogue produits (ajout, modification, suppression)
- Enrichissement automatique via OpenFoodFacts (scan code-barres)
- Encaissement client (ticket, quantités, remise, mode de paiement)
- Historique des ventes (filtres par jour/semaine/mois)
- Export CSV et PDF pour le comptable
- Bilingue FR/EN
- Thème clair/sombre
- Notifications système
- Données persistantes en local (SQLite)
- Fonctionne hors-ligne

## Installation

### Prérequis

- Node.js v21+
- npm

### Lancer en développement

```bash
npm install
npm start
```

## Captures d'écran

### Page Caisse

![Caisse](assets/capture-caisse.png)

### Page Catalogue

![Catalogue](assets/capture-catalogue.png)

### Page Ventes

![Ventes](assets/capture-ventes.png)

## Architecture

```
caisse-app/
├── src/
│   ├── main.js          # Main process
│   ├── preload.js       # Pont sécurisé IPC
│   ├── services/        # Logique métier
│   ├── database/        # SQLite
│   └── renderer/        # Interface (HTML/CSS/JS)
├── tests/               # Tests unitaires
└── README.md
```

## Technologies

- Electron 28
- sql.js (SQLite)
- pdfkit (export PDF)
- OpenFoodFacts API
