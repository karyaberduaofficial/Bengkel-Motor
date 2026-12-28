import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_PRODUCTS } from "@/data/motocraft-data";
import { getAvailableStock } from "@/lib/format";

const ChatSchema = z.object({
  message: z.string().min(1).max(1200),
  vehicleContext: z.string().optional(),
});

const SAFETY_KEYWORDS = [
  "rem",
  "brake",
  "blong",
  "berdecit",
  "getar",
  "kemudi",
  "oleng",
  "stang",
  "ban bocor",
  "ban retak",
  "bocor bensin",
  "bahan bakar",
  "overheat",
  "kepanasan",
  "asap",
  "terbakar",
  "bau gosong",
  "bunyi mesin keras",
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak valid." }, { status: 400 });
    }

    const q = parsed.data.message.toLowerCase();

    // PRD Section 9.2: Safety-critical symptoms trigger cautious stop-riding advice & human handover
    const matchedSafety = SAFETY_KEYWORDS.find((kw) => q.includes(kw));
    if (matchedSafety) {
      return NextResponse.json({
        safetyWarning:
          "Peringatan Keselamatan Kritis: Demi keselamatan Anda, kami tidak menyarankan melanjutkan perjalanan atau berkendara pada kecepatan tinggi sebelum pemeriksaan fisik langsung oleh teknisi tersertifikasi. AI tidak dapat melakukan diagnosis jarak jauh.",
        reply:
          "Gejala yang Anda sebutkan berkaitan dengan komponen keselamatan kritis. Silakan jadwalkan inspeksi fisik di MOTOCRAFT (slot tercepat besok 09:00 WIB) atau tekan tombol 'Bicara dengan Staf' untuk terhubung langsung dengan Service Advisor kami.",
        suggestHandover: true,
      });
    }

    // Grounded Warranty Policy (PRD 5.14)
    if (q.includes("garansi") || q.includes("warranty")) {
      return NextResponse.json({
        reply:
          "MOTOCRAFT memberikan Garansi Pengerjaan 3×24 jam yang dihitung sejak waktu serah terima kendaraan, mengacu pada Work Order dan Invoice asli. Klaim yang valid akan dibuatkan Warranty Work Order terpisah tanpa mengubah invoice asli. Apakah Anda ingin saya arahkan ke menu Klaim Garansi?",
        suggestHandover: false,
      });
    }

    // Grounded Mechanic Assignment Rule (PRD 1.3 & 6.3)
    if (q.includes("pilih mekanik") || q.includes("mekanik")) {
      return NextResponse.json({
        reply:
          "Di MOTOCRAFT, pelanggan tidak memilih mekanik secara manual. Penugasan dilakukan internal oleh Kepala Mekanik berdasarkan sertifikasi merek (Ducati, BMW Motorrad, Kawasaki, Aprilia), kompetensi, dan beban estimasi jam kerja demi konsistensi kualitas.",
        suggestHandover: false,
      });
    }

    // Grounded Catalog & Real-Time Stock Query (PRD 9.1)
    const matchedProduct = INITIAL_PRODUCTS.find(
      (p) =>
        q.includes(p.brand.toLowerCase()) ||
        q.includes(p.sku.toLowerCase()) ||
        (q.includes("oli") && p.category.toLowerCase().includes("oli")) ||
        (q.includes("knalpot") && p.category.toLowerCase().includes("exhaust")) ||
        (q.includes("rantai") && p.category.toLowerCase().includes("rantai"))
    );
    if (matchedProduct) {
      const avail = getAvailableStock(matchedProduct);
      return NextResponse.json({
        reply: `Data katalog terverifikasi: ${matchedProduct.name} (SKU: ${matchedProduct.sku}) saat ini tersedia ${avail} unit dengan harga Rp ${matchedProduct.price.toLocaleString("id-ID")}. Sebelum reservasi, pastikan cek kecocokan persis dengan model dan tahun motor Anda di menu Katalog & Kompatibilitas.`,
        suggestHandover: false,
      });
    }

    // Grounded Booking / Jam Operasional / Loyalty
    if (q.includes("booking") || q.includes("jadwal") || q.includes("jam") || q.includes("slot")) {
      return NextResponse.json({
        reply:
          "Jam operasional MOTOCRAFT adalah Senin–Sabtu pukul 08:30–17:30 WIB dengan 4 service bay. Anda dapat memesan slot kedatangan melalui menu Booking Servis di Portal Pelanggan—ketersediaan slot dihitung otomatis dari kapasitas bay dan estimasi durasi kerja.",
        suggestHandover: false,
      });
    }

    if (q.includes("poin") || q.includes("loyalty") || q.includes("member")) {
      return NextResponse.json({
        reply:
          "Program Loyalty MOTOCRAFT terdiri dari tier Bronze, Silver, dan Gold. Poin diberikan otomatis setelah pembayaran invoice terkonfirmasi LUNAS (dan disesuaikan proporsional bila terjadi refund), serta dapat ditukar dengan voucher jasa, oli, inspeksi, maupun detailing.",
        suggestHandover: false,
      });
    }

    // PRD 9.2: When uncertain / outside approved KB, state limitation and offer human handover
    return NextResponse.json({
      reply:
        "Saya tidak dapat memverifikasi jawaban pasti atas pertanyaan tersebut dari basis pengetahuan resmi MOTOCRAFT, dan saya tidak akan membuat asumsi harga, stok, atau diagnosis teknis. Silakan tekan tombol 'Bicara dengan Staf' agar Service Advisor kami dapat membantu Anda secara langsung.",
      suggestHandover: true,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan." }, { status: 500 });
  }
}
