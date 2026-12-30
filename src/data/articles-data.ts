import type { EditorialArticle } from "@/lib/types";

export interface DeepEditorialArticle extends EditorialArticle {
  intro: string[];
  checklist: string[];
  conclusion: string;
}

export const DEEP_EDITORIAL_ARTICLES: DeepEditorialArticle[] = [
  {
    id: "art-1",
    slug: "perawatan-mesin-motor-kapasitas-besar",
    title: "Panduan Mendalam Perawatan Mesin Motor Sport & Big Bike: Pelumasan, Klep, dan Pendinginan",
    category: "Perawatan Mesin",
    readingTime: "8 mnt baca",
    publishedAt: "22 Des 2026",
    editorName: "Hendra Wijaya",
    coverImage: "/images/motocraft/part_oil.jpg",
    excerpt:
      "Mesin berputaran tinggi (12.000–16.000 rpm) bekerja pada tekanan termal ekstrem. Pelajari jadwal pelumasan berbasis viskositas pabrikan, pemeriksaan celah klep, dan cara mencegah keausan dini.",
    intro: [
      "Sepeda motor bermesin kapasitas menengah hingga besar (600 cc – 1.300 cc) menghasilkan densitas tenaga jauh di atas kendaraan harian. Pada kecepatan putar mesin 13.000 rpm, piston menempuh puluhan meter per detik sehingga lapisan film oli (oil film) menjadi satu-satunya penghalang antara gesekan logam terhadap logam.",
      "Kesalahan paling umum pemilik motor premium adalah menyamakan interval penggantian oli untuk semua model atau hanya berpatokan pada odometer, padahal oksidasi pelumas tetap berlangsung meski kendaraan jarang digunakan di iklim tropis dengan kelembapan tinggi.",
    ],
    sections: [
      {
        heading: "1. Memilih Viskositas & Standar JASO MA2 Sesuai Pabrikan",
        body: "Setiap arsitektur mesin membutuhkan viskositas yang dirancang khusus terhadap celah bearing (bearing clearance). Ducati V4 dan L-Twin umumnya mensyaratkan 15W-50 Full Synthetic, BMW Motorrad ShiftCam menggunakan 5W-40 API SN, sementara Kawasaki Inline-4 seri ZX umumnya memakai 10W-40 JASO MA2. Pastikan oli berlabel JASO MA2 agar kopling basah tidak mengalami slip akibat zat friction modifier.",
      },
      {
        heading: "2. Mengapa Filter Oli OEM & Crush Washer Tidak Boleh Diabaikan",
        body: "Filter oli bukan sekadar penyaring kotoran—di dalamnya terdapat katup anti-drainback dan katup bypass bertekanan terkalibrasi. Menggunakan filter dengan nilai tekanan bypass yang tidak sesuai dapat membuat mesin kekurangan oli sesaat saat cold start. Ganti pula ring gasket (crush washer) baut pembuangan oli setiap kali servis dan kencangkan dengan kunci torsi.",
      },
      {
        heading: "3. Pemeriksaan Celah Klep (Valve Clearance / Desmo Service)",
        body: "Panas ruang bakar secara bertahap mengubah jarak main klep dan rocker arm. Klep yang terlalu rapat mengurangi kompresi, memicu panas berlebih pada katup buang, dan menyebabkan mesin sulit menyala saat panas. Ikuti jadwal pemeriksaan pabrikan (misalnya 24.000 km pada Ducati V4/Kawasaki ZX-10R atau 30.000 km pada BMW ShiftCam) dan dokumentasikan hasil pengukuran shim di Digital Service Passport.",
      },
      {
        heading: "4. Kesehatan Sistem Pendinginan & Radiator",
        body: "Mesin big bike di lalu lintas padat kota dengan cepat mencapai 100–106 °C. Gunakan cairan pendingin bebas silikat/fosfat sesuai rekomendasi pabrikan, periksa kebersihan kisi radiator dari serpihan jalan, dan pastikan kipas radiator aktif tepat pada ambang suhu operasional.",
      },
    ],
    checklist: [
      "Periksa level oli pada kaca pengintip (sight glass) dalam posisi motor tegak lurus 3–5 menit setelah mesin dimatikan.",
      "Ganti oli & filter oli berdasarkan batas kilometer atau batas waktu (6–12 bulan), mana yang tercapai lebih dulu.",
      "Catat setiap perubahan suara mekanis mesin (ketukan rantai keteng/tensioner) sejak gejala awal.",
      "Cek ketinggian reservoir coolant hanya saat mesin dalam keadaan benar-benar dingin.",
    ],
    safetyNote:
      "Jangan pernah membuka tutup radiator saat mesin masih panas karena cairan bertekanan tinggi dapat menyembur dan menyebabkan luka bakar serius. Selalu verifikasi nilai torsi drain plug sesuai buku manual model & tahun motor Anda.",
    conclusion:
      "Perawatan mesin yang presisi tidak bergantung pada produk termahal semata, melainkan kesesuaian spesifikasi viskositas, kedisiplinan jadwal servis berbasis kilometer/waktu, dan pengukuran celah mekanis yang terdokumentasi dengan rapi.",
  },
  {
    id: "art-2",
    slug: "perawatan-sistem-pengereman-presisi",
    title: "Perawatan Sistem Pengereman Presisi: Kampas Rem, Cakram, dan Minyak Rem DOT 4",
    category: "Sistem Rem",
    readingTime: "7 mnt baca",
    publishedAt: "19 Des 2026",
    editorName: "Arief Gunawan",
    coverImage: "/images/motocraft/part_brembo.jpg",
    excerpt:
      "Memahami cara kerja kaliper radial monobloc, sifat higroskopis minyak rem DOT 4, gejala vapor lock, serta batas ketebalan aman kampas dan piringan cakram.",
    intro: [
      "Pada motor berkapasitas besar, sistem pengereman harus menyerap energi kinetik ekstrem berulang kali tanpa kehilangan rasa tuas (brake feel). Penurunan performa rem jarang terjadi secara tiba-tiba—biasanya didahului tanda-tanda halus seperti tuas terasa lebih dalam, getaran ringan saat mengerem, atau respon awal yang melambat.",
      "Memahami interaksi antara master silinder, selang rem, cairan hidrolik, kaliper, kampas, dan piringan cakram membantu pemilik kendaraan mengenali waktu perawatan sebelum keselamatan berkendara terganggu.",
    ],
    sections: [
      {
        heading: "1. Sifat Higroskopis Minyak Rem & Risiko Vapor Lock",
        body: "Minyak rem berbasis glikol (DOT 4 & DOT 4 LV) secara alami menyerap uap air dari udara melalui pori mikro selang dan seal reservoir. Kenaikan kadar air sebesar 3% saja dapat menurunkan titik didih basah secara drastis. Saat pengereman intens di jalan menurun, air tersebut mendidih menjadi gelembung gas yang kompresibel sehingga tuas rem mendadak terasa kosong (spongy).",
      },
      {
        heading: "2. Memilih Kompon Kampas Rem: Organik, Sinter Jalan Raya, vs Racing",
        body: "Kampas rem sinter (sintered) standar OEM menawarkan daya gigit konsisten saat dingin maupun hujan. Kompon balap seperti Brembo Z04 memiliki koefisien friksi sangat tinggi pada suhu kerja tinggi, namun membutuhkan pemanasan awal dan berpotensi mempercepat keausan piringan bila digunakan harian tanpa perhatian khusus.",
      },
      {
        heading: "3. Kebersihan Piston Kaliper & Ketebalan Cakram",
        body: "Debu kampas rem yang menumpuk di sekitar seal piston membuat piston lambat kembali setelah tuas dilepas, menyebabkan gesekan berlebih (brake drag) dan panas tidak merata yang dapat melengkungkan piringan (rotor warping). Bersihkan area kaliper menggunakan cairan khusus brake cleaner non-residu saat penggantian kampas, dan ukur ketebalan cakram memakai mikrometer dibandingkan angka batas minimum (MIN TH) yang tertera di carrier rotor.",
      },
    ],
    checklist: [
      "Periksa ketebalan material kampas rem secara visual; segera ganti bila tersisa mendekati 2,0 mm.",
      "Kuras dan lakukan bleeding minyak rem setiap 12–24 bulan (atau lebih cepat untuk penggunaan sirkuit).",
      "Periksa apakah terdapat rembesan minyak pada sambungan banjo bolt atau seal master silinder.",
      "Pastikan baut mounting kaliper radial selalu dikencangkan memakai kunci torsi sesuai spesifikasi pabrik.",
    ],
    safetyNote:
      "Sistem pengereman adalah komponen keselamatan kritis. Apabila tuas rem terasa blong, bergetar keras, atau terdengar gesekan logam, segera hentikan pemakaian motor dan jadwalkan inspeksi fisik oleh teknisi tersertifikasi.",
    conclusion:
      "Pengereman yang responsif dan konsisten lahir dari cairan hidrolik segar, piston kaliper yang bersih, kampas sesuai peruntukan, serta pemeriksaan torsi dan ketebalan cakram secara berkala.",
  },
  {
    id: "art-3",
    slug: "perawatan-suspensi-dan-setup-sag",
    title: "Perawatan Suspensi Motor Premium: Fork Seal, Oli Suspensi, dan Kalibrasi Sag",
    category: "Suspensi",
    readingTime: "7 mnt baca",
    publishedAt: "16 Des 2026",
    editorName: "Dimas Saputra",
    coverImage: "/images/motocraft/part_shock.jpg",
    excerpt:
      "Suspensi tidak hanya soal kenyamanan—ia menentukan traksi ban ke aspal. Pelajari penyebab kebocoran seal shock, degradasi oli fork, dan dasar penyetelan sag.",
    intro: [
      "Banyak pengendara rutin mengganti oli mesin, namun melupakan oli di dalam tabung fork depan dan peredam kejut belakang. Padahal oli suspensi mengalami gaya geser (shear) jutaan kali yang secara bertahap menurunkan viskositas dan kemampuan redaman (damping), membuat motor terasa memantul atau kehilangan kestabilan saat menikung.",
      "Selain itu, debu jalanan dan serangga kering yang menempel di as tabung dalam (inner tube) perlahan menggores bibir dust seal dan oil seal sehingga menimbulkan rembesan oli.",
    ],
    sections: [
      {
        heading: "1. Mengapa Oli Fork & Shock Perlu Diservis Berkala",
        body: "Kotoran mikroskopis dari gesekan bushing dan pegas mengontaminasi oli suspensi, menyumbat saluran shim stack yang mengatur rebound dan kompresi. Pada motor sport dan touring, penggantian oli fork dianjurkan setiap 15.000–20.000 km atau setiap 2 tahun agar karakter redaman kembali akurat.",
      },
      {
        heading: "2. Mengenali Gejala Seal Shock Bocor Sejak Dini",
        body: "Cincin oli tipis yang menempel berulang di as shock depan adalah sinyal awal keausan oil seal. Bila dibiarkan, oli dapat menetes turun ke kaliper dan piringan rem depan, yang sangat berbahaya karena merusak daya gesek kampas rem.",
      },
      {
        heading: "3. Dasar Penyetelan Static Sag & Rider Sag",
        body: "Preload mengatur posisi kerja suspensi agar pegas memiliki ruang kompresi dan ekstensi yang ideal sesuai bobot pengendara lengkap dengan perlengkapan berkendara (helm, jaket, sepatu, dan bagasi). Untuk jalan raya, rider sag umumnya berada di kisaran 30–35 mm di depan dan 28–32 mm di belakang—disesuaikan dengan karakter masing-masing motor.",
      },
    ],
    checklist: [
      "Bersihkan as tabung shock depan menggunakan kain microfiber lembut setelah melintasi jalan basah atau berdebu.",
      "Periksa apakah terdapat rembesan oli pada fork seal dan batang shock belakang sebelum berkendara.",
      "Catat posisi klik kompresi dan rebound standar pabrikan sebelum melakukan penyesuaian.",
      "Lakukan penyetelan ulang preload apabila sering membawa penumpang atau boks touring penuh.",
    ],
    safetyNote:
      "Jangan menunda penggantian fork seal yang bocor. Oli suspensi yang mengenai kampas rem tidak cukup hanya dilap—kampas yang terkontaminasi oli wajib diganti demi keselamatan.",
    conclusion:
      "Suspensi yang sehat menjaga bidang kontak ban menempel optimal di jalan bergelombang maupun saat pengereman keras, sekaligus meningkatkan rasa percaya diri pengendara.",
  },
  {
    id: "art-4",
    slug: "sistem-kelistrikan-dan-perawatan-aki",
    title: "Sistem Kelistrikan Modern & Perawatan Aki: Mencegah Drop Tegangan dan Gangguan ECU",
    category: "Kelistrikan & Aki",
    readingTime: "6 mnt baca",
    publishedAt: "13 Des 2026",
    editorName: "Rizky Al-Habsyi",
    coverImage: "/images/motocraft/bmw_s1000rr.jpg",
    excerpt:
      "Motor modern mengandalkan IMU 6-axis, ABS cornering, ride-by-wire, dan panel TFT. Pelajari cara merawat aki AGM/Lithium dan memeriksa sistem pengisian stator serta kiprok.",
    intro: [
      "Pada motor premium generasi terbaru, aki bukan hanya bertugas memutar motor starter. Tegangan listrik yang stabil menjadi fondasi kerja ECU, modul ABS cornering, IMU, quickshifter, hingga suspensi semi-aktif elektronik. Sedikit saja penurunan tegangan saat starter dapat memicu kode error palsu di dasbor.",
      "Karena banyak big bike hanya dikendarai saat akhir pekan, beban parasitik (alarm, immobilizer, jam digital) perlahan menguras kapasitas aki jika tidak dikelola dengan benar.",
    ],
    sections: [
      {
        heading: "1. Perbedaan Aki AGM vs Lithium-Ion (LiFePO4)",
        body: "Aki AGM (Absorbent Glass Mat) tahan getaran dan ekonomis, sedangkan aki LiFePO4 jauh lebih ringan dan memiliki tingkat self-discharge rendah. Namun, aki Lithium memerlukan charger khusus tanpa mode desulfasi tegangan tinggi (>14,6 V) agar sel baterai tidak rusak.",
      },
      {
        heading: "2. Memeriksa Tegangan Istirahat & Sistem Pengisian",
        body: "Dalam kondisi mesin mati dan aki istirahat minimal 2 jam, tegangan sehat aki AGM berada di 12,6–12,8 V (di bawah 12,2 V menandakan perlu pengisian ulang). Saat mesin menyala pada 4.000 rpm, tegangan pengisian dari stator dan regulator/rectifier idealnya berada di kisaran 13,8–14,5 V.",
      },
      {
        heading: "3. Risiko Pemasangan Aksesori Kelistrikan Sembarangan",
        body: "Menyadap kabel lampu tambahan, GPS, atau kamera dashcam langsung dari jalur sensor CAN-bus tanpa relay dan sekering terpisah dapat menyebabkan interferensi komunikasi ECU dan mempercepat pengurasan aki.",
      },
    ],
    checklist: [
      "Gunakan smart battery tender/maintainer bila motor tidak dipakai lebih dari 10–14 hari.",
      "Pastikan terminal aki bersih dari oksidasi putih dan baut terminal terpasang kencang.",
      "Ukur tegangan pengisian setiap servis berkala untuk mendeteksi pelemahan stator atau kiprok lebih awal.",
      "Pasang aksesori kelistrikan hanya melalui jalur auxiliary resmi pabrikan atau relay bersekering.",
    ],
    safetyNote:
      "Bila tercium bau kabel terbakar, sekering putus berulang, atau indikator tegangan melebihi 15 V, segera matikan kunci kontak dan jangan paksakan berkendara untuk mencegah kerusakan ECU.",
    conclusion:
      "Aki yang terawat dengan smart charger dan instalasi kelistrikan yang rapi melindungi seluruh ekosistem elektronik canggih pada motor modern Anda.",
  },
  {
    id: "art-5",
    slug: "perawatan-rantai-dan-drivetrain",
    title: "Perawatan Rantai O-Ring/X-Ring & Drivetrain: Pembersihan, Pelumasan, dan Ketegangan",
    category: "Rantai & Drivetrain",
    readingTime: "6 mnt baca",
    publishedAt: "10 Des 2026",
    editorName: "Fajar Daeng Pratama",
    coverImage: "/images/motocraft/part_chain.jpg",
    excerpt:
      "Rantai penggerak menyalurkan torsi lebih dari 100 Nm ke roda belakang. Pelajari cara membersihkan tanpa merusak seal karet serta memeriksa tight spot dan keausan gir.",
    intro: [
      "Rantai dan sprocket (gir depan-belakang) bekerja di lingkungan terbuka yang terus-menerus terpapar air hujan, pasir halus, dan gaya tarik ekstrem saat akselerasi. Kurangnya pelumasan tidak hanya memicu bunyi berisik, tetapi juga menyebabkan keausan tidak merata yang merusak bearing output transmisi.",
      "Mengetahui cara merawat rantai ber-seal X-Ring maupun O-Ring dengan benar dapat memperpanjang usia pakai drivetrain hingga dua kali lipat.",
    ],
    sections: [
      {
        heading: "1. Pembersihan Aman Tanpa Merusak Seal Karet",
        body: "Di dalam setiap pin rantai modern tersimpan pelumas pabrik yang disegel karet O-Ring/X-Ring. Hindari penggunaan bensin, tiner, atau sikat kawat besi karena akan membuat karet melar dan getas. Gunakan cairan chain cleaner khusus seal-safe dan sikat nilon lembut.",
      },
      {
        heading: "2. Waktu Terbaik Melumasi Rantai",
        body: "Aplikasikan chain lube pada sisi bagian dalam rantai saat rantai masih hangat setelah perjalanan (mesin mati), lalu diamkan minimal 15–30 menit sebelum digunakan kembali agar pelumas meresap dan tidak terlempar ke dinding ban belakang.",
      },
      {
        heading: "3. Memeriksa Ketegangan (Chain Slack) & Tight Spot",
        body: "Putar roda belakang perlahan untuk mencari titik rantai paling kencang (tight spot), lalu ukur jarak main vertikal di bagian tengah sesuai stiker spesifikasi model motor. Rantai yang terlalu kencang saat suspensi terkompresi dapat membebani bearing as gir depan secara ekstrem.",
      },
    ],
    checklist: [
      "Bersihkan dan lumasi rantai setiap 500–800 km atau segera setelah berkendara menembus hujan deras.",
      "Periksa profil gigi sprocket—gigi yang meruncing seperti sirip hiu menandakan satu set rantai & gir harus diganti bersamaan.",
      "Pastikan kelurusan (alignment) roda belakang kiri-kanan presisi setelah menyetel ketegangan rantai.",
      "Gunakan rivet master link (bukan clip-type) untuk motor di atas 500 cc.",
    ],
    safetyNote:
      "Dilarang keras membersihkan atau melumasi rantai dalam kondisi mesin menyala dan gigi masuk di atas paddock stand—risiko cedera jari sangat fatal.",
    conclusion:
      "Drivetrain yang bersih, terlumasi, dan memiliki ketegangan tepat menghasilkan perpindahan tenaga halus, suara senyap, serta melindungi komponen transmisi.",
  },
  {
    id: "art-6",
    slug: "pemilihan-sparepart-oem-vs-aftermarket",
    title: "Memilih Spare Part OEM vs Aftermarket: Kapan Wajib Asli Pabrikan dan Kapan Upgrade Masuk Akal",
    category: "Katalog & Fitment",
    readingTime: "7 mnt baca",
    publishedAt: "07 Des 2026",
    editorName: "Arief Gunawan",
    coverImage: "/images/motocraft/part_oilfilter.jpg",
    excerpt:
      "Panduan objektif membedakan suku cadang Genuine OEM, aftermarket berkualitas OEM-equivalent, dan komponen performa tanpa terjebak produk palsu atau tidak kompatibel.",
    intro: [
      "Pemilik motor premium kerap dihadapkan pada pilihan antara suku cadang Genuine OEM dari pabrikan motor atau komponen aftermarket dari produsen spesialis. Keduanya memiliki peran masing-masing asalkan dipilih berdasarkan fungsi teknis, bukan sekadar tampilan atau harga murah.",
      "Prinsip utama di bengkel spesialis adalah memastikan setiap komponen memiliki kecocokan fitment yang terverifikasi untuk model, varian, dan tahun produksi motor.",
    ],
    sections: [
      {
        heading: "1. Komponen yang Sangat Disarankan Tetap Genuine OEM",
        body: "Gasket internal mesin, oil seal mesin, sensor elektronik (O2, crank position, speed sensor), bearing khusus, serta filter oli pabrikan dirancang mengikuti toleransi presisi mesin tersebut. Memilih OEM pada area internal menjaga keandalan jangka panjang dan keutuhan garansi.",
      },
      {
        heading: "2. Kapan Aftermarket Spesialis Menjadi Peningkatan Nyata",
        body: "Banyak pabrikan motor sendiri menggandeng pemasok spesialis ternama seperti Brembo (rem), Ohlins (suspensi), Akrapovic/Termignoni (knalpot), Pirelli/Michelin (ban), dan D.I.D (rantai). Meng-upgrade ke lini performa dari merek resmi yang memiliki data fitment valid dapat meningkatkan kendali, bobot, dan ergonomi.",
      },
      {
        heading: "3. Menghindari Jebakan Kompatibilitas 'Universal'",
        body: "Label 'universal' sering mengabaikan perbedaan pitch baut kaliper (100 mm vs 108 mm), diameter tabung shock (41 mm vs 43 mm), sudut sensor quickshifter, dan kebutuhan kalibrasi ECU. Selalu verifikasi nomor part (SKU) dan catatan instalasi sebelum membeli.",
      },
    ],
    checklist: [
      "Periksa kesesuaian SKU dengan model, varian (misal Standard vs Factory/S), dan tahun produksi.",
      "Pastikan kemasan asli dari distributor resmi dan hindari harga yang jauh tidak wajar dari pasaran.",
      "Tanyakan apakah komponen memerlukan bracket adaptor tambahan atau kalibrasi ECU.",
      "Simpan catatan SKU yang terpasang di Digital Service Passport untuk referensi perawatan berikutnya.",
    ],
    safetyNote:
      "Hindari komponen tiruan (replika) terutama pada master rem, kaliper, piringan cakram, velg, dan tuas rem karena kegagalan material pada kecepatan tinggi berakibat fatal.",
    conclusion:
      "Kombinasi cerdas antara keandalan komponen internal Genuine OEM dan upgrade aftermarket tersertifikasi memberikan keseimbangan terbaik antara performa, durabilitas, dan nilai jual kembali.",
  },
  {
    id: "art-7",
    slug: "modifikasi-kendaraan-yang-aman-dan-terukur",
    title: "Modifikasi Motor Premium yang Aman & Terukur: Ergonomi, Pengereman, hingga Exhaust",
    category: "Modifikasi Aman",
    readingTime: "7 mnt baca",
    publishedAt: "04 Des 2026",
    editorName: "Hendra Wijaya",
    coverImage: "/images/motocraft/part_exhaust.jpg",
    excerpt:
      "Urutan prioritas modifikasi yang benar: mulai dari ban, rem, suspensi, ergonomi rearset & handlebar, hingga exhaust system tanpa mengorbankan reliabilitas mesin.",
    intro: [
      "Memodifikasi motor sport, naked, maupun adventure seharusnya membuat kendaraan lebih menyatu dengan pengendara—lebih stabil, lebih terkendali, dan lebih nyaman—bukan sekadar menambah kebisingan atau menurunkan keandalan mesin.",
      "Pendekatan rekayasa yang benar menempatkan keselamatan dan kendali sebagai fondasi sebelum mengejar kenaikan tenaga puncak.",
    ],
    sections: [
      {
        heading: "1. Prioritas Pertama: Ban, Rem, dan Suspensi",
        body: "Tenaga tambahan tidak berguna bila ban tidak mampu mencengkeram aspal atau rem cepat mengalami fade. Upgrade kampas rem sinter berkualitas, selang rem braided, serta pegas suspensi sesuai bobot badan memberikan dampak rasa berkendara paling signifikan.",
      },
      {
        heading: "2. Ergonomi: Rearset Adjustable & Tuas Rem/Kopling",
        body: "Posisi pijakan kaki (rearset) yang dapat disetel menyesuaikan panjang kaki dan postur pengendara, mencegah kelelahan pergelangan kaki serta memberi sudut rebah (ground clearance) optimal. Pastikan jarak main tuas rem (free play) selalu terukur agar piston master tidak terkunci saat panas.",
      },
      {
        heading: "3. Exhaust System & Manajemen Campuran Bahan Bakar (AFR)",
        body: "Slip-on muffler umumnya tidak mengubah tekanan balik secara ekstrem, namun pemasangan full system tanpa katalisator mengubah aliran udara masuk-keluar secara signifikan. Tanpa penyesuaian pemetaan bahan bakar (ECU remap/up-map resmi pabrikan), mesin berisiko berjalan terlalu kering (lean) dan panas berlebih.",
      },
    ],
    checklist: [
      "Pastikan setiap aksesori modifikasi tidak mengurangi jarak belok setang atau menjepit kabel/selang rem.",
      "Gunakan proteksi terukur seperti frame slider model 2-titik mounting dan engine case cover GB Racing/OEM.",
      "Patuhi regulasi kebisingan dan kelengkapan jalan raya (spion, lampu sein, pelat nomor).",
      "Lakukan uji jalan dan pengecekan ulang torsi baut setelah 200 km pertama pasca pemasangan.",
    ],
    safetyNote:
      "Jangan pernah menonaktifkan sistem keselamatan standar (ABS, kontrol traksi, atau sensor standar samping) untuk pemakaian jalan raya umum.",
    conclusion:
      "Modifikasi terbaik adalah modifikasi yang menghormati batas rekayasa pabrik, dipasang dengan kunci torsi terkalibrasi, dan tervalidasi melalui inspeksi QA.",
  },
  {
    id: "art-8",
    slug: "pemeriksaan-kendaraan-sebelum-touring",
    title: "Checklist Pemeriksaan Motor Premium Sebelum Perjalanan Jauh (Touring H-7 & H-0)",
    category: "Touring",
    readingTime: "6 mnt baca",
    publishedAt: "01 Des 2026",
    editorName: "Dimas Saputra",
    coverImage: "/images/motocraft/ducati_multistrada.jpg",
    excerpt:
      "Mengapa inspeksi touring ideal dilakukan minimal H-7, bagaimana mengecek ban, beban bagasi, cairan, hingga kelengkapan darurat agar perjalanan aman tanpa kendala.",
    intro: [
      "Perjalanan jarak jauh melintasi rute pegunungan, jalan raya antar-kota, dan perubahan cuaca mendadak menuntut kesiapan mekanis penuh. Melakukan servis mendadak H-1 sebelum berangkat justru berisiko bila ditemukan komponen aus yang memerlukan waktu pemesanan spare part.",
      "Dengan jadwal inspeksi H-7 dan pemeriksaan visual cepat H-0, Anda dapat berkendara dengan fokus penuh pada rute dan keselamatan.",
    ],
    sections: [
      {
        heading: "1. Inspeksi Menyeluruh H-7 di Bengkel Spesialis",
        body: "Periksa sisa ketebalan ban (pastikan cukup untuk total jarak pergi-pulang), kondisi kampas rem depan-belakang, level semua cairan (oli, coolant, minyak rem), ketegangan rantai/oli gardan shaft drive, kondisi aki, dan pemindaian kode error ECU bila tersedia.",
      },
      {
        heading: "2. Pengaturan Beban Bagasi & Preload Suspensi",
        body: "Distribusikan bobot pannier kiri-kanan secara simetris dan tempatkan barang terberat serendah mungkin mendekati pusat gravitasi. Naikkan preload shock belakang serta sesuaikan tekanan ban belakang sesuai tabel muatan penuh pada buku manual.",
      },
      {
        heading: "3. Pemeriksaan Cepat 5 Menit Sebelum Start (T-CLOCS)",
        body: "Lakukan rutinitas singkat sebelum berangkat: Tires (tekanan dingin & paku), Controls (tuas rem/kopling/gas), Lights (lampu utama, rem, sein), Oil & Fluids (bebas tetesan), Chassis (rantai & baut aksesori), dan Stands (standar samping kembali rapat).",
      },
    ],
    checklist: [
      "Jadwalkan servis & reservasi part minimal 7 hari sebelum tanggal keberangkatan.",
      "Bawa tire repair kit tubeless, pompa portabel elektrik, sarung tangan cadangan, dan jas hujan berkualitas.",
      "Rencanakan jeda istirahat setiap 90–120 menit untuk hidrasi dan mencegah kelelahan reaksi.",
      "Simpan salinan Digital Service Passport (tersedia offline di PWA Jati Motor Atelier) untuk referensi cepat di perjalanan.",
    ],
    safetyNote:
      "Hindari memasang ban baru atau kampas rem baru tepat di pagi hari keberangkatan tanpa masa adaptasi (scrub-in / bedding-in) minimal 100 km secara bertahap.",
    conclusion:
      "Persiapan touring yang terencana H-7 mengubah potensi masalah mekanis di tengah jalan menjadi perjalanan yang aman, nyaman, dan berkesan.",
  },
  {
    id: "art-9",
    slug: "perawatan-ban-dan-berkendara-hujan",
    title: "Perawatan Ban Supersport & Teknik Pengereman Aman Saat Hujan di Jalan Tropis",
    category: "Ban & Keselamatan",
    readingTime: "6 mnt baca",
    publishedAt: "26 Nov 2026",
    editorName: "Arief Gunawan",
    coverImage: "/images/motocraft/part_tire.jpg",
    excerpt:
      "Membaca kode DOT ban, batas TWI, tekanan dingin ideal, serta penyesuaian riding mode dan jarak pengereman saat hujan deras.",
    intro: [
      "Seluruh tenaga 150–215 tenaga kuda dan kecanggihan rem motor Anda bertumpu pada dua bidang kontak karet ban yang luasnya masing-masing hanya seukuran kartu pos. Memahami kondisi karet ban serta perilaku traksi di permukaan basah adalah kunci keselamatan utama di iklim tropis.",
      "Suhu aspal yang turun tiba-tiba dan lapisan minyak jalanan pada 15 menit pertama hujan menciptakan kondisi permukaan paling licin sepanjang berkendara.",
    ],
    sections: [
      {
        heading: "1. Membaca Kode Produksi DOT & Indikator Keausan (TWI)",
        body: "Empat angka pada sidewall ban (misalnya 2425 berarti minggu ke-24 tahun 2025) menunjukkan usia karet. Ban yang sudah mengeras atau muncul retak mikro pada alur tapak kehilangan daya cengkeram basah meskipun alurnya masih terlihat tebal. Ganti ban sebelum tapak menyentuh tonjolan Tread Wear Indicator (TWI).",
      },
      {
        heading: "2. Pengukuran Tekanan Ban Saat Dingin",
        body: "Tekanan terlalu rendah membuat dinding ban panas berlebih dan kemudi terasa berat; tekanan terlalu tinggi memperkecil bidang kontak dan mengurangi daya redam ban. Ukur tekanan saat ban belum digunakan lebih dari 2 km dengan alat pengukur terkalibrasi.",
      },
      {
        heading: "3. Adaptasi Berkendara Saat Hujan",
        body: "Aktifkan Riding Mode Rain/Wet bila tersedia untuk menghaluskan bukaan throttle dan menaikkan sensitivitas kontrol traksi. Gandakan jarak aman dengan kendaraan di depan, hindari cat marka jalan dan sambungan jembatan besi saat miring, serta tekan rem secara progresif.",
      },
    ],
    checklist: [
      "Periksa tekanan ban dingin minimal seminggu sekali.",
      "Inspeksi permukaan tapak terhadap serpihan logam, kaca, atau benjolan dinding ban.",
      "Pastikan ban yang diganti melalui proses balancing dinamis di bengkel spesialis.",
      "Keringkan piringan rem dengan pengereman ringan setelah melewati genangan air.",
    ],
    safetyNote:
      "Ban hypersport semi-slick memiliki alur pembuangan air yang sangat terbatas—kurangi kecepatan secara signifikan saat hujan deras untuk menghindari aquaplaning.",
    conclusion:
      "Kesadaran terhadap usia ban, tekanan dingin yang akurat, dan gaya berkendara progresif di jalan basah merupakan investasi keselamatan paling efektif bagi setiap rider.",
  },
  {
    id: "art-10",
    slug: "panduan-perawatan-berdasarkan-kapasitas-mesin",
    title: "Panduan Perawatan Berdasarkan Jenis & Kapasitas Mesin: 250–450 cc, 600–950 cc, hingga 1.000+ cc",
    category: "Panduan Kapasitas Mesin",
    readingTime: "8 mnt baca",
    publishedAt: "21 Nov 2026",
    editorName: "Hendra Wijaya",
    coverImage: "/images/motocraft/aprilia_rs660.jpg",
    excerpt:
      "Tidak ada satu jadwal perawatan universal untuk semua motor. Bandingkan karakter beban termal, interval servis, dan komponen fokus pada tiga kelas kapasitas mesin.",
    intro: [
      "Setiap kelas kapasitas mesin memiliki arsitektur, putaran operasional, bobot kendaraan, serta profil penggunaan yang berbeda. Menyamakan jadwal perawatan motor sport 400 cc, middleweight twin 660 cc, dan superbike V4 1.100 cc akan membuat sebagian komponen terabaikan atau diganti tidak tepat waktu.",
      "Panduan ini merangkum fokus teknis utama di masing-masing segmen agar Anda dapat menyusun rencana perawatan yang tepat bersama bengkel spesialis.",
    ],
    sections: [
      {
        heading: "1. Kelas Ringan & Menengah Awal (200–457 cc: RS 457, ZX-4RR, SR GT 200)",
        body: "Mesin kelas ini sering bekerja di RPM menengah hingga tinggi (terutama inline-4 400 cc yang mencapai 16.000 rpm). Fokus utama mencakup ketepatan interval ganti oli (3.000–6.000 km tergantung penggunaan), kondisi kopling, penyetelan rantai yang lebih rutin, dan kebersihan filter udara pada pemakaian urban padat.",
      },
      {
        heading: "2. Kelas Middleweight (600–955 cc: RS 660, ZX-6R, Z900, Monster, Panigale V2)",
        body: "Menjadi titik keseimbangan antara kelincahan harian dan performa touring/track. Perhatikan keseimbangan sinkronisasi throttle body, inspeksi minyak rem tahunan, perawatan suspensi depan setiap 15.000–20.000 km, serta pemantauan keausan ban belakang yang lebih cepat dibanding kelas di bawahnya.",
      },
      {
        heading: "3. Kelas Big Bike & Liter-Class (998–1.649 cc: Panigale V4, S 1000 RR, ZX-10R, RSV4, R 1250 GS)",
        body: "Torsi masif dan sistem elektronik berlapis menuntut disiplin tinggi: pemeriksaan celah klep/Desmo tepat waktu, penggantian oli final drive untuk motor shaft-drive (BMW seri R/K), inspeksi radiator dan sistem pendingin sebelum suhu ekstrem, pemindaian diagnostik sensor, serta verifikasi torsi kaki-kaki pada setiap servis besar.",
      },
    ],
    checklist: [
      "Selalu daftarkan model, varian, dan tahun produksi motor secara akurat di menu Garasi Saya.",
      "Ikuti pengingat servis otomatis berbasis interval kilometer atau waktu khusus model motor Anda.",
      "Lakukan inspeksi rem dan ban lebih sering pada motor di atas 900 cc karena bobot dan torsi yang lebih besar.",
      "Dokumentasikan setiap servis berkala agar riwayat teknis kendaraan tetap transparan dan bernilai tinggi.",
    ],
    safetyNote:
      "Angka interval dalam artikel ini bersifat edukatif umum; acuan final setiap pekerjaan di Jati Motor Atelier selalu merujuk pada Workshop Service Manual resmi sesuai nomor rangka dan tahun produksi kendaraan.",
    conclusion:
      "Perawatan berbasis jenis dan kapasitas mesin memastikan biaya perawatan lebih terukur, performa tetap mendekati kondisi keluar pabrik, dan keselamatan berkendara selalu terjaga.",
  },
];
