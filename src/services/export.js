const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

// ── EXPORT CSV ──
function exporterCSV(ventes, cheminFichier) {
  // En-tête du CSV
  let contenu = 'Date,Total,Mode de paiement,Statut,Remise,Nb produits\n';

  ventes.forEach(v => {
    const date = new Date(v.date).toLocaleString('fr-FR');
    const nbProduits = v.lignes?.length || 0;
    contenu += `"${date}",${v.total},${v.modePaiement},${v.statut},${v.remise || 0},${nbProduits}\n`;
  });

  fs.writeFileSync(cheminFichier, contenu, 'utf-8');
  return true;
}

// ── EXPORT PDF ──
function exporterPDF(ventes, cheminFichier) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(cheminFichier);

    doc.pipe(stream);

    // ── EN-TÊTE ──
    doc.fontSize(20).font('Helvetica-Bold').text('Rapport des ventes', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica').text(
      `Généré le ${new Date().toLocaleString('fr-FR')}`,
      { align: 'center' }
    );
    doc.moveDown(1);

    // ── RÉSUMÉ ──
    const totalCA = ventes.reduce((sum, v) => sum + v.total, 0);
    const nbVentes = ventes.length;

    doc.fontSize(13).font('Helvetica-Bold').text('Résumé');
    doc.moveDown(0.3);
    doc.fontSize(11).font('Helvetica');
    doc.text(`Nombre de ventes : ${nbVentes}`);
    doc.text(`Chiffre d'affaires total : ${totalCA.toFixed(2)} €`);
    doc.moveDown(1);

    // ── LISTE DES VENTES ──
    doc.fontSize(13).font('Helvetica-Bold').text('Détail des ventes');
    doc.moveDown(0.5);

    ventes.forEach((v, index) => {
      const date = new Date(v.date).toLocaleString('fr-FR');

      // Ligne de vente
      doc.fontSize(10).font('Helvetica-Bold')
        .text(`Vente #${index + 1} — ${date}`, { continued: true })
        .font('Helvetica')
        .text(`   Total : ${parseFloat(v.total).toFixed(2)} €  |  ${v.modePaiement}`);

      // Lignes produits
      if (v.lignes && v.lignes.length > 0) {
        v.lignes.forEach(ligne => {
          doc.fontSize(9).font('Helvetica')
            .text(
              `    • ${ligne.nomProduit} x${ligne.quantite} — ${parseFloat(ligne.totalLigne).toFixed(2)} €`,
              { indent: 20 }
            );
        });
      }

      doc.moveDown(0.5);

      // Saut de page si besoin
      if (doc.y > 700) doc.addPage();
    });

    doc.end();

    stream.on('finish', () => resolve(true));
    stream.on('error', reject);
  });
}

module.exports = { exporterCSV, exporterPDF };