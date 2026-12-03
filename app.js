/* MyBajet
   Data disimpan dalam localStorage telefon/browser ini sahaja.

   Bentuk data (kunci "bajet-bulanan-v1"):
   {
     v: 1,
     sheets: {
       "2026-10": { items: [ { id, type: "in" | "out", name, amount, group, note, paid } ] }
     }
   }
   Kunci sheet ialah bulan gaji. Sheet bulan baru dicipta sendiri 2 hari sebelum
   tarikh gaji (lihat tarikh-gaji.js) dengan menyalin sheet sebelumnya, atau
   boleh disediakan lebih awal dengan butang di bawah senarai.

   Tetapan (kunci "bajet-bulanan-tetapan"): { bahasa, tema, utama }
*/
(() => {
  'use strict';

  const KUNCI_SIMPAN = 'bajet-bulanan-v1';
  const KUNCI_TETAPAN = 'bajet-bulanan-tetapan';
  // Versi aplikasi untuk footer. Naikkan bersama CACHE dalam sw.js setiap kali dikemas kini.
  const VERSI = 'v21';

  const $ = (id) => document.getElementById(id);

  /* ---------- Bahasa ---------- */

  const TEKS = {
    ms: {
      bulan: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'],
      bulanPendek: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'],
      hari: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'],

      bulanSebelum: 'Bulan sebelum',
      bulanSelepas: 'Bulan selepas',
      tetapan: 'Tetapan',
      pasang: 'Pasang MyBajet pada telefon',
      dipasang: 'MyBajet dah dipasang',

      hutang: 'Hutang',
      hutangNota: 'Rekod orang yang berhutang dengan kau, dan hutang kau dengan orang',
      orangHutang: 'Orang hutang aku',
      akuHutang: 'Aku hutang orang',
      bilOrang: '{n} orang',
      bakiH: 'Baki',
      dahBayarDari: 'Dah bayar RM {a} daripada RM {b}',
      terimaBayaran: 'Terima bayaran',
      bayarH: 'Bayar',
      akuBayar: 'Aku bayar',
      tambahHutang: 'Tambah hutang',
      editHutang: 'Edit hutang',
      dahSelesaiH: 'Dah selesai ({n})',
      tiadaHutangMasuk: 'Tiada sesiapa berhutang dengan kau. Tekan Tambah hutang untuk rekod.',
      tiadaHutangKeluar: 'Tiada hutang kau dengan orang. Tekan Tambah hutang untuk rekod.',
      sejarahMula: '{t}: hutang',
      sejarahBayar: '{s}: bayar',
      sejarahBelum: '{s}: belum bayar',
      ulangSetiap: 'Ulang RM {j} setiap bulan',
      bakiDari: 'baki {a} / {b}',
      belumDibuka: 'belum dibuka',
      dahDibuka: 'dah dibuka',
      bulanSemasaL: 'bulan semasa',
      dahBayarPct: 'Dah bayar RM {a} daripada RM {b} ({p}%)',
      dibahagi: 'Dibahagi',
      kolBayar: 'Bayar',
      kolBakiSelepas: 'Baki selepas',
      didahulukan: 'Dibayar dulu',
      giliran: 'Giliran {n}',
      ikutBakiLabel: '{p}% ikut baki',
      setiapBayaran: '{p}% setiap bayaran',
      dijadualkan: 'RM {j} disimpan untuk {s}. Masuk sendiri bila sheet itu dibuka.',
      dipisah: '{n} dipisahkan. Bayaran lama kekal.',
      gabDisimpan: 'Gabungan {n} disimpan',
      gabEdit: 'Edit gabungan',
      gabungkan: 'Gabungkan hutang',
      lencanaGab: 'Gabungan, {n} hutang',
      notaJadual: 'Sheet {s} belum dibuka. Bayaran ini disimpan dan masuk sendiri ke senarai {s} bila sheet itu dibuka.',
      notaLimpah: 'Bila satu hutang habis, bakinya dibayar kepada hutang yang masih ada.',
      pilihHutangGab: 'Pilih hutang ({a})',
      pisahkan: 'Pisahkan',
      ralatGab2: 'Pilih sekurang-kurangnya dua hutang.',
      ralatPeratus: 'Peratus mesti lebih 0 dan jumlahnya 100% (sekarang {p}%).',
      sahPisah: 'Pisahkan {n}?',
      sahPisahTeks: 'Hutang dalam gabungan ini jadi hutang berasingan semula. Bayaran lama kekal dengan pecahannya.',
      simpanUntuk: 'Simpan untuk {s}',
      ubahUlang: 'Ubah ulang',
      ulangBulanan: 'Ulang bulanan',
      ulangDihenti: 'Ulang bulanan dihentikan',
      ulangDisimpan: 'Ulang RM {j} setiap bulan',
      sejarahJadual: '{s}: dijadualkan',
      itemTerimaG: 'Terima bayaran {n}',
      itemBayarG: 'Bayar {n}',
      tarikhRekod: 'Untuk rekod sahaja.',
      masukBulan: 'Masuk ke bulan',
      fNamaGab: 'Nama gabungan',
      fNamaGabPh: 'cth. Hutang peribadi',
      caraBahagi: 'Cara bahagi setiap bayaran',
      caraBaki: 'Ikut baki',
      caraPeratus: 'Tetapkan peratus',
      caraKecil: 'Habiskan yang kecil dulu',
      ulangTajuk: 'Ulang setiap bulan',
      fJumlahUlang: 'Jumlah setiap bulan (RM)',
      ulangNota: 'Bayaran ini muncul sendiri dalam setiap bulan baru sehingga hutang habis.',
      kembali: 'Kembali',
      memuatDrive: 'Mengambil data dari Google Drive…',
      slipTajuk: 'Tampal slip gaji',
      slipBtnNota: 'Kemas kini jumlah dari slip bulan ini',
      slipNota: 'Salin semua teks slip gaji (gaji bersih, gaji kasar dan potongan), kemudian tampal di bawah. Susunan dan huruf besar tak penting.',
      slipTeksL: 'Teks slip',
      slipKlip: 'Tampal dari papan klip',
      slipKlipGagal: 'Tak dapat baca papan klip. Tekan lama dalam kotak dan pilih Tampal.',
      slipSemak: 'Semak',
      slipSemakTajuk: 'Semak perubahan',
      slipKosong: 'Tiada jumlah RM dijumpai dalam teks. Pastikan seluruh slip ditampal.',
      slipPadan: '<b>Slip padan.</b> Kasar {k} − potongan {p} = bersih {b}, sama dengan slip.',
      slipTakPadan: '<b>Tak padan.</b> Kasar {k} − potongan {p} = {c}, tapi slip kata bersih {b} (beza {d}). Mungkin ada row tertinggal masa salin.',
      slipTiadaSemak: 'Gaji kasar atau bersih tiada dalam teks, jadi semakan jumlah dilangkau.',
      slipBerubah: 'berubah',
      slipRowBaru: 'row baru',
      slipSama: 'sama',
      slipBerubahT: 'Berubah',
      slipIkutKasar: '(ikut gaji kasar)',
      slipBaruT: 'Row baru dalam slip ({n})',
      slipIniApa: 'Ini apa?',
      slipHilangT: 'Tiada dalam slip ({n})',
      slipBuang: 'Buang bulan ini',
      slipKekal: 'Kekalkan',
      slipPadananT: 'Nama slip dipadankan',
      slipDanLagi: 'dan {n} lagi',
      slipLihatSemua: 'Lihat semua / betulkan padanan',
      slipSamaPotong: 'Sama dengan: {n}',
      slipSamaPend: 'Pendapatan: {n}',
      slipBaruPotong: 'Tambah sebagai potongan baru',
      slipBaruPend: 'Tambah sebagai pendapatan baru',
      slipAbai: 'Abaikan',
      slipKemas: 'Kemas kini {n} jumlah',
      slipTiadaUbah: 'Tiada perubahan, simpan padanan',
      slipTiadaUbahToast: 'Semua jumlah dah sama dengan slip',
      slipDikemas: 'Slip gaji: {n} perubahan disimpan',
      bulanL: 'Bulan',
      ubBulanNota: 'Tekan ‹ atau › untuk pindah sebulan ke belakang atau ke depan. Bulan yang belum dibuka jadi bayaran dijadualkan.',
      dahDibayar: 'Dah dibayar',
      dahDibayarTerus: 'Dah dibayar, tanda selesai terus',
      bulanLepasL: 'bulan lepas',
      bulanSekarang: 'bulan sekarang',
      dijadualkanL: 'dijadualkan',
      dipindahDari: 'dipindah dari {s}',
      pindahKe: 'Pindah ke {s}',
      dipindahJadual: 'Bayaran dipindah ke {s} (dijadualkan)',
      tandaDahBayar: 'Tanda RM {j} dah dibayar',
      ditandaDahBayar: '{n} bayaran ditanda dah dibayar',
      versiBaru: 'Semak versi baru',
      memuatVersi: 'Memuat versi terbaru…',
      harian: 'Belanja harian',
      harianStrip: 'Belanja harian: baki {b} / {j}',
      harianSehari: 'Boleh belanja {s} sehari lagi, {n} hari',
      harianHabis: 'Duit belanja harian dah habis',
      harianGuna: 'Guna {g} · baki {b}',
      harianDahGuna: 'Dah guna RM {g} daripada RM {j}',
      harianSehariKotak: 'boleh belanja sehari',
      harianHariIniKotak: 'belanja hari ini',
      harianHariLagi: '{n} hari lagi sampai gaji seterusnya ({t}).',
      harianPecah: 'Belanja bulanan RM {a}',
      harianPecahTopup: ' + topup RM {a}',
      harianPecahBawa: ' + bawa RM {a}',
      harianKosong: 'Belum ada belanja dicatat bulan ni.',
      harianCatat: '+ Catat belanja',
      harianTopup: '+ Topup',
      harianBawa: 'Bawa baki ke bulan depan',
      harianBawaNota: 'Kalau tak habis, baki tambah ke duit bulan depan. Kalau terlebih, ditolak.',
      harianTutup: 'Tutup',
      harianLain: '+ Lain',
      harianKembali: 'Kembali ke menu utama',
      harianHariIni: 'Hari ini',
      harianSemalam: 'Semalam',
      harianCatatTajuk: 'Catat belanja',
      harianTopupTajuk: 'Topup duit belanja',
      harianUbahTajuk: 'Ubah belanja',
      harianUbahTopup: 'Ubah topup',
      harianBerapa: 'Berapa (RM)',
      harianBerapaMasuk: 'Berapa masuk (RM)',
      harianUntukApa: 'Untuk apa',
      harianDariMana: 'Duit dari mana',
      harianNota: 'Nota (pilihan)',
      harianTarikh: 'Tarikh',
      harianBakiSelepas: 'Baki selepas ini',
      harianBakiTopup: 'Baki selepas topup',
      harianNotaTopup: 'Topup cuma masuk duit belanja harian. Senarai gaji utama dan "Belum selesai" tak berubah.',
      harianTiadaItem: 'Tiada item "Belanja bulanan" dalam senarai bulan ni, jadi duit harian bermula dari topup sahaja.',
      harianRalat: 'Masukkan jumlah lebih daripada 0.',
      harianDicatat: 'Dicatat RM {j}',
      harianTopupMasuk: 'Topup RM {j} masuk ke belanja harian',
      harianDipadam: 'Dipadam',
      harianNotaMenu: 'Catat belanja harian, ditolak dari Belanja bulanan',
      kHarianTopup: 'Masukkan juga ke duit belanja harian (topup)',
      sumberHutang: 'Bayar hutang',
      hentikanUlang: 'Hentikan ulang',
      jumlahPct: 'Jumlah',
      fArah: 'Siapa hutang siapa',
      fNamaOrang: 'Nama',
      fJumlahHutang: 'Jumlah hutang (RM)',
      fTarikh: 'Tarikh',
      fTelefon: 'No. telefon (untuk peringatan WhatsApp)',
      fTelefonPh: 'cth. 0123456789',
      fHutang: 'Hutang',
      fBayarBerapa: 'Bayar berapa (RM)',
      fTerimaBerapa: 'Terima berapa (RM)',
      penuh: 'Penuh RM {j}',
      bakiSelepas: 'Baki selepas ini',
      ulangKotak: 'Ulang jumlah ini setiap bulan sehingga habis',
      masukKe: 'Masuk ke {s}',
      itemTerima: '{n} bayar hutang',
      itemBayar: 'Bayar hutang {n}',
      chipBaki: 'Hutang, baki RM {j}',
      chipSelepas: 'Hutang, baki RM {j} selepas ini',
      ralatJumlahHutang: 'Jumlah hutang mesti lebih daripada 0.',
      ralatPilihHutang: 'Pilih hutang dulu.',
      ralatLebihBaki: 'Jumlah lebih daripada baki RM {j}.',
      ralatBayar0: 'Jumlah mesti lebih daripada 0.',
      hutangDisimpan: 'Hutang {n} disimpan',
      bayaranMasuk: 'RM {j} dimasukkan ke {s}',
      sahPadamHutang: 'Padam hutang {n}?',
      sahPadamHutangTeks: 'Rekod hutang ini dibuang. Bayaran yang dah dimasukkan dalam senarai bulanan kekal, tapi tak lagi dikaitkan.',
      hutangDipadam: 'Hutang {n} dipadam',
      ingatkan: 'Ingatkan melalui WhatsApp',
      ubahBayaran: 'Ubah bayaran',
      ubahBayaranNota: '{n}, {s}',
      padamBayaran: 'Padam bayaran',
      sahPadamBayaran: 'Padam bayaran RM {j} ({s})?',
      sahPadamBayaranTeks: 'Bayaran ini dibuang dari senarai {s} dan baki hutang naik semula.',
      bayaranDisimpan: 'Bayaran disimpan',
      bayaranDipadam: 'Bayaran dipadam',
      ketikUbah: 'Tekan untuk ubah',
      fTarikhBayar: 'Tarikh bayaran',
      dipindahKe: 'Bayaran dipindah ke {s}',
      waTeks: 'Salam\nSekadar peringatan, hutang anda masih berbaki RM{j}. Sila jelaskan keseluruhan atau sebahagian hutang tersebut.\nTerima kasih.\n\n_Peringatan ini dihantar secara automatik melalui aplikasi MyBajet_',
      tiadaAktifBayar: 'Tiada hutang yang belum selesai untuk dipilih.',

      potong: 'Potongan gaji',
      potongPendek: 'Potongan',
      potongNota: 'Dipotong terus daripada gaji sebelum masuk ke bank. Tak dikira dalam belum selesai.',
      gajiKasar: 'Kasar RM {j}. Tekan untuk butiran',
      butiranTajuk: 'Butiran gaji, {s}',
      gajiBersih: 'Gaji bersih',
      pendapatan: 'Pendapatan',
      jumlahKasar: 'Jumlah kasar',
      jumlahPotongan: 'Jumlah potongan',
      tambahPendapatan: 'Tambah pendapatan',
      namaPendapatan: 'Nama pendapatan',
      buangBaris: 'Buang {n}',
      potongUbah: 'Ubah potongan dengan ikon pensel dalam senarai Potongan gaji.',
      tiadaPotongan: 'Belum ada potongan gaji.',
      butiranDisimpan: 'Butiran gaji disimpan',
      ralatPendapatan: 'Setiap pendapatan perlu nama dan jumlah yang betul.',
      naikApril: ' Gaji pokok dinaikkan RM250 (kenaikan April).',
      kategori: 'Kategori',
      urusKategori: 'Urus kategori',
      urusKategoriNota: 'Tambah, tukar nama, susun dan padam kategori duit keluar',
      kategoriNota: 'Tukar nama terus pada kotak. Anak panah untuk susun. Tukar nama atau padam berkuat kuasa untuk semua bulan.',
      kategoriBaru: 'Kategori baru',
      tambahKategori: 'Tambah',
      naik: 'Naik',
      turun: 'Turun',
      kategoriAda: 'Kategori {n} dah ada.',
      kategoriDitambah: 'Kategori {n} ditambah',
      kategoriDitukar: 'Kategori ditukar ke {n}',
      sahPadamKategori: 'Padam kategori {n}?',
      sahPadamKategoriTeks: '{c} item dalam kategori ini (semua bulan) akan jadi tanpa kategori. Item tak dipadam.',
      kategoriDipadam: 'Kategori {n} dipadam',
      tanpaPilihan: '(Tanpa kategori)',
      sahGantiSenaraiGabung: 'Senarai bulan ini akan diganti dengan susunan dari fail. Item yang sama nama kekalkan jumlah, catatan dan tanda selesai sekarang.',

      selaras: 'Selaras antara peranti',
      selarasMati: 'Data hanya disimpan dalam peranti ini. Sambung Google Drive untuk guna data yang sama di phone dan PC.',
      selarasHidup: 'Disambung ke Google Drive. Data disimpan dalam folder tersembunyi khas apps ini dalam Drive kau.',
      selarasHidupEmel: 'Disambung ke Google Drive sebagai {e}. Data disimpan dalam folder tersembunyi khas apps ini dalam Drive kau.',
      sambung: 'Sambung Google Drive',
      sambungNota: 'Log masuk dengan akaun Google yang sama di setiap peranti',
      selarasKini: 'Selaras sekarang',
      selarasTerakhir: 'Kali terakhir diselaras: {m}',
      selarasBelum: 'Belum pernah diselaras',
      putus: 'Putuskan sambungan',
      putusNota: 'Data kekal dalam peranti ini dan dalam Drive',
      sahPutusTajuk: 'Putuskan sambungan Google Drive?',
      sahPutusTeks: 'Peranti ini berhenti selaras. Data dalam peranti ini dan dalam Drive tak dipadam.',
      disambung: 'Disambung ke Google Drive',
      diputus: 'Sambungan Google Drive diputuskan',
      sambungGagal: 'Tak dapat sambung ke Google. Semak internet dan cuba lagi.',
      sambungBatal: 'Log masuk Google dibatalkan',
      statusOk: 'Diselaras',
      statusJalan: 'Menyelaras',
      statusPerlu: 'Ketik untuk selaras',
      statusGagal: 'Gagal selaras',
      selarasBezaTajuk: 'Data dalam Drive dan peranti ini berbeza',
      selarasBezaTeks: 'Data Drive dikemas kini {j}. Data peranti ini dikemas kini {l}. Pilih yang mana nak diguna; yang satu lagi akan diganti.',
      gunaDrive: 'Guna data Drive',
      gunaPeranti: 'Guna data peranti ini',
      selarasDimuat: 'Data dari Google Drive dimuatkan',
      selarasMenang: 'Data lebih baru dari peranti lain dimuatkan',
      keSemasa: 'Pergi ke bulan semasa',

      mulaTajuk: 'Belum ada senarai bayaran',
      mulaTeks: 'Import senarai sedia ada, atau mula kosong dan tambah item satu per satu. Kalau dah guna MyBajet dengan Google Drive di peranti lain, ambil data dari situ.',
      mulaDrive: 'Ambil data dari Google Drive',
      mulaImport: 'Import senarai',
      mulaKosong: 'Mula dengan senarai kosong',

      belum: 'Belum selesai',
      semuaBayar: 'Semua dah selesai',
      masuk: 'Duit masuk',
      keluar: 'Duit keluar',
      masukPendek: 'Masuk',
      keluarPendek: 'Keluar',
      baki: 'Baki',
      petunjukBayar: 'Selesai',
      cara: 'Leret kiri atau tekan 2 kali untuk tanda selesai. Leret kanan untuk padam. Tekan lama nama kumpulan untuk selesaikan semua.',
      jalurNota: '{a} daripada {b} selesai',
      jalurPenuh: 'Selesai {a} daripada {b} bayaran, RM {j}',
      jalurKosong: 'Belum ada bayaran dalam senarai',
      kosongMasuk: 'Belum ada duit masuk. Tekan Tambah item dan pilih Duit masuk.',
      kosongKeluar: 'Belum ada bayaran. Tekan Tambah item untuk masukkan bayaran bulanan.',
      tanpaKumpulan: 'Lain-lain',
      tanpaNama: 'Tanpa nama',

      tambah: 'Tambah item',
      edit: 'Edit item',
      editAria: 'Edit {n}',
      fJenis: 'Jenis',
      fNama: 'Nama',
      fNamaPh: 'cth. Bil TNB',
      fJumlah: 'Jumlah (RM)',
      fKumpulan: 'Kategori',
      fKumpulanPh: 'cth. Bil, Transfer, Simpan',
      fCatatan: 'Catatan',
      fCatatanPh: 'Tak wajib',
      dahBayar: 'Dah selesai',
      padam: 'Padam',
      batal: 'Batal',
      simpan: 'Simpan',
      tutup: 'Tutup',
      buatAsal: 'Buat asal',
      ralatNama: 'Isi nama item dulu.',
      ralatJumlah: 'Jumlah mesti nombor sahaja, contoh 150 atau 150.50.',
      disimpan: 'Disimpan',
      ditambah: '{n} ditambah',
      dipadam: '{n} dipadam',

      aksiSelesai: 'Selesai',
      aksiBatalSelesai: 'Batal selesai',
      sahPadamTajuk: 'Padam {n}?',
      sahPadamTeks: 'Item ini dibuang dari senarai {s} sahaja. Bulan lain tak terusik.',
      semuaAria: 'Selesaikan semua dalam {g}',
      sahSemuaTajuk: 'Selesaikan semua dalam {g}?',
      sahSemuaTeks: '{n} bayaran berjumlah RM {j} akan ditanda selesai.',
      sahSemuaYa: 'Selesai semua',
      sahBatalSemuaTajuk: 'Batalkan tanda selesai dalam {g}?',
      sahBatalSemuaTeks: 'Semua {n} bayaran dalam kumpulan ini akan jadi belum selesai.',
      sahBatalSemuaYa: 'Batalkan semua',
      semuaSelesai: '{g}: {n} bayaran ditanda selesai',
      semuaBatal: '{g}: tanda selesai dibatalkan',

      tarikhGaji: 'Tarikh gaji',
      gajiLihat: 'Lihat dan isi tarikh gaji',
      gajiLihatNota: 'Semak tarikh gaji setiap bulan, dan isi tarikh tahun baru bila pekeliling keluar.',
      tahunSebelum: 'Tahun sebelum',
      tahunSelepas: 'Tahun selepas',
      gajiRasmi: 'Ikut pekeliling rasmi. Tukar nombor hari bulan kalau ada pindaan.',
      gajiSendiri: 'Diisi sendiri dalam telefon ini.',
      gajiTiada: 'Belum ada tarikh untuk {y}. Apps guna {d} hb setiap bulan sehingga diisi di sini.',
      gajiAnggar: 'Anggaran sahaja, belum ada pekeliling {y}. Dikira daripada corak tarikh gaji tahun-tahun lepas dan tarikh perayaan {y}. Betulkan di sini bila pekeliling keluar.',
      anggaran: ' (anggaran)',
      akanAnggar: ' Tarikh ini anggaran.',
      perayaan: { tbc: 'Tahun Baharu Cina', puasa: 'Hari Raya Puasa', haji: 'Hari Raya Haji', deepavali: 'Deepavali', krismas: 'Krismas', muharram: 'Awal Muharram' },
      gajiAsal: 'Guna tarikh asal',
      gajiRalat: 'Hari bulan untuk {b} mesti antara 1 dan {n}.',
      gajiDisimpan: 'Tarikh gaji {y} disimpan',
      gajiDipulih: 'Tarikh gaji {y} kembali ikut pekeliling',

      gajiLagi: 'Gaji masuk {t}, lagi {n} hari',
      gajiEsok: 'Gaji masuk esok, {t}',
      gajiHariIni: 'Gaji masuk hari ini',
      gajiDah: 'Gaji dah masuk {t}',
      gajiBiasa: 'Gaji {t}',

      akanMuncul: 'Sheet {s} muncul sendiri pada {b}, {h} hari sebelum gaji {g}. Nak siapkan senarai lebih awal, sediakan sekarang.',
      sediaSekarang: 'Sediakan sheet {s} sekarang',
      dahSedia: 'Sheet {s} dah disediakan. Ia jadi muka utama pada {b}.',
      bukaSheet: 'Buka sheet {s}',
      awal: 'Disediakan awal. Sheet ini jadi muka utama pada {b}.',
      padamSheetNota: 'Sheet ini salinan {d} semasa ia disediakan. Padam kalau nak salin semula nanti.',
      padamSheet: 'Padam sheet ini',
      sheetSedia: 'Sheet {s} dah sedia, disalin dari {d}.',
      kiniUtama: 'Sheet {s} kini di muka utama.',
      sheetDipadam: 'Sheet {s} dipadam',

      bahasa: 'Bahasa',
      paparan: 'Paparan',
      temaSistem: 'Ikut sistem',
      temaTerang: 'Terang',
      temaGelap: 'Gelap',
      data: 'Data',
      dataNota: 'Simpan salinan sekali-sekala sebagai sandaran, terutama kalau tak guna selaras Google Drive.',
      eksport: 'Simpan salinan',
      eksportNota: 'Muat turun semua bulan sebagai satu fail',
      import: 'Import fail',
      importNota: 'Masukkan senarai awal, atau pulihkan dari salinan',
      tiadaData: 'Belum ada data untuk disimpan.',
      salinanDisimpan: 'Salinan disimpan sebagai {f}',
      failRosak: 'Fail ini tak dapat dibaca. Pilih fail .json dari MyBajet.',
      failTiadaBulan: 'Fail ini tak ada data bulan di dalamnya.',
      failBukan: 'Fail ini bukan fail MyBajet.',
      sahGantiSemua: 'Ganti semua data dengan data dari fail?',
      sahGantiSemuaTeks: 'Semua bulan dalam apps ini akan diganti dengan isi fail.',
      sahGantiSenarai: 'Ganti senarai {s}?',
      sahGantiSenaraiTeks: 'Senarai bulan ini akan diganti dengan senarai dari fail.',
      ganti: 'Ganti',
      dipulihkan: 'Data dipulihkan, {n} bulan',
      dimasukkan: '{n} item dimasukkan ke {s}',
      takDapatSimpan: 'Tak dapat simpan. Storan browser penuh atau disekat.',
    },

    en: {
      bulan: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      bulanPendek: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      hari: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],

      bulanSebelum: 'Previous month',
      bulanSelepas: 'Next month',
      tetapan: 'Settings',
      pasang: 'Install MyBajet on this phone',
      dipasang: 'MyBajet installed',

      hutang: 'Debts',
      hutangNota: 'Track people who owe you, and what you owe others',
      orangHutang: 'Owed to me',
      akuHutang: 'I owe',
      bilOrang: '{n} people',
      bakiH: 'Balance',
      dahBayarDari: 'Paid RM {a} of RM {b}',
      terimaBayaran: 'Receive payment',
      bayarH: 'Pay',
      akuBayar: 'I pay',
      tambahHutang: 'Add debt',
      editHutang: 'Edit debt',
      dahSelesaiH: 'Settled ({n})',
      tiadaHutangMasuk: 'Nobody owes you anything. Tap Add debt to record one.',
      tiadaHutangKeluar: 'You owe nobody. Tap Add debt to record one.',
      sejarahMula: '{t}: borrowed',
      sejarahBayar: '{s}: paid',
      sejarahBelum: '{s}: not paid yet',
      ulangSetiap: 'Repeats RM {j} every month',
      bakiDari: 'balance {a} / {b}',
      belumDibuka: 'not opened yet',
      dahDibuka: 'already open',
      bulanSemasaL: 'current month',
      dahBayarPct: 'Paid RM {a} of RM {b} ({p}%)',
      dibahagi: 'Split',
      kolBayar: 'Pay',
      kolBakiSelepas: 'Balance after',
      didahulukan: 'Paid first',
      giliran: 'Turn {n}',
      ikutBakiLabel: '{p}% by balance',
      setiapBayaran: '{p}% of each payment',
      dijadualkan: "RM {j} saved for {s}. It's added when that sheet opens.",
      dipisah: '{n} split apart. Old payments stay.',
      gabDisimpan: 'Group {n} saved',
      gabEdit: 'Edit group',
      gabungkan: 'Group debts',
      lencanaGab: 'Group, {n} debts',
      notaJadual: "The {s} sheet isn't open yet. This payment is saved and added to {s} automatically when that sheet opens.",
      notaLimpah: 'When one debt is paid off, its share goes to the debts that remain.',
      pilihHutangGab: 'Choose debts ({a})',
      pisahkan: 'Split apart',
      ralatGab2: 'Choose at least two debts.',
      ralatPeratus: 'Each percentage must be above 0 and add up to 100% (now {p}%).',
      sahPisah: 'Split {n} apart?',
      sahPisahTeks: 'The debts in this group become separate again. Old payments keep their split.',
      simpanUntuk: 'Save for {s}',
      ubahUlang: 'Change repeat',
      ulangBulanan: 'Repeat monthly',
      ulangDihenti: 'Monthly repeat stopped',
      ulangDisimpan: 'Repeats RM {j} every month',
      sejarahJadual: '{s}: scheduled',
      itemTerimaG: 'Receive payment {n}',
      itemBayarG: 'Pay {n}',
      tarikhRekod: 'For your records only.',
      masukBulan: 'Add to month',
      fNamaGab: 'Group name',
      fNamaGabPh: 'e.g. Personal debts',
      caraBahagi: 'How to split each payment',
      caraBaki: 'By balance',
      caraPeratus: 'Set percentages',
      caraKecil: 'Smallest first',
      ulangTajuk: 'Repeat every month',
      fJumlahUlang: 'Amount each month (RM)',
      ulangNota: 'This payment appears by itself in every new month until the debt is paid off.',
      kembali: 'Back',
      memuatDrive: 'Getting your data from Google Drive…',
      slipTajuk: 'Paste payslip',
      slipBtnNota: 'Update amounts from this month\'s payslip',
      slipNota: 'Copy all the payslip text (net pay, gross pay and deductions), then paste it below. Order and capital letters don\'t matter.',
      slipTeksL: 'Payslip text',
      slipKlip: 'Paste from clipboard',
      slipKlipGagal: 'Couldn\'t read the clipboard. Long-press in the box and choose Paste.',
      slipSemak: 'Check',
      slipSemakTajuk: 'Review changes',
      slipKosong: 'No RM amounts found in the text. Make sure the whole payslip is pasted.',
      slipPadan: '<b>Payslip adds up.</b> Gross {k} − deductions {p} = net {b}, same as the payslip.',
      slipTakPadan: '<b>Doesn\'t add up.</b> Gross {k} − deductions {p} = {c}, but the payslip says net {b} (off by {d}). A row may have been missed when copying.',
      slipTiadaSemak: 'No gross or net pay in the text, so the total check was skipped.',
      slipBerubah: 'changed',
      slipRowBaru: 'new rows',
      slipSama: 'same',
      slipBerubahT: 'Changed',
      slipIkutKasar: '(from gross pay)',
      slipBaruT: 'New rows in payslip ({n})',
      slipIniApa: 'What is this?',
      slipHilangT: 'Not in payslip ({n})',
      slipBuang: 'Remove this month',
      slipKekal: 'Keep',
      slipPadananT: 'Payslip names matched',
      slipDanLagi: 'and {n} more',
      slipLihatSemua: 'See all / fix matches',
      slipSamaPotong: 'Same as: {n}',
      slipSamaPend: 'Income: {n}',
      slipBaruPotong: 'Add as new deduction',
      slipBaruPend: 'Add as new income',
      slipAbai: 'Ignore',
      slipKemas: 'Update {n} amounts',
      slipTiadaUbah: 'No changes, save matches',
      slipTiadaUbahToast: 'All amounts already match the payslip',
      slipDikemas: 'Payslip: {n} changes saved',
      bulanL: 'Month',
      ubBulanNota: 'Tap ‹ or › to move it one month back or forward. A month not opened yet makes it a scheduled payment.',
      dahDibayar: 'Already paid',
      dahDibayarTerus: 'Already paid, mark as done',
      bulanLepasL: 'last month',
      bulanSekarang: 'current month',
      dijadualkanL: 'scheduled',
      dipindahDari: 'moved from {s}',
      pindahKe: 'Move to {s}',
      dipindahJadual: 'Payment moved to {s} (scheduled)',
      tandaDahBayar: 'Mark RM {j} as paid',
      ditandaDahBayar: '{n} payments marked as paid',
      versiBaru: 'Check for new version',
      memuatVersi: 'Loading the latest version…',
      harian: 'Daily spending',
      harianStrip: 'Daily spending: balance {b} / {j}',
      harianSehari: 'You can spend {s} a day, {n} days left',
      harianHabis: 'Daily spending money is used up',
      harianGuna: 'Used {g} · left {b}',
      harianDahGuna: 'Used RM {g} of RM {j}',
      harianSehariKotak: 'to spend per day',
      harianHariIniKotak: 'spent today',
      harianHariLagi: '{n} days until next payday ({t}).',
      harianPecah: 'Monthly spending RM {a}',
      harianPecahTopup: ' + top-up RM {a}',
      harianPecahBawa: ' + carried RM {a}',
      harianKosong: 'No spending logged this month.',
      harianCatat: '+ Log spending',
      harianTopup: '+ Top up',
      harianBawa: 'Carry balance to next month',
      harianBawaNota: 'Anything left is added to next month. Overspending is deducted.',
      harianTutup: 'Close',
      harianLain: '+ Other',
      harianKembali: 'Back to main menu',
      harianHariIni: 'Today',
      harianSemalam: 'Yesterday',
      harianCatatTajuk: 'Log spending',
      harianTopupTajuk: 'Top up spending money',
      harianUbahTajuk: 'Edit spending',
      harianUbahTopup: 'Edit top-up',
      harianBerapa: 'Amount (RM)',
      harianBerapaMasuk: 'Amount in (RM)',
      harianUntukApa: 'What for',
      harianDariMana: 'Where from',
      harianNota: 'Note (optional)',
      harianTarikh: 'Date',
      harianBakiSelepas: 'Balance after this',
      harianBakiTopup: 'Balance after top-up',
      harianNotaTopup: 'Top-ups only go into daily spending. The main payment list and "Still to pay" do not change.',
      harianTiadaItem: 'There is no "Belanja bulanan" item in this month, so daily money starts from top-ups only.',
      harianRalat: 'Enter an amount above 0.',
      harianDicatat: 'Logged RM {j}',
      harianTopupMasuk: 'Top-up RM {j} added to daily spending',
      harianDipadam: 'Deleted',
      harianNotaMenu: 'Log daily spending, deducted from Belanja bulanan',
      kHarianTopup: 'Also add to daily spending money (top-up)',
      sumberHutang: 'Debt payment',
      hentikanUlang: 'Stop repeating',
      jumlahPct: 'Total',
      fArah: 'Who owes whom',
      fNamaOrang: 'Name',
      fJumlahHutang: 'Amount owed (RM)',
      fTarikh: 'Date',
      fTelefon: 'Phone number (for WhatsApp reminders)',
      fTelefonPh: 'e.g. 0123456789',
      fHutang: 'Debt',
      fBayarBerapa: 'Pay how much (RM)',
      fTerimaBerapa: 'Receive how much (RM)',
      penuh: 'Full RM {j}',
      bakiSelepas: 'Balance after this',
      ulangKotak: 'Repeat this amount every month until it is paid off',
      masukKe: 'Add to {s}',
      itemTerima: '{n} repays debt',
      itemBayar: 'Repay {n}',
      chipBaki: 'Debt, balance RM {j}',
      chipSelepas: 'Debt, balance RM {j} after this',
      ralatJumlahHutang: 'The amount owed must be more than 0.',
      ralatPilihHutang: 'Choose a debt first.',
      ralatLebihBaki: 'The amount is more than the balance of RM {j}.',
      ralatBayar0: 'The amount must be more than 0.',
      hutangDisimpan: 'Debt {n} saved',
      bayaranMasuk: 'RM {j} added to {s}',
      sahPadamHutang: 'Delete the debt for {n}?',
      sahPadamHutangTeks: 'The debt record is removed. Payments already in your monthly lists stay, but are no longer linked.',
      hutangDipadam: 'Debt for {n} deleted',
      ingatkan: 'Remind on WhatsApp',
      ubahBayaran: 'Edit payment',
      ubahBayaranNota: '{n}, {s}',
      padamBayaran: 'Delete payment',
      sahPadamBayaran: 'Delete the RM {j} payment ({s})?',
      sahPadamBayaranTeks: 'The payment is removed from the {s} list and the debt balance goes back up.',
      bayaranDisimpan: 'Payment saved',
      bayaranDipadam: 'Payment deleted',
      ketikUbah: 'Tap to edit',
      fTarikhBayar: 'Payment date',
      dipindahKe: 'Payment moved to {s}',
      waTeks: 'Salam\nSekadar peringatan, hutang anda masih berbaki RM{j}. Sila jelaskan keseluruhan atau sebahagian hutang tersebut.\nTerima kasih.\n\n_Peringatan ini dihantar secara automatik melalui aplikasi MyBajet_',
      tiadaAktifBayar: 'There are no unsettled debts to choose from.',

      potong: 'Salary deductions',
      potongPendek: 'Deductions',
      potongNota: 'Taken straight from the salary before it reaches the bank. Not counted in still to pay.',
      gajiKasar: 'Gross RM {j}. Tap for details',
      butiranTajuk: 'Salary details, {s}',
      gajiBersih: 'Net salary',
      pendapatan: 'Earnings',
      jumlahKasar: 'Gross total',
      jumlahPotongan: 'Total deductions',
      tambahPendapatan: 'Add earning',
      namaPendapatan: 'Earning name',
      buangBaris: 'Remove {n}',
      potongUbah: 'Change deductions with the pencil icon in the Salary deductions list.',
      tiadaPotongan: 'No salary deductions yet.',
      butiranDisimpan: 'Salary details saved',
      ralatPendapatan: 'Each earning needs a name and a valid amount.',
      naikApril: ' Basic pay raised by RM250 (April increment).',
      kategori: 'Categories',
      urusKategori: 'Manage categories',
      urusKategoriNota: 'Add, rename, reorder and delete money-out categories',
      kategoriNota: 'Rename directly in the box. Use the arrows to reorder. Renaming or deleting applies to every month.',
      kategoriBaru: 'New category',
      tambahKategori: 'Add',
      naik: 'Move up',
      turun: 'Move down',
      kategoriAda: 'Category {n} already exists.',
      kategoriDitambah: 'Category {n} added',
      kategoriDitukar: 'Category renamed to {n}',
      sahPadamKategori: 'Delete category {n}?',
      sahPadamKategoriTeks: '{c} items in this category (all months) will have no category. No items are deleted.',
      kategoriDipadam: 'Category {n} deleted',
      tanpaPilihan: '(No category)',
      sahGantiSenaraiGabung: "This month's list will be replaced with the layout from the file. Items with the same name keep their current amount, note and paid mark.",

      selaras: 'Sync between devices',
      selarasMati: 'Data is stored on this device only. Connect Google Drive to use the same data on your phone and PC.',
      selarasHidup: 'Connected to Google Drive. Data is kept in a hidden folder in your Drive that only this app uses.',
      selarasHidupEmel: 'Connected to Google Drive as {e}. Data is kept in a hidden folder in your Drive that only this app uses.',
      sambung: 'Connect Google Drive',
      sambungNota: 'Sign in with the same Google account on each device',
      selarasKini: 'Sync now',
      selarasTerakhir: 'Last synced: {m}',
      selarasBelum: 'Not synced yet',
      putus: 'Disconnect',
      putusNota: 'Your data stays on this device and in Drive',
      sahPutusTajuk: 'Disconnect Google Drive?',
      sahPutusTeks: 'This device stops syncing. Nothing is deleted from this device or from Drive.',
      disambung: 'Connected to Google Drive',
      diputus: 'Google Drive disconnected',
      sambungGagal: "Couldn't reach Google. Check your connection and try again.",
      sambungBatal: 'Google sign-in was cancelled',
      statusOk: 'Synced',
      statusJalan: 'Syncing',
      statusPerlu: 'Tap to sync',
      statusGagal: 'Sync failed',
      selarasBezaTajuk: 'Drive and this device have different data',
      selarasBezaTeks: 'Drive data was last changed {j}. This device was last changed {l}. Choose which to keep; the other will be replaced.',
      gunaDrive: 'Use Drive data',
      gunaPeranti: "Use this device's data",
      selarasDimuat: 'Data loaded from Google Drive',
      selarasMenang: 'Newer data from another device was loaded',
      keSemasa: 'Go to the current month',

      mulaTajuk: 'No payment list yet',
      mulaTeks: 'Import an existing list, or start empty and add items one at a time. If you already use MyBajet with Google Drive on another device, load your data from there.',
      mulaDrive: 'Load data from Google Drive',
      mulaImport: 'Import a list',
      mulaKosong: 'Start with an empty list',

      belum: 'Still to pay',
      semuaBayar: 'All paid',
      masuk: 'Money in',
      keluar: 'Money out',
      masukPendek: 'In',
      keluarPendek: 'Out',
      baki: 'Balance',
      petunjukBayar: 'Paid',
      cara: 'Swipe left or double tap to mark paid. Swipe right to delete. Press and hold a group name to mark the whole group paid.',
      jalurNota: '{a} of {b} paid',
      jalurPenuh: 'Paid {a} of {b} payments, RM {j}',
      jalurKosong: 'No payments in the list yet',
      kosongMasuk: 'No money in yet. Tap Add item and choose Money in.',
      kosongKeluar: 'No payments yet. Tap Add item to enter your monthly payments.',
      tanpaKumpulan: 'Other',
      tanpaNama: 'Untitled',

      tambah: 'Add item',
      edit: 'Edit item',
      editAria: 'Edit {n}',
      fJenis: 'Type',
      fNama: 'Name',
      fNamaPh: 'e.g. Electricity bill',
      fJumlah: 'Amount (RM)',
      fKumpulan: 'Category',
      fKumpulanPh: 'e.g. Bills, Transfers, Savings',
      fCatatan: 'Note',
      fCatatanPh: 'Optional',
      dahBayar: 'Paid',
      padam: 'Delete',
      batal: 'Cancel',
      simpan: 'Save',
      tutup: 'Close',
      buatAsal: 'Undo',
      ralatNama: 'Enter a name for the item.',
      ralatJumlah: 'Amount must be a number, for example 150 or 150.50.',
      disimpan: 'Saved',
      ditambah: '{n} added',
      dipadam: '{n} deleted',

      aksiSelesai: 'Paid',
      aksiBatalSelesai: 'Not paid',
      sahPadamTajuk: 'Delete {n}?',
      sahPadamTeks: 'This removes the item from the {s} list only. Other months are not affected.',
      semuaAria: 'Mark everything in {g} as paid',
      sahSemuaTajuk: 'Mark everything in {g} as paid?',
      sahSemuaTeks: '{n} payments totalling RM {j} will be marked paid.',
      sahSemuaYa: 'Mark all paid',
      sahBatalSemuaTajuk: 'Unmark everything in {g}?',
      sahBatalSemuaTeks: 'All {n} payments in this group will go back to not paid.',
      sahBatalSemuaYa: 'Unmark all',
      semuaSelesai: '{g}: {n} payments marked paid',
      semuaBatal: '{g}: paid marks removed',

      tarikhGaji: 'Payday dates',
      gajiLihat: 'View and enter payday dates',
      gajiLihatNota: 'Check each month\'s payday, and enter a new year\'s dates when the circular is out.',
      tahunSebelum: 'Previous year',
      tahunSelepas: 'Next year',
      gajiRasmi: 'From the official circular. Change a day number if a date is revised.',
      gajiSendiri: 'Entered on this phone.',
      gajiTiada: 'No dates for {y} yet. The app uses the {d}th of every month until you enter them here.',
      gajiAnggar: 'An estimate only; there is no circular for {y} yet. Worked out from the pattern of earlier years and the {y} festival dates. Correct it here when the circular is out.',
      anggaran: ' (estimate)',
      akanAnggar: ' These dates are an estimate.',
      perayaan: { tbc: 'Chinese New Year', puasa: 'Hari Raya Puasa', haji: 'Hari Raya Haji', deepavali: 'Deepavali', krismas: 'Christmas', muharram: 'Awal Muharram' },
      gajiAsal: 'Use original dates',
      gajiRalat: 'The day for {b} must be between 1 and {n}.',
      gajiDisimpan: 'Payday dates for {y} saved',
      gajiDipulih: 'Payday dates for {y} back to the circular',

      gajiLagi: 'Payday {t}, in {n} days',
      gajiEsok: 'Payday tomorrow, {t}',
      gajiHariIni: 'Payday is today',
      gajiDah: 'Paid on {t}',
      gajiBiasa: 'Payday {t}',

      akanMuncul: 'The {s} sheet appears on its own on {b}, {h} days before payday on {g}. To get the list ready sooner, prepare it now.',
      sediaSekarang: 'Prepare the {s} sheet now',
      dahSedia: 'The {s} sheet is ready. It becomes the main page on {b}.',
      bukaSheet: 'Open the {s} sheet',
      awal: 'Prepared early. This sheet becomes the main page on {b}.',
      padamSheetNota: 'This sheet is a copy of {d} from when it was prepared. Delete it to copy again later.',
      padamSheet: 'Delete this sheet',
      sheetSedia: 'The {s} sheet is ready, copied from {d}.',
      kiniUtama: 'The {s} sheet is now the main page.',
      sheetDipadam: '{s} sheet deleted',

      bahasa: 'Language',
      paparan: 'Appearance',
      temaSistem: 'System',
      temaTerang: 'Light',
      temaGelap: 'Dark',
      data: 'Data',
      dataNota: 'Save a copy now and then as a backup, especially if you are not using Google Drive sync.',
      eksport: 'Save a copy',
      eksportNota: 'Download every month as one file',
      import: 'Import a file',
      importNota: 'Load a starting list, or restore from a copy',
      tiadaData: 'There is no data to save yet.',
      salinanDisimpan: 'Copy saved as {f}',
      failRosak: "This file can't be read. Choose a .json file from MyBajet.",
      failTiadaBulan: 'This file has no month data in it.',
      failBukan: "This isn't a MyBajet file.",
      sahGantiSemua: 'Replace all data with the file?',
      sahGantiSemuaTeks: 'Every month in this app will be replaced with what is in the file.',
      sahGantiSenarai: 'Replace the {s} list?',
      sahGantiSenaraiTeks: 'This month\'s list will be replaced with the list from the file.',
      ganti: 'Replace',
      dipulihkan: 'Data restored, {n} months',
      dimasukkan: '{n} items added to {s}',
      takDapatSimpan: "Couldn't save. Browser storage is full or blocked.",
    },
  };

  let tetapan = { bahasa: 'ms', tema: 'sistem', utama: null };

  function muatTetapan() {
    try {
      const j = JSON.parse(localStorage.getItem(KUNCI_TETAPAN) || '{}');
      if (j.bahasa === 'en' || j.bahasa === 'ms') tetapan.bahasa = j.bahasa;
      if (['sistem', 'terang', 'gelap'].includes(j.tema)) tetapan.tema = j.tema;
      if (typeof j.utama === 'string') tetapan.utama = j.utama;
    } catch (e) { /* guna lalai */ }
  }

  function simpanTetapan() {
    try { localStorage.setItem(KUNCI_TETAPAN, JSON.stringify(tetapan)); } catch (e) { /* tak penting */ }
  }

  // t('kunci', { n: 3 }) -> teks dalam bahasa semasa, {n} diganti.
  function t(k, nilai) {
    let s = TEKS[tetapan.bahasa][k];
    if (s === undefined) s = TEKS.ms[k];
    if (nilai) Object.keys(nilai).forEach((n) => { s = s.split('{' + n + '}').join(nilai[n]); });
    return s;
  }

  function gunaBahasa() {
    document.documentElement.lang = tetapan.bahasa;
    document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((e) => { e.placeholder = t(e.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    document.querySelectorAll('[data-kaki]').forEach((e) => { e.textContent = 'MyBajet · ' + VERSI + ' · ©' + new Date().getFullYear(); });
  }

  // Donut pusing di tengah skrin semasa memuat sesuatu yang ambil masa.
  function tunjukMuat(teks) { $('memuatTeks').textContent = teks || ''; $('memuat').hidden = false; }
  function tutupMuat() { $('memuat').hidden = true; }

  /* ---------- Tema ---------- */

  function gunaTema() {
    const akar = document.documentElement;
    if (tetapan.tema === 'gelap') akar.setAttribute('data-theme', 'dark');
    else if (tetapan.tema === 'terang') akar.setAttribute('data-theme', 'light');
    else akar.removeAttribute('data-theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(akar).getPropertyValue('--kertas').trim() || '#F6F7FB';
  }

  /* ---------- Tarikh ---------- */

  // ?hari=2026-10-20 pada URL membolehkan uji tarikh lain.
  function hariIni() {
    const q = new URLSearchParams(location.search).get('hari');
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
      const [y, m, d] = q.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  const hariAwal = () => (Number.isFinite(window.HARI_AWAL) ? window.HARI_AWAL : 2);

  const gajiLalai = () => window.GAJI_LALAI || 25;
  const gajiRasmi = (y) => (window.TARIKH_GAJI || {})[y] || null;

  const gajiAnggar = (y) => (window.TARIKH_GAJI_ANGGARAN || {})[y] || null;

  // Dari mana tarikh gaji tahun y datang: diisi sendiri, pekeliling, anggaran, atau tiada (guna lalai).
  const sumberGaji = (y) => (data.gaji[y] ? 'sendiri' : gajiRasmi(y) ? 'rasmi' : gajiAnggar(y) ? 'anggar' : 'tiada');
  const gajiBelumPasti = (y) => { const s = sumberGaji(y); return s === 'anggar' || s === 'tiada'; };

  // Tarikh yang diisi sendiri dalam apps mengatasi tarikh dalam tarikh-gaji.js.
  function tarikhGaji(y, m) {
    const tahun = data.gaji[y] || gajiRasmi(y) || gajiAnggar(y);
    const hari = tahun && Number(tahun[m]) > 0 ? Number(tahun[m]) : gajiLalai();
    return new Date(y, m, hari);
  }

  function tarikhBuka(y, m) {
    const g = tarikhGaji(y, m);
    return new Date(g.getFullYear(), g.getMonth(), g.getDate() - hariAwal());
  }

  const kunci = (y, m) => y + '-' + String(m + 1).padStart(2, '0');
  const pecah = (k) => { const [y, m] = k.split('-').map(Number); return { y, m: m - 1 }; };

  function kunciSelepas(k) {
    let { y, m } = pecah(k);
    m += 1;
    if (m > 11) { m = 0; y += 1; }
    return kunci(y, m);
  }

  function kunciSebelum(k) {
    let { y, m } = pecah(k);
    m -= 1;
    if (m < 0) { m = 11; y -= 1; }
    return kunci(y, m);
  }
  const namaSheetPendek = (k) => { const { y, m } = pecah(k); return t('bulanPendek')[m] + ' ' + y; };

  // Bulan gaji yang sedang berjalan pada tarikh t.
  function kunciSemasa(tarikh) {
    let y = tarikh.getFullYear();
    let m = tarikh.getMonth();
    if (tarikh < tarikhBuka(y, m)) {
      m -= 1;
      if (m < 0) { m = 11; y -= 1; }
    }
    return kunci(y, m);
  }

  const namaSheet = (k) => { const { y, m } = pecah(k); return t('bulan')[m] + ' ' + y; };
  const tarikhPendek = (d) => d.getDate() + ' ' + t('bulanPendek')[d.getMonth()];
  const tarikhPenuh = (d) => t('hari')[d.getDay()] + ', ' + tarikhPendek(d);
  const bezaHari = (a, b) => Math.round((a - b) / 86400000);

  /* ---------- Duit ---------- */

  const keSen = (rm) => Math.round((Number(rm) || 0) * 100);
  const nf = new Intl.NumberFormat('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (sen) => nf.format(sen / 100);

  function bacaJumlah(teks) {
    const s = String(teks).replace(/rm/i, '').replace(/[\s,]/g, '');
    if (s === '') return 0;
    if (!/^\d*\.?\d*$/.test(s) || s === '.') return null;
    const n = Number(s);
    if (!Number.isFinite(n) || n < 0 || n > 99999999) return null;
    return Math.round(n * 100) / 100;
  }

  /* ---------- Simpanan ---------- */

  // diubah: masa (ms) perubahan terakhir dalam peranti ini, untuk selaras.
  // kumpulan: susunan kategori duit keluar (nama), dikongsi semua bulan.
  // hutang: [{ id, arah: 'masuk' (orang hutang aku) | 'keluar' (aku hutang), nama, jumlah, tarikh, telefon, nota, ulang }]
  // gabungan, tertunda: lihat bersihGabungan dan bersihTertunda.
  // aliasSlip: nama dalam slip gaji (dinormalkan) → nama dalam MyBajet ('' = abaikan).
  let data = { v: 1, sheets: {}, gaji: {}, kumpulan: [], hutang: [], gabungan: [], tertunda: [], aliasSlip: {}, harian: { bawa: true, bulan: {}, lbl: { b: {}, t: {} } }, diubah: 0 };
  let lihat = null; // kunci sheet yang sedang dipapar

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const bulat = (n) => Math.round(n * 100) / 100;

  // Baris pendapatan gaji: [{ name, amount }]
  function bersihPendapatan(a) {
    if (!Array.isArray(a)) return null;
    const keluar = a.map((r) => ({
      name: String((r && r.name) == null ? '' : r.name).trim().slice(0, 60),
      amount: Number.isFinite(Number(r && r.amount)) && Number(r.amount) >= 0 ? bulat(Number(r.amount)) : 0,
    })).filter((r) => r.name);
    return keluar.length ? keluar : null;
  }

  function bersihItem(x) {
    x = x || {};
    const amaun = Number(x.amount);
    const jenis = x.type === 'in' || x.type === 'potong' ? x.type : 'out';
    const pendapatan = jenis === 'in' ? bersihPendapatan(x.pendapatan) : null;
    const item = {
      id: uid(),
      type: jenis,
      name: String(x.name == null ? '' : x.name).trim().slice(0, 80) || t('tanpaNama'),
      amount: Number.isFinite(amaun) && amaun >= 0 ? Math.round(amaun * 100) / 100 : 0,
      group: String(x.group == null ? '' : x.group).trim().slice(0, 40),
      note: String(x.note == null ? '' : x.note).trim().slice(0, 300),
      paid: x.paid === true,
    };
    if (pendapatan) item.pendapatan = pendapatan;
    if (typeof x.hutang === 'string' && x.hutang && jenis !== 'potong') item.hutang = x.hutang.slice(0, 40);
    if (typeof x.gabungan === 'string' && x.gabungan && jenis !== 'potong' && x.pecahan && typeof x.pecahan === 'object') {
      const pc = {};
      Object.keys(x.pecahan).slice(0, 20).forEach((k) => { const v = Number(x.pecahan[k]); if (Number.isFinite(v) && v > 0) pc[k.slice(0, 40)] = bulat(v); });
      if (Object.keys(pc).length) { item.gabungan = x.gabungan.slice(0, 40); item.pecahan = pc; }
    }
    if ((item.hutang || item.gabungan) && /^\d{4}-\d{2}-\d{2}$/.test(x.tarikh)) item.tarikh = x.tarikh;
    return item;
  }

  function bersihHutang(a) {
    if (!Array.isArray(a)) return [];
    return a.filter((h) => h && typeof h.id === 'string').map((h) => {
      const j = Number(h.jumlah);
      const u = Number(h.ulang);
      return {
        id: h.id.slice(0, 40),
        arah: h.arah === 'keluar' ? 'keluar' : 'masuk',
        nama: String(h.nama == null ? '' : h.nama).trim().slice(0, 60) || t('tanpaNama'),
        jumlah: Number.isFinite(j) && j > 0 ? bulat(j) : 0,
        tarikh: /^\d{4}-\d{2}-\d{2}$/.test(h.tarikh) ? h.tarikh : '',
        telefon: String(h.telefon == null ? '' : h.telefon).replace(/[^\d+]/g, '').slice(0, 20),
        nota: String(h.nota == null ? '' : h.nota).trim().slice(0, 200),
        ulang: Number.isFinite(u) && u > 0 ? bulat(u) : null,
      };
    });
  }

  // gabungan: [{ id, nama, arah, ahli: [id hutang], cara: 'peratus' | 'baki' | 'kecil', peratus: { id: % }, ulang }]
  function bersihGabungan(a) {
    if (!Array.isArray(a)) return [];
    return a.filter((g) => g && typeof g.id === 'string' && Array.isArray(g.ahli)).map((g) => {
      const u = Number(g.ulang);
      const peratus = {};
      Object.keys(g.peratus || {}).forEach((k) => { const v = Number(g.peratus[k]); if (Number.isFinite(v) && v > 0) peratus[k.slice(0, 40)] = Math.round(v * 100) / 100; });
      return {
        id: g.id.slice(0, 40),
        nama: String(g.nama == null ? '' : g.nama).trim().slice(0, 60) || t('tanpaNama'),
        arah: g.arah === 'keluar' ? 'keluar' : 'masuk',
        ahli: Array.from(new Set(g.ahli.filter((x) => typeof x === 'string').map((x) => x.slice(0, 40)))).slice(0, 20),
        cara: ['peratus', 'baki', 'kecil'].includes(g.cara) ? g.cara : 'baki',
        peratus,
        ulang: Number.isFinite(u) && u > 0 ? bulat(u) : null,
      };
    }).filter((g) => g.ahli.length >= 2);
  }
  // tertunda: bayaran untuk bulan yang belum dibuka: [{ id, kunci: 'YYYY-MM', item }]
  function bersihTertunda(a) {
    if (!Array.isArray(a)) return [];
    return a.filter((x) => x && typeof x.id === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x.kunci) && x.item)
      .map((x) => ({ id: x.id.slice(0, 40), kunci: x.kunci, item: bersihItem(x.item) }))
      .filter((x) => x.item.hutang || x.item.gabungan);
  }
  // harian: { bawa, bulan: { 'YYYY-MM': [{ id, d: 'YYYY-MM-DD', j: sen, l: label, n: nota, t: 'b' belanja | 't' topup }] }, lbl: { b: {nama: kali}, t: {} } }
  function bersihHarian(o) {
    const keluar = { bawa: true, bulan: {}, lbl: { b: {}, t: {} } };
    if (!o || typeof o !== 'object') return keluar;
    keluar.bawa = o.bawa !== false;
    Object.keys(o.bulan || {}).forEach((k) => {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(k) || !Array.isArray(o.bulan[k])) return;
      const s = o.bulan[k].filter((e) => e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && Number.isInteger(e.j) && e.j > 0 && e.j <= 1e10 && (e.t === 'b' || e.t === 't'))
        .slice(0, 3000)
        .map((e) => ({ id: typeof e.id === 'string' && e.id ? e.id.slice(0, 40) : uid(), d: e.d, j: e.j, l: String(e.l || '').slice(0, 30), n: String(e.n || '').slice(0, 100), t: e.t }));
      if (s.length) keluar.bulan[k] = s;
    });
    ['b', 't'].forEach((x) => {
      const p = (o.lbl && o.lbl[x]) || {};
      Object.keys(p).slice(0, 40).forEach((n) => { const v = Number(p[n]); if (n && Number.isFinite(v) && v > 0) keluar.lbl[x][String(n).slice(0, 30)] = Math.min(Math.round(v), 1e6); });
    });
    return keluar;
  }
  function bersihAlias(o) {
    const keluar = {};
    if (!o || typeof o !== 'object' || Array.isArray(o)) return keluar;
    Object.keys(o).slice(0, 300).forEach((k) => {
      const kk = String(k).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 80);
      if (kk && typeof o[k] === 'string') keluar[kk] = o[k].trim().slice(0, 80);
    });
    return keluar;
  }
  // Buang rujukan kepada hutang yang tiada; gabungan yang tinggal seorang dibubarkan.
  function kemasGabungan() {
    const ada = new Set(data.hutang.map((h) => h.id));
    const dahAda = new Set();
    data.gabungan.forEach((g) => { g.ahli = g.ahli.filter((x) => ada.has(x) && !dahAda.has(x) && dahAda.add(x)); });
    data.gabungan = data.gabungan.filter((g) => g.ahli.length >= 2);
  }

  const cariHutang = (id) => data.hutang.find((h) => h.id === id);
  const gabunganUntuk = (hid) => data.gabungan.find((g) => g.ahli.includes(hid)) || null;
  // Bahagian (sen) satu item bayaran untuk satu hutang.
  const bahagianItem = (i, h) => (i.hutang === h.id ? keSen(i.amount) : i.pecahan && i.pecahan[h.id] ? keSen(i.pecahan[h.id]) : 0);

  // Bayaran untuk satu hutang, termasuk bahagian dari bayaran gabungan dan bayaran dijadualkan.
  // Orang bayar aku: terus dikira. Aku bayar orang: dikira bila item ditanda selesai. Dijadualkan: belum dikira.
  function bayaranHutang(h) {
    const keluar = [];
    senaraiKunci().forEach((k) => data.sheets[k].items.forEach((i) => {
      const amaun = bahagianItem(i, h);
      if (amaun > 0) keluar.push({ k, item: i, amaun, kira: h.arah === 'masuk' ? true : !!i.paid });
    }));
    (data.tertunda || []).forEach((x) => {
      const amaun = bahagianItem(x.item, h);
      if (amaun > 0) keluar.push({ k: x.kunci, item: x.item, amaun, kira: false, jadual: true, tid: x.id });
    });
    return keluar;
  }
  const bakiHutang = (h) => Math.max(0, keSen(h.jumlah) - bayaranHutang(h).filter((b) => b.kira).reduce((s, b) => s + b.amaun, 0));
  // Ruang (sen) yang masih boleh dibayar: baki tolak bayaran yang belum dikira atau dijadualkan.
  const ruangHutang = (h) => Math.max(0, bakiHutang(h) - bayaranHutang(h).filter((b) => !b.kira).reduce((s, b) => s + b.amaun, 0));

  // Sasaran bayaran: satu hutang ('h:id') atau satu gabungan ('g:id'), dalam bentuk yang sama.
  function sasaran(kod) {
    if (!kod) return null;
    const [jenis, id] = [kod.slice(0, 1), kod.slice(2)];
    if (jenis === 'h') {
      const h = cariHutang(id);
      if (!h) return null;
      return { jenis, id, nama: h.nama, arah: h.arah, ahli: [h], cara: 'baki', peratus: {}, ulang: h.ulang, setUlang: (j) => { h.ulang = j; } };
    }
    const g = data.gabungan.find((x) => x.id === id);
    if (!g) return null;
    return { jenis, id, nama: g.nama, arah: g.arah, ahli: g.ahli.map(cariHutang).filter(Boolean), cara: g.cara, peratus: g.peratus, ulang: g.ulang, setUlang: (j) => { g.ulang = j; } };
  }
  const bakiSasaran = (s) => s.ahli.reduce((a, h) => a + bakiHutang(h), 0);
  // Sasaran untuk item bayaran. Gabungan yang dah dipisahkan: ikut nisbah pecahan asal.
  function sasaranItem(i) {
    if (i.hutang) return sasaran('h:' + i.hutang);
    if (!i.gabungan || !i.pecahan) return null;
    const s = sasaran('g:' + i.gabungan);
    if (s) return s;
    const ahli = Object.keys(i.pecahan).map(cariHutang).filter(Boolean);
    if (!ahli.length) return null;
    return { jenis: 'g', id: i.gabungan, nama: i.name, arah: ahli[0].arah, ahli, cara: 'peratus', peratus: Object.assign({}, i.pecahan), ulang: null, setUlang: () => {} };
  }

  // Bahagi sen kepada ahli sasaran. had: Map id → maksimum (sen). Bila satu hutang penuh,
  // lebihannya dibahagi semula kepada yang lain. Pulangkan Map id → sen.
  function agihan(s, sen, had) {
    const hasil = new Map(s.ahli.map((h) => [h.id, 0]));
    const ruang = (h) => (had.get(h.id) || 0) - hasil.get(h.id);
    let baki = sen;
    if (s.cara === 'kecil') {
      const susun = s.ahli.slice().sort((a, b) => bakiHutang(a) - bakiHutang(b));
      susun.forEach((h) => { const a = Math.min(baki, ruang(h)); if (a > 0) { hasil.set(h.id, hasil.get(h.id) + a); baki -= a; } });
      return hasil;
    }
    for (let pusingan = 0; baki > 0 && pusingan < 50; pusingan++) {
      const aktif = s.ahli.filter((h) => ruang(h) > 0);
      if (!aktif.length) break;
      let berat = aktif.map((h) => (s.cara === 'peratus' ? Number(s.peratus[h.id]) || 0 : ruang(h)));
      if (!berat.some((w) => w > 0)) berat = aktif.map(() => 1);
      const W = berat.reduce((a, b) => a + b, 0);
      const bahagi = berat.map((w) => Math.floor((baki * w) / W));
      let sisa = baki - bahagi.reduce((a, b) => a + b, 0);
      const urut = berat.map((w, n) => n).sort((a, b) => berat[b] - berat[a]);
      for (let n = 0; sisa > 0; n = (n + 1) % urut.length) { bahagi[urut[n]] += 1; sisa -= 1; }
      let lebih = 0;
      aktif.forEach((h, n) => { const a = Math.min(bahagi[n], ruang(h)); hasil.set(h.id, hasil.get(h.id) + a); lebih += bahagi[n] - a; });
      baki = lebih;
    }
    return hasil;
  }
  const keRm = (peta) => { const o = {}; peta.forEach((v, k) => { if (v > 0) o[k] = v / 100; }); return o; };

  // Masukkan bayaran dijadualkan yang sheet bulannya dah wujud. Pulangkan true kalau ada yang dimasukkan.
  function masukTertunda() {
    if (!data.tertunda || !data.tertunda.length) return false;
    let ada = false;
    data.tertunda = data.tertunda.filter((x) => {
      const sh = data.sheets[x.kunci];
      if (!sh) return true;
      if (x.item.type === 'out' && x.item.group && !data.kumpulan.includes(x.item.group)) data.kumpulan.push(x.item.group);
      letakItem(sh.items, x.item);
      ada = true;
      return false;
    });
    return ada;
  }

  // Letak item baru selepas item terakhir yang sejenis (dan sekategori untuk duit keluar).
  function letakItem(items, baru) {
    let pos = -1;
    items.forEach((i, n) => { if (i.type === baru.type && (baru.type !== 'out' || i.group === baru.group)) pos = n; });
    if (pos >= 0) items.splice(pos + 1, 0, baru); else items.push(baru);
  }
  const tarikhLalaiBayaran = (item, k) => item.tarikh || (() => { const { y, m } = pecah(k); const d = tarikhGaji(y, m); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();

  const bersihKumpulan = (a) => (Array.isArray(a) ? Array.from(new Set(a.map((g) => String(g).trim().slice(0, 40)).filter(Boolean))) : []);

  // Gaji bersih = jumlah pendapatan tolak semua potongan gaji dalam bulan itu.
  function kemasGaji(sheet) {
    if (!sheet) return;
    const potong = sheet.items.filter((i) => i.type === 'potong').reduce((s, i) => s + i.amount, 0);
    let pertama = true;
    sheet.items.forEach((i) => {
      if (i.type !== 'in' || !i.pendapatan) return;
      const kasar = i.pendapatan.reduce((s, r) => s + r.amount, 0);
      i.amount = Math.max(0, bulat(kasar - (pertama ? potong : 0)));
      pertama = false;
    });
  }
  const kasarGaji = (i) => (i.pendapatan || []).reduce((s, r) => s + keSen(r.amount), 0);

  // Pastikan setiap kategori yang diguna dalam bulan semasa dan akan datang ada dalam senarai susunan.
  // (Kategori lama yang hanya ada dalam bulan lepas tak ditambah semula.)
  function pastikanKumpulan() {
    const ada = new Set(data.kumpulan);
    const utama = kunciUtama();
    senaraiKunci().filter((k) => !utama || k >= utama).forEach((k) => data.sheets[k].items.forEach((i) => {
      if (i.type === 'out' && i.group && !ada.has(i.group)) { ada.add(i.group); data.kumpulan.push(i.group); }
    }));
  }

  function bersihSheets(sheets) {
    const keluar = {};
    Object.keys(sheets || {}).forEach((k) => {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(k)) return;
      const items = sheets[k] && Array.isArray(sheets[k].items) ? sheets[k].items : [];
      keluar[k] = { items: items.map(bersihItem) };
    });
    return keluar;
  }

  // Tarikh gaji yang diisi sendiri: { 2028: [12 hari bulan] }
  function bersihGaji(g) {
    const keluar = {};
    Object.keys(g || {}).forEach((y) => {
      const a = g[y];
      if (!/^\d{4}$/.test(y) || !Array.isArray(a) || a.length !== 12) return;
      const hari = a.map((h) => Math.round(Number(h)));
      if (hari.every((h, m) => h >= 1 && h <= new Date(Number(y), m + 1, 0).getDate())) keluar[y] = hari;
    });
    return keluar;
  }

  function muat() {
    try {
      const mentah = localStorage.getItem(KUNCI_SIMPAN);
      if (!mentah) return;
      const j = JSON.parse(mentah);
      if (j && j.sheets) data = { v: 1, sheets: bersihSheets(j.sheets), gaji: bersihGaji(j.gaji), kumpulan: bersihKumpulan(j.kumpulan), hutang: bersihHutang(j.hutang), gabungan: bersihGabungan(j.gabungan), tertunda: bersihTertunda(j.tertunda), aliasSlip: bersihAlias(j.aliasSlip), harian: bersihHarian(j.harian), diubah: Number(j.diubah) || 0 };
      kemasGabungan();
      pastikanKumpulan();
    } catch (e) {
      console.warn('Tak dapat baca data tersimpan', e);
    }
  }

  // o.kekal: simpan tanpa kira sebagai perubahan baru (cth. data yang baru dimuat dari Drive).
  function simpan(o) {
    const masuk = masukTertunda();
    const baru = !(o && o.kekal) || masuk;
    if (baru) data.diubah = Date.now();
    Object.values(data.sheets).forEach(kemasGaji);
    try {
      localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(data));
      if (baru) jadualSelaras();
      return true;
    } catch (e) {
      toast(t('takDapatSimpan'));
      return false;
    }
  }

  const senaraiKunci = () => Object.keys(data.sheets).sort();
  const kunciAkhir = () => senaraiKunci().pop() || null;
  const sheetLihat = () => data.sheets[lihat];

  // Salinan sheet untuk bulan baru: item dan jumlah sama, tanda dah bayar dikosongkan.
  // Sheet April: Gaji pokok naik RM250 (kenaikan gaji tahunan). Pulangkan sheet; naik ditanda pada sheet.naik.
  function salin(k, kunciBaru) {
    let naik = false;
    // Bayaran ulang: satu salinan bagi setiap hutang / gabungan yang ada ulang, dihadkan kepada ruang yang tinggal.
    const ruang = new Map(); // id hutang → ruang semasa menyalin (sen)
    const ruangH = (h) => { if (!ruang.has(h.id)) ruang.set(h.id, ruangHutang(h)); return ruang.get(h.id); };
    const dahJadual = new Set((data.tertunda || []).filter((x) => x.kunci === kunciBaru).map((x) => (x.item.gabungan ? 'g:' + x.item.gabungan : 'h:' + x.item.hutang)));
    const dahSalin = new Set();
    const items = [];
    data.sheets[k].items.forEach((i) => {
      const b = Object.assign({}, i, { id: uid(), paid: false });
      if (i.hutang || i.gabungan) {
        const kod = i.gabungan ? 'g:' + i.gabungan : 'h:' + i.hutang;
        const s = sasaran(kod);
        if (!s || !s.ulang || dahSalin.has(kod) || dahJadual.has(kod)) return;
        if (s.jenis === 'h' && gabunganUntuk(s.id)) return;
        const had = new Map(s.ahli.map((h) => [h.id, ruangH(h)]));
        const jum = Math.min(keSen(s.ulang), Array.from(had.values()).reduce((a, c) => a + c, 0));
        if (jum <= 0) return;
        dahSalin.add(kod);
        b.amount = jum / 100;
        delete b.tarikh;
        if (s.jenis === 'g') {
          const ag = agihan(s, jum, had);
          b.pecahan = keRm(ag);
          ag.forEach((v, id) => ruang.set(id, ruang.get(id) - v));
        } else ruang.set(s.id, ruang.get(s.id) - jum);
      }
      if (i.pendapatan) {
        b.pendapatan = i.pendapatan.map((r) => Object.assign({}, r));
        if (kunciBaru && kunciBaru.slice(5) === '04') {
          const pokok = b.pendapatan.find((r) => /gaji\s*pokok/i.test(r.name));
          if (pokok) { pokok.amount = bulat(pokok.amount + 250); naik = true; }
        }
      }
      items.push(b);
    });
    const sheet = { items };
    kemasGaji(sheet);
    if (naik) Object.defineProperty(sheet, 'naik', { value: true, enumerable: false });
    return sheet;
  }

  // Sheet muka utama: bulan gaji yang sedang berjalan. Sheet yang disediakan
  // awal untuk bulan depan belum jadi muka utama sehingga tarikh bukanya.
  function kunciUtama() {
    const ada = senaraiKunci();
    if (!ada.length) return null;
    const semasa = kunciSemasa(hariIni());
    const layak = ada.filter((k) => k <= semasa);
    return layak.length ? layak[layak.length - 1] : ada[0];
  }

  // Cipta sheet bulan semasa kalau dah sampai tarikhnya dan belum disediakan awal.
  function sediakanSheet() {
    const ada = senaraiKunci();
    if (!ada.length) return null;
    const semasa = kunciSemasa(hariIni());
    if (data.sheets[semasa]) return null;
    const sebelum = ada.filter((k) => k < semasa);
    if (!sebelum.length) return null;
    const dari = sebelum[sebelum.length - 1];
    data.sheets[semasa] = salin(dari, semasa);
    simpan();
    return { baru: semasa, dari, naik: !!data.sheets[semasa].naik };
  }

  /* ---------- Papar ---------- */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const IKON_TANDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const IKON_SEMUA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12.5l4.5 4.5 9.5-9.5"/><path d="M11.5 16l1 1 9.5-9.5"/></svg>';
  const IKON_AMARAN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/></svg>';
  const IKON_TONG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>';
  const IKON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c.3 2 2.3 4.3 4.6 5l1.2-1.1 1.7.8"/></svg>';
  const IKON_EDIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';

  // Duit keluar disusun ikut kategori, mengikut susunan dalam Urus kategori.
  function kumpulKeluar(items) {
    const peta = new Map();
    items.forEach((i) => {
      if (i.type !== 'out') return;
      const g = i.group || '';
      if (!peta.has(g)) peta.set(g, []);
      peta.get(g).push(i);
    });
    const tertib = (g) => { const n = data.kumpulan.indexOf(g); return n < 0 ? 1e6 : n; };
    return Array.from(peta, ([kunciKumpulan, senarai]) => ({ kunci: kunciKumpulan, nama: kunciKumpulan || t('tanpaKumpulan'), senarai }))
      .sort((a, b) => tertib(a.kunci) - tertib(b.kunci));
  }

  // Hanya duit keluar boleh ditanda selesai.
  const selesai = (i) => i.type === 'out' && i.paid;

  function htmlBaris(i) {
    const keluar = i.type === 'out';
    const kelas = 'baris ' + (keluar ? 'keluar' : i.type === 'potong' ? 'potong' : 'masuk') + (selesai(i) ? ' bayar' : '') + (i.pendapatan ? ' ada-butiran' : '');
    const nota = i.pendapatan ? t('gajiKasar', { j: fmt(kasarGaji(i)) }) + (i.note ? '. ' + i.note : '') : i.note;
    let catatan = nota ? '<small class="catatan">' + esc(nota) + '</small>' : '';
    const h = i.hutang || i.gabungan ? sasaranItem(i) : null;
    if (h) {
      const baki = bakiSasaran(h);
      const selepas = h.arah === 'keluar' && !i.paid;
      catatan += '<small class="chip-hutang ' + h.arah + '">' + esc(selepas ? t('chipSelepas', { j: fmt(Math.max(0, baki - keSen(i.amount))) }) : t('chipBaki', { j: fmt(baki) })) + '</small>';
    }
    if (i.type === 'out' && NAMA_POOL.test(i.name) && lihat && entriHarian(lihat).length) {
      const kh = kiraHarian(lihat);
      catatan += '<small class="chip-hutang ' + (kh.baki < 0 ? 'keluar' : 'masuk') + '">' + esc(t('harianGuna', { g: fmt(kh.guna), b: fmt(kh.baki) })) + '</small>';
    }
    return (
      '<li class="' + kelas + '" data-id="' + i.id + '">' +
        // Lapisan bawah: kelihatan bila baris dileret.
        '<div class="baris-bawah" aria-hidden="true">' +
          '<span class="aksi aksi-padam">' + IKON_TONG + esc(t('padam')) + '</span>' +
          (keluar ? '<span class="aksi aksi-selesai">' + esc(t('aksiSelesai')) + IKON_TANDA + '</span>' : '') +
        '</div>' +
        '<div class="baris-isi">' +
          '<button class="baris-utama" type="button"' + (keluar ? ' aria-pressed="' + selesai(i) + '"' : '') + '>' +
            (keluar ? '<span class="tanda">' + IKON_TANDA + '</span>' : '') +
            '<span class="nama">' + esc(i.name) + catatan + '</span>' +
            '<span class="amaun">' + fmt(keSen(i.amount)) + '</span>' +
          '</button>' +
          '<button class="baris-edit" type="button" data-edit="' + i.id + '" aria-label="' + esc(t('editAria', { n: i.name })) + '">' + IKON_EDIT + '</button>' +
        '</div>' +
      '</li>'
    );
  }

  const jumlah = (senarai) => senarai.reduce((s, i) => s + keSen(i.amount), 0);

  function paparSenarai() {
    const items = sheetLihat().items;
    const masuk = items.filter((i) => i.type === 'in');
    const kumpulan = kumpulKeluar(items);
    const keluar = items.filter((i) => i.type === 'out');

    let h = '';

    h += '<section class="bahagian"><div class="bahagian-kepala"><h2>' + esc(t('masuk')) + '</h2><span>' + fmt(jumlah(masuk)) + '</span></div>';
    h += masuk.length
      ? '<ul class="baris-senarai">' + masuk.map(htmlBaris).join('') + '</ul>'
      : '<p class="kosong">' + esc(t('kosongMasuk')) + '</p>';
    h += '</section>';

    h += '<section class="bahagian"><div class="bahagian-kepala"><h2>' + esc(t('keluar')) + '</h2><span>' + fmt(jumlah(keluar)) + '</span></div>';
    if (kumpulan.length) {
      kumpulan.forEach((k) => {
        const penuh = k.senarai.every((i) => i.paid);
        h += '<div class="kumpulan" data-kumpulan="' + esc(k.kunci) + '">' +
          '<span class="kumpulan-nama">' + esc(k.nama) + '</span>' +
          '<span class="kumpulan-jumlah">' + fmt(jumlah(k.senarai)) + '</span>' +
          '<button class="kumpulan-semua' + (penuh ? ' penuh' : '') + '" type="button" aria-label="' + esc(t('semuaAria', { g: k.nama })) + '">' + IKON_SEMUA + '</button>' +
        '</div>';
        h += '<ul class="baris-senarai">' + k.senarai.map(htmlBaris).join('') + '</ul>';
      });
    } else {
      h += '<p class="kosong">' + esc(t('kosongKeluar')) + '</p>';
    }
    h += '</section>';

    const potong = items.filter((i) => i.type === 'potong');
    if (potong.length) {
      h += '<section class="bahagian"><div class="bahagian-kepala"><h2>' + esc(t('potong')) + '</h2><span>' + fmt(jumlah(potong)) + '</span></div>';
      h += '<p class="potong-nota">' + esc(t('potongNota')) + '</p>';
      h += '<ul class="baris-senarai">' + potong.map(htmlBaris).join('') + '</ul></section>';
    }

    $('senarai').innerHTML = h;
  }

  function paparRingkas() {
    const items = sheetLihat().items;
    const masuk = jumlah(items.filter((i) => i.type === 'in'));
    const keluarSemua = items.filter((i) => i.type === 'out');
    const keluar = jumlah(keluarSemua);
    const kira = keluarSemua.filter((i) => keSen(i.amount) > 0); // RM0 tak dikira sebagai bayaran
    const sudah = kira.filter(selesai);
    const belum = keluar - jumlah(sudah);
    const baki = masuk - keluar;

    const semua = kira.length > 0 && sudah.length === kira.length;
    $('belumLabel').textContent = semua ? t('semuaBayar') : t('belum');
    $('belumAngka').innerHTML = '<small>RM</small>' + fmt(belum);

    // Petak jalur ikut turutan paparan.
    // Potongan gaji (hijau gelap) dahulu, kemudian duit keluar (hijau = selesai, pink = belum).
    const turutan = items.filter((i) => i.type === 'potong').concat(kumpulKeluar(items).flatMap((k) => k.senarai)).filter((i) => keSen(i.amount) > 0);
    $('jalur').innerHTML = turutan
      .map((i) => '<i style="flex-grow:' + keSen(i.amount) + '"' + (i.type === 'potong' ? ' class="potong"' : selesai(i) ? ' class="bayar"' : '') + '></i>')
      .join('');

    $('jalurNota').textContent = kira.length ? t('jalurNota', { a: sudah.length, b: kira.length }) : t('jalurKosong');
    $('jalur').setAttribute('aria-label', kira.length
      ? t('jalurPenuh', { a: sudah.length, b: kira.length, j: fmt(jumlah(sudah)) })
      : t('jalurKosong'));

    $('jumMasuk').textContent = fmt(masuk);
    $('jumKeluar').textContent = fmt(keluar);
    $('jumBaki').textContent = (baki < 0 ? '−' : '') + fmt(Math.abs(baki));
    $('jumBaki').parentElement.classList.toggle('kurang', baki < 0);
  }

  let tindakanAkan = null; // apa butang di bawah senarai buat

  function paparKepala() {
    const ada = senaraiKunci();
    const idx = ada.indexOf(lihat);
    const akhir = ada[ada.length - 1];
    const utama = kunciUtama();
    const { y, m } = pecah(lihat);
    const gaji = tarikhGaji(y, m);
    const lagi = bezaHari(gaji, hariIni());

    $('tajuk').textContent = namaSheet(lihat);
    document.title = namaSheet(lihat) + ' | MyBajet';

    let teks;
    if (lagi > 1) teks = t('gajiLagi', { t: tarikhPenuh(gaji), n: lagi });
    else if (lagi === 1) teks = t('gajiEsok', { t: tarikhPenuh(gaji) });
    else if (lagi === 0) teks = t('gajiHariIni');
    else if (lihat === utama) teks = t('gajiDah', { t: tarikhPenuh(gaji) });
    else teks = t('gajiBiasa', { t: tarikhPenuh(gaji) });
    if (gajiBelumPasti(y) && lagi !== 0) teks += t('anggaran');
    $('gaji').textContent = teks;

    $('btnSebelum').disabled = idx <= 0;
    $('btnSelepas').disabled = idx >= ada.length - 1;
    $('btnSemasa').hidden = lihat === utama;

    // Sheet yang disediakan awal: beritahu bila ia jadi muka utama.
    const awal = lihat > utama;
    $('awal').hidden = !awal;
    if (awal) $('awal').textContent = t('awal', { b: tarikhPenuh(tarikhBuka(y, m)) });

    // Bahagian bawah senarai.
    const kotak = $('akanDatang');
    tindakanAkan = null;
    if (lihat === utama && lihat === akhir) {
      // Belum ada sheet bulan depan: tunjuk bila ia muncul, dan tawar sediakan awal.
      const depan = kunciSelepas(lihat);
      const p = pecah(depan);
      $('akanTeks').textContent = t('akanMuncul', {
        s: namaSheet(depan), b: tarikhPenuh(tarikhBuka(p.y, p.m)), h: hariAwal(), g: tarikhPendek(tarikhGaji(p.y, p.m)),
      }) + (gajiBelumPasti(p.y) ? t('akanAnggar') : '');
      $('btnAkan').textContent = t('sediaSekarang', { s: namaSheet(depan) });
      $('btnAkan').className = 'btn';
      tindakanAkan = 'sedia';
      kotak.hidden = false;
    } else if (lihat === utama && idx < ada.length - 1) {
      // Sheet bulan depan dah disediakan awal.
      const depan = ada[idx + 1];
      const p = pecah(depan);
      $('akanTeks').textContent = t('dahSedia', { s: namaSheet(depan), b: tarikhPenuh(tarikhBuka(p.y, p.m)) });
      $('btnAkan').textContent = t('bukaSheet', { s: namaSheet(depan) });
      $('btnAkan').className = 'btn';
      tindakanAkan = 'buka';
      kotak.hidden = false;
    } else if (awal && lihat === akhir && idx > 0) {
      $('akanTeks').textContent = t('padamSheetNota', { d: namaSheet(ada[idx - 1]) });
      $('btnAkan').textContent = t('padamSheet');
      $('btnAkan').className = 'btn bahaya';
      tindakanAkan = 'padam';
      kotak.hidden = false;
    } else {
      kotak.hidden = true;
    }
  }

  function papar() {
    const adaSheet = senaraiKunci().length > 0;
    $('mula').hidden = adaSheet;
    $('isi').hidden = !adaSheet;
    $('ringkas').hidden = !adaSheet;
    $('btnTambah').hidden = !adaSheet;
    $('btnSebelum').hidden = !adaSheet;
    $('btnSelepas').hidden = !adaSheet;
    if (!adaSheet) {
      $('tajuk').textContent = 'MyBajet';
      document.title = 'MyBajet';
      $('gaji').textContent = '';
      $('awal').hidden = true;
      $('btnSemasa').hidden = true;
      return;
    }
    if (!data.sheets[lihat]) lihat = kunciUtama();
    paparKepala();
    paparRingkas();
    paparSenarai();
    paparHarian();
    paparJalurHutang();
  }

  const keAtas = () => window.scrollTo(0, 0);

  /* ---------- Toast ---------- */

  let toastMasa = null;
  let toastAsal = null;

  function toast(teks, buatAsal) {
    clearTimeout(toastMasa);
    toastAsal = buatAsal || null;
    $('toastTeks').textContent = teks;
    $('toastBtn').hidden = !buatAsal;
    $('toast').hidden = false;
    toastMasa = setTimeout(() => { $('toast').hidden = true; toastAsal = null; }, buatAsal ? 6000 : 3500);
  }

  $('toastBtn').addEventListener('click', () => {
    const f = toastAsal;
    clearTimeout(toastMasa);
    $('toast').hidden = true;
    toastAsal = null;
    if (f) f();
  });

  /* ---------- Pengesahan ---------- */

  const sah = $('sah');
  let sahSelesai = null;

  // Tunjuk soalan ya/tidak. Pulangkan Promise<boolean>.
  function sahkan(o) {
    return new Promise((resolve) => {
      $('sahTajuk').textContent = o.tajuk;
      $('sahTeks').textContent = o.teks || '';
      $('sahTeks').hidden = !o.teks;
      $('sahYa').textContent = o.ya;
      $('sahYa').className = 'btn ' + (o.bahaya ? 'bahaya-penuh' : 'utama');
      sahSelesai = resolve;
      sah.returnValue = '';
      sah.showModal();
      $('sahTidak').focus(); // lalai yang selamat
    });
  }

  // Dua pilihan sebenar (bukan ya/batal). Pulangkan 'a', 'b', atau null kalau ditutup.
  function pilihan(o) {
    return new Promise((resolve) => {
      $('sahTajuk').textContent = o.tajuk;
      $('sahTeks').textContent = o.teks || '';
      $('sahTeks').hidden = !o.teks;
      $('sahYa').textContent = o.a;
      $('sahYa').className = 'btn utama';
      $('sahTidak').textContent = o.b;
      sahSelesai = (v) => resolve(v);
      sahSelesai.dua = true;
      sah.returnValue = '';
      sah.showModal();
    });
  }

  $('sahYa').addEventListener('click', () => sah.close('ya'));
  $('sahTidak').addEventListener('click', () => sah.close('tidak'));
  sah.addEventListener('close', () => {
    const f = sahSelesai;
    sahSelesai = null;
    $('sahTidak').textContent = t('batal');
    if (!f) return;
    const v = sah.returnValue;
    if (f.dua) f(v === 'ya' ? 'a' : v === 'tidak' ? 'b' : null);
    else f(v === 'ya');
  });

  /* ---------- Tanda selesai: tekan 2 kali atau leret kiri ---------- */

  const cari = (id) => sheetLihat().items.find((i) => i.id === id);

  const getar = (ms) => { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* tak penting */ } } };

  // Kemas kini baris sedia ada sahaja (bukan lukis semula) supaya sapuan hijau kelihatan.
  function kemasBaris(item) {
    const li = $('senarai').querySelector('li[data-id="' + item.id + '"]');
    if (!li) return;
    li.classList.toggle('bayar', selesai(item));
    li.querySelector('.baris-utama').setAttribute('aria-pressed', String(selesai(item)));
    const label = li.querySelector('.aksi-selesai');
    if (label) label.firstChild.nodeValue = selesai(item) ? t('aksiBatalSelesai') : t('aksiSelesai');
  }

  const itemKumpulan = (g) => sheetLihat().items.filter((i) => i.type === 'out' && (i.group || '') === g);

  function kemasKumpulan(g) {
    $('senarai').querySelectorAll('.kumpulan').forEach((k) => {
      if (k.dataset.kumpulan !== g) return;
      k.querySelector('.kumpulan-semua').classList.toggle('penuh', itemKumpulan(g).every((i) => i.paid));
    });
  }

  function togolBayar(id) {
    const item = cari(id);
    if (!item || item.type !== 'out') return;
    item.paid = !item.paid;
    simpan();
    kemasBaris(item);
    kemasKumpulan(item.group || '');
    paparRingkas();
    getar(12);
    if (item.hutang || item.gabungan) papar(); // baki hutang berubah
  }

  // Selesaikan (atau batalkan) semua bayaran dalam satu kumpulan, selepas disahkan.
  async function selesaiSemua(g) {
    const sheet = lihat;
    const items = itemKumpulan(g);
    if (!items.length) return;
    const nama = g || t('tanpaKumpulan');
    const belum = items.filter((i) => !i.paid);
    const batal = belum.length === 0; // semua dah selesai: tawar batalkan
    const sasaran = batal ? items : belum;

    const ok = await sahkan(batal
      ? { tajuk: t('sahBatalSemuaTajuk', { g: nama }), teks: t('sahBatalSemuaTeks', { n: items.length }), ya: t('sahBatalSemuaYa') }
      : { tajuk: t('sahSemuaTajuk', { g: nama }), teks: t('sahSemuaTeks', { n: belum.length, j: fmt(jumlah(belum)) }), ya: t('sahSemuaYa') });
    if (!ok || lihat !== sheet) return;

    const asal = sasaran.map((i) => [i, i.paid]);
    sasaran.forEach((i) => { i.paid = !batal; });
    simpan();
    sasaran.forEach(kemasBaris);
    kemasKumpulan(g);
    paparRingkas();
    if (sasaran.some((i) => i.hutang || i.gabungan)) papar();
    getar(20);
    toast(batal ? t('semuaBatal', { g: nama }) : t('semuaSelesai', { g: nama, n: sasaran.length }), () => {
      asal.forEach(([i, p]) => { i.paid = p; });
      simpan();
      papar();
    });
  }

  // Padam item selepas disahkan. Masih boleh "Buat asal" dari toast.
  async function padamItem(id) {
    const sheet = lihat;
    const item = cari(id);
    if (!item) return;
    const ok = await sahkan({
      tajuk: t('sahPadamTajuk', { n: item.name }),
      teks: t('sahPadamTeks', { s: namaSheet(sheet) }),
      ya: t('padam'),
      bahaya: true,
    });
    if (!ok) return;
    const s = data.sheets[sheet];
    const pos = s ? s.items.findIndex((i) => i.id === id) : -1;
    if (pos < 0) return;
    const [dibuang] = s.items.splice(pos, 1);
    simpan();
    if (borang.open) borang.close();
    papar();
    toast(t('dipadam', { n: dibuang.name }), () => {
      const semula = data.sheets[sheet];
      if (!semula) return;
      semula.items.splice(Math.min(pos, semula.items.length), 0, dibuang);
      simpan();
      papar();
    });
  }

  let ketukAkhir = { id: null, masa: 0 };
  let leretTamat = 0; // masa leretan terakhir tamat, supaya ia tak dikira sebagai ketukan
  let tahanTamat = 0; // sama, untuk tekan lama
  let tahanAktif = false; // jari masih menekan selepas tekan lama dikesan

  $('senarai').addEventListener('click', (e) => {
    if (Date.now() - leretTamat < 400 || Date.now() - tahanTamat < 700) return;

    const semua = e.target.closest('.kumpulan-semua');
    if (semua) { selesaiSemua(semua.parentElement.dataset.kumpulan); return; }

    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const it = cari(edit.dataset.edit);
      if (it && it.pendapatan) bukaButiran(); else bukaBorang(edit.dataset.edit);
      return;
    }

    const utama = e.target.closest('.baris-utama');
    if (!utama) return;
    const li = utama.closest('li');
    if (li.classList.contains('ada-butiran')) { bukaButiran(); return; }
    if (!li.classList.contains('keluar')) return; // duit masuk dan potongan gaji tak ditanda
    const id = li.dataset.id;

    // Papan kekunci (Enter / Space): terus tanda.
    if (e.detail === 0) { togolBayar(id); return; }

    if (ketukAkhir.id === id && e.timeStamp - ketukAkhir.masa < 450) {
      ketukAkhir = { id: null, masa: 0 };
      togolBayar(id);
    } else {
      ketukAkhir = { id, masa: e.timeStamp };
    }
  });

  /* ---------- Leret baris: kiri = selesai, kanan = padam ---------- */

  let seret = null;

  function tamatSeret(buat) {
    if (!seret) return;
    const s = seret;
    seret = null;
    s.li.classList.remove('menyeret', 'lepas-had');
    s.isi.style.transform = '';
    if (!s.aktif) return;
    leretTamat = Date.now();
    // Biar baris meluncur balik dulu, kemudian buang kelas arah.
    setTimeout(() => s.li.classList.remove('leret-kiri', 'leret-kanan'), 220);
    if (!buat || Math.abs(s.dx) < s.had) return;
    if (s.dx < 0) togolBayar(s.id); else padamItem(s.id);
  }

  $('senarai').addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const li = e.target.closest('li.baris');
    if (!li) return;
    seret = {
      li, id: li.dataset.id, isi: li.querySelector('.baris-isi'), pid: e.pointerId,
      x: e.clientX, y: e.clientY, dx: 0, aktif: false,
      bolehSelesai: li.classList.contains('keluar'),
      had: Math.min(120, li.offsetWidth * 0.3),
    };
  });

  $('senarai').addEventListener('pointermove', (e) => {
    if (!seret || e.pointerId !== seret.pid) return;
    const dx = e.clientX - seret.x;
    const dy = e.clientY - seret.y;
    if (!seret.aktif) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { seret = null; return; } // menatal, bukan leret
      if (Math.abs(dx) < 12) return;
      seret.aktif = true;
      seret.li.classList.add('menyeret');
      try { seret.li.setPointerCapture(e.pointerId); } catch (err) { /* tak penting */ }
    }
    // Duit masuk tak boleh ditanda selesai: leret kiri hanya bergerak sedikit.
    const d = dx < 0 && !seret.bolehSelesai ? dx * 0.12 : dx;
    seret.dx = dx < 0 && !seret.bolehSelesai ? 0 : dx;
    seret.isi.style.transform = 'translateX(' + d + 'px)';
    seret.li.classList.toggle('leret-kiri', d < 0);
    seret.li.classList.toggle('leret-kanan', d > 0);
    const lepas = Math.abs(seret.dx) >= seret.had;
    if (lepas && !seret.li.classList.contains('lepas-had')) getar(8);
    seret.li.classList.toggle('lepas-had', lepas);
  });

  $('senarai').addEventListener('pointerup', (e) => { if (seret && e.pointerId === seret.pid) tamatSeret(true); });
  $('senarai').addEventListener('pointercancel', (e) => { if (seret && e.pointerId === seret.pid) tamatSeret(false); });

  /* ---------- Tekan lama nama kumpulan: selesaikan semua ---------- */

  let tahan = null;

  function batalTahan() {
    if (tahan) { clearTimeout(tahan.masa); tahan = null; }
  }

  $('senarai').addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.kumpulan');
    if (!k || e.target.closest('.kumpulan-semua')) return;
    batalTahan();
    tahan = {
      x: e.clientX, y: e.clientY,
      masa: setTimeout(() => {
        tahan = null;
        tahanAktif = true;
        tahanTamat = Date.now();
        getar(20);
        selesaiSemua(k.dataset.kumpulan);
      }, 550),
    };
  });
  $('senarai').addEventListener('pointermove', (e) => {
    if (tahan && Math.hypot(e.clientX - tahan.x, e.clientY - tahan.y) > 10) batalTahan();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => $('senarai').addEventListener(n, batalTahan));
  $('senarai').addEventListener('contextmenu', (e) => { if (e.target.closest('.kumpulan')) e.preventDefault(); });
  // Bila jari diangkat selepas tekan lama, ada pelayar yang hantar satu "klik".
  // Tandakan masa itu supaya klik tersebut tak menutup soalan yang baru dibuka.
  ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, () => {
    if (tahanAktif) { tahanAktif = false; tahanTamat = Date.now(); }
  }, true));

  /* ---------- Borang tambah / edit ---------- */

  const borang = $('borang');
  let sedangEdit = null; // id item, atau null untuk item baru

  const jenisDipilih = () => borang.querySelector('input[name="jenis"]:checked').value;

  function kemasBorangIkutJenis() {
    const keluar = jenisDipilih() === 'out';
    $('medanKumpulan').hidden = !keluar;
    $('medanBayar').hidden = !keluar; // hanya duit keluar ditanda selesai
    $('fBayarTeks').textContent = t('dahBayar');
  }

  function bukaBorang(id) {
    const item = id ? cari(id) : null;
    sedangEdit = item ? item.id : null;

    $('borangTajuk').textContent = item ? t('edit') : t('tambah');
    $('btnPadam').hidden = !item;
    $('borangRalat').hidden = true;

    borang.querySelector('input[name="jenis"][value="' + (item ? item.type : 'out') + '"]').checked = true;
    $('fNama').value = item ? item.name : '';
    $('fJumlah').value = item ? (item.amount ? item.amount.toFixed(2) : '') : '';
    const pilihan2 = data.kumpulan.slice();
    if (item && item.group && !pilihan2.includes(item.group)) pilihan2.push(item.group);
    $('fKumpulan').innerHTML = '<option value="">' + esc(t('tanpaPilihan')) + '</option>' +
      pilihan2.map((g) => '<option value="' + esc(g) + '">' + esc(g) + '</option>').join('');
    $('fKumpulan').value = item ? item.group : (data.kumpulan[0] || '');
    $('fCatatan').value = item ? item.note : '';
    $('fBayar').checked = item ? selesai(item) : false;
    $('medanTarikhB').hidden = !(item && (item.hutang || item.gabungan));
    if (item && (item.hutang || item.gabungan)) $('fTarikhB').value = tarikhLalaiBayaran(item, lihat);

    kemasBorangIkutJenis();
    borang.showModal();

    // Bila edit, yang paling kerap ditukar ialah jumlah.
    const fokus = item ? $('fJumlah') : $('fNama');
    fokus.focus();
    if (item) fokus.select();
  }

  function ralatBorang(teks, medan) {
    $('borangRalat').textContent = teks;
    $('borangRalat').hidden = false;
    medan.focus();
  }

  borang.querySelectorAll('input[name="jenis"]').forEach((r) => r.addEventListener('change', kemasBorangIkutJenis));

  $('borangForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = $('fNama').value.trim();
    if (!nama) { ralatBorang(t('ralatNama'), $('fNama')); return; }
    const amaun = bacaJumlah($('fJumlah').value);
    if (amaun === null) { ralatBorang(t('ralatJumlah'), $('fJumlah')); return; }

    const jenis = jenisDipilih();
    const nilai = {
      type: jenis,
      name: nama.slice(0, 80),
      amount: amaun,
      group: jenis === 'out' ? $('fKumpulan').value.trim().slice(0, 40) : '',
      note: $('fCatatan').value.trim().slice(0, 300),
      paid: jenis === 'out' && $('fBayar').checked,
    };

    const items = sheetLihat().items;
    let pesan = '';
    if (sedangEdit) {
      const item = cari(sedangEdit);
      if (item) {
        if (item.gabungan) {
          const hu = hadUbah(item);
          if (hu) {
            const maks = Array.from(hu.had.values()).reduce((a, b) => a + b, 0);
            if (keSen(amaun) > maks) { ralatBorang(t('ralatLebihBaki', { j: fmt(maks) }), $('fJumlah')); return; }
            item.pecahan = keRm(agihan(hu.s, keSen(amaun), hu.had));
          }
        }
        Object.assign(item, nilai);
        if ((item.hutang || item.gabungan) && $('fTarikhB').value) item.tarikh = $('fTarikhB').value; // untuk rekod sahaja
      }
    } else {
      const baru = Object.assign({ id: uid() }, nilai);
      // Letak selepas item terakhir dalam kumpulan yang sama, kalau ada.
      let pos = -1;
      items.forEach((i, n) => { if (i.type === baru.type && (baru.type !== 'out' || i.group === baru.group)) pos = n; });
      if (pos >= 0) items.splice(pos + 1, 0, baru); else items.push(baru);
    }
    simpan();
    borang.close();
    papar();
    toast(pesan || (sedangEdit ? t('disimpan') : t('ditambah', { n: nilai.name })));
  });

  $('btnBatal').addEventListener('click', () => borang.close());

  $('btnPadam').addEventListener('click', () => { padamItem(sedangEdit); });

  $('btnTambah').addEventListener('click', () => bukaBorang(null));

  // Tekan kawasan gelap di luar helaian untuk tutup.
  document.querySelectorAll('dialog.helai').forEach((d) => {
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      if (tahanAktif || Date.now() - tahanTamat < 700) return; // klik sisa daripada tekan lama
      const r = d.getBoundingClientRect();
      const dalam = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!dalam) d.close();
    });
  });

  /* ---------- Tukar bulan ---------- */

  function alih(langkah) {
    const ada = senaraiKunci();
    const idx = ada.indexOf(lihat) + langkah;
    if (idx < 0 || idx >= ada.length) return;
    lihat = ada[idx];
    papar();
    keAtas();
  }

  $('btnSebelum').addEventListener('click', () => alih(-1));
  $('btnSelepas').addEventListener('click', () => alih(1));
  $('btnSemasa').addEventListener('click', () => { lihat = kunciUtama(); papar(); keAtas(); });

  /* ---------- Sediakan sheet bulan depan lebih awal ---------- */

  $('btnAkan').addEventListener('click', () => {
    if (tindakanAkan === 'sedia') {
      const dari = kunciAkhir();
      const baru = kunciSelepas(dari);
      if (data.sheets[baru]) return;
      data.sheets[baru] = salin(dari, baru);
      simpan();
      lihat = baru;
      papar();
      keAtas();
      toast(t('sheetSedia', { s: namaSheet(baru), d: namaSheet(dari) }) + (data.sheets[baru].naik ? t('naikApril') : ''));
    } else if (tindakanAkan === 'buka') {
      alih(1);
    } else if (tindakanAkan === 'padam') {
      const k = lihat;
      if (k <= kunciUtama()) return; // hanya sheet yang disediakan awal boleh dipadam
      const simpanan = data.sheets[k];
      delete data.sheets[k];
      simpan();
      lihat = kunciUtama();
      papar();
      keAtas();
      toast(t('sheetDipadam', { s: namaSheet(k) }), () => {
        if (data.sheets[k]) return;
        data.sheets[k] = simpanan;
        simpan();
        lihat = k;
        papar();
        keAtas();
      });
    }
  });

  /* ---------- Tetapan: bahasa, paparan, simpan salinan & import ---------- */

  const menu = $('menu');

  $('btnMenu').addEventListener('click', () => {
    menu.querySelector('input[name="bahasa"][value="' + tetapan.bahasa + '"]').checked = true;
    menu.querySelector('input[name="tema"][value="' + tetapan.tema + '"]').checked = true;
    menu.showModal();
  });
  $('btnTutupMenu').addEventListener('click', () => menu.close());

  menu.querySelectorAll('input[name="bahasa"]').forEach((r) => r.addEventListener('change', () => {
    tetapan.bahasa = r.value;
    simpanTetapan();
    gunaBahasa();
    papar();
    paparTetapanSelaras();
    setStatus(statusSelaras);
  }));

  menu.querySelectorAll('input[name="tema"]').forEach((r) => r.addEventListener('change', () => {
    tetapan.tema = r.value;
    simpanTetapan();
    gunaTema();
  }));

  /* ---------- Tarikh gaji: senarai dan isian ---------- */

  const gajiHelai = $('gajiHelai');
  let gajiTahun = null;

  const hariDalamBulan = (y, m) => new Date(y, m + 1, 0).getDate();

  function hadTahunGaji() {
    const rasmi = Object.keys(window.TARIKH_GAJI || {}).concat(Object.keys(window.TARIKH_GAJI_ANGGARAN || {})).map(Number);
    const sendiri = Object.keys(data.gaji).map(Number);
    const kini = hariIni().getFullYear();
    return {
      min: Math.min(kini, ...rasmi, ...sendiri),
      max: Math.max(kini + 2, ...rasmi.map((y) => y + 1), ...sendiri.map((y) => y + 1)),
    };
  }

  function paparGaji() {
    const y = gajiTahun;
    const had = hadTahunGaji();
    const sendiri = data.gaji[y];
    const rasmi = gajiRasmi(y);
    const anggar = gajiAnggar(y);
    const utama = kunciUtama();
    const perayaan = (window.PERAYAAN || {})[y] || [];

    $('gajiTahun').textContent = y;
    $('gajiSebelum').disabled = y <= had.min;
    $('gajiSelepas').disabled = y >= had.max;
    $('gajiSumber').textContent = sendiri ? t('gajiSendiri')
      : rasmi ? t('gajiRasmi')
      : anggar ? t('gajiAnggar', { y })
      : t('gajiTiada', { y, d: gajiLalai() });
    $('gajiAsal').hidden = !(sendiri && (rasmi || anggar));
    $('gajiRalat').hidden = true;

    let h = '';
    for (let m = 0; m < 12; m += 1) {
      const d = tarikhGaji(y, m);
      h += '<li' + (utama === kunci(y, m) ? ' class="kini"' : '') + '>' +
        '<label for="gajiHari' + m + '">' + esc(t('bulan')[m]) +
          perayaan.filter((p) => p[0] === m + 1).map((p) =>
            '<small class="g-nota">' + esc((t('perayaan')[p[2]] || p[2]) + ', ' + p[1] + ' ' + t('bulanPendek')[m]) + '</small>').join('') +
        '</label>' +
        '<input id="gajiHari' + m + '" type="number" inputmode="numeric" min="1" max="' + hariDalamBulan(y, m) + '" value="' + d.getDate() + '" data-m="' + m + '">' +
        '<span class="g-hari">' + esc(t('hari')[d.getDay()]) + '</span>' +
      '</li>';
    }
    $('gajiSenarai').innerHTML = h;
  }

  function bukaGaji(tahun) {
    const had = hadTahunGaji();
    gajiTahun = Math.min(had.max, Math.max(had.min, tahun || hariIni().getFullYear()));
    paparGaji();
    gajiHelai.showModal();
    $('gajiTutup').focus();
  }

  // Tunjuk hari (Isnin, Selasa...) sebaik sahaja nombor ditukar.
  $('gajiSenarai').addEventListener('input', (e) => {
    const inp = e.target.closest('input');
    if (!inp) return;
    $('gajiRalat').hidden = true;
    const m = Number(inp.dataset.m);
    const h = Number(inp.value);
    const sah2 = Number.isInteger(h) && h >= 1 && h <= hariDalamBulan(gajiTahun, m);
    inp.parentElement.querySelector('.g-hari').textContent = sah2 ? t('hari')[new Date(gajiTahun, m, h).getDay()] : '';
  });

  $('gajiSebelum').addEventListener('click', () => { gajiTahun -= 1; paparGaji(); });
  $('gajiSelepas').addEventListener('click', () => { gajiTahun += 1; paparGaji(); });
  $('gajiTutup').addEventListener('click', () => gajiHelai.close());

  function selepasTukarGaji() {
    simpan();
    if (!semakBulanBaru()) papar();
  }

  $('gajiSimpan').addEventListener('click', () => {
    const y = gajiTahun;
    const hari = [];
    for (const inp of $('gajiSenarai').querySelectorAll('input')) {
      const m = Number(inp.dataset.m);
      const h = Number(inp.value);
      const maks = hariDalamBulan(y, m);
      if (!Number.isInteger(h) || h < 1 || h > maks) {
        $('gajiRalat').textContent = t('gajiRalat', { b: t('bulan')[m], n: maks });
        $('gajiRalat').hidden = false;
        inp.focus();
        return;
      }
      hari.push(h);
    }
    const rasmi = gajiRasmi(y);
    // Sama dengan pekeliling: tak perlu simpan salinan sendiri.
    if (rasmi && hari.every((h, m) => h === Number(rasmi[m]))) delete data.gaji[y];
    else data.gaji[y] = hari;
    selepasTukarGaji();
    gajiHelai.close();
    toast(t('gajiDisimpan', { y }));
  });

  $('gajiAsal').addEventListener('click', () => {
    const y = gajiTahun;
    delete data.gaji[y];
    selepasTukarGaji();
    paparGaji();
    toast(t('gajiDipulih', { y }));
  });

  $('btnGaji').addEventListener('click', () => { menu.close(); bukaGaji(lihat ? pecah(lihat).y : null); });
  $('gaji').addEventListener('click', () => { if (lihat) bukaGaji(pecah(lihat).y); });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const dengar = () => { if (tetapan.tema === 'sistem') gunaTema(); };
    if (mq.addEventListener) mq.addEventListener('change', dengar); else if (mq.addListener) mq.addListener(dengar);
  }

  $('btnEksport').addEventListener('click', () => {
    if (!senaraiKunci().length) { menu.close(); toast(t('tiadaData')); return; }
    const d = new Date();
    const nama = 'mybajet-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
    const isi = JSON.stringify({ app: 'bajet-bulanan', v: 1, disimpan: d.toISOString(), sheets: data.sheets, gaji: data.gaji, kumpulan: data.kumpulan, hutang: data.hutang, gabungan: data.gabungan, tertunda: data.tertunda, aliasSlip: data.aliasSlip, harian: data.harian }, null, 2);
    const url = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nama;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    menu.close();
    toast(t('salinanDisimpan', { f: nama }));
  });

  function pilihFail() { $('failImport').value = ''; $('failImport').click(); }
  $('btnImport').addEventListener('click', () => { menu.close(); pilihFail(); });
  $('btnImportMula').addEventListener('click', pilihFail);

  $('failImport').addEventListener('change', async (e) => {
    const fail = e.target.files && e.target.files[0];
    if (!fail) return;
    let j;
    try {
      j = JSON.parse(await fail.text());
    } catch (err) {
      toast(t('failRosak'));
      return;
    }

    if (j && j.sheets && typeof j.sheets === 'object') {
      // Salinan penuh: ganti semua bulan.
      const baru = bersihSheets(j.sheets);
      if (!Object.keys(baru).length) { toast(t('failTiadaBulan')); return; }
      if (senaraiKunci().length && !(await sahkan({ tajuk: t('sahGantiSemua'), teks: t('sahGantiSemuaTeks'), ya: t('ganti'), bahaya: true }))) return;
      data = { v: 1, sheets: baru, gaji: bersihGaji(j.gaji), kumpulan: bersihKumpulan(j.kumpulan), hutang: bersihHutang(j.hutang), gabungan: bersihGabungan(j.gabungan), tertunda: bersihTertunda(j.tertunda), aliasSlip: bersihAlias(j.aliasSlip), harian: bersihHarian(j.harian) };
      kemasGabungan();
      pastikanKumpulan();
      simpan();
      sediakanSheet();
      catatUtama();
      lihat = kunciUtama();
      papar();
      toast(t('dipulihkan', { n: Object.keys(baru).length }));
    } else if (j && Array.isArray(j.items)) {
      // Senarai sahaja: jadikan senarai bulan yang sedang dipapar.
      const k = senaraiKunci().length ? lihat : kunciSemasa(hariIni());
      const sedia = data.sheets[k];
      if (sedia && sedia.items.length && !(await sahkan({ tajuk: t('sahGantiSenarai', { s: namaSheet(k) }), teks: t('sahGantiSenaraiGabung'), ya: t('ganti'), bahaya: true }))) return;
      // Item yang sama nama dan jenis kekalkan jumlah, catatan dan tanda selesai yang ada sekarang.
      const lama = new Map();
      if (sedia) sedia.items.forEach((i) => lama.set(i.type + '|' + i.name.toLowerCase(), i));
      const items = j.items.map(bersihItem).map((i) => {
        const l = lama.get(i.type + '|' + i.name.toLowerCase());
        if (!l || i.pendapatan || i.type === 'potong') return i;
        return Object.assign(i, { amount: l.amount, paid: l.paid, note: l.note || i.note });
      });
      data.sheets[k] = { items };
      const susunan = bersihKumpulan(j.kumpulan);
      if (susunan.length) data.kumpulan = susunan;
      pastikanKumpulan();
      simpan();
      catatUtama();
      lihat = k;
      papar();
      toast(t('dimasukkan', { n: j.items.length, s: namaSheet(k) }));
    } else {
      toast(t('failBukan'));
    }
  });

  $('btnKosong').addEventListener('click', () => {
    lihat = kunciSemasa(hariIni());
    data.sheets[lihat] = { items: [] };
    simpan();
    catatUtama();
    papar();
  });

  /* ---------- Butiran gaji ---------- */

  const butiran = $('butiranHelai');
  let butiranBaris = []; // salinan kerja pendapatan

  const itemGaji = () => sheetLihat().items.find((i) => i.type === 'in' && i.pendapatan);

  function kiraButiran() {
    const kasar = butiranBaris.reduce((s, r) => s + (bacaJumlah(r.amount) === null ? 0 : keSen(bacaJumlah(r.amount))), 0);
    const potong = jumlah(sheetLihat().items.filter((i) => i.type === 'potong'));
    $('bKasar').textContent = fmt(kasar);
    $('bPotong').textContent = fmt(potong);
    $('bBersih').innerHTML = '<small>RM</small>' + fmt(Math.max(0, kasar - potong));
  }

  function paparButiran() {
    $('bPendapatan').innerHTML = butiranBaris.map((r, n) =>
      '<li>' +
        '<input class="b-nama" type="text" maxlength="60" value="' + esc(r.name) + '" data-n="' + n + '" aria-label="' + esc(t('namaPendapatan')) + '">' +
        '<input class="b-amaun" type="text" inputmode="decimal" value="' + esc(r.amount) + '" data-n="' + n + '" aria-label="' + esc(t('fJumlah')) + '">' +
        '<button class="b-buang" type="button" data-n="' + n + '" aria-label="' + esc(t('buangBaris', { n: r.name || '-' })) + '">' + IKON_TONG + '</button>' +
      '</li>').join('');
    const potong = sheetLihat().items.filter((i) => i.type === 'potong');
    $('bPotongan').innerHTML = potong.length
      ? potong.map((i) => '<li><span>' + esc(i.name) + '</span><span>' + fmt(keSen(i.amount)) + '</span></li>').join('')
      : '<li class="kosong-kecil">' + esc(t('tiadaPotongan')) + '</li>';
    $('butiranRalat').hidden = true;
    kiraButiran();
  }

  function bukaButiran() {
    const g = itemGaji();
    if (!g) return;
    $('butiranTajuk').textContent = t('butiranTajuk', { s: namaSheet(lihat) });
    butiranBaris = g.pendapatan.map((r) => ({ name: r.name, amount: r.amount.toFixed(2) }));
    paparButiran();
    butiran.showModal();
    $('butiranTutup').focus();
  }

  $('bPendapatan').addEventListener('input', (e) => {
    const n = Number(e.target.dataset.n);
    if (!butiranBaris[n]) return;
    if (e.target.classList.contains('b-nama')) butiranBaris[n].name = e.target.value;
    if (e.target.classList.contains('b-amaun')) butiranBaris[n].amount = e.target.value;
    $('butiranRalat').hidden = true;
    kiraButiran();
  });
  $('bPendapatan').addEventListener('click', (e) => {
    const b = e.target.closest('.b-buang');
    if (!b) return;
    butiranBaris.splice(Number(b.dataset.n), 1);
    paparButiran();
  });
  $('bTambah').addEventListener('click', () => {
    butiranBaris.push({ name: '', amount: '' });
    paparButiran();
    const semua = $('bPendapatan').querySelectorAll('.b-nama');
    if (semua.length) semua[semua.length - 1].focus();
  });
  $('butiranTutup').addEventListener('click', () => butiran.close());
  $('butiranSimpan').addEventListener('click', () => {
    const baris = [];
    for (const r of butiranBaris) {
      const nama = r.name.trim();
      const amaun = bacaJumlah(r.amount);
      if (!nama && (r.amount === '' || amaun === 0)) continue; // baris kosong diabaikan
      if (!nama || amaun === null) { $('butiranRalat').textContent = t('ralatPendapatan'); $('butiranRalat').hidden = false; return; }
      baris.push({ name: nama.slice(0, 60), amount: amaun });
    }
    const g = itemGaji();
    if (!g || !baris.length) { $('butiranRalat').textContent = t('ralatPendapatan'); $('butiranRalat').hidden = false; return; }
    g.pendapatan = baris;
    simpan();
    butiran.close();
    papar();
    toast(t('butiranDisimpan'));
  });

  /* ---------- Tampal slip gaji ---------- */

  // Teks slip ditampal → senarai { nama, sen }, gaji kasar dan gaji bersih.
  // Format "RM x / NAMA" (jumlah dulu) atau "NAMA / RM x" (nama dulu), atau sebaris.
  const RE_JUMLAH = /RM\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*\.\d{2})(?!\d)/i;
  function huraiSlip(teks) {
    const token = [];
    String(teks || '').split(/\r?\n/).forEach((baris) => {
      const b = baris.replace(/\s+/g, ' ').trim();
      if (!b) return;
      const m = b.match(RE_JUMLAH);
      if (!m) { token.push({ j: 'T', teks: b }); return; }
      const sen = keSen(Number((m[1] || m[2]).replace(/,/g, '')));
      const lain = (b.slice(0, m.index) + ' ' + b.slice(m.index + m[0].length)).replace(/^[\s:–-]+|[\s:–-]+$/g, '').replace(/^\((.*)\)$/, '$1').trim();
      token.push({ j: 'A', sen, teks: lain });
    });
    // Jumlah dulu kalau token terakhir ialah nama; nama dulu kalau token terakhir ialah jumlah.
    const jumlahDulu = token.length && token[token.length - 1].j === 'T';
    const masuk = [];
    const guna = new Set();
    token.forEach((tk, n) => {
      if (tk.j !== 'A') return;
      if (tk.teks) { masuk.push({ nama: tk.teks, sen: tk.sen }); return; }
      const k = jumlahDulu ? n + 1 : n - 1;
      if (token[k] && token[k].j === 'T' && !guna.has(k)) { guna.add(k); masuk.push({ nama: token[k].teks, sen: tk.sen }); return; }
      masuk.push({ nama: '', sen: tk.sen });
    });
    const hasil = { kasar: null, bersih: null, baris: [] };
    masuk.forEach((e) => {
      if (!e.nama) { if (hasil.bersih === null) hasil.bersih = e.sen; return; }
      if (/kasar|gross/i.test(e.nama)) { if (hasil.kasar === null) hasil.kasar = e.sen; return; }
      if (/bersih|\bnett?\b/i.test(e.nama)) { if (hasil.bersih === null) hasil.bersih = e.sen; return; }
      if (/jumlah|total/i.test(e.nama)) return;
      hasil.baris.push({ nama: e.nama.slice(0, 80), sen: e.sen });
    });
    return hasil;
  }

  const normNama = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  function lcs(a, b) {
    let atas = new Array(b.length + 1).fill(0);
    for (let i = 1; i <= a.length; i++) {
      const kini = [0];
      for (let j = 1; j <= b.length; j++) kini[j] = a[i - 1] === b[j - 1] ? atas[j - 1] + 1 : Math.max(atas[j], kini[j - 1]);
      atas = kini;
    }
    return atas[b.length];
  }
  // Markah padanan nama slip (yang selalunya disingkat) dengan nama dalam MyBajet.
  function markahNama(slip, app) {
    const s = normNama(slip);
    const a = normNama(app);
    if (!s || !a) return 0;
    const alias = data.aliasSlip[s];
    if (alias !== undefined && normNama(alias) === a) return 3;
    if (s === a) return 2;
    if (s[0] !== a[0]) return 0;
    const l = lcs(s, a);
    const liputan = l / s.length;
    return liputan >= 0.85 ? liputan + 0.2 * (l / a.length) : 0;
  }

  const slipH = $('slipHelai');
  let slip = null; // { hasil, baris: [{nama, sen, pilih, auto}], hilang: {id: 'buang'|'kekal'}, calon }

  function calonSlip() {
    const potong = sheetLihat().items.filter((i) => i.type === 'potong').map((i) => ({ kod: 'p:' + i.id, nama: i.name, sen: keSen(i.amount) }));
    const g = itemGaji();
    const pend = g ? g.pendapatan.map((r, n) => ({ kod: 'g:' + n, nama: r.name, sen: keSen(r.amount) })) : [];
    return potong.concat(pend);
  }

  function padankanSlip(hasil) {
    const calon = calonSlip();
    const baris = hasil.baris.map((b) => ({ nama: b.nama, sen: b.sen, pilih: 'baru-p', auto: null }));
    const pasangan = [];
    baris.forEach((b, r) => {
      const alias = data.aliasSlip[normNama(b.nama)];
      if (alias === '') { b.pilih = 'abai'; b.auto = 'abai'; return; }
      calon.forEach((c) => { const m = markahNama(b.nama, c.nama); if (m > 0) pasangan.push({ r, kod: c.kod, m }); });
    });
    pasangan.sort((x, y) => y.m - x.m);
    const diguna = new Set();
    pasangan.forEach((p) => {
      if (baris[p.r].auto || diguna.has(p.kod)) return;
      baris[p.r].pilih = p.kod; baris[p.r].auto = p.kod; diguna.add(p.kod);
    });
    slip = { hasil, baris, hilang: {}, calon };
  }

  // Kira apa yang akan berubah ikut pilihan semasa.
  function kiraSlip() {
    const { hasil, baris, calon } = slip;
    const namaKod = new Map(calon.map((c) => [c.kod, c]));
    const dipilih = new Set(baris.map((b) => b.pilih));
    const ubah = [];
    let sama = 0;
    baris.forEach((b) => {
      const c = namaKod.get(b.pilih);
      if (!c) return;
      if (c.sen !== b.sen) ubah.push({ nama: c.nama, dari: c.sen, ke: b.sen }); else sama++;
    });
    const baru = baris.filter((b) => b.pilih === 'baru-p' || b.pilih === 'baru-g');
    const hilang = calon.filter((c) => c.kod.startsWith('p:') && !dipilih.has(c.kod));
    // Pendapatan selepas kemas kini, dan pelarasan gaji pokok ikut gaji kasar.
    const g = itemGaji();
    let pokok = null;
    if (g) {
      const pend = g.pendapatan.map((r, n) => { const b = baris.find((x) => x.pilih === 'g:' + n); return b ? b.sen : keSen(r.amount); });
      baris.filter((b) => b.pilih === 'baru-g').forEach((b) => pend.push(b.sen));
      const jum = pend.reduce((a, c) => a + c, 0);
      if (hasil.kasar !== null && jum !== hasil.kasar) {
        let n = g.pendapatan.findIndex((r) => /gaji\s*pokok|basic/i.test(r.name));
        if (n < 0) n = 0;
        const ke = pend[n] + (hasil.kasar - jum);
        if (ke >= 0) pokok = { n, nama: g.pendapatan[n].name, dari: pend[n], ke };
      }
    }
    // Bersih selepas kemas kini, ikut MyBajet.
    const kasarBaru = g ? g.pendapatan.reduce((a, r, n) => {
      if (pokok && pokok.n === n) return a + pokok.ke;
      const b = baris.find((x) => x.pilih === 'g:' + n);
      return a + (b ? b.sen : keSen(r.amount));
    }, 0) + baris.filter((b) => b.pilih === 'baru-g').reduce((a, b) => a + b.sen, 0) : 0;
    const potongBaru = calon.filter((c) => c.kod.startsWith('p:')).reduce((a, c) => {
      const b = baris.find((x) => x.pilih === c.kod);
      if (b) return a + b.sen;
      return a + (slip.hilang[c.kod] === 'kekal' ? c.sen : 0);
    }, 0) + baris.filter((b) => b.pilih === 'baru-p').reduce((a, b) => a + b.sen, 0);
    const potongLama = calon.filter((c) => c.kod.startsWith('p:')).reduce((a, c) => a + c.sen, 0);
    const kasarLama = g ? g.pendapatan.reduce((a, r) => a + keSen(r.amount), 0) : 0;
    // Semakan slip: kasar − potongan dalam slip = bersih dalam slip.
    const potongSlip = baris.filter((b) => b.pilih.startsWith('p:') || b.pilih === 'baru-p').reduce((a, b) => a + b.sen, 0);
    const buang = hilang.filter((c) => slip.hilang[c.kod] !== 'kekal');
    return { ubah, sama, baru, hilang, buang, pokok, potongSlip, bersihLama: kasarLama - potongLama, bersihBaru: kasarBaru - potongBaru,
      bil: ubah.length + baru.length + buang.length + (pokok ? 1 : 0) };
  }

  function pilihanSlip(b, r) {
    const pil = [];
    slip.calon.forEach((c) => {
      const lain = slip.baris.some((x, n) => n !== r && x.pilih === c.kod);
      if (lain) return;
      pil.push([c.kod, t(c.kod.startsWith('p:') ? 'slipSamaPotong' : 'slipSamaPend', { n: c.nama })]);
    });
    pil.push(['baru-p', t('slipBaruPotong')], ['baru-g', t('slipBaruPend')], ['abai', t('slipAbai')]);
    return '<select data-r="' + r + '" aria-label="' + esc(b.nama) + '">' +
      pil.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === b.pilih ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>';
  }

  function paparSlip() {
    const k = kiraSlip();
    const { hasil, baris, calon } = slip;
    const namaKod = new Map(calon.map((c) => [c.kod, c.nama]));
    let h = '';
    if (hasil.kasar !== null && hasil.bersih !== null) {
      const kira = hasil.kasar - k.potongSlip;
      const ok = kira === hasil.bersih;
      h += '<div class="slip-semak ' + (ok ? 'ok' : 'beza') + '">' + (ok ? IKON_TANDA : IKON_AMARAN) + '<span>' +
        (ok ? t('slipPadan', { k: fmt(hasil.kasar), p: fmt(k.potongSlip), b: fmt(hasil.bersih) })
          : t('slipTakPadan', { k: fmt(hasil.kasar), p: fmt(k.potongSlip), c: fmt(kira), b: fmt(hasil.bersih), d: fmt(Math.abs(kira - hasil.bersih)) })) + '</span></div>';
    } else {
      h += '<p class="slip-semak neutral">' + esc(t('slipTiadaSemak')) + '</p>';
    }
    h += '<div class="slip-kiraan">' +
      '<div><b class="ubah">' + (k.ubah.length + (k.pokok ? 1 : 0)) + '</b>' + esc(t('slipBerubah')) + '</div>' +
      '<div><b>' + k.baru.length + '</b>' + esc(t('slipRowBaru')) + '</div>' +
      '<div><b>' + k.sama + '</b>' + esc(t('slipSama')) + '</div></div>';
    if (k.ubah.length || k.pokok) {
      h += '<h3>' + esc(t('slipBerubahT')) + '</h3><div class="slip-ubah">' +
        k.ubah.map((u) => '<span>' + esc(u.nama) + '</span><s>' + fmt(u.dari) + '</s><span aria-hidden="true">→</span><b>' + fmt(u.ke) + '</b>').join('') +
        (k.pokok ? '<span>' + esc(k.pokok.nama) + ' <small>' + esc(t('slipIkutKasar')) + '</small></span><s>' + fmt(k.pokok.dari) + '</s><span aria-hidden="true">→</span><b>' + fmt(k.pokok.ke) + '</b>' : '') +
        '</div>';
    }
    // Row slip yang tak padan sendiri: pilih apa ia.
    const takPadan = baris.map((b, r) => [b, r]).filter(([b]) => !b.auto);
    if (takPadan.length) {
      h += '<h3>' + esc(t('slipBaruT', { n: takPadan.length })) + '</h3>' +
        takPadan.map(([b, r]) => '<div class="slip-kotak"><div class="slip-baris"><b>' + esc(b.nama) + '</b><b>RM ' + fmt(b.sen) + '</b></div>' +
          '<label class="slip-pilih"><span>' + esc(t('slipIniApa')) + '</span>' + pilihanSlip(b, r) + '</label></div>').join('');
    }
    if (k.hilang.length) {
      h += '<h3>' + esc(t('slipHilangT', { n: k.hilang.length })) + '</h3>' +
        k.hilang.map((c) => {
          const kekal = slip.hilang[c.kod] === 'kekal';
          return '<div class="slip-kotak"><div class="slip-baris"><b>' + esc(c.nama) + '</b><b>' + fmt(c.sen) + '</b></div>' +
            '<div class="pilih dua slip-hilang">' +
            '<label class="pil"><input type="radio" name="h-' + esc(c.kod) + '" value="buang" data-h="' + esc(c.kod) + '"' + (kekal ? '' : ' checked') + '><span>' + esc(t('slipBuang')) + '</span></label>' +
            '<label class="pil"><input type="radio" name="h-' + esc(c.kod) + '" value="kekal" data-h="' + esc(c.kod) + '"' + (kekal ? ' checked' : '') + '><span>' + esc(t('slipKekal')) + '</span></label></div></div>';
        }).join('');
    }
    const lain = baris.map((b, r) => [b, r]).filter(([b]) => b.auto);
    if (lain.length) {
      const singkat = lain.filter(([b]) => b.auto !== 'abai' && normNama(b.nama) !== normNama(namaKod.get(b.auto) || ''));
      h += '<h3>' + esc(t('slipPadananT')) + '</h3>';
      if (singkat.length) {
        h += '<div class="slip-padan">' + singkat.slice(0, 4).map(([b]) => '<span>' + esc(b.nama) + '</span><span>' + esc(namaKod.get(b.pilih) || t('slipBaruPotong')) + '</span>').join('') + '</div>';
        if (singkat.length > 4) h += '<p class="slip-lagi">' + esc(t('slipDanLagi', { n: singkat.length - 4 })) + '</p>';
      }
      h += '<details class="slip-semua"' + (slip.buka ? ' open' : '') + '><summary>' + esc(t('slipLihatSemua')) + '</summary>' +
        lain.map(([b, r]) => '<label class="slip-pilih"><span>' + esc(b.nama) + ' · RM ' + fmt(b.sen) + '</span>' + pilihanSlip(b, r) + '</label>').join('') + '</details>';
    }
    h += '<div class="slip-bersih"><span>' + esc(t('gajiBersih')) + '</span><span>' +
      (k.bersihBaru !== k.bersihLama ? '<s>' + fmt(k.bersihLama) + '</s> ' : '') + '<b>' + fmt(k.bersihBaru) + '</b></span></div>';
    $('slipHasil').innerHTML = h;
    $('slipGuna').textContent = k.bil ? t('slipKemas', { n: k.bil }) : t('slipTiadaUbah');
  }

  function bukaSlip() {
    if (!itemGaji()) return;
    $('slipTeks').value = '';
    $('slipRalat').hidden = true;
    $('slipLangkah1').hidden = false;
    $('slipLangkah2').hidden = true;
    $('slipKlip').hidden = !(navigator.clipboard && navigator.clipboard.readText);
    slip = null;
    slipH.showModal();
    $('slipTeks').focus();
  }

  $('btnSlip').addEventListener('click', bukaSlip);
  $('slipBatal').addEventListener('click', () => slipH.close());
  $('slipKlip').addEventListener('click', async () => {
    try { $('slipTeks').value = await navigator.clipboard.readText(); } catch (e) { toast(t('slipKlipGagal')); }
  });
  $('slipSemak').addEventListener('click', () => {
    const hasil = huraiSlip($('slipTeks').value);
    if (!hasil.baris.length && hasil.kasar === null) { $('slipRalat').textContent = t('slipKosong'); $('slipRalat').hidden = false; return; }
    padankanSlip(hasil);
    paparSlip();
    $('slipLangkah1').hidden = true;
    $('slipLangkah2').hidden = false;
    slipH.scrollTop = 0;
  });
  $('slipKembali').addEventListener('click', () => { $('slipLangkah1').hidden = false; $('slipLangkah2').hidden = true; });
  $('slipHasil').addEventListener('change', (e) => {
    const s = e.target.closest('select[data-r]');
    if (s) { slip.baris[Number(s.dataset.r)].pilih = s.value; slip.buka = !!e.target.closest('details'); paparSlip(); return; }
    const h = e.target.closest('input[data-h]');
    if (h) { slip.hilang[h.dataset.h] = h.value; paparSlip(); }
  });

  $('slipGuna').addEventListener('click', () => {
    if (!slip) return;
    const k = kiraSlip();
    const sheet = sheetLihat();
    const asal = { items: JSON.stringify(sheet.items), alias: Object.assign({}, data.aliasSlip), k: lihat };
    const g = itemGaji();
    const cariId = (kod) => sheet.items.find((i) => 'p:' + i.id === kod);
    slip.baris.forEach((b) => {
      const n = normNama(b.nama);
      if (b.pilih.startsWith('p:')) {
        const i = cariId(b.pilih);
        if (!i) return;
        i.amount = b.sen / 100;
        if (normNama(i.name) !== n) data.aliasSlip[n] = i.name;
      } else if (b.pilih.startsWith('g:') && g) {
        const r = g.pendapatan[Number(b.pilih.slice(2))];
        if (!r) return;
        r.amount = b.sen / 100;
        if (normNama(r.name) !== n) data.aliasSlip[n] = r.name;
      } else if (b.pilih === 'baru-p') {
        letakItem(sheet.items, { id: uid(), type: 'potong', name: b.nama, amount: b.sen / 100, group: '', note: '', paid: false });
        delete data.aliasSlip[n];
      } else if (b.pilih === 'baru-g' && g) {
        g.pendapatan.push({ name: b.nama.slice(0, 60), amount: b.sen / 100 });
        delete data.aliasSlip[n];
      } else if (b.pilih === 'abai') {
        data.aliasSlip[n] = '';
      }
    });
    if (k.pokok && g && g.pendapatan[k.pokok.n]) g.pendapatan[k.pokok.n].amount = k.pokok.ke / 100;
    const buang = new Set(k.buang.map((c) => c.kod));
    sheet.items = sheet.items.filter((i) => !buang.has('p:' + i.id));
    const alias = Object.keys(data.aliasSlip);
    if (alias.length > 300) alias.slice(0, alias.length - 300).forEach((x) => delete data.aliasSlip[x]);
    simpan();
    slipH.close();
    if (butiran.open) butiran.close();
    papar();
    if (!k.bil) { toast(t('slipTiadaUbahToast')); return; }
    toast(t('slipDikemas', { n: k.bil }), () => {
      if (!data.sheets[asal.k]) return;
      data.sheets[asal.k].items = JSON.parse(asal.items);
      data.aliasSlip = asal.alias;
      simpan();
      papar();
    });
  });

  /* ---------- Urus kategori ---------- */

  const kategori = $('kategoriHelai');

  const kiraItemKategori = (g) => Object.values(data.sheets).reduce((s, sh) => s + sh.items.filter((i) => i.type === 'out' && i.group === g).length, 0);

  function paparKategori() {
    const n = data.kumpulan.length;
    $('kSenarai').innerHTML = data.kumpulan.map((g, i) =>
      '<li>' +
        '<input type="text" maxlength="40" value="' + esc(g) + '" data-i="' + i + '" aria-label="' + esc(t('kategori')) + ' ' + (i + 1) + '">' +
        '<button class="ikon-btn k-naik" type="button" data-i="' + i + '" aria-label="' + esc(t('naik')) + '"' + (i === 0 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>' +
        '<button class="ikon-btn k-turun" type="button" data-i="' + i + '" aria-label="' + esc(t('turun')) + '"' + (i === n - 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg></button>' +
        '<button class="ikon-btn k-padam" type="button" data-i="' + i + '" aria-label="' + esc(t('padam')) + ' ' + esc(g) + '">' + IKON_TONG + '</button>' +
      '</li>').join('');
  }

  function selepasKategori() { simpan(); papar(); paparKategori(); }

  $('kSenarai').addEventListener('change', (e) => {
    const inp = e.target.closest('input');
    if (!inp) return;
    const i = Number(inp.dataset.i);
    const lama = data.kumpulan[i];
    const baru = inp.value.trim().slice(0, 40);
    if (!baru || baru === lama) { inp.value = lama; return; }
    if (data.kumpulan.includes(baru)) { inp.value = lama; toast(t('kategoriAda', { n: baru })); return; }
    data.kumpulan[i] = baru;
    Object.values(data.sheets).forEach((sh) => sh.items.forEach((it) => { if (it.type === 'out' && it.group === lama) it.group = baru; }));
    selepasKategori();
    toast(t('kategoriDitukar', { n: baru }));
  });

  $('kSenarai').addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.i);
    const k = data.kumpulan;
    if (b.classList.contains('k-naik') && i > 0) { [k[i - 1], k[i]] = [k[i], k[i - 1]]; selepasKategori(); }
    else if (b.classList.contains('k-turun') && i < k.length - 1) { [k[i + 1], k[i]] = [k[i], k[i + 1]]; selepasKategori(); }
    else if (b.classList.contains('k-padam')) {
      const g = k[i];
      const ok = await sahkan({ tajuk: t('sahPadamKategori', { n: g }), teks: t('sahPadamKategoriTeks', { c: kiraItemKategori(g) }), ya: t('padam'), bahaya: true });
      if (!ok) return;
      data.kumpulan = k.filter((x) => x !== g);
      Object.values(data.sheets).forEach((sh) => sh.items.forEach((it) => { if (it.type === 'out' && it.group === g) it.group = ''; }));
      selepasKategori();
      toast(t('kategoriDipadam', { n: g }));
    }
  });

  $('kTambahForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = $('kBaru').value.trim().slice(0, 40);
    if (!nama) { $('kBaru').focus(); return; }
    if (data.kumpulan.includes(nama)) { toast(t('kategoriAda', { n: nama })); return; }
    data.kumpulan.push(nama);
    $('kBaru').value = '';
    selepasKategori();
    toast(t('kategoriDitambah', { n: nama }));
  });

  $('btnKategori').addEventListener('click', () => { menu.close(); paparKategori(); kategori.showModal(); $('kTutup').focus(); });
  $('kTutup').addEventListener('click', () => kategori.close());

  /* ---------- Hutang ---------- */

  const hHelai = $('hutangHelai');
  const hBorang = $('hBorangHelai');
  const hBayar = $('hBayarHelai');
  let hTab = 'masuk';
  let hEdit = null;
  let hBukaSelesai = false;

  const hutangAktif = (arah) => data.hutang.filter((h) => h.arah === arah && bakiHutang(h) > 0);
  const hariIniIso = () => { const d = hariIni(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const tarikhIso = (s) => { if (!s) return '-'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + t('bulanPendek')[m - 1] + ' ' + y; };
  const peratusDari = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

  // Unit yang dipapar: setiap gabungan, dan setiap hutang yang tiada dalam gabungan.
  function unitHutang(arah) {
    const g = data.gabungan.filter((x) => x.arah === arah).map((x) => sasaran('g:' + x.id)).filter((s) => s && s.ahli.length);
    const h = data.hutang.filter((x) => x.arah === arah && !gabunganUntuk(x.id)).map((x) => sasaran('h:' + x.id));
    return g.concat(h);
  }

  function paparJalurHutang() {
    const masuk = hutangAktif('masuk').reduce((s, h) => s + bakiHutang(h), 0);
    const keluar = hutangAktif('keluar').reduce((s, h) => s + bakiHutang(h), 0);
    const ada = senaraiKunci().length > 0 && (masuk > 0 || keluar > 0);
    $('jalurHutang').hidden = !ada;
    if (!ada) return;
    $('jhMasuk').textContent = 'RM ' + fmt(masuk);
    $('jhKeluar').textContent = 'RM ' + fmt(keluar);
  }

  // Sejarah bayaran untuk satu unit. Gabungan: setiap bayaran gabungan sekali, dengan pecahannya.
  function htmlSejarah(s) {
    const baris = [];
    const lihatItem = new Set();
    const tambah = (b) => {
      if (lihatItem.has(b.item.id)) return;
      lihatItem.add(b.item.id);
      const jum = s.jenis === 'g' && b.item.pecahan ? keSen(b.item.amount) : b.amaun;
      const pecah2 = s.jenis === 'g' && b.item.pecahan
        ? ' (' + s.ahli.map((h) => fmt(keSen(b.item.pecahan[h.id] || 0)).replace(/\.00$/, '')).join(' + ') + ')' : '';
      const label = b.jadual ? 'sejarahJadual' : b.kira ? 'sejarahBayar' : 'sejarahBelum';
      const bila = b.jadual ? namaSheet(b.k) : b.item.tarikh ? tarikhIso(b.item.tarikh) : namaSheet(b.k);
      baris.push({ urut: (b.jadual ? 'z' : '') + (b.item.tarikh || b.k),
        html: '<li class="' + (b.jadual ? 'jadual' : b.kira ? '' : 'belum') + '"><button class="h-sej-btn" type="button" data-bk="' + (b.jadual ? 'jadual' : b.k) + '" data-bid="' + (b.jadual ? b.tid : b.item.id) + '" title="' + esc(t('ketikUbah')) + '"><span>' + esc(t(label, { s: bila })) + '</span><span>−' + fmt(jum) + esc(pecah2) + ' ' + IKON_EDIT + '</span></button></li>' });
    };
    s.ahli.forEach((h) => bayaranHutang(h).forEach((b) => {
      if (s.jenis === 'g' && !(b.item.gabungan === s.id)) return; // kad gabungan: bayaran gabungan sahaja
      tambah(b);
    }));
    baris.sort((a, b) => (a.urut < b.urut ? -1 : a.urut > b.urut ? 1 : 0));
    const mula = s.jenis === 'h'
      ? '<li><span>' + esc(t('sejarahMula', { t: tarikhIso(s.ahli[0].tarikh) })) + '</span><span>' + fmt(keSen(s.ahli[0].jumlah)) + '</span></li>' : '';
    return mula + baris.map((x) => x.html).join('');
  }

  function htmlAhli(s, h, n) {
    const baki = bakiHutang(h);
    const jum = keSen(h.jumlah);
    let label;
    if (s.cara === 'peratus') label = t('setiapBayaran', { p: Math.round(Number(s.peratus[h.id]) || 0) });
    else if (s.cara === 'kecil') label = n === 0 ? t('didahulukan') : t('giliran', { n: n + 1 });
    else label = t('ikutBakiLabel', { p: peratusDari(baki, s.ahli.reduce((a, x) => a + bakiHutang(x), 0)) });
    return '<div class="h-ahli">' +
      '<span class="h-ahli-nama">' + esc(h.nama) + '<button class="h-ahli-edit" type="button" data-hedit="' + h.id + '" aria-label="' + esc(t('editHutang')) + ' ' + esc(h.nama) + '">' + IKON_EDIT + '</button></span>' +
      '<span class="h-ahli-pct ' + s.arah + '">' + esc(label) + '</span>' +
      '<div class="h-bar kecil"><i style="flex-grow:' + (jum - baki) + '"></i><b style="flex-grow:' + baki + '"></b></div>' +
      '<span class="h-ahli-baki">' + esc(t('bakiDari', { a: fmt(baki), b: fmt(jum) })) + '</span>' +
    '</div>';
  }

  function kadUnit(s) {
    const baki = bakiSasaran(s);
    const jumlah = s.ahli.reduce((a, h) => a + keSen(h.jumlah), 0);
    const dibayar = jumlah - baki;
    const kod = s.jenis + ':' + s.id;
    const h0 = s.ahli[0];
    const wa = s.arah === 'masuk' && baki > 0
      ? '<button class="btn h-wa" type="button" data-wa="' + kod + '">' + IKON_WA + esc(t('ingatkan')) + '</button>' : '';
    // Baki yang dah ada bayaran belum ditanda selesai: tawar tanda selesai, bukan bayar baru.
    const ruang = ruangSasaran(s);
    const belum = belumDitanda(s);
    const tandaBtn = baki > 0 && ruang <= 0 && belum.length
      ? '<button class="btn utama" type="button" data-tanda="' + kod + '">' + esc(t('tandaDahBayar', { j: fmt(belum.reduce((a, b) => a + keSen(b.item.amount), 0)) })) + '</button>' : '';
    const bayarBtn = baki > 0 && ruang > 0
      ? '<button class="btn utama h-bayar" type="button" data-bayar="' + kod + '">' + esc(s.arah === 'masuk' ? t('terimaBayaran') : t('bayarH')) + '</button>' : tandaBtn;
    const ulangBtn = baki > 0
      ? '<button class="btn" type="button" data-ulang="' + kod + '">' + esc(s.ulang ? t('ubahUlang') : t('ulangBulanan')) + '</button>' : '';
    const pisahBtn = s.jenis === 'g' ? '<button class="btn" type="button" data-pisah="' + s.id + '">' + esc(t('pisahkan')) + '</button>' : '';
    const editBtn = s.jenis === 'g'
      ? '<button class="ikon-btn h-edit" type="button" data-gedit="' + s.id + '" aria-label="' + esc(t('gabEdit')) + ' ' + esc(s.nama) + '">' + IKON_EDIT + '</button>'
      : '<button class="ikon-btn h-edit" type="button" data-hedit="' + h0.id + '" aria-label="' + esc(t('editHutang')) + ' ' + esc(s.nama) + '">' + IKON_EDIT + '</button>';
    return '<article class="h-kad' + (s.jenis === 'g' ? ' gab' : '') + '">' +
      '<div class="h-atas"><div>' +
        (s.jenis === 'g' ? '<span class="h-lencana">' + esc(t('lencanaGab', { n: s.ahli.length })) + '</span>' : '') +
        '<strong>' + esc(s.nama) + '</strong>' +
        (s.ulang && baki > 0 ? '<span class="h-ulang">' + esc(t('ulangSetiap', { j: fmt(keSen(s.ulang)) })) + '</span>' : '') +
        (s.jenis === 'h' && h0.nota ? '<span class="h-nota">' + esc(h0.nota) + '</span>' : '') + '</div>' +
        '<span class="h-baki">' + esc(t('bakiH')) + ' <b>RM ' + fmt(baki) + '</b></span>' + editBtn + '</div>' +
      '<div class="h-bar"><i style="flex-grow:' + Math.max(dibayar, 0) + '"></i><b style="flex-grow:' + baki + '"></b></div>' +
      '<p class="h-dibayar">' + esc(t('dahBayarPct', { a: fmt(dibayar), b: fmt(jumlah), p: peratusDari(dibayar, jumlah) })) + '</p>' +
      (s.jenis === 'g' ? '<div class="h-ahli-senarai">' + s.ahli.map((h, n) => htmlAhli(s, h, n)).join('') + '</div>' : '') +
      '<ul class="h-sejarah">' + htmlSejarah(s) + '</ul>' +
      (wa || bayarBtn || pisahBtn ? '<div class="h-tindakan">' + wa + bayarBtn + ulangBtn + pisahBtn + '</div>' : '') +
    '</article>';
  }

  function paparHutang() {
    const jum = (arah) => data.hutang.filter((h) => h.arah === arah).reduce((s, h) => s + bakiHutang(h), 0);
    $('hJumMasuk').textContent = 'RM ' + fmt(jum('masuk'));
    $('hJumKeluar').textContent = 'RM ' + fmt(jum('keluar'));
    $('hBilMasuk').textContent = t('bilOrang', { n: hutangAktif('masuk').length });
    $('hBilKeluar').textContent = t('bilOrang', { n: hutangAktif('keluar').length });
    $('hTabMasuk').setAttribute('aria-pressed', String(hTab === 'masuk'));
    $('hTabKeluar').setAttribute('aria-pressed', String(hTab === 'keluar'));
    const unit = unitHutang(hTab);
    const aktif = unit.filter((s) => bakiSasaran(s) > 0);
    const selesai = unit.filter((s) => bakiSasaran(s) <= 0);
    let h = aktif.length ? aktif.map(kadUnit).join('') : '<p class="kosong">' + esc(t(hTab === 'masuk' ? 'tiadaHutangMasuk' : 'tiadaHutangKeluar')) + '</p>';
    if (selesai.length) {
      h += '<button class="h-selesai-tajuk" type="button" aria-expanded="' + hBukaSelesai + '">' + esc(t('dahSelesaiH', { n: selesai.length })) + '<span>' + (hBukaSelesai ? '⌃' : '⌄') + '</span></button>';
      if (hBukaSelesai) h += selesai.map(kadUnit).join('');
    }
    $('hSenarai').innerHTML = h;
    $('hGabung').hidden = data.hutang.filter((x) => x.arah === hTab && bakiHutang(x) > 0 && !gabunganUntuk(x.id)).length < 2;
  }

  function bukaHutang(tab) {
    if (tab) hTab = tab;
    paparHutang();
    if (!hHelai.open) hHelai.showModal();
  }

  function selepasHutang() { simpan(); papar(); if (hHelai.open) paparHutang(); }

  $('jalurHutang').addEventListener('click', () => bukaHutang());
  $('btnHutang').addEventListener('click', () => { menu.close(); bukaHutang(); });
  $('hTutup').addEventListener('click', () => hHelai.close());
  $('hTabMasuk').addEventListener('click', () => { hTab = 'masuk'; paparHutang(); });
  $('hTabKeluar').addEventListener('click', () => { hTab = 'keluar'; paparHutang(); });
  $('hTambah').addEventListener('click', () => bukaBorangHutang(null));
  $('hGabung').addEventListener('click', () => bukaGabung(null));

  $('hSenarai').addEventListener('click', (e) => {
    const s = e.target.closest('.h-selesai-tajuk');
    if (s) { hBukaSelesai = !hBukaSelesai; paparHutang(); return; }
    const ed = e.target.closest('[data-hedit]');
    if (ed) { bukaBorangHutang(ed.dataset.hedit); return; }
    const ge = e.target.closest('[data-gedit]');
    if (ge) { bukaGabung(ge.dataset.gedit); return; }
    const by = e.target.closest('[data-bayar]');
    if (by) { bukaBayar(by.dataset.bayar); return; }
    const td = e.target.closest('[data-tanda]');
    if (td) {
      const s = sasaran(td.dataset.tanda);
      const belum = s ? belumDitanda(s) : [];
      belum.forEach((b) => { b.item.paid = true; });
      if (belum.length) { selepasHutang(); toast(t('ditandaDahBayar', { n: belum.length })); }
      return;
    }
    const wa = e.target.closest('[data-wa]');
    if (wa) { hantarWa(sasaran(wa.dataset.wa)); return; }
    const ul = e.target.closest('[data-ulang]');
    if (ul) { bukaUlang(ul.dataset.ulang); return; }
    const pi = e.target.closest('[data-pisah]');
    if (pi) { pisahkan(pi.dataset.pisah); return; }
    const sj = e.target.closest('[data-bid]');
    if (sj) bukaUbahBayaran(sj.dataset.bk, sj.dataset.bid);
  });

  // Ubah atau padam satu bayaran hutang (dari sejarah dalam kad). k = kunci sheet, atau 'jadual'.
  const ubB = $('ubahBayaranHelai');
  let ubSasaran = null; // { k, id }
  function itemUb() {
    if (!ubSasaran) return null;
    if (ubSasaran.k === 'jadual') { const x = data.tertunda.find((y) => y.id === ubSasaran.id); return x ? x.item : null; }
    const s = data.sheets[ubSasaran.k];
    return s ? s.items.find((i) => i.id === ubSasaran.id) : null;
  }
  const kunciLokasi = (k) => (k === 'jadual' ? data.tertunda.find((y) => y.id === ubSasaran.id).kunci : k);
  const namaLokasi = (k) => namaSheet(kunciLokasi(k));
  let ubKe = null; // bulan sasaran dalam dialog ubah

  // Bulan yang boleh dituju: sheet yang wujud, atau sebulan selepas sheet terakhir (jadi dijadualkan).
  const bolehKe = (k) => !!data.sheets[k] || k === kunciSelepas(kunciAkhir());
  function paparUbBulan() {
    const i = itemUb();
    const asal = kunciLokasi(ubSasaran.k);
    const ada = !!data.sheets[ubKe];
    const sub = ubKe === asal ? (ada ? t('bulanSekarang') : t('dijadualkanL')) : t('dipindahDari', { s: namaSheet(asal) }) + (ada ? '' : ', ' + t('dijadualkanL'));
    $('ubBulanNama').innerHTML = esc(namaSheet(ubKe)) + '<small>' + esc(sub) + '</small>';
    $('ubBulanNama').classList.toggle('pindah', ubKe !== asal);
    const sb = kunciSebelum(ubKe);
    const sl = kunciSelepas(ubKe);
    $('ubSebelum').disabled = !bolehKe(sb);
    $('ubSelepas').disabled = !bolehKe(sl);
    $('ubSebelum').setAttribute('aria-label', t('pindahKe', { s: namaSheet(sb) }));
    $('ubSelepas').setAttribute('aria-label', t('pindahKe', { s: namaSheet(sl) }));
    $('ubMedanBayar').hidden = !(i && i.type === 'out' && ada);
  }
  $('ubSebelum').addEventListener('click', () => {
    ubKe = kunciSebelum(ubKe);
    // Pindah ke bulan lepas: bayaran aku dah berlaku, tanda selesai.
    if (ubKe < kunciUtama()) $('ubDahBayar').checked = true;
    paparUbBulan();
  });
  $('ubSelepas').addEventListener('click', () => { ubKe = kunciSelepas(ubKe); paparUbBulan(); });

  function bukaUbahBayaran(k, id) {
    ubSasaran = { k, id };
    const i = itemUb();
    if (!i) return;
    $('ubNota').textContent = t('ubahBayaranNota', { n: i.name, s: namaLokasi(k) });
    $('ubJumlah').value = i.amount.toFixed(2);
    $('ubTarikh').value = k === 'jadual' ? (i.tarikh || '') : tarikhLalaiBayaran(i, k);
    $('ubDahBayar').checked = !!i.paid;
    ubKe = kunciLokasi(k);
    paparUbBulan();
    $('ubRalat').hidden = true;
    ubB.showModal();
    $('ubJumlah').focus();
    $('ubJumlah').select();
  }

  // Had baru untuk item yang diubah: ruang yang ada untuk setiap ahli + bahagian item ini sekarang.
  function hadUbah(item) {
    const s = sasaranItem(item);
    if (!s) return null;
    const had = new Map();
    s.ahli.forEach((h) => had.set(h.id, ruangHutang(h) + bahagianItem(item, h)));
    return { s, had };
  }

  $('ubBorang').addEventListener('submit', (e) => {
    e.preventDefault();
    const i = itemUb();
    if (!i) { ubB.close(); return; }
    const j = bacaJumlah($('ubJumlah').value);
    if (j === null || j <= 0) { ralatH($('ubRalat'), t('ralatBayar0'), $('ubJumlah')); return; }
    const hu = hadUbah(i);
    if (hu) {
      const maks = Array.from(hu.had.values()).reduce((a, b) => a + b, 0);
      if (keSen(j) > maks) { ralatH($('ubRalat'), t('ralatLebihBaki', { j: fmt(maks) }), $('ubJumlah')); return; }
      if (hu.s.jenis === 'g') i.pecahan = keRm(agihan(hu.s, keSen(j), hu.had));
    }
    i.amount = j;
    if ($('ubTarikh').value) i.tarikh = $('ubTarikh').value; // untuk rekod sahaja
    let pesan = '';
    const asal = kunciLokasi(ubSasaran.k);
    if (ubKe !== asal && bolehKe(ubKe)) {
      // Keluarkan dari tempat asal, letak dalam sheet sasaran atau jadualkan.
      if (ubSasaran.k === 'jadual') data.tertunda = data.tertunda.filter((y) => y.id !== ubSasaran.id);
      else { const a = data.sheets[asal].items; a.splice(a.indexOf(i), 1); }
      if (data.sheets[ubKe]) { letakItem(data.sheets[ubKe].items, i); pesan = t('dipindahKe', { s: namaSheet(ubKe) }); }
      else { i.paid = false; data.tertunda.push({ id: uid(), kunci: ubKe, item: i }); pesan = t('dipindahJadual', { s: namaSheet(ubKe) }); }
    }
    if (i.type === 'out' && data.sheets[ubKe]) i.paid = $('ubDahBayar').checked;
    ubB.close();
    selepasHutang();
    toast(pesan || t('bayaranDisimpan'));
  });
  $('ubBatal').addEventListener('click', () => ubB.close());
  $('ubPadam').addEventListener('click', async () => {
    const i = itemUb();
    if (!i) return;
    const k = ubSasaran.k;
    const lok = namaLokasi(k);
    const ok = await sahkan({ tajuk: t('sahPadamBayaran', { j: fmt(keSen(i.amount)), s: lok }), teks: t('sahPadamBayaranTeks', { s: lok }), ya: t('padam'), bahaya: true });
    if (!ok) return;
    if (k === 'jadual') data.tertunda = data.tertunda.filter((y) => y.id !== ubSasaran.id);
    else { const s = data.sheets[k]; s.items.splice(s.items.indexOf(i), 1); }
    ubB.close();
    selepasHutang();
    toast(t('bayaranDipadam')); // dah disahkan; tiada buat asal sebab menu hutang masih terbuka di atas toast
  });

  // Peringatan WhatsApp: buka WhatsApp dengan mesej siap ditulis. Tanpa nombor, pilih kenalan dalam WhatsApp.
  // Bayaran aku dalam sheet yang belum ditanda selesai (setiap item sekali).
  function belumDitanda(s) {
    const lihatId = new Set();
    const keluar = [];
    s.ahli.forEach((h) => bayaranHutang(h).forEach((b) => {
      if (b.kira || b.jadual || lihatId.has(b.item.id)) return;
      if (s.jenis === 'g' ? b.item.gabungan !== s.id : !b.item.hutang) return;
      lihatId.add(b.item.id); keluar.push(b);
    }));
    return keluar;
  }

  function hantarWa(s) {
    if (!s) return;
    const teks = t('waTeks', { j: fmt(bakiSasaran(s)) });
    const ada = s.ahli.find((h) => h.telefon);
    let no = ada ? ada.telefon.replace(/\D/g, '') : '';
    if (no.startsWith('0')) no = '6' + no;
    window.open('https://wa.me/' + no + '?text=' + encodeURIComponent(teks), '_blank', 'noopener');
  }

  // Borang tambah / edit hutang
  const arahDipilih = () => hBorang.querySelector('input[name="arahH"]:checked').value;
  function kemasBorangHutang() { $('medanTelefon').hidden = arahDipilih() !== 'masuk'; }
  hBorang.querySelectorAll('input[name="arahH"]').forEach((r) => r.addEventListener('change', kemasBorangHutang));

  function bukaBorangHutang(id) {
    const h = id ? cariHutang(id) : null;
    hEdit = h ? h.id : null;
    $('hBorangTajuk').textContent = h ? t('editHutang') : t('tambahHutang');
    hBorang.querySelector('input[name="arahH"][value="' + (h ? h.arah : hTab) + '"]').checked = true;
    hBorang.querySelectorAll('input[name="arahH"]').forEach((r) => { r.disabled = !!(h && gabunganUntuk(h.id)); });
    $('hNama').value = h ? h.nama : '';
    $('hJumlah').value = h ? h.jumlah.toFixed(2) : '';
    $('hTarikh').value = h ? h.tarikh : hariIniIso();
    $('hTelefon').value = h ? h.telefon : '';
    $('hNota').value = h ? h.nota : '';
    $('hPadam').hidden = !h;
    $('hRalat').hidden = true;
    kemasBorangHutang();
    hBorang.showModal();
    $('hNama').focus();
  }

  function ralatH(el, teks, medan) { el.textContent = teks; el.hidden = false; if (medan) medan.focus(); }

  $('hBorangForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = $('hNama').value.trim();
    if (!nama) { ralatH($('hRalat'), t('ralatNama'), $('hNama')); return; }
    const j = bacaJumlah($('hJumlah').value);
    if (j === null || j <= 0) { ralatH($('hRalat'), t('ralatJumlahHutang'), $('hJumlah')); return; }
    const nilai = {
      arah: arahDipilih(), nama: nama.slice(0, 60), jumlah: j,
      tarikh: $('hTarikh').value || hariIniIso(),
      telefon: arahDipilih() === 'masuk' ? $('hTelefon').value.replace(/[^\d+]/g, '').slice(0, 20) : '',
      nota: $('hNota').value.trim().slice(0, 200),
    };
    if (hEdit) Object.assign(cariHutang(hEdit), nilai);
    else data.hutang.push(Object.assign({ id: uid(), ulang: null }, nilai));
    hTab = nilai.arah;
    hBorang.close();
    selepasHutang();
    toast(t('hutangDisimpan', { n: nilai.nama }));
  });
  $('hBatal').addEventListener('click', () => hBorang.close());
  $('hPadam').addEventListener('click', async () => {
    const h = cariHutang(hEdit);
    if (!h) return;
    const ok = await sahkan({ tajuk: t('sahPadamHutang', { n: h.nama }), teks: t('sahPadamHutangTeks'), ya: t('padam'), bahaya: true });
    if (!ok) return;
    data.hutang = data.hutang.filter((x) => x.id !== h.id);
    // Keluarkan dari gabungan; gabungan yang tinggal seorang dibubarkan.
    data.gabungan.forEach((g) => { g.ahli = g.ahli.filter((x) => x !== h.id); delete g.peratus[h.id]; });
    data.gabungan = data.gabungan.filter((g) => g.ahli.length >= 2);
    Object.values(data.sheets).forEach((sh) => sh.items.forEach((i) => { if (i.hutang === h.id) delete i.hutang; }));
    data.tertunda = data.tertunda.filter((x) => x.item.hutang !== h.id);
    hBorang.close();
    selepasHutang();
    toast(t('hutangDipadam', { n: h.nama }));
  });

  /* ---- Gabung / pisahkan ---- */

  const gHelai = $('gabHelai');
  let gEdit = null;
  const caraDipilih = () => gHelai.querySelector('input[name="caraG"]:checked').value;
  const ahliDipilih = () => Array.from(gHelai.querySelectorAll('input[name="ahliG"]:checked')).map((c) => c.value);

  function paparPeratusG(simpanan) {
    const ahli = ahliDipilih();
    const tunjuk = caraDipilih() === 'peratus' && ahli.length >= 2;
    $('gPeratus').hidden = !tunjuk;
    if (!tunjuk) return;
    // Nilai lalai: ikut baki, dibundarkan supaya jumlah 100.
    const sedia = simpanan || {};
    const bk = ahli.map((id) => bakiHutang(cariHutang(id)));
    const jum = bk.reduce((a, b) => a + b, 0) || 1;
    const lalai = bk.map((b) => Math.floor((b / jum) * 100));
    lalai[0] += 100 - lalai.reduce((a, b) => a + b, 0);
    $('gPeratusSenarai').innerHTML = ahli.map((id, n) => {
      const v = sedia[id] != null ? sedia[id] : lalai[n];
      return '<label class="g-pct"><span>' + esc(cariHutang(id).nama) + '</span><input type="text" inputmode="decimal" data-gp="' + id + '" value="' + esc(v) + '"><span>%</span></label>';
    }).join('');
    kiraPeratusG();
  }
  function bacaPeratusG() {
    const o = {};
    gHelai.querySelectorAll('[data-gp]').forEach((i) => { o[i.dataset.gp] = Number(i.value.replace(',', '.')); });
    return o;
  }
  function kiraPeratusG() {
    const jum = Object.values(bacaPeratusG()).reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
    $('gPeratusJumlah').textContent = (Math.round(jum * 100) / 100) + '%';
    $('gPeratusJumlah').classList.toggle('salah', Math.abs(jum - 100) > 0.01);
  }

  function bukaGabung(id) {
    const g = id ? data.gabungan.find((x) => x.id === id) : null;
    gEdit = g ? g.id : null;
    const arah = g ? g.arah : hTab;
    $('gTajuk').textContent = g ? t('gabEdit') : t('gabungkan');
    $('gNama').value = g ? g.nama : '';
    $('gLegend').textContent = t('pilihHutangGab', { a: t(arah === 'masuk' ? 'orangHutang' : 'akuHutang') });
    const calon = data.hutang.filter((h) => h.arah === arah && ((g && g.ahli.includes(h.id)) || (!gabunganUntuk(h.id) && bakiHutang(h) > 0)));
    $('gSenarai').innerHTML = calon.map((h) =>
      '<label class="b-pilih"><input type="checkbox" name="ahliG" value="' + h.id + '"' + (g && g.ahli.includes(h.id) ? ' checked' : '') + '><span>' + esc(h.nama) + '</span><span class="b-pilih-baki">' + esc(t('bakiH')) + ' <b>RM ' + fmt(bakiHutang(h)) + '</b></span></label>').join('');
    gHelai.querySelector('input[name="caraG"][value="' + (g ? g.cara : 'baki') + '"]').checked = true;
    paparPeratusG(g ? g.peratus : null);
    $('gRalat').hidden = true;
    gHelai.showModal();
    $('gNama').focus();
  }

  gHelai.querySelectorAll('input[name="caraG"]').forEach((r) => r.addEventListener('change', () => paparPeratusG(bacaPeratusG())));
  $('gSenarai').addEventListener('change', () => paparPeratusG(bacaPeratusG()));
  $('gPeratusSenarai').addEventListener('input', kiraPeratusG);
  $('gBatal').addEventListener('click', () => gHelai.close());

  $('gBorang').addEventListener('submit', (e) => {
    e.preventDefault();
    const ahli = ahliDipilih();
    if (ahli.length < 2) { ralatH($('gRalat'), t('ralatGab2')); return; }
    const cara = caraDipilih();
    let peratus = {};
    if (cara === 'peratus') {
      peratus = bacaPeratusG();
      const jum = ahli.reduce((a, id) => a + (Number.isFinite(peratus[id]) ? peratus[id] : 0), 0);
      if (ahli.some((id) => !(peratus[id] > 0)) || Math.abs(jum - 100) > 0.01) { ralatH($('gRalat'), t('ralatPeratus', { p: Math.round(jum * 100) / 100 })); return; }
    }
    const nama = $('gNama').value.trim().slice(0, 60) || ahli.map((id) => cariHutang(id).nama).join(' + ').slice(0, 60);
    const arah = cariHutang(ahli[0]).arah;
    if (gEdit) Object.assign(data.gabungan.find((x) => x.id === gEdit), { nama, ahli, cara, peratus });
    else {
      // Ulang bulanan hutang yang digabungkan dihentikan; tetapkan ulang untuk gabungan.
      ahli.forEach((id) => { cariHutang(id).ulang = null; });
      data.gabungan.push({ id: uid(), nama, arah, ahli, cara, peratus, ulang: null });
    }
    gHelai.close();
    selepasHutang();
    toast(t('gabDisimpan', { n: nama }));
  });

  async function pisahkan(gid) {
    const g = data.gabungan.find((x) => x.id === gid);
    if (!g) return;
    const ok = await sahkan({ tajuk: t('sahPisah', { n: g.nama }), teks: t('sahPisahTeks'), ya: t('pisahkan') });
    if (!ok) return;
    data.gabungan = data.gabungan.filter((x) => x.id !== gid);
    selepasHutang();
    toast(t('dipisah', { n: g.nama }));
  }

  /* ---- Ulang bulanan ---- */

  const ulH = $('ulangHelai');
  let ulKod = null;
  function bukaUlang(kod) {
    const s = sasaran(kod);
    if (!s) return;
    ulKod = kod;
    $('ulNota').textContent = s.nama;
    $('ulJumlah').value = s.ulang ? s.ulang.toFixed(2) : '';
    $('ulHenti').hidden = !s.ulang;
    $('ulRalat').hidden = true;
    ulH.showModal();
    $('ulJumlah').focus();
  }
  $('ulBorang').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = sasaran(ulKod);
    const j = bacaJumlah($('ulJumlah').value);
    if (!s) { ulH.close(); return; }
    if (j === null || j <= 0) { ralatH($('ulRalat'), t('ralatBayar0'), $('ulJumlah')); return; }
    s.setUlang(j);
    ulH.close();
    selepasHutang();
    toast(t('ulangDisimpan', { j: fmt(keSen(j)) }));
  });
  $('ulHenti').addEventListener('click', () => {
    const s = sasaran(ulKod);
    if (s) s.setUlang(null);
    ulH.close();
    selepasHutang();
    toast(t('ulangDihenti'));
  });
  $('ulBatal').addEventListener('click', () => ulH.close());

  /* ---- Bayar / terima ---- */

  let bArah = 'masuk';
  const arahBayar = () => hBayar.querySelector('input[name="arahB"]:checked').value;
  const sasaranDipilihB = () => { const r = hBayar.querySelector('input[name="pilihH"]:checked'); return r ? sasaran(r.value) : null; };
  const bulanDipilihB = () => hBayar.querySelector('input[name="bulanB"]:checked').value;
  const ruangSasaran = (s) => s.ahli.reduce((a, h) => a + ruangHutang(h), 0);

  function paparPilihanBayar(pilih) {
    bArah = arahBayar();
    const senarai = unitHutang(bArah).filter((s) => ruangSasaran(s) > 0);
    $('bSenaraiH').innerHTML = senarai.length
      ? senarai.map((s) => {
        const kod = s.jenis + ':' + s.id;
        return '<label class="b-pilih"><input type="radio" name="pilihH" value="' + kod + '"' + (kod === pilih ? ' checked' : '') + '><span>' + esc(s.nama) +
          (s.jenis === 'g' ? ' <small class="b-lencana">' + s.ahli.length + '</small>' : '') + '</span><span class="b-pilih-baki">' + esc(t('bakiH')) + ' <b>RM ' + fmt(bakiSasaran(s)) + '</b></span></label>';
      }).join('')
      : '<p class="kosong">' + esc(t('tiadaAktifBayar')) + '</p>';
    // Jangan pilih hutang lain secara senyap bila hutang yang diminta tiada dalam senarai.
    if (!pilih && !hBayar.querySelector('input[name="pilihH"]:checked')) { const f = hBayar.querySelector('input[name="pilihH"]'); if (f) f.checked = true; }
    $('bLabelJumlah').textContent = bArah === 'masuk' ? t('fTerimaBerapa') : t('fBayarBerapa');
    $('bTajuk').textContent = bArah === 'masuk' ? t('terimaBayaran') : t('bayarH');
    kiraBayar();
  }

  function paparBulanB() {
    const semasa = kunciUtama();
    const lepas = kunciSebelum(semasa);
    const depan = kunciSelepas(semasa);
    const pil = [];
    if (data.sheets[lepas]) pil.push({ k: lepas, sub: t('bulanLepasL') });
    pil.push({ k: semasa, sub: t('bulanSemasaL'), pilih: true });
    pil.push({ k: depan, sub: data.sheets[depan] ? t('dahDibuka') : t('belumDibuka') });
    const tiga = pil.length === 3;
    $('bBulan').classList.toggle('tiga', tiga);
    $('bBulan').innerHTML = pil.map((p) =>
      '<label class="pil"><input type="radio" name="bulanB" value="' + p.k + '"' + (p.pilih ? ' checked' : '') + '><span>' + esc(tiga ? namaSheetPendek(p.k) : namaSheet(p.k)) + '<small>' + esc(p.sub) + '</small></span></label>').join('');
  }

  function kiraBayar() {
    const s = sasaranDipilihB();
    const ruang = s ? ruangSasaran(s) : 0;
    const baki = s ? bakiSasaran(s) : 0;
    const j = bacaJumlah($('bJumlah').value);
    const sen = j === null ? 0 : keSen(j);
    $('bPenuh').textContent = t('penuh', { j: fmt(ruang) });
    $('bPenuh').disabled = !s;
    $('bSelepas').textContent = 'RM ' + fmt(Math.max(0, baki - sen));
    $('bUlang').checked = !!(s && s.ulang);
    // Pecahan untuk gabungan
    if (s && s.jenis === 'g') {
      const had = new Map(s.ahli.map((h) => [h.id, ruangHutang(h)]));
      const ag = agihan(s, Math.min(sen, ruang), had);
      $('bPecahan').innerHTML = '<div class="b-pecah-grid"><span>' + esc(t('dibahagi')) + '</span><span>' + esc(t('kolBayar')) + '</span><span>' + esc(t('kolBakiSelepas')) + '</span>' +
        s.ahli.map((h) => {
          const a = ag.get(h.id) || 0;
          const lbl = s.cara === 'peratus' ? ' <small>' + Math.round(Number(s.peratus[h.id]) || 0) + '%</small>' : '';
          return '<span>' + esc(h.nama) + lbl + '</span><b>' + fmt(a) + '</b><span>' + fmt(Math.max(0, bakiHutang(h) - a)) + '</span>';
        }).join('') + '</div><p>' + esc(t('notaLimpah')) + '</p>';
      $('bPecahan').hidden = false;
    } else $('bPecahan').hidden = true;
    const k = bulanDipilihB();
    const ada = !!data.sheets[k];
    $('bMedanBayar').hidden = !(bArah === 'keluar' && ada);
    $('bNotaJadual').hidden = ada;
    if (!ada) $('bNotaJadual').lastChild.textContent = t('notaJadual', { s: namaSheet(k) });
    $('bMasuk').textContent = ada ? t('masukKe', { s: namaSheet(k) }) : t('simpanUntuk', { s: namaSheet(k) });
    $('bRalat').hidden = true;
  }

  function bukaBayar(kod) {
    if (!senaraiKunci().length) return;
    const s = kod ? sasaran(kod) : null;
    hBayar.querySelector('input[name="arahB"][value="' + (s ? s.arah : hTab) + '"]').checked = true;
    $('bJumlah').value = s && s.ulang ? Math.min(keSen(s.ulang), ruangSasaran(s)) / 100 : '';
    $('bTarikh').value = hariIniIso();
    $('bDahBayar').checked = false;
    paparBulanB();
    paparPilihanBayar(kod || null);
    $('bKeHarian').checked = false;
    kemasKeHarian();
    hBayar.showModal();
    $('bJumlah').focus();
  }

  const kemasKeHarian = () => { $('bMedanHarian').hidden = arahBayar() !== 'masuk'; if (arahBayar() !== 'masuk') $('bKeHarian').checked = false; };
  hBayar.querySelectorAll('input[name="arahB"]').forEach((r) => r.addEventListener('change', () => { paparPilihanBayar(null); kemasKeHarian(); }));
  $('bSenaraiH').addEventListener('change', kiraBayar);
  $('bBulan').addEventListener('change', () => {
    // Bulan lepas: bayaran dah berlaku, jadi tanda selesai terus.
    $('bDahBayar').checked = bulanDipilihB() < kunciUtama();
    kiraBayar();
  });
  $('bJumlah').addEventListener('input', kiraBayar);
  hBayar.querySelectorAll('[data-cepat]').forEach((b) => b.addEventListener('click', () => { $('bJumlah').value = b.dataset.cepat; kiraBayar(); }));
  $('bPenuh').addEventListener('click', () => { const s = sasaranDipilihB(); if (s) { $('bJumlah').value = (ruangSasaran(s) / 100).toFixed(2); kiraBayar(); } });
  $('bBatal').addEventListener('click', () => hBayar.close());

  // Bina item bayaran untuk satu sasaran (hutang atau gabungan).
  function itemBayaran(s, sen, iso) {
    const baru = {
      id: uid(), amount: sen / 100, note: '', paid: false, tarikh: iso,
      type: s.arah === 'masuk' ? 'in' : 'out',
      name: (s.jenis === 'g'
        ? t(s.arah === 'masuk' ? 'itemTerimaG' : 'itemBayarG', { n: s.nama })
        : t(s.arah === 'masuk' ? 'itemTerima' : 'itemBayar', { n: s.nama })).slice(0, 80),
      group: s.arah === 'masuk' ? '' : t('hutang'),
    };
    if (s.jenis === 'g') {
      baru.gabungan = s.id;
      baru.pecahan = keRm(agihan(s, sen, new Map(s.ahli.map((h) => [h.id, ruangHutang(h)]))));
    } else baru.hutang = s.id;
    return baru;
  }

  $('bBorang').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = sasaranDipilihB();
    if (!s) { ralatH($('bRalat'), t('ralatPilihHutang')); return; }
    const j = bacaJumlah($('bJumlah').value);
    if (j === null || j <= 0) { ralatH($('bRalat'), t('ralatBayar0'), $('bJumlah')); return; }
    const ruang = ruangSasaran(s);
    if (keSen(j) > ruang) { ralatH($('bRalat'), t('ralatLebihBaki', { j: fmt(ruang) }), $('bJumlah')); return; }
    s.setUlang($('bUlang').checked ? j : null);
    const k = bulanDipilihB();
    const baru = itemBayaran(s, keSen(j), $('bTarikh').value || hariIniIso());
    if (baru.type === 'out' && !data.kumpulan.includes(baru.group)) data.kumpulan.push(baru.group);
    if (baru.type === 'out' && data.sheets[k] && $('bDahBayar').checked) baru.paid = true;
    if (data.sheets[k]) letakItem(data.sheets[k].items, baru);
    else data.tertunda.push({ id: uid(), kunci: k, item: baru });
    if (s.arah === 'masuk' && $('bKeHarian').checked) {
      const kh = kunciUtama();
      if (kh) tambahEntriHarian(kh, { d: $('bTarikh').value || hariIniIso(), j: keSen(j), l: t('sumberHutang'), n: (s.nama || '').slice(0, 100), t: 't' });
    }
    hBayar.close();
    selepasHutang();
    toast(data.sheets[k] ? t('bayaranMasuk', { j: fmt(keSen(j)), s: namaSheet(k) }) : t('dijadualkan', { j: fmt(keSen(j)), s: namaSheet(k) }));
  });



  /* ---------- Belanja harian ---------- */

  // Duit belanja harian = item "Belanja bulanan" dalam senarai bulan itu + topup + baki bulan lepas (kalau dibawa).
  // Setiap belanja yang dicatat ditolak dari situ. Topup tak masuk senarai gaji utama.
  const NAMA_POOL = /^\s*belanja\s*bulanan\s*$/i;
  const LABEL_LALAI = ['Makan', 'Shopee', 'TikTok', 'Runcit', 'DIY'];
  const itemHarian = (k) => (data.sheets[k] ? data.sheets[k].items.filter((i) => i.type === 'out' && NAMA_POOL.test(i.name)) : []);
  const entriHarian = (k) => data.harian.bulan[k] || [];
  const tambahSen = (senarai, jenis) => senarai.filter((e) => e.t === jenis).reduce((a, e) => a + e.j, 0);

  function kiraHarian(k, dalam) {
    const items = itemHarian(k);
    const e = entriHarian(k);
    const asas = items.reduce((a, i) => a + keSen(i.amount), 0);
    const topup = tambahSen(e, 't');
    const guna = tambahSen(e, 'b');
    let bawa = 0;
    if (data.harian.bawa && (dalam || 0) < 12) {
      const p = kunciSebelum(k);
      if (entriHarian(p).length) bawa = kiraHarian(p, (dalam || 0) + 1).baki;
    }
    const jumlah = asas + bawa + topup;
    return { ada: items.length > 0 || e.length > 0, ada_item: items.length > 0, asas, bawa, topup, guna, jumlah, baki: jumlah - guna };
  }

  const tarikhDariIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isoDari = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  function hariTinggal(k) {
    const n = pecah(kunciSelepas(k));
    const g = tarikhGaji(n.y, n.m);
    return { g, n: bezaHari(g, hariIni()) };
  }

  function paparHarian() {
    const k = lihat;
    const kira = k && data.sheets[k] ? kiraHarian(k) : null;
    const kotak = $('jalurHarian');
    kotak.hidden = !kira || !kira.ada;
    if (kotak.hidden) return;
    const p = Math.min(100, Math.max(0, kira.jumlah > 0 ? (kira.guna / kira.jumlah) * 100 : 100));
    $('jhrTeks').innerHTML = esc(t('harianStrip', { b: 'RM ' + fmt(kira.baki), j: fmt(kira.jumlah).replace(/\.00$/, '') })).replace(esc('RM ' + fmt(kira.baki)), '<b class="' + (kira.baki < 0 ? 'jhr-kurang' : 'jhr-ok') + '">' + esc('RM ' + fmt(kira.baki)) + '</b>');
    $('jhrBar').firstElementChild.style.width = p + '%';
    $('jhrBar').classList.toggle('kurang', kira.baki < 0);
    const ht = hariTinggal(k);
    let nota = '';
    if (k === kunciUtama() && ht.n >= 1) {
      nota = kira.baki > 0
        ? t('harianSehari', { s: 'RM ' + fmt(Math.floor(kira.baki / ht.n)), n: ht.n })
        : t('harianHabis');
    }
    $('jhrNota').textContent = nota;
    $('jhrNota').hidden = !nota;
  }

  const hHarian = $('harianHelai');
  const hrBorang = $('hrBorang');
  let hrKeadaan = null; // { jenis: 'b' | 't', id: string | null, k }

  function paparDialogHarian() {
    const k = lihat;
    const kira = kiraHarian(k);
    const e = entriHarian(k).slice().sort((x, y) => (x.d === y.d ? 0 : x.d < y.d ? 1 : -1));
    const hariIniS = hariIniIso();
    const semalamS = isoDari(new Date(hariIni().getFullYear(), hariIni().getMonth(), hariIni().getDate() - 1));
    const belanjaHariIni = e.filter((x) => x.d === hariIniS && x.t === 'b').reduce((a, x) => a + x.j, 0);
    const p = Math.min(100, Math.max(0, kira.jumlah > 0 ? (kira.guna / kira.jumlah) * 100 : 100));
    const ht = hariTinggal(k);
    const semasa = k === kunciUtama() && ht.n >= 1;
    let pecah2 = t('harianPecah', { a: fmt(kira.asas) });
    if (kira.topup) pecah2 += t('harianPecahTopup', { a: fmt(kira.topup) });
    if (kira.bawa) pecah2 += t('harianPecahBawa', { a: fmt(kira.bawa) });
    let h = '<div class="hr-kad' + (kira.baki < 0 ? ' kurang' : '') + '">' +
      '<div class="hr-baki"><span>' + esc(t('baki')) + '</span><strong>RM ' + (kira.baki < 0 ? '−' : '') + fmt(Math.abs(kira.baki)) + '</strong></div>' +
      '<div class="hr-bar"><i style="width:' + p + '%"></i></div>' +
      '<div class="hr-bawah"><span>' + esc(t('harianDahGuna', { g: fmt(kira.guna), j: fmt(kira.jumlah) })) + '</span><span>' + Math.round(p) + '%</span></div></div>';
    if (semasa) {
      h += '<div class="hr-dua"><div><b>RM ' + fmt(kira.baki > 0 ? Math.floor(kira.baki / ht.n) : 0) + '</b><span>' + esc(t('harianSehariKotak')) + '</span></div>' +
        '<div><b class="hr-merah">RM ' + fmt(belanjaHariIni) + '</b><span>' + esc(t('harianHariIniKotak')) + '</span></div></div>' +
        '<p class="hr-nota">' + esc(t('harianHariLagi', { n: ht.n, t: tarikhPendek(ht.g) })) + '</p>';
    }
    h += '<p class="hr-nota">' + esc(pecah2) + '</p>';
    if (!kira.ada_item) h += '<p class="hr-nota">' + esc(t('harianTiadaItem')) + '</p>';
    $('hrAtas').innerHTML = h;
    $('hrBulan').textContent = namaSheet(k);
    h = '';
    if (!e.length) h += '<p class="kosong">' + esc(t('harianKosong')) + '</p>';
    else {
      let akhir = null;
      h += '<ul class="hr-senarai">';
      e.forEach((x) => {
        if (x.d !== akhir) {
          akhir = x.d;
          const jum = e.filter((y) => y.d === x.d).reduce((a, y) => a + (y.t === 'b' ? -y.j : y.j), 0);
          const nama = x.d === hariIniS ? t('harianHariIni') + ', ' + tarikhPenuh(tarikhDariIso(x.d)) : x.d === semalamS ? t('harianSemalam') + ', ' + tarikhPenuh(tarikhDariIso(x.d)) : tarikhPenuh(tarikhDariIso(x.d));
          h += '<li class="hr-hari"><span>' + esc(nama) + '</span><span>' + (jum < 0 ? '−' : '+') + fmt(Math.abs(jum)) + '</span></li>';
        }
        h += '<li><button type="button" class="hr-baris" data-eid="' + esc(x.id) + '"><span>' + esc(x.l || (x.t === 't' ? t('harianTopupTajuk') : t('harian'))) +
          (x.n ? '<small>' + esc(x.n) + '</small>' : '') + '</span><span class="' + (x.t === 't' ? 'hr-masuk' : '') + '">' + (x.t === 't' ? '+' : '−') + fmt(x.j) + '</span></button></li>';
      });
      h += '</ul>';
    }
    $('hrSenarai').innerHTML = h;
    $('hrBawa').checked = data.harian.bawa;
  }

  function bukaHarian() {
    if (!senaraiKunci().length || !data.sheets[lihat]) return;
    if (menu.open) menu.close();
    paparDialogHarian();
    if (!hHarian.open) hHarian.showModal();
  }

  const senaraiLabel = (jenis) => {
    const lalai = jenis === 'b' ? LABEL_LALAI : [t('sumberHutang'), 'Claim', 'Lain-lain'];
    const kira = data.harian.lbl[jenis] || {};
    const semua = Array.from(new Set(lalai.concat(Object.keys(kira))));
    return semua.map((n, x) => ({ n, x })).sort((a, b) => (kira[b.n] || 0) - (kira[a.n] || 0) || a.x - b.x).slice(0, 8).map((v) => v.n);
  };

  // Chip dilukis sekali semasa borang dibuka; bila ditekan hanya kelas berubah, supaya skrin tak melompat.
  function paparChipHarian(semasa) {
    const senarai = senaraiLabel(hrKeadaan.jenis);
    if (semasa && !senarai.includes(semasa)) senarai.push(semasa);
    $('hrChip').innerHTML = senarai.map((n) => '<button type="button" class="pil-chip" data-lbl="' + esc(n) + '">' + esc(n) + '</button>').join('') +
      '<button type="button" class="pil-chip lain" data-lain="1">' + esc(t('harianLain')) + '</button>';
    tandaChip();
    $('hrLainBaris').hidden = true;
  }

  function tandaChip() {
    const v = $('hrLabel').value.trim();
    $('hrChip').querySelectorAll('[data-lbl]').forEach((b) => b.classList.toggle('pilih', b.dataset.lbl === v));
  }

  function kiraBakiHarian() {
    const kira = kiraHarian(hrKeadaan.k);
    let baki = kira.baki;
    if (hrKeadaan.id) {
      const lama = entriHarian(hrKeadaan.k).find((x) => x.id === hrKeadaan.id);
      if (lama) baki += lama.t === 'b' ? lama.j : -lama.j;
    }
    const j = bacaJumlah($('hrJumlah').value);
    const sen = j ? keSen(j) : 0;
    const selepas = baki + (hrKeadaan.jenis === 'b' ? -sen : sen);
    $('hrSelepas').textContent = 'RM ' + (selepas < 0 ? '−' : '') + fmt(Math.abs(selepas));
  }

  function bukaBorangHarian(jenis, id) {
    const k = lihat;
    const lama = id ? entriHarian(k).find((x) => x.id === id) : null;
    hrKeadaan = { jenis: lama ? lama.t : jenis, id: lama ? lama.id : null, k };
    const topup = hrKeadaan.jenis === 't';
    $('hrTajuk').textContent = t(lama ? (topup ? 'harianUbahTopup' : 'harianUbahTajuk') : (topup ? 'harianTopupTajuk' : 'harianCatatTajuk'));
    $('hrJumlahLabel').textContent = t(topup ? 'harianBerapaMasuk' : 'harianBerapa');
    $('hrLabelLegend').textContent = t(topup ? 'harianDariMana' : 'harianUntukApa');
    $('hrSelepasLabel').textContent = t(topup ? 'harianBakiTopup' : 'harianBakiSelepas');
    $('hrNotaTopup').hidden = !topup;
    $('hrJumlah').value = lama ? lama.j / 100 : '';
    $('hrLabel').value = lama ? lama.l : '';
    $('hrNota').value = lama ? lama.n : '';
    $('hrTarikh').value = lama ? lama.d : hariIniIso();
    $('hrPadam').hidden = !lama;
    $('hrRalat').hidden = true;
    paparChipHarian(lama ? lama.l : '');
    kiraBakiHarian();
    hrBorang.showModal();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // jangan naikkan keyboard sendiri
  }

  function tambahEntriHarian(k, e) {
    if (!data.harian.bulan[k]) data.harian.bulan[k] = [];
    data.harian.bulan[k].push(Object.assign({ id: uid() }, e));
    const l = (e.l || '').trim();
    if (l) {
      const peta = data.harian.lbl[e.t];
      peta[l] = (peta[l] || 0) + 1;
      const kunciLbl = Object.keys(peta);
      if (kunciLbl.length > 40) kunciLbl.sort((x, y) => peta[x] - peta[y]).slice(0, kunciLbl.length - 40).forEach((x) => delete peta[x]);
    }
  }

  function selepasHarian() { simpan(); papar(); if (hHarian.open) paparDialogHarian(); }

  $('jhrBuka').addEventListener('click', bukaHarian);
  $('jhrTambah').addEventListener('click', () => { if (data.sheets[lihat]) bukaBorangHarian('b'); });
  $('btnHarian').addEventListener('click', () => { if (!senaraiKunci().length) { menu.close(); toast(t('tiadaData')); return; } bukaHarian(); });
  $('hrKembali').addEventListener('click', () => hHarian.close());
  $('hrCatat').addEventListener('click', () => bukaBorangHarian('b'));
  $('hrTopup').addEventListener('click', () => bukaBorangHarian('t'));
  $('hrBawa').addEventListener('change', () => { data.harian.bawa = $('hrBawa').checked; selepasHarian(); });
  $('hrSenarai').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-eid]');
    if (b) bukaBorangHarian(null, b.dataset.eid);
  });
  $('hrBatal').addEventListener('click', () => hrBorang.close());
  $('hrJumlah').addEventListener('input', kiraBakiHarian);
  $('hrLabel').addEventListener('input', tandaChip);
  $('hrChip').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.lain) {
      $('hrLainBaris').hidden = false;
      $('hrLabel').value = '';
      tandaChip();
      $('hrLabel').focus({ preventScroll: true });
      return;
    }
    $('hrLabel').value = b.dataset.lbl;
    $('hrLainBaris').hidden = true;
    tandaChip();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // tutup keyboard
  });
  $('hrHariIni').addEventListener('click', () => { $('hrTarikh').value = hariIniIso(); });
  $('hrSemalam').addEventListener('click', () => { const d = hariIni(); $('hrTarikh').value = isoDari(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)); });
  $('hrPadam').addEventListener('click', () => {
    if (!hrKeadaan || !hrKeadaan.id) return;
    data.harian.bulan[hrKeadaan.k] = entriHarian(hrKeadaan.k).filter((x) => x.id !== hrKeadaan.id);
    hrBorang.close();
    selepasHarian();
    toast(t('harianDipadam'));
  });
  hrBorang.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const j = bacaJumlah($('hrJumlah').value);
    if (j === null || j <= 0) { $('hrRalat').textContent = t('harianRalat'); $('hrRalat').hidden = false; $('hrJumlah').focus(); return; }
    const e = { d: $('hrTarikh').value || hariIniIso(), j: keSen(j), l: $('hrLabel').value.trim().slice(0, 30), n: $('hrNota').value.trim().slice(0, 100), t: hrKeadaan.jenis };
    if (hrKeadaan.id) {
      const sedia = entriHarian(hrKeadaan.k).find((x) => x.id === hrKeadaan.id);
      if (sedia) Object.assign(sedia, e);
    } else tambahEntriHarian(hrKeadaan.k, e);
    hrBorang.close();
    selepasHarian();
    toast(t(e.t === 't' ? 'harianTopupMasuk' : 'harianDicatat', { j: fmt(e.j) }));
  });

  /* ---------- Selaras melalui Google Drive ---------- */

  /*
    Data disimpan sebagai satu fail (mybajet.json) dalam folder data apps dalam
    Google Drive pengguna (appDataFolder), yang hanya apps ini boleh baca.
    Peraturan: perubahan terakhir menang. "asas" ialah masa versi yang terakhir
    diselaras; ia menentukan pihak mana yang berubah sejak itu.
  */
  const KUNCI_SELARAS = 'bajet-bulanan-selaras';
  const NAMA_FAIL = 'mybajet.json';
  const SKOP = 'https://www.googleapis.com/auth/drive.appdata';
  const DRIVE = 'https://www.googleapis.com/drive/v3';
  const MUAT_NAIK = 'https://www.googleapis.com/upload/drive/v3/files';

  let selaras = { aktif: false, fid: null, asas: null, emel: null, masa: null, tok: null, exp: 0 };
  let statusSelaras = 'mati'; // mati | ok | jalan | perlu | gagal

  function muatSelaras() {
    try {
      const j = JSON.parse(localStorage.getItem(KUNCI_SELARAS) || '{}');
      if (j && typeof j === 'object') selaras = Object.assign(selaras, j);
    } catch (e) { /* guna lalai */ }
    // Client ID bertukar (projek Google Cloud lain): token dan fail lama milik projek lama.
    // Folder data apps dalam Drive berasingan bagi setiap projek, jadi mula semula dan
    // biar data peranti ini dihantar ke folder projek baru.
    const id = (window.MYBAJET_CONFIG || {}).CLIENT_ID || null;
    if (selaras.aktif && selaras.klien !== id) {
      selaras.tok = null; selaras.exp = 0; selaras.fid = null; selaras.asas = null;
    }
    selaras.klien = id;
    simpanSelaras();
  }
  function simpanSelaras() {
    try { localStorage.setItem(KUNCI_SELARAS, JSON.stringify(selaras)); } catch (e) { /* tak penting */ }
  }

  const tokenSah = (baki) => !!(selaras.tok && selaras.exp > Date.now() + (baki || 60000));
  const ralatSelaras = (kod) => Object.assign(new Error(String(kod)), { kod });

  function masaPendek(ms) {
    if (!ms) return '-';
    const d = new Date(ms);
    return tarikhPendek(d) + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function setStatus(s) {
    statusSelaras = s;
    const b = $('btnSelaras');
    b.hidden = s === 'mati';
    b.className = 'selaras s-' + s;
    const label = { ok: t('statusOk'), jalan: t('statusJalan'), perlu: t('statusPerlu'), gagal: t('statusGagal') }[s] || '';
    b.setAttribute('aria-label', label);
    b.title = label;
    // Teks hanya bila perlu tindakan; selain itu ikon sahaja supaya baris kekal pendek.
    $('selarasTeks').textContent = s === 'perlu' || s === 'gagal' ? label : '';
    if (menu.open) paparTetapanSelaras();
  }

  // Skrip log masuk Google dimuat bila diperlukan sahaja.
  let gisJanji = null;
  function muatGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (!gisJanji) {
      gisJanji = new Promise((ok, gagal) => {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => ok();
        s.onerror = () => { gisJanji = null; gagal(ralatSelaras('gis')); };
        document.head.appendChild(s);
      });
    }
    return gisJanji;
  }

  // Minta token Google. Mesti dipanggil daripada ketukan pengguna (tetingkap Google dibuka).
  let klienToken = null;
  function mintaToken() {
    return muatGis().then(() => new Promise((ok, gagal) => {
      const id = (window.MYBAJET_CONFIG || {}).CLIENT_ID;
      if (!id) { gagal(ralatSelaras('cfg')); return; }
      if (!klienToken) klienToken = google.accounts.oauth2.initTokenClient({ client_id: id, scope: SKOP, callback: () => {} });
      klienToken.callback = (r) => {
        if (!r || r.error) { gagal(ralatSelaras((r && r.error) || 'token')); return; }
        selaras.tok = r.access_token;
        selaras.exp = Date.now() + (Number(r.expires_in) || 3600) * 1000;
        simpanSelaras();
        ok();
      };
      klienToken.error_callback = (e) => gagal(ralatSelaras((e && e.type) || 'popup'));
      const o = { prompt: '' };
      if (selaras.emel) o.hint = selaras.emel;
      klienToken.requestAccessToken(o);
    }));
  }

  async function gfetch(url, opt) {
    if (!tokenSah()) throw ralatSelaras('auth');
    opt = opt || {};
    const r = await fetch(url, Object.assign({}, opt, {
      headers: Object.assign({}, opt.headers || {}, { Authorization: 'Bearer ' + selaras.tok }),
    }));
    if (r.status === 401) { selaras.tok = null; selaras.exp = 0; simpanSelaras(); throw ralatSelaras('auth'); }
    if (!r.ok) throw ralatSelaras(r.status);
    return r;
  }

  async function cariFail() {
    if (selaras.fid) return selaras.fid;
    const q = encodeURIComponent("name='" + NAMA_FAIL + "'");
    const j = await (await gfetch(DRIVE + '/files?spaces=appDataFolder&fields=files(id)&q=' + q)).json();
    selaras.fid = j.files && j.files[0] ? j.files[0].id : null;
    simpanSelaras();
    return selaras.fid;
  }

  // undefined = tiada fail; null = fail ada tapi tak boleh dibaca
  async function bacaJauh() {
    const fid = await cariFail();
    if (!fid) return undefined;
    try {
      const j = await (await gfetch(DRIVE + '/files/' + fid + '?alt=media')).json();
      return j && j.sheets && typeof j.sheets === 'object' ? j : null;
    } catch (e) {
      if (e.kod === 404) { selaras.fid = null; simpanSelaras(); return undefined; }
      if (e instanceof SyntaxError) return null;
      throw e;
    }
  }

  const isiFail = () => JSON.stringify({ app: 'mybajet', v: 1, diubah: data.diubah, sheets: data.sheets, gaji: data.gaji, kumpulan: data.kumpulan, hutang: data.hutang, gabungan: data.gabungan, tertunda: data.tertunda, aliasSlip: data.aliasSlip, harian: data.harian });

  async function tulisJauh() {
    if (selaras.fid) {
      try {
        await gfetch(MUAT_NAIK + '/' + selaras.fid + '?uploadType=media', {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: isiFail(),
        });
        selaras.asas = data.diubah;
        return;
      } catch (e) {
        if (e.kod !== 404) throw e;
        selaras.fid = null; // fail dipadam di Drive: cipta semula
      }
    }
    const b = 'mybajet' + Date.now();
    const badan = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify({ name: NAMA_FAIL, parents: ['appDataFolder'] }) +
      '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + isiFail() + '\r\n--' + b + '--';
    const j = await (await gfetch(MUAT_NAIK + '?uploadType=multipart&fields=id', {
      method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: badan,
    })).json();
    selaras.fid = j.id;
    selaras.asas = data.diubah;
  }

  // Ganti data peranti ini dengan data dari Drive.
  function gunaJauh(jauh, mesej) {
    const diUtama = lihat === null || lihat === kunciUtama();
    data = { v: 1, sheets: bersihSheets(jauh.sheets), gaji: bersihGaji(jauh.gaji), kumpulan: bersihKumpulan(jauh.kumpulan), hutang: bersihHutang(jauh.hutang), gabungan: bersihGabungan(jauh.gabungan), tertunda: bersihTertunda(jauh.tertunda), aliasSlip: bersihAlias(jauh.aliasSlip), harian: bersihHarian(jauh.harian), diubah: Number(jauh.diubah) || Date.now() };
    kemasGabungan();
    pastikanKumpulan();
    simpan({ kekal: true });
    selaras.asas = data.diubah;
    if (diUtama || !data.sheets[lihat]) lihat = kunciUtama();
    if (!semakBulanBaru()) { catatUtama(); papar(); }
    if (mesej) toast(mesej);
  }

  // Pulangkan apa yang berlaku: 'muat' (data Drive diguna), 'hantar', 'sama', atau null (tak selesai).
  async function langkahSelaras() {
    if (!tokenSah()) { setStatus('perlu'); return null; }
    setStatus('jalan');
    let hasil = 'sama';
    try {
      const jauh = await bacaJauh();
      const adaLokal = senaraiKunci().length > 0;
      if (!jauh) {                                   // Drive kosong (atau fail rosak): hantar data peranti ini
        if (adaLokal) { await tulisJauh(); hasil = 'hantar'; }
      } else if (!adaLokal) {                        // peranti baru: ambil dari Drive
        gunaJauh(jauh, t('selarasDimuat'));
        hasil = 'muat';
      } else {
        const r = Number(jauh.diubah) || 0;
        const l = Number(data.diubah) || 0;
        const a = selaras.asas;
        if (r === l) {
          selaras.asas = r;
        } else if (a === null || a === undefined) {  // kali pertama, dua-dua ada data berbeza: tanya
          const p = await pilihan({
            tajuk: t('selarasBezaTajuk'),
            teks: t('selarasBezaTeks', { j: masaPendek(r), l: masaPendek(l) }),
            a: t('gunaDrive'),
            b: t('gunaPeranti'),
          });
          if (p === 'a') { gunaJauh(jauh, t('selarasDimuat')); hasil = 'muat'; }
          else if (p === 'b') { await tulisJauh(); hasil = 'hantar'; }
          else { setStatus('perlu'); return null; }
        } else {
          const lokalUbah = l > a;
          const jauhUbah = r > a;
          if (jauhUbah && (!lokalUbah || r > l)) { gunaJauh(jauh, lokalUbah ? t('selarasMenang') : null); hasil = 'muat'; }
          else { await tulisJauh(); hasil = 'hantar'; }
        }
      }
      selaras.masa = Date.now();
      simpanSelaras();
      setStatus('ok');
      return hasil;
    } catch (e) {
      simpanSelaras();
      setStatus(e.kod === 'auth' ? 'perlu' : 'gagal');
      return null;
    }
  }

  // Satu selaras pada satu masa; permintaan semasa ia berjalan digabung jadi satu lagi selepasnya.
  let selarasJalan = null;
  let selarasLagi = false;
  function selaraskan() {
    if (!selaras.aktif) return Promise.resolve();
    if (selarasJalan) { selarasLagi = true; return selarasJalan; }
    selarasJalan = langkahSelaras().finally(() => {
      selarasJalan = null;
      if (selarasLagi) { selarasLagi = false; selaraskan(); }
    });
    return selarasJalan;
  }

  let selarasMasa = null;
  function jadualSelaras() {
    if (!selaras.aktif) return;
    clearTimeout(selarasMasa);
    if (!tokenSah()) { setStatus('perlu'); return; }
    selarasMasa = setTimeout(selaraskan, 2000);
  }

  // Dapatkan token (buka log masuk Google) kemudian selaras.
  async function logMasukLaluSelaras() {
    try {
      await mintaToken();
    } catch (e) {
      toast(e.kod === 'popup_closed' || e.kod === 'access_denied' ? t('sambungBatal') : t('sambungGagal'));
      setStatus(selaras.aktif ? 'perlu' : 'mati');
      return false;
    }
    return true;
  }

  async function ambilEmel() {
    try {
      const j = await (await gfetch(DRIVE + '/about?fields=user(emailAddress)')).json();
      if (j && j.user && j.user.emailAddress) { selaras.emel = j.user.emailAddress; simpanSelaras(); }
    } catch (e) { /* tak penting */ }
  }

  function paparTetapanSelaras() {
    const hidup = selaras.aktif;
    $('selarasNota').textContent = !hidup ? t('selarasMati')
      : selaras.emel ? t('selarasHidupEmel', { e: selaras.emel }) : t('selarasHidup');
    $('btnSambung').hidden = hidup;
    $('btnSelarasKini').hidden = !hidup;
    $('btnPutus').hidden = !hidup;
    $('selarasMasa').textContent = statusSelaras === 'jalan' ? t('statusJalan')
      : selaras.masa ? t('selarasTerakhir', { m: masaPendek(selaras.masa) }) : t('selarasBelum');
  }

  async function sambungDrive() {
    if (!(await logMasukLaluSelaras())) return;
    selaras.aktif = true;
    selaras.asas = null; // sambungan baru: bandingkan dengan Drive dari awal
    simpanSelaras();
    if (menu.open) menu.close();
    const kosong = !senaraiKunci().length;
    if (kosong) tunjukMuat(t('memuatDrive'));
    let hasil;
    try {
      await ambilEmel();
      hasil = await selaraskan();
    } finally { tutupMuat(); }
    if (hasil === 'hantar' || hasil === 'sama') toast(t('disambung')); // 'muat' dah ada mesej sendiri
  }
  $('btnSambung').addEventListener('click', sambungDrive);
  $('btnSambungMula').addEventListener('click', sambungDrive);

  async function selarasKetuk() {
    if (!tokenSah() && !(await logMasukLaluSelaras())) return;
    selaraskan();
  }
  $('btnSelarasKini').addEventListener('click', () => { menu.close(); selarasKetuk(); });
  $('btnSelaras').addEventListener('click', selarasKetuk);

  $('btnPutus').addEventListener('click', async () => {
    const ok = await sahkan({ tajuk: t('sahPutusTajuk'), teks: t('sahPutusTeks'), ya: t('putus') });
    if (!ok) return;
    // Hanya lupakan token dalam peranti ini. Tak "revoke", sebab Client ID dikongsi dengan Read My Mail.
    selaras = { aktif: false, fid: null, asas: null, emel: null, masa: null, tok: null, exp: 0 };
    simpanSelaras();
    setStatus('mati');
    paparTetapanSelaras();
    toast(t('diputus'));
  });

  $('btnMenu').addEventListener('click', () => {
    paparTetapanSelaras();
    // Skrip Google dimuat awal hanya bila dah bersambung; kalau belum, ia dimuat bila "Sambung" ditekan.
    if (selaras.aktif) muatGis().catch(() => {});
  });

  /* ---------- Butang pasang ---------- */

  // Pelayar hantar "beforeinstallprompt" bila apps boleh dipasang. Simpan ia dan
  // tunjuk butang sendiri, supaya pemasangan boleh dimulakan terus dari dalam apps.
  let pasangTunda = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pasangTunda = e;
    $('btnPasang').hidden = false;
  });

  $('btnPasang').addEventListener('click', async () => {
    const e = pasangTunda;
    if (!e) return;
    pasangTunda = null;          // satu tawaran hanya boleh diguna sekali
    $('btnPasang').hidden = true;
    try { e.prompt(); await e.userChoice; } catch (err) { /* pengguna batal, tak mengapa */ }
  });

  window.addEventListener('appinstalled', () => {
    pasangTunda = null;
    $('btnPasang').hidden = true;
    toast(t('dipasang'));
  });

  /* ---------- Mula ---------- */

  // Ingat sheet mana muka utama, supaya boleh beritahu bila ia bertukar.
  function catatUtama() {
    const u = kunciUtama();
    if (tetapan.utama !== u) { tetapan.utama = u; simpanTetapan(); }
  }

  // Semak sama ada bulan gaji dah bertukar. Pulangkan true kalau paparan dah dilukis.
  function semakBulanBaru() {
    if (!senaraiKunci().length) return false;
    const utamaLama = tetapan.utama;
    const diUtama = lihat === null || lihat === utamaLama;
    const hasil = sediakanSheet();
    const utama = kunciUtama();
    if (utama === utamaLama) return false;
    catatUtama();
    if (diUtama) lihat = utama;
    papar();
    if (hasil) toast(t('sheetSedia', { s: namaSheet(hasil.baru), d: namaSheet(hasil.dari) }) + (hasil.naik ? t('naikApril') : ''));
    else if (utamaLama && utama > utamaLama) toast(t('kiniUtama', { s: namaSheet(utama) }));
    return true;
  }

  muatTetapan();
  muatSelaras();
  gunaTema();
  gunaBahasa();
  muat();
  if (tetapan.utama && !data.sheets[tetapan.utama]) tetapan.utama = null;
  if (!semakBulanBaru()) {
    lihat = kunciUtama();
    catatUtama();
    papar();
  }

  // Kalau apps dibiar terbuka sampai tarikh sheet baru, semak semula bila kembali.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!semakBulanBaru() && senaraiKunci().length) paparKepala();
    if (selaras.aktif) selaraskan();
  });

  // Selaras: tunjuk status, ambil perubahan dari peranti lain bila apps dibuka atau kembali online.
  if (selaras.aktif) {
    setStatus(tokenSah() ? 'ok' : 'perlu');
    muatGis().catch(() => {});
    selaraskan();
  }
  window.addEventListener('online', () => { if (selaras.aktif) selaraskan(); });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    // Bila versi baru mengambil alih, muat semula sekali supaya terus guna versi baru.
    const adaPengawal = !!navigator.serviceWorker.controller;
    let dahMuat = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!adaPengawal || dahMuat) return;
      dahMuat = true;
      location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        // Apps yang dibuka semula dari latar belakang: semak versi baru.
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
      }).catch(() => {});
    });
  }

  // Butang dalam Tetapan: buang salinan tersimpan dan muat versi terbaru dari internet.
  $('btnVersiBaru').addEventListener('click', async () => {
    tunjukMuat(t('memuatVersi'));
    try {
      if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.filter((k) => k.startsWith('bajet-bulanan-')).map((k) => caches.delete(k))); }
      if ('serviceWorker' in navigator) { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); }
    } catch (e) { /* teruskan muat semula */ }
    location.reload();
  });
})();
