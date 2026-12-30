export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  /** Indeks jawaban benar pada array options (mulai dari 0). */
  answer: number;
  explanation: string;
};

/**
 * Bank soal per slug materi. Penilaian dilakukan langsung di sisi klien agar
 * pengguna mendapat umpan balik instan setelah memilih opsi.
 */
export const quizzes: Record<string, QuizQuestion[]> = {
  "suhu-dan-pengukurannya": [
    {
      id: "suhu-1",
      question:
        "Secara mikroskopis, suhu adalah ukuran dari besaran apa?",
      options: [
        "Jumlah total partikel dalam suatu benda",
        "Energi kinetik rata-rata partikel",
        "Kalor total yang dikandung benda",
        "Kecepatan aliran udara di sekitar benda",
      ],
      answer: 1,
      explanation:
        "Suhu menunjukkan seberapa cepat rata-rata partikel bergerak. Makin tinggi suhu, makin besar energi kinetik rata-rata partikelnya — tetapi tidak bergantung pada jumlah partikel.",
    },
    {
      id: "suhu-2",
      question:
        "Tiga gelas air dengan massa berbeda tetapi bersuhu sama. Bagaimana energi kinetik rata-rata partikelnya?",
      options: [
        "Gelas dengan massa paling besar memiliki energi kinetik rata-rata paling besar",
        "Gelas dengan massa paling kecil memiliki energi kinetik rata-rata paling besar",
        "Ketiganya sama, karena suhunya sama",
        "Tidak dapat ditentukan tanpa mengetahui jenis airnya",
      ],
      answer: 2,
      explanation:
        "Energi kinetik rata-rata hanya bergantung pada suhu. Jumlah partikel yang berbeda memengaruhi energi dalam total, bukan suhu.",
    },
    {
      id: "suhu-3",
      question:
        "Kalor selalu berpindah secara alami dari benda yang bersuhu … ke benda yang bersuhu ….",
      options: [
        "rendah → tinggi",
        "sama → berbeda",
        "tinggi → rendah",
        "besar massanya → kecil massanya",
      ],
      answer: 2,
      explanation:
        "Perpindahan kalor berlangsung spontan dari suhu tinggi ke suhu rendah sampai tercapai kesetimbangan termal. Massa bukan penentu arah perpindahan kalor.",
    },
    {
      id: "suhu-4",
      question:
        "Suhu tubuh normal sekitar 37 °C. Berapa nilai tersebut dalam skala Kelvin?",
      options: ["310,15 K", "273,15 K", "236,15 K", "300 K"],
      answer: 0,
      explanation:
        "T_K = T_C + 273,15 = 37 + 273,15 = 310,15 K.",
    },
  ],
  "skala-termometer": [
    {
      id: "skala-1",
      question:
        "Apa yang menjadi titik tetap bawah skala Celsius?",
      options: [
        "Suhu es melebur pada tekanan 1 atm",
        "Suhu air mendidih pada tekanan 1 atm",
        "Suhu tubuh manusia normal",
        "Suhu nol mutlak",
      ],
      answer: 0,
      explanation:
        "Skala Celsius menetapkan titik tetap bawah 0 °C pada suhu es melebur dan titik tetap atas 100 °C pada suhu air mendidih, keduanya pada tekanan 1 atm.",
    },
    {
      id: "skala-2",
      question: "Suhu 25 °C jika dinyatakan dalam Fahrenheit adalah …",
      options: ["57 °F", "77 °F", "45 °F", "80 °F"],
      answer: 1,
      explanation:
        "T_F = (9/5) × 25 + 32 = 45 + 32 = 77 °F.",
    },
    {
      id: "skala-3",
      question: "Suhu 40 °R sama dengan berapa derajat Celsius?",
      options: ["32 °C", "40 °C", "50 °C", "64 °C"],
      answer: 2,
      explanation:
        "Perbandingan skala Réaumur dan Celsius adalah 4 : 5, sehingga T_C = (5/4) × 40 = 50 °C.",
    },
    {
      id: "skala-4",
      question:
        "Skala termometer yang titik nolnya berada pada suhu nol mutlak adalah …",
      options: ["Fahrenheit", "Réaumur", "Kelvin", "Celsius"],
      answer: 2,
      explanation:
        "Kelvin dimulai dari nol mutlak (−273,15 °C), sehingga tidak pernah bernilai negatif dan banyak dipakai dalam perhitungan sains.",
    },
  ],
  "pemuaian-zat": [
    {
      id: "muai-1",
      question:
        "Mengapa sambungan rel kereta api diberi celah (ruang muai)?",
      options: [
        "Agar rel lebih mudah dibongkar",
        "Memberi ruang bagi rel untuk memuai saat suhu naik",
        "Mengurangi berat total rel",
        "Agar kereta dapat berjalan lebih cepat",
      ],
      answer: 1,
      explanation:
        "Saat suhunya naik, rel memuai. Celah muai memberi ruang agar rel tidak saling menekan dan melengkung (buckling).",
    },
    {
      id: "muai-2",
      question:
        "Batang baja panjang 20 m dipanaskan sehingga suhunya naik 50 °C. Jika α = 11 × 10⁻⁶/°C, pertambahan panjangnya adalah …",
      options: ["1,1 mm", "11 mm", "110 mm", "0,11 mm"],
      answer: 1,
      explanation:
        "ΔL = L₀ · α · ΔT = 20 × 11 × 10⁻⁶ × 50 = 1,1 × 10⁻² m = 11 mm.",
    },
    {
      id: "muai-3",
      question:
        "Hubungan antara koefisien muai volume (γ) dan koefisien muai panjang (α) untuk zat padat adalah …",
      options: ["γ ≈ α", "γ ≈ 2α", "γ ≈ 3α", "γ ≈ α²"],
      answer: 2,
      explanation:
        "Karena benda memuai ke ketiga arah (panjang, lebar, tinggi), koefisien muai volume kira-kira tiga kali koefisien muai panjang: γ ≈ 3α.",
    },
    {
      id: "muai-4",
      question:
        "Strip bimetal dipanaskan. Pernyataan yang benar tentang lengkungannya adalah …",
      options: [
        "Logam dengan α lebih besar berada di sisi dalam lengkungan",
        "Logam dengan α lebih besar memanjang lebih banyak dan berada di sisi luar lengkungan",
        "Kedua logam memanjang sama sehingga strip tetap lurus",
        "Strip bimetal hanya melengkung saat didinginkan",
      ],
      answer: 1,
      explanation:
        "Logam dengan α lebih besar memanjang lebih banyak. Karena disatukan, ia berada di sisi luar lengkungan, sedangkan logam dengan α kecil di sisi dalam.",
    },
  ],
  "kalor-jenis-dan-kapasitas": [
    {
      id: "kalor-1",
      question: "Kalor jenis suatu zat adalah …",
      options: [
        "Kalor yang diperlukan untuk menaikkan suhu 1 kg zat sebesar 1 °C",
        "Kalor yang diperlukan untuk meleburkan 1 kg zat",
        "Jumlah kalor yang dilepaskan benda setiap detik",
        "Kalor yang diperlukan untuk menaikkan suhu benda sebesar 1 K tanpa memperhatikan massa",
      ],
      answer: 0,
      explanation:
        "Kalor jenis (c) adalah kalor per satuan massa per derajat kenaikan suhu: Q = m · c · ΔT. Pilihan D adalah pengertian kapasitas kalor (C = m · c).",
    },
    {
      id: "kalor-2",
      question:
        "Air bermassa 2 kg dengan c = 4.200 J/kg·°C dipanaskan dari 20 °C menjadi 70 °C. Kalor yang diperlukan adalah …",
      options: ["42 kJ", "84 kJ", "420 kJ", "840 kJ"],
      answer: 2,
      explanation:
        "Q = m · c · ΔT = 2 × 4.200 × (70 − 20) = 420.000 J = 420 kJ.",
    },
    {
      id: "kalor-3",
      question:
        "Dua zat bermassa sama diberi kalor yang sama. Zat dengan kalor jenis lebih kecil akan …",
      options: [
        "Lebih lambat panas",
        "Lebih cepat panas",
        "Mengalami kenaikan suhu yang sama",
        "Tidak mengalami kenaikan suhu",
      ],
      answer: 1,
      explanation:
        "Karena ΔT = Q / (m · c), makin kecil c maka makin besar kenaikan suhu untuk Q dan m yang sama. Logam cepat panas karena c-nya kecil.",
    },
    {
      id: "kalor-4",
      question:
        "Es bermassa 500 g melebur pada 0 °C. Jika kalor lebur es 336.000 J/kg, kalor yang diperlukan adalah …",
      options: ["16,8 kJ", "84 kJ", "168 kJ", "336 kJ"],
      answer: 2,
      explanation:
        "Q = m · L = 0,5 × 336.000 = 168.000 J = 168 kJ. Suhu tetap 0 °C selama proses melebur.",
    },
    {
      id: "kalor-5",
      question:
        "Selama es melebur menjadi air pada 0 °C, kalor yang diberikan …",
      options: [
        "menaikkan suhu es",
        "menaikkan suhu air",
        "digunakan untuk mengubah wujud tanpa mengubah suhu",
        "hilang seluruhnya ke lingkungan",
      ],
      answer: 2,
      explanation:
        "Inilah kalor laten (kalor lebur). Selama perubahan wujud berlangsung, suhu campuran es-air tetap 0 °C sampai seluruh es mencair.",
    },
  ],
  "asas-black": [
    {
      id: "black-1",
      question: "Asas Black menyatakan bahwa …",
      options: [
        "Kalor total selalu bertambah dalam pencampuran",
        "Kalor yang dilepas benda bersuhu tinggi sama dengan kalor yang diterima benda bersuhu rendah",
        "Suhu akhir selalu sama dengan suhu benda terpanas",
        "Massa total campuran selalu berkurang",
      ],
      answer: 1,
      explanation:
        "Dalam sistem terisolasi, Q_lepas = Q_terima. Kalor tidak hilang, hanya berpindah dari benda panas ke benda dingin.",
    },
    {
      id: "black-2",
      question:
        "Air 200 g bersuhu 80 °C dicampur dengan air 200 g bersuhu 20 °C (keduanya c = 4.200 J/kg·°C). Suhu kesetimbangannya adalah …",
      options: ["40 °C", "50 °C", "60 °C", "30 °C"],
      answer: 1,
      explanation:
        "Karena massa dan kalor jenisnya sama, suhu akhir adalah rata-rata: (80 + 20) / 2 = 50 °C.",
    },
    {
      id: "black-3",
      question:
        "Air 100 g bersuhu 90 °C dicampur dengan air 300 g bersuhu 20 °C. Suhu kesetimbangannya adalah …",
      options: ["35,0 °C", "37,5 °C", "42,5 °C", "55,0 °C"],
      answer: 1,
      explanation:
        "T_e = (m₁T₁ + m₂T₂) / (m₁ + m₂) = (100×90 + 300×20) / 400 = 15.000 / 400 = 37,5 °C.",
    },
    {
      id: "black-4",
      question:
        "Jika wadah (kalorimeter) ikut menyerap kalor dari air panas, bagaimana suhu akhir campuran dibanding perhitungan yang mengabaikan wadah?",
      options: [
        "Lebih tinggi",
        "Sama saja",
        "Lebih rendah",
        "Tidak dapat ditentukan",
      ],
      answer: 2,
      explanation:
        "Sebagian kalor dari air panas dipakai untuk memanaskan wadah, sehingga kalor yang diterima air dingin lebih sedikit dan suhu akhir menjadi lebih rendah.",
    },
  ],
  "perpindahan-kalor": [
    {
      id: "hantar-1",
      question:
        "Perpindahan kalor melalui zat tanpa disertai perpindahan partikel zat tersebut disebut …",
      options: ["Konveksi", "Radiasi", "Konduksi", "Kalor laten"],
      answer: 2,
      explanation:
        "Konduksi terjadi melalui tumbukan/getaran partikel. Partikelnya tetap di tempatnya, hanya energinya yang diteruskan.",
    },
    {
      id: "hantar-2",
      question:
        "Air mendidih di panci membentuk arus naik-turun. Perpindahan kalor ini terjadi secara …",
      options: [
        "Konduksi karena air adalah konduktor",
        "Konveksi karena perbedaan massa jenis",
        "Radiasi karena api memancarkan cahaya",
        "Konduksi dan radiasi saja",
      ],
      answer: 1,
      explanation:
        "Air di dasar memanas, memuai, massa jenisnya mengecil, lalu naik. Air yang lebih dingin di atas turun menggantikannya — inilah arus konveksi.",
    },
    {
      id: "hantar-3",
      question:
        "Mengapa panas matahari dapat sampai ke bumi padahal ruang antara matahari dan bumi hampir hampa udara?",
      options: [
        "Karena hampa udara menghantarkan panas dengan sangat baik",
        "Karena radiasi tidak memerlukan medium perantara",
        "Karena konveksi bekerja di ruang hampa",
        "Karena kalor jenis cahaya sangat besar",
      ],
      answer: 1,
      explanation:
        "Radiasi adalah perpindahan kalor melalui gelombang elektromagnetik dan tidak memerlukan medium, sehingga bisa menembus ruang hampa.",
    },
    {
      id: "hantar-4",
      question:
        "Gagang panci terbuat dari kayu atau plastik karena bahan tersebut …",
      options: [
        "Memiliki konduktivitas termal kecil sehingga lambat menghantarkan panas",
        "Memiliki konduktivitas termal besar sehingga cepat panas",
        "Memancarkan radiasi paling besar",
        "Mengalami konveksi paling cepat",
      ],
      answer: 0,
      explanation:
        "Kayu dan plastik adalah isolator dengan k kecil (mis. kayu 0,15 W/m·K), sehingga panas dari logam panci sulit merambat ke tangan.",
    },
    {
      id: "hantar-5",
      question:
        "Laju konduksi kalor P = k·A·ΔT/L. Jika ketebalan bahan L dijadikan dua kali semula (besaran lain tetap), laju konduksinya menjadi …",
      options: [
        "Dua kali semula",
        "Tetap sama",
        "Setengah kali semula",
        "Empat kali semula",
      ],
      answer: 2,
      explanation:
        "P berbanding terbalik dengan L. Saat L digandakan, P menjadi setengahnya — itulah sebabnya dinding/jendela tebal menghantarkan kalor lebih lambat.",
    },
  ],
};

export function getQuiz(slug: string): QuizQuestion[] {
  return quizzes[slug] ?? [];
}
