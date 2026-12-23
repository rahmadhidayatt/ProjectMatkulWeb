const fs = require('fs');

function cleanupUploadedFile(file) {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
}

/**
 * Validasi payload laporan (digunakan oleh fitur Buat Laporan & Edit Laporan).
 * Mengembalikan { error: string } jika tidak valid, atau { data: object } jika valid.
 */
function validateLaporanPayload(body, file) {
  const {
    tipe,
    judul,
    kategori,
    lokasi,
    tanggalKejadian,
    waktuKejadian,
    deskripsi,
    namaPelapor,
    identitasPelapor,
    kontakPelapor
  } = body;

  if (!tipe || !judul || !kategori || !lokasi || !tanggalKejadian || !deskripsi || !namaPelapor || !kontakPelapor) {
    cleanupUploadedFile(file);
    return { error: 'Mohon lengkapi semua kolom wajib!' };
  }

  const kontakClean = (kontakPelapor || '').trim();
  if (!/^\d+$/.test(kontakClean)) {
    cleanupUploadedFile(file);
    return { error: 'Nomor WhatsApp / HP hanya boleh berupa angka (integer)!' };
  }

  const identitasClean = (identitasPelapor || '').trim();
  if (identitasClean && !/^\d+$/.test(identitasClean)) {
    cleanupUploadedFile(file);
    return { error: 'NIM / NIP / ID Kampus hanya boleh berupa angka (integer)!' };
  }

  let jamClean = (waktuKejadian || '').toString().trim();
  if (jamClean && jamClean !== '-') {
    if (!/^\d+$/.test(jamClean) || parseInt(jamClean, 10) < 0 || parseInt(jamClean, 10) > 23) {
      cleanupUploadedFile(file);
      return { error: 'Perkiraan jam harus berupa angka (integer) antara 0 sampai 23!' };
    }
    jamClean = String(parseInt(jamClean, 10));
  } else {
    jamClean = '-';
  }

  return {
    data: {
      tipe: tipe.toLowerCase(),
      judul: judul.trim(),
      kategori: kategori.trim(),
      lokasi: lokasi.trim(),
      tanggalKejadian,
      waktuKejadian: jamClean,
      deskripsi: deskripsi.trim(),
      namaPelapor: namaPelapor.trim(),
      identitasPelapor: identitasClean,
      kontakPelapor: kontakClean
    }
  };
}

module.exports = { validateLaporanPayload, cleanupUploadedFile };
