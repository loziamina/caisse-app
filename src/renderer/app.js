// ── ÉTAT GLOBAL ──
let produits = [];
let ticket = [];
let produitEnEdition = null;
let params = { langue: 'fr', theme: 'clair', devise: '€' };

// ── TRADUCTIONS ──
const i18n = {
  fr: {
    caisse: '🧾 Caisse', catalogue: '📦 Catalogue',
    ventes: '📊 Ventes', parametres: '⚙️ Paramètres',
    produits: 'Produits', ticketEnCours: 'Ticket en cours',
    validerVente: '✅ Valider la vente', annuler: '🗑️ Annuler',
    catalogueProduits: 'Catalogue produits', ajouterProduit: '+ Ajouter un produit',
    sauvegarder: '💾 Sauvegarder', rechercher: '🔍 Rechercher',
    historiqueVentes: 'Historique des ventes', parametresTitle: 'Paramètres',
    langue: 'Langue', theme: 'Thème', devise: 'Devise',
    totalLabel: 'Total', remise: 'Remise',
    searchProduit: 'Rechercher un produit...',
    searchCatalogue: 'Rechercher dans le catalogue...',
    venteValidee: '✅ Vente enregistrée !',
    ticketVide: 'Le ticket est vide !',
    champsObligatoires: 'Nom et prix sont obligatoires !',
    produitAjoute: '✅ Produit ajouté !',
    produitModifie: '✅ Produit modifié !',
    confirmSupprimer: 'Supprimer ce produit ?',
    horsLigne: '⚠️ Hors-ligne — saisie manuelle',
    produitTrouve: '✅ Produit trouvé !',
    produitIntrouvable: '❌ Produit introuvable — saisie manuelle',
    aujourdhui: "Aujourd'hui", semaine: 'Cette semaine',
    mois: 'Ce mois', tout: 'Tout',
    chiffreAffaires: 'CA :',
  },
  en: {
    caisse: '🧾 Checkout', catalogue: '📦 Catalogue',
    ventes: '📊 Sales', parametres: '⚙️ Settings',
    produits: 'Products', ticketEnCours: 'Current ticket',
    validerVente: '✅ Validate sale', annuler: '🗑️ Cancel',
    catalogueProduits: 'Product catalogue', ajouterProduit: '+ Add product',
    sauvegarder: '💾 Save', rechercher: '🔍 Search',
    historiqueVentes: 'Sales history', parametresTitle: 'Settings',
    langue: 'Language', theme: 'Theme', devise: 'Currency',
    totalLabel: 'Total', remise: 'Discount',
    searchProduit: 'Search a product...',
    searchCatalogue: 'Search in catalogue...',
    venteValidee: '✅ Sale recorded!',
    ticketVide: 'The ticket is empty!',
    champsObligatoires: 'Name and price are required!',
    produitAjoute: '✅ Product added!',
    produitModifie: '✅ Product modified!',
    confirmSupprimer: 'Delete this product?',
    horsLigne: '⚠️ Offline — manual entry',
    produitTrouve: '✅ Product found!',
    produitIntrouvable: '❌ Product not found — manual entry',
    aujourdhui: 'Today', semaine: 'This week',
    mois: 'This month', tout: 'All',
    chiffreAffaires: 'Revenue:',
  }
};

function t(cle) {
  return i18n[params.langue]?.[cle] || cle;
}

// ── NAVIGATION ──
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`page-${btn.dataset.page}`).classList.add('active');
    if (btn.dataset.page === 'ventes') afficherVentes();
  });
});

// ── TRADUCTIONS ──
function appliquerTraductions() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const page = btn.dataset.page;
    if (page === 'caisse') btn.textContent = t('caisse');
    if (page === 'catalogue') btn.textContent = t('catalogue');
    if (page === 'ventes') btn.textContent = t('ventes');
    if (page === 'parametres') btn.textContent = t('parametres');
  });
  document.getElementById('titre-catalogue').textContent = t('produits');
  document.getElementById('titre-ticket').textContent = t('ticketEnCours');
  document.getElementById('btn-valider-vente').textContent = t('validerVente');
  document.getElementById('btn-annuler-ticket').textContent = t('annuler');
  document.getElementById('titre-catalogue-page').textContent = t('catalogueProduits');
  document.getElementById('btn-nouveau-produit').textContent = t('ajouterProduit');
  document.getElementById('titre-ventes').textContent = t('historiqueVentes');
  document.getElementById('titre-parametres').textContent = t('parametresTitle');
  document.getElementById('label-langue').textContent = t('langue');
  document.getElementById('label-theme').textContent = t('theme');
  document.getElementById('label-devise').textContent = t('devise');
  document.getElementById('label-remise').textContent = t('remise');
  document.getElementById('label-total').textContent = t('totalLabel');
  document.getElementById('search-caisse').placeholder = t('searchProduit');
  document.getElementById('search-catalogue').placeholder = t('searchCatalogue');
  document.getElementById('btn-sauvegarder-params').textContent = t('sauvegarder');
}

// ── THEME ──
function appliquerTheme() {
  document.body.classList.toggle('sombre', params.theme === 'sombre');
}

// ── PAGE CAISSE ──
function afficherGrilleProduits(liste) {
  const grille = document.getElementById('grille-produits');
  const search = document.getElementById('search-caisse').value.toLowerCase();
  const filtres = liste.filter(p =>
    p.nom.toLowerCase().includes(search) ||
    (p.marque || '').toLowerCase().includes(search)
  );
  grille.innerHTML = '';
  filtres.forEach(p => {
    const card = document.createElement('div');
    card.className = 'produit-card';
    card.innerHTML = `
      <div class="card-nom">${p.nom}</div>
      <div class="card-prix">${parseFloat(p.prix).toFixed(2)} ${params.devise}</div>
      <div class="card-stock">Stock: ${p.quantite}</div>
    `;
    card.addEventListener('click', () => ajouterAuTicket(p));
    grille.appendChild(card);
  });
}

document.getElementById('search-caisse').addEventListener('input', () => {
  afficherGrilleProduits(produits);
});

function ajouterAuTicket(produit) {
  if (produit.quantite <= 0) {
    alert(`Stock insuffisant pour ${produit.nom}`);
    return;
  }
  const existant = ticket.find(l => l.produitId === produit.id);
  if (existant) {
    existant.quantite++;
  } else {
    ticket.push({
      produitId: produit.id,
      nomProduit: produit.nom,
      prixUnitaire: parseFloat(produit.prix),
      quantite: 1
    });
  }
  afficherTicket();
}

function afficherTicket() {
  const liste = document.getElementById('liste-ticket');
  liste.innerHTML = '';
  ticket.forEach((ligne, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="ligne-nom">${ligne.nomProduit}</span>
      <span class="ligne-qte">
        <button onclick="changerQte(${index}, -1)">−</button>
        ${ligne.quantite}
        <button onclick="changerQte(${index}, 1)">+</button>
      </span>
      <span class="ligne-prix">
        ${(ligne.prixUnitaire * ligne.quantite).toFixed(2)} ${params.devise}
      </span>
      <button class="ligne-suppr" onclick="supprimerDuTicket(${index})">✕</button>
    `;
    liste.appendChild(li);
  });
  calculerTotal();
}

function changerQte(index, delta) {
  ticket[index].quantite += delta;
  if (ticket[index].quantite <= 0) ticket.splice(index, 1);
  afficherTicket();
}

function supprimerDuTicket(index) {
  ticket.splice(index, 1);
  afficherTicket();
}

function calculerTotal() {
  const remise = parseFloat(document.getElementById('input-remise').value) || 0;
  const sousTotal = ticket.reduce((sum, l) => sum + l.prixUnitaire * l.quantite, 0);
  const total = Math.max(0, sousTotal - remise);
  document.getElementById('valeur-total').textContent =
    `${total.toFixed(2)} ${params.devise}`;
}

document.getElementById('input-remise').addEventListener('input', calculerTotal);

document.getElementById('btn-valider-vente').addEventListener('click', async () => {
  if (ticket.length === 0) { alert(t('ticketVide')); return; }
  const remise = parseFloat(document.getElementById('input-remise').value) || 0;
  const total = ticket.reduce((sum, l) => sum + l.prixUnitaire * l.quantite, 0) - remise;
  const vente = {
    total: Math.max(0, total),
    modePaiement: document.getElementById('mode-paiement').value,
    remise,
    lignes: ticket
  };
  try {
    await window.caisseAPI.creerVente(vente);
    window.caisseAPI.notifier('Vente enregistrée ✅', `Total : ${total.toFixed(2)} ${params.devise}`);
    ticket = [];
    document.getElementById('input-remise').value = 0;
    afficherTicket();
    produits = await window.caisseAPI.listerProduits();
    afficherGrilleProduits(produits);
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
});

document.getElementById('btn-annuler-ticket').addEventListener('click', () => {
  ticket = [];
  document.getElementById('input-remise').value = 0;
  afficherTicket();
});

// ── PAGE CATALOGUE ──
function afficherCatalogue(liste) {
  const corps = document.getElementById('corps-catalogue');
  const search = document.getElementById('search-catalogue').value.toLowerCase();
  const filtres = liste.filter(p =>
    p.nom.toLowerCase().includes(search) ||
    (p.marque || '').toLowerCase().includes(search)
  );
  corps.innerHTML = '';
  filtres.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${p.nom}</td>
      <td>${p.marque || '—'}</td>
      <td>${parseFloat(p.prix).toFixed(2)} ${params.devise}</td>
      <td>${p.quantite}</td>
      <td>${p.categorie || '—'}</td>
      <td>
        <span class="badge ${p.source === 'openFoodFacts' ? 'badge-off' : 'badge-manuel'}">
          ${p.source === 'openFoodFacts' ? 'OpenFoodFacts' : 'Manuel'}
        </span>
      </td>
      <td>
        <button class="btn-modifier" data-id="${p.id}">✏️</button>
        <button class="btn-supprimer" data-id="${p.id}">🗑️</button>
      </td>
    `;
    corps.appendChild(tr);
  });

  document.querySelectorAll('.btn-modifier').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = produits.find(x => x.id === btn.dataset.id);
      ouvrirFormulaire(p);
    });
  });

  document.querySelectorAll('.btn-supprimer').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirmSupprimer'))) return;
      produits = await window.caisseAPI.supprimerProduit(btn.dataset.id);
      afficherCatalogue(produits);
      afficherGrilleProduits(produits);
    });
  });
}

document.getElementById('search-catalogue').addEventListener('input', () => {
  afficherCatalogue(produits);
});

function ouvrirFormulaire(produit = null) {
  produitEnEdition = produit;
  const form = document.getElementById('form-produit');
  form.classList.remove('cache');
  document.getElementById('titre-form-produit').textContent =
    produit ? 'Modifier le produit' : 'Nouveau produit';
  document.getElementById('input-nom').value = produit?.nom || '';
  document.getElementById('input-prix').value = produit?.prix || '';
  document.getElementById('input-quantite').value = produit?.quantite || '';
  document.getElementById('input-marque').value = produit?.marque || '';
  document.getElementById('input-categorie').value = produit?.categorie || '';
  document.getElementById('input-description').value = produit?.description || '';
  document.getElementById('input-codebarre').value = produit?.codeBarre || '';
  document.getElementById('input-unite').value = produit?.unite || 'pièce';
}

document.getElementById('btn-nouveau-produit').addEventListener('click', () => {
  ouvrirFormulaire();
});

document.getElementById('btn-annuler-produit').addEventListener('click', () => {
  document.getElementById('form-produit').classList.add('cache');
  produitEnEdition = null;
});

document.getElementById('btn-rechercher-codebarre').addEventListener('click', async () => {
  const codeBarre = document.getElementById('input-codebarre').value.trim();
  if (!codeBarre) return;
  const result = await window.caisseAPI.rechercherCodeBarre(codeBarre);
  if (result.trouve) {
    const p = result.produit;
    document.getElementById('input-nom').value = p.nom;
    document.getElementById('input-marque').value = p.marque;
    document.getElementById('input-description').value = p.description;
    document.getElementById('input-categorie').value = p.categorie;
    alert(t('produitTrouve'));
  } else {
    alert(t('produitIntrouvable') + '\n' + result.message);
  }
});

document.getElementById('btn-sauvegarder-produit').addEventListener('click', async () => {
  const nom = document.getElementById('input-nom').value.trim();
  const prix = parseFloat(document.getElementById('input-prix').value);
  if (!nom || isNaN(prix)) { alert(t('champsObligatoires')); return; }
  if (prix < 0) { alert('Le prix ne peut pas être négatif'); return; }
  const produit = {
    id: produitEnEdition?.id,
    nom,
    prix,
    quantite: parseFloat(document.getElementById('input-quantite').value) || 0,
    marque: document.getElementById('input-marque').value.trim(),
    categorie: document.getElementById('input-categorie').value.trim(),
    description: document.getElementById('input-description').value.trim(),
    codeBarre: document.getElementById('input-codebarre').value.trim(),
    unite: document.getElementById('input-unite').value,
    source: produitEnEdition?.source || 'manuel'
  };
  try {
    if (produitEnEdition) {
      produits = await window.caisseAPI.modifierProduit(produit);
      alert(t('produitModifie'));
    } else {
      produits = await window.caisseAPI.ajouterProduit(produit);
      alert(t('produitAjoute'));
    }
    document.getElementById('form-produit').classList.add('cache');
    produitEnEdition = null;
    afficherCatalogue(produits);
    afficherGrilleProduits(produits);
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
});

// ── PAGE VENTES ──
async function afficherVentes() {
  const ventes = await window.caisseAPI.listerVentes();
  const periode = document.getElementById('filtre-periode').value;
  const maintenant = new Date();
  const filtrees = ventes.filter(v => {
    const date = new Date(v.date);
    if (periode === 'jour') return date.toDateString() === maintenant.toDateString();
    if (periode === 'semaine') {
      const diff = (maintenant - date) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    }
    if (periode === 'mois') return date.getMonth() === maintenant.getMonth();
    return true;
  });
  const ca = filtrees.reduce((sum, v) => sum + v.total, 0);
  document.getElementById('chiffre-affaires').textContent =
    `${t('chiffreAffaires')} ${ca.toFixed(2)} ${params.devise}`;
  const corps = document.getElementById('corps-ventes');
  corps.innerHTML = '';
  filtrees.forEach(v => {
    const tr = document.createElement('tr');
    const date = new Date(v.date).toLocaleString(params.langue === 'fr' ? 'fr-FR' : 'en-GB');
    const nbProduits = v.lignes?.length || 0;
    tr.innerHTML = `
      <td>${date}</td>
      <td>${nbProduits} produit(s)</td>
      <td>${parseFloat(v.total).toFixed(2)} ${params.devise}</td>
      <td>${v.modePaiement}</td>
      <td>${v.statut}</td>
    `;
    corps.appendChild(tr);
  });
}

document.getElementById('filtre-periode').addEventListener('change', afficherVentes);

// ── EXPORT ──
document.getElementById('btn-export-csv').addEventListener('click', async () => {
  const ok = await window.caisseAPI.exporterCSV();
  if (ok) alert('✅ Export CSV réussi !');
});

document.getElementById('btn-export-pdf').addEventListener('click', async () => {
  const ok = await window.caisseAPI.exporterPDF();
  if (ok) alert('✅ Export PDF réussi !');
});

// ── PAGE PARAMETRES ──
document.getElementById('btn-sauvegarder-params').addEventListener('click', async () => {
  const nouveaux = {
    langue: document.getElementById('select-langue').value,
    theme: document.getElementById('select-theme').value,
    devise: document.getElementById('select-devise').value
  };
  params = await window.caisseAPI.setParametres(nouveaux);
  appliquerTheme();
  appliquerTraductions();
  alert(t('sauvegarder') + ' ✅');
});

// ── INITIALISATION ──
window.addEventListener('DOMContentLoaded', async () => {
  params = await window.caisseAPI.getParametres();
  document.getElementById('select-langue').value = params.langue;
  document.getElementById('select-theme').value = params.theme;
  document.getElementById('select-devise').value = params.devise;
  appliquerTheme();
  appliquerTraductions();
  produits = await window.caisseAPI.listerProduits();
  afficherGrilleProduits(produits);
  afficherCatalogue(produits);
});