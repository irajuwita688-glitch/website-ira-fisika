export type MiniSimId =
  | "particle"
  | "sorting"
  | "thermo-read"
  | "fixed-points"
  | "conversion"
  | "meniscus"
  | "heat-formula"
  | "electric-heat"
  | "phase"
  | "black-mix"
  | "calorimeter"
  | "conduction-mini"
  | "convection-mini"
  | "radiation-mini"
  | "linear-expansion"
  | "area-volume"
  | "bimetal-mini";

export type HeadingExtra = {
  /** Analogi sehari-hari untuk membuka sub-bab. */
  analogy: string;
  /** Mini simulasi yang ditempel tepat setelah judul sub-bab. */
  sim: MiniSimId;
  /** Judul singkat mini simulasi (opsional). */
  simTitle?: string;
  /** Petunjuk singkat cara mencoba mini simulasi. */
  simHint?: string;
};

/**
 * Ekstra per sub-bab, dikunci dengan teks judul (heading) yang persis sama
 * seperti di `lib/materials.ts`. Bila judul diubah, perbarui kuncinya di sini.
 */
export const materialExtras: Record<string, Record<string, HeadingExtra>> = {
  "suhu-dan-pengukurannya": {
    "Suhu adalah ukuran gerak partikel": {
      analogy:
        "Bayangkan kerumunan orang di lapangan. Saat “dingin”, mereka hanya bergoyang pelan di tempat. Saat “panas”, mereka melompat dan berlarian makin cepat. Suhu adalah cara kita mengukur seberapa cepat rata-rata partikel bergoyang.",
      sim: "particle",
      simTitle: "Laju partikel vs suhu",
      simHint: "Geser slider suhu dan perhatikan partikel yang makin cepat bergerak.",
    },
    "Tiga besaran yang sering tertukar": {
      analogy:
        "Suhu itu seperti “kecepatan rata-rata” kendaraan di jalan, energi dalam seperti “total bahan bakar yang terpakai semua kendaraan”, dan kalor seperti “bahan bakar yang berpindah dari satu tangki ke tangki lain”.",
      sim: "sorting",
      simTitle: "Pilah: suhu, kalor, atau energi dalam?",
      simHint: "Pilih satu pernyataan, tentukan termasuk besaran yang mana.",
    },
    "Mengukur suhu dengan termometer": {
      analogy:
        "Termometer bekerja seperti pengadil garis finis: ia menunggu zat di dalamnya “setara” dengan benda yang diukur. Selama belum setara, angka pada termometer belum bisa dipercaya.",
      sim: "thermo-read",
      simTitle: "Latihan membaca termometer",
      simHint: "Perkirakan suhu dari posisi zat cair, lalu geser slider untuk menjawab.",
    },
  },
  "skala-termometer": {
    "Titik tetap sebagai fondasi skala": {
      analogy:
        "Membuat skala suhu itu seperti membuat penggaris: kamu butuh dua tanda pasti sebagai patokan, misalnya “es melebur” dan “air mendidih”, baru ruang di antaranya dibagi rata.",
      sim: "fixed-points",
      simTitle: "Titik acuan dan skala",
      simHint: "Pilih titik acuan (es melebur, air mendidih, atau tubuh) dan lihat nilainya di empat skala.",
    },
    "Satu perbandingan untuk semua konversi": {
      analogy:
        "Konversi skala suhu seperti menukar uang di money changer: kursnya tetap, hanya titik nol dan besar satuannya yang berbeda. Begitu tahu perbandingannya, semua konversi jadi mudah.",
      sim: "conversion",
      simTitle: "Simulasi konversi skala",
      simHint: "Geser suhu Celsius dan lihat Fahrenheit, Réaumur, serta Kelvin bergerak bersamaan.",
    },
    "Membaca termometer dengan cermat": {
      analogy:
        "Membaca termometer dari sudut miring seperti melihat jam tangan dari samping: jarumnya tampak bergeser padahal tidak. Mata harus sejajar dengan permukaan zat cair.",
      sim: "meniscus",
      simTitle: "Kesalahan paralaks",
      simHint: "Coba tiga posisi mata, lalu temukan cara membaca yang benar.",
    },
  },
  "pemuaian-zat": {
    "Muai panjang: mengapa rel kereta diberi celah": {
      analogy:
        "Bayangkan deretan orang yang bergandengan tangan di lorong sempit. Ketika mereka “memanas” dan merentangkan tangan, dibutuhkan ruang ekstra — persis alasan rel kereta api diberi celah muai.",
      sim: "linear-expansion",
      simTitle: "Hitung muai panjang",
      simHint: "Pilih bahan dan atur ΔT untuk melihat pertambahan panjang rel 50 m.",
    },
    "Muai luas dan muai volume": {
      analogy:
        "Memanggang kue dalam loyang: panjang dan lebarnya bertambah (muai luas), dan jika membayangkan loyang tiga dimensi, tingginya pun ikut naik (muai volume). Semua arah memuai bersamaan.",
      sim: "area-volume",
      simTitle: "Bandingkan muai luas & volume",
      simHint: "Ganti mode luas/volume dan geser ΔT untuk membandingkan pertambahannya.",
    },
    "Bimetal: dua logam yang berbeda pendapat": {
      analogy:
        "Bimetal seperti dua teman yang berjalan bergandengan tangan tetapi punya langkah berbeda. Yang langkahnya lebih panjang akan berada di sisi luar saat mereka berbelok — itulah logam dengan α lebih besar.",
      sim: "bimetal-mini",
      simTitle: "Strip bimetal melengkung",
      simHint: "Pilih pasangan logam dan geser ΔT untuk melihat lengkungannya.",
    },
  },
  "kalor-jenis-dan-kapasitas": {
    "Dari pengertian ke persamaan": {
      analogy:
        "Kalor jenis itu seperti “biaya” untuk menaikkan suhu. Air adalah bahan yang mahal: butuh banyak kalor untuk menaikkan suhunya. Logam jauh lebih murah, makanya cepat panas.",
      sim: "heat-formula",
      simTitle: "Kalkulator Q = m · c · ΔT",
      simHint: "Ubah massa, jenis zat, dan kenaikan suhu untuk melihat kalor yang dibutuhkan.",
    },
    "Energi listrik menjadi energi kalor": {
      analogy:
        "Pemanas listrik seperti keran air yang mengalirkan energi. Makin besar daya (deras keran) dan makin lama dibuka, makin banyak energi yang tertampung menjadi kalor.",
      sim: "electric-heat",
      simTitle: "Listrik → kalor",
      simHint: "Atur daya dan waktu pemanasan, lalu lihat kenaikan suhu 1 kg air.",
    },
    "Kalor laten: perubahan wujud tanpa perubahan suhu": {
      analogy:
        "Saat es mencair, kalor yang masuk tidak dipakai untuk “menaikkan termometer”, melainkan untuk “membongkar ikatan” partikel es. Selama pembongkaran belum selesai, suhu tetap 0 °C.",
      sim: "phase",
      simTitle: "Grafik pemanasan es",
      simHint: "Geser waktu pemanasan dan perhatikan suhu berhenti di 0 °C lalu 100 °C.",
    },
  },
  "asas-black": {
    "Menurunkan suhu campuran": {
      analogy:
        "Asas Black seperti transaksi yang seimbang: kalor yang keluar dari kantong benda panas sama persis dengan kalor yang masuk ke kantong benda dingin. Tidak ada uang (kalor) yang hilang.",
      sim: "black-mix",
      simTitle: "Campur air panas & dingin",
      simHint: "Atur massa dan suhu air dingin, lalu amati suhu kesetimbangan yang dihitung.",
    },
    "Ketika wadah ikut menyerap kalor": {
      analogy:
        "Wadah yang ikut menyerap kalor seperti teman yang ikut menitip pesanan saat kamu memesan makanan: jatah untuk yang lain jadi berkurang, sehingga “suhu akhir” lebih rendah dari perkiraan.",
      sim: "calorimeter",
      simTitle: "Wadah ikut menyerap kalor",
      simHint: "Bandingkan suhu akhir dengan dan tanpa memperhitungkan kalorimeter.",
    },
  },
  "perpindahan-kalor": {
    "Konduksi: perpindahan melalui tumbukan partikel": {
      analogy:
        "Konduksi seperti bisik-bisik berantai di barisan siswa: siswa pertama berbisik ke siswa berikutnya tanpa ada yang berpindah tempat, tetapi pesan (energi) tetap sampai ke ujung.",
      sim: "conduction-mini",
      simTitle: "Balapan hantaran panas",
      simHint: "Pilih bahan batang dan lihat seberapa jauh panas merambat dalam satu menit.",
    },
    "Konveksi: perpindahan bersama aliran zat": {
      analogy:
        "Konveksi seperti air di panci yang “berputar-putar”: air panas di dasar lebih ringan lalu naik, air dingin di permukaan lebih berat lalu turun. Partikelnya benar-benar berpindah tempat.",
      sim: "convection-mini",
      simTitle: "Arus konveksi dalam wadah",
      simHint: "Naikkan suhu pemanas dan perhatikan partikel berputar makin cepat.",
    },
    "Radiasi: perpindahan tanpa medium": {
      analogy:
        "Radiasi seperti sinyal Wi-Fi: tetap sampai ke perangkatmu tanpa perlu kabel atau udara sebagai perantara. Bedanya, “sinyal” panas ini adalah gelombang elektromagnetik.",
      sim: "radiation-mini",
      simTitle: "Radiasi: jarak & warna permukaan",
      simHint: "Ubah jarak dan warna permukaan untuk melihat daya radiasi yang diserap.",
    },
  },
};

export function getHeadingExtra(
  materialSlug: string,
  headingText: string,
): HeadingExtra | undefined {
  return materialExtras[materialSlug]?.[headingText];
}
