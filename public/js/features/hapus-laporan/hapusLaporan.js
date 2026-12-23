import { state } from '../../shared/state.js';
import { closeModal } from '../../shared/utils.js';
import { fetchStats } from '../statistik/statistik.js';
import { fetchLaporan } from '../daftar-laporan/daftarLaporan.js';

const modalDetail = document.getElementById('modalDetail');

// Fitur Hapus Laporan: Konfirmasi SweetAlert lalu kirim request DELETE ke API
export function handleDeleteLaporan() {
  if (!state.selectedLaporan) return;

  Swal.fire({
    title: 'Hapus Laporan Ini?',
    text: `Laporan "${state.selectedLaporan.judul}" akan dihapus permanen dari file laporan.json!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Ya, Hapus Sekarang',
    cancelButtonText: 'Batal'
  }).then(async result => {
    if (result.isConfirmed) {
      try {
        // Kirim request DELETE berdasarkan ID laporan yang dipilih
        const res = await fetch(`/api/laporan/${state.selectedLaporan.id}`, {
          method: 'DELETE'
        });
        const json = await res.json();

        if (json.success) {
          closeModal(modalDetail);
          Swal.fire({
            icon: 'success',
            title: 'Terhapus',
            text: 'Laporan berhasil dihapus dari sistem.',
            timer: 1500,
            showConfirmButton: false
          });

          fetchStats();
          fetchLaporan();
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Gagal Menghapus',
            text: json.message
          });
        }
      } catch (error) {
        console.error('Error delete:', error);
        Swal.fire({
          icon: 'error',
          title: 'Kesalahan Server',
          text: 'Gagal menghapus laporan.'
        });
      }
    }
  });
}
