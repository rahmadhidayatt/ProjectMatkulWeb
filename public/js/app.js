import { state, filterState } from './shared/state.js';
import { openModal, closeModal } from './shared/utils.js';
import { fetchStats } from './features/statistik/statistik.js';
import { fetchLaporan } from './features/daftar-laporan/daftarLaporan.js';
import { openDetailModal } from './features/detail-laporan/detailLaporan.js';
import { handleImageSelection, resetImagePreview, handleFormSubmit } from './features/buat-laporan/buatLaporan.js';
import { openEditModal, handleEditImageSelection, resetEditImageSelection, handleEditFormSubmit } from './features/edit-laporan/editLaporan.js';
import { handleToggleStatusClick, handleSimpanKlaim } from './features/klaim-status/klaimStatus.js';
import { handleDeleteLaporan } from './features/hapus-laporan/hapusLaporan.js';

// Ekspos openDetailModal ke global window agar atribut onclick="..." di HTML card tetap berfungsi
window.openDetailModal = openDetailModal;

// Referensi DOM Elements untuk Filter, Pencarian, dan Modal
const searchInput = document.getElementById('searchInput');
const btnClearSearch = document.getElementById('btnClearSearch');
const filterKategori = document.getElementById('filterKategori');
const filterStatus = document.getElementById('filterStatus');
const filterSort = document.getElementById('filterSort');
const btnResetFilter = document.getElementById('btnResetFilter');
const filterTipeButtons = document.querySelectorAll('.filter-tipe-btn');

const modalLaporBaru = document.getElementById('modalLaporBaru');
const btnOpenModalLapor = document.getElementById('btnOpenModalLapor');
const btnCloseModalLapor = document.getElementById('btnCloseModalLapor');
const btnCancelModalLapor = document.getElementById('btnCancelModalLapor');
const formLaporBaru = document.getElementById('formLaporBaru');
const fotoInput = document.getElementById('fotoInput');
const btnRemoveImage = document.getElementById('btnRemoveImage');
const inputLokasi = document.getElementById('inputLokasi');
const inputTanggalKejadian = document.getElementById('inputTanggalKejadian');

const modalDetail = document.getElementById('modalDetail');
const btnCloseModalDetail = document.getElementById('btnCloseModalDetail');
const btnToggleStatus = document.getElementById('btnToggleStatus');
const btnHapusLaporan = document.getElementById('btnHapusLaporan');
const btnEditLaporan = document.getElementById('btnEditLaporan');

const modalEditLaporan = document.getElementById('modalEditLaporan');
const btnCloseModalEdit = document.getElementById('btnCloseModalEdit');
const btnCancelModalEdit = document.getElementById('btnCancelModalEdit');
const formEditLaporan = document.getElementById('formEditLaporan');
const editInputHapusFoto = document.getElementById('editInputHapusFoto');
const editFotoCurrentContainer = document.getElementById('editFotoCurrentContainer');
const btnHapusFotoSaatIni = document.getElementById('btnHapusFotoSaatIni');
const editFotoInput = document.getElementById('editFotoInput');
const btnRemoveEditImage = document.getElementById('btnRemoveEditImage');

const modalKlaim = document.getElementById('modalKlaim');
const btnBatalKlaim = document.getElementById('btnBatalKlaim');
const btnSimpanKlaim = document.getElementById('btnSimpanKlaim');

// Inisialisasi Aplikasi saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  if (inputTanggalKejadian) {
    inputTanggalKejadian.value = new Date().toISOString().split('T')[0];
  }

  fetchStats();
  fetchLaporan();
  initEventListeners();
});

// Daftarkan seluruh Event Listener untuk setiap fitur
function initEventListeners() {
  // 1. Fitur Pencarian dengan Debounce (menunda request 350ms saat mengetik)
  searchInput.addEventListener('input', e => {
    const val = e.target.value;
    filterState.search = val;
    btnClearSearch.classList.toggle('hidden', val.trim() === '');

    clearTimeout(state.searchDebounceTimer);
    state.searchDebounceTimer = setTimeout(() => {
      fetchLaporan();
    }, 350);
  });

  btnClearSearch.addEventListener('click', () => {
    searchInput.value = '';
    filterState.search = '';
    btnClearSearch.classList.add('hidden');
    fetchLaporan();
  });

  // 2. Fitur Filter Tipe, Kategori, Status & Urutan
  filterTipeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterTipeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterState.tipe = btn.dataset.tipe;
      fetchLaporan();
    });
  });

  filterKategori.addEventListener('change', e => {
    filterState.kategori = e.target.value;
    fetchLaporan();
  });

  filterStatus.addEventListener('change', e => {
    filterState.status = e.target.value;
    fetchLaporan();
  });

  filterSort.addEventListener('change', e => {
    filterState.sort = e.target.value;
    fetchLaporan();
  });

  btnResetFilter.addEventListener('click', () => {
    searchInput.value = '';
    btnClearSearch.classList.add('hidden');
    filterKategori.value = 'semua';
    filterStatus.value = 'semua';
    filterSort.value = 'terbaru';

    filterTipeButtons.forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-tipe-btn[data-tipe="semua"]').classList.add('active');

    filterState.search = '';
    filterState.tipe = 'semua';
    filterState.kategori = 'semua';
    filterState.status = 'semua';
    filterState.sort = 'terbaru';

    fetchLaporan();
  });

  // 3. Fitur Buat Laporan Baru
  btnOpenModalLapor.addEventListener('click', () => {
    const scrollable = document.getElementById('scrollableLaporBody');
    if (scrollable) scrollable.scrollTop = 0;
    openModal(modalLaporBaru);
  });

  [btnCloseModalLapor, btnCancelModalLapor].forEach(btn => {
    btn.addEventListener('click', () => closeModal(modalLaporBaru));
  });

  document.querySelectorAll('.lokasi-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      inputLokasi.value = pill.dataset.lokasi;
    });
  });

  fotoInput.addEventListener('change', handleImageSelection);
  btnRemoveImage.addEventListener('click', resetImagePreview);
  formLaporBaru.addEventListener('submit', handleFormSubmit);

  // 4. Fitur Detail, Klaim Status, Hapus & Edit Laporan
  btnCloseModalDetail.addEventListener('click', () => closeModal(modalDetail));
  btnToggleStatus.addEventListener('click', handleToggleStatusClick);
  btnHapusLaporan.addEventListener('click', handleDeleteLaporan);
  btnEditLaporan.addEventListener('click', openEditModal);

  [btnCloseModalEdit, btnCancelModalEdit].forEach(btn => {
    btn.addEventListener('click', () => closeModal(modalEditLaporan));
  });

  document.querySelectorAll('.edit-lokasi-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.getElementById('editInputLokasi').value = pill.dataset.lokasi;
    });
  });

  btnHapusFotoSaatIni.addEventListener('click', () => {
    editInputHapusFoto.value = 'true';
    editFotoCurrentContainer.classList.add('hidden');
  });

  editFotoInput.addEventListener('change', handleEditImageSelection);
  btnRemoveEditImage.addEventListener('click', resetEditImageSelection);
  formEditLaporan.addEventListener('submit', handleEditFormSubmit);

  btnBatalKlaim.addEventListener('click', () => closeModal(modalKlaim));
  btnSimpanKlaim.addEventListener('click', handleSimpanKlaim);

  // Tutup modal ketika klik area backdrop gelap di luar kotak modal
  [modalLaporBaru, modalDetail, modalKlaim, modalEditLaporan].forEach(modal => {
    if (!modal) return;
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal(modal);
    });
  });

  // Validasi input angka real-time untuk NIM, WhatsApp, dan Jam
  ['input[name="kontakPelapor"]', 'input[name="identitasPelapor"]', '#editInputKontakPelapor', '#editInputIdentitasPelapor'].forEach(selector => {
    document.querySelectorAll(selector).forEach(input => {
      input.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '');
      });
    });
  });

  ['input[name="waktuKejadian"]', '#editInputWaktuKejadian'].forEach(selector => {
    document.querySelectorAll(selector).forEach(input => {
      input.addEventListener('input', e => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 2) val = val.slice(0, 2);
        if (val !== '' && parseInt(val, 10) > 23) val = '23';
        e.target.value = val;
      });
    });
  });
}
