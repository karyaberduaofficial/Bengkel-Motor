import { NextResponse } from "next/server";
import { z } from "zod";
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
} from "@/lib/types";

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  vehicleContext: z.string().optional(),
  turnCount: z.number().int().min(0).optional(),
  idempotencyKey: z.string().max(120).optional(),
  seenProductIds: z.array(z.string()).max(120).optional(),
  history: z
    .array(
      z.object({
        senderType: z.string(),
        text: z.string(),
      })
    )
    .max(16)
    .optional(),
});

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
    prompt: "Saya ingin mengganti knalpot Ninja ZX-4RR, ada rekomendasi?",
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
  { label: "Hubungi Mekanik", actionType: "handover" },
];

function detectExactVehicleModel(norm: string) {
  const normCompact = compactKey(norm);
  // Longest names first so "Ninja ZX-10RR" matches before "Ninja ZX-10R" and "Ninja ZX-4RR" matches cleanly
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
  // Match standalone production year (2015–2026) NOT embedded in order codes like WO-2026-0392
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

function respondAndCache(idempotencyKey: string | undefined, payload: Record<string, unknown>) {
  if (idempotencyKey) {
    setCachedIdempotentAiReply(idempotencyKey, payload);
  }
  return NextResponse.json(payload);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak valid." }, { status: 400 });
    }

    const { idempotencyKey } = parsed.data;
    if (idempotencyKey) {
      const cached = getCachedIdempotentAiReply(idempotencyKey);
      if (cached) {
        return NextResponse.json({ ...cached, deduplicated: true });
      }
    }

    const original = parsed.data.message.trim();
    const norm = normalizeText(original);
    const collapsed = collapseRepeats(norm);
    const turn = parsed.data.turnCount ?? (parsed.data.history?.length ?? 0);
    const history = parsed.data.history ?? [];
    const seenIds = new Set(parsed.data.seenProductIds ?? []);

    // Multi-turn context extraction: scan current message first, then recent CUSTOMER history in reverse
    // (Never pull bike/year from system WO headers like "WO-2026-0392" or AI welcome text!)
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
          // Only inherit production year from the SAME customer message that named this bike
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

    // 1. SAFETY-CRITICAL SYMPTOMS — never fabricate diagnosis or safety guarantee
    const hitSafety = SAFETY_CRITICAL_PATTERNS.find((kw) => norm.includes(kw));
    if (hitSafety) {
      return respondAndCache(idempotencyKey, {
        safetyWarning:
          "Peringatan Keselamatan Kritis: Demi keselamatan Anda, hentikan penggunaan kendaraan apabila kendala memengaruhi pengereman, kemudi, kebocoran bahan bakar, atau panas mesin berlebih. AI Assistant tidak memberikan diagnosis mekanis pasti tanpa pemeriksaan fisik langsung.",
        reply:
          "Terima kasih telah melaporkan gejala tersebut. Masalah ini membutuhkan penilaian langsung oleh **Mekanik Spesialis Jati Motor Atelier (MOTOCRAFT)**.\n\n• **Tindakan Aman Awal:** Hentikan pemakaian motor sementara dan hindari memaksa berkendara jauh.\n• **Eskalasi Mekanik:** Tekan tombol **Hubungkan ke Mekanik Spesialis** di bawah untuk meneruskan riwayat & foto/video Anda (estimasi respons mekanik aktif: ~5–15 menit pada jam operasional 08:30–17:30 WIB).",
        suggestHandover: true,
        actions: [
          { label: "Hubungkan ke Mekanik Spesialis", actionType: "handover" },
          { label: "Booking Inspeksi Fisik", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 2. EXPLICIT REQUEST FOR HUMAN MECHANIC / STAFF HANDOVER
    if (
      /\b(bicara dengan staf|hubungi staf|hubungi mekanik|minta staf|minta mekanik|operator|admin manusia|cs manusia|sambungkan ke staf|sambungkan ke mekanik|butuh mekanik langsung|tanya mekanik langsung)\b/.test(
        norm
      )
    ) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Tentu, saya segera meneruskan percakapan ini kepada **Mekanik Spesialis & Tim Teknis Jati Motor Atelier (MOTOCRAFT)**.\n\n• Seluruh riwayat pesan, konteks motor, dan lampiran Anda akan tersimpan utuh.\n• Estimasi respons mekanik aktif: **~5–15 menit** (Senin–Sabtu, 08:30–17:30 WIB). Jika mekanik yang dituju sedang bertugas di bay, sistem kami dapat mengalihkan percakapan ke mekanik aktif lainnya.",
        suggestHandover: true,
        actions: [
          { label: "Teruskan ke Mekanik Sekarang", actionType: "handover" },
          { label: "Jadwalkan Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 3. GREETINGS, SMALL TALK, GRATITUDE & FAREWELLS
    if (/\b(sampai jumpa|dadah|bye|selamat tinggal|pamit)\b/.test(norm)) {
      const farewells = [
        "Sampai jumpa kembali! Terima kasih telah menghubungi Jati Motor Atelier (MOTOCRAFT). Selalu utamakan keselamatan berkendara—kami siap membantu kapan pun motor Anda memerlukan perawatan, spare part, atau detailing.",
        "Baik, sampai bertemu lagi di Jati Motor Atelier (MOTOCRAFT)! Semoga perjalanan Anda aman dan lancar selalu.",
      ];
      return respondAndCache(idempotencyKey, {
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
        "Sama-sama! Senang dapat membantu Anda di Jati Motor Atelier (MOTOCRAFT). Jika masih ada pertanyaan mengenai perbandingan OEM vs Aftermarket, jadwal servis, atau ingin konsultasi langsung dengan mekanik kami, silakan lanjutkan di sini.",
        "Dengan senang hati! Saya selalu siap menampilkan rekomendasi spare part kompatibel atau meneruskan ke mekanik spesialis kapan pun Anda perlukan.",
      ];
      return respondAndCache(idempotencyKey, {
        reply: thanksReplies[turn % thanksReplies.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    if (/\b(apa kabar|gimana kabar|kabar baik|how are you)\b/.test(norm)) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Kabar baik, terima kasih sudah menyapa! Tim mekanik spesialis & Detailing Studio Jati Motor Atelier (MOTOCRAFT) siap melayani. Bagaimana kondisi motor Anda hari ini?",
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    const isTimeGreeting = /\b(selamat|slmt|slamat)\s+(pagi|siang|sore|malam)\b/.test(norm);
    const isShortGreeting =
      /^(halo|helo|hlo|hai|hi|hey|hei|p|permisi|permis|assalamualaikum|salam|pagi|siang|sore|malam)(\s+(min|admin|kak|mas|bro|tim|motocraft|jati))?$/.test(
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
        `${timePrefix} Selamat datang di **Jati Motor Atelier (MOTOCRAFT)**. Ada yang bisa kami bantu hari ini? Anda bisa menanyakan rekomendasi spare part **OEM maupun Aftermarket** sesuai model motor (misalnya knalpot Kawasaki Ninja ZX-4RR), servis berkala, modifikasi performa, layanan detailing, atau terhubung langsung ke mekanik spesialis.`,
        `${timePrefix} Senang menyapa Anda di **Jati Motor Atelier (MOTOCRAFT)**. Sebutkan merek/model motor dan kebutuhan Anda—saya akan langsung mengambil data stok, harga, serta opsi **OEM & Aftermarket** dari katalog aktif kami.`,
        `${timePrefix} Terima kasih telah menghubungi **Jati Motor Atelier (MOTOCRAFT)**. Pilih topik cepat di bawah ini atau langsung ketik pertanyaan servis, modifikasi, maupun spare part Anda.`,
      ];

      return respondAndCache(idempotencyKey, {
        reply: greetingVariants[turn % greetingVariants.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    // 4. EDUCATIONAL OEM vs AFTERMARKET EXPLANATION (when user asks conceptual difference without asking for specific part)
    const matchedCatCurrent = detectCategoryInText(norm);
    if (
      /\b(perbedaan|beda|banding|bandingkan|pilih mana|lebih bagus mana)\b/.test(norm) &&
      norm.includes("oem") &&
      norm.includes("aftermarket") &&
      !matchedCatCurrent
    ) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Berikut panduan singkat perbedaan **Genuine OEM** dan **Aftermarket** di Jati Motor Atelier (MOTOCRAFT):\n\n• **Opsi 1 — Genuine OEM:** Komponen asli bawaan pabrikan motor (Ducati, BMW Motorrad, Kawasaki, Aprilia). Menjamin presisi pabrik 100%, karakter emisi/kebisingan standar, dan ideal untuk menjaga keaslian serta garansi kendaraan.\n• **Opsi 2 — Aftermarket & Performa:** Produk dari pabrikan komponen spesialis (seperti Akrapovic, Yoshimura, SC-Project, Arrow, LeoVince, Brembo, Ohlins, D.I.D, Sprint Filter). Dirancang untuk bobot lebih ringan, peningkatan performa pengereman/suspensi/aliran gas buang, atau tampilan sport lebih agresif.\n\nSebutkan model motor dan komponen yang Anda incar (mis. *\"Rekomendasi knalpot Ninja ZX-4RR\"*), saya akan tampilkan kartu **OEM** dan **Aftermarket** secara berdampingan!",
        suggestHandover: false,
        actions: [
          {
            label: "Contoh: Knalpot Ninja ZX-4RR",
            actionType: "quick_reply",
            prompt: "Saya ingin mengganti knalpot Ninja ZX-4RR, ada rekomendasi?",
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

      return respondAndCache(idempotencyKey, {
        reply: `Berikut rekomendasi resmi dari **Detailing & Treatment Studio Jati Motor Atelier (MOTOCRAFT)** yang ditangani 4 spesialis detailing khusus kami.\n\nPilihan terdekat untuk kebutuhan Anda adalah **${lead.name}** (${leadPrice}, estimasi ${lead.estimatedDuration}). Klik **"Detail / Booking"** pada kartu di bawah tanpa meninggalkan halaman chat — harga final selalu dikonfirmasi sebelum pengerjaan dimulai.`,
        detailingServices: cards,
        suggestHandover: false,
        actions: [
          { label: "Buka Semua 11 Layanan Detailing", href: "/layanan", actionType: "catalog" },
          { label: "Konsultasi dengan Staf Detailing", actionType: "handover" },
        ],
      });
    }

    // 6. SPARE PART & MODIFICATION RECOMMENDATIONS — TWO SEPARATE GROUPS: OEM & AFTERMARKET + ANTI-DUPLICATE!
    const wantsAlternatives =
      /\b(pilihan lain|opsi lain|alternatif|selain itu|model lain|merek lain|lainnya|ada lagi)\b/.test(
        norm
      );
    const wantsExplicitRepeat =
      /\b(tampilkan lagi|lihat lagi|tunjukkan lagi|ulang rekomendasi|kembali tampilkan)\b/.test(
        norm
      );

    // Inherit category from history if user asks "pilihan lainnya?" or "alternatif aftermarket lain?"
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

      // STRICT COMPATIBILITY FILTER: never show incompatible products for the customer's bike!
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
          // Strict honesty: do not pass off another model's incompatible part as compatible!
          return respondAndCache(idempotencyKey, {
            reply: `Saat ini belum ditemukan data produk terverifikasi di kategori **${
              matchedCat?.label || "tersebut"
            }** untuk **${exactBike.make} ${exactBike.model}${
              detectedYear ? ` (${detectedYear})` : ""
            }** di database katalog kami. Demi akurasi dan keamanan pemasangan, saya tidak menampilkan produk yang belum terverifikasi kompatibel.\n\nAnda dapat menghubungi **Mekanik Spesialis ${
              exactBike.make
            }** kami untuk pengecekan nomor part resmi atau pengadaan khusus.`,
            suggestHandover: true,
            actions: [
              {
                label: `Cek Kompatibilitas ${exactBike.model}`,
                href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
                actionType: "checker",
              },
              { label: "Tanya Mekanik Spesialis", actionType: "handover" },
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

      // Score relevance (prioritize exact token matches + verified unique HD photos + in-stock)
      const tokens = norm.split(" ").filter((t) => t.length >= 3);
      const scored = pool
        .map((p) => {
          const hay = `${p.name} ${p.brand} ${p.sku} ${p.subcategory} ${p.fitments
            .map((f) => `${f.make} ${f.model}`)
            .join(" ")}`.toLowerCase();
          let score = tokens.reduce((acc, tk) => (hay.includes(tk) ? acc + 3 : acc), 0);
          if (p.imageUrl && p.imageUrl.trim()) score += 5;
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

      // Check if user explicitly named a specific brand already shown (allows re-showing only on explicit request)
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

      // Diversify aftermarket brands so customer compares multiple distinct manufacturers
      const pickedAftermarket: ProductItem[] = [];
      const pickedBrands = new Set<string>();
      const aftermarketLimit = wantsAlternatives ? 4 : 4;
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

      // Guarantee zero overlap between OEM & Aftermarket card IDs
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

      // If every compatible product was already displayed in this session and customer didn't ask for repeat
      if (oemCards.length === 0 && aftermarketCards.length === 0 && (allOem.length > 0 || allAftermarket.length > 0)) {
        return respondAndCache(idempotencyKey, {
          reply: `Seluruh pilihan **${catHeading}** yang tersedia dan kompatibel untuk **${bikeHeading}** di katalog kami (${allOem.length} OEM dan ${allAftermarket.length} Aftermarket/Performa) sudah ditampilkan pada percakapan di atas sehingga tidak saya kirim ulang secara duplikat.\n\nAnda dapat klik kartu produk di atas untuk melihat detail & reservasi, membuka katalog lengkap, atau berkonsultasi dengan **Mekanik Spesialis** bila membutuhkan pemesanan khusus.`,
          suggestHandover: false,
          actions: [
            { label: "Buka Katalog Terfilter", href: catalogLink, actionType: "catalog" },
            {
              label: "Tampilkan Ulang Rekomendasi",
              actionType: "quick_reply",
              prompt: `Tampilkan lagi rekomendasi ${matchedCat?.label || "spare part"} untuk ${bikeHeading}`,
            },
            { label: "Konsultasi Mekanik", actionType: "handover" },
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

      const contextNote = contextInheritedFromHistory
        ? `Mengacu pada motor yang Anda sebutkan sebelumnya (**${bikeHeading}**), `
        : "";

      const replyText = `${contextNote}berikut perbandingan rekomendasi **${catHeading}** untuk **${bikeHeading}** dari database katalog aktif Jati Motor Atelier (MOTOCRAFT), dipisahkan secara jelas antara **Opsi 1 — Genuine OEM** dan **Opsi 2 — Aftermarket & Performa**.\n\nKlik **"Detail / Reservasi"** langsung pada kartu di bawah untuk melihat spesifikasi, stok aktual, dan reservasi tanpa meninggalkan halaman live chat.`;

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
        { label: "Booking Pemasangan", href: "/portal?tab=booking", actionType: "booking" },
        { label: "Konsultasi Mekanik", actionType: "handover" }
      );

      return respondAndCache(idempotencyKey, {
        reply: replyText,
        recommendationId,
        recommendationTitle: recTitle,
        oemProducts: oemCards,
        aftermarketProducts: aftermarketCards,
        oemEmptyNote,
        aftermarketEmptyNote,
        suggestHandover: false,
        actions,
      });
    }

    // 7. SYMPTOM & ROUTINE MAINTENANCE CONSULTATION (must run BEFORE general vehicle info!)
    if (
      /\b(keluhan|bergetar|bunyi|berdecit|susah hidup|susah starter|brebet|keras|rembes|oleng|servis berkala|servis rutin|perawatan|ganti oli|tune up|cek mesin)\b/.test(
        norm
      )
    ) {
      const knowsBike = Boolean(exactBike || detectedMake);
      const bikeMention = exactBike
        ? `${exactBike.make} ${exactBike.model}`
        : detectedMake || "motor Anda";

      if (/\b(servis berkala|servis rutin|perawatan|ganti oli|tune up)\b/.test(norm)) {
        return respondAndCache(idempotencyKey, {
          reply: `Berikut cakupan **Servis Berkala Jati Motor Atelier (MOTOCRAFT)** untuk ${bikeMention}:\n\n• **Servis Ringan (tiap 3.000–5.000 km):** Penggantian oli full-synthetic & filter oli, pembersihan & penyetelan rantai, cek ketebalan kampas rem & cairan rem, tekanan ban, dan diagnosa ECU dasar.\n• **Servis Besar / Major (tiap 12.000–24.000 km):** Cek celah katup (*valve clearance / Desmo*), penggantian busi, filter udara, kuras coolant & minyak rem DOT 4, serta inspeksi suspensi & komstir.\n\nEstimasi biaya selalu dikonfirmasi dan disetujui pelanggan sebelum pengerjaan dimulai.`,
          suggestHandover: false,
          actions: [
            { label: "Booking Servis Berkala", href: "/portal?tab=booking", actionType: "booking" },
            {
              label: "Cek Oli & Filter",
              actionType: "quick_reply",
              prompt: `Rekomendasi oli dan filter untuk ${bikeMention}`,
            },
            { label: "Tanya Mekanik Spesialis", actionType: "handover" },
          ],
        });
      }

      const safeInitialTips =
        norm.includes("starter") || norm.includes("hidup")
          ? "Pemeriksaan awal yang aman: periksa voltase aki saat tombol starter ditekan, posisi side-stand switch, serta kill switch."
          : norm.includes("rembes") || norm.includes("keras")
          ? "Pemeriksaan awal yang aman: amati area tabung fork/seal shock dan pastikan tidak ada tetesan oli menuju piringan cakram."
          : "Pemeriksaan awal yang aman: catat kapan gejala muncul (kecepatan rendah, pengereman, atau suhu panas), lalu periksa tekanan ban & level cairan.";

      const nextQuestion = knowsBike
        ? `Untuk **${bikeMention}**, apakah gejala muncul terus-menerus atau pada RPM/kondisi tertentu? Anda dapat melampirkan foto atau video singkat lewat ikon klip kertas agar **Mekanik Spesialis** kami dapat meninjau langsung.`
        : "Agar panduan lebih tepat, boleh infokan merek, model, dan tahun motor Anda?";

      return respondAndCache(idempotencyKey, {
        reply: `Baik, saya catat keluhan pada ${bikeMention}. ${safeInitialTips}\n\n${nextQuestion}\n\n*Catatan: AI Assistant memberikan panduan awal secara cepat, namun kepastian diagnosis teknis memerlukan pemeriksaan langsung oleh Mekanik Spesialis kami (estimasi respons mekanik aktif ~5–15 menit pada jam operasional).*`,
        suggestHandover: true,
        actions: [
          { label: "Teruskan ke Mekanik Spesialis", actionType: "handover" },
          { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 8. VEHICLE MODEL / COMPATIBILITY INFO (only when bike mentioned in current turn or compatibility asked)
    if ((!contextInheritedFromHistory && exactBike) || norm.includes("kompatibilitas") || norm.includes("cocok")) {
      if (exactBike) {
        return respondAndCache(idempotencyKey, {
          reply: `Baik, saya catat motor Anda adalah **${exactBike.make} ${exactBike.model} (${exactBike.yearFrom}–${exactBike.yearTo}, ${exactBike.engineCc} cc)**.\n\n• Rekomendasi oli: ${exactBike.basicSpecs.recommendedOil}\n• Rem depan standar: ${exactBike.basicSpecs.frontBrake}\n• Ukuran ban standar: ${exactBike.basicSpecs.tireFrontRear}\n\nSaya akan mengingat model motor ini sepanjang percakapan. Komponen apa yang ingin Anda cek pilihan **OEM & Aftermarket**-nya (mis. knalpot, kampas rem, filter udara, atau rantai)?`,
          suggestHandover: false,
          actions: [
            {
              label: `Rekomendasi Knalpot ${exactBike.model}`,
              actionType: "quick_reply",
              prompt: `Rekomendasi knalpot OEM dan aftermarket untuk ${exactBike.model}`,
            },
            {
              label: `Kampas Rem ${exactBike.model}`,
              actionType: "quick_reply",
              prompt: `Rekomendasi kampas rem OEM dan aftermarket untuk ${exactBike.model}`,
            },
            {
              label: `Buka Checker ${exactBike.model}`,
              href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
              actionType: "checker",
            },
          ],
        });
      }
      return respondAndCache(idempotencyKey, {
        reply:
          "Database Jati Motor Atelier (MOTOCRAFT) memuat 48 model produksi asli dari Ducati, BMW Motorrad, Kawasaki, dan Aprilia. Sebutkan nama model & tahun motor Anda agar saya menyaring part OEM dan Aftermarket yang benar-benar cocok.",
        suggestHandover: false,
        actions: [
          { label: "Buka Compatibility Checker", href: "/katalog", actionType: "checker" },
          { label: "Lihat 48 Model Motor", href: "/kendaraan", actionType: "catalog" },
        ],
      });
    }

    // 9. POLICIES: WARRANTY, MECHANICS, BOOKING, LOYALTY, SERVICE HISTORY
    if (norm.includes("garansi") || norm.includes("warranty")) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Jati Motor Atelier (MOTOCRAFT) memberikan **Garansi Pengerjaan 3×24 Jam** (72 jam sejak serah terima) yang tertaut ke Work Order & Invoice resmi, serta garansi khusus untuk layanan Ceramic Coating & PPF. Pengajuan klaim dapat dilakukan langsung dari Portal Pelanggan.",
        suggestHandover: false,
        actions: [
          { label: "Buka Riwayat & Garansi", href: "/portal?tab=history", actionType: "booking" },
          { label: "Hubungi Staf", actionType: "handover" },
        ],
      });
    }

    if (norm.includes("riwayat") || norm.includes("history") || norm.includes("invoice")) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Seluruh riwayat servis mekanikal maupun detailing kendaraan Anda (temuan mekanik, foto dokumentasi sebelum/sesudah, hasil QA Kepala Mekanik, status pembayaran, dan PDF Invoice resmi) tersimpan di menu **Riwayat Servis Kendaraan** pada Portal Pelanggan.",
        suggestHandover: false,
        actions: [
          { label: "Buka Riwayat Servis Saya", href: "/portal?tab=history", actionType: "booking" },
        ],
      });
    }

    if (norm.includes("pilih mekanik") || norm.includes("mekanik")) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Jati Motor Atelier (MOTOCRAFT) memiliki **12 mekanik spesialis pabrikan** (3 Ducati, 3 BMW Motorrad, 3 Kawasaki, 3 Aprilia) dan **4 spesialis Detailing & Treatment**. Penugasan diatur secara internal oleh Kepala Mekanik demi pemerataan beban kerja, lalu seluruh hasil wajib lulus **QA 2-Lapis**.",
        suggestHandover: false,
        actions: [
          { label: "Kenali 21 Tim Ahli Kami", href: "/tim-ahli", actionType: "catalog" },
          { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    if (
      /\b(booking|jadwal|jam buka|operasional|alamat|lokasi|slot|servis|service|biaya|estimasi)\b/.test(
        norm
      )
    ) {
      return respondAndCache(idempotencyKey, {
        reply:
          "**Layanan & Operasional Jati Motor Atelier (MOTOCRAFT):**\n• Jam buka: Senin–Sabtu, 08:30–17:30 WIB (4 Service Bay + Detailing Studio)\n• Lokasi: Jl. Kemang Selatan Raya No. 88, Jakarta Selatan\n• Alur Transparan: Booking → Check-In QR → Inspeksi & Estimasi → Persetujuan Pelanggan → Pengerjaan & QA 2-Lapis → Pembayaran & Invoice Resmi.\n\nIngin booking servis mekanikal atau layanan detailing?",
        suggestHandover: false,
        actions: [
          { label: "Booking Servis Mekanikal", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Katalog Detailing & Treatment", href: "/layanan", actionType: "catalog" },
          { label: "Bicara dengan Mekanik", actionType: "handover" },
        ],
      });
    }

    if (/\b(poin|loyalty|member|voucher|reward)\b/.test(norm)) {
      return respondAndCache(idempotencyKey, {
        reply:
          "Program Membership **Jati Motor Atelier (MOTOCRAFT)** terdiri dari tier Bronze, Silver, dan Gold. Poin tercatat otomatis setelah pembayaran invoice terverifikasi LUNAS dan dapat ditukar voucher jasa, oli, maupun detailing.",
        suggestHandover: false,
        actions: [
          { label: "Buka Loyalty & Rewards", href: "/portal?tab=loyalty", actionType: "booking" },
        ],
      });
    }

    // 10. HONEST CLARIFICATION + DIRECT MECHANIC OPTION
    return respondAndCache(idempotencyKey, {
      reply:
        "Terima kasih atas pesan Anda. Agar jawaban selalu akurat berdasarkan data bengkel kami tanpa mengarang harga, stok, maupun spesifikasi, boleh infokan apakah Anda sedang mencari **rekomendasi spare part OEM & Aftermarket** (sebutkan model motornya, mis. Ninja ZX-4RR), **servis berkala / modifikasi**, **layanan detailing**, atau ingin **konsultasi langsung dengan mekanik spesialis**?",
      suggestHandover: true,
      actions: DEFAULT_QUICK_REPLIES,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pesan chat." }, { status: 500 });
  }
}
