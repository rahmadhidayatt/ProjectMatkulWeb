import { state, filterState, categoryMeta } from '../../shared/state.js';
import { formatDateIndo, formatWaktu } from '../../shared/utils.js';

const itemsGrid = document.getElementById('itemsGrid');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const labelItemCount = document.getElementById('labelItemCount');

// Fitur Daftar Laporan (Fetch, Filter, Search, Sort & Render)
export async function fetchLaporan() {
  loadingState.classList.remove('hidden');
  itemsGrid.innerHTML = '';
  emptyState.classList.add('hidden');

  try {
    const params = new URLSearchParams();
    if (filterState.search) params.append('search', filterState.search);
    if (filterState.tipe !== 'semua') params.append('tipe', filterState.tipe);
    if (filterState.kategori !== 'semua') params.append('kategori', filterState.kategori);
    if (filterState.status !== 'semua') params.append('status', filterState.status);
    if (filterState.sort) params.append('sort', filterState.sort);

    const res = await fetch(`/api/laporan?${params.toString()}`);
    const json = await res.json();

    loadingState.classList.add('hidden');

    if (json.success) {
      state.currentLaporan = json.data;
      labelItemCount.textContent = `${json.data.length} barang`;

      if (json.data.length === 0) {
        emptyState.classList.remove('hidden');
      } else {
        renderCards(json.data);
      }
    }
  } catch (error) {
    loadingState.classList.add('hidden');
    console.error('Error memuat laporan:', error);
    Swal.fire({
      icon: 'error',
      title: 'Koneksi Terganggu',
      text: 'Gagal memuat data dari server. Pastikan server Node.js sedang berjalan.'
    });
  }
}

export function renderCards(items) {
  itemsGrid.innerHTML = '';

  items.forEach(item => {
    const isLost = item.tipe === 'kehilangan';
    const isDone = item.status === 'selesai';
    const cat = categoryMeta[item.kategori] || categoryMeta['Lainnya'];

    const card = document.createElement('div');
    card.className = 'bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm card-hover flex flex-col justify-between';

    let photoHeader = '';
    if (item.foto) {
      photoHeader = `
        <div class="h-48 w-full bg-slate-100 overflow-hidden relative cursor-pointer group" onclick="openDetailModal('${item.id}')">
          <img src="${item.foto}" alt="${item.judul}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 text-white text-xs font-semibold">
            <span><i class="fa-solid fa-expand mr-1"></i> Klik untuk melihat detail</span>
          </div>
        </div>
      `;
    } else {
      photoHeader = `
        <div class="h-40 w-full ${cat.bg} flex flex-col items-center justify-center p-4 cursor-pointer relative group" onclick="openDetailModal('${item.id}')">
          <div class="w-16 h-16 rounded-2xl bg-white/70 shadow-sm flex items-center justify-center ${cat.color} text-3xl group-hover:scale-110 transition-transform">
            <i class="fa-solid ${cat.icon}"></i>
          </div>
          <span class="text-xs font-bold ${cat.color} mt-2 tracking-wide">${item.kategori}</span>
        </div>
      `;
    }

    card.innerHTML = `
      <div>
        ${photoHeader}
        
        <div class="p-5">
          <!-- Badges Bar -->
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide ${
              isLost ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            }">
              <i class="fa-solid ${isLost ? 'fa-magnifying-glass' : 'fa-hand-holding'} mr-1"></i>
              ${isLost ? 'Kehilangan' : 'Ditemukan'}
            </span>

            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
              isDone ? 'bg-slate-100 text-slate-600 border border-slate-300' : 'bg-amber-100 text-amber-800 border border-amber-200'
            }">
              ${isDone ? '<i class="fa-solid fa-check mr-1 text-emerald-600"></i>Selesai / Diklaim' : '<i class="fa-solid fa-clock mr-1"></i>Aktif'}
            </span>
          </div>

          <!-- Judul Barang -->
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900 hover:text-[#7C2A8A] cursor-pointer line-clamp-2 transition-colors mb-2" onclick="openDetailModal('${item.id}')">
            ${item.judul}
          </h3>

          <!-- Lokasi & Tanggal -->
          <div class="space-y-1.5 text-xs text-slate-500 mb-3">
            <div class="flex items-center gap-2">
              <i class="fa-solid fa-location-dot text-rose-500 w-4 text-center shrink-0"></i>
              <span class="font-medium text-slate-700 line-clamp-1">${item.lokasi}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fa-solid fa-calendar-days text-[#7C2A8A] w-4 text-center shrink-0"></i>
              <span class="truncate">${formatDateIndo(item.tanggalKejadian)} ${formatWaktu(item.waktuKejadian)}</span>
            </div>
          </div>

          <!-- Deskripsi Singkat -->
          <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            ${item.deskripsi}
          </p>
        </div>
      </div>

      <!-- Card Footer -->
      <div class="p-3 sm:p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
        <div class="text-[11px] text-slate-500 min-w-0">
          <span class="font-semibold text-slate-700 block truncate">${item.namaPelapor}</span>
          <span class="text-slate-400 font-mono text-[10px] sm:text-[11px] truncate block">${item.identitasPelapor ? 'NIM: ' + item.identitasPelapor : 'Civitas Kampus'}</span>
        </div>

        <button onclick="openDetailModal('${item.id}')" class="shrink-0 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-[#7C2A8A] hover:bg-[#682074] active:bg-[#53185D] text-white rounded-xl text-xs font-bold transition-all shadow-sm">
          Detail & Kontak
        </button>
      </div>
    `;

    itemsGrid.appendChild(card);
  });
}
