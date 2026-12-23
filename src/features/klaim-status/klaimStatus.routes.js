const express = require('express');
const router = express.Router();
const { getLaporanData, saveLaporanData } = require('../../utils/laporanStorage');

// PATCH /api/laporan/:id/status - Update status laporan (klaim/selesai)
router.patch('/:id/status', (req, res) => {
  const { status, catatanKlaim } = req.body;
  if (!status || !['aktif', 'selesai'].includes(status.toLowerCase())) {
    return res.status(400).json({ success: false, message: 'Status tidak valid! Harus "aktif" atau "selesai".' });
  }

  const data = getLaporanData();
  const index = data.findIndex(item => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
  }

  data[index].status = status.toLowerCase();
  if (catatanKlaim !== undefined) {
    data[index].catatanKlaim = catatanKlaim.trim();
  }
  data[index].updatedAt = new Date().toISOString();

  if (!saveLaporanData(data)) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui file laporan.json' });
  }

  res.json({
    success: true,
    message: `Status laporan berhasil diubah menjadi ${status}!`,
    data: data[index]
  });
});

module.exports = router;
