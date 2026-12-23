const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const { upload } = require('../../config/upload');
const { getLaporanData, saveLaporanData } = require('../../utils/laporanStorage');
const { validateLaporanPayload, cleanupUploadedFile } = require('../../utils/validateLaporan');

function deleteOldPhoto(fotoUrl) {
  if (!fotoUrl) return;
  const oldPhotoPath = path.join(__dirname, '..', '..', '..', 'public', fotoUrl.replace(/^\//, ''));
  if (fs.existsSync(oldPhotoPath)) {
    fs.unlink(oldPhotoPath, () => {});
  }
}

// PUT /api/laporan/:id - Edit / Update data laporan
router.put('/:id', (req, res) => {
  upload.single('foto')(req, res, err => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    const data = getLaporanData();
    const index = data.findIndex(item => item.id === req.params.id);

    if (index === -1) {
      cleanupUploadedFile(req.file);
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
    }

    const validation = validateLaporanPayload(req.body, req.file);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const item = data[index];

    if (req.file) {
      deleteOldPhoto(item.foto);
      item.foto = `/uploads/${req.file.filename}`;
    } else if (req.body.hapusFoto === 'true') {
      deleteOldPhoto(item.foto);
      item.foto = null;
    }

    Object.assign(item, validation.data, { updatedAt: new Date().toISOString() });

    if (!saveLaporanData(data)) {
      return res.status(500).json({ success: false, message: 'Gagal memperbarui file laporan.json' });
    }

    res.json({
      success: true,
      message: 'Laporan berhasil diperbarui!',
      data: item
    });
  });
});

module.exports = router;
