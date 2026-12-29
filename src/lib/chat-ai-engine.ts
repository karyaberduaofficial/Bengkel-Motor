import { getLiveCatalogProducts } from "@/lib/catalog-service";
import {
  getCachedIdempotentAiReply,
  setCachedIdempotentAiReply,
} from "@/lib/chat-bus";
import { INITIAL_DETAILING_SERVICES } from "@/data/detailing-services";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import { formatIdr, getAvailableStock } from "@/lib/format";
import type {
  ChatActionLink,
  ChatDetailingCard,
  ChatProductCard,
  ProductItem,
  UserAccount,
} from "@/lib/types";

export interface AiEngineInput {
  message: string;
  vehicleContext?: string;
  turnCount?: number;
  idempotencyKey?: string;
  seenProductIds?: string[];
  history?: { senderType: string; text: string }[];
  mechanic?: Pick<UserAccount, "id" | "fullName" | "specialtyMake" | "avatarUrl"> | null;
}

export interface AiEngineResult {
  reply: string;
  safetyWarning?: string;
  recommendationId?: string;
  recommendationTitle?: string;
  recommendationRationale?: string;
  oemProducts?: ChatProductCard[];
  aftermarketProducts?: ChatProductCard[];
  oemEmptyNote?: string;
  aftermarketEmptyNote?: string;
  detailingServices?: ChatDetailingCard[];
  actions?: ChatActionLink[];
  suggestHandover: boolean;
  autoForwardToMechanic?: boolean;
  recommendedTargetMake?: string;
  deduplicated?: boolean;
}

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function collapseRepeats(text: string): string {
  return text.replace(/(.)\1{1,}/g, "$1");
}

function compactKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function toProductCard(p: ProductItem): ChatProductCard {
  const firstFit = p.fitments[0];
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    brand: p.brand,
    category: p.category,
    subcategory: p.subcategory,
    type: p.type,
    price: p.price,
    availableStock: getAvailableStock(p),
    imageUrl: p.imageUrl,
    specSummary: p.specs[0] || p.description,
    compatibleSummary: firstFit
      ? `${firstFit.make} ${firstFit.model} (${firstFit.yearFrom}–${firstFit.yearTo})`
      : p.featuredForMake,
  };
}

function toDetailingCard(
  s: (typeof INITIAL_DETAILING_SERVICES)[number]
): ChatDetailingCard {
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    category: s.category,
    imageUrl: s.imageUrl,
    priceMin: s.priceMin,
    priceMax: s.priceMax,
    priceMode: s.priceMode,
    estimatedDuration: s.estimatedDuration,
    summary: s.highlights[0] || s.description,
  };
}

const SAFETY_CRITICAL_PATTERNS = [
  "rem blong",
  "blong",
  "rem tidak pakem",
  "rem gak pakem",
  "bocor bensin",
  "bensin bocor",
  "bahan bakar bocor",
  "bau bensin",
  "overheat",
  "mesin kepanasan",
  "asap keluar",
  "berasap",
  "bau gosong",
  "terbakar",
  "stang oleng",
  "kemudi oleng",
  "ban sobek",
  "ban benjol",
  "minyak rem bocor",
  "rembes oli di cakram",
  "bunyi mesin keras",
];

const CATEGORY_KEYWORDS: { terms: string[]; category: string; label: string }[] = [
  {
    terms: [
      "knalpot",
      "exhaust",
      "muffler",
      "silencer",
      "slip-on",
      "slip on",
      "full system",
      "akrapovic",
      "sc-project",
      "sc project",
      "termignoni",
      "yoshimura",
      "arrow",
      "leovince",
      "austin racing",
    ],
    category: "Exhaust System",
    label: "Exhaust System (Knalpot)",
  },
  {
    terms: ["rem", "kampas", "kaliper", "cakram", "disc", "rotor", "brembo", "brake", "master rem"],
    category: "Brake System",
    label: "Brake System (Pengereman)",
  },
  {
    terms: ["shock", "shockbreaker", "suspensi", "fork", "ohlins", "suspension", "per"],
    category: "Suspension",
    label: "Suspension & Shockbreaker",
  },
  {
    terms: ["stang", "setang", "handlebar", "clip-on", "damper", "steering", "kemudi", "tuas", "lever", "spion"],
    category: "Handlebar & Steering",
    label: "Handlebar, Tuas & Kemudi",
  },
  {
    terms: ["footstep", "rearset", "pijakan", "gilles", "bonamici", "babyface"],
    category: "Footstep & Rearset",
    label: "Footstep & Rearset",
  },
  {
    terms: ["fairing", "body", "bodywork", "winglet", "windshield", "windscreen", "carbon", "karbon"],
    category: "Body Kit & Fairing",
    label: "Bodywork & Fairing",
  },
  {
    terms: ["ban", "velg", "tire", "wheel", "pirelli", "michelin", "marchesini", "oz racing"],
    category: "Wheel & Tire",
    label: "Velg & Ban",
  },
  {
    terms: ["lampu", "led", "aki", "battery", "baterai", "kelistrikan", "yuasa", "busi", "ecu", "quickshifter", "upmap"],
    category: "Lighting & Electrical",
    label: "Kelistrikan, Lampu & ECU",
  },
  {
    terms: ["filter udara", "air filter", "intake", "bmc", "sprint filter", "k&n", "velocity stack"],
    category: "Air Filter & Intake",
    label: "Air Filter & Intake",
  },
  {
    terms: ["oli", "oil", "filter oli", "motul", "shell", "pelumas", "coolant", "radiator", "mesin"],
    category: "Engine, Oil & Filters",
    label: "Oli, Filter & Pendingin Mesin",
  },
  {
    terms: ["rantai", "sprocket", "gir", "chain", "did", "drivetrain"],
    category: "Chain & Sprocket",
    label: "Rantai & Sprocket",
  },
  {
    terms: ["slider", "guard", "pelindung", "radiator guard", "gb racing", "crash", "aksesoris"],
    category: "Protection Accessories",
    label: "Proteksi & Aksesoris",
  },
];

const DEFAULT_QUICK_REPLIES: ChatActionLink[] = [
  {
    label: "Knalpot Ninja ZX-4RR",
    actionType: "quick_reply",
    prompt: "Saya ingin mengganti knalpot Kawasaki Ninja ZX-4RR. Bagusnya pakai OEM atau aftermarket?",
  },
  {
    label: "Beda OEM vs Aftermarket",
    actionType: "quick_reply",
    prompt: "Apa perbedaan spare part OEM dan aftermarket?",
  },
  {
    label: "Layanan Detailing",
    actionType: "quick_reply",
    prompt: "Info layanan ceramic coating dan detailing motor",
  },
  { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
];

function detectExactVehicleModel(norm: string) {
  const normCompact = compactKey(norm);
  const sorted = [...VEHICLE_MODELS].sort((a, b) => b.model.length - a.model.length);
  for (const v of sorted) {
    const modelNorm = normalizeText(v.model);
    const modelComp = compactKey(v.model);
    const shortComp = modelComp.replace(/^ninja/, "");
    if (
      norm.includes(modelNorm) ||
      normCompact.includes(modelComp) ||
      (shortComp.length >= 4 && normCompact.includes(shortComp))
    ) {
      return v;
    }
  }
  return null;
}

function detectMakeInText(norm: string): string | null {
  for (const mk of ["Ducati", "BMW Motorrad", "Kawasaki", "Aprilia"]) {
    const short = mk === "BMW Motorrad" ? "bmw" : mk.toLowerCase();
    if (norm.includes(short)) return mk;
  }
  return null;
}

function detectCategoryInText(norm: string) {
  return CATEGORY_KEYWORDS.find((c) => c.terms.some((t) => norm.includes(t))) ?? null;
}

function detectYearInText(raw: string): number | null {
  const m = raw.match(/(?<![A-Za-z0-9\-])(201[5-9]|202[0-6])(?![A-Za-z0-9\-])/);
  return m ? Number(m[1]) : null;
}

function dedupeCards(cards: ChatProductCard[]): ChatProductCard[] {
  const seen = new Set<string>();
  const out: ChatProductCard[] = [];
  for (const c of cards) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    out.push(c);
  }
  return out;
}

function buildConsultativeExplanation(options: {
  category: string | null;
  categoryLabel: string;
  bikeHeading: string;
  contextInherited: boolean;
  oemCount: number;
  aftermarketCount: number;
  oemNames: string[];
  aftermarketBrands: string[];
}): { preCardText: string; rationaleText: string } {
  const {
    category,
    categoryLabel,
    bikeHeading,
    contextInherited,
    oemCount,
    aftermarketCount,
    oemNames,
    aftermarketBrands,
  } = options;
  const introPrefix = contextInherited
    ? `Mengacu pada kendaraan yang sedang kita bahas (**${bikeHeading}**), `
    : `Untuk **${bikeHeading}**, `;
  const brandList =
    aftermarketBrands.length > 0 ? aftermarketBrands.join(", ") : "merek aftermarket resmi";

  if (category === "Exhaust System") {
    return {
      preCardText: `${introPrefix}pilihan knalpot **Genuine OEM** dan **Aftermarket** memiliki karakteristik serta tujuan pemakaian yang berbeda:\n\n• **Knalpot Genuine OEM:** Lebih cocok apabila Anda ingin mempertahankan karakter mesin standar bawaan pabrik, menjaga kesesuaian emisi dan kebisingan untuk pemakaian harian, serta memasang langsung tanpa perubahan setelan bahan bakar atau ECU.\n• **Knalpot Aftermarket & Performa:** Menawarkan variasi desain sport, bobot lebih ringan (material titanium atau serat karbon), serta karakter suara yang lebih bertenaga. Namun, Anda perlu memperhatikan kecocokan dudukan pipa (*slip-on* hanya mengganti tabung belakang sehingga lebih praktis, sedangkan *full system* mengganti pipa dari leher mesin sehingga membutuhkan penyetelan AFR/remap ECU), penggunaan peredam (*dB-killer*), serta ketentuan kebisingan dan legalitas jalan raya.\n\nJika Anda mengutamakan kenyamanan dan keaslian standar harian, **OEM** dapat menjadi pilihan utama. Jika menginginkan modifikasi bobot dan karakter suara, **Aftermarket** dapat dipertimbangkan selama produk benar-benar kompatibel dengan **${bikeHeading}**. Berikut perbandingan produk aktual dari katalog kami:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n${
        oemCount > 0
          ? `• **Opsi Genuine OEM (${oemNames[0] || "OEM"}):** Mempertahankan spesifikasi pabrik 100% dan bebas kendala regulasi kebisingan harian.\n`
          : ""
      }${
        aftermarketCount > 0
          ? `• **Opsi Aftermarket (${brandList}):** Seluruh model di atas telah diverifikasi cocok dengan titik dudukan **${bikeHeading}**—Anda dapat membandingkan material (karbon, titanium, nichrom), kisaran harga, dan ketersediaan stok aktual.\n`
          : ""
      }• **Arahan Lanjutan:** Klik **"Detail / Reservasi"** pada kartu untuk melihat spesifikasi lengkap, jadwalkan pemasangan presisi di bengkel, atau lanjutkan pertanyaan agar mekanik kami juga dapat mengambil alih diskusi teknis jika diperlukan.`,
    };
  }

  if (category === "Brake System") {
    return {
      preCardText: `${introPrefix}sistem pengereman merupakan komponen keselamatan kritis sehingga pemilihan antara **Genuine OEM** dan **Aftermarket** sebaiknya menyesuaikan gaya berkendara Anda:\n\n• **Genuine OEM:** Dirancang seimbang untuk pemakaian harian maupun jalan basah—respon tuas halus, awet terhadap piringan cakram, dan minim decit saat dingin.\n• **Aftermarket & Performa (misalnya kompon *sintered* atau master rem radial):** Memberikan daya gigit awal lebih kuat dan stabil saat pengereman berulang pada suhu tinggi (*anti-fade*). Perlu diperhatikan bahwa kampas performa tinggi umumnya memiliki tingkat keausan cakram sedikit lebih cepat dibanding kompon standar.\n\nBerikut opsi **${categoryLabel}** yang terverifikasi kompatibel untuk **${bikeHeading}** dari database katalog kami:`,
      rationaleText: `**Alasan Pemilihan & Arahan Keselamatan:**\n• Pilih **OEM** untuk kenyamanan pengereman progresif harian; pilih **Aftermarket (${brandList})** jika menginginkan respon pengereman lebih tajam untuk touring cepat atau *track day*.\n• Setiap penggantian kampas rem sangat disarankan dibarengi pengecekan ketebalan cakram & titik didih minyak rem DOT 4 bersama mekanik kami.`,
    };
  }

  if (category === "Suspension") {
    return {
      preCardText: `${introPrefix}pemilihan komponen **Suspensi** menentukan kestabilan motor saat menikung, mengerem, maupun melewati permukaan jalan tidak rata:\n\n• **Genuine OEM:** Menjaga geometri pabrik, tinggi jok, dan kompatibilitas penuh dengan fitur suspensi standar kendaraan Anda.\n• **Aftermarket (seperti Ohlins, K-Tech, atau SKF):** Memberikan penyetelan redaman (*preload*, kompresi, dan *rebound* — kecepatan balik shock) yang dapat disesuaikan dengan bobot pengendara. Pemasangan wajib disertai pengukuran *sag* (jarak turun suspensi saat dinaiki) agar keseimbangan depan-belakang tetap aman.\n\nBerikut pilihan **OEM** dan **Aftermarket** terverifikasi untuk **${bikeHeading}**:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Untuk peremajaan berkala (seal & oli fork), **OEM** atau seal rendah friksi menjaga respon tabung tetap halus; untuk peningkatan kestabilan menikung, suspensi adjustable **Aftermarket** memberi kontrol jauh lebih presisi.\n• Klik kartu untuk mengecek stok atau sebutkan bobot pengendara agar kami bantu tentukan setelan pegas (*spring rate*).`,
    };
  }

  if (category === "Engine, Oil & Filters" || category === "Air Filter & Intake") {
    return {
      preCardText: `${introPrefix}pemilihan **${categoryLabel}** berdampak langsung pada suhu kerja mesin, kebersihan ruang bakar, dan keawetan komponen internal:\n\n• **Genuine OEM:** Mematuhi viskositas oli dan efisiensi penyaringan debu standar pabrikan—pilihan paling aman untuk penggunaan harian di kondisi lalu lintas dan debu jalanan Indonesia.\n• **Aftermarket & Performa:** Oli full-synthetic berbasis *ester* menjaga ketahanan lapisan pelumas pada putaran mesin tinggi, sementara filter udara *high-flow* meningkatkan aliran udara dan dapat dicuci ulang (untuk tipe balap sangat terbuka, tetap perhatikan kondisi berdebu dan keseimbangan campuran udara-bahan bakar).\n\nBerikut pilihan **OEM** dan **Aftermarket** terverifikasi untuk **${bikeHeading}**:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Gunakan **OEM** untuk perawatan berkala sesuai buku manual, atau **Aftermarket (${brandList})** apabila motor sering dipacu pada RPM tinggi dan cuaca panas.\n• Anda dapat mengunci stok dari kartu di atas lalu lanjut ke **Booking Servis Berkala**.`,
    };
  }

  if (category === "Chain & Sprocket") {
    return {
      preCardText: `${introPrefix}pemilihan **Rantai & Sprocket** memengaruhi kehalusan penyaluran tenaga serta keselamatan berkendara:\n\n• **Genuine OEM:** Menjaga rasio gir bawaan pabrik dan ketahanan pakai jangka panjang untuk harian maupun touring.\n• **Aftermarket (seperti D.I.D X-Ring / RK / Supersprox):** Mengurangi gesekan putaran berkat profil seal X-Ring yang menahan pelumas lebih lama. Apabila memilih konversi ukuran rantai lebih ramping (mis. pitch 520), perlu diperhatikan bahwa umur pakainya lebih singkat daripada 525 dan memerlukan penyetelan kekencangan rantai lebih rutin.\n\nBerikut pilihan **OEM** dan **Aftermarket** yang kompatibel untuk **${bikeHeading}**:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Pemasangan wajib memakai alat sambung *rivet link* terkalibrasi dan penyetelan jarak main rantai (*chain slack*) sesuai spesifikasi **${bikeHeading}**.\n• Klik **"Detail / Reservasi"** atau lanjutkan ke **Booking Pemasangan** di bengkel kami.`,
    };
  }

  return {
    preCardText: `${introPrefix}pemilihan antara komponen **Genuine OEM** dan **Aftermarket** pada kategori **${categoryLabel}** dapat disesuaikan dengan prioritas penggunaan Anda:\n\n• **Genuine OEM:** Menjamin kecocokan presisi 100% mengikuti standar bawaan pabrik tanpa ubahan tambahan, ideal untuk menjaga keaslian dan kenyamanan harian.\n• **Aftermarket & Modifikasi (${brandList}):** Memberikan pilihan material lebih ringan, ergonomi yang dapat diatur, atau peningkatan performa/tampilan selama seluruh dudukan dan kompatibilitas **${bikeHeading}** terverifikasi.\n\nBerikut perbandingan produk aktual dari katalog kami:`,
    rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Bandingkan harga, stok aktual, dan spesifikasi tiap kartu **Opsi 1 (OEM)** dan **Opsi 2 (Aftermarket)** di atas sesuai prioritas harian atau performa Anda.\n• Klik **"Detail / Reservasi"** untuk melihat detail lengkap & mengunci stok, atau lanjutkan konsultasi di ruang chat ini.`,
  };
}

function cacheAndReturn(idempotencyKey: string | undefined, result: AiEngineResult): AiEngineResult {
  if (idempotencyKey) {
    setCachedIdempotentAiReply(idempotencyKey, result as unknown as Record<string, unknown>);
  }
  return result;
}

/**
 * Shared server-side consultative AI Assistant engine.
 * Used BOTH by the integrated Mechanic-Account Live Chat backend (`POST /api/chat/messages`)
 * and by `/api/chat/ai` for direct API queries, ensuring single source of truth & zero drift.
 */
export function generateMotocraftAiReply(input: AiEngineInput): AiEngineResult {
  const { idempotencyKey, mechanic } = input;
  if (idempotencyKey) {
    const cached = getCachedIdempotentAiReply(idempotencyKey) as AiEngineResult | null;
    if (cached) {
      return { ...cached, deduplicated: true };
    }
  }

  const original = input.message.trim();
  const norm = normalizeText(original);
  const collapsed = collapseRepeats(norm);
  const history = input.history ?? [];
  const turn = input.turnCount ?? history.length;
  const seenIds = new Set(input.seenProductIds ?? []);

  const mechName = mechanic?.fullName || "Andi Kusnadi";
  const mechSpec = mechanic?.specialtyMake || "Big Bike";

  // Multi-turn context extraction strictly from customer messages (never polluted by system WO codes!)
  let exactBike = detectExactVehicleModel(norm);
  let detectedMake = exactBike?.make ?? detectMakeInText(norm);
  let detectedYear = detectYearInText(original);
  let contextInheritedFromHistory = false;

  const customerHistory = history.filter((h) => h.senderType === "customer");
  if (!exactBike) {
    for (let i = customerHistory.length - 1; i >= 0; i--) {
      const hRaw = customerHistory[i].text;
      const hNorm = normalizeText(hRaw);
      const hBike = detectExactVehicleModel(hNorm);
      if (hBike) {
        exactBike = hBike;
        detectedMake = hBike.make;
        contextInheritedFromHistory = true;
        if (!detectedYear) {
          detectedYear = detectYearInText(hRaw);
        }
        break;
      }
      if (!detectedMake) {
        const hMake = detectMakeInText(hNorm);
        if (hMake) {
          detectedMake = hMake;
          contextInheritedFromHistory = true;
        }
      }
    }
  }

  // 1. SAFETY-CRITICAL SYMPTOMS
  const hitSafety = SAFETY_CRITICAL_PATTERNS.find((kw) => norm.includes(kw));
  if (hitSafety) {
    return cacheAndReturn(idempotencyKey, {
      safetyWarning:
        "Peringatan Keselamatan Kritis: Demi keselamatan Anda, hentikan penggunaan kendaraan apabila kendala memengaruhi pengereman, kemudi, kebocoran bahan bakar, atau panas mesin berlebih. Asisten AI Mekanik tidak dapat memberikan diagnosis mekanis pasti tanpa pemeriksaan fisik langsung.",
      reply: `Terima kasih telah menyampaikan kondisi kendaraan Anda melalui kanal **${mechName} (Spesialis ${mechSpec})**.\n\n• **Langkah Aman Awal:** Hentikan pemakaian motor sementara, jangan memaksa berkendara jauh, dan kirimkan foto/video singkat area kendala melalui ikon klip kertas di bawah.\n• **Notifikasi Mekanik:** ${mechName} sudah menerima notifikasi prioritas atas pesan ini dan dapat mengambil alih percakapan secara langsung untuk arahan teknis dan penjadwalan inspeksi fisik.`,
      suggestHandover: true,
      autoForwardToMechanic: true,
      recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
      actions: [
        { label: "Booking Inspeksi Fisik", href: "/portal?tab=booking", actionType: "booking" },
      ],
    });
  }

  // 2. EXPLICIT REQUEST FOR DIRECT HUMAN MECHANIC TAKEOVER
  if (
    /\b(bicara langsung|balas langsung|mekanik asli|manusia|ambil alih|hubungi staf|minta staf|sambungkan ke mekanik|butuh mekanik langsung)\b/.test(
      norm
    )
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Baik, saya telah menandai percakapan ini sebagai permintaan **penanganan langsung oleh ${mechName} (Spesialis ${mechSpec})**.\n\n• Seluruh riwayat diskusi dan lampiran Anda sudah tersimpan rapi di akun **${mechName}** dan notifikasi prioritas telah dikirim ke dashboard mekanik.\n• Begitu **${mechName}** mengambil alih percakapan, balasan berikutnya akan ditandai jelas sebagai **Balasan Langsung Mekanik** dan asisten otomatis akan berhenti agar jawaban tidak ganda.`,
      suggestHandover: true,
      autoForwardToMechanic: true,
      recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
      actions: [
        { label: "Jadwalkan Servis", href: "/portal?tab=booking", actionType: "booking" },
      ],
    });
  }

  // 3. GREETINGS, SMALL TALK, GRATITUDE & FAREWELLS
  if (/\b(sampai jumpa|dadah|bye|selamat tinggal|pamit)\b/.test(norm)) {
    const farewells = [
      `Sampai jumpa kembali! Terima kasih telah berkonsultasi melalui kanal **${mechName}** di Jati Motor Atelier (MOTOCRAFT). Selalu utamakan keselamatan berkendara—kami siap membantu kapan pun motor Anda membutuhkan perawatan, spare part, atau detailing.`,
      `Baik, sampai bertemu lagi di Jati Motor Atelier (MOTOCRAFT)! Semoga perjalanan Anda aman dan nyaman selalu.`,
    ];
    return cacheAndReturn(idempotencyKey, {
      reply: farewells[turn % farewells.length],
      suggestHandover: false,
      actions: [
        { label: "Katalog Spare Part", href: "/katalog", actionType: "catalog" },
        { label: "Layanan Detailing", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  if (
    /\b(terima kasih|terimakasih|makasih|makasi|thank|thanks|thx|trims|trimakasih|tengkyu)\b/.test(
      collapsed
    ) &&
    norm.split(" ").length <= 7
  ) {
    const thanksReplies = [
      `Sama-sama! Senang bisa membantu Anda melalui kanal **${mechName}** di Jati Motor Atelier (MOTOCRAFT). Jika masih ada pertanyaan seputar perawatan, perbandingan OEM vs Aftermarket, atau jadwal servis, silakan langsung tulis di sini.`,
      `Dengan senang hati! Asisten AI Mekanik selalu siap membantu respons awal secara instan, dan **${mechName}** dapat bergabung langsung kapan pun dibutuhkan.`,
    ];
    return cacheAndReturn(idempotencyKey, {
      reply: thanksReplies[turn % thanksReplies.length],
      suggestHandover: false,
      actions: DEFAULT_QUICK_REPLIES,
    });
  }

  if (/\b(apa kabar|gimana kabar|kabar baik|how are you)\b/.test(norm)) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Kabar baik, terima kasih sudah menyapa! Anda sedang terhubung di ruang konsultasi **${mechName} (Spesialis ${mechSpec})** di Jati Motor Atelier (MOTOCRAFT). Ada keluhan motor, rencana servis, atau pencarian spare part yang bisa saya bantu hari ini?`,
      suggestHandover: false,
      actions: DEFAULT_QUICK_REPLIES,
    });
  }

  const isTimeGreeting = /\b(selamat|slmt|slamat)\s+(pagi|siang|sore|malam)\b/.test(norm);
  const isShortGreeting =
    /^(halo|helo|hlo|hai|hi|hey|hei|p|permisi|permis|assalamualaikum|salam|pagi|siang|sore|malam)(\s+(min|admin|kak|mas|bro|tim|motocraft|jati|mekanik|andi|dimas|rizky|fajar))?$/.test(
      collapsed
    ) ||
    (isTimeGreeting && norm.split(" ").length <= 5);

  if (isShortGreeting) {
    let timePrefix = "Halo!";
    if (norm.includes("pagi")) timePrefix = "Selamat pagi!";
    else if (norm.includes("siang")) timePrefix = "Selamat siang!";
    else if (norm.includes("sore")) timePrefix = "Selamat sore!";
    else if (norm.includes("malam")) timePrefix = "Selamat malam!";
    else if (norm.includes("permisi")) timePrefix = "Halo, silakan!";
    else if (norm.includes("assalamualaikum"))
      timePrefix = "Waalaikumsalam warahmatullahi wabarakatuh!";

    const greetingVariants = [
      `${timePrefix} Selamat datang di ruang konsultasi **${mechName} (Spesialis ${mechSpec})** — Jati Motor Atelier (MOTOCRAFT). Saya adalah Asisten AI Mekanik yang siap menjawab cepat pertanyaan Anda mengenai keluhan motor, servis berkala, modifikasi, layanan detailing, serta rekomendasi spare part **OEM maupun Aftermarket** dari katalog aktual kami.`,
      `${timePrefix} Terima kasih telah menghubungi kanal mekanik **${mechName}** di Jati Motor Atelier (MOTOCRAFT). Silakan sebutkan model motor dan keluhan atau komponen yang Anda cari—saya akan memberikan penjelasan teknis terlebih dahulu beserta pilihan katalog yang sesuai.`,
      `${timePrefix} Senang menyapa Anda di Jati Motor Atelier (MOTOCRAFT). Pilih topik cepat di bawah atau langsung ketik kebutuhan servis, spare part, maupun kendala kendaraan Anda; **${mechName}** juga dapat mengambil alih diskusi secara langsung kapan saja.`,
    ];

    return cacheAndReturn(idempotencyKey, {
      reply: greetingVariants[turn % greetingVariants.length],
      suggestHandover: false,
      actions: DEFAULT_QUICK_REPLIES,
    });
  }

  // 4. EDUCATIONAL OEM vs AFTERMARKET EXPLANATION
  const matchedCatCurrent = detectCategoryInText(norm);
  if (
    /\b(perbedaan|beda|banding|bandingkan|pilih mana|lebih bagus mana)\b/.test(norm) &&
    norm.includes("oem") &&
    norm.includes("aftermarket") &&
    !matchedCatCurrent
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply:
        "Berikut penjelasan ringkas dan seimbang mengenai perbedaan **Genuine OEM** dan **Aftermarket** di Jati Motor Atelier (MOTOCRAFT):\n\n• **Opsi 1 — Genuine OEM:** Komponen asli bawaan pabrikan motor (Ducati, BMW Motorrad, Kawasaki, Aprilia). Menjamin presisi pemasangan 100%, tingkat kebisingan & emisi sesuai standar jalan raya, serta ideal untuk menjaga keaslian dan garansi kendaraan.\n• **Opsi 2 — Aftermarket & Performa:** Komponen dari produsen spesialis resmi (seperti Akrapovic, Yoshimura, SC-Project, Arrow, LeoVince, Brembo, Ohlins, D.I.D, Sprint Filter). Dirancang untuk bobot lebih ringan, peningkatan daya pengereman/suspensi/aliran gas buang, atau tampilan sport—dengan syarat kecocokan model & tahun motor wajib terverifikasi.\n\nSebutkan model motor dan komponen yang Anda incar (mis. *\"Saya ingin mengganti knalpot Kawasaki Ninja ZX-4RR\"*), saya akan jelaskan pertimbangannya sekaligus menampilkan kartu **OEM** dan **Aftermarket** dari katalog kami!",
      suggestHandover: false,
      actions: [
        {
          label: "Contoh: Knalpot Ninja ZX-4RR",
          actionType: "quick_reply",
          prompt: "Saya ingin mengganti knalpot Kawasaki Ninja ZX-4RR. Bagusnya pakai OEM atau aftermarket?",
        },
        { label: "Buka Katalog Lengkap", href: "/katalog", actionType: "catalog" },
      ],
    });
  }

  // 5. DETAILING, WASH & TREATMENT QUERIES
  const isDetailingQuery =
    /\b(cuci|wash|detailing|coating|ceramic|ppf|paint protection|paint correction|poles|polishing|deep clean|deep cleaning|carbon treatment|engine detailing|treatment|salon motor|kilap)\b/.test(
      norm
    );

  if (isDetailingQuery) {
    const scored = INITIAL_DETAILING_SERVICES.map((svc) => {
      const hay = `${svc.name} ${svc.category} ${svc.description} ${svc.highlights.join(" ")}`.toLowerCase();
      let score = 0;
      if (norm.includes("cuci") || norm.includes("wash")) {
        if (svc.slug.includes("wash") || svc.slug.includes("deep")) score += 8;
      }
      if (norm.includes("ceramic") || norm.includes("coating")) {
        if (svc.slug.includes("ceramic")) score += 10;
      }
      if (norm.includes("ppf") || norm.includes("paint protection")) {
        if (svc.slug.includes("ppf")) score += 10;
      }
      if (norm.includes("paint correction") || norm.includes("baret") || norm.includes("swirl")) {
        if (svc.slug.includes("paint-correction")) score += 10;
      }
      if (norm.includes("poles") || norm.includes("polish")) {
        if (svc.slug.includes("polish") || svc.slug.includes("paint-correction")) score += 9;
      }
      if (norm.includes("carbon")) {
        if (svc.slug.includes("carbon")) score += 10;
      }
      if (norm.includes("engine") || norm.includes("mesin")) {
        if (svc.slug.includes("engine")) score += 10;
      }
      for (const tk of norm.split(" ").filter((t) => t.length >= 3)) {
        if (hay.includes(tk)) score += 2;
      }
      return { svc, score };
    }).sort((a, b) => b.score - a.score);

    const picks = scored.slice(0, 3).map((x) => x.svc);
    const cards = picks.map(toDetailingCard);
    const lead = picks[0];
    const leadPrice =
      lead.priceMode === "starting_from"
        ? `mulai dari ${formatIdr(lead.priceMin)}`
        : `${formatIdr(lead.priceMin)}–${formatIdr(lead.priceMax || lead.priceMin)}`;

    return cacheAndReturn(idempotencyKey, {
      reply: `Untuk perawatan tampilan dan perlindungan cat motor sport, **Detailing & Treatment Studio Jati Motor Atelier (MOTOCRAFT)** memiliki 4 spesialis khusus yang memisahkan area pengerjaan dari bay mekanikal agar bebas debu oli.\n\nPilihan paling sesuai untuk kebutuhan Anda adalah **${lead.name}** (${leadPrice}, estimasi ${lead.estimatedDuration}). Harga final selalu kami konfirmasi bersama Anda setelah inspeksi kondisi cat sebelum pengerjaan dimulai. Berikut layanan yang dapat langsung Anda tinjau atau booking dari chat ini:`,
      detailingServices: cards,
      suggestHandover: false,
      actions: [
        { label: "Buka Semua 11 Layanan Detailing", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  // 6. TECHNICAL SYMPTOM / MECHANICAL TROUBLESHOOTING BEFORE GENERIC PRODUCT FALLBACK
  const hasExplicitSymptom =
    /\b(keluhan|bergetar|bunyi|berisik|berdecit|susah hidup|susah starter|brebet|keras|rembes|oleng|keteng|kopling selip|mesin mati|rpm naik turun|check engine|lampu indikator)\b/.test(
      norm
    );

  if (hasExplicitSymptom) {
    const bikeMention = exactBike
      ? `${exactBike.make} ${exactBike.model}`
      : detectedMake || "motor Anda";

    const causesGuide =
      norm.includes("keteng") || norm.includes("berisik") || norm.includes("bunyi")
        ? "Untuk keluhan bunyi berisik/keteng yang Anda sampaikan, ada beberapa kemungkinan penyebab yang perlu diperiksa secara bertahap:\n1. **Tensioner rantai keteng (cam chain tensioner)** mulai melemah sehingga rantai sedikit kendur saat tekanan oli belum penuh ketika mesin dingin.\n2. **Viskositas atau volume oli mesin** sudah menurun/berkurang sehingga pelumasan bagian atas silinder terlambat.\n3. **Celah katup (*valve clearance*)** yang sudah mulai keluar dari toleransi pabrik."
        : norm.includes("starter") || norm.includes("hidup")
        ? "Untuk keluhan motor sulit dinyalakan, beberapa hal awal yang aman untuk diperiksa antara lain:\n1. **Tegangan aki (battery voltage)** saat tombol starter ditekan—pada big bike kompresi tinggi, tegangan di bawah 12,2V sering menyebabkan starter berat.\n2. **Sensor keselamatan** seperti *side-stand switch* (standar samping), *clutch switch*, dan *kill switch*.\n3. **Kondisi busi & pasokan bahan bakar** apabila motor lama tidak digunakan."
        : norm.includes("rembes") || norm.includes("keras") || norm.includes("shock")
        ? "Untuk keluhan pada suspensi atau kebocoran oli fork, penyebab tersering meliputi:\n1. **Oil seal dan dust seal fork** mengeras atau tergores debu halus sehingga oli merembes ke tabung bawah.\n2. **Volume atau kekentalan oli suspensi** sudah tidak seragam kiri-kanan.\n3. **Setelan preload/damping** belum sesuai bobot pengendara. *Pastikan tetesan oli tidak mengenai piringan rem depan.*"
        : "Untuk gejala yang Anda alami, pemeriksaan awal yang aman meliputi:\n1. Mencatat kapan gejala muncul (mesin dingin vs panas, kecepatan rendah vs pengereman, atau putaran RPM tertentu).\n2. Memeriksa level cairan utama (oli mesin, coolant, minyak rem) serta tekanan angin ban.\n3. Mengambil foto atau rekaman video singkat gejala lewat ikon klip kertas di bawah.";

    return cacheAndReturn(idempotencyKey, {
      reply: `Baik, saya pahami keluhan pada **${bikeMention}**.\n\n${causesGuide}\n\n*Catatan Transparansi:* Panduan awal ini diproses oleh **Asisten AI Mekanik** agar Anda segera memperoleh arahan aman tanpa menunggu lama. Kepastian diagnosis mekanis tetap memerlukan pemeriksaan fisik langsung oleh **${mechName} (Spesialis ${mechSpec})** yang telah menerima notifikasi pesan ini dan dapat mengambil alih percakapan kapan saja.`,
      suggestHandover: true,
      autoForwardToMechanic: false,
      recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
      actions: [
        { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: `Minta ${mechName.split(" ")[0]} Balas Langsung`,
          actionType: "quick_reply",
          prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
        },
      ],
    });
  }

  // 7. SPARE PART & MODIFICATION RECOMMENDATIONS — CONSULTATIVE EXPLANATION + OEM & AFTERMARKET CARDS + ANTI-DUPLICATE
  const wantsAlternatives =
    /\b(pilihan lain|opsi lain|alternatif|selain itu|model lain|merek lain|lainnya|ada lagi)\b/.test(
      norm
    );
  const wantsExplicitRepeat =
    /\b(tampilkan lagi|lihat lagi|tunjukkan lagi|ulang rekomendasi|kembali tampilkan)\b/.test(
      norm
    );

  let matchedCat = matchedCatCurrent;
  if (!matchedCat && wantsAlternatives) {
    for (let i = history.length - 1; i >= 0; i--) {
      const hCat = detectCategoryInText(normalizeText(history[i].text));
      if (hCat) {
        matchedCat = hCat;
        break;
      }
    }
  }

  const performanceUpgradeIntent =
    /\b(peningkatan performa|naik performa|upgrade performa|modifikasi|modif|ganti knalpot|ganti rem|ganti shock|rekomendasi|cari part|sparepart|spare part|suku cadang|harga|stok|beli)\b/.test(
      norm
    );

  const isProductIntent =
    Boolean(matchedCat) ||
    performanceUpgradeIntent ||
    (wantsAlternatives && Boolean(exactBike || detectedMake));

  if (isProductIntent) {
    const liveCatalog = getLiveCatalogProducts();
    let pool = liveCatalog;

    if (matchedCat) {
      pool = pool.filter((p) => p.category === matchedCat!.category);
    }

    if (exactBike) {
      const exactModelMatches = pool.filter((p) =>
        p.fitments.some(
          (f) =>
            f.make === exactBike!.make &&
            f.model.toLowerCase() === exactBike!.model.toLowerCase() &&
            (!detectedYear || (detectedYear >= f.yearFrom && detectedYear <= f.yearTo))
        )
      );

      if (exactModelMatches.length > 0) {
        pool = exactModelMatches;
      } else {
        return cacheAndReturn(idempotencyKey, {
          reply: `Saat ini belum ditemukan data produk terverifikasi di kategori **${
            matchedCat?.label || "tersebut"
          }** untuk **${exactBike.make} ${exactBike.model}${
            detectedYear ? ` (${detectedYear})` : ""
          }** pada katalog aktif kami. Demi akurasi dan keamanan pemasangan, saya tidak mengarang kompatibilitas atau menampilkan part untuk model lain.\n\nNotifikasi telah masuk ke **${mechName}** agar mekanik kami dapat membantu pengecekan nomor part resmi atau pengadaan khusus.`,
          suggestHandover: true,
          actions: [
            {
              label: `Cek Kompatibilitas ${exactBike.model}`,
              href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
              actionType: "checker",
            },
          ],
        });
      }
    } else if (detectedMake) {
      pool = pool.filter(
        (p) =>
          p.featuredForMake === detectedMake ||
          p.fitments.some((f) => f.make === detectedMake)
      );
    }

    const tokens = norm.split(" ").filter((t) => t.length >= 3);
    const scored = pool
      .map((p) => {
        const hay = `${p.name} ${p.brand} ${p.sku} ${p.subcategory} ${p.fitments
          .map((f) => `${f.make} ${f.model}`)
          .join(" ")}`.toLowerCase();
        let score = tokens.reduce((acc, tk) => (hay.includes(tk) ? acc + 3 : acc), 0);
        if (p.imageUrl && p.imageUrl.trim()) score += 8;
        if (getAvailableStock(p) > 0) score += 2;
        if (
          exactBike &&
          p.fitments.some((f) => f.model.toLowerCase() === exactBike!.model.toLowerCase())
        ) {
          score += 12;
        }
        return { p, score };
      })
      .sort((a, b) => b.score - a.score);

    const allOem = scored.filter((s) => s.p.type === "Genuine OEM").map((s) => s.p);
    const allAftermarket = scored
      .filter((s) => s.p.type === "Aftermarket" || s.p.type === "Modifikasi")
      .map((s) => s.p);

    const explicitBrandMention = pool.some(
      (p) =>
        p.brand.length >= 4 &&
        norm.includes(p.brand.toLowerCase()) &&
        seenIds.has(p.id)
    );
    const allowSeen = wantsExplicitRepeat || explicitBrandMention;

    const freshOem = allowSeen ? allOem : allOem.filter((p) => !seenIds.has(p.id));
    const freshAftermarket = allowSeen
      ? allAftermarket
      : allAftermarket.filter((p) => !seenIds.has(p.id));

    const pickedAftermarket: ProductItem[] = [];
    const pickedBrands = new Set<string>();
    const aftermarketLimit = 4;
    for (const item of freshAftermarket) {
      if (pickedAftermarket.length >= aftermarketLimit) break;
      if (!pickedBrands.has(item.brand)) {
        pickedAftermarket.push(item);
        pickedBrands.add(item.brand);
      }
    }
    for (const item of freshAftermarket) {
      if (pickedAftermarket.length >= aftermarketLimit) break;
      if (!pickedAftermarket.some((x) => x.id === item.id)) {
        pickedAftermarket.push(item);
      }
    }

    const pickedOem = freshOem.slice(0, 2);
    const oemCards = dedupeCards(pickedOem.map(toProductCard));
    const oemIdSet = new Set(oemCards.map((c) => c.id));
    const aftermarketCards = dedupeCards(
      pickedAftermarket.map(toProductCard).filter((c) => !oemIdSet.has(c.id))
    );

    const remainingAftermarketCount = freshAftermarket.length - aftermarketCards.length;
    const bikeHeading = exactBike
      ? `${exactBike.make} ${exactBike.model}${detectedYear ? ` (${detectedYear})` : ""}`
      : detectedMake
      ? detectedMake
      : "Motor Anda";
    const catHeading = matchedCat ? matchedCat.label : "Spare Part & Modifikasi";
    const recTitle = `Rekomendasi ${catHeading} — ${bikeHeading}`;
    const recommendationId = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const catalogLink = `/katalog?${new URLSearchParams({
      ...(matchedCat ? { category: matchedCat.category } : {}),
      ...(detectedMake ? { make: detectedMake } : {}),
      ...(exactBike ? { model: exactBike.model } : {}),
    }).toString()}`;

    if (
      oemCards.length === 0 &&
      aftermarketCards.length === 0 &&
      (allOem.length > 0 || allAftermarket.length > 0)
    ) {
      return cacheAndReturn(idempotencyKey, {
        reply: `Seluruh pilihan **${catHeading}** kompatibel untuk **${bikeHeading}** di katalog kami (${allOem.length} OEM dan ${allAftermarket.length} Aftermarket/Performa) sudah ditampilkan pada percakapan di atas sehingga tidak saya kirim ganda.\n\nAnda dapat klik kartu produk di atas untuk melihat spesifikasi & reservasi, membuka katalog terfilter, atau menanyakan detail teknis pemasangan lebih lanjut di sini.`,
        suggestHandover: false,
        actions: [
          { label: "Buka Katalog Terfilter", href: catalogLink, actionType: "catalog" },
          {
            label: "Tampilkan Ulang Rekomendasi",
            actionType: "quick_reply",
            prompt: `Tampilkan lagi rekomendasi ${matchedCat?.label || "spare part"} untuk ${bikeHeading}`,
          },
        ],
      });
    }

    const oemEmptyNote =
      oemCards.length === 0
        ? allOem.length > 0
          ? "Opsi Genuine OEM yang tersedia sudah ditampilkan pada rekomendasi sebelumnya (tidak dikirim ganda)."
          : `Belum tersedia komponen Genuine OEM untuk ${catHeading} ${bikeHeading} di database saat ini.`
        : undefined;

    const aftermarketEmptyNote =
      aftermarketCards.length === 0
        ? allAftermarket.length > 0
          ? "Seluruh opsi Aftermarket kompatibel telah ditampilkan sebelumnya (tidak dikirim ganda)."
          : `Belum tersedia produk Aftermarket terverifikasi untuk ${catHeading} ${bikeHeading} saat ini.`
        : undefined;

    const { preCardText, rationaleText } = buildConsultativeExplanation({
      category: matchedCat?.category ?? null,
      categoryLabel: catHeading,
      bikeHeading,
      contextInherited: contextInheritedFromHistory,
      oemCount: oemCards.length,
      aftermarketCount: aftermarketCards.length,
      oemNames: oemCards.map((c) => c.name),
      aftermarketBrands: Array.from(new Set(aftermarketCards.map((c) => c.brand))),
    });

    const actions: ChatActionLink[] = [];
    if (remainingAftermarketCount > 0) {
      actions.push({
        label: `Lihat ${remainingAftermarketCount} Pilihan Aftermarket Lainnya`,
        actionType: "quick_reply",
        prompt: `Ada pilihan alternatif ${matchedCat?.label || "produk"} lainnya untuk ${bikeHeading}?`,
      });
    }
    actions.push(
      { label: "Buka Katalog Terfilter", href: catalogLink, actionType: "catalog" },
      { label: "Booking Pemasangan", href: "/portal?tab=booking", actionType: "booking" }
    );

    return cacheAndReturn(idempotencyKey, {
      reply: preCardText,
      recommendationId,
      recommendationTitle: recTitle,
      recommendationRationale: rationaleText,
      oemProducts: oemCards,
      aftermarketProducts: aftermarketCards,
      oemEmptyNote,
      aftermarketEmptyNote,
      suggestHandover: false,
      actions,
    });
  }

  // 8. ROUTINE SERVICE & MAINTENANCE
  if (/\b(servis berkala|servis rutin|perawatan|ganti oli|tune up|cek mesin)\b/.test(norm)) {
    const bikeMention = exactBike
      ? `${exactBike.make} ${exactBike.model}`
      : detectedMake || "motor Anda";
    return cacheAndReturn(idempotencyKey, {
      reply: `Berikut cakupan **Servis Berkala Jati Motor Atelier (MOTOCRAFT)** untuk **${bikeMention}**:\n\n• **Servis Ringan (tiap 3.000–5.000 km):** Penggantian oli full-synthetic & filter oli, pembersihan serta penyetelan ketegangan rantai, pengecekan ketebalan kampas rem & cairan rem, tekanan ban, dan diagnosa ECU dasar.\n• **Servis Besar / Major (tiap 12.000–24.000 km):** Pemeriksaan celah katup (*valve clearance / Desmo*), penggantian busi, filter udara, pengurasan coolant & minyak rem DOT 4, serta pengecekan suspensi & bearing komstir.\n\nEstimasi biaya selalu dikonfirmasi dan disetujui oleh pemilik kendaraan sebelum pekerjaan dimulai.`,
      suggestHandover: false,
      actions: [
        { label: "Booking Servis Berkala", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: "Cek Oli & Filter",
          actionType: "quick_reply",
          prompt: `Rekomendasi oli dan filter untuk ${bikeMention}`,
        },
      ],
    });
  }

  // 9. VEHICLE MODEL / COMPATIBILITY INFO
  if ((!contextInheritedFromHistory && exactBike) || norm.includes("kompatibilitas") || norm.includes("cocok")) {
    if (exactBike) {
      return cacheAndReturn(idempotencyKey, {
        reply: `Baik, saya catat kendaraan Anda adalah **${exactBike.make} ${exactBike.model} (${exactBike.yearFrom}–${exactBike.yearTo}, ${exactBike.engineCc} cc)**.\n\n• Rekomendasi pelumas: ${exactBike.basicSpecs.recommendedOil}\n• Rem depan standar: ${exactBike.basicSpecs.frontBrake}\n• Ukuran ban standar: ${exactBike.basicSpecs.tireFrontRear}\n\nSaya akan mengingat model motor ini sepanjang percakapan. Komponen apa yang ingin Anda bandingkan antara **Genuine OEM** dan **Aftermarket** (mis. knalpot, kampas rem, suspensi, atau rantai)?`,
        suggestHandover: false,
        actions: [
          {
            label: `Knalpot ${exactBike.model}`,
            actionType: "quick_reply",
            prompt: `Saya ingin mengganti knalpot ${exactBike.make} ${exactBike.model}. Bagusnya pakai OEM atau aftermarket?`,
          },
          {
            label: `Kampas Rem ${exactBike.model}`,
            actionType: "quick_reply",
            prompt: `Rekomendasi kampas rem OEM dan aftermarket untuk ${exactBike.model}`,
          },
          {
            label: `Checker ${exactBike.model}`,
            href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
            actionType: "checker",
          },
        ],
      });
    }
    return cacheAndReturn(idempotencyKey, {
      reply:
        "Database Jati Motor Atelier (MOTOCRAFT) mencakup 48 model produksi asli dari Ducati, BMW Motorrad, Kawasaki, dan Aprilia. Sebutkan nama model & tahun motor Anda agar saya menyaring komponen OEM dan Aftermarket yang terverifikasi cocok.",
      suggestHandover: false,
      actions: [
        { label: "Buka Compatibility Checker", href: "/katalog", actionType: "checker" },
        { label: "Lihat 48 Model Motor", href: "/kendaraan", actionType: "catalog" },
      ],
    });
  }

  // 10. POLICIES: WARRANTY, HISTORY, BOOKING, HOURS, LOYALTY
  if (norm.includes("garansi") || norm.includes("warranty")) {
    return cacheAndReturn(idempotencyKey, {
      reply:
        "Jati Motor Atelier (MOTOCRAFT) memberikan **Garansi Pengerjaan 3×24 Jam** (72 jam sejak serah terima) yang tertaut ke Work Order & Invoice resmi, serta garansi khusus untuk layanan Ceramic Coating & PPF.",
      suggestHandover: false,
      actions: [
        { label: "Buka Riwayat & Garansi", href: "/portal?tab=history", actionType: "booking" },
      ],
    });
  }

  if (norm.includes("riwayat") || norm.includes("history") || norm.includes("invoice")) {
    return cacheAndReturn(idempotencyKey, {
      reply:
        "Seluruh riwayat servis mekanikal maupun detailing kendaraan Anda (temuan mekanik, dokumentasi foto sebelum/sesudah, hasil QA Kepala Mekanik, status pembayaran, dan PDF Invoice resmi ber-QR) tersimpan permanen pada menu **Riwayat Servis Kendaraan** di Portal Pelanggan.",
      suggestHandover: false,
      actions: [
        { label: "Buka Riwayat Servis Saya", href: "/portal?tab=history", actionType: "booking" },
      ],
    });
  }

  if (/\b(booking|jadwal|jam buka|operasional|alamat|lokasi|slot|servis|service|biaya|estimasi)\b/.test(norm)) {
    return cacheAndReturn(idempotencyKey, {
      reply:
        "**Layanan & Operasional Jati Motor Atelier (MOTOCRAFT):**\n• Jam buka: Senin–Sabtu, 08:30–17:30 WIB (4 Service Bay + 2 Detailing Bay)\n• Lokasi: Jl. Kemang Selatan Raya No. 88, Jakarta Selatan\n• Alur Transparan: Booking → Check-In QR → Inspeksi & Estimasi → Persetujuan Pelanggan → Pengerjaan & QA 2-Lapis → Pembayaran & Invoice Resmi.\n\nApakah Anda ingin menjadwalkan servis mekanikal atau perawatan detailing?",
      suggestHandover: false,
      actions: [
        { label: "Booking Servis Mekanikal", href: "/portal?tab=booking", actionType: "booking" },
        { label: "Katalog Detailing & Treatment", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  if (/\b(poin|loyalty|member|voucher|reward)\b/.test(norm)) {
    return cacheAndReturn(idempotencyKey, {
      reply:
        "Program Membership **Jati Motor Atelier (MOTOCRAFT)** terdiri dari tier Bronze, Silver, dan Gold. Poin tercatat otomatis setelah pembayaran invoice terverifikasi LUNAS dan dapat ditukar voucher jasa, oli, maupun detailing.",
      suggestHandover: false,
      actions: [
        { label: "Buka Loyalty & Rewards", href: "/portal?tab=loyalty", actionType: "booking" },
      ],
    });
  }

  // 11. HONEST CLARIFICATION
  return cacheAndReturn(idempotencyKey, {
    reply: `Terima kasih atas pesan Anda di ruang konsultasi **${mechName}**. Agar penjelasan tetap akurat berdasarkan data bengkel kami tanpa mengarang harga, stok, atau spesifikasi, boleh infokan apakah Anda sedang menanyakan **rekomendasi spare part OEM & Aftermarket** (sebutkan model motornya, mis. Ninja ZX-4RR), **keluhan / servis berkala**, atau **layanan detailing**?`,
    suggestHandover: false,
    actions: DEFAULT_QUICK_REPLIES,
  });
}
