// Service qui interroge l'API OpenFoodFacts
// pour récupérer les infos d'un produit via son code-barres

async function chercher(codeBarre) {
  // Validation du code-barres
  if (!codeBarre || codeBarre.trim() === '') {
    throw new Error('Code-barres vide');
  }

  try {
    // On appelle l'API OpenFoodFacts
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${codeBarre}.json`
    );

    // Si pas de connexion ou erreur réseau
    if (!response.ok) {
      return { trouve: false, message: 'Erreur réseau — vérifiez votre connexion' };
    }

    const data = await response.json();

    // Produit introuvable sur OpenFoodFacts
    if (data.status === 0) {
      return { trouve: false, message: 'Produit introuvable — saisie manuelle requise' };
    }

    const p = data.product;

    // On retourne les infos utiles du produit
    return {
      trouve: true,
      produit: {
        nom: p.product_name_fr || p.product_name || '',
        marque: p.brands || '',
        description: p.generic_name_fr || p.generic_name || '',
        categorie: p.categories || '',
        image: p.image_url || null,
        codeBarre: codeBarre,
        unite: 'pièce',
        source: 'openFoodFacts',
        // Prix non fourni par OpenFoodFacts → à saisir manuellement
        prix: 0,
        quantite: 0
      }
    };

  } catch (err) {
    // Mode hors-ligne ou erreur réseau
    return {
      trouve: false,
      message: 'Hors-ligne — saisie manuelle requise'
    };
  }
}

module.exports = { chercher };