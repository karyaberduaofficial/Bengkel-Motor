import { NextResponse } from "next/server";
import { z } from "zod";
import { FULL_CATALOG_PRODUCTS } from "@/data/catalog-products";
import { INITIAL_DETAILING_SERVICES } from "@/data/detailing-services";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import { formatIdr, getAvailableStock } from "@/lib/format";
import type { ChatActionLink, ChatDetailingCard, ChatProductCard } from "@/lib/types";

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  vehicleContext: z.string().optional(),
  turnCount: z.number().int().min(0).optional(),
  history: z
    .array(
      z.object({
        senderType: z.string(),
        text: z.string(),
      })
    )
    .max(12)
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

function toProductCard(p: (typeof FULL_CATALOG_PRODUCTS)[number]): ChatProductCard {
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

function toDetailingCard(s: (typeof INITIAL_DETAILING_SERVICES)[number]): ChatDetailingCard {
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

const DEFAULT_QUICK_REPLIES: ChatActionLink[] = [
  { label: "Knalpot ZX-10R", actionType: "quick_reply", prompt: "Saya mencari knalpot aftermarket untuk Kawasaki Ninja ZX-10R" },
  { label: "Layanan Detailing", actionType: "quick_reply", prompt: "Info layanan ceramic coating dan detailing motor" },
  { label: "Cek Kompatibilitas", href: "/katalog", actionType: "checker" },
  { label: "Hubungi Staf", actionType: "handover" },
];

function detectExactVehicleModel(norm: string) {
  const normCompact = compactKey(norm);
  // Sort longest model names first so "Ninja ZX-10RR" matches before "Ninja ZX-10R"
  const sorted = [...VEHICLE_MODELS].sort((a, b) => b.model.length - a.model.length);
  for (const v of sorted) {
    const modelNorm = normalizeText(v.model);
    const modelComp = compactKey(v.model);
    // Also match common shorthand like "zx10r" -> "ninjazx10r", "s1000rr" -> "s1000rr"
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak valid." }, { status: 400 });
    }

    const original = parsed.data.message.trim();
    const norm = normalizeText(original);
    const collapsed = collapseRepeats(norm);
    const turn = parsed.data.turnCount ?? (parsed.data.history?.length ?? 0);
    const historyText = (parsed.data.history ?? [])
      .map((h) => h.text.toLowerCase())
      .join(" ");

    // 1. SAFETY-CRITICAL SYMPTOMS — never give remote mechanical guarantee
    const hitSafety = SAFETY_CRITICAL_PATTERNS.find((kw) => norm.includes(kw));
    if (hitSafety) {
      return NextResponse.json({
        safetyWarning:
          "Peringatan Keselamatan Kritis: Demi keselamatan Anda, hentikan penggunaan kendaraan apabila kendala memengaruhi pengereman, kemudi, kebocoran bahan bakar, atau panas mesin berlebih. Asisten chat tidak dapat memberikan diagnosis mekanis pasti tanpa pemeriksaan fisik langsung.",
        reply:
          "Terima kasih telah menyampaikan kondisi motor Anda. Karena gejala ini menyangkut aspek keselamatan kritis, mohon jadwalkan inspeksi fisik bersama teknisi kami di Jati Motor Atelier (MOTOCRAFT) atau teruskan langsung ke staf teknis kami. Anda dapat melampirkan foto atau video singkat gejala melalui ikon klip kertas di bawah.",
        suggestHandover: true,
        actions: [
          { label: "Hubungkan ke Staf Teknis", actionType: "handover" },
          { label: "Booking Inspeksi Fisik", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 2. EXPLICIT REQUEST FOR HUMAN STAFF HANDOVER
    if (
      /\b(bicara dengan staf|hubungi staf|minta staf|operator|admin manusia|cs manusia|sambungkan ke staf|butuh mekanik langsung)\b/.test(
        norm
      )
    ) {
      return NextResponse.json({
        reply:
          "Tentu, saya siap meneruskan percakapan ini kepada tim teknis Jati Motor Atelier (MOTOCRAFT). Seluruh riwayat pesan, lampiran, dan konteks motor Anda akan terbawa utuh agar staf kami dapat langsung membantu.",
        suggestHandover: true,
        actions: [
          { label: "Teruskan Percakapan ke Staf", actionType: "handover" },
          { label: "Jadwalkan Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 3. GREETINGS, SMALL TALK, GRATITUDE & FAREWELLS
    if (/\b(sampai jumpa|dadah|bye|selamat tinggal|pamit)\b/.test(norm)) {
      const farewells = [
        "Sampai jumpa kembali! Terima kasih telah menghubungi Jati Motor Atelier (MOTOCRAFT). Pastikan selalu berkendara dengan aman—kami siap membantu kapan pun motor Anda membutuhkan servis, spare part, atau detailing.",
        "Baik, sampai bertemu lagi di Jati Motor Atelier (MOTOCRAFT)! Semoga perjalanan Anda aman dan nyaman selalu.",
      ];
      return NextResponse.json({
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
        "Sama-sama! Senang bisa membantu Anda di Jati Motor Atelier (MOTOCRAFT). Apakah ada hal lain terkait spare part, detailing & treatment, atau jadwal booking yang ingin Anda tanyakan?",
        "Dengan senang hati! Jika butuh cek kompatibilitas part, booking detailing, atau diskusi langsung dengan staf teknis kami, silakan lanjutkan di sini.",
      ];
      return NextResponse.json({
        reply: thanksReplies[turn % thanksReplies.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    if (/\b(apa kabar|gimana kabar|kabar baik|how are you)\b/.test(norm)) {
      return NextResponse.json({
        reply:
          "Kabar baik, terima kasih sudah bertanya! Tim bengkel & Detailing Studio Jati Motor Atelier (MOTOCRAFT) hari ini siap melayani penuh. Bagaimana kondisi motor Anda hari ini?",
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
        `${timePrefix} Selamat datang di Jati Motor Atelier (MOTOCRAFT). Ada yang bisa kami bantu hari ini? Anda dapat menanyakan rekomendasi spare part sesuai model motor, layanan cuci & detailing/coating, jadwal servis, atau berbicara langsung dengan staf kami.`,
        `${timePrefix} Senang menyapa Anda di Jati Motor Atelier (MOTOCRAFT). Silakan sebutkan jenis motor dan kebutuhan Anda (misalnya knalpot aftermarket Kawasaki Ninja ZX-10R atau paket Ceramic Coating), saya akan langsung tampilkan katalog yang cocok di sini.`,
        `${timePrefix} Terima kasih telah menghubungi Jati Motor Atelier (MOTOCRAFT). Pilih topik cepat di bawah ini atau langsung ketik kebutuhan servis, spare part, maupun treatment motor Anda.`,
      ];

      return NextResponse.json({
        reply: greetingVariants[turn % greetingVariants.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    // 4. DETAILING, WASH & TREATMENT QUERIES -> RETURN REAL INTERACTIVE DETAILING CARDS (Point 10C)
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
        if (norm.includes("track") || norm.includes("sirkuit")) {
          if (svc.slug.includes("track")) score += 10;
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

      return NextResponse.json({
        reply: `Berikut rekomendasi layanan resmi dari **Detailing & Treatment Studio Jati Motor Atelier (MOTOCRAFT)** yang ditangani oleh 4 spesialis detailing khusus kami.\n\nSalah satu pilihan relevan adalah **${lead.name}** (${leadPrice}, estimasi ${lead.estimatedDuration}). Klik **"Lihat Detail / Booking"** langsung pada kartu di bawah tanpa meninggalkan ruang chat ini — harga final selalu dikonfirmasi sebelum pengerjaan dimulai.`,
        detailingServices: cards,
        suggestHandover: false,
        actions: [
          { label: "Buka Semua 11 Layanan Detailing", href: "/layanan", actionType: "catalog" },
          { label: "Konsultasi dengan Staf Detailing", actionType: "handover" },
        ],
      });
    }

    // 5. SPARE PART & COMPATIBILITY QUERIES WITH STRICT VEHICLE MATCHING (Point 10B & 10C)
    const categoryKeywords: { terms: string[]; category: string; label: string }[] = [
      { terms: ["knalpot", "exhaust", "muffler", "silencer", "akrapovic", "sc-project", "termignoni", "yoshimura", "arrow", "leovince"], category: "Exhaust System", label: "Exhaust System" },
      { terms: ["rem", "kampas", "kaliper", "cakram", "rotor", "brembo", "brake", "master rem"], category: "Brake System", label: "Brake System" },
      { terms: ["shock", "suspensi", "fork", "ohlins", "suspension", "per"], category: "Suspension", label: "Suspension" },
      { terms: ["stang", "setang", "handlebar", "clip-on", "damper", "steering", "kemudi"], category: "Handlebar & Steering", label: "Handlebar & Steering" },
      { terms: ["footstep", "rearset", "pijakan", "gilles", "bonamici"], category: "Footstep & Rearset", label: "Footstep & Rearset" },
      { terms: ["fairing", "body", "winglet", "windshield", "windscreen", "carbon", "karbon"], category: "Body Kit & Fairing", label: "Body Kit & Fairing" },
      { terms: ["ban", "velg", "tire", "wheel", "pirelli", "michelin", "marchesini", "oz"], category: "Wheel & Tire", label: "Wheel & Tire" },
      { terms: ["lampu", "led", "aki", "battery", "baterai", "kelistrikan", "yuasa", "busi"], category: "Lighting & Electrical", label: "Lighting & Electrical" },
      { terms: ["filter udara", "air filter", "intake", "bmc", "sprint filter", "k&n"], category: "Air Filter & Intake", label: "Air Filter & Intake" },
      { terms: ["oli", "oil", "filter oli", "motul", "shell", "pelumas", "coolant", "mesin"], category: "Engine, Oil & Filters", label: "Engine, Oil & Filters" },
      { terms: ["rantai", "sprocket", "gir", "chain", "did", "drivetrain"], category: "Chain & Sprocket", label: "Chain & Sprocket" },
      { terms: ["slider", "guard", "pelindung", "radiator guard", "gb racing", "crash"], category: "Protection Accessories", label: "Protection Accessories" },
    ];

    const exactBike = detectExactVehicleModel(norm);
    const detectedMakes = ["Ducati", "BMW Motorrad", "Kawasaki", "Aprilia"].filter((mk) => {
      const short = mk === "BMW Motorrad" ? "bmw" : mk.toLowerCase();
      return norm.includes(short);
    });
    const detectedMake = exactBike?.make || detectedMakes[0];

    const detectedType =
      norm.includes("oem") || norm.includes("asli pabrik")
        ? "Genuine OEM"
        : norm.includes("modif") || norm.includes("racing") || norm.includes("upgrade")
        ? "Modifikasi"
        : norm.includes("aftermarket")
        ? "Aftermarket"
        : undefined;

    const matchedCat = categoryKeywords.find((c) => c.terms.some((t) => norm.includes(t)));
    const directProductIntent =
      Boolean(matchedCat) ||
      /\b(harga|stok|beli|cari|katalog|sparepart|spare part|suku cadang|rekomendasi part)\b/.test(norm);

    if (directProductIntent) {
      let candidates = FULL_CATALOG_PRODUCTS;
      if (matchedCat) {
        candidates = candidates.filter((p) => p.category === matchedCat.category);
      }

      // STRICT COMPATIBILITY RULE (Point 10C): NEVER show incompatible parts when a bike/make is specified!
      if (exactBike) {
        const exactModelMatches = candidates.filter((p) =>
          p.fitments.some(
            (f) =>
              f.make === exactBike.make &&
              f.model.toLowerCase() === exactBike.model.toLowerCase()
          )
        );
        if (exactModelMatches.length > 0) {
          candidates = exactModelMatches;
        } else {
          // If exact model has 0 matches in that exact sub-filter, restrict strictly to same manufacturer & explain honestly
          const sameMake = candidates.filter(
            (p) =>
              p.featuredForMake === exactBike.make ||
              p.fitments.some((f) => f.make === exactBike.make)
          );
          if (sameMake.length === 0) {
            return NextResponse.json({
              reply: `Saat ini belum ditemukan produk terverifikasi di kategori **${
                matchedCat?.label || "tersebut"
              }** yang memiliki data kompatibilitas langsung untuk **${exactBike.make} ${
                exactBike.model
              }**. Demi keamanan, saya tidak menampilkan produk yang tidak kompatibel. Anda dapat menghubungi staf teknis kami untuk pengecekan fitment atau pemesanan khusus.`,
              suggestHandover: true,
              actions: [
                {
                  label: `Buka Checker ${exactBike.model}`,
                  href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
                  actionType: "checker",
                },
                { label: "Tanya Staf Fitment", actionType: "handover" },
              ],
            });
          }
          candidates = sameMake;
        }
      } else if (detectedMake) {
        candidates = candidates.filter(
          (p) =>
            p.featuredForMake === detectedMake ||
            p.fitments.some((f) => f.make === detectedMake)
        );
      }

      if (detectedType) {
        const byType = candidates.filter((p) => p.type === detectedType);
        if (byType.length > 0) {
          candidates = byType;
        } else if (detectedType === "Aftermarket") {
          // Include performance Modifikasi for that exact bike if aftermarket specific model had 1 item
          const alt = candidates.filter((p) => p.type === "Aftermarket" || p.type === "Modifikasi");
          if (alt.length > 0) candidates = alt;
        }
      }

      const tokens = norm.split(" ").filter((t) => t.length >= 3);
      const scored = candidates
        .map((p) => {
          const hay = `${p.name} ${p.brand} ${p.sku} ${p.subcategory} ${p.fitments
            .map((f) => `${f.make} ${f.model}`)
            .join(" ")}`.toLowerCase();
          let score = tokens.reduce((acc, tk) => (hay.includes(tk) ? acc + 2 : acc), 0);
          if (
            exactBike &&
            p.fitments.some((f) => f.model.toLowerCase() === exactBike.model.toLowerCase())
          ) {
            score += 10;
          }
          return { p, score };
        })
        .sort((a, b) => b.score - a.score);

      const picks: (typeof FULL_CATALOG_PRODUCTS)[number][] = [];
      if (!detectedType) {
        for (const t of ["Aftermarket", "Genuine OEM", "Modifikasi"] as const) {
          const hit = scored.find((s) => s.p.type === t && !picks.includes(s.p));
          if (hit) picks.push(hit.p);
        }
      }
      for (const s of scored) {
        if (picks.length >= 3) break;
        if (!picks.includes(s.p)) picks.push(s.p);
      }

      const cards = picks.slice(0, 3).map(toProductCard);
      const catText = matchedCat ? `kategori **${matchedCat.label}**` : "katalog resmi kami";
      const bikeText = exactBike
        ? ` yang terverifikasi kompatibel untuk **${exactBike.make} ${exactBike.model}**`
        : detectedMake
        ? ` khusus pabrikan **${detectedMake}**`
        : "";
      const typeLabel = detectedType ? ` (${detectedType})` : "";

      const catalogLink = `/katalog?${new URLSearchParams({
        ...(matchedCat ? { category: matchedCat.category } : {}),
        ...(detectedMake ? { make: detectedMake } : {}),
        ...(exactBike ? { model: exactBike.model } : {}),
        ...(detectedType ? { type: detectedType } : {}),
      }).toString()}`;

      return NextResponse.json({
        reply: `Berikut rekomendasi produk${typeLabel} dari ${catText}${bikeText} berdasarkan data katalog & stok aktual Jati Motor Atelier (MOTOCRAFT). Klik **"Detail / Reservasi"** langsung pada kartu di bawah untuk melihat spesifikasi lengkap atau mengunci stok tanpa meninggalkan ruang chat ini.`,
        products: cards,
        suggestHandover: false,
        actions: [
          { label: "Buka Katalog Terfilter", href: catalogLink, actionType: "catalog" },
          { label: "Booking Pemasangan", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Konsultasi dengan Staf", actionType: "handover" },
        ],
      });
    }

    // 6. VEHICLE MODEL / COMPATIBILITY QUESTIONS
    if (exactBike || norm.includes("kompatibilitas") || norm.includes("cocok")) {
      if (exactBike) {
        return NextResponse.json({
          reply: `Kami mendukung penuh perawatan, detailing, dan penyediaan spare part untuk **${exactBike.make} ${exactBike.model} (${exactBike.yearFrom}–${exactBike.yearTo}, ${exactBike.engineCc} cc)**.\n\n• Rekomendasi oli: ${exactBike.basicSpecs.recommendedOil}\n• Rem depan standar: ${exactBike.basicSpecs.frontBrake}\n• Ukuran ban standar: ${exactBike.basicSpecs.tireFrontRear}\n\nAnda bisa menanyakan spare part tertentu (mis. kampas rem, knalpot, suspensi) di sini atau membuka Motorcycle Compatibility Checker.`,
          suggestHandover: false,
          actions: [
            {
              label: `Cek Part ${exactBike.model}`,
              href: `/katalog?make=${encodeURIComponent(exactBike.make)}&model=${encodeURIComponent(exactBike.model)}`,
              actionType: "checker",
            },
            { label: "Layanan Detailing", href: "/layanan", actionType: "catalog" },
          ],
        });
      }
      return NextResponse.json({
        reply:
          "Database Jati Motor Atelier (MOTOCRAFT) memuat 48 model produksi asli dari Ducati, BMW Motorrad, Kawasaki, dan Aprilia. Sebutkan nama model motor Anda agar saya menyaring part yang benar-benar cocok.",
        suggestHandover: false,
        actions: [
          { label: "Buka Compatibility Checker", href: "/katalog", actionType: "checker" },
          { label: "Lihat 48 Model Motor", href: "/kendaraan", actionType: "catalog" },
        ],
      });
    }

    // 7. MULTI-TURN SYMPTOM & MAINTENANCE CONSULTATION
    if (
      /\b(keluhan|bergetar|bunyi|berdecit|susah hidup|susah starter|brebet|keras|rembes|oleng|servis rutin|perawatan)\b/.test(
        norm
      )
    ) {
      const knowsBike =
        Boolean(exactBike || detectedMake) ||
        /\b(panigale|zx-10r|zx10r|s1000rr|rsv4|multistrada|monster|z900|rs660)\b/.test(historyText);

      const safeInitialTips =
        norm.includes("starter") || norm.includes("hidup")
          ? "Sebagai pemeriksaan awal yang aman, periksa apakah tegangan aki drop saat tombol starter ditekan, posisi side-stand switch, dan kill switch."
          : norm.includes("rembes") || norm.includes("keras")
          ? "Sebagai pemeriksaan awal yang aman, amati apakah ada bekas oli pada tabung fork atau sekitar seal shock dan pastikan tidak menetes ke piringan cakram."
          : "Sebagai langkah awal yang aman, catat kapan gejala muncul (kecepatan rendah, pengereman, atau suhu panas) serta periksa tekanan ban dan level cairan.";

      const nextQuestion = knowsBike
        ? "Apakah gejala muncul terus-menerus atau pada kondisi tertentu? Anda juga bisa melampirkan foto/video singkat lewat ikon klip kertas agar staf teknis kami dapat membantu."
        : "Agar saya dapat membantu lebih terarah, boleh infokan merek, model, dan tahun produksi motor Anda?";

      return NextResponse.json({
        reply: `Baik, saya catat keluhan motor Anda. ${safeInitialTips}\n\n${nextQuestion}\n\n*Catatan: Untuk kepastian diagnosis mekanis, pemeriksaan fisik langsung oleh mekanik tetap diperlukan.*`,
        suggestHandover: true,
        actions: [
          { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Hubungkan ke Staf Teknis", actionType: "handover" },
        ],
      });
    }

    // 8. POLICIES: WARRANTY, MECHANIC ASSIGNMENT, HOURS, LOYALTY, SERVICE HISTORY
    if (norm.includes("garansi") || norm.includes("warranty")) {
      return NextResponse.json({
        reply:
          "Jati Motor Atelier (MOTOCRAFT) memberikan **Garansi Pengerjaan 3×24 Jam** (72 jam sejak serah terima) yang tertaut ke Work Order & Invoice resmi, serta garansi khusus untuk layanan Ceramic Coating & PPF. Pengajuan klaim dapat dilakukan dari Digital Service Passport.",
        suggestHandover: false,
        actions: [
          { label: "Buka Riwayat & Garansi", href: "/portal?tab=history", actionType: "booking" },
          { label: "Hubungi Staf", actionType: "handover" },
        ],
      });
    }

    if (norm.includes("riwayat") || norm.includes("history") || norm.includes("invoice")) {
      return NextResponse.json({
        reply:
          "Seluruh riwayat servis mekanikal maupun detailing kendaraan Anda (termasuk temuan mekanik, foto dokumentasi sebelum/sesudah, hasil QA Kepala Mekanik, status pembayaran, dan PDF Invoice resmi) tersimpan permanen pada menu **Riwayat Servis Kendaraan** di Portal Pelanggan.",
        suggestHandover: false,
        actions: [
          { label: "Buka Riwayat Servis Saya", href: "/portal?tab=history", actionType: "booking" },
        ],
      });
    }

    if (norm.includes("pilih mekanik") || norm.includes("mekanik")) {
      return NextResponse.json({
        reply:
          "Jati Motor Atelier (MOTOCRAFT) memiliki **12 mekanik spesialis pabrikan** (3 Ducati, 3 BMW Motorrad, 3 Kawasaki, 3 Aprilia) serta **4 spesialis Detailing & Treatment**. Penugasan diatur secara internal oleh Kepala Mekanik demi pemerataan beban kerja dan ketepatan kompetensi, lalu seluruh pekerjaan wajib lulus **QA 2-Lapis**.",
        suggestHandover: false,
        actions: [
          { label: "Kenali 21 Tim Ahli Kami", href: "/tim-ahli", actionType: "catalog" },
          { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    if (/\b(booking|jadwal|jam buka|operasional|alamat|lokasi|slot|servis|service|biaya|estimasi)\b/.test(norm)) {
      return NextResponse.json({
        reply:
          "**Layanan & Operasional Jati Motor Atelier (MOTOCRAFT):**\n• Jam buka: Senin–Sabtu, 08:30–17:30 WIB (4 Service Bay + Detailing Studio)\n• Lokasi: Jl. Kemang Selatan Raya No. 88, Jakarta Selatan\n• Transparansi Harga: Estimasi & harga final selalu dikonfirmasi dan disetujui pelanggan sebelum pengerjaan dimulai.\n\nApakah Anda ingin menjadwalkan servis mekanikal atau perawatan detailing?",
        suggestHandover: false,
        actions: [
          { label: "Booking Servis Mekanikal", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Katalog Detailing & Treatment", href: "/layanan", actionType: "catalog" },
          { label: "Bicara dengan Staf", actionType: "handover" },
        ],
      });
    }

    if (/\b(poin|loyalty|member|voucher|reward)\b/.test(norm)) {
      return NextResponse.json({
        reply:
          "Program Membership **Jati Motor Atelier (MOTOCRAFT)** terdiri dari tier Bronze, Silver, dan Gold. Poin tercatat otomatis setelah pembayaran invoice terverifikasi LUNAS dan dapat ditukar voucher jasa, oli, maupun detailing.",
        suggestHandover: false,
        actions: [
          { label: "Buka Loyalty & Rewards", href: "/portal?tab=loyalty", actionType: "booking" },
        ],
      });
    }

    // 9. HONEST CLARIFICATION + STAFF HANDOVER
    return NextResponse.json({
      reply:
        "Terima kasih atas pesan Anda. Agar jawaban tetap akurat berdasarkan data bengkel kami tanpa mengarang harga atau spesifikasi, boleh infokan apakah Anda sedang mencari **spare part** (sebutkan model motornya), **layanan cuci/detailing/coating**, **jadwal servis**, atau ingin **berbicara langsung dengan staf**?",
      suggestHandover: true,
      actions: DEFAULT_QUICK_REPLIES,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pesan chat." }, { status: 500 });
  }
}
