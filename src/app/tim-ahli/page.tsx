import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { STAFF_DIRECTORY } from "@/data/motocraft-data";

export default function TimAhliPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main id="main-content" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex-1 w-full space-y-12">
        {/* Our People & Expertise (PRD 5.17) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mc-eyebrow">Our People &amp; Expertise</div>
              <h1 className="font-display text-3xl font-bold mt-1">
                Tim Ahli, Sertifikasi &amp; Standar Kompetensi
              </h1>
              <p className="text-xs sm:text-sm text-muted max-w-2xl mt-2">
                Hanya personel dan sertifikasi terverifikasi yang dipublikasikan. Demi konsistensi kualitas, pelanggan tidak memilih mekanik secara manual—penugasan diatur internal oleh Kepala Mekanik berdasarkan kompetensi, sertifikasi, dan beban jam kerja.
              </p>
            </div>
            <Link href="/portal?tab=booking" className="mc-btn-primary text-xs">
              Booking Servis Sekarang
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {STAFF_DIRECTORY.map((s) => (
              <article key={s.id} className="mc-panel p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-graphite to-obsidian border border-bronze/45 flex flex-col items-center justify-center shrink-0">
                    <span className="font-display font-bold text-lg text-bronze">{s.initials}</span>
                    <span className="text-[9px] text-muted">TERVERIFIKASI</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-bold text-base truncate">{s.name}</h2>
                    </div>
                    <div className="text-xs text-bronze font-semibold">{s.role}</div>
                    <div className="text-[11px] text-muted mt-0.5">
                      Pengalaman {s.experience} • Spesialis {s.specialization}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-muted leading-relaxed">{s.bio}</p>

                <div className="pt-3 border-t border-slate/50 space-y-1.5 text-xs">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)]">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{s.credential}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>Penerbit: {s.issuer}</span>
                    <span className="font-mono">Aktif s/d {s.validUntil}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Workshop Facilities & Contact (PRD 4.1) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 mc-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <img
              src="/images/motocraft/workshop_service.jpg"
              alt="Service bay hidrolik MOTOCRAFT"
              className="w-full h-full min-h-[240px] object-cover"
            />
            <img
              src="/images/motocraft/workshop_garage.jpg"
              alt="Area pengerjaan superbike MOTOCRAFT"
              className="w-full h-full min-h-[240px] object-cover border-t sm:border-t-0 sm:border-l border-slate/60"
            />
          </div>

          <div className="lg:col-span-5 mc-panel p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="mc-eyebrow">Fasilitas Bengkel &amp; Lokasi</div>
              <h2 className="font-display text-2xl font-bold">MOTOCRAFT Flagship Workshop</h2>
              <ul className="space-y-2 text-xs text-muted">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0" />
                  4 Service Bay hidrolik presisi khusus motor kapasitas besar
                </li>
                <li className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-bronze shrink-0" />
                  Kunci torsi digital terkalibrasi, special tools Ducati/BMW/Kawasaki/Aprilia
                </li>
                <li className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-bronze shrink-0" />
                  Customer Lounge nyaman dengan layar status servis real-time
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-bronze shrink-0" />
                  Senin–Sabtu, 08:30–17:30 WIB (Kunjungan via booking slot terverifikasi)
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-bronze shrink-0" />
                  Area Jakarta Selatan, DKI Jakarta
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-4 border-t border-slate/60">
              <Link href="/portal?tab=booking" className="mc-btn-primary text-xs flex-1">
                Jadwalkan Kunjungan
              </Link>
              <Link href="/portal?tab=chat" className="mc-btn-secondary text-xs">
                Hubungi Live Chat
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
