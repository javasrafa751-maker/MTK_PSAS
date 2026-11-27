export type SlideAccent = 'cyan' | 'purple' | 'emerald' | 'rose' | 'amber';

export interface SlideCard {
  title: string;
  body: string;
  accent?: SlideAccent;
}

export interface PresentationSlide {
  number: number;
  kicker: string;
  title: string;
  subtitle: string;
  layout: 'cover' | 'cards-2' | 'cards-3' | 'levels' | 'closing';
  accent: SlideAccent;
  highlights?: string[];
  cards?: SlideCard[];
  footerNote: string;
}

export const PRESENTATION_SLIDES: readonly PresentationSlide[] = [
  {
    number: 1,
    kicker: 'GAME EDUKASI 3D INTERAKTIF',
    title: 'CYBER ESCAPE: THE FUNCTION CODE',
    subtitle: '3D Mathematical Encryption Escape Room Berbasis Aljabar Fungsi & Stealth Survival',
    layout: 'cover',
    accent: 'cyan',
    highlights: [
      'Materi: Fungsi f(x), g(x), Komposisi (f o g)(x), & Invers f⁻¹(x)',
      '3 Zona Laboratorium 3D · 9 Terminal Enkripsi Acak · 9 Robot Penjaga AI',
      'Sistem 3 Nyawa, Timer Real-Time per Level, & Checkpoint Otomatis',
    ],
    footerNote: 'Presentasi Konsep, Mekanisme, & Arsitektur Game',
  },
  {
    number: 2,
    kicker: '01 · LATAR BELAKANG & TUJUAN',
    title: 'Mengapa Game Edukasi Kriptografi 3D?',
    subtitle: 'Mengubah soal fungsi aljabar abstrak menjadi misi pelarian berisiko tinggi',
    layout: 'cards-2',
    accent: 'purple',
    cards: [
      {
        title: 'Permasalahan Pembelajaran',
        body: 'Materi fungsi, komposisi, dan invers sering terasa abstrak saat hanya dikerjakan di kertas sehingga siswa kurang memahami kegunaan nyatanya.',
        accent: 'rose',
      },
      {
        title: 'Solusi: Analogi Enkripsi & Dekripsi',
        body: 'Setiap fungsi f(x) dimodelkan sebagai pengunci sandi keamanan, komposisi sebagai enkripsi berlapis, dan invers f⁻¹(x) sebagai kunci dekripsi.',
        accent: 'cyan',
      },
      {
        title: 'Belajar Aktif First-Person',
        body: 'Pemain menjelajahi lab 3D (WASD + Mouse), menyelinap menghindari radar, lalu memecahkan soal di terminal hologram.',
        accent: 'emerald',
      },
      {
        title: 'Pembahasan Langkah demi Langkah',
        body: 'Setelah menjawab benar, terminal menampilkan cara penyelesaian lengkap beserta hubungan konsep matematika terhadap sistem enkripsi.',
        accent: 'purple',
      },
    ],
    footerNote: 'Materi Matematika SMA/SMK: Fungsi, Komposisi, & Invers',
  },
  {
    number: 3,
    kicker: '02 · MEKANISME GAMEPLAY',
    title: 'Kontrol & Alur Permainan Inti',
    subtitle: 'Eksplorasi orang pertama dengan tantangan logika dan ketelitian',
    layout: 'cards-3',
    accent: 'cyan',
    cards: [
      {
        title: 'Navigasi First-Person 3D',
        body: 'WASD / Panah untuk bergerak, Mouse (Pointer Lock atau Seret) untuk melihat sekitar, serta tombol E untuk mengakses terminal hologram terdekat.',
        accent: 'cyan',
      },
      {
        title: '9 Terminal Kode Acak',
        body: 'Setiap level memiliki 3 terminal (total 9 soal). Pintu menuju zona berikutnya baru terbuka jika seluruh 3 soal pada level aktif selesai.',
        accent: 'purple',
      },
      {
        title: 'HUD & Audio Prosedural',
        body: 'HUD menampilkan 3 hati, timer berwarna, progres soal (0/3–3/3), status radar penjaga, skor, serta efek suara Web Audio tanpa aset eksternal.',
        accent: 'emerald',
      },
    ],
    footerNote: 'Kontrol: WASD + Mouse + E (Interaksi) + P/Esc (Jeda)',
  },
  {
    number: 4,
    kicker: '03 · SISTEM SOAL MATEMATIKA',
    title: 'Bank Soal Acak & Jaminan Invers',
    subtitle: 'Variasi soal terjamin valid setiap kali memasuki atau mengulang level',
    layout: 'cards-2',
    accent: 'emerald',
    cards: [
      {
        title: 'Acak & Tanpa Pengulangan',
        body: 'Setiap level memiliki bank soal terpisah. Generator memilih 3 soal unik secara acak tiap sesi sehingga pemain tidak sekadar menghafal jawaban.',
        accent: 'cyan',
      },
      {
        title: 'Wajib Minimal 1 Invers per Level',
        body: 'Algoritma pengacak menjamin minimal satu soal invers (f⁻¹ atau g⁻¹) selalu muncul di setiap level untuk melatih proses dekripsi.',
        accent: 'purple',
      },
      {
        title: 'Validasi Input & Penalti',
        body: 'Input kosong atau non-numerik ditolak aman tanpa mengurangi nyawa. Jawaban angka yang salah memicu notifikasi SALAH dan mengurangi 1 hati.',
        accent: 'rose',
      },
      {
        title: 'Contoh Soal Tiap Tingkat',
        body: 'Lv 1: f(4) & f⁻¹(14) | Lv 2: (f o g)(4), (g o f)(2), g⁻¹(20) | Lv 3: (f o g)⁻¹(11) & f⁻¹(20) + g⁻¹(10).',
        accent: 'emerald',
      },
    ],
    footerNote: 'Total 9 Soal Wajib Diselesaikan untuk Menamatkan Game',
  },
  {
    number: 5,
    kicker: '04 · WAKTU, NYAWA & CHECKPOINT',
    title: 'Tekanan Waktu & Sistem 3 Nyawa',
    subtitle: 'Manajemen risiko saat menjelajah ruangan maupun saat menghitung soal',
    layout: 'cards-3',
    accent: 'amber',
    cards: [
      {
        title: 'Timer per Level (Tetap Berjalan)',
        body: 'Level 1: 1m 30d · Level 2: 2m 30d · Level 3: 3m 30d. Waktu terus berjalan saat terminal dibuka. Hijau (>20d), Kuning (11–20d), Merah berkedip (≤10d).',
        accent: 'amber',
      },
      {
        title: '3 Nyawa (❤️ ❤️ ❤️)',
        body: 'Nyawa berkurang 1 saat jawaban salah, terkena penjaga, atau waktu habis (dilindungi cooldown agar 1 kejadian tidak mengurangi ganda).',
        accent: 'rose',
      },
      {
        title: 'Game Over & Checkpoint',
        body: 'Jika 0 nyawa: animasi jatuh, layar gelap "YOU HAVE BEEN CAUGHT". RETRY LEVEL memulihkan 3 nyawa & mengacak soal di level terakhir tanpa mengulang level sebelumnya.',
        accent: 'cyan',
      },
    ],
    footerNote: 'Waktu Habis = -1 Nyawa & Ulangi Level dengan Soal Acak Baru',
  },
  {
    number: 6,
    kicker: '05 · ENEMY AI & RADAR 3D',
    title: 'Robot Penjaga & Kerucut Radar Visual',
    subtitle: 'Elemen stealth survival untuk meningkatkan ketegangan di setiap ruangan',
    layout: 'cards-2',
    accent: 'rose',
    cards: [
      {
        title: 'Patroli & Pengejaran AI',
        body: 'Robot penjaga bergerak mengikuti waypoint, berputar mulus, langsung mengejar saat pemain masuk jangkauan radar, lalu mundur (retreat) setelah menyerang.',
        accent: 'rose',
      },
      {
        title: 'Visual Radar 3D di Lantai',
        body: 'Kerucut radar proyeksi lantai berwarna kuning saat patroli dan berubah merah terang ketika mendeteksi pemain, disertai alarm & status TERDETEKSI! di HUD.',
        accent: 'amber',
      },
      {
        title: 'Eskalasi Jumlah & Kecepatan',
        body: 'Level 1: 2 penjaga lambat | Level 2: 3 penjaga menengah | Level 3: 4 penjaga agresif dengan sudut radar lebih lebar.',
        accent: 'purple',
      },
      {
        title: 'Audio Langkah Berbasis Jarak',
        body: 'Suara langkah robot terdengar semakin keras saat mendekat sehingga pemain dapat memperkirakan posisi bahaya di balik pilar pelindung.',
        accent: 'cyan',
      },
    ],
    footerNote: 'Gunakan Pilar Pelindung & Rak Server untuk Bersembunyi dari Radar',
  },
  {
    number: 7,
    kicker: '06 · DESAIN ZONA & ATMOSFER',
    title: 'Tiga Ruangan Laboratorium Futuristik',
    subtitle: 'Progresi kesulitan, pencahayaan, dan tata ruang yang semakin menantang',
    layout: 'levels',
    accent: 'cyan',
    cards: [
      {
        title: 'LEVEL 1 · ABANDONED LABORATORY',
        body: 'Timer 1m 30d · 2 Penjaga · Pencahayaan biru berkedip & kabut tipis · Fokus fungsi linear f(x), g(x), serta invers dasar.',
        accent: 'cyan',
      },
      {
        title: 'LEVEL 2 · THE DARK SERVER',
        body: 'Timer 2m 30d · 3 Penjaga · Ruang rak server gelap dengan lampu merah berkedip · Fokus komposisi (f o g), (g o f), dan invers.',
        accent: 'rose',
      },
      {
        title: 'LEVEL 3 · THE FINAL CORE',
        body: 'Timer 3m 30d · 4 Penjaga · Pusat kendali darurat merah/ungu dengan giroskop holografik & efek glitch · Fokus komposisi lanjutan & invers komposisi.',
        accent: 'purple',
      },
    ],
    footerNote: 'Setiap Pintu Keamanan Dilengkapi Sinar Laser & Animasi Terbuka Otomatis',
  },
  {
    number: 8,
    kicker: '07 · ARSITEKTUR TEKNIS',
    title: 'Teknologi & Pengujian Sistem',
    subtitle: 'Dirancang modular untuk performa 60 FPS yang stabil di browser',
    layout: 'cards-3',
    accent: 'purple',
    cards: [
      {
        title: 'React 19 + TypeScript + Tailwind',
        body: 'State UI reaktif terpisah dari loop 3D sehingga HUD, modal terminal, dan layar Game Over / Victory responsif tanpa mengganggu rendering WebGL.',
        accent: 'cyan',
      },
      {
        title: 'Three.js & Aset Prosedural',
        body: 'Layar terminal, lantai grid cyber, model robot penjaga, rak server, dan giroskop dibangun prosedural tanpa aset eksternal berat.',
        accent: 'purple',
      },
      {
        title: 'Unit Test & E2E Playwright',
        body: 'Logika soal, kolisi sub-step, radar AI, dan checkpoint diuji lewat node:test (7/7 lulus) serta diverifikasi langsung di browser Chromium.',
        accent: 'emerald',
      },
    ],
    footerNote: 'Web Audio API Synthesizer · 0 External Asset Dependencies',
  },
  {
    number: 9,
    kicker: '08 · ENDING & KESIMPULAN',
    title: 'MISSION COMPLETED — Siap Bermain!',
    subtitle: 'Menyelesaikan 9 kode menonaktifkan keamanan dan membuka Pintu Utama',
    layout: 'closing',
    accent: 'emerald',
    highlights: [
      'Sekuens Kemenangan: Penjaga nonaktif, Pintu Utama terbuka dengan sorotan kamera otomatis, lalu tampil statistik akhir (Waktu, Jawaban Benar /9, Nyawa, & Skor).',
      'Kesimpulan: CYBER ESCAPE: THE FUNCTION CODE memadukan ketegangan escape room 3D dengan pemahaman mendalam tentang fungsi, komposisi, dan invers matematika.',
      'Klik tombol DOWNLOAD .PPTX di kanan atas untuk mengunduh file PowerPoint siap presentasi!',
    ],
    footerNote: 'CYBER ESCAPE: THE FUNCTION CODE — 3D Mathematical Escape Room',
  },
];
