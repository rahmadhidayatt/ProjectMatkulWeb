// State Management bersama antar fitur
export const state = {
  currentLaporan: [],
  selectedLaporan: null,
  searchDebounceTimer: null
};

export const filterState = {
  search: '',
  tipe: 'semua',
  kategori: 'semua',
  status: 'semua',
  sort: 'terbaru'
};

// Category Icon & Color Mapping
export const categoryMeta = {
  'Dokumen/Kartu': { icon: 'fa-id-card', color: 'text-amber-600', bg: 'bg-amber-100' },
  'Elektronik': { icon: 'fa-laptop', color: 'text-blue-600', bg: 'bg-blue-100' },
  'Kunci': { icon: 'fa-key', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  'Pakaian/Aksesoris': { icon: 'fa-shirt', color: 'text-rose-600', bg: 'bg-rose-100' },
  'Tas/Dompet': { icon: 'fa-wallet', color: 'text-emerald-600', bg: 'bg-emerald-100' },
  'Alat Tulis/Buku': { icon: 'fa-book-open', color: 'text-violet-600', bg: 'bg-violet-100' },
  'Lainnya': { icon: 'fa-box', color: 'text-slate-600', bg: 'bg-slate-100' }
};
