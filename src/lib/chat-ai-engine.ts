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
      "piston",
      "ring piston",
      "blok silinder",
      "cylinder",
      "klep",
      "valve",
      "noken as",
      "camshaft",
      "kruk as",
      "crankshaft",
      "stang seher",
      "connecting rod",
      "gasket",
      "paking",
      "packing",
      "oil seal",
      "timing chain",
      "rantai keteng",
      "tensioner",
      "pompa oli",
      "water pump",
      "kopling",
      "clutch",
      "internal mesin",
    ],
    category: "Engine & Internal Components",
    label: "Engine & Internal Components",
  },
  {
    terms: [
      "filter udara",
      "air filter",
      "intake",
      "bmc",
      "sprint filter",
      "k&n",
      "velocity stack",
      "fuel pump",
      "pompa bensin",
      "injektor",
      "injector",
      "throttle body",
      "filter bensin",
      "fuel filter",
      "selang bensin",
    ],
    category: "Fuel & Air Intake System",
    label: "Fuel & Air Intake System",
  },
  {
    terms: [
      "knalpot",
      "exhaust",
      "muffler",
      "silencer",
      "slip-on",
      "slip on",
      "full system",
      "header",
      "mid-pipe",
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
    terms: [
      "rem",
      "kampas",
      "kaliper",
      "cakram",
      "disc",
      "rotor",
      "brembo",
      "brake",
      "master rem",
      "selang rem",
      "tuas rem",
      "abs sensor",
    ],
    category: "Brake System",
    label: "Brake System (Pengereman)",
  },
  {
    terms: [
      "shock",
      "shockbreaker",
      "suspensi",
      "fork",
      "ohlins",
      "suspension",
      "stang",
      "setang",
      "handlebar",
      "clip-on",
      "damper",
      "steering",
      "komstir",
      "triple clamp",
      "segitiga",
      "linkage",
    ],
    category: "Suspension & Steering",
    label: "Suspension & Steering",
  },
  {
    terms: [
      "rantai",
      "sprocket",
      "gir",
      "gear",
      "chain",
      "did",
      "drivetrain",
      "transmisi",
      "kabel kopling",
      "chain slider",
      "chain guide",
    ],
    category: "Transmission & Drivetrain",
    label: "Transmission & Drivetrain",
  },
  {
    terms: [
      "lampu",
      "headlamp",
      "tail lamp",
      "sein",
      "led",
      "aki",
      "battery",
      "baterai",
      "kelistrikan",
      "yuasa",
      "busi",
      "spark plug",
      "ecu",
      "kiprok",
      "regulator",
      "spul",
      "stator",
      "koil",
      "ignition coil",
      "dinamo starter",
      "starter",
      "relay",
      "sekring",
      "fuse",
      "wiring",
      "kabel bodi",
      "saklar",
      "switch",
      "quickshifter",
      "upmap",
    ],
    category: "Electrical & Electronic Components",
    label: "Electrical & Electronic Components",
  },
  {
    terms: [
      "radiator",
      "kipas radiator",
      "thermostat",
      "selang radiator",
      "tutup radiator",
      "reservoir",
      "pendingin",
      "cooling",
    ],
    category: "Cooling System",
    label: "Cooling System (Pendinginan)",
  },
  {
    terms: [
      "ban",
      "velg",
      "rim",
      "tire",
      "wheel",
      "pirelli",
      "michelin",
      "marchesini",
      "oz racing",
      "as roda",
      "bearing roda",
      "pentil",
      "tpms",
    ],
    category: "Wheels & Tires",
    label: "Wheels & Tires (Velg & Ban)",
  },
  {
    terms: [
      "fairing",
      "body",
      "bodywork",
      "winglet",
      "windshield",
      "windscreen",
      "spion",
      "mirror",
      "jok",
      "seat",
      "spakbor",
      "fender",
      "footstep",
      "rearset",
      "slider",
      "crash bar",
      "crash protector",
      "tail tidy",
      "under cowl",
      "carbon",
      "karbon",
    ],
    category: "Bodywork & Exterior",
    label: "Bodywork & Exterior",
  },
  {
    terms: [
      "baut",
      "bolt",
      "mur",
      "nut",
      "ring",
      "washer",
      "klip",
      "clip",
      "pin",
      "bracket",
      "klem",
      "clamp",
      "o-ring",
      "oring",
      "karet mounting",
      "spacer",
      "bushing",
      "per kecil",
      "spring",
      "konektor",
      "connector",
      "banjo",
      "fastener",
    ],
    category: "Small Parts & Fasteners",
    label: "Small Parts & Fasteners",
  },
  {
    terms: [
      "oli",
      "oil",
      "minyak rem",
      "brake fluid",
      "coolant",
      "air radiator",
      "pelumas rantai",
      "chain lube",
      "grease",
      "gemuk",
      "pembersih",
      "cleaner",
      "motul",
      "shell",
      "maintenance kit",
      "perawatan",
    ],
    category: "Maintenance & Consumables",
    label: "Maintenance & Consumables",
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

  if (category === "Suspension & Steering") {
    return {
      preCardText: `${introPrefix}pemilihan komponen **Suspensi** menentukan kestabilan motor saat menikung, mengerem, maupun melewati permukaan jalan tidak rata:\n\n• **Genuine OEM:** Menjaga geometri pabrik, tinggi jok, dan kompatibilitas penuh dengan fitur suspensi standar kendaraan Anda.\n• **Aftermarket (seperti Ohlins, K-Tech, atau SKF):** Memberikan penyetelan redaman (*preload*, kompresi, dan *rebound* — kecepatan balik shock) yang dapat disesuaikan dengan bobot pengendara. Pemasangan wajib disertai pengukuran *sag* (jarak turun suspensi saat dinaiki) agar keseimbangan depan-belakang tetap aman.\n\nBerikut pilihan **OEM** dan **Aftermarket** terverifikasi untuk **${bikeHeading}**:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Untuk peremajaan berkala (seal & oli fork), **OEM** atau seal rendah friksi menjaga respon tabung tetap halus; untuk peningkatan kestabilan menikung, suspensi adjustable **Aftermarket** memberi kontrol jauh lebih presisi.\n• Klik kartu untuk mengecek stok atau sebutkan bobot pengendara agar kami bantu tentukan setelan pegas (*spring rate*).`,
    };
  }

  if (
    category === "Engine & Internal Components" ||
    category === "Fuel & Air Intake System" ||
    category === "Maintenance & Consumables"
  ) {
    return {
      preCardText: `${introPrefix}pemilihan **${categoryLabel}** berdampak langsung pada suhu kerja mesin, kebersihan ruang bakar, dan keawetan komponen internal:\n\n• **Genuine OEM:** Mematuhi viskositas oli dan efisiensi penyaringan debu standar pabrikan—pilihan paling aman untuk penggunaan harian di kondisi lalu lintas dan debu jalanan Indonesia.\n• **Aftermarket & Performa:** Oli full-synthetic berbasis *ester* menjaga ketahanan lapisan pelumas pada putaran mesin tinggi, sementara filter udara *high-flow* meningkatkan aliran udara dan dapat dicuci ulang (untuk tipe balap sangat terbuka, tetap perhatikan kondisi berdebu dan keseimbangan campuran udara-bahan bakar).\n\nBerikut pilihan **OEM** dan **Aftermarket** terverifikasi untuk **${bikeHeading}**:`,
      rationaleText: `**Alasan Pemilihan & Langkah Berikutnya:**\n• Gunakan **OEM** untuk perawatan berkala sesuai buku manual, atau **Aftermarket (${brandList})** apabila motor sering dipacu pada RPM tinggi dan cuaca panas.\n• Anda dapat mengunci stok dari kartu di atas lalu lanjut ke **Booking Servis Berkala**.`,
    };
  }

  if (category === "Transmission & Drivetrain") {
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

  // 4.5. COMPREHENSIVE SERVICE & PERIODIC MAINTENANCE CONSULTATION (RUNS BEFORE PRODUCT SHOPPING — ZERO PREMATURE PART CARDS!)
  const bikeMentionGeneral = exactBike
    ? `${exactBike.make} ${exactBike.model}`
    : detectedMake || "motor Anda";

  // 4.5A. Long-overdue service ("sudah lama tidak servis", "lama nggak servis", "jarang dipakai")
  if (
    /\b(lama tidak servis|lama gak servis|lama nggak servis|lama belum servis|jarang servis|lama tidak dipakai|motor nganggur|lama tidak diservis)\b/.test(
      norm
    )
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Jika **${bikeMentionGeneral}** sudah cukup lama tidak menjalani servis, langkah paling aman adalah memulai dengan **Inspeksi Menyeluruh & Servis Berkala (General Check-Up)** sebelum langsung menentukan penggantian komponen.\n\n**Tujuan servis awal ini:** Memastikan seluruh fluida, komponen keselamatan, serta sistem pengapian/bahan bakar berada dalam kondisi layak jalan.\n\n**Komponen utama yang biasanya diperiksa terlebih dahulu:**\n1. **Oli mesin & filter oli:** Oli yang terlalu lama berada di dalam mesin dapat mengalami oksidasi dan kondensasi uap air meskipun jarak tempuh jarang bertambah.\n2. **Sistem pengereman & minyak rem:** Cek ketebalan kampas, kebersihan piston kaliper, serta kualitas minyak rem DOT 4 (minyak rem menyerap kelembapan seiring waktu).\n3. **Aki & kelistrikan:** Ukur tegangan istirahat & pengisian, periksa terminal aki, serta pemindaian kode error ECU.\n4. **Bahan bakar, filter udara & pendinginan:** Cek kualitas bensin lama di tangki, kebersihan filter udara, serta ketinggian cairan radiator (*coolant*).\n5. **Ban, tekanan angin & rantai/drivetrain:** Cek keretakan dinding ban (*dry rot*), tekanan angin, serta kekencangan dan pelumasan rantai.\n\n**Tahapan di Jati Motor Atelier (MOTOCRAFT):** Setelah inspeksi awal, mekanik menyusun estimasi tertulis yang transparan—pekerjaan dan penggantian hanya dilakukan setelah Anda menyetujui rinciannya.\n\nAgar saya bisa membantu mengarahkan paket servis yang paling tepat, boleh diinformasikan:\n• Sudah berapa lama sejak servis terakhir dan berapa perkiraan **odometer (KM)** saat ini?\n• Apakah motor masih rutin dipanaskan atau sempat tidak dinyalakan dalam waktu lama?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Inspeksi & Servis", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: "Beda Servis Ringan vs Besar",
          actionType: "quick_reply",
          prompt: "Apa perbedaan servis ringan dan servis besar?",
        },
        {
          label: `Konsultasi ${mechName.split(" ")[0]}`,
          actionType: "quick_reply",
          prompt: "Tolong sambungkan agar mekanik asli membalas langsung.",
        },
      ],
    });
  }

  // 4.5B. Difference between Servis Ringan vs Servis Besar
  if (
    (/\b(perbedaan|beda|banding)\b/.test(norm) &&
      /\b(servis ringan|servis besar|service ringan|service besar|minor|major)\b/.test(norm)) ||
    (norm.includes("servis ringan") && norm.includes("servis besar"))
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Berikut perbedaan antara **Servis Ringan (Periodic Minor)** dan **Servis Besar (Major / Desmo Service)** di **Jati Motor Atelier (MOTOCRAFT)**:\n\n**1. Servis Ringan (Perawatan Rutin)**\n• **Tujuan:** Menjaga performa harian, kebersihan sistem penggerak, dan keselamatan komponen cepat aus.\n• **Interval umum:** Setiap 3.000–5.000 km atau setiap 6 bulan (mana yang tercapai lebih dulu).\n• **Cakupan pemeriksaan:** Penggantian oli mesin & filter oli, pembersihan & penyetelan kekencangan rantai, inspeksi ketebalan kampas & minyak rem, tekanan ban, cek cairan radiator, serta pemindaian dasar ECU.\n• **Estimasi durasi:** Umumnya ±1,5–2,5 jam di service bay.\n\n**2. Servis Besar / Major Service (termasuk Desmo pada Ducati)**\n• **Tujuan:** Memastikan toleransi mekanis internal mesin, sistem bahan bakar, suspensi, dan fluida vital tetap sesuai spesifikasi pabrik.\n• **Interval umum:** Setiap 12.000–24.000 km atau 24 bulan (mengikuti jadwal buku manual masing-masing pabrikan).\n• **Cakupan pemeriksaan:** Seluruh item servis ringan **ditambah** pengukuran & penyetelan celah katup (*valve clearance / Desmo*), penggantian busi & filter udara, kuras total *coolant* & minyak rem DOT 4, inspeksi *throttle body*, bearing komstir/roda, serta pengecekan suspensi.\n• **Estimasi durasi:** Umumnya 1–2 hari kerja tergantung tipe mesin & temuan inspeksi.\n\n**Catatan biaya:** Besaran biaya final menyesuaikan model motor dan hasil inspeksi awal—selalu kami sampaikan dalam estimasi resmi untuk persetujuan Anda terlebih dahulu.\n\nApakah Anda ingin menentukan jenis servis yang sesuai berdasarkan model motor & odometer saat ini?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Servis Berkala", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: "Apa Saja yang Diperiksa?",
          actionType: "quick_reply",
          prompt: "Apa saja yang diperiksa saat servis berkala?",
        },
      ],
    });
  }

  // 4.5C. When to change engine oil ("kapan sebaiknya mengganti oli mesin", "interval ganti oli")
  if (
    /\b(kapan|berapa km|berapa bulan|interval|jadwal|sebaiknya)\b/.test(norm) &&
    /\b(ganti oli|mengganti oli|oli mesin|penggantian oli)\b/.test(norm)
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Waktu terbaik mengganti **oli mesin** pada **${bikeMentionGeneral}** mengikuti aturan **jarak tempuh (KM) atau waktu pemakaian—mana yang tercapai lebih dulu**:\n\n1. **Pemakaian Harian / Lalu Lintas Perkotaan (Stop-and-Go & Panas):** Disarankan setiap **3.000–5.000 km atau maksimal 6 bulan**, karena suhu mesin tinggi saat macet mempercepat penurunan viskositas oli.\n2. **Mengikuti Interval Pabrikan (Touring Stabil / Oli Full-Synthetic Spesifikasi Pabrik):** Beberapa model big bike mencantumkan interval hingga **6.000–12.000 km atau 12 bulan**, namun pada iklim tropis Indonesia tetap dianjurkan cek kondisi & level oli secara rutin tiap 3.000 km.\n3. **Kondisi Khusus yang Mempercepat Penggantian:** Motor sering dipakai kecepatan tinggi / *track day*, sering terkena hujan/banjir, atau justru **jarang dipakai** (uap air kondensasi tetap dapat menurunkan kualitas oli setelah 6–12 bulan).\n\n**Pemeriksaan awal yang bisa Anda lakukan:** Cek level oli lewat kaca intip (*sight glass*) saat motor tegak dan mesin hangat-istirahat, serta perhatikan jika perpindahan gigi mulai terasa lebih kasar atau warna oli sangat keruh/pekat.\n\n**Saran tambahan:** Setiap penggantian oli sebaiknya disertai penggantian *crush washer* baut pembuangan dan evaluasi kondisi filter oli agar sirkulasi pelumasan bersih.\n\nBoleh diinformasikan model motor, jarak tempuh sejak ganti oli terakhir, serta pola pemakaiannya (harian, weekend ride, atau touring)?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Ganti Oli & Cek Mesin", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: "Cek Rekomendasi Oli (Opsional)",
          actionType: "quick_reply",
          prompt: `Rekomendasi oli mesin OEM dan aftermarket untuk ${bikeMentionGeneral}`,
        },
      ],
    });
  }

  // 4.5D. What is inspected during periodic service ("apa saja yang diperiksa saat servis berkala")
  if (
    (/\b(apa saja|apa aja|meliputi apa|cakupan|daftar pemeriksaan|item pemeriksaan)\b/.test(norm) &&
      /\b(servis|service|perawatan berkala)\b/.test(norm)) ||
    /\b(servis berkala meliputi|yang diperiksa saat servis)\b/.test(norm)
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Pada layanan **Servis Berkala di Jati Motor Atelier (MOTOCRAFT)**, mekanik mengikuti *Digital SOP Checklist* terkalibrasi yang mencakup area berikut:\n\n1. **Mesin & Pelumasan:** Pemeriksaan level/kualitas oli, penggantian oli & filter (sesuai jadwal), cek rembesan seal/gasket, serta suara mekanis mesin.\n2. **Sistem Pengereman:** Pengukuran ketebalan kampas depan & belakang, kondisi permukaan cakram, fungsi kaliper, serta level & kejernihan minyak rem DOT 4.\n3. **Suspensi & Kemudi:** Cek kebocoran *oil seal* fork depan & shock belakang, kelancaran bearing komstir, serta kekencangan baut segitiga/stang.\n4. **Transmisi & Drivetrain:** Pembersihan, pelumasan, dan penyetelan *chain slack* rantai, keausan gigi sprocket, serta gerak bebas (*free play*) kopling.\n5. **Kelistrikan & Diagnostik ECU:** Pengukuran tegangan aki & pengisian regulator, fungsi seluruh lampu/saklar, serta pembacaan kode *fault* ECU.\n6. **Roda, Ban & Pendinginan:** Cek tekanan angin & keausan tapak ban, level cairan *coolant*, kondisi selang radiator, serta pemeriksaan torsi baut kritis.\n\nDi akhir pengerjaan, motor wajib melewati **Quality Control 2-Lapis oleh Kepala Mekanik** sebelum diserahkan bersama laporan **Digital Service Passport**.\n\nApakah Anda ingin menjadwalkan servis berkala atau memiliki keluhan tertentu yang ingin difokuskan saat inspeksi?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Servis Berkala", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: "Estimasi Durasi Servis",
          actionType: "quick_reply",
          prompt: "Berapa lama estimasi pengerjaan servis?",
        },
      ],
    });
  }

  // 4.5E. Do I need a brake system inspection? ("apakah motor saya perlu pengecekan sistem pengereman")
  if (
    /\b(apakah|perlu|kapan|haruskah)\b/.test(norm) &&
    /\b(pengecekan|cek|periksa|inspeksi)\b/.test(norm) &&
    /\b(rem|pengereman|brake)\b/.test(norm)
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Pengecekan **sistem pengereman** merupakan langkah keselamatan prioritas pada **${bikeMentionGeneral}**, bahkan sebelum muncul kerusakan berat.\n\n**Kondisi yang menjadi alasan kuat perlunya pengecekan rem:**\n1. **Belum diperiksa dalam 6–12 bulan terakhir** atau jarak tempuh sudah bertambah 5.000–10.000 km.\n2. **Persiapan perjalanan jauh / touring** atau melintasi rute pegunungan menurun.\n3. **Muncul tanda awal:** Suara berdecit/gesekan, tuas rem terasa lebih dalam atau terlalu keras (*spongy*), getaran halus di stang saat mengerem, atau jarak berhenti terasa lebih panjang.\n4. **Minyak rem sudah berusia >1–2 tahun** atau terlihat gelap di jendela master silinder (karena sifat higroskopis menyerap air).\n\n**Yang diperiksa mekanik saat inspeksi pengereman:** Ketebalan daging kampas depan-belakang, ketebalan & kerataan cakram, kelancaran gerak piston kaliper, kondisi selang rem & baut banjo, titik didih/level minyak rem, serta sensor ABS.\n\nUntuk membantu menilai urgensinya, boleh infokan:\n• Kapan terakhir kali **kampas rem & minyak rem** diperiksa?\n• Apakah saat ini ada gejala seperti bunyi decit, getaran, atau perubahan rasa tuas rem?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Inspeksi Rem", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: `Konsultasi ${mechName.split(" ")[0]}`,
          actionType: "quick_reply",
          prompt: "Tolong sambungkan agar mekanik asli membalas langsung.",
        },
      ],
    });
  }

  // 4.5F. Service duration & estimation inquiry ("berapa lama estimasi pengerjaan servis")
  if (
    /\b(berapa lama|estimasi waktu|estimasi pengerjaan|lama pengerjaan|durasi servis|durasi pengerjaan|butuh waktu berapa)\b/.test(
      norm
    )
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Estimasi waktu pengerjaan di **Jati Motor Atelier (MOTOCRAFT)** bergantung pada jenis layanan dan hasil inspeksi kondisi motor:\n\n**Layanan Servis Mekanikal:**\n• **Inspeksi Awal & Servis Ringan Berkala:** Sekitar **1,5–2,5 jam** (termasuk uji QA akhir oleh Kepala Mekanik).\n• **Servis Sistem Rem / Suspensi / Ganti Rantai:** Sekitar **2–4 jam** menyesuaikan jenis pekerjaan.\n• **Servis Besar (Major / Valve Clearance / Desmo Service):** Umumnya **1–2 hari kerja** karena mesin harus didinginkan total sebelum pengukuran celah katup presisi.\n\n**Layanan Detailing & Treatment Studio (Data Katalog Resmi):**\n• **Premium Motorcycle Wash:** 60–90 menit\n• **Deep Cleaning / Engine Detailing:** 2–3,5 jam\n• **Motorcycle Detailing:** 4–6 jam\n• **Paint Correction:** 6–8 jam (1 Hari Kerja)\n• **Ceramic Coating:** 1–2 Hari Kerja (termasuk masa *curing*)\n• **Paint Protection Film (PPF):** 1–3 Hari Kerja\n\n*Catatan:* Durasi pastinya dikonfirmasi secara transparan saat proses Check-In & persetujuan estimasi agar tidak ada keterlambatan tanpa pemberitahuan. Jenis layanan apa yang sedang Anda rencanakan?`,
      suggestHandover: false,
      actions: [
        { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        { label: "Lihat Katalog Detailing", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  // 4.5G. Booking procedure inquiry ("bagaimana prosedur booking servis di MOTOCRAFT")
  if (
    /\b(prosedur booking|cara booking|alur booking|bagaimana booking|prosedur servis|cara servis|alur servis)\b/.test(
      norm
    )
  ) {
    return cacheAndReturn(idempotencyKey, {
      reply: `Berikut **prosedur booking dan alur layanan resmi di Jati Motor Atelier (MOTOCRAFT)** yang dirancang transparan dari awal hingga serah terima:\n\n1. **Booking Online & Pilih Jadwal:** Buka menu **Booking Servis**, pilih motor dari Garasi Saya, tentukan jenis layanan, tuliskan keluhan/catatan, lalu pilih tanggal serta slot jam kedatangan (09:00, 10:30, atau 13:30 WIB).\n2. **Verifikasi Admin & QR Check-In:** Admin memverifikasi slot dan menerbitkan **QR Check-In resmi** pada akun Anda.\n3. **Check-In & Inspeksi Awal:** Saat tiba di bengkel, staf memindai QR, mencatat odometer & kondisi fisik motor, lalu Kepala Mekanik menugaskan mekanik spesialis pabrikan yang sesuai.\n4. **Estimasi Transparan & Persetujuan Pelanggan:** Mekanik menyampaikan temuan inspeksi beserta rincian estimasi biaya—**tidak ada pekerjaan tambahan tanpa persetujuan Anda**.\n5. **Pengerjaan Digital SOP & QA 2-Lapis:** Pengerjaan mengikuti panduan torsi pabrikan dengan foto dokumentasi, lalu diinspeksi ulang oleh Kepala Mekanik.\n6. **Pembayaran, Invoice Ber-QR & Garansi:** Setelah lulus QA, Anda dapat membayar (QRIS/VA/Kartu/Tunai), menerima **PDF Invoice resmi ber-QR**, **Garansi Kerja 3×24 Jam**, serta pembaruan **Digital Service Passport**.\n\nApakah Anda ingin langsung menuju halaman Booking Servis sekarang?`,
      suggestHandover: false,
      actions: [
        { label: "Buka Formulir Booking", href: "/portal?tab=booking", actionType: "booking" },
        { label: "Lihat Layanan Detailing", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  // 4.5H. Component replacement interval questions ("berapa km penggantian busi/rantai/kampas/filter/coolant/minyak rem/aki/desmo")
  if (
    /\b(berapa km|kapan ganti|kapan harus ganti|kapan sebaiknya ganti|interval penggantian|jadwal penggantian|jadwal ganti|umur pakai|tahan berapa|penggantian)\b/.test(
      norm
    ) &&
    /\b(busi|spark plug|filter udara|air filter|coolant|air radiator|minyak rem|brake fluid|rantai|sprocket|gir|kampas rem|brake pad|aki|battery|oli shock|fork oil|klep|desmo|valve|ban|tire)\b/.test(
      norm
    ) &&
    !/\b(beli|harga|stok|rekomendasi merek|pilih mana|bagusnya pakai)\b/.test(norm)
  ) {
    let intervalAnswer = "";
    let optionalPartPrompt = "";

    if (/\b(busi|spark plug)\b/.test(norm)) {
      const isDucatiV4 = exactBike?.model.toLowerCase().includes("panigale v4") || norm.includes("panigale v4") || norm.includes("streetfighter v4");
      intervalAnswer = isDucatiV4
        ? `Untuk **${bikeMentionGeneral}** (mesin Desmosedici Stradale V4 yang memakai busi iridium/spesifikasi khusus pabrikan), jadwal umum penggantian busi mengacu pada interval **Desmo / Major Service sekitar setiap 24.000 km** (atau dicek lebih awal pada 12.000 km apabila motor sering dipakai di lalu lintas macet, bahan bakar kurang optimal, atau sesi *track day*).\n\n**Tanda busi sebaiknya diperiksa lebih awal sebelum mencapai 24.000 km:**\n1. Mesin terasa lebih susah menyala saat dingin (*cold start*).\n2. Putaran stasioner (*idle*) terasa tidak stabil atau muncul *misfire* / tarikan tersendat di RPM atas.\n3. Konsumsi bahan bakar terasa lebih boros dari biasanya.\n\n*Catatan:* Tetap pastikan spesifikasi celah & nomor seri busi sesuai buku manual tahun produksi motor Anda—proses bongkar-pasang busi mesin V4 membutuhkan akses tangki/airbox dan pengencangan dengan kunci torsi presisi.`
        : `Untuk **${bikeMentionGeneral}**, interval penggantian **busi** umumnya mengikuti jenis elektroda dan jadwal buku manual pabrikan:\n\n• **Busi Standar (Nickel):** Umumnya dicek tiap **6.000–8.000 km** dan diganti setiap **10.000–12.000 km**.\n• **Busi Iridium / Platinum (umum pada big bike modern):** Umumnya bertahan sekitar **12.000–24.000 km** (umumnya dilakukan bersamaan saat Servis Besar / *Major Service*).\n\n**Kondisi yang membuat busi perlu diperiksa lebih cepat:** Motor sering dipakai di kemacetan padat, sering dipacu RPM tinggi/*track day*, susah starter saat pagi, atau tarikan mulai tersendat.\n\nApakah saat ini odometer motor Anda sudah mendekati jadwal servis besar, atau ada gejala pengapian tertentu?`;
      optionalPartPrompt = `Rekomendasi busi OEM dan aftermarket untuk ${bikeMentionGeneral}`;
    } else if (/\b(filter udara|air filter)\b/.test(norm)) {
      intervalAnswer = `Untuk **${bikeMentionGeneral}**, **filter udara kertas standar (OEM)** umumnya diperiksa setiap **6.000 km** dan diganti setiap **12.000–18.000 km** (dapat lebih cepat di lingkungan jalanan berdebu padat seperti perkotaan Indonesia).\n\nSementara jika memakai **filter udara *washable* / *high-flow* (seperti Sprint Filter / BMC)**, elemen filter dapat dibersihkan setiap **5.000–8.000 km** sesuai prosedur pabrikan filter agar aliran udara tetap lancar tanpa meloloskan debu halus ke ruang bakar.`;
      optionalPartPrompt = `Rekomendasi filter udara OEM dan aftermarket untuk ${bikeMentionGeneral}`;
    } else if (/\b(minyak rem|brake fluid|coolant|air radiator|oli shock|fork oil)\b/.test(norm)) {
      intervalAnswer = `Untuk fluida vital pada **${bikeMentionGeneral}**, penggantian lebih bergantung pada **usia waktu** selain jarak tempuh:\n\n• **Minyak Rem (DOT 4 / Racing):** Disarankan dikuras setiap **12–24 bulan** (atau lebih cepat bila dipakai *track day*), karena minyak rem menyerap uap air yang menurunkan titik didihnya.\n• **Cairan Radiator (*Coolant*):** Umumnya setiap **24 bulan atau 24.000–36.000 km** untuk menjaga proteksi anti-korosi blok aluminium & pompa air.\n• **Oli Suspensi Depan (*Fork Oil*):** Umumnya setiap **15.000–24.000 km atau 2 tahun** (lebih cepat jika *oil seal* mulai rembes atau redaman terasa memantul).`;
    } else if (/\b(rantai|sprocket|gir)\b/.test(norm)) {
      intervalAnswer = `Umur pakai **rantai dan sprocket** pada **${bikeMentionGeneral}** rata-rata berkisar **15.000–25.000 km**, namun sangat dipengaruhi rutinitas pembersihan, pelumasan (tiap 500–800 km atau seusai hujan), dan ketepatan setelan *chain slack*.\n\n**Tanda rantai/sprocket sudah perlu dievaluasi:** Terdapat titik kencang-kendor tidak merata (*tight spot*), profil gigi sprocket mulai meruncing seperti sirip hiu, atau setelan as roda sudah mendekati batas belakang.`;
      optionalPartPrompt = `Rekomendasi rantai dan sprocket OEM dan aftermarket untuk ${bikeMentionGeneral}`;
    } else if (/\b(kampas rem|brake pad)\b/.test(norm)) {
      intervalAnswer = `Umur pakai **kampas rem** pada **${bikeMentionGeneral}** umumnya berkisar **8.000–20.000 km**, sangat bergantung pada gaya pengereman, bobot motor, dan rute (harian macet vs touring).\n\nPatokan paling akurat bukan hanya angka KM, melainkan **pemeriksaan visual alur batas aus (*wear indicator groove*)**—jika ketebalan daging kampas mendekati **1,5–2 mm**, sebaiknya segera dijadwalkan pemeriksaan & penggantian sebelum menggores cakram.`;
      optionalPartPrompt = `Rekomendasi kampas rem OEM dan aftermarket untuk ${bikeMentionGeneral}`;
    } else if (/\b(desmo|klep|valve)\b/.test(norm)) {
      intervalAnswer = `Pemeriksaan dan penyetelan **celah katup (*valve clearance / Desmo Service*)** pada big bike umumnya dijadwalkan setiap **24.000–30.000 km** (tergantung pabrikan & model mesin—sebagian model sport tertentu ada yang di 15.000–24.000 km).\n\nProses ini dilakukan dalam kondisi mesin dingin penuh oleh mekanik spesialis pabrikan menggunakan *feeler gauge* terkalibrasi dan dokumen SOP resmi.`;
    } else {
      intervalAnswer = `Interval penggantian komponen tersebut pada **${bikeMentionGeneral}** bergantung pada spesifikasi buku manual pabrikan, usia pakai (karet/aki/fluida tetap menua walau KM rendah), serta pola pemakaian.\n\n• **Aki motor:** Rata-rata **2–3 tahun** (ukur tegangan & *cold cranking* saat servis berkala).\n• **Ban sport/big bike:** Umumnya **6.000–15.000 km** tergantung kompon, atau cek batas TWI & usia karet (maksimal ±5 tahun sejak kode produksi).\n\nJika Anda infokan odometer dan tahun produksi motor Anda, saya bisa bantu cek jadwal perawatan berkala yang paling tepat.`;
    }

    const intervalActions: ChatActionLink[] = [
      { label: "Booking Servis Berkala", href: "/portal?tab=booking", actionType: "booking" },
    ];
    if (optionalPartPrompt) {
      intervalActions.push({
        label: "Lihat Referensi Part (Opsional)",
        actionType: "quick_reply",
        prompt: optionalPartPrompt,
      });
    }

    return cacheAndReturn(idempotencyKey, {
      reply: `${intervalAnswer}\n\nJika Anda ingin menjadwalkan pemeriksaan kondisi aktual di bengkel atau berkonsultasi lebih spesifik dengan **${mechName}**, silakan pilih opsi di bawah.`,
      suggestHandover: false,
      actions: intervalActions,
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
      reply: `Ya, **Jati Motor Atelier (MOTOCRAFT)** menyediakan layanan khusus **Cuci Motor, Detailing, Paint Correction, Ceramic Coating, PPF, hingga Carbon & Engine Detailing** untuk motor sport & big bike.\n\nSeluruh treatment ditangani oleh **4 spesialis detailing studio** pada bay steril terpisah dari area servis mesin agar bebas debu oli. Sebagai gambaran, layanan seperti **${lead.name}** memiliki kisaran tarif **${leadPrice}** dengan estimasi durasi **${lead.estimatedDuration}** (harga final selalu dikonfirmasi bersama Anda setelah inspeksi kondisi permukaan motor).\n\nBerikut beberapa layanan relevan dari katalog detailing resmi kami yang dapat Anda tinjau:`,
      detailingServices: cards,
      suggestHandover: false,
      actions: [
        { label: "Buka Semua 11 Layanan Detailing", href: "/layanan", actionType: "catalog" },
      ],
    });
  }

  // 6. CONSULTATIVE SAFETY-FIRST SYMPTOM & TROUBLESHOOTING ENGINE (NEVER HARD-SELLS SPARE PARTS!)
  // Triggered whenever customer asks about a symptom, noise, vibration, leak, or riding/touring safety,
  // unless they explicitly ask to buy/compare/recommend a specific product!
  const explicitShoppingIntent =
    /\b(rekomendasi|cari part|cari sparepart|beli|mau ganti|ingin mengganti|bagusnya pakai oem|harga|stok|opsi oem|lihat opsi part)\b/.test(
      norm
    );

  const hasExplicitSymptom =
    /\b(keluhan|bergetar|getar|getaran|bunyi|berisik|berdecit|decit|mendecit|susah hidup|susah starter|brebet|tersendat|ndut|keras|rembes|bocor|oleng|limbung|mantul|keteng|kopling selip|selip|mesin mati|rpm naik turun|check engine|lampu indikator|kurang pakem|ngempos|kendor|tarikan berat|aman digunakan|aman dipakai|aman untuk touring|aman gak|aman tidak|apakah aman|boleh dipakai jalan|panas banget|cepat panas|kenapa ya|penyebab|asap|ngebul|berasap|bau bensin|bau sangit|bau hangus|suara aneh|suara kasar|tidak normal|mati mendadak|boros oli|oli berkurang)\b/.test(
      norm
    );

  if (hasExplicitSymptom && !explicitShoppingIntent) {
    const bikeMention = exactBike
      ? `${exactBike.make} ${exactBike.model}`
      : detectedMake || "motor Anda";
    const mentionsTouring = /\b(touring|perjalanan jauh|luar kota|jarak jauh)\b/.test(norm);

    // 6.0. High-RPM / General Vibration Consultation (Benchmark Prompt 2E Standard!)
    if (/\b(bergetar|getar|getaran|vibrasi)\b/.test(norm)) {
      const answeredVibFollowup =
        /\b(motor diam|saat digas|saat berjalan|pada setang|di setang|di jok|di footstep|seluruh bagian|baru muncul|sudah lama)\b/.test(
          norm
        );

      if (answeredVibFollowup) {
        const whileStationary = /\b(diam|digas)\b/.test(norm);
        return cacheAndReturn(idempotencyKey, {
          reply: `Terima kasih atas penjelasannya! ${
            whileStationary
              ? "Karena getaran tetap terasa saat motor dalam posisi diam dan digas, fokus pemeriksaan awal paling tepat diarahkan pada **sistem pembakaran (busi, koil, suplai injeksi), keseimbangan mesin, serta kekencangan baut dudukan mesin (*engine mounting*)**."
              : "Karena getaran terutama muncul saat motor berjalan, selain pemeriksaan mesin & pembakaran, area yang sangat penting diperiksa meliputi **kondisi rantai/sprocket, *balancing* roda & ban, bearing roda, serta kelurusan suspensi/komstir**."
          }\n\n**Langkah aman berikutnya:** Sebaiknya hindari memacu mesin ke RPM tinggi secara terus-menerus hingga sumber getaran dipastikan melalui pemeriksaan fisik di bengkel. Anda dapat menjadwalkan inspeksi mekanik atau meminta **${mechName}** meninjau langsung gejala ini.`,
          suggestHandover: false,
          autoForwardToMechanic: false,
          recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
          actions: [
            { label: "Booking Inspeksi Getaran", href: "/portal?tab=booking", actionType: "booking" },
            {
              label: `Tanya ${mechName.split(" ")[0]} Langsung`,
              actionType: "quick_reply",
              prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
            },
          ],
        });
      }

      const isHighRpm = /\b(rpm|putaran tinggi|kecepatan tinggi|ngebut)\b/.test(norm);
      return cacheAndReturn(idempotencyKey, {
        reply: `Getaran pada **${bikeMention}**${
          isHighRpm ? " ketika RPM tinggi" : ""
        } bisa disebabkan oleh beberapa hal. Penyebabnya perlu dilihat dari karakter getaran, kondisi mesin, serta kapan gejala tersebut muncul—sehingga belum tepat jika langsung mengganti komponen tanpa pemeriksaan.\n\n**Beberapa kemungkinan yang perlu diperiksa antara lain:**\n\n1. **Sistem pembakaran:** Kondisi busi, koil pengapian, atau sistem suplai bahan bakar/injektor yang tidak optimal dapat menyebabkan pembakaran mesin kurang stabil pada putaran tinggi.\n2. **Komponen internal mesin:** Keausan, penumpukan karbon, atau kelonggaran pada komponen bergerak tertentu dapat menimbulkan getaran tidak normal.\n3. **Sistem transmisi dan drivetrain:** Rantai yang kendor/kaku tidak merata, keausan sprocket, atau komponen penggerak/kopling yang kurang baik juga sering memicu getaran saat berakselerasi.\n4. **Dudukan mesin (*engine mounting*) & komponen terkait:** Baut rangka, dudukan mesin, atau komponen bodi/roda (*balancing* velg & ban) yang mengalami kelonggaran dapat memperbesar rambatan getaran.\n\n**Langkah pemeriksaan awal yang aman:** Perhatikan apakah ada baut aksesori/fairing yang longgar, cek kekencangan rantai dan tekanan angin ban, serta amati apakah lampu indikator mesin menyala.\n\n**Tingkat risiko:** Jika getarannya sangat kuat, disertai suara mesin tidak normal, tenaga turun drastis, atau gangguan pengendalian, **sebaiknya hentikan penggunaan kendaraan dan lakukan pemeriksaan mekanik**.\n\nUntuk membantu mempersempit kemungkinan penyebabnya, boleh diinformasikan beberapa hal berikut:\n• Apakah getaran muncul ketika **motor diam dan digas**, atau **hanya saat motor berjalan**?\n• Apakah getaran terasa pada **setang, jok, footstep, atau seluruh bagian motor**?\n• Apakah getaran ini **baru muncul** atau sudah terasa sejak sebelumnya?\n\nKami dapat membantu menjadwalkan pemeriksaan di bengkel agar penyebab pastinya diketahui dengan akurat.`,
        suggestHandover: false,
        autoForwardToMechanic: false,
        recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
        actions: [
          {
            label: "Terasa saat berjalan di setang",
            actionType: "quick_reply",
            prompt: "Getaran muncul hanya saat motor berjalan di RPM tinggi, terasa di setang dan footstep, baru muncul minggu ini.",
          },
          { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
          {
            label: `Tanya ${mechName.split(" ")[0]} Langsung`,
            actionType: "quick_reply",
            prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
          },
        ],
      });
    }

    // 6.0B. Exhaust Smoke Consultation (Blue / White / Black Smoke — NEVER triggers exhaust shopping cards!)
    if (/\b(asap|ngebul|berasap)\b/.test(norm)) {
      const isBlue = /\b(biru|kebiruan|blue)\b/.test(norm);
      const isWhite = /\b(putih|white)\b/.test(norm);
      const isBlack = /\b(hitam|pekat|black)\b/.test(norm);

      const smokeExplanation = isBlue
        ? `**Asap berwarna biru (kebiruan)** dari knalpot **${bikeMention}** umumnya merupakan indikasi bahwa **oli mesin ikut masuk dan terbakar di dalam ruang bakar**. Kondisi ini **tidak disarankan untuk diabaikan atau dipakai perjalanan jauh** sebelum diperiksa.\n\n**Beberapa kemungkinan penyebab yang perlu diperiksa mekanik:**\n1. **Seal klep (*valve stem seal*) mulai mengeras atau aus:** Oli dari kepala silinder dapat merembes turun ke ruang bakar, biasanya paling terlihat saat motor baru dinyalakan (*cold start*) atau saat deselerasi (*engine braking*).\n2. **Ring piston atau dinding silinder mulai aus:** Membuat sebagian oli naik ke ruang bakar terutama saat akselerasi dan putaran mesin tinggi.\n3. **Sistem ventilasi karter (*crankcase breather / PCV*) atau pengisian oli berlebih:** Kelebihan volume oli dapat terdorong masuk ke kotak filter udara (*airbox*) lalu ikut terhisap ke ruang bakar.\n\n**Tingkat risiko & keamanan:** Bila dibiarkan, volume oli mesin dapat turun cepat tanpa disadari, memicu penumpukan kerak karbon pada busi/katup/katalis, bahkan berisiko menyebabkan kerusakan mesin serius (*overheating* atau keausan bearing) jika oli sampai kurang.`
        : isWhite
        ? `**Asap berwarna putih** dari knalpot **${bikeMention}** perlu dibedakan terlebih dahulu antara uap kondensasi normal dan indikasi kebocoran cairan pendingin:\n\n1. **Uap putih tipis yang cepat hilang saat mesin dingin pagi hari:** Umumnya hanya kondensasi air normal di dalam pipa knalpot dan tidak berbahaya.\n2. **Asap putih tebal, terus-menerus saat mesin sudah panas, dan berbau agak manis:** Merupakan indikasi **cairan radiator (*coolant*) masuk ke ruang bakar** (misalnya melalui paking kepala silinder / *head gasket*).\n\n**Tingkat risiko:** Jika asap putih tebal muncul terus-menerus disertai suhu mesin cepat naik atau cairan radiator berkurang, **sebaiknya hentikan penggunaan kendaraan** dan segera lakukan pemeriksaan mekanik.`
        : isBlack
        ? `**Asap berwarna hitam** dari knalpot **${bikeMention}** umumnya mengindikasikan **campuran bahan bakar terlalu kaya (*rich mixture*)** atau pembakaran tidak sempurna.\n\n**Beberapa kemungkinan penyebab:**\n1. **Filter udara sangat kotor/tersumbat** sehingga pasokan udara berkurang.\n2. **Sensor injeksi (O2 sensor, MAP, atau suhu mesin) atau injektor** menyemprotkan bahan bakar berlebih.\n3. **Pengapian kurang optimal** (busi kotor/lemah) atau setelan mapping ECU tidak sesuai.`
        : `Keluarnya **asap tidak normal** dari knalpot **${bikeMention}** merupakan sinyal penting kondisi pembakaran mesin dan perlu diidentifikasi warnanya terlebih dahulu:\n\n1. **Asap biru/kebiruan:** Indikasi oli mesin ikut terbakar (seal klep, ring piston, atau kelebihan volume oli).\n2. **Asap putih tebal (saat mesin panas):** Indikasi *coolant* masuk ruang bakar.\n3. **Asap hitam:** Indikasi campuran bahan bakar terlalu kaya (*rich mixture* / filter udara tersumbat / injeksi).`;

      return cacheAndReturn(idempotencyKey, {
        reply: `${smokeExplanation}\n\n**Langkah pemeriksaan awal yang aman sebelum ke bengkel:**\n• Periksa **ketinggian oli mesin** pada kaca intip (*sight glass*) saat motor berdiri tegak di permukaan datar—jangan jalankan motor bila level oli berada di bawah batas minimum.\n• Periksa juga ketinggian cairan radiator (*coolant*) di tabung reservoir saat mesin dingin.\n• Hindari memacu mesin pada RPM tinggi dan sebaiknya jadwalkan inspeksi langsung oleh mekanik (uji kompresi & pengecekan ruang bakar/airbox).\n\nUntuk membantu **${mechName}** mempersempit perkiraan awal, boleh diinformasikan:\n• Apakah asap muncul **hanya saat mesin baru dinyalakan**, **saat digas tinggi**, atau **terus-menerus**?\n• Apakah akhir-akhir ini **volume oli mesin terasa cepat berkurang** atau baru saja ganti oli?\n\n*Catatan:* Ini merupakan panduan konsultasi awal dari Asisten AI Mekanik (bukan diagnosis pasti). Jika asap pekat atau disertai lampu peringatan oli/suhu, hentikan penggunaan kendaraan segera.`,
        suggestHandover: false,
        autoForwardToMechanic: false,
        recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
        actions: [
          { label: "Booking Inspeksi Mesin", href: "/portal?tab=booking", actionType: "booking" },
          {
            label: `Tanya ${mechName.split(" ")[0]} Langsung`,
            actionType: "quick_reply",
            prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan asap knalpot ini.",
          },
        ],
      });
    }

    // 6A. Brake Squeak / Brake Feel / Touring Safety Consultation (Standard Benchmark Flow + Smart Multi-Turn!)
    if (/\b(rem|kampas|cakram|kaliper|brake|berdecit|decit|mendecit)\b/.test(norm)) {
      const answeredClarification =
        /\b(rem depan saja|rem belakang saja|keduanya|saat mengerem|terus menerus|masih normal|masih terasa normal)\b/.test(
          norm
        );

      if (answeredClarification) {
        const isContinuous = /\b(terus menerus|terus-menerus)\b/.test(norm);
        const sideLabel = norm.includes("rem belakang")
          ? "rem belakang"
          : norm.includes("keduanya")
          ? "rem depan dan belakang"
          : "rem depan";

        return cacheAndReturn(idempotencyKey, {
          reply: `Terima kasih informasinya! Karena suara muncul di **${sideLabel}** ${
            isContinuous
              ? "secara terus-menerus saat roda berputar, kemungkinan piston kaliper sedikit seret (*dragging*) atau cakram mengalami sedikit ketidakrataan sehingga kampas terus bergesekan ringan."
              : "hanya saat tuas rem ditarik sementara daya pengereman masih terasa normal, kemungkinan terbesar adalah penumpukan debu kampas, permukaan kampas yang sedikit mengeras (*glazing*), atau getaran pada *pin/shim* kaliper."
          }\n\n**Rekomendasi langkah terbaik (tanpa langsung ganti spare part):**\n1. Lakukan **pembersihan kaliper, pin pengunci, dan permukaan cakram** menggunakan *brake cleaner* khusus rem.\n2. Ukur **sisa ketebalan kampas rem** secara fisik dan pastikan keausannya rata antara sisi kiri & kanan.\n3. Bila daging kampas masih tebal dan cakram rata, pembersihan & *re-greasing* pin kaliper umumnya sudah menyelesaikan bunyi decit tanpa perlu penggantian kampas.\n\nApakah Anda ingin menjadwalkan inspeksi & pembersihan rem sebelum berkendara jauh, atau sekalian melihat perbandingan spesifikasi kampas rem OEM vs Aftermarket sebagai referensi?`,
          suggestHandover: false,
          autoForwardToMechanic: false,
          recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
          actions: [
            { label: "Booking Inspeksi & Servis Rem", href: "/portal?tab=booking", actionType: "booking" },
            {
              label: "Lihat Opsi Part Rem (Referensi)",
              actionType: "quick_reply",
              prompt: `Rekomendasi kampas rem OEM dan aftermarket untuk ${bikeMention}`,
            },
          ],
        });
      }

      const touringAnswer = mentionsTouring
        ? `**Apakah motor masih aman digunakan untuk touring?** Belum bisa dipastikan hanya dari suara berdecit. Jika suara disertai daya pengereman berkurang, tuas rem terasa tidak normal (terlalu dalam/keras), getaran kuat saat mengerem, kebocoran minyak rem, atau bunyi gesekan logam keras, **sebaiknya jangan lanjutkan perjalanan dan segera lakukan pemeriksaan**.\n\nUntuk persiapan touring, saya sangat menyarankan pemeriksaan sistem pengereman secara menyeluruh terlebih dahulu—mencakup ketebalan kampas, kerataan permukaan cakram, kebersihan piston kaliper, serta kondisi & level minyak rem.`
        : `**Apakah motor masih aman digunakan?** Belum bisa dipastikan hanya dari suara atau gejala awal tanpa pemeriksaan fisik. Apabila gejala disertai daya pengereman berkurang, tuas terasa tidak normal, getaran kuat, kebocoran minyak rem, atau suara gesekan logam, **sebaiknya hentikan penggunaan dan segera lakukan inspeksi bengkel**.\n\n**Langkah pemeriksaan awal yang aman:** Periksa visual ketebalan daging kampas rem dari celah kaliper, pastikan tidak ada bekas minyak/oli di permukaan cakram, dan cek jendela level minyak rem di master silinder.`;

      return cacheAndReturn(idempotencyKey, {
        reply: `Suara berdecit atau gejala tidak biasa pada rem **${bikeMention}** tidak selalu berarti komponen rem sudah rusak parah, tetapi kondisi ini **perlu diperiksa sebelum motor dipakai berkendara jauh${
          mentionsTouring ? " seperti touring" : ""
        }**.\n\nAda beberapa kemungkinan penyebab yang umum terjadi, antara lain:\n\n1. **Debu atau kotoran pada sistem pengereman.** Serbuk kampas, pasir halus, atau kotoran jalan yang menempel pada celah kampas dan permukaan cakram dapat menimbulkan suara saat rem bekerja.\n2. **Permukaan kampas rem atau cakram mengeras (*glazing*) / tidak rata.** Permukaan gesek yang mengilap akibat panas berulang atau alur cakram yang tidak rata dapat memicu bunyi decit.\n3. **Kondisi dan ketebalan kampas rem.** Kampas yang mulai menipis atau aus tidak merata dapat memengaruhi efektivitas serta konsistensi pengereman.\n4. **Getaran pada komponen rem.** Pin pengunci, *shim* peredam getaran, atau dudukan kaliper yang kotor/kurang presisi juga sering menimbulkan resonansi bunyi.\n\n**Dampak jika diabaikan:** Gesekan berlebih dapat menggores piringan cakram, memperpanjang jarak pengereman, dan menurunkan rasa aman terutama di jalan menurun atau kondisi hujan.\n\n${touringAnswer}\n\nAgar saya dapat membantu mengarahkan pemeriksaan dengan lebih tepat, boleh diinformasikan:\n• Apakah suara muncul saat **rem depan, rem belakang, atau keduanya**?\n• Apakah bunyi hanya muncul **saat tuas rem ditarik** atau terdengar terus-menerus saat roda berputar?\n• Apakah **daya pengereman** saat ini masih terasa normal?\n\n*Catatan:* Penjelasan ini merupakan panduan konsultasi awal dari **Asisten AI Mekanik** melalui kanal **${mechName}** (bukan diagnosis pasti). Jika dibutuhkan pemeriksaan langsung, **${mechName}** siap menangani di bengkel.`,
        suggestHandover: false,
        autoForwardToMechanic: false,
        recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
        actions: [
          {
            label: "Rem depan saat mengerem",
            actionType: "quick_reply",
            prompt: "Suara decit muncul dari rem depan saja saat mengerem, daya rem masih terasa normal.",
          },
          {
            label: "Jadwalkan Inspeksi Rem",
            href: "/portal?tab=booking",
            actionType: "booking",
          },
          {
            label: `Tanya ${mechName.split(" ")[0]} Langsung`,
            actionType: "quick_reply",
            prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
          },
        ],
      });
    }

    // 6B. Engine Noise / Cam Chain / Valve / Brebet / Stalling / Overheating
    if (
      /\b(mesin|keteng|klep|brebet|tersendat|ndut|mati|rpm|panas|overheat|tarikan berat)\b/.test(
        norm
      )
    ) {
      return cacheAndReturn(idempotencyKey, {
        reply: `Keluhan pada area mesin **${bikeMention}** perlu dievaluasi secara cermat sebelum memutuskan penggantian komponen apa pun, karena gejala serupa dapat berasal dari beberapa sumber berbeda.\n\n**Kemungkinan penyebab yang umum:**\n1. **Sistem pelumasan atau kekentalan oli.** Volume oli yang berkurang atau sudah melewati jadwal ganti dapat membuat suara mekanis bagian atas silinder (noken as, rantai keteng, *tensioner*) terdengar lebih kasar.\n2. **Penyetelan celah katup (*valve clearance*) atau tensioner keteng.** Terutama bila bunyi muncul saat mesin dingin atau pada putaran RPM tertentu.\n3. **Suplai udara, bahan bakar, atau pengapian.** Filter udara kotor, busi melemah, atau sensor throttle/injektor yang kotor dapat memicu tarikan tersendat (*brebet*) dan RPM tidak stabil.\n4. **Sistem pendinginan** (jika terasa panas berlebih): level *coolant* kurang, sirip radiator tersumbat, atau kipas tidak bekerja di suhu ambang.\n\n**Dampak jika diabaikan:** Pemaksaan berkendara dalam kondisi pelumasan atau pendinginan tidak optimal berisiko mempercepat keausan komponen internal mesin.\n\n**Langkah pemeriksaan awal yang aman:** Periksa kaca intip/dipstick level oli saat motor tegak, cek ketinggian cairan coolant di tabung reservoir saat mesin dingin, dan hindari memacu RPM tinggi sebelum sumber bunyi/gejala dipastikan.\n\nBoleh bantu konfirmasi:\n• Apakah gejala muncul saat **mesin dingin, saat sudah panas, atau sepanjang waktu**?\n• Kapan terakhir kali **ganti oli dan servis berkala** dilakukan?\n• Apakah ada **lampu indikator *check engine*** yang menyala di panel instrumen?`,
        suggestHandover: false,
        autoForwardToMechanic: false,
        recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
        actions: [
          { label: "Jadwalkan Inspeksi Mesin", href: "/portal?tab=booking", actionType: "booking" },
          {
            label: `Tanya ${mechName.split(" ")[0]} Langsung`,
            actionType: "quick_reply",
            prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
          },
        ],
      });
    }

    // 6C. Suspension / Handling / Steering / Wobble / Fork Leak
    if (/\b(shock|suspensi|fork|rembes|keras|mantul|oleng|limbung|stang|komstir)\b/.test(norm)) {
      return cacheAndReturn(idempotencyKey, {
        reply: `Kendala pada suspensi atau kestabilan kemudi **${bikeMention}** berkaitan langsung dengan kendali motor di tikungan dan saat pengereman, sehingga sangat disarankan tidak langsung mengganti komponen sebelum diperiksa menyeluruh.\n\n**Kemungkinan penyebab:**\n1. **Tekanan angin ban & keausan profil ban tidak merata**—sering menjadi penyebab utama motor terasa limbung atau berat saat berbelok.\n2. **Setelan *preload* dan *damping* suspensi** belum sesuai bobot pengendara/beban barang.\n3. **Oil seal / dust seal fork melemah** atau volume oli tabung tidak seimbang kiri-kanan (bila terlihat basah/rembes di as shock).\n4. **Bearing komstir (*steering bearing*) atau bearing roda** mulai aus/longgar.\n\n**Arahan keselamatan:** Jika terdapat rembesan oli pada fork depan, **pastikan oli tidak menetes ke piringan cakram atau ban depan** karena sangat licin dan berbahaya. Untuk perjalanan jauh${
          mentionsTouring ? " seperti touring" : ""
        }, sebaiknya lakukan pemeriksaan suspensi, komstir, dan tekanan ban terlebih dahulu.\n\nAgar saya bisa membantu mengarahkan pengecekan:\n• Apakah kendala terasa di **bagian depan (fork/stang)** atau **belakang**?\n• Apakah terlihat **jejak basah oli** pada as shock depan atau tabung belakang?\n• Apakah tekanan ban baru dicek dalam 1 minggu terakhir?`,
        suggestHandover: false,
        autoForwardToMechanic: false,
        recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
        actions: [
          { label: "Booking Cek Suspensi", href: "/portal?tab=booking", actionType: "booking" },
          {
            label: `Tanya ${mechName.split(" ")[0]} Langsung`,
            actionType: "quick_reply",
            prompt: "Tolong sambungkan agar mekanik asli membalas langsung keluhan ini.",
          },
        ],
      });
    }

    // 6D. Drivetrain / Chain / Clutch / Battery / Electrical / General Symptom
    const specificCauses =
      /\b(aki|starter|hidup|lampu|kelistrikan|check engine)\b/.test(norm)
        ? "1. **Tegangan aki menurun atau terminal longgar/berkerak** sehingga daya *cranking* starter melemah.\n2. **Sensor keselamatan** (*side-stand switch*, *clutch switch*, atau *kill switch*) kotor/tidak terhubung penuh.\n3. **Sistem pengisian (regulator/stator) atau busi/koil** perlu diukur tegangannya dengan multimeter dan *scanner* ECU."
        : /\b(rantai|kendor|gir|kopling|selip|oper gigi)\b/.test(norm)
        ? "1. **Kekencangan rantai (*chain slack*)** keluar dari toleransi atau rantai kering sehingga menimbulkan bunyi dan hentakan.\n2. **Kesejajaran roda belakang** bergeser atau karet *chain slider* mulai aus.\n3. **Setelan gerak bebas tuas kopling (*free play*)** terlalu rapat/longgar sehingga terasa selip atau keras saat pindah gigi."
        : "1. **Kondisi penyetelan & kebersihan komponen terkait** (kotoran, kekencangan baut/penyetelan berkala).\n2. **Kualitas & level fluida pendukung** (oli mesin, minyak rem, cairan pendingin).\n3. **Keausan bertahap komponen bergerak** yang perlu diukur toleransinya secara fisik di bengkel.";

    return cacheAndReturn(idempotencyKey, {
      reply: `Terima kasih telah menjelaskan keluhan pada **${bikeMention}**. Gejala tersebut tidak selalu mengharuskan penggantian komponen secara langsung—langkah terbaik adalah memahami kemungkinan penyebabnya dan memastikan keamanan berkendara terlebih dahulu.\n\n**Beberapa kemungkinan penyebab awal:**\n${specificCauses}\n\n**Arahan keamanan & pemeriksaan awal:**\n• ${
        mentionsTouring
          ? "Sebelum menempuh perjalanan touring, sebaiknya gejala ini diperiksa terlebih dahulu agar tidak berkembang menjadi kendala di tengah rute."
          : "Amati kapan gejala paling terasa (saat dingin/panas, kecepatan rendah/tinggi, atau akselerasi/pengereman)."
      }\n• Jika muncul tanda bahaya seperti kehilangan daya rem, bau bahan bakar/hangus, kebocoran cairan, atau getaran ekstrem, segera hentikan pemakaian dan hubungi bengkel.\n• Anda juga dapat mengirim foto/video singkat gejala melalui tombol klip kertas agar **${mechName}** dapat melihat kondisinya.\n\nBoleh diinformasikan lebih lanjut:\n• Sejak kapan gejala ini mulai terasa?\n• Apakah terjadi setelah hujan, cuci motor, atau perjalanan jauh terakhir?`,
      suggestHandover: false,
      autoForwardToMechanic: false,
      recommendedTargetMake: exactBike?.make || detectedMake || mechSpec,
      actions: [
        { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
        {
          label: `Tanya ${mechName.split(" ")[0]} Langsung`,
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
    /\b(peningkatan performa|naik performa|upgrade performa|modifikasi|modif|ganti knalpot|ganti rem|ganti shock|ganti ban|ganti rantai|ganti oli merek|rekomendasi|cari part|cari sparepart|sparepart|spare part|suku cadang|harga|stok|beli|opsi oem|opsi aftermarket|bagusnya pakai oem|produk|katalog)\b/.test(
      norm
    );

  const explicitBrandTerm =
    /\b(akrapovic|yoshimura|sc project|sc-project|arrow|leovince|termignoni|brembo|ohlins|k-tech|matris|pirelli|bridgestone|marchesini|oz racing|motul|yuasa|ngk|bosch|sprint filter|bmc|pro-bolt|mikalor|gb racing|fullsix|babyface|wiseco|cometic|ebc|skf|renthal|lsl|ducabike|gabro|jetprime|febur|samco|driven|stm)\b/.test(
      norm
    );

  const isGeneralAutomotiveQuestion =
    /\b(kenapa|mengapa|bagaimana|gimana|kapan|berapa km|berapa lama|berapa bulan|umur pakai|tahan berapa|penggantian|apakah perlu|apakah harus|apakah aman|boleh tidak|bahaya|fungsinya|apa itu|tips|cara merawat|perawatan)\b/.test(
      norm
    );

  // Requirement 2D: Do NOT show spare part cards on general automotive/service questions unless
  // customer explicitly asks for product recommendations, comparison, price/stock, or a specific brand/part!
  const isProductIntent =
    performanceUpgradeIntent ||
    explicitBrandTerm ||
    (wantsAlternatives && Boolean(exactBike || detectedMake)) ||
    (Boolean(matchedCat) && !isGeneralAutomotiveQuestion);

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
