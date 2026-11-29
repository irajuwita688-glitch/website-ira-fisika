export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string; id?: string }
  | { type: "formula"; latex: string; caption?: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | {
      type: "callout";
      title: string;
      text: string;
      tone?: "cool" | "warm" | "neutral";
    }
  | {
      type: "table";
      headers: string[];
      rows: string[][];
      caption?: string;
    }
  | { type: "steps"; items: { title: string; text: string }[] }
  | {
      type: "example";
      title: string;
      question: string;
      solution: string;
      latex?: string;
    };

export type MaterialIcon = "thermometer" | "gauge" | "flame" | "scale" | "waves";

export type Material = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  level: "Pemula" | "Menengah" | "Lanjutan";
  readingTime: number;
  accent: "cool" | "warm" | "mixed";
  icon: MaterialIcon;
  tags: string[];
  updatedAt: string;
  formulaPreview: string;
  objectives: string[];
  simulation?: { href: string; label: string };
  content: ContentBlock[];
};

export const materials: Material[] = [
  {
    slug: "suhu-dan-pengukurannya",
    title: "Suhu dan Pengukurannya",
    summary:
      "Mulai dari pertanyaan paling mendasar: sebenarnya apa yang kita ukur ketika kita menyentuh air hangat?",
    category: "Konsep Dasar",
    level: "Pemula",
    readingTime: 7,
    accent: "cool",
    icon: "thermometer",
    tags: ["suhu", "energi kinetik", "termometer"],
    updatedAt: "12 November 2026",
    formulaPreview: "\\bar{E}_k = \\tfrac{3}{2} k_B T",
    objectives: [
      "Menjelaskan suhu sebagai ukuran energi kinetik rata-rata partikel.",
      "Membedakan suhu, kalor, dan energi dalam.",
      "Membaca hasil pengukuran termometer dengan ketelitian yang benar.",
    ],
    content: [
      {
        type: "paragraph",
        text: "Suhu sering kita rasakan sebelum kita pahami. Ketika tangan menyentuh gelas berisi air panas, kita langsung berkata “ini panas”. Namun sensasi seperti itu bersifat relatif: air 30 °C terasa hangat bagi tangan yang baru menyentuh es, tetapi terasa dingin bagi tangan yang baru memegang cangkir kopi. Fisika membutuhkan sesuatu yang lebih objektif daripada perasaan.",
      },
      {
        type: "heading",
        text: "Suhu adalah ukuran gerak partikel",
      },
      {
        type: "paragraph",
        text: "Secara mikroskopis, semua benda tersusun dari partikel yang selalu bergerak. Pada gas, partikel bergerak bebas dan saling bertumbukan; pada zat cair mereka bergetar dan bergeser; pada zat padat mereka bergetar di sekitar posisi kesetimbangannya. Suhu adalah besaran yang menyatakan seberapa besar energi kinetik rata-rata partikel penyusun benda tersebut.",
      },
      {
        type: "formula",
        latex:
          "\\bar{E}_k = \\frac{3}{2} k_B T \\qquad\\Longrightarrow\\qquad T = \\frac{2\\bar{E}_k}{3 k_B}",
        caption:
          "Energi kinetik translasi rata-rata partikel gas ideal, dengan k_B = 1,38 × 10⁻²³ J/K.",
      },
      {
        type: "paragraph",
        text: "Persamaan di atas menjelaskan dua hal penting. Pertama, suhu selalu berkaitan dengan gerak, bukan dengan jumlah benda. Kedua, suhu harus dinyatakan dalam kelvin agar perhitungan energi kinetik bermakna. Nol kelvin berarti partikel berhenti bergerak secara translasi — kondisi yang secara praktis tidak dapat dicapai.",
      },
      {
        type: "callout",
        title: "Suhu bukan kalor",
        text: "Suhu menggambarkan keadaan partikel, sedangkan kalor adalah energi yang berpindah karena adanya perbedaan suhu. Secangkir teh panas dan kolam air hangat bisa memiliki suhu sama, tetapi kalor yang dibutuhkan untuk memanaskannya jauh berbeda.",
        tone: "warm",
      },
      {
        type: "heading",
        text: "Tiga besaran yang sering tertukar",
      },
      {
        type: "table",
        headers: ["Besaran", "Simbol", "Satuan", "Makna fisis"],
        rows: [
          ["Suhu", "T", "K atau °C", "Derajat panas dingin, ukuran gerak partikel"],
          ["Kalor", "Q", "joule (J)", "Energi yang berpindah akibat beda suhu"],
          ["Energi dalam", "U", "joule (J)", "Total energi kinetik dan potensial seluruh partikel"],
        ],
        caption: "Ketiganya saling berhubungan, tetapi tidak dapat dipertukarkan.",
      },
      {
        type: "paragraph",
        text: "Untuk benda dengan massa tetap, energi dalam bertambah ketika suhu naik. Namun energi dalam juga dapat berubah tanpa perubahan suhu, misalnya saat es mencair pada 0 °C. Di titik lebur, kalor yang masuk dipakai untuk memutus ikatan antarpartikel, bukan untuk menaikkan suhu.",
      },
      {
        type: "heading",
        text: "Mengukur suhu dengan termometer",
      },
      {
        type: "steps",
        items: [
          {
            title: "Sentuh dan tunggu",
            text: "Tempelkan termometer pada benda hingga terjadi kesetimbangan termal. Selama suhunya belum seimbang, angka yang terbaca masih berubah.",
          },
          {
            title: "Baca pada mata tegak lurus",
            text: "Kesalahan paralaks terjadi bila mata tidak sejajar dengan skala. Posisikan mata tepat di depan ujung kolom zat pengisi.",
          },
          {
            title: "Catat beserta ketelitiannya",
            text: "Termometer dinding dengan skala 1 °C sebaiknya dicatat sebagai (32,0 ± 0,5) °C agar mencerminkan batas ketelitian alat.",
          },
        ],
      },
      {
        type: "example",
        title: "Contoh: menghitung energi kinetik partikel",
        question:
          "Sebuah gas berada pada suhu 27 °C. Berapa energi kinetik translasi rata-rata satu partikelnya?",
        solution:
          "Ubah suhu ke kelvin: T = 27 + 273 = 300 K. Kemudian gunakan rumus energi kinetik rata-rata.",
        latex:
          "\\bar{E}_k = \\frac{3}{2}\\,(1{,}38\\times10^{-23})\\,(300) \\approx 6{,}21\\times10^{-21}\\ \\text{J}",
      },
      {
        type: "callout",
        title: "Kesimpulan bab",
        text: "Suhu mengukur derajat gerak partikel. Ia berbeda dari kalor yang merupakan energi berpindah, dan berbeda dari energi dalam yang merupakan total energi seluruh partikel.",
        tone: "cool",
      },
    ],
  },
  {
    slug: "skala-termometer",
    title: "Skala Termometer & Konversi",
    summary:
      "Celsius, Reamur, Fahrenheit, dan Kelvin hanyalah empat bahasa berbeda untuk mengatakan hal yang sama.",
    category: "Pengukuran",
    level: "Pemula",
    readingTime: 6,
    accent: "mixed",
    icon: "gauge",
    tags: ["celsius", "fahrenheit", "kelvin", "konversi"],
    updatedAt: "10 November 2026",
    formulaPreview: "\\frac{C}{5} = \\frac{F-32}{9}",
    objectives: [
      "Menentukan titik tetap atas dan bawah setiap skala suhu.",
      "Mengonversi suhu antar skala dengan perbandingan yang konsisten.",
      "Menjelaskan mengapa skala Kelvin tidak menggunakan derajat.",
    ],
    content: [
      {
        type: "paragraph",
        text: "Sebelum ada kesepakatan internasional, setiap pembuat termometer memilih titik acuannya sendiri. Akibatnya, satu kota bisa memiliki skala suhu yang berbeda dengan kota lain. Anders Celsius, Daniel Gabriel Fahrenheit, dan Lord Kelvin menawarkan tiga jawaban yang kini hidup berdampingan.",
      },
      {
        type: "heading",
        text: "Titik tetap sebagai fondasi skala",
      },
      {
        type: "paragraph",
        text: "Semua skala suhu dibangun dari dua titik tetap: suhu di mana air membeku dan suhu di mana air mendidih pada tekanan 1 atm. Jarak antara keduanya dibagi menjadi sejumlah bagian yang sama besar.",
      },
      {
        type: "table",
        headers: ["Skala", "Titik beku air", "Titik didih air", "Jumlah bagian"],
        rows: [
          ["Celsius (°C)", "0", "100", "100"],
          ["Reamur (°R)", "0", "80", "80"],
          ["Fahrenheit (°F)", "32", "212", "180"],
          ["Kelvin (K)", "273", "373", "100"],
        ],
        caption: "Perhatikan bahwa Fahrenheit memakai 180 bagian, bukan 100.",
      },
      {
        type: "heading",
        text: "Satu perbandingan untuk semua konversi",
      },
      {
        type: "paragraph",
        text: "Kunci konversi adalah membandingkan letak sebuah suhu terhadap titik beku dan titik didih. Karena Celsius memakai 100 bagian, Reamur 80, Fahrenheit 180, dan Kelvin 100, kita memperoleh perbandingan berikut.",
      },
      {
        type: "formula",
        latex:
          "\\frac{C}{5} = \\frac{R}{4} = \\frac{F-32}{9} = \\frac{K-273}{5}",
        caption: "Bentuk paling ringkas untuk mengingat seluruh konversi skala suhu.",
      },
      {
        type: "callout",
        title: "Mengapa Kelvin tanpa derajat?",
        text: "Kelvin adalah skala termodinamika absolut. Nol Kelvin berarti tidak ada energi kinetik translasi yang tersisa, sehingga tidak masuk akal menyebutnya “derajat”. Penulisannya cukup 300 K, bukan 300 °K.",
        tone: "cool",
      },
      {
        type: "example",
        title: "Contoh: dari Fahrenheit ke Celsius",
        question:
          "Suhu ruang kelas terukur 86 °F. Berapa suhunya dalam Celsius dan Kelvin?",
        solution:
          "Gunakan perbandingan C/5 = (F − 32)/9, lalu tambahkan 273 untuk memperoleh kelvin.",
        latex:
          "C = \\frac{5}{9}(86-32) = 30\\ ^\\circ\\text{C} \\qquad K = 30 + 273 = 303\\ \\text{K}",
      },
      {
        type: "heading",
        text: "Membaca termometer dengan cermat",
      },
      {
        type: "list",
        items: [
          "Perhatikan nilai skala terkecil (nst) sebelum membaca angka apa pun.",
          "Baca skala pada posisi mata tegak lurus untuk menghindari kesalahan paralaks.",
          "Tuliskan hasil pengukuran bersama ketidakpastiannya, misalnya (30,0 ± 0,5) °C.",
          "Jangan mengonversi angka hasil pengukuran sebelum mencatat satuannya.",
        ],
      },
      {
        type: "paragraph",
        text: "Dalam kehidupan sehari-hari, Fahrenheit masih dipakai di Amerika Serikat untuk prakiraan cuaca, sementara Kelvin wajib dipakai dalam termodinamika dan penelitian. Menguasai konversi berarti mampu berpindah bahasa tanpa kehilangan makna fisisnya.",
      },
    ],
  },
  {
    slug: "kalor-jenis-dan-kapasitas",
    title: "Kalor Jenis & Kapasitas Kalor",
    summary:
      "Mengapa memanaskan air lebih lama daripada memanaskan aluminium dengan massa yang sama?",
    category: "Kalor",
    level: "Menengah",
    readingTime: 9,
    accent: "warm",
    icon: "flame",
    tags: ["kalor jenis", "kapasitas kalor", "Q = mcΔT"],
    updatedAt: "8 November 2026",
    formulaPreview: "Q = m\\,c\\,\\Delta T",
    objectives: [
      "Membedakan kalor jenis dan kapasitas kalor.",
      "Menerapkan rumus Q = mcΔT pada soal kontekstual.",
      "Menjelaskan pengaruh kalor jenis terhadap perilaku benda sehari-hari.",
    ],
    simulation: {
      href: "/simulasi?lab=heating",
      label: "Coba simulasi pemanasan air",
    },
    content: [
      {
        type: "paragraph",
        text: "Dua panci berisi massa air dan aluminium yang sama dipanaskan dengan kompor yang sama. Air membutuhkan waktu jauh lebih lama untuk mencapai suhu yang sama. Penyebabnya bukan massa, melainkan sifat bahan: air menyerap lebih banyak energi untuk setiap kenaikan suhu.",
      },
      {
        type: "heading",
        text: "Dari pengertian ke persamaan",
      },
      {
        type: "paragraph",
        text: "Jumlah kalor yang dibutuhkan untuk menaikkan suhu suatu benda sebanding dengan massa benda, sebanding dengan kenaikan suhunya, dan bergantung pada jenis bahan. Ketiga pernyataan itu dirangkum dalam satu persamaan.",
      },
      {
        type: "formula",
        latex:
          "Q = m\\,c\\,\\Delta T \\qquad \\Delta T = T_{\\text{akhir}} - T_{\\text{awal}}",
        caption:
          "Q dalam joule, m dalam kilogram, c dalam J/(kg·K), dan ΔT dalam kelvin atau °C.",
      },
      {
        type: "paragraph",
        text: "Konstanta c disebut kalor jenis, yaitu kalor yang dibutuhkan untuk menaikkan suhu 1 kg bahan sebesar 1 K. Nilainya khas untuk setiap bahan dan menjadi salah satu cara membedakan zat di laboratorium.",
      },
      {
        type: "table",
        headers: ["Bahan", "Kalor jenis c (J/kg·K)", "Catatan"],
        rows: [
          ["Air", "4.200", "Sangat tinggi, cocok sebagai pendingin"],
          ["Aluminium", "900", "Ringan, cepat panas, cepat dingin"],
          ["Besi", "450", "Sering dipakai sebagai panci"],
          ["Tembaga", "390", "Penghantar panas yang baik"],
          ["Es", "2.100", "Sekitar setengah dari air"],
        ],
        caption: "Nilai pada tekanan tetap dan kisaran suhu ruang.",
      },
      {
        type: "callout",
        title: "Kapasitas kalor berbeda dari kalor jenis",
        text: "Kapasitas kalor C = m·c menyatakan kalor per kenaikan suhu untuk seluruh benda, satuannya J/K. Kalor jenis c menyatakan kalor per kenaikan suhu per kilogram, sehingga tidak bergantung pada massa benda.",
        tone: "warm",
      },
      {
        type: "heading",
        text: "Energi listrik menjadi energi kalor",
      },
      {
        type: "paragraph",
        text: "Pada percobaan pemanasan dengan pemanas listrik, energi yang masuk berasal dari daya listrik. Bila seluruh energi listrik berubah menjadi kalor, kedua persamaan berikut dapat disatukan.",
      },
      {
        type: "formula",
        latex:
          "W = P\\,t = Q = m\\,c\\,\\Delta T \\qquad\\Longrightarrow\\qquad c = \\frac{P\\,t}{m\\,\\Delta T}",
        caption:
          "Dasar percobaan Joule untuk mengukur kalor jenis secara eksperimental.",
      },
      {
        type: "example",
        title: "Contoh: memanaskan air",
        question:
          "Berapa kalor yang diperlukan untuk memanaskan 0,5 kg air dari 25 °C menjadi 75 °C?",
        solution:
          "Hitung kenaikan suhu terlebih dahulu, lalu gunakan Q = mcΔT dengan c air = 4.200 J/(kg·K).",
        latex:
          "Q = (0{,}5)(4.200)(50) = 105.000\\ \\text{J} = 105\\ \\text{kJ}",
      },
      {
        type: "example",
        title: "Contoh: waktu pemanasan",
        question:
          "Jika pemanas berdaya 350 W dipakai untuk air pada soal sebelumnya, berapa waktu minimum yang dibutuhkan?",
        solution:
          "Anggap seluruh energi listrik menjadi kalor, sehingga t = Q/P.",
        latex:
          "t = \\frac{105.000}{350} = 300\\ \\text{s} = 5\\ \\text{menit}",
      },
      {
        type: "callout",
        title: "Mengapa air digunakan sebagai pendingin mesin?",
        text: "Kalor jenis air yang besar membuatnya mampu menyerap banyak energi tanpa kenaikan suhu yang besar. Sifat ini juga alasan mengapa iklim di sekitar perairan lebih stabil dibanding daerah gurun.",
        tone: "cool",
      },
      {
        type: "heading",
        text: "Kalor laten: perubahan wujud tanpa perubahan suhu",
      },
      {
        type: "paragraph",
        text: "Saat es mencair atau air mendidih, suhu berhenti naik meskipun kalor terus diberikan. Kalor tersebut dipakai untuk mengubah wujud, dan dikenal sebagai kalor laten.",
      },
      {
        type: "formula",
        latex:
          "Q_{\\text{laten}} = m\\,L \\qquad L_f = 3{,}34\\times10^{5}\\ \\text{J/kg},\\quad L_v = 2{,}26\\times10^{6}\\ \\text{J/kg}",
        caption:
          "L_f adalah kalor lebur es dan L_v kalor uap air pada 1 atm.",
      },
    ],
  },
  {
    slug: "asas-black",
    title: "Asas Black & Pencampuran Zat",
    summary:
      "Ketika dua zat berbeda suhu bertemu, energi tidak hilang. Ia hanya berpindah sampai keduanya setara.",
    category: "Kalor",
    level: "Menengah",
    readingTime: 8,
    accent: "mixed",
    icon: "scale",
    tags: ["asas black", "campuran", "kesetimbangan termal"],
    updatedAt: "6 November 2026",
    formulaPreview: "Q_{\\text{lepas}} = Q_{\\text{terima}}",
    objectives: [
      "Merumuskan keseimbangan energi pada pencampuran dua zat.",
      "Menghitung suhu campuran secara sistematis.",
      "Menjelaskan syarat berlakunya Asas Black.",
    ],
    simulation: {
      href: "/simulasi?lab=mixing",
      label: "Coba simulasi pencampuran zat",
    },
    content: [
      {
        type: "paragraph",
        text: "Bayangkan segelas air panas dituang ke dalam baskom air dingin. Setelah beberapa saat, seluruh air memiliki suhu yang sama. Energi dari air panas tidak lenyap; ia berpindah ke air dingin hingga keduanya mencapai kesetimbangan termal. Joseph Black merangkum peristiwa ini dalam satu pernyataan sederhana.",
      },
      {
        type: "formula",
        latex:
          "Q_{\\text{lepas}} = Q_{\\text{terima}}",
        caption:
          "Asas Black: dalam sistem tertutup, kalor yang dilepas sama dengan kalor yang diterima.",
      },
      {
        type: "callout",
        title: "Syarat yang harus dipenuhi",
        text: "Asas Black berlaku untuk sistem terisolasi, tanpa pertukaran kalor dengan lingkungan dan tanpa perubahan wujud. Jika wadah menyerap kalor atau ada es yang mencair, persamaan harus diperluas.",
        tone: "neutral",
      },
      {
        type: "heading",
        text: "Menurunkan suhu campuran",
      },
      {
        type: "paragraph",
        text: "Misalkan zat 1 bersuhu lebih tinggi bertemu zat 2 bersuhu lebih rendah. Zat 1 melepas kalor, zat 2 menerima kalor, dan suhu akhir keduanya sama, yaitu T_c.",
      },
      {
        type: "formula",
        latex:
          "m_1 c_1 (T_1 - T_c) = m_2 c_2 (T_c - T_2)",
        caption: "Bentuk persamaan Asas Black sebelum suhu campuran diisolasi.",
      },
      {
        type: "formula",
        latex:
          "T_c = \\frac{m_1 c_1 T_1 + m_2 c_2 T_2}{m_1 c_1 + m_2 c_2}",
        caption:
          "Suhu kesetimbangan untuk dua zat tanpa perubahan wujud.",
      },
      {
        type: "paragraph",
        text: "Perhatikan bahwa suhu campuran adalah rata-rata berbobot suhu awal, dengan bobot berupa kapasitas kalor m·c. Zat dengan kapasitas kalor lebih besar lebih “keras kepala” mempertahankan suhunya.",
      },
      {
        type: "example",
        title: "Contoh: mencampur air panas dan air dingin",
        question:
          "200 g air bersuhu 80 °C dicampur dengan 300 g air bersuhu 20 °C. Berapa suhu akhir campuran?",
        solution:
          "Karena kedua zat sama-sama air, kalor jenisnya saling menghilang. Cukup gunakan rata-rata berbobot massa.",
        latex:
          "T_c = \\frac{(0{,}2)(80) + (0{,}3)(20)}{0{,}2 + 0{,}3} = \\frac{16 + 6}{0{,}5} = 44\\ ^\\circ\\text{C}",
      },
      {
        type: "steps",
        items: [
          {
            title: "Identifikasi zat yang melepas dan menerima",
            text: "Zat bersuhu lebih tinggi melepas kalor; zat bersuhu lebih rendah menerima kalor.",
          },
          {
            title: "Samakan satuannya",
            text: "Ubah massa ke kilogram jika kalor jenis dalam J/(kg·K). Perbedaan satuan adalah sumber kesalahan paling umum.",
          },
          {
            title: "Tulis persamaan dan selesaikan",
            text: "Gunakan T_c sebagai satu-satunya variabel, lalu periksa apakah hasilnya berada di antara kedua suhu awal.",
          },
          {
            title: "Periksa kewajaran hasil",
            text: "Suhu campuran selalu berada di antara T1 dan T2, lebih dekat ke zat dengan kapasitas kalor lebih besar.",
          },
        ],
      },
      {
        type: "callout",
        title: "Uji cepat kewajaran",
        text: "Jika hasil perhitungan berada di luar rentang suhu awal, hampir pasti ada kesalahan satuan atau tanda pada ΔT. Selalu lakukan pemeriksaan ini sebelum menuliskan jawaban akhir.",
        tone: "warm",
      },
      {
        type: "heading",
        text: "Ketika wadah ikut menyerap kalor",
      },
      {
        type: "paragraph",
        text: "Dalam percobaan nyata, kalorimeter juga menyerap kalor. Persamaan menjadi lebih lengkap dengan menambahkan kapasitas kalor kalorimeter C_k.",
      },
      {
        type: "formula",
        latex:
          "Q_{\\text{lepas}} = Q_{\\text{terima, zat}} + Q_{\\text{terima, kalorimeter}}",
        caption:
          "Model yang lebih realistis untuk percobaan di laboratorium sekolah.",
      },
    ],
  },
  {
    slug: "perpindahan-kalor",
    title: "Perpindahan Kalor",
    summary:
      "Konduksi, konveksi, dan radiasi: tiga cara kalor berpindah dari tempat yang lebih panas ke yang lebih dingin.",
    category: "Perpindahan",
    level: "Menengah",
    readingTime: 8,
    accent: "warm",
    icon: "waves",
    tags: ["konduksi", "konveksi", "radiasi"],
    updatedAt: "4 November 2026",
    formulaPreview: "P = \\frac{k\\,A\\,\\Delta T}{L}",
    objectives: [
      "Membedakan konduksi, konveksi, dan radiasi.",
      "Menerapkan persamaan laju konduksi pada soal sederhana.",
      "Menjelaskan penerapan ketiga mekanisme dalam kehidupan sehari-hari.",
    ],
    content: [
      {
        type: "paragraph",
        text: "Kalor selalu berpindah dari suhu tinggi ke suhu rendah. Namun cara perpindahannya tidak selalu sama. Sendok logam yang dicelupkan ke teh panas menghantarkan kalor melalui zat padat, air mendidih bergerak naik turun, dan hangatnya sinar matahari sampai ke bumi melewati ruang hampa.",
      },
      {
        type: "heading",
        text: "Konduksi: perpindahan melalui tumbukan partikel",
      },
      {
        type: "paragraph",
        text: "Pada zat padat, partikel tidak berpindah tempat tetapi bergetar. Partikel yang lebih panas bergetar lebih kuat dan menumbuk partikel tetangganya, meneruskan energi tanpa memindahkan bahan. Logam menghantarkan kalor dengan baik karena memiliki elektron bebas yang bergerak cepat.",
      },
      {
        type: "formula",
        latex:
          "P = \\frac{Q}{t} = \\frac{k\\,A\\,\\Delta T}{L}",
        caption:
          "Laju konduksi: P dalam watt, k konduktivitas bahan, A luas penampang, L ketebalan.",
      },
      {
        type: "table",
        headers: ["Bahan", "k (W/m·K)", "Dipakai sebagai"],
        rows: [
          ["Tembaga", "401", "Konduktor, dasar panci"],
          ["Aluminium", "235", "Peralatan masak"],
          ["Besi", "80", "Struktur, panci"],
          ["Kayu", "0,15", "Isolator, gagang"],
          ["Udara", "0,026", "Isolator, celah jendela"],
        ],
        caption: "Semakin besar k, semakin cepat kalor merambat.",
      },
      {
        type: "heading",
        text: "Konveksi: perpindahan bersama aliran zat",
      },
      {
        type: "paragraph",
        text: "Pada zat cair dan gas, partikel dapat berpindah tempat. Ketika air di dasar panci dipanaskan, massa jenisnya berkurang sehingga naik, sementara air dingin di atas turun mengambil tempatnya. Sirkulasi ini disebut arus konveksi.",
      },
      {
        type: "formula",
        latex:
          "P \\propto A\\,\\Delta T \\quad \\text{(laju konveksi bergantung pada aliran dan luas permukaan)}",
        caption:
          "Laju konveksi sulit dinyatakan dengan satu rumus sederhana karena bergantung pada pola aliran.",
      },
      {
        type: "list",
        items: [
          "Angin laut terjadi siang hari ketika daratan lebih cepat panas daripada laut.",
          "Radiator dan kipas memanfaatkan konveksi paksa untuk mempercepat pendinginan.",
          "Asap yang naik di ruangan panas adalah contoh konveksi gas.",
        ],
      },
      {
        type: "heading",
        text: "Radiasi: perpindahan tanpa medium",
      },
      {
        type: "paragraph",
        text: "Setiap benda bersuhu di atas nol mutlak memancarkan radiasi elektromagnetik. Berbeda dari konduksi dan konveksi, radiasi tidak memerlukan medium, sehingga cahaya matahari dapat menembus ruang hampa menuju bumi.",
      },
      {
        type: "formula",
        latex:
          "P = e\\,\\sigma\\,A\\,T^{4} \\qquad \\sigma = 5{,}67\\times10^{-8}\\ \\text{W/(m}^2\\text{K}^4\\text{)}",
        caption:
          "Hukum Stefan–Boltzmann untuk daya radiasi benda hitam; e adalah emisivitas permukaan.",
      },
      {
        type: "callout",
        title: "Mengapa pakaian putih terasa lebih sejuk?",
        text: "Permukaan terang memiliki emisivitas dan daya serap radiasi yang lebih rendah, sehingga menyerap lebih sedikit energi matahari. Pakaian hitam menyerap lebih banyak radiasi dan berubah menjadi lebih panas.",
        tone: "warm",
      },
      {
        type: "example",
        title: "Contoh: laju konduksi kaca jendela",
        question:
          "Kaca berukuran 1,5 m² dengan ketebalan 5 mm dan k = 0,8 W/(m·K) memisahkan ruangan 25 °C dari luar 35 °C. Berapa laju kalor yang masuk?",
        solution:
          "Gunakan persamaan konduksi dengan ΔT = 10 K dan L = 0,005 m.",
        latex:
          "P = \\frac{(0{,}8)(1{,}5)(10)}{0{,}005} = 2.400\\ \\text{W}",
      },
      {
        type: "paragraph",
        text: "Nilai tersebut menjelaskan mengapa jendela kaca tunggal membuat ruangan cepat panas, dan mengapa kaca ganda dengan celah udara jauh lebih hemat energi: udara berkonduktivitas rendah memutus jalur konduksi.",
      },
    ],
  },
];

export function getMaterial(slug: string): Material | undefined {
  return materials.find((material) => material.slug === slug);
}

export function getAdjacentMaterials(slug: string) {
  const index = materials.findIndex((material) => material.slug === slug);
  return {
    previous: index > 0 ? materials[index - 1] : null,
    next: index >= 0 && index < materials.length - 1 ? materials[index + 1] : null,
  };
}

export const materialCategories = [
  "Semua",
  ...Array.from(new Set(materials.map((material) => material.category))),
];
