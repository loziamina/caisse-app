const { getDb, sauvegarder } = require('../database/db');
const { v4: uuidv4 } = require('crypto');

// Génère un id unique
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Retourne tous les produits actifs
async function lister() {
  const db = await getDb();
  const result = db.exec("SELECT * FROM produits WHERE statut != 'archivé'");
  if (result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );
}

// Ajoute un produit et retourne la liste à jour
async function ajouter(produit) {
  // Validation
  if (!produit.nom) throw new Error('Le nom est obligatoire');
  if (produit.prix < 0) throw new Error('Le prix ne peut pas être négatif');
  if (produit.quantite < 0) throw new Error('La quantité ne peut pas être négative');

  const db = await getDb();
  const id = genId();

  db.run(
    `INSERT INTO produits 
     (id, nom, prix, quantite, image, codeBarre, description, unite, categorie, marque, dateAjout, statut, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      produit.nom,
      produit.prix || 0,
      produit.quantite || 0,
      produit.image || null,
      produit.codeBarre || null,
      produit.description || null,
      produit.unite || 'pièce',
      produit.categorie || null,
      produit.marque || null,
      new Date().toISOString(),
      'actif',
      produit.source || 'manuel'
    ]
  );

  sauvegarder();
  return lister();
}

// Modifie un produit et retourne la liste à jour
async function modifier(produit) {
  if (!produit.id) throw new Error('ID manquant');
  if (produit.prix < 0) throw new Error('Le prix ne peut pas être négatif');
  if (produit.quantite < 0) throw new Error('La quantité ne peut pas être négative');

  const db = await getDb();

  db.run(
    `UPDATE produits SET
     nom=?, prix=?, quantite=?, image=?, codeBarre=?,
     description=?, unite=?, categorie=?, marque=?, statut=?
     WHERE id=?`,
    [
      produit.nom,
      produit.prix,
      produit.quantite,
      produit.image || null,
      produit.codeBarre || null,
      produit.description || null,
      produit.unite || 'pièce',
      produit.categorie || null,
      produit.marque || null,
      produit.statut || 'actif',
      produit.id
    ]
  );

  sauvegarder();
  return lister();
}

// Archive un produit (suppression douce)
async function supprimer(id) {
  const db = await getDb();
  db.run("UPDATE produits SET statut='archivé' WHERE id=?", [id]);
  sauvegarder();
  return lister();
}

module.exports = { lister, ajouter, modifier, supprimer };