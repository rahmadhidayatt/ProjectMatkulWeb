// Fitur Statistik Ringkasan
export async function fetchStats() {
  try {
    const res = await fetch('/api/laporan/stats');
    const json = await res.json();
    if (json.success) {
      document.getElementById('statTotal').textContent = json.data.total;
      document.getElementById('statKehilangan').textContent = json.data.kehilangan;
      document.getElementById('statDitemukan').textContent = json.data.ditemukan;
      document.getElementById('statSelesai').textContent = json.data.selesai;
    }
  } catch (error) {
    console.error('Error memuat statistik:', error);
  }
}
