const express = require('express');
const router = express.Router();
const { getLaporanData } = require('../../utils/laporanStorage');

// GET /api/laporan - Mengambil semua laporan dengan filter & pencarian
router.get('/', (req, res) => {
  let data = getLaporanData();
  const { search, tipe, kategori, status, sort } = req.query;

  // Filter Tipe (kehilangan / ditemukan)
  if (tipe && tipe !== 'semua') {
    data = data.filter(item => item.tipe.toLowerCase() === tipe.toLowerCase());
  }

  // Filter Kategori
  if (kategori && kategori !== 'semua') {
    data = data.filter(item => item.kategori.toLowerCase() === kategori.toLowerCase());
  }

  // Filter Status (aktif / selesai)
  if (status && status !== 'semua') {
    data = data.filter(item => item.status.toLowerCase() === status.toLowerCase());
  }

  // Search keyword (judul, deskripsi, lokasi, namaPelapor, identitasPelapor)
  if (search && search.trim() !== '') {
    const keyword = search.trim().toLowerCase();
    data = data.filter(item => {
      const judul = (item.judul || '').toLowerCase();
      const deskripsi = (item.deskripsi || '').toLowerCase();
      const lokasi = (item.lokasi || '').toLowerCase();
      const nama = (item.namaPelapor || '').toLowerCase();
      const identitas = (item.identitasPelapor || '').toLowerCase();
      return (
        judul.includes(keyword) ||
        deskripsi.includes(keyword) ||
        lokasi.includes(keyword) ||
        nama.includes(keyword) ||
        identitas.includes(keyword)
      );
    });
  }

  // Pengurutan (sort)
  if (sort === 'terlama') {
    data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else {
    // Default terbaru
    data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json({ success: true, count: data.length, data });
});

// GET /api/laporan/:id - Detail 1 laporan
router.get('/:id', (req, res) => {
  const data = getLaporanData();
  const item = data.find(l => l.id === req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
  }

  res.json({ success: false ? false : true, data: item });
});

module.exports = router;
