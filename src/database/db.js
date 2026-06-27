const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

let db = null;
const DB_PATH = path.join(__dirname, '../../data/caisse.db');

async function getDb() {
  if (db) return db;

  // Crée le dossier data/ si nécessaire
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const SQL = await initSqlJs();

  // Charge la BDD existante ou en crée une nouvelle
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Crée les tables si elles n'existent pas
  db.run(`
    CREATE TABLE IF NOT EXISTS produits (
      id TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      prix REAL NOT NULL,
      quantite REAL DEFAULT 0,
      image TEXT,
      codeBarre TEXT,
      description TEXT,
      unite TEXT DEFAULT 'pièce',
      categorie TEXT,
      marque TEXT,
      dateAjout TEXT,
      statut TEXT DEFAULT 'actif',
      source TEXT DEFAULT 'manuel'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS ventes (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      modePaiement TEXT DEFAULT 'cash',
      statut TEXT DEFAULT 'finalisée',
      remise REAL DEFAULT 0,
      commentaire TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS lignes_vente (
      id TEXT PRIMARY KEY,
      venteId TEXT NOT NULL,
      produitId TEXT NOT NULL,
      quantite REAL NOT NULL,
      prixUnitaire REAL NOT NULL,
      totalLigne REAL NOT NULL,
      nomProduit TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS parametres (
      cle TEXT PRIMARY KEY,
      valeur TEXT NOT NULL
    )
  `);

  sauvegarder();
  return db;
}

// Sauvegarde la BDD sur le disque
function sauvegarder() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

module.exports = { getDb, sauvegarder };