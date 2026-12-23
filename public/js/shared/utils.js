// Format Date Utility
export function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const month = monthNames[parseInt(parts[1], 10) - 1];
      const day = parseInt(parts[2], 10);
      return `${day} ${month} ${year}`;
    }
    return dateStr;
  } catch (e) {
    return dateStr;
  }
}

// Format Phone for WhatsApp Link
export function formatWaNumber(phone) {
  if (!phone) return '';
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  } else if (!clean.startsWith('62')) {
    clean = '62' + clean;
  }
  return clean;
}

// Format Jam Utility
export function formatWaktu(waktuStr) {
  if (!waktuStr || waktuStr === '-') return '';
  const clean = String(waktuStr).trim();
  if (/^\d{1,2}$/.test(clean)) {
    const pad = clean.padStart(2, '0');
    return `(Jam ${pad}:00 WIB)`;
  }
  return `(${clean})`;
}

// Modal Helper Functions (Mengunci scroll background body saat modal aktif di HP)
export function openModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

export function closeModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden');
  const modalIds = ['modalLaporBaru', 'modalDetail', 'modalKlaim', 'modalEditLaporan'];
  const anyModalOpen = modalIds.some(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
  if (!anyModalOpen) {
    document.body.classList.remove('overflow-hidden');
  }
}
