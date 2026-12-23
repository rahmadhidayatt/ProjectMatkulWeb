import { state } from '../../shared/state.js';
import { openModal, closeModal } from '../../shared/utils.js';
import { fetchStats } from '../statistik/statistik.js';
import { fetchLaporan } from '../daftar-laporan/daftarLaporan.js';
import { openDetailModal } from '../detail-laporan/detailLaporan.js';

const modalDetail = document.getElementById('modalDetail');
const modalEditLaporan = document.getElementById('modalEditLaporan');
const formEditLaporan = document.getElementById('formEditLaporan');
const editLabelId = document.getElementById('editLabelId');
const editTipeKehilangan = document.getElementById('editTipeKehilangan');
const editTipeDitemukan = document.getElementById('editTipeDitemukan');
const editInputJudul = document.getElementById('editInputJudul');
const editInputKategori = document.getElementById('editInputKategori');
const editInputLokasi = document.getElementById('editInputLokasi');
const editInputTanggalKejadian = document.getElementById('editInputTanggalKejadian');
const editInputWaktuKejadian = document.getElementById('editInputWaktuKejadian');
const editInputDeskripsi = document.getElementById('editInputDeskripsi');
const editInputNamaPelapor = document.getElementById('editInputNamaPelapor');
const editInputIdentitasPelapor = document.getElementById('editInputIdentitasPelapor');
const editInputKontakPelapor = document.getElementById('editInputKontakPelapor');
const editInputHapusFoto = document.getElementById('editInputHapusFoto');
const editFotoCurrentContainer = document.getElementById('editFotoCurrentContainer');
const editFotoCurrentImg = document.getElementById('editFotoCurrentImg');
const editFotoInput = document.getElementById('editFotoInput');
const editUploadPlaceholder = document.getElementById('editUploadPlaceholder');
const editImagePreviewContainer = document.getElementById('editImagePreviewContainer');
const editImagePreview = document.getElementById('editImagePreview');

// Fitur Edit Laporan: Mengisi form edit dengan data laporan yang sedang dipilih
export function openEditModal() {
  if (!state.selectedLaporan) return;
  const item = state.selectedLaporan;

  editLabelId.textContent = item.id;
  if (item.tipe === 'kehilangan') {
    editTipeKehilangan.checked = true;
  } else {
    editTipeDitemukan.checked = true;
  }

  editInputJudul.value = item.judul;
  editInputKategori.value = item.kategori;
  editInputLokasi.value = item.lokasi;
  editInputTanggalKejadian.value = item.tanggalKejadian;
  editInputWaktuKejadian.value = item.waktuKejadian === '-' ? '' : String(item.waktuKejadian).replace(/\D/g, '').slice(0, 2);
  editInputDeskripsi.value = item.deskripsi;
  editInputNamaPelapor.value = item.namaPelapor;
  editInputIdentitasPelapor.value = (item.identitasPelapor || '').replace(/\D/g, '');
  editInputKontakPelapor.value = (item.kontakPelapor || '').replace(/\D/g, '');

  // Reset status hapus foto & preview foto baru
  editInputHapusFoto.value = 'false';
  resetEditImageSelection();

  if (item.foto) {
    editFotoCurrentImg.src = item.foto;
    editFotoCurrentContainer.classList.remove('hidden');
  } else {
    editFotoCurrentContainer.classList.add('hidden');
  }

  closeModal(modalDetail);
  const scrollable = document.getElementById('scrollableEditBody');
  if (scrollable) scrollable.scrollTop = 0;
  openModal(modalEditLaporan);
}

// Preview foto baru saat user memilih file di modal edit
export function handleEditImageSelection(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    Swal.fire({
      icon: 'warning',
      title: 'Ukuran Terlalu Besar',
      text: 'Ukuran foto maksimal adalah 5MB!'
    });
    editFotoInput.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = event => {
    editImagePreview.src = event.target.result;
    editImagePreviewContainer.classList.remove('hidden');
    editUploadPlaceholder.classList.add('hidden');
    editInputHapusFoto.value = 'false';
  };
  reader.readAsDataURL(file);
}

export function resetEditImageSelection() {
  editFotoInput.value = '';
  editImagePreview.src = '';
  editImagePreviewContainer.classList.add('hidden');
  editUploadPlaceholder.classList.remove('hidden');
}

// Submit perubahan data laporan ke API PUT /api/laporan/:id
export async function handleEditFormSubmit(e) {
  e.preventDefault();
  if (!state.selectedLaporan) return;

  const formData = new FormData(formEditLaporan);

  // Validasi integer client-side
  const kontak = (formData.get('kontakPelapor') || '').trim();
  if (!/^\d+$/.test(kontak)) {
    Swal.fire({
      icon: 'warning',
      title: 'Nomor WhatsApp Tidak Valid',
      text: 'Nomor WhatsApp / HP hanya boleh berupa angka (integer)!'
    });
    return;
  }

  const nim = (formData.get('identitasPelapor') || '').trim();
  if (nim && !/^\d+$/.test(nim)) {
    Swal.fire({
      icon: 'warning',
      title: 'NIM Tidak Valid',
      text: 'NIM / NIP / ID Kampus hanya boleh berupa angka (integer)!'
    });
    return;
  }

  const jam = (formData.get('waktuKejadian') || '').trim();
  if (jam && jam !== '-') {
    const jamNum = parseInt(jam, 10);
    if (!/^\d+$/.test(jam) || isNaN(jamNum) || jamNum < 0 || jamNum > 23) {
      Swal.fire({
        icon: 'warning',
        title: 'Perkiraan Jam Tidak Valid',
        text: 'Perkiraan jam harus berupa angka bulat antara 0 sampai 23 (contoh: 14)!'
      });
      return;
    }
  }

  const btnSubmit = document.getElementById('btnSubmitEdit');
  const originalText = btnSubmit.innerHTML;
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> Menyimpan...`;

  try {
    const res = await fetch(`/api/laporan/${state.selectedLaporan.id}`, {
      method: 'PUT',
      body: formData
    });

    const json = await res.json();

    if (json.success) {
      closeModal(modalEditLaporan);

      Swal.fire({
        icon: 'success',
        title: 'Berhasil Diperbarui!',
        text: 'Perubahan data laporan berhasil disimpan ke laporan.json.',
        timer: 1800,
        showConfirmButton: false
      });

      // Muat ulang statistik & daftar laporan, lalu buka kembali detail yang sudah terupdate
      await fetchStats();
      await fetchLaporan();
      openDetailModal(state.selectedLaporan.id);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memperbarui',
        text: json.message || 'Terjadi kesalahan saat menyimpan perubahan.'
      });
    }
  } catch (error) {
    console.error('Error update laporan:', error);
    Swal.fire({
      icon: 'error',
      title: 'Kesalahan Server',
      text: 'Tidak dapat menghubungi server backend Node.js.'
    });
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = originalText;
  }
}
