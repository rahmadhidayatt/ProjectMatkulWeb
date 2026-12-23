const express = require('express');
const router = express.Router();
const { upload } = require('../../config/upload');
const { getLaporanData, saveLaporanData, generateId } = require('../../utils/laporanStorage');
const { validateLaporanPayload } = require('../../utils/validateLaporan');

// POST /api/laporan - Buat laporan baru
router.post('/', (req, res) => {
  upload.single('foto')(req, res, err => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    const validation = validateLaporanPayload(req.body, req.file);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const data = getLaporanData();
    const newLaporan = {
      id: generateId(),
      ...validation.data,
      foto: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'aktif',
      catatanKlaim: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.unshift(newLaporan);
    if (!saveLaporanData(data)) {
      return res.status(500).json({ success: false, message: 'Gagal menyimpan data ke laporan.json' });
    }

    res.status(201).json({
      success: true,
      message: 'Laporan berhasil dipublikasikan!',
      data: newLaporan
    });
  });
});

module.exports = router;
