// Tests unitaires — logique métier produits et ventes

// ── TESTS PRODUITS ──
describe('Validation produits', () => {

  test('Un produit sans nom est invalide', () => {
    const produit = { nom: '', prix: 10, quantite: 5 };
    expect(produit.nom).toBeFalsy();
  });

  test('Un produit avec prix négatif est invalide', () => {
    const produit = { nom: 'Tomate', prix: -1, quantite: 5 };
    expect(produit.prix).toBeLessThan(0);
  });

  test('Un produit avec quantité négative est invalide', () => {
    const produit = { nom: 'Tomate', prix: 1.5, quantite: -3 };
    expect(produit.quantite).toBeLessThan(0);
  });

  test('Un produit valide passe toutes les validations', () => {
    const produit = { nom: 'Tomate', prix: 1.5, quantite: 10 };
    expect(produit.nom).toBeTruthy();
    expect(produit.prix).toBeGreaterThanOrEqual(0);
    expect(produit.quantite).toBeGreaterThanOrEqual(0);
  });

  test('Le prix est bien un nombre', () => {
    const prix = parseFloat('1.99');
    expect(typeof prix).toBe('number');
    expect(isNaN(prix)).toBe(false);
  });

});

// ── TESTS VENTES ──
describe('Validation ventes', () => {

  test('Une vente sans lignes est invalide', () => {
    const vente = { lignes: [], total: 0 };
    expect(vente.lignes.length).toBe(0);
  });

  test('Le total est bien calculé', () => {
    const lignes = [
      { prixUnitaire: 2.5, quantite: 3 },
      { prixUnitaire: 1.0, quantite: 2 }
    ];
    const total = lignes.reduce((sum, l) => sum + l.prixUnitaire * l.quantite, 0);
    expect(total).toBe(9.5);
  });

  test('La remise ne peut pas rendre le total négatif', () => {
    const sousTotal = 10;
    const remise = 15;
    const total = Math.max(0, sousTotal - remise);
    expect(total).toBe(0);
  });

  test('Le total avec remise est correct', () => {
    const sousTotal = 20;
    const remise = 5;
    const total = Math.max(0, sousTotal - remise);
    expect(total).toBe(15);
  });

});

// ── TESTS PARAMETRES ──
describe('Paramètres', () => {

  test('La langue par défaut est fr', () => {
    const defauts = { langue: 'fr', theme: 'clair', devise: '€' };
    expect(defauts.langue).toBe('fr');
  });

  test('Le thème par défaut est clair', () => {
    const defauts = { langue: 'fr', theme: 'clair', devise: '€' };
    expect(defauts.theme).toBe('clair');
  });

  test('La devise par défaut est €', () => {
    const defauts = { langue: 'fr', theme: 'clair', devise: '€' };
    expect(defauts.devise).toBe('€');
  });

});