export interface MathStep {
  label: string;
  expression: string;
  note: string;
}

export interface MathQuestion {
  id: string;
  levelId: 1 | 2 | 3;
  isInverse: boolean;
  topic: string;
  promptQuestion: string;
  equations: string[];
  targetPrompt: string;
  correctAnswer: number;
  unitHint: string;
  hints: string[];
  encryptionContext: string;
  solutionSteps: MathStep[];
}

const LEVEL_1_BANK: readonly MathQuestion[] = [
  {
    id: 'L1-Q1',
    levelId: 1,
    isInverse: false,
    topic: 'Substitusi Fungsi Linear',
    promptQuestion:
      'Terminal terkunci oleh fungsi penyandi linear. Substitusikan nilai input x ke dalam fungsi untuk mendapatkan kode.',
    equations: ['f(x) = 2x + 3', 'x = 4'],
    targetPrompt: 'Tentukan nilai f(4)',
    correctAnswer: 11,
    unitHint: 'Masukkan angka bulat (contoh: 11)',
    hints: [
      'Ganti setiap variabel x pada f(x) = 2x + 3 dengan angka 4.',
      'Hitung 2 × 4 terlebih dahulu, lalu tambahkan 3.',
    ],
    encryptionContext:
      'Fungsi f(x) bertindak sebagai kunci enkripsi dasar yang memetakan angka masukan x menjadi nilai sandi unik.',
    solutionSteps: [
      { label: '1. Rumus Fungsi', expression: 'f(x) = 2x + 3', note: 'Fungsi penyandi awal.' },
      { label: '2. Substitusi x = 4', expression: 'f(4) = 2(4) + 3', note: 'Masukkan x = 4.' },
      { label: '3. Hasil Akhir', expression: 'f(4) = 8 + 3 = 11', note: 'Kode terminal adalah 11.' },
    ],
  },
  {
    id: 'L1-Q2',
    levelId: 1,
    isInverse: false,
    topic: 'Substitusi Fungsi Linear',
    promptQuestion:
      'Modul sensor keamanan memerlukan keluaran dari fungsi g(x) pada nilai x yang ditentukan.',
    equations: ['g(x) = 3x - 2', 'x = 5'],
    targetPrompt: 'Tentukan nilai g(5)',
    correctAnswer: 13,
    unitHint: 'Masukkan hasil bilangan bulat',
    hints: [
      'Gantikan huruf x pada g(x) = 3x - 2 dengan 5.',
      'Kalikan 3 × 5 = 15, lalu kurangi dengan 2.',
    ],
    encryptionContext:
      'Setiap perubahan konstanta pengali dan pengurang mengacak nilai asli sehingga tidak mudah ditebak penyusup.',
    solutionSteps: [
      { label: '1. Rumus Fungsi', expression: 'g(x) = 3x - 2', note: 'Fungsi sensor g.' },
      { label: '2. Substitusi x = 5', expression: 'g(5) = 3(5) - 2', note: 'Ganti x menjadi 5.' },
      { label: '3. Hasil Akhir', expression: 'g(5) = 15 - 2 = 13', note: 'Kode terminal adalah 13.' },
    ],
  },
  {
    id: 'L1-Q3',
    levelId: 1,
    isInverse: false,
    topic: 'Substitusi Fungsi Linear',
    promptQuestion:
      'Dekripsikan sinyal akses pertama dengan menghitung nilai fungsi f(x) saat x = 4.',
    equations: ['f(x) = 5x - 6', 'x = 4'],
    targetPrompt: 'Tentukan nilai f(4)',
    correctAnswer: 14,
    unitHint: 'Masukkan hasil bilangan bulat',
    hints: [
      'Masukkan x = 4 ke dalam persamaan 5x - 6.',
      'Hitung 5 × 4 = 20, kemudian kurangi 6.',
    ],
    encryptionContext:
      'Dalam kriptografi sederhana, pengali 5 dan pergeseran -6 bertindak seperti cipher affine.',
    solutionSteps: [
      { label: '1. Rumus Fungsi', expression: 'f(x) = 5x - 6', note: 'Persamaan penyandi.' },
      { label: '2. Substitusi x = 4', expression: 'f(4) = 5(4) - 6', note: 'Substitusikan nilai x.' },
      { label: '3. Hasil Akhir', expression: 'f(4) = 20 - 6 = 14', note: 'Kode terminal adalah 14.' },
    ],
  },
  {
    id: 'L1-Q4',
    levelId: 1,
    isInverse: false,
    topic: 'Evaluasi Fungsi Dasar',
    promptQuestion:
      'Gerbang daya laboratorium membutuhkan hasil perhitungan fungsi g(x) untuk mengaktifkan jalur.',
    equations: ['g(x) = 2x + 9', 'x = 6'],
    targetPrompt: 'Tentukan nilai g(6)',
    correctAnswer: 21,
    unitHint: 'Masukkan hasil bilangan bulat',
    hints: [
      'Substitusikan x = 6 ke persamaan g(x) = 2x + 9.',
      '2 × 6 = 12, lalu jumlahkan dengan 9.',
    ],
    encryptionContext:
      'Evaluasi fungsi adalah langkah awal untuk menghasilkan token verifikasi satu kali pakai.',
    solutionSteps: [
      { label: '1. Rumus Fungsi', expression: 'g(x) = 2x + 9', note: 'Fungsi aktivasi.' },
      { label: '2. Substitusi x = 6', expression: 'g(6) = 2(6) + 9', note: 'Masukkan nilai 6.' },
      { label: '3. Hasil Akhir', expression: 'g(6) = 12 + 9 = 21', note: 'Kode terminal adalah 21.' },
    ],
  },
  {
    id: 'L1-INV1',
    levelId: 1,
    isInverse: true,
    topic: 'Invers Fungsi Sederhana',
    promptQuestion:
      'Data telah disandikan dengan f(x) = 2x + 4. Gunakan invers fungsi f⁻¹(x) untuk menemukan nilai asli dari sandi 14.',
    equations: ['f(x) = 2x + 4', 'Nilai tersandi: 14'],
    targetPrompt: 'Tentukan nilai f⁻¹(14)',
    correctAnswer: 5,
    unitHint: 'Balikkan rumus y = 2x + 4 untuk mencari x',
    hints: [
      'Ubah menjadi y = 2x + 4, lalu pindahkan +4 menjadi y - 4 = 2x.',
      'Didapat f⁻¹(x) = (x - 4) / 2. Masukkan x = 14.',
    ],
    encryptionContext:
      'Invers fungsi membalikkan proses enkripsi sehingga pesan asli dapat dibaca kembali.',
    solutionSteps: [
      { label: '1. Persamaan y', expression: 'y = 2x + 4', note: 'Misalkan f(x) = y.' },
      { label: '2. Cari Rumus Invers', expression: 'x = (y - 4) / 2  ⇒  f⁻¹(x) = (x - 4) / 2', note: 'Isolasi variabel x.' },
      { label: '3. Hitung f⁻¹(14)', expression: 'f⁻¹(14) = (14 - 4) / 2 = 10 / 2 = 5', note: 'Nilai asli adalah 5.' },
    ],
  },
  {
    id: 'L1-INV2',
    levelId: 1,
    isInverse: true,
    topic: 'Invers Fungsi Sederhana',
    promptQuestion:
      'Kunci sistem disandikan dengan f(x) = 3x - 3. Temukan nilai asli dengan menghitung f⁻¹(15).',
    equations: ['f(x) = 3x - 3', 'Nilai tersandi: 15'],
    targetPrompt: 'Tentukan nilai f⁻¹(15)',
    correctAnswer: 6,
    unitHint: 'Selesaikan persamaan 3x - 3 = 15',
    hints: [
      'Dari y = 3x - 3, tambahkan 3 ke kedua ruas: y + 3 = 3x.',
      'Maka f⁻¹(x) = (x + 3) / 3. Hitung untuk x = 15.',
    ],
    encryptionContext:
      'Mengetahui f⁻¹(x) memungkinkan sistem dekripsi memulihkan input asli dari ciphertext.',
    solutionSteps: [
      { label: '1. Persamaan y', expression: 'y = 3x - 3', note: 'Tulis ulang fungsi sebagai y.' },
      { label: '2. Cari Invers', expression: 'x = (y + 3) / 3  ⇒  f⁻¹(x) = (x + 3) / 3', note: 'Operasi kebalikan.' },
      { label: '3. Hitung f⁻¹(15)', expression: 'f⁻¹(15) = (15 + 3) / 3 = 18 / 3 = 6', note: 'Jawaban yang benar adalah 6.' },
    ],
  },
];

const LEVEL_2_BANK: readonly MathQuestion[] = [
  {
    id: 'L2-Q1',
    levelId: 2,
    isInverse: false,
    topic: 'Komposisi Fungsi (f o g)(x)',
    promptQuestion:
      'Server menerapkan dua lapis enkripsi beruntun. Keluaran fungsi g(x) menjadi masukan bagi fungsi f(x).',
    equations: ['f(x) = 2x + 3', 'g(x) = x - 1'],
    targetPrompt: 'Tentukan nilai (f o g)(4)',
    correctAnswer: 9,
    unitHint: 'Hitung g(4) terlebih dahulu, lalu masukkan ke f',
    hints: [
      '(f o g)(4) berarti f(g(4)). Hitung g(4) = 4 - 1 terlebih dahulu.',
      'Setelah mendapat g(4) = 3, hitung f(3) = 2(3) + 3.',
    ],
    encryptionContext:
      'Komposisi fungsi menyusun dua algoritma enkripsi secara berantai agar sandi jauh lebih kuat.',
    solutionSteps: [
      { label: '1. Definisi Komposisi', expression: '(f o g)(4) = f(g(4))', note: 'Kerjakan dari fungsi dalam.' },
      { label: '2. Hitung g(4)', expression: 'g(4) = 4 - 1 = 3', note: 'Keluaran lapis pertama.' },
      { label: '3. Hitung f(3)', expression: 'f(3) = 2(3) + 3 = 9', note: 'Kode server adalah 9.' },
    ],
  },
  {
    id: 'L2-Q2',
    levelId: 2,
    isInverse: false,
    topic: 'Komposisi Fungsi (f o g)(x)',
    promptQuestion:
      'Protokol server gelap menggabungkan fungsi pengali f(x) dan g(x). Hitung hasil komposisinya.',
    equations: ['f(x) = 3x - 2', 'g(x) = 2x + 1'],
    targetPrompt: 'Tentukan nilai (f o g)(2)',
    correctAnswer: 13,
    unitHint: 'Ingat (f o g)(2) = f(g(2))',
    hints: [
      'Cari nilai g(2) = 2(2) + 1 = 5 terlebih dahulu.',
      'Masukkan hasil 5 ke fungsi f: f(5) = 3(5) - 2.',
    ],
    encryptionContext:
      'Enkripsi berantai membuat nilai kecil x = 2 berubah drastis setelah melewati dua transformasi linear.',
    solutionSteps: [
      { label: '1. Hitung Lapisan Dalam g(2)', expression: 'g(2) = 2(2) + 1 = 5', note: 'Evaluasi g(2).' },
      { label: '2. Substitusi ke f(x)', expression: 'f(5) = 3(5) - 2', note: 'Masukkan hasil 5 ke f.' },
      { label: '3. Hasil Akhir', expression: 'f(5) = 15 - 2 = 13', note: 'Kode akses adalah 13.' },
    ],
  },
  {
    id: 'L2-Q3',
    levelId: 2,
    isInverse: false,
    topic: 'Komposisi Fungsi Terbalik (g o f)(x)',
    promptQuestion:
      'Perhatikan urutan komposisi! Kali ini f(x) dijalankan lebih dulu sebelum g(x).',
    equations: ['f(x) = x + 5', 'g(x) = 3x - 2'],
    targetPrompt: 'Tentukan nilai (g o f)(2)',
    correctAnswer: 19,
    unitHint: 'Ingat (g o f)(2) = g(f(2))',
    hints: [
      'Hitung f(2) = 2 + 5 = 7 terlebih dahulu.',
      'Lalu masukkan hasil 7 ke dalam g(x) = 3x - 2.',
    ],
    encryptionContext:
      'Dalam kriptografi, urutan fungsi bersifat non-komutatif: (f o g)(x) menghasilkan sandi berbeda dari (g o f)(x).',
    solutionSteps: [
      { label: '1. Definisi (g o f)(2)', expression: '(g o f)(2) = g(f(2))', note: 'Evaluasi f(2) dahulu.' },
      { label: '2. Hitung f(2)', expression: 'f(2) = 2 + 5 = 7', note: 'Hasil lapisan awal.' },
      { label: '3. Hitung g(7)', expression: 'g(7) = 3(7) - 2 = 21 - 2 = 19', note: 'Kode server adalah 19.' },
    ],
  },
  {
    id: 'L2-Q4',
    levelId: 2,
    isInverse: false,
    topic: 'Komposisi Fungsi Kuadrat',
    promptQuestion:
      'Node server menggunakan fungsi kuadrat g(x) yang digabung dengan fungsi linear f(x).',
    equations: ['f(x) = 2x - 1', 'g(x) = x²'],
    targetPrompt: 'Tentukan nilai (f o g)(3)',
    correctAnswer: 17,
    unitHint: 'Hitung g(3) = 3² terlebih dahulu',
    hints: [
      'Hitung g(3) = 3² = 9.',
      'Masukkan 9 ke f(x) = 2x - 1.',
    ],
    encryptionContext:
      'Fungsi non-linear seperti kuadrat menambah kompleksitas enkripsi sebelum diproses oleh tahap akhir.',
    solutionSteps: [
      { label: '1. Evaluasi g(3)', expression: 'g(3) = 3² = 9', note: 'Kuadratkan nilai 3.' },
      { label: '2. Substitusi ke f(9)', expression: 'f(9) = 2(9) - 1', note: 'Masukkan ke fungsi f.' },
      { label: '3. Hasil Akhir', expression: 'f(9) = 18 - 1 = 17', note: 'Kode server adalah 17.' },
    ],
  },
  {
    id: 'L2-INV1',
    levelId: 2,
    isInverse: true,
    topic: 'Invers Fungsi Linear',
    promptQuestion:
      'Kunci server dikodekan dengan f(x) = 3x + 6. Gunakan invers fungsi untuk memulihkan angka asli dari 18.',
    equations: ['f(x) = 3x + 6', 'Hasil enkripsi: 18'],
    targetPrompt: 'Tentukan nilai f⁻¹(18)',
    correctAnswer: 4,
    unitHint: 'Rumus invers f⁻¹(x) = (x - 6) / 3',
    hints: [
      'Dari y = 3x + 6 diperoleh x = (y - 6) / 3.',
      'Hitung (18 - 6) / 3.',
    ],
    encryptionContext:
      'Dekripsi menuntut pembalikan setiap operasi secara berurutan dari pengurangan lalu pembagian.',
    solutionSteps: [
      { label: '1. Persamaan y', expression: 'y = 3x + 6', note: 'Misalkan f(x) = y.' },
      { label: '2. Invers Fungsi', expression: 'f⁻¹(x) = (x - 6) / 3', note: 'Isolasi variabel x.' },
      { label: '3. Evaluasi f⁻¹(18)', expression: 'f⁻¹(18) = (18 - 6) / 3 = 12 / 3 = 4', note: 'Kode dekripsi adalah 4.' },
    ],
  },
  {
    id: 'L2-INV2',
    levelId: 2,
    isInverse: true,
    topic: 'Invers Fungsi Linear',
    promptQuestion:
      'Firewall server mengunci data dengan g(x) = 4x - 8. Hitung nilai g⁻¹(20) untuk membuka akses.',
    equations: ['g(x) = 4x - 8', 'Hasil enkripsi: 20'],
    targetPrompt: 'Tentukan nilai g⁻¹(20)',
    correctAnswer: 7,
    unitHint: 'Cari x saat 4x - 8 = 20',
    hints: [
      'Ubah y = 4x - 8 menjadi y + 8 = 4x.',
      'Maka g⁻¹(x) = (x + 8) / 4. Masukkan x = 20.',
    ],
    encryptionContext:
      'Invers g⁻¹(x) membatalkan pengurangan 8 dan perkalian 4 untuk mengembalikan data asli.',
    solutionSteps: [
      { label: '1. Persamaan y', expression: 'y = 4x - 8', note: 'Misalkan g(x) = y.' },
      { label: '2. Rumus g⁻¹(x)', expression: 'g⁻¹(x) = (x + 8) / 4', note: 'Tambahkan 8 lalu bagi 4.' },
      { label: '3. Hitung g⁻¹(20)', expression: 'g⁻¹(20) = (20 + 8) / 4 = 28 / 4 = 7', note: 'Jawaban adalah 7.' },
    ],
  },
];

const LEVEL_3_BANK: readonly MathQuestion[] = [
  {
    id: 'L3-Q1',
    levelId: 3,
    isInverse: false,
    topic: 'Komposisi & Operasi Fungsi',
    promptQuestion:
      'Inti utama menerapkan komposisi berlapis ditambah offset keamanan konstan. Hitung nilai h(3).',
    equations: ['f(x) = 2x + 1', 'g(x) = 3x - 4', 'h(x) = (f o g)(x) + 2'],
    targetPrompt: 'Tentukan nilai h(3)',
    correctAnswer: 13,
    unitHint: 'Hitung g(3), lalu f(g(3)), kemudian tambah 2',
    hints: [
      'Langkah pertama: hitung g(3) = 3(3) - 4 = 5.',
      'Langkah kedua: f(5) = 2(5) + 1 = 11, lalu tambahkan 2.',
    ],
    encryptionContext:
      'Menambahkan offset setelah komposisi fungsi menciptakan kunci hibrida yang lebih sulit dipecahkan.',
    solutionSteps: [
      { label: '1. Hitung g(3)', expression: 'g(3) = 3(3) - 4 = 5', note: 'Keluaran fungsi terdalam.' },
      { label: '2. Hitung f(5)', expression: 'f(5) = 2(5) + 1 = 11', note: 'Hasil komposisi (f o g)(3).' },
      { label: '3. Tambahkan Offset +2', expression: 'h(3) = 11 + 2 = 13', note: 'Kunci inti adalah 13.' },
    ],
  },
  {
    id: 'L3-Q2',
    levelId: 3,
    isInverse: false,
    topic: 'Komposisi Fungsi Kuadrat Tingkat Lanjut',
    promptQuestion:
      'Protokol Final Core memetakan hasil linear g(x) ke dalam fungsi kuadrat f(x).',
    equations: ['f(x) = x² + 1', 'g(x) = 2x - 3'],
    targetPrompt: 'Tentukan nilai (f o g)(4)',
    correctAnswer: 26,
    unitHint: 'Hitung g(4) terlebih dahulu, lalu kuadratkan dan tambah 1',
    hints: [
      'g(4) = 2(4) - 3 = 5.',
      'f(5) = 5² + 1 = 25 + 1.',
    ],
    encryptionContext:
      'Komposisi fungsi linear ke kuadrat memperbesar ruang nilai kunci secara eksponensial.',
    solutionSteps: [
      { label: '1. Evaluasi g(4)', expression: 'g(4) = 2(4) - 3 = 5', note: 'Nilai input untuk f.' },
      { label: '2. Substitusi ke f(5)', expression: 'f(5) = 5² + 1', note: 'Terapkan fungsi kuadrat.' },
      { label: '3. Hasil Akhir', expression: 'f(5) = 25 + 1 = 26', note: 'Kunci terminal adalah 26.' },
    ],
  },
  {
    id: 'L3-Q3',
    levelId: 3,
    isInverse: false,
    topic: 'Komposisi Berantai & Selisih Fungsi',
    promptQuestion:
      'Terminal pusat membandingkan hasil komposisi (f o g)(3) dengan evaluasi langsung f(2).',
    equations: ['f(x) = 2x + 4', 'g(x) = 3x - 1'],
    targetPrompt: 'Tentukan nilai (f o g)(3) - f(2)',
    correctAnswer: 12,
    unitHint: 'Hitung f(g(3)) dan f(2), lalu kurangkan hasilnya',
    hints: [
      'g(3) = 3(3) - 1 = 8, sehingga f(g(3)) = f(8) = 2(8) + 4 = 20.',
      'f(2) = 2(2) + 4 = 8. Hitung 20 - 8.',
    ],
    encryptionContext:
      'Teknik selisih antar-transformasi sering dipakai sebagai checksum verifikasi integritas kunci.',
    solutionSteps: [
      { label: '1. Hitung (f o g)(3)', expression: 'g(3) = 8  ⇒  f(8) = 2(8) + 4 = 20', note: 'Nilai suku pertama.' },
      { label: '2. Hitung f(2)', expression: 'f(2) = 2(2) + 4 = 8', note: 'Nilai suku pengurang.' },
      { label: '3. Selisih Akhir', expression: '20 - 8 = 12', note: 'Kode dekripsi adalah 12.' },
    ],
  },
  {
    id: 'L3-INV1',
    levelId: 3,
    isInverse: true,
    topic: 'Invers Komposisi Fungsi (f o g)⁻¹(x)',
    promptQuestion:
      'Pintu utama dilindungi oleh komposisi dua fungsi (f o g)(x). Temukan invers komposisinya pada nilai 11.',
    equations: ['f(x) = 2x + 3', 'g(x) = x - 1'],
    targetPrompt: 'Tentukan nilai (f o g)⁻¹(11)',
    correctAnswer: 5,
    unitHint: 'Cari rumus (f o g)(x) terlebih dahulu, lalu balikkan fungsinya',
    hints: [
      '(f o g)(x) = f(x - 1) = 2(x - 1) + 3 = 2x + 1.',
      'Invers dari y = 2x + 1 adalah x = (y - 1) / 2. Masukkan y = 11.',
    ],
    encryptionContext:
      'Mendekripsi enkripsi berlapis memerlukan invers komposisi (f o g)⁻¹(x) = (g⁻¹ o f⁻¹)(x).',
    solutionSteps: [
      { label: '1. Cari (f o g)(x)', expression: 'f(g(x)) = 2(x - 1) + 3 = 2x + 1', note: 'Sederhanakan komposisi.' },
      { label: '2. Cari Inversnya', expression: 'y = 2x + 1  ⇒  (f o g)⁻¹(x) = (x - 1) / 2', note: 'Rumus dekripsi.' },
      { label: '3. Hitung untuk x = 11', expression: '(11 - 1) / 2 = 10 / 2 = 5', note: 'Kunci dekripsi adalah 5.' },
    ],
  },
  {
    id: 'L3-INV2',
    levelId: 3,
    isInverse: true,
    topic: 'Invers Fungsi Pecahan Linear',
    promptQuestion:
      'Inti enkripsi menggunakan fungsi pecahan f(x) = (3x + 3) / 2. Dekripsikan nilai 9 menggunakan inversnya.',
    equations: ['f(x) = (3x + 3) / 2', 'Nilai tersandi: 9'],
    targetPrompt: 'Tentukan nilai f⁻¹(9)',
    correctAnswer: 5,
    unitHint: 'Kalikan 2 terlebih dahulu pada y = (3x + 3) / 2',
    hints: [
      'Dari y = (3x + 3) / 2, kalikan 2 kedua ruas: 2y = 3x + 3.',
      'Didapat f⁻¹(x) = (2x - 3) / 3. Substitusikan x = 9.',
    ],
    encryptionContext:
      'Invers dari fungsi rasional membalikkan pembagian dan perkalian untuk mengembalikan nilai rahasia.',
    solutionSteps: [
      { label: '1. Persamaan y', expression: 'y = (3x + 3) / 2', note: 'Kalikan kedua ruas dengan 2.' },
      { label: '2. Isolasi x', expression: '2y - 3 = 3x  ⇒  f⁻¹(x) = (2x - 3) / 3', note: 'Rumus invers.' },
      { label: '3. Hitung f⁻¹(9)', expression: 'f⁻¹(9) = (2(9) - 3) / 3 = 15 / 3 = 5', note: 'Jawaban benar adalah 5.' },
    ],
  },
  {
    id: 'L3-INV3',
    levelId: 3,
    isInverse: true,
    topic: 'Operasi Dua Invers Fungsi',
    promptQuestion:
      'Dekripsi ganda menuntut penjumlahan dari dua invers fungsi berbeda: f⁻¹(20) + g⁻¹(10).',
    equations: ['f(x) = 4x + 4', 'g(x) = 2x - 2'],
    targetPrompt: 'Tentukan nilai f⁻¹(20) + g⁻¹(10)',
    correctAnswer: 10,
    unitHint: 'Hitung f⁻¹(20) dan g⁻¹(10) secara terpisah, lalu jumlahkan',
    hints: [
      'f⁻¹(x) = (x - 4) / 4, jadi f⁻¹(20) = 16 / 4 = 4.',
      'g⁻¹(x) = (x + 2) / 2, jadi g⁻¹(10) = 12 / 2 = 6. Jumlahkan 4 + 6.',
    ],
    encryptionContext:
      'Sistem kunci terdistribusi memecah sandi ke dua fungsi berbeda yang masing-masing harus didekripsi.',
    solutionSteps: [
      { label: '1. Hitung f⁻¹(20)', expression: 'f⁻¹(20) = (20 - 4) / 4 = 4', note: 'Invers fungsi pertama.' },
      { label: '2. Hitung g⁻¹(10)', expression: 'g⁻¹(10) = (10 + 2) / 2 = 6', note: 'Invers fungsi kedua.' },
      { label: '3. Jumlahkan', expression: '4 + 6 = 10', note: 'Kode inti terakhir adalah 10.' },
    ],
  },
];

const BANKS: Record<1 | 2 | 3, readonly MathQuestion[]> = {
  1: LEVEL_1_BANK,
  2: LEVEL_2_BANK,
  3: LEVEL_3_BANK,
};

function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates 3 unique random questions for the given level, guaranteeing that
 * at least 1 inverse function question is included in the 3-question set.
 */
export function generateLevelQuestions(
  levelId: 1 | 2 | 3,
  rng: () => number = Math.random
): MathQuestion[] {
  const bank = BANKS[levelId];
  const inversePool = shuffleArray(
    bank.filter((q) => q.isInverse),
    rng
  );
  const nonInversePool = shuffleArray(
    bank.filter((q) => !q.isInverse),
    rng
  );

  // Pick 1 guaranteed inverse question, then fill remaining 2 slots from remaining pool without repeats
  const chosenInverse = inversePool[0];
  const remainingPool = shuffleArray(
    [...inversePool.slice(1), ...nonInversePool],
    rng
  );

  const selected = [chosenInverse, remainingPool[0], remainingPool[1]];
  return shuffleArray(selected, rng);
}

export function getAllQuestionBanks(): Record<1 | 2 | 3, readonly MathQuestion[]> {
  return BANKS;
}
