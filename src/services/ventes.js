const { getDb, sauvegarder } = require('../database/db');

// Génère un id unique
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Retourne toutes les ventes avec leurs lignes
async function lister() {
  const db = await getDb();

  // On récupère toutes les ventes
  const resultVentes = db.exec('SELECT * FROM ventes ORDER BY date DESC');
  if (resultVentes.length === 0) return [];

  const { columns, values } = resultVentes[0];
  const ventes = values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );

  // Pour chaque vente on récupère ses lignes
  return ventes.map(vente => {
    const resultLignes = db.exec(
      'SELECT * FROM lignes_vente WHERE venteId = ?',
      [vente.id]
    );
    const lignes = resultLignes.length > 0
      ? resultLignes[0].values.map(row =>
          Object.fromEntries(resultLignes[0].columns.map((col, i) => [col, row[i]]))
        )
      : [];
    return { ...vente, lignes };
  });
}

// Crée une vente avec ses lignes et met à jour le stock
async function creer(vente) {
  // Validation
  if (!vente.lignes || vente.lignes.length === 0) {
    throw new Error('La vente doit contenir au moins un produit');
  }
  if (vente.total < 0) {
    throw new Error('Le total ne peut pas être négatif');
  }

  const db = await getDb();
  const id = genId();

  // Insère la vente
  db.run(
    `INSERT INTO ventes (id, date, total, modePaiement, statut, remise, commentaire)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      new Date().toISOString(),
      vente.total,
      vente.modePaiement || 'cash',
      'finalisée',
      vente.remise || 0,
      vente.commentaire || null
    ]
  );

  // Insère chaque ligne et met à jour le stock
  vente.lignes.forEach(ligne => {
    const ligneId = genId();

    db.run(
      `INSERT INTO lignes_vente (id, venteId, produitId, quantite, prixUnitaire, totalLigne, nomProduit)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        ligneId,
        id,
        ligne.produitId,
        ligne.quantite,
        ligne.prixUnitaire,
        ligne.quantite * ligne.prixUnitaire,
        ligne.nomProduit
      ]
    );

    // Met à jour le stock du produit
    db.run(
      'UPDATE produits SET quantite = quantite - ? WHERE id = ?',
      [ligne.quantite, ligne.produitId]
    );
  });

  sauvegarder();
  return lister();
}

module.exports = { lister, creer };