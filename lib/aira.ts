export type AiraLink = {
  label: string;
  href: string;
};

export type AiraReply = {
  text: string;
  links?: AiraLink[];
  suggestions?: string[];
};

type AiraTopic = {
  id: string;
  keywords: string[];
  answer: string;
  links?: AiraLink[];
  suggestions?: string[];
};

export const AIRA_SUGGESTIONS = [
  "Apa itu suhu?",
  "Jelaskan Asas Black",
  "Coba simulasi es",
  "Cara pakai situs",
];

const TOPICS: AiraTopic[] = [
  {
    id: "identitas",
    keywords: [
      "aira",
      "kamu siapa",
      "siapa kamu",
      "asisten",
      "chatbot",
      "bot",
      "kamu bisa apa",
      "bisa apa",
    ],
    answer:
      "Aku Aira, asisten kecil berbentuk termometer yang tinggal di ruang belajar ini. Aku bisa menjelaskan materi Suhu & Kalor, menunjukkan modul yang tepat, dan memandu kamu memakai simulasi. Aku hanya menjawab seputar website ini, ya.",
    links: [{ label: "Lihat semua materi", href: "/materi" }],
  },
  {
    id: "suhu",
    keywords: ["suhu", "temperatur", "derajat", "panas dingin"],
    answer:
      "Suhu adalah ukuran derajat panas atau dingin suatu benda. Secara mikroskopis, suhu menunjukkan rata-rata energi kinetik partikel: makin cepat partikel bergerak, makin tinggi suhunya. Alat ukurnya termometer, dengan satuan °C, °R, °F, atau K.",
    links: [
      { label: "Modul: Suhu dan Pengukurannya", href: "/materi/suhu-dan-pengukurannya" },
      { label: "Coba spektrum suhu di beranda", href: "/#materi" },
    ],
    suggestions: ["Bagaimana termometer bekerja?", "Apa beda suhu dan kalor?"],
  },
  {
    id: "termometer",
    keywords: ["termometer", "termograf", "pengukur suhu", "merkuri", "alkohol", "bimetal"],
    answer:
      "Termometer bekerja karena zat di dalamnya memuai saat dipanaskan. Termometer raksa atau alkohol memakai perubahan panjang kolom zat cair; termometer bimetal memakai perbedaan pemuaian dua logam. Prinsipnya: sifat fisis zat berubah secara teratur terhadap suhu.",
    links: [
      { label: "Modul: Suhu dan Pengukurannya", href: "/materi/suhu-dan-pengukurannya" },
    ],
    suggestions: ["Bagaimana mengubah Celsius ke Kelvin?", "Mengapa ada beberapa skala?"],
  },
  {
    id: "skala",
    keywords: [
      "skala",
      "celsius",
      "celcius",
      "fahrenheit",
      "kelvin",
      "reamur",
      "konversi",
      "ubah suhu",
    ],
    answer:
      "Empat skala utama: Celsius (0–100), Reamur (0–80), Fahrenheit (32–212), dan Kelvin (273–373). Rumus cepatnya:\n• °R = 4/5 × °C\n• °F = (9/5 × °C) + 32\n• K = °C + 273\nTitik tetap bawah dan atas tiap skala berbeda, tetapi semuanya mengukur hal yang sama.",
    links: [
      { label: "Modul: Skala Termometer", href: "/materi/skala-termometer" },
    ],
    suggestions: ["Berapa 37 °C dalam Fahrenheit?", "Mengapa Kelvin tidak pakai derajat?"],
  },
  {
    id: "kalor",
    keywords: ["kalor", "energi panas", "perpindahan panas", "panas berpindah"],
    answer:
      "Kalor adalah energi yang berpindah dari benda bersuhu tinggi ke benda bersuhu rendah. Satuannya joule (J) atau kalori. Kalor berbeda dari suhu: suhu menggambarkan keadaan, sedangkan kalor adalah energi yang dipindahkan.",
    links: [
      { label: "Modul: Kalor Jenis & Kapasitas", href: "/materi/kalor-jenis-dan-kapasitas" },
    ],
    suggestions: ["Apa rumus kalor?", "Apa itu kalor jenis?"],
  },
  {
    id: "kalor-jenis",
    keywords: [
      "kalor jenis",
      "kapasitas kalor",
      "massa",
      "4200",
      "joule",
      "q mc",
      "mc delta",
      "delta t",
    ],
    answer:
      "Kalor jenis (c) adalah kalor yang dibutuhkan untuk menaikkan suhu 1 kg zat sebesar 1 K. Rumusnya Q = m · c · ΔT. Air punya c = 4.200 J/kg·K, aluminium 900 J/kg·K. Itu sebabnya air lebih lama dipanaskan daripada aluminium bermassa sama.",
    links: [
      { label: "Modul: Kalor Jenis & Kapasitas", href: "/materi/kalor-jenis-dan-kapasitas" },
      { label: "Simulasi pemanasan air", href: "/simulasi?lab=heating" },
    ],
    suggestions: ["Mengapa air lebih lama mendidih?", "Berapa kalor untuk memanaskan 200 g air?"],
  },
  {
    id: "asas-black",
    keywords: [
      "asas black",
      "campuran",
      "mencampur",
      "kesetimbangan",
      "suhu campuran",
      "suhu akhir",
      "tc",
    ],
    answer:
      "Asas Black: kalor yang dilepas zat panas sama dengan kalor yang diterima zat dingin, Q_lepas = Q_terima. Suhu setimbangnya:\nT = (m₁c₁T₁ + m₂c₂T₂) / (m₁c₁ + m₂c₂).\nZat dengan kapasitas kalor lebih besar lebih sulit berubah suhunya.",
    links: [
      { label: "Modul: Asas Black", href: "/materi/asas-black" },
      { label: "Simulasi pencampuran zat", href: "/simulasi?lab=mixing" },
    ],
    suggestions: ["Contoh Asas Black di kehidupan sehari-hari", "Buka simulasi pencampuran"],
  },
  {
    id: "perpindahan",
    keywords: [
      "konduksi",
      "konveksi",
      "radiasi",
      "perpindahan kalor",
      "hantaran",
      "konduktor",
      "isolator",
    ],
    answer:
      "Kalor berpindah melalui tiga cara:\n• Konduksi: melalui zat padat, tanpa perpindahan partikel (misalnya sendok logam di air panas).\n• Konveksi: aliran zat cair atau gas (air mendidih, angin laut).\n• Radiasi: pancaran gelombang tanpa medium (panas matahari).",
    links: [
      { label: "Modul: Perpindahan Kalor", href: "/materi/perpindahan-kalor" },
    ],
    suggestions: ["Mengapa pegangan panci dari plastik?", "Mengapa panas matahari sampai ke bumi?"],
  },
  {
    id: "simulasi",
    keywords: [
      "simulasi",
      "lab",
      "praktikum",
      "percobaan",
      "eksperimen",
      "canvas",
      "slider",
      "coba simulasi",
    ],
    answer:
      "Ada tiga lab interaktif:\n1. Pemanasan Air — atur intensitas api, lihat suhu dan gerak partikel.\n2. Pencampuran Zat — ubah massa dan suhu, amati kesetimbangan (Asas Black).\n3. Es Mencair — es teh di meja, kalor lebur, dan kenaikan suhu setelah es habis.\nSemua berjalan di browser, tanpa alat laboratorium.",
    links: [{ label: "Buka lab simulasi", href: "/simulasi" }],
    suggestions: ["Cara pakai simulasi pemanasan", "Coba simulasi es"],
  },
  {
    id: "es",
    keywords: [
      "es",
      "mencair",
      "melebur",
      "lebur",
      "es teh",
      "es batu",
      "0 derajat",
      "kalor lebur",
    ],
    answer:
      "Es mencair pada 0 °C. Selama masih ada es, suhu campuran bertahan di sekitar 0 °C karena kalor dipakai untuk mengubah wujud, bukan menaikkan suhu. Kalor lebur air L = 334 kJ/kg, jadi Q = m · L. Setelah es habis, barulah air menghangat menuju suhu ruangan.",
    links: [
      { label: "Simulasi es mencair", href: "/simulasi?lab=ice" },
      { label: "Modul: Kalor Jenis & Kapasitas", href: "/materi/kalor-jenis-dan-kapasitas" },
    ],
    suggestions: ["Mengapa es teh tetap dingin?", "Berapa kalor untuk melebur 100 g es?"],
  },
  {
    id: "mendidih",
    keywords: ["mendidih", "didih", "uap", "menguap", "100 derajat", "panci", "merebus"],
    answer:
      "Air mendidih pada 100 °C ketika tekanan udaranya 1 atm. Saat mendidih, suhu tidak naik lagi sampai seluruh air berubah menjadi uap — kalor dipakai untuk kalor uap (L = 2.260 kJ/kg). Di dataran tinggi, tekanan lebih rendah sehingga titik didihnya turun.",
    links: [
      { label: "Modul: Suhu dan Pengukurannya", href: "/materi/suhu-dan-pengukurannya" },
      { label: "Simulasi pemanasan air", href: "/simulasi?lab=heating" },
    ],
    suggestions: ["Mengapa air mendidih lebih cepat di gunung?", "Apa beda menguap dan mendidih?"],
  },
  {
    id: "situs",
    keywords: [
      "website",
      "situs",
      "halaman",
      "fitur",
      "navigasi",
      "menu",
      "cara pakai",
      "cara menggunakan",
      "cara belajar",
    ],
    answer:
      "Di situs ini ada 5 modul materi Suhu & Kalor, tiga simulasi interaktif, profil Ira, dan ruang admin. Alurnya: baca materi → coba simulasi → tanya aku kalau ada yang belum jelas. Di ponsel, menu ada di tombol pojok kanan atas.",
    links: [
      { label: "Mulai dari materi", href: "/materi" },
      { label: "Buka simulasi", href: "/simulasi" },
    ],
    suggestions: ["Apa saja modulnya?", "Di mana profil Ira?"],
  },
  {
    id: "materi",
    keywords: ["materi", "modul", "belajar", "pelajaran", "daftar materi", "topik"],
    answer:
      "Ada lima modul yang tersusun bertahap:\n1. Suhu dan Pengukurannya\n2. Skala Termometer & Konversi\n3. Kalor Jenis & Kapasitas Kalor\n4. Asas Black\n5. Perpindahan Kalor\nMulai dari modul pertama agar dasarnya kuat, lalu lanjut ke simulasi.",
    links: [{ label: "Lihat daftar materi", href: "/materi" }],
    suggestions: ["Mulai dari modul mana?", "Jelaskan Asas Black"],
  },
  {
    id: "ira",
    keywords: [
      "ira",
      "profil",
      "tentang",
      "penulis",
      "pemilik",
      "universitas",
      "kampus",
      "nurul huda",
      "unh",
    ],
    answer:
      "Ira Juwita adalah mahasiswa Pendidikan Fisika Universitas Nurul Huda. Situs ini ia bangun sebagai media belajar Suhu & Kalor yang runtut dan interaktif — materi, simulasi, dan sekarang aku, Aira, ikut menemani. Profil lengkapnya ada di bagian Tentang pada beranda.",
    links: [{ label: "Baca profil Ira", href: "/#tentang" }],
    suggestions: ["Apa fokus situs ini?", "Siapa yang membuat simulasi?"],
  },
  {
    id: "admin",
    keywords: ["admin", "login", "masuk", "kelola", "cms", "supabase", "dashboard"],
    answer:
      "Ruang admin ada di /admin. Halaman login memakai Supabase Auth dan hanya akun berperan admin yang bisa masuk. Kalau kredensial Supabase belum diisi, situs tetap berjalan dengan materi bawaan dan ruang admin tampil sebagai pratinjau.",
    links: [{ label: "Buka ruang admin", href: "/admin" }],
    suggestions: ["Apakah harus login untuk belajar?", "Apa itu Supabase?"],
  },
  {
    id: "rumus",
    keywords: ["rumus", "persamaan", "formula", "q =", "rumus kalor", "semua rumus"],
    answer:
      "Rumus inti Suhu & Kalor:\n• Konversi: °F = (9/5)°C + 32; K = °C + 273\n• Kalor: Q = m · c · ΔT\n• Kalor lebur/uap: Q = m · L\n• Asas Black: Q_lepas = Q_terima\n• Laju hantar: H = k · A · ΔT / L\nSetiap rumus dibahas dengan contoh soal di modul.",
    links: [
      { label: "Modul Kalor Jenis", href: "/materi/kalor-jenis-dan-kapasitas" },
      { label: "Modul Asas Black", href: "/materi/asas-black" },
    ],
    suggestions: ["Contoh soal Q = mcΔT", "Jelaskan Asas Black"],
  },
  {
    id: "sehari-hari",
    keywords: [
      "kehidupan",
      "sehari hari",
      "kopi",
      "teh",
      "mandi",
      "masak",
      "memasak",
      "kulkas",
      "freezer",
      "demam",
      "tubuh",
      "37",
    ],
    answer:
      "Contoh nyata di sekitar kita:\n• Kopi panas mendingin karena kalor mengalir ke udara.\n• Es teh bertahan dingin sampai esnya melebur (kalor lebur).\n• Pegangan panci dari plastik terasa aman karena plastik isolator.\n• Suhu tubuh normal sekitar 37 °C; demam berarti di atas 37,5 °C.\nSemuanya bisa kamu coba di lab simulasi.",
    links: [
      { label: "Simulasi es mencair", href: "/simulasi?lab=ice" },
      { label: "Simulasi pencampuran", href: "/simulasi?lab=mixing" },
    ],
    suggestions: ["Mengapa kopi cepat dingin?", "Mengapa es teh tetap dingin?"],
  },
  {
    id: "pendinginan",
    keywords: ["mendingin", "pendinginan", "newton", "suhu turun", "cepat dingin", "laju pendinginan"],
    answer:
      "Benda panas mendingin karena kalor mengalir ke lingkungan yang lebih dingin. Menurut Hukum Pendinginan Newton, laju pendinginan sebanding dengan selisih suhu benda dan lingkungan. Jadi kopi yang jauh lebih panas akan mendingin lebih cepat di awal, lalu melambat.",
    links: [{ label: "Modul: Perpindahan Kalor", href: "/materi/perpindahan-kalor" }],
    suggestions: ["Mengapa kopi cepat dingin?", "Apa itu konveksi?"],
  },
  {
    id: "ketinggian",
    keywords: ["gunung", "ketinggian", "tekanan udara", "dataran tinggi", "altitude", "puncak"],
    answer:
      "Di dataran tinggi, tekanan udara lebih rendah, sehingga air mendidih di bawah 100 °C. Di puncak gunung, titik didih bisa sekitar 70–80 °C. Akibatnya makanan lebih lama matang, dan air mendidih terlihat lebih 'cepat' padahal suhunya lebih rendah.",
    links: [{ label: "Modul: Suhu dan Pengukurannya", href: "/materi/suhu-dan-pengukurannya" }],
    suggestions: ["Mengapa air mendidih di bawah 100 °C?", "Apa itu kalor uap?"],
  },
];

const OFF_TOPIC = [
  "presiden",
  "politik",
  "pemilu",
  "resep",
  "saham",
  "crypto",
  "bitcoin",
  "film",
  "lagu",
  "drakor",
  "jodoh",
  "pacaran",
  "berita",
  "cuaca besok",
  "coding",
  "javascript",
  "python",
  "html",
  "css",
  "tugas kuliah lain",
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function includesKeyword(haystack: string, keyword: string): boolean {
  return ` ${haystack} `.includes(` ${normalize(keyword)} `);
}

function scoreTopic(haystack: string, topic: AiraTopic): number {
  let score = 0;
  for (const keyword of topic.keywords) {
    const needle = normalize(keyword);
    if (!needle) continue;
    if (includesKeyword(haystack, needle)) {
      score += needle.split(" ").length * 4 + needle.length;
    } else if (needle.includes(" ") && haystack.includes(needle)) {
      score += needle.length;
    }
  }
  return score;
}

function greetingReply(): AiraReply {
  return {
    text: "Hai! Aku Aira, asisten kecil di ruang belajar Suhu & Kalor ini. Mau mulai dari materi, mencoba simulasi, atau bertanya konsep? Aku siap membantu — khusus seputar website ini, ya.",
    links: [{ label: "Lihat materi", href: "/materi" }],
    suggestions: AIRA_SUGGESTIONS,
  };
}

const FALLBACK: AiraReply = {
  text: "Hmm, Aira belum punya jawaban untuk itu. Aku hanya bisa membantu seputar website ini: materi Suhu & Kalor, simulasi, profil Ira, dan cara memakai situs. Coba pilih salah satu pertanyaan di bawah, ya.",
  suggestions: AIRA_SUGGESTIONS,
};

const OFF_TOPIC_REPLY: AiraReply = {
  text: "Maaf, Aira hanya bisa menjawab pertanyaan seputar website ini dan materi Suhu & Kalor 😊. Aku belum diprogram untuk topik lain. Yuk, tanya soal suhu, kalor, atau simulasi!",
  suggestions: AIRA_SUGGESTIONS,
};

export function answerFor(message: string): AiraReply {
  const haystack = normalize(message);
  if (!haystack) return FALLBACK;

  const words = haystack.split(" ").filter(Boolean);
  const isGreeting =
    words.length <= 4 &&
    /^(halo|hai|hi|hey|assalam|salam|selamat|pagi|siang|sore|malam|permisi)\b/.test(
      haystack,
    );

  if (isGreeting) return greetingReply();

  if (OFF_TOPIC.some((keyword) => includesKeyword(haystack, keyword))) {
    return OFF_TOPIC_REPLY;
  }

  let best: { topic: AiraTopic; score: number } | null = null;
  for (const topic of TOPICS) {
    const score = scoreTopic(haystack, topic);
    if (score > 0 && (!best || score > best.score)) {
      best = { topic, score };
    }
  }

  if (!best) return FALLBACK;

  return {
    text: best.topic.answer,
    links: best.topic.links,
    suggestions: best.topic.suggestions ?? AIRA_SUGGESTIONS,
  };
}
