import { closeModal } from '../../shared/utils.js';
import { fetchStats } from '../statistik/statistik.js';
import { fetchLaporan } from '../daftar-laporan/daftarLaporan.js';

const modalLaporBaru = document.getElementById('modalLaporBaru');
const formLaporBaru = document.getElementById('formLaporBaru');
const fotoInput = document.getElementById('fotoInput');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');

// Fitur Buat Laporan: Preview foto sebelum upload
export function handleImageSelection(e) {
  const file = e.target.files[0];
  if (!file) return;

  // Validasi ukuran file maksimal 5MB di sisi client
  if (file.size > 5 * 1024 * 1024) {
    Swal.fire({
      icon: 'warning',
      title: 'Ukuran Terlalu Besar',
      text: 'Ukuran foto maksimal adalah 5MB!'
    });
    fotoInput.value = '';
    return;
  }

  // FileReader membaca file gambar lokal menjadi Data URL untuk preview
  const reader = new FileReader();
  reader.onload = event => {
    imagePreview.src = event.target.result;
    imagePreviewContainer.classList.remove('hidden');
    uploadPlaceholder.classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

export function resetImagePreview() {
  fotoInput.value = '';
  imagePreview.src = '';
  imagePreviewContainer.classList.add('hidden');
  uploadPlaceholder.classList.remove('hidden');
}

// Fitur Buat Laporan: Submit form ke API POST /api/laporan
export async function handleFormSubmit(e) {
  e.preventDefault(); // Mencegah reload halaman bawaan form HTML

  // FormData otomatis mengemas input teks dan file upload (multipart/form-data)
  const formData = new FormData(formLaporBaru);

  // Validasi integer client-side untuk No. WhatsApp, NIM, dan Jam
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

  const btnSubmit = document.getElementById('btnSubmitLapor');
  const originalText = btnSubmit.innerHTML;
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> Menyimpan...`;

  try {
    // Kirim request POST ke backend dengan body FormData
    const res = await fetch('/api/laporan', {
      method: 'POST',
      body: formData
    });

    const json = await res.json();

    if (json.success) {
      closeModal(modalLaporBaru);
      formLaporBaru.reset();
      resetImagePreview();

      Swal.fire({
        icon: 'success',
        title: 'Berhasil Dipublikasikan!',
        text: 'Laporan Anda telah tercatat dan tersimpan ke file laporan.json.',
        timer: 2000,
        showConfirmButton: false
      });

      // Refresh statistik & daftar laporan setelah berhasil simpan
      fetchStats();
      fetchLaporan();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan',
        text: json.message || 'Terjadi kesalahan saat memproses laporan.'
      });
    }
  } catch (error) {
    console.error('Error submit form:', error);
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
