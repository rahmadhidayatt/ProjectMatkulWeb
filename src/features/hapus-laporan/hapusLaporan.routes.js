const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const { getLaporanData, saveLaporanData } = require('../../utils/laporanStorage');

// DELETE /api/laporan/:id - Hapus laporan
router.delete('/:id', (req, res) => {
  const data = getLaporanData();
  const index = data.findIndex(item => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
  }

  const removedItem = data[index];

  // Hapus foto terkait jika ada
  if (removedItem.foto) {
    const photoPath = path.join(__dirname, '..', '..', '..', 'public', removedItem.foto.replace(/^\//, ''));
    if (fs.existsSync(photoPath)) {
      fs.unlink(photoPath, err => {
        if (err) console.error('Gagal menghapus file foto:', err);
      });
    }
  }

  data.splice(index, 1);
  if (!saveLaporanData(data)) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus data dari laporan.json' });
  }

  res.json({ success: true, message: 'Laporan berhasil dihapus!', id: req.params.id });
});

module.exports = router;
