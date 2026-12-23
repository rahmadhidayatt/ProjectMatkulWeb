import { state } from '../../shared/state.js';
import { formatDateIndo, formatWaNumber, formatWaktu, openModal } from '../../shared/utils.js';

const modalDetail = document.getElementById('modalDetail');
const btnHubungiWA = document.getElementById('btnHubungiWA');
const btnToggleStatus = document.getElementById('btnToggleStatus');
const btnToggleStatusText = document.getElementById('btnToggleStatusText');

// Fitur Detail Laporan: Menampilkan modal detail barang & membuat link WhatsApp otomatis
export function openDetailModal(id) {
  // Cari data laporan berdasarkan ID pada state global
  const item = state.currentLaporan.find(l => l.id === id);
  if (!item) return;

  // Reset posisi scroll modal ke paling atas saat dibuka
  const scrollableDetail = document.getElementById('scrollableDetailBody');
  if (scrollableDetail) scrollableDetail.scrollTop = 0;

  // Simpan item yang sedang dipilih ke state agar bisa diakses fitur Edit, Klaim, dan Hapus
  state.selectedLaporan = item;
  const isLost = item.tipe === 'kehilangan';
  const isDone = item.status === 'selesai';

  // Atur badge tipe laporan (Kehilangan / Ditemukan)
  const badgeTipe = document.getElementById('detailBadgeTipe');
  badgeTipe.textContent = isLost ? 'Kehilangan' : 'Ditemukan';
  badgeTipe.className = `px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
    isLost ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
  }`;

  // Atur badge status laporan (Aktif / Selesai)
  const badgeStatus = document.getElementById('detailBadgeStatus');
  badgeStatus.textContent = isDone ? 'Selesai / Sudah Dikembalikan' : 'Sedang Aktif Dicari';
  badgeStatus.className = `px-3 py-1 rounded-full text-xs font-semibold ${
    isDone ? 'bg-slate-700 text-white' : 'bg-amber-400 text-slate-900'
  }`;

  // Tampilkan foto jika ada, sembunyikan container jika tidak ada
  const fotoContainer = document.getElementById('detailFotoContainer');
  const fotoImg = document.getElementById('detailFoto');
  if (item.foto) {
    fotoImg.src = item.foto;
    fotoContainer.classList.remove('hidden');
  } else {
    fotoContainer.classList.add('hidden');
  }

  // Isi informasi teks detail barang
  document.getElementById('detailId').textContent = item.id;
  document.getElementById('detailKategori').textContent = item.kategori;
  document.getElementById('detailJudul').textContent = item.judul;
  document.getElementById('detailLokasi').textContent = item.lokasi;
  document.getElementById('detailWaktu').textContent = `${formatDateIndo(item.tanggalKejadian)} ${formatWaktu(item.waktuKejadian) || '-'}`;
  document.getElementById('detailDeskripsi').textContent = item.deskripsi;

  // Tampilkan catatan klaim jika laporan sudah berstatus selesai
  const containerKlaim = document.getElementById('detailContainerKlaim');
  const detailCatatanKlaim = document.getElementById('detailCatatanKlaim');
  if (isDone && item.catatanKlaim) {
    detailCatatanKlaim.textContent = item.catatanKlaim;
    containerKlaim.classList.remove('hidden');
  } else {
    containerKlaim.classList.add('hidden');
  }

  // Isi data kontak pelapor
  document.getElementById('detailNamaPelapor').textContent = item.namaPelapor;
  document.getElementById('detailIdentitasPelapor').textContent = item.identitasPelapor ? `NIM/NIP: ${item.identitasPelapor}` : '';

  // Bangun URL WhatsApp dengan pesan template otomatis (encodeURIComponent agar aman di URL)
  const waNumber = formatWaNumber(item.kontakPelapor);
  let waMessage = '';
  if (isLost) {
    waMessage = `Halo ${item.namaPelapor}, saya melihat laporan Anda di Portal Lost & Found Kampus mengenai kehilangan: *${item.judul}* (ID: ${item.id}). Saya ingin berbagi informasi mengenai barang tersebut.`;
  } else {
    waMessage = `Halo ${item.namaPelapor}, saya melihat laporan temuan barang Anda di Portal Lost & Found Kampus mengenai: *${item.judul}* (ID: ${item.id}). Saya ingin mengonfirmasi terkait barang tersebut.`;
  }
  btnHubungiWA.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

  // Sesuaikan tampilan tombol ubah status
  if (isDone) {
    btnToggleStatusText.textContent = 'Aktifkan Kembali';
    btnToggleStatus.className = 'w-full sm:w-auto justify-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-sm';
  } else {
    btnToggleStatusText.textContent = 'Tandai Selesai / Dikembalikan';
    btnToggleStatus.className = 'w-full sm:w-auto justify-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-sm';
  }

  openModal(modalDetail);
}
