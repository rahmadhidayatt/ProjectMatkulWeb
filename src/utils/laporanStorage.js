const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'laporan.json');

// Helper: Membaca file laporan.json
function getLaporanData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw || '[]');
  } catch (error) {
    console.error('Error membaca laporan.json:', error);
    return [];
  }
}

// Helper: Menyimpan data ke file laporan.json
function saveLaporanData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error menulis laporan.json:', error);
    return false;
  }
}

// Helper: Format tanggal ID (e.g. LF-20261008-XXXX)
function generateId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `LF-${year}${month}${day}-${random}`;
}

module.exports = {
  getLaporanData,
  saveLaporanData,
  generateId
};
