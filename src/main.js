const { app, BrowserWindow, ipcMain, dialog, Notification } = require('electron');
const path = require('path');
const exportService = require('./services/export');
const produits = require('./services/produits');
const ventes = require('./services/ventes');
const openFoodFacts = require('./services/openFoodFacts');
const parametres = require('./services/parametres');
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.openDevTools();
}

app.whenReady().then(async () => {

  // ── HANDLERS PRODUITS ──
  ipcMain.handle('get-produits', async () => {
    return await produits.lister();
  });

  ipcMain.handle('ajouter-produit', async (e, produit) => {
    return await produits.ajouter(produit);
  });

  ipcMain.handle('modifier-produit', async (e, produit) => {
    return await produits.modifier(produit);
  });

  ipcMain.handle('supprimer-produit', async (e, id) => {
    return await produits.supprimer(id);
  });

  ipcMain.handle('search-openfoodfacts', async (e, codeBarre) => {
    return await openFoodFacts.chercher(codeBarre);
  });

  // ── HANDLERS VENTES ──
  ipcMain.handle('get-ventes', async () => {
    return await ventes.lister();
  });
  // ── HANDLER NOTIFICATION ──
  ipcMain.handle('notification', (e, { titre, message }) => {
    new Notification({
      title: titre,
      body: message
    }).show();
  });

  ipcMain.handle('creer-vente', async (e, vente) => {
    return await ventes.creer(vente);
  });

  // ── HANDLERS PARAMETRES ──
  ipcMain.handle('get-parametres', async () => {
    return await parametres.lire();
  });

  ipcMain.handle('set-parametres', async (e, params) => {
    return await parametres.sauvegarder(params);
  });

  // ── HANDLERS EXPORT ──
  ipcMain.handle('export-csv', async () => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Exporter en CSV',
      defaultPath: `ventes_${new Date().toISOString().slice(0, 10)}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    });
    if (canceled) return false;
    const toutesVentes = await ventes.lister();
    exportService.exporterCSV(toutesVentes, filePath);
    return true;
  });

  ipcMain.handle('export-pdf', async () => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Exporter en PDF',
      defaultPath: `ventes_${new Date().toISOString().slice(0, 10)}.pdf`,
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    });
    if (canceled) return false;
    const toutesVentes = await ventes.lister();
    await exportService.exporterPDF(toutesVentes, filePath);
    return true;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
