import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, Info, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { STAFF_DIRECTORY } from "@/data/motocraft-data";

export default function TimAhliPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main
        id="main-content"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex-1 w-full space-y-10"
      >
        {/* Header Section */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mc-eyebrow">Tim Ahli &amp; Operasional • Jati Motor Atelier (MOTOCRAFT)</div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ivory mt-1">
                Tim Pemilik, Kepala Mekanik, Teknisi, Admin &amp; Kasir
              </h1>
              <p className="text-xs sm:text-sm text-muted max-w-3xl mt-2 leading-relaxed">
                Menghimpun tenaga profesional dari berbagai latar belakang daerah di Indonesia
                dengan standar kerja presisi. Demi menjaga konsistensi kualitas dan pembagian beban
                kerja, penugasan mekanik diatur secara internal oleh Kepala Mekanik berdasarkan
                kompetensi model dan kapasitas bay.
              </p>
            </div>
            <Link href="/portal?tab=booking" className="mc-btn-primary h-10 text-xs">
              Booking Servis Sekarang
            </Link>
          </div>

          {/* Transparent Representative Portrait Notice (Requirement 12: Honest Identity) */}
          <div className="mc-panel-subtle p-3.5 text-xs text-muted flex items-start gap-2.5">
            <Info className="w-4 h-4 text-bronze shrink-0 mt-0.5" />
            <span>
              <strong className="text-ivory">Catatan Transparansi Profil:</strong> Foto profil pada
              halaman ini menggunakan potret profesional berlisensi sebagai representasi visual
              peran tim sembari pemutakhiran dokumentasi fotografi resmi internal bengkel. Kompetensi
              yang ditampilkan mengacu pada ruang lingkup tugas internal Jati Motor Atelier.
            </span>
          </div>

          {/* 8 Diverse Indonesian Staff Profiles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STAFF_DIRECTORY.map((s) => (
              <article key={s.id} className="mc-panel overflow-hidden flex flex-col h-full">
                <div className="relative aspect-square w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
                  <img
                    src={s.photoUrl}
                    alt={`Potret representatif ${s.name} — ${s.role}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-[#0e1116]/90 text-[#f2efe9] border border-[#c29659]/60 backdrop-blur-sm shadow-sm">
                    {s.department}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div>
                    <h2 className="font-display font-bold text-base text-ivory leading-snug">
                      {s.name}
                    </h2>
                    <div className="text-xs font-semibold text-bronze mt-0.5">{s.role}</div>
                    <div className="text-[11.5px] text-muted mt-1">
                      {s.experience} • Asal: {s.originRegion}
                    </div>
                  </div>

                  <p className="text-xs text-muted leading-relaxed">{s.bio}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {s.competencies.map((comp) => (
                      <span
                        key={comp}
                        className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-3 border-t border-[color:var(--mc-line)] space-y-1 text-[11px]">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{s.trainingStandard}</span>
                    </div>
                    <div className="text-muted">Fokus: {s.specialization}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Workshop Facilities & Contact */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 mc-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <img
              src="/images/motocraft/workshop_service.jpg"
              alt="Service bay hidrolik Jati Motor Atelier MOTOCRAFT"
              loading="lazy"
              className="w-full h-full min-h-[240px] object-cover object-center"
            />
            <img
              src="/images/motocraft/workshop_garage.jpg"
              alt="Area pengerjaan motor premium Jati Motor Atelier MOTOCRAFT"
              loading="lazy"
              className="w-full h-full min-h-[240px] object-cover object-center border-t sm:border-t-0 sm:border-l border-[color:var(--mc-line)]"
            />
          </div>

          <div className="lg:col-span-5 mc-panel p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="mc-eyebrow">Fasilitas Bengkel &amp; Lokasi</div>
              <h2 className="font-display text-2xl font-bold text-ivory">
                Jati Motor Atelier (MOTOCRAFT) — Flagship Workshop
              </h2>
              <ul className="space-y-2.5 text-xs text-muted">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0" />
                  <span>4 Service Bay hidrolik presisi khusus motor kapasitas menengah &amp; besar</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Wrench className="w-4 h-4 text-bronze shrink-0" />
                  <span>Kunci torsi digital terkalibrasi &amp; special tools Ducati/BMW/Kawasaki/Aprilia</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-bronze shrink-0" />
                  <span>Customer Lounge nyaman dengan pemantauan status servis real-time</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-bronze shrink-0" />
                  <span>Senin–Sabtu, 08:30–17:30 WIB (Kunjungan via booking slot terverifikasi)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-bronze shrink-0" />
                  <span>Jl. Kemang Selatan Raya No. 88, Jakarta Selatan</span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-[color:var(--mc-line)]">
              <Link href="/portal?tab=booking" className="mc-btn-primary h-10 text-xs w-full">
                Jadwalkan Servis
              </Link>
              <Link href="/portal?tab=chat" className="mc-btn-secondary h-10 text-xs w-full">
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
