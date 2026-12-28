import { NextResponse } from "next/server";
import { z } from "zod";
import { FULL_CATALOG_PRODUCTS } from "@/data/catalog-products";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import { getAvailableStock } from "@/lib/format";
import type { ChatActionLink, ChatProductCard } from "@/lib/types";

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
  { label: "Cari Spare Part", actionType: "quick_reply", prompt: "Rekomendasi kampas rem dan oli mesin" },
  { label: "Cek Kompatibilitas", href: "/katalog", actionType: "checker" },
  { label: "Jadwalkan Servis", href: "/portal?tab=booking", actionType: "booking" },
  { label: "Hubungi Staf", actionType: "handover" },
];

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

    // 1. SAFETY-CRITICAL SYMPTOMS — highest priority (never diagnose remotely, advise safe stop + staff handover)
    const hitSafety = SAFETY_CRITICAL_PATTERNS.find((kw) => norm.includes(kw));
    if (hitSafety) {
      return NextResponse.json({
        safetyWarning:
          "Peringatan Keselamatan Kritis: Demi keselamatan Anda, hentikan penggunaan kendaraan apabila kendala memengaruhi pengereman, kemudi, kebocoran bahan bakar, atau panas mesin berlebih. Sistem chat tidak dapat memberikan diagnosis mekanis pasti maupun jaminan aman berkendara tanpa pemeriksaan fisik langsung.",
        reply:
          "Terima kasih telah menyampaikan kondisi kendaraan Anda secara detail. Karena gejala ini menyangkut sistem keselamatan kritis, langkah paling aman adalah melakukan inspeksi fisik bersama teknisi kami di Jati Motor Atelier (MOTOCRAFT). Jika memungkinkan, Anda juga dapat melampirkan foto atau video singkat gejala melalui tombol lampiran di bawah agar staf teknis kami segera meninjaunya.",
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
          "Tentu, saya siap menyambungkan Anda dengan tim teknis Jati Motor Atelier (MOTOCRAFT). Riwayat percakapan dan konteks kendaraan Anda akan diteruskan secara utuh agar staf kami dapat langsung membantu tanpa Anda perlu mengulang dari awal. Tekan tombol di bawah untuk meneruskan percakapan sekarang.",
        suggestHandover: true,
        actions: [
          { label: "Teruskan Percakapan ke Staf", actionType: "handover" },
          { label: "Jadwalkan Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    // 3. GREETINGS, SMALL TALK, GRATITUDE & FAREWELLS (Point 2A — varied natural humanist responses)
    const isFarewell = /\b(sampai jumpa|dadah|bye|selamat tinggal|pamit)\b/.test(norm);
    if (isFarewell) {
      const farewells = [
        "Sampai jumpa kembali! Terima kasih telah menghubungi Jati Motor Atelier (MOTOCRAFT). Pastikan selalu berkendara dengan aman—kami siap membantu kapan pun motor Anda membutuhkan perawatan.",
        "Baik, sampai bertemu lagi di Jati Motor Atelier (MOTOCRAFT)! Semoga perjalanan Anda lancar dan aman selalu. Jika ada pertanyaan lanjutan nanti, silakan sapa kami kembali di sini.",
      ];
      return NextResponse.json({
        reply: farewells[turn % farewells.length],
        suggestHandover: false,
        actions: [
          { label: "Lihat Katalog Spare Part", href: "/katalog", actionType: "catalog" },
          { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    const isThanks =
      /\b(terima kasih|terimakasih|makasih|makasi|thank|thanks|thx|trims|trimakasih|tengkyu)\b/.test(
        collapsed
      ) && norm.split(" ").length <= 7;
    if (isThanks) {
      const thanksReplies = [
        "Sama-sama! Senang bisa membantu Anda di Jati Motor Atelier (MOTOCRAFT). Apakah masih ada hal lain terkait servis, kecocokan spare part, atau jadwal kunjungan yang ingin Anda tanyakan?",
        "Dengan senang hati! Jika nanti Anda butuh cek kompatibilitas part, estimasi layanan, atau ingin berbicara langsung dengan staf teknis kami, tinggal balas di sini ya.",
      ];
      return NextResponse.json({
        reply: thanksReplies[turn % thanksReplies.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    const isHowAreYou = /\b(apa kabar|gimana kabar|kabar baik|how are you)\b/.test(norm);
    if (isHowAreYou) {
      return NextResponse.json({
        reply:
          "Kabar baik, terima kasih sudah bertanya! Tim Jati Motor Atelier (MOTOCRAFT) hari ini siap melayani penuh di 4 service bay. Bagaimana kondisi motor Anda hari ini—apakah ada jadwal servis berkala, pencarian spare part, atau keluhan yang ingin didiskusikan?",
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
      else if (norm.includes("assalamualaikum")) timePrefix = "Waalaikumsalam warahmatullahi wabarakatuh!";

      const greetingVariants = [
        `${timePrefix} Selamat datang di Jati Motor Atelier (MOTOCRAFT). Ada yang bisa kami bantu hari ini? Apakah Anda ingin berkonsultasi mengenai servis motor, pencarian spare part OEM/aftermarket, cek kompatibilitas kendaraan, atau jadwal booking?`,
        `${timePrefix} Senang menyapa Anda di Jati Motor Atelier (MOTOCRAFT). Silakan ceritakan kebutuhan motor Anda hari ini—mulai dari perawatan berkala, pengecekan kecocokan suku cadang untuk Ducati/BMW/Kawasaki/Aprilia, hingga konsultasi langsung dengan staf teknis kami.`,
        `${timePrefix} Terima kasih telah menghubungi Jati Motor Atelier (MOTOCRAFT). Anda dapat langsung menanyakan spare part tertentu, keluhan berkendara, estimasi layanan, atau memilih topik cepat di bawah ini.`,
      ];

      return NextResponse.json({
        reply: greetingVariants[turn % greetingVariants.length],
        suggestHandover: false,
        actions: DEFAULT_QUICK_REPLIES,
      });
    }

    // 4. SPARE PART & CATALOG QUERIES WITH REAL HD PRODUCT CARDS (Point 2B)
    const categoryKeywords: { terms: string[]; category: string; label: string }[] = [
      { terms: ["knalpot", "exhaust", "muffler", "silencer", "akrapovic", "sc-project", "termignoni", "yoshimura"], category: "Exhaust System", label: "Exhaust System" },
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

    const detectedMakes = ["Ducati", "BMW Motorrad", "Kawasaki", "Aprilia"].filter((mk) => {
      const short = mk === "BMW Motorrad" ? "bmw" : mk.toLowerCase();
      return norm.includes(short);
    });
    const detectedMake = detectedMakes[0];

    const detectedType = norm.includes("oem") || norm.includes("asli pabrik")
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
      if (detectedMake) {
        const byMake = candidates.filter(
          (p) => p.featuredForMake === detectedMake || p.fitments.some((f) => f.make === detectedMake)
        );
        if (byMake.length > 0) candidates = byMake;
      }
      if (detectedType) {
        const byType = candidates.filter((p) => p.type === detectedType);
        if (byType.length > 0) candidates = byType;
      }

      // Score by keyword relevance in name / brand / sku / model
      const tokens = norm.split(" ").filter((t) => t.length >= 3);
      const scored = candidates
        .map((p) => {
          const hay = `${p.name} ${p.brand} ${p.sku} ${p.subcategory} ${p.fitments.map((f) => f.model).join(" ")}`.toLowerCase();
          const score = tokens.reduce((acc, tk) => (hay.includes(tk) ? acc + 2 : acc), 0);
          return { p, score };
        })
        .sort((a, b) => b.score - a.score);

      // Pick diverse types (e.g., OEM + Aftermarket + Modifikasi) when no single type forced
      const picks: (typeof FULL_CATALOG_PRODUCTS)[number][] = [];
      if (!detectedType) {
        for (const t of ["Genuine OEM", "Aftermarket", "Modifikasi"] as const) {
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
      const makePrompt = detectedMake
        ? ` untuk pabrikan **${detectedMake}**`
        : "";
      const followUp = detectedMake
        ? "Apakah Anda ingin saya bantu cek kecocokan untuk model & tahun produksi tertentu, atau langsung menjadwalkan pemasangan di bengkel?"
        : "Boleh infokan merek, model, dan tahun motor Anda (mis. Ducati Panigale V4 2023 atau Kawasaki ZX-10R 2024) agar saya pastikan kompatibilitasnya 100% akurat?";

      const catalogLink = matchedCat
        ? `/katalog?category=${encodeURIComponent(matchedCat.category)}${detectedMake ? `&make=${encodeURIComponent(detectedMake)}` : ""}`
        : `/katalog${detectedMake ? `?make=${encodeURIComponent(detectedMake)}` : ""}`;

      return NextResponse.json({
        reply: `Berikut pilihan produk terverifikasi dari ${catText}${makePrompt} yang tersedia di Jati Motor Atelier (MOTOCRAFT) beserta informasi harga, stok aktual, dan kompatibilitasnya:\n\n${followUp}`,
        products: cards,
        suggestHandover: false,
        actions: [
          { label: "Buka Katalog Terfilter", href: catalogLink, actionType: "catalog" },
          { label: "Cek Kompatibilitas Motor", href: "/katalog", actionType: "checker" },
          { label: "Booking Pemasangan", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Konsultasi dengan Staf", actionType: "handover" },
        ],
      });
    }

    // 5. VEHICLE MODEL / COMPATIBILITY QUESTIONS
    const matchedBike = VEHICLE_MODELS.find(
      (v) =>
        norm.includes(v.model.toLowerCase()) ||
        (detectedMake && norm.includes("kompatibilitas"))
    );
    if (matchedBike || norm.includes("kompatibilitas") || norm.includes("cocok")) {
      if (matchedBike) {
        return NextResponse.json({
          reply: `Kami mendukung penuh perawatan dan penyediaan spare part untuk **${matchedBike.make} ${matchedBike.model} (${matchedBike.yearFrom}–${matchedBike.yearTo}, ${matchedBike.engineCc} cc)**.\n\n• Rekomendasi oli pabrikan: ${matchedBike.basicSpecs.recommendedOil}\n• Rem depan standar: ${matchedBike.basicSpecs.frontBrake}\n• Ukuran ban standar: ${matchedBike.basicSpecs.tireFrontRear}\n\nAnda dapat langsung membuka Motorcycle Compatibility Checker untuk melihat seluruh part OEM, aftermarket, dan modifikasi yang terverifikasi untuk model ini.`,
          suggestHandover: false,
          actions: [
            {
              label: `Cek Part ${matchedBike.model}`,
              href: `/katalog?make=${encodeURIComponent(matchedBike.make)}&model=${encodeURIComponent(matchedBike.model)}`,
              actionType: "checker",
            },
            { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
          ],
        });
      }
      return NextResponse.json({
        reply:
          "Database Jati Motor Atelier (MOTOCRAFT) mencakup 48 model produksi asli dari Ducati, BMW Motorrad, Kawasaki, dan Aprilia. Sebutkan nama model dan tahun produksi motor Anda (atau buka halaman Katalog & Kompatibilitas), dan saya akan bantu menyaring part yang benar-benar cocok secara spesifikasi.",
        suggestHandover: false,
        actions: [
          { label: "Buka Compatibility Checker", href: "/katalog", actionType: "checker" },
          { label: "Lihat 48 Model Kendaraan", href: "/kendaraan", actionType: "catalog" },
        ],
      });
    }

    // 6. MULTI-TURN SYMPTOM & MAINTENANCE CONSULTATION (Point 2C — empathetic + 1 clarifying question)
    if (/\b(keluhan|bergetar|bunyi|berdecit|susah hidup|susah starter|brebet|keras|rembes|oleng|servis rutin|perawatan)\b/.test(norm)) {
      const knowsBike =
        Boolean(detectedMake) ||
        /\b(panigale|zx-10r|zx10r|s1000rr|rsv4|multistrada|monster|z900|rs660)\b/.test(historyText);

      const safeInitialTips = norm.includes("starter") || norm.includes("hidup")
        ? "Sebagai pemeriksaan awal yang aman, periksa apakah tegangan aki tidak drop (lampu instrumen redup saat tombol starter ditekan), posisi side-stand switch, serta kill switch."
        : norm.includes("rembes") || norm.includes("keras")
        ? "Sebagai pemeriksaan awal yang aman, amati apakah terdapat bekas oli pada tabung fork atau sekitar seal shock dan pastikan tidak menetes ke piringan rem."
        : "Sebagai langkah awal yang aman, catat kapan gejala muncul (saat kecepatan rendah, pengereman, atau suhu mesin panas) serta pastikan tekanan ban dan level cairan berada di batas wajar.";

      const nextQuestion = knowsBike
        ? "Apakah gejala tersebut muncul terus-menerus atau hanya pada kondisi tertentu (misalnya saat mesin panas atau pengereman)? Anda juga bisa mengirim foto/video singkat melalui ikon klip kertas di bawah."
        : "Agar saya dapat memberikan panduan yang lebih tepat, boleh infokan merek, model, dan tahun motor Anda saat ini?";

      return NextResponse.json({
        reply: `Baik, saya catat keluhan pada motor Anda. ${safeInitialTips}\n\n${nextQuestion}\n\n*Catatan: Untuk kepastian diagnosis mekanis, pemeriksaan fisik langsung oleh teknisi bengkel tetap diperlukan.*`,
        suggestHandover: true,
        actions: [
          { label: "Booking Inspeksi Bengkel", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Hubungkan ke Staf Teknis", actionType: "handover" },
        ],
      });
    }

    // 7. WORKSHOP POLICIES: WARRANTY, BOOKING, MECHANIC ASSIGNMENT, HOURS, LOYALTY
    if (norm.includes("garansi") || norm.includes("warranty")) {
      return NextResponse.json({
        reply:
          "Jati Motor Atelier (MOTOCRAFT) memberikan **Garansi Pengerjaan 3×24 Jam** (72 jam sejak serah terima kendaraan) yang tertaut langsung ke Work Order dan Invoice resmi. Apabila muncul kendala terkait hasil pekerjaan dalam masa garansi, Anda dapat mengajukan klaim di Digital Service Passport dan Kepala Mekanik akan menerbitkan Warranty Work Order terpisah tanpa mengubah invoice asli.",
        suggestHandover: false,
        actions: [
          { label: "Buka Passport & Garansi", href: "/portal?tab=passport", actionType: "booking" },
          { label: "Hubungi Staf", actionType: "handover" },
        ],
      });
    }

    if (norm.includes("pilih mekanik") || norm.includes("mekanik")) {
      return NextResponse.json({
        reply:
          "Di Jati Motor Atelier (MOTOCRAFT), pelanggan tidak memilih mekanik secara manual demi menjaga kualitas dan pemerataan beban kerja. Kepala Mekanik menugaskan teknisi spesialis sesuai merek motor (Ducati, BMW Motorrad, Kawasaki, Aprilia) dan kapasitas shift, kemudian setiap pekerjaan wajib lulus **QA 2-Lapis** sebelum kendaraan diserahkan.",
        suggestHandover: false,
        actions: [
          { label: "Kenali Tim Ahli Kami", href: "/tim-ahli", actionType: "catalog" },
          { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        ],
      });
    }

    if (/\b(booking|jadwal|jam buka|operasional|alamat|lokasi|slot|servis|service|biaya|estimasi)\b/.test(norm)) {
      return NextResponse.json({
        reply:
          "**Informasi Layanan & Jam Operasional Jati Motor Atelier (MOTOCRAFT):**\n• Jadwal: Senin–Sabtu, 08:30–17:30 WIB (4 Service Bay standar pabrikan)\n• Lokasi: Jl. Kemang Selatan Raya No. 88, Jakarta Selatan\n• Prosedur Transparan: Setiap pekerjaan tambahan wajib melalui persetujuan estimasi pelanggan terlebih dahulu sebelum dikerjakan.\n\nApakah Anda ingin langsung menjadwalkan slot kedatangan untuk motor Anda?",
        suggestHandover: false,
        actions: [
          { label: "Buat Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
          { label: "Lihat Katalog Spare Part", href: "/katalog", actionType: "catalog" },
          { label: "Bicara dengan Staf", actionType: "handover" },
        ],
      });
    }

    if (/\b(poin|loyalty|member|voucher|reward)\b/.test(norm)) {
      return NextResponse.json({
        reply:
          "Program Membership **Jati Motor Atelier (MOTOCRAFT)** terdiri dari tier Bronze, Silver, dan Gold. Poin tercatat otomatis setelah pembayaran invoice terverifikasi LUNAS dan dapat ditukar menjadi voucher diskon jasa, oli premium, inspeksi pra-touring, hingga detailing.",
        suggestHandover: false,
        actions: [
          { label: "Buka Loyalty & Rewards", href: "/portal?tab=loyalty", actionType: "booking" },
        ],
      });
    }

    // 8. HELPFUL HUMANIST FALLBACK WITH CLARIFICATION + DIRECT STAFF HANDOVER
    return NextResponse.json({
      reply:
        "Terima kasih atas pesan Anda. Agar saya dapat memberikan informasi yang akurat tanpa berspekulasi mengenai harga, stok, atau diagnosis teknis, boleh jelaskan sedikit lebih spesifik apakah ini terkait **pencarian spare part**, **booking servis**, **kompatibilitas motor**, atau **keluhan teknis**? Jika Anda ingin berdiskusi langsung dengan tim bengkel, saya dapat meneruskan percakapan ini ke staf Jati Motor Atelier (MOTOCRAFT) sekarang.",
      suggestHandover: true,
      actions: [
        { label: "Cari Spare Part", actionType: "quick_reply", prompt: "Tampilkan pilihan kampas rem dan oli mesin" },
        { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
        { label: "Hubungkan ke Staf Sekarang", actionType: "handover" },
      ],
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pesan chat." }, { status: 500 });
  }
}
