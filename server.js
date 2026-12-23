const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');

// Import Fitur Routes
const statsRoutes = require('./src/features/stats/stats.routes');
const listLaporanRoutes = require('./src/features/list-laporan/listLaporan.routes');
const buatLaporanRoutes = require('./src/features/buat-laporan/buatLaporan.routes');
const editLaporanRoutes = require('./src/features/edit-laporan/editLaporan.routes');
const klaimStatusRoutes = require('./src/features/klaim-status/klaimStatus.routes');
const hapusLaporanRoutes = require('./src/features/hapus-laporan/hapusLaporan.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Daftarkan Route per Fitur (stats sebelum /:id agar /stats tidak tertangkap sebagai :id)
app.use('/api/laporan', statsRoutes);
app.use('/api/laporan', listLaporanRoutes);
app.use('/api/laporan', buatLaporanRoutes);
app.use('/api/laporan', editLaporanRoutes);
app.use('/api/laporan', klaimStatusRoutes);
app.use('/api/laporan', hapusLaporanRoutes);

// Fallback jika akses selain API -> kirim index.html (kompatibel Express 4 & 5)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

// Jalankan server pada semua antarmuka jaringan (0.0.0.0)
app.listen(PORT, '0.0.0.0', () => {
  const localIp = getLocalIp();
  console.log(`======================================================`);
  console.log(`Portal Lost & Found Kampus Aktif Berjalan!`);
  console.log(`Akses Lokal (Laptop ini): http://localhost:${PORT}`);
  console.log(`Akses WiFi Kampus (HP/Teman): http://${localIp}:${PORT}`);
  console.log(`Database: ${path.join(__dirname, 'laporan.json')}`);
  console.log(`======================================================`);
});
