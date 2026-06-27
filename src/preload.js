const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('caisseAPI', {

  // ── PRODUITS ──
  listerProduits: () => ipcRenderer.invoke('get-produits'),
  ajouterProduit: (produit) => ipcRenderer.invoke('ajouter-produit', produit),
  modifierProduit: (produit) => ipcRenderer.invoke('modifier-produit', produit),
  supprimerProduit: (id) => ipcRenderer.invoke('supprimer-produit', id),
  rechercherCodeBarre: (codeBarre) => ipcRenderer.invoke('search-openfoodfacts', codeBarre),

  // ── VENTES ──
  listerVentes: () => ipcRenderer.invoke('get-ventes'),
  creerVente: (vente) => ipcRenderer.invoke('creer-vente', vente),

  // ── EXPORT ──
  exporterCSV: () => ipcRenderer.invoke('export-csv'),
  exporterPDF: () => ipcRenderer.invoke('export-pdf'),

  // ── NOTIFICATIONS ──
  notifier: (titre, message) => ipcRenderer.invoke('notification', { titre, message }),

  // ── PARAMETRES ──
  getParametres: () => ipcRenderer.invoke('get-parametres'),
  setParametres: (params) => ipcRenderer.invoke('set-parametres', params),

});