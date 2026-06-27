const { getDb, sauvegarder: sauvegarderDb } = require('../database/db');

// Valeurs par défaut des paramètres
const DEFAUTS = {
  langue: 'fr',
  theme: 'clair',
  devise: '€',
  notifications: 'true',
  autosaveVente: 'true'
};

// Lire tous les paramètres
async function lire() {
  const db = await getDb();
  const result = db.exec('SELECT cle, valeur FROM parametres');

  if (result.length === 0) return DEFAUTS;

  const params = { ...DEFAUTS };
  result[0].values.forEach(([cle, valeur]) => {
    params[cle] = valeur;
  });

  return params;
}

// Sauvegarder un ou plusieurs paramètres
async function sauvegarder(params) {
  const db = await getDb();

  Object.entries(params).forEach(([cle, valeur]) => {
    db.run(
      'INSERT OR REPLACE INTO parametres (cle, valeur) VALUES (?, ?)',
      [cle, String(valeur)]
    );
  });

  sauvegarderDb(); // sauvegarde la BDD sur le disque
  return lire();
}

module.exports = { lire, sauvegarder };