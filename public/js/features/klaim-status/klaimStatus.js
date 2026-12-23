import { state } from '../../shared/state.js';
import { openModal, closeModal } from '../../shared/utils.js';
import { fetchStats } from '../statistik/statistik.js';
import { fetchLaporan } from '../daftar-laporan/daftarLaporan.js';

const modalDetail = document.getElementById('modalDetail');
const modalKlaim = document.getElementById('modalKlaim');
const inputCatatanKlaim = document.getElementById('inputCatatanKlaim');

// Fitur Klaim & Status: Menangani klik tombol ubah status (Aktif <-> Selesai)
export function handleToggleStatusClick() {
  if (!state.selectedLaporan) return;

  if (state.selectedLaporan.status === 'aktif') {
    // Jika masih aktif, buka modal input catatan serah terima/klaim
    inputCatatanKlaim.value = '';
    openModal(modalKlaim);
  } else {
    // Jika sudah selesai, minta konfirmasi untuk mengaktifkan kembali
    Swal.fire({
      title: 'Aktifkan Kembali Laporan?',
      text: 'Laporan ini akan kembali ditandai sebagai aktif dicari di portal.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#7C2A8A',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, Aktifkan Kembali',
      cancelButtonText: 'Batal'
    }).then(async result => {
      if (result.isConfirmed) {
        await patchStatus(state.selectedLaporan.id, 'aktif', '');
      }
    });
  }
}

// Simpan catatan klaim dan ubah status menjadi selesai
export async function handleSimpanKlaim() {
  if (!state.selectedLaporan) return;
  const catatan = inputCatatanKlaim.value.trim();
  closeModal(modalKlaim);
  await patchStatus(
    state.selectedLaporan.id,
    'selesai',
    catatan || 'Barang telah berhasil diserahkan/diklaim oleh pemilik yang sah.'
  );
}

// Kirim request PATCH ke API untuk memperbarui status laporan
export async function patchStatus(id, newStatus, catatanKlaim) {
  try {
    const res = await fetch(`/api/laporan/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, catatanKlaim })
    });

    const json = await res.json();
    if (json.success) {
      closeModal(modalDetail);

      Swal.fire({
        icon: 'success',
        title: 'Status Diperbarui',
        text: json.message,
        timer: 1500,
        showConfirmButton: false
      });

      fetchStats();
      fetchLaporan();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: json.message
      });
    }
  } catch (error) {
    console.error('Error updating status:', error);
    Swal.fire({
      icon: 'error',
      title: 'Kesalahan Server',
      text: 'Gagal memperbarui status ke laporan.json'
    });
  }
}
