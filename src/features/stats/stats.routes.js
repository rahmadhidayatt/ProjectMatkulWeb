const express = require('express');
const router = express.Router();
const { getLaporanData } = require('../../utils/laporanStorage');

// GET /api/laporan/stats - Statistik ringkasan
router.get('/stats', (req, res) => {
  const data = getLaporanData();
  const stats = {
    total: data.length,
    kehilangan: data.filter(item => item.tipe === 'kehilangan').length,
    ditemukan: data.filter(item => item.tipe === 'ditemukan').length,
    aktif: data.filter(item => item.status === 'aktif').length,
    selesai: data.filter(item => item.status === 'selesai').length
  };
  res.json({ success: true, data: stats });
});

module.exports = router;
