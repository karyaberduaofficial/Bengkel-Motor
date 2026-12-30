"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, BookOpen, CheckCircle2, Clock, ListChecks } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useMotocraft } from "@/lib/store";
import type { DeepEditorialArticle } from "@/data/articles-data";

function PanduanInner() {
  const searchParams = useSearchParams();
  const { managedArticles } = useMotocraft();
  const initialSlug = searchParams.get("article");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedId, setSelectedId] = useState<string>(
    managedArticles.find((a) => a.slug === initialSlug)?.id ?? managedArticles[0]?.id ?? ""
  );

  const activeArticle: DeepEditorialArticle =
    managedArticles.find((a) => a.id === selectedId) ?? managedArticles[0];

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(managedArticles.map((a) => a.category)))],
    [managedArticles]
  );

  const visibleArticles = useMemo(
    () =>
      selectedCategory === "Semua"
        ? managedArticles
        : managedArticles.filter((a) => a.category === selectedCategory),
    [selectedCategory, managedArticles]
  );

  return (
    <main
      id="main-content"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex-1 w-full space-y-6 mc-page-enter"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mc-eyebrow">
            {managedArticles.length} Artikel Teknis Mendalam • Jati Motor Atelier (MOTOCRAFT)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ivory mt-1 mc-text-reveal">
            Artikel &amp; Panduan Perawatan Motor Premium
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl">
            Pembahasan teknis komprehensif mencakup mesin, pengereman, suspensi, kelistrikan &amp;
            aki, rantai, pemilihan sparepart OEM vs aftermarket, modifikasi aman, hingga persiapan
            touring jarak jauh.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`mc-tab-pill h-9 px-3 rounded-lg text-xs font-semibold border ${
                selectedCategory === cat
                  ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze shadow-sm"
                  : "bg-surface text-muted border-[color:var(--mc-slate)] hover:text-ivory hover:border-bronze"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Deep Structured Article Reader */}
        <article key={activeArticle.id} className="lg:col-span-8 mc-panel overflow-hidden mc-tab-panel-enter">
          <div className="relative aspect-[16/9] max-h-[360px] w-full bg-[#12151a] overflow-hidden">
            <img
              src={activeArticle.coverImage}
              alt={activeArticle.title}
              className="w-full h-full object-cover object-center mc-img-swap"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f1115] via-[#0f1115]/40 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#f2efe9]">
              <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#c29659] text-[#0f1115]">
                {activeArticle.category}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold mt-2.5 leading-tight">
                {activeArticle.title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#d5d2ca] mt-2">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#62d4c8]" /> Peninjau Teknis:{" "}
                  {activeArticle.editorName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {activeArticle.readingTime}
                </span>
                <span>{activeArticle.publishedAt}</span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Pengantar */}
            <section className="space-y-3 border-b border-[color:var(--mc-line)] pb-5">
              <div className="mc-eyebrow">Pengantar &amp; Konteks Teknis</div>
              {activeArticle.intro?.length ? (
                activeArticle.intro.map((para, idx) => (
                  <p key={idx} className="text-sm text-ivory leading-relaxed">
                    {para}
                  </p>
                ))
              ) : (
                <p className="text-sm text-ivory leading-relaxed">{activeArticle.excerpt}</p>
              )}
            </section>

            {/* Subjudul Pembahasan Sistematis */}
            <div className="space-y-5">
              {activeArticle.sections.map((sec) => (
                <section key={sec.heading} className="space-y-2">
                  <h3 className="font-display font-bold text-base sm:text-lg text-bronze">
                    {sec.heading}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">{sec.body}</p>
                </section>
              ))}
            </div>

            {/* Checklist / Tips Pemeriksaan */}
            {activeArticle.checklist?.length ? (
              <section className="mc-panel-subtle p-5 space-y-3">
                <div className="flex items-center gap-2 font-display font-bold text-sm text-ivory">
                  <ListChecks className="w-4 h-4 text-bronze" />
                  <span>Langkah Pemeriksaan &amp; Rekomendasi Praktis</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-muted">
                  {activeArticle.checklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Safety Warning */}
            <div
              className="rounded-lg p-4 border text-xs sm:text-sm flex items-start gap-3"
              style={{
                backgroundColor: "var(--mc-amber-bg)",
                borderColor: "var(--mc-amber)",
                color: "var(--mc-amber-text)",
              }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="block mb-1">Catatan Keselamatan Teknis</strong>
                <span>{activeArticle.safetyNote}</span>
              </div>
            </div>

            {/* Kesimpulan / Rangkuman */}
            {activeArticle.conclusion ? (
              <section className="pt-4 border-t border-[color:var(--mc-line)] space-y-1.5">
                <div className="mc-eyebrow">Kesimpulan &amp; Rangkuman</div>
                <p className="text-xs sm:text-sm text-ivory leading-relaxed">
                  {activeArticle.conclusion}
                </p>
              </section>
            ) : null}
          </div>
        </article>

        {/* Directory of All Articles */}
        <aside aria-label="Daftar Panduan Editorial" className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="mc-eyebrow">Daftar Artikel ({visibleArticles.length})</span>
            <BookOpen className="w-4 h-4 text-bronze" />
          </div>
          <div key={selectedCategory} className="space-y-2.5 mc-catalog-grid-stagger">
          {visibleArticles.map((art, idx) => {
            const isSelected = art.id === activeArticle.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setSelectedId(art.id)}
                className={`group w-full text-left mc-panel mc-card-interactive p-3.5 flex items-center gap-3.5 ${
                  isSelected ? "border-bronze bg-bronze/10" : "hover:border-bronze/60"
                }`}
              >
                <img
                  src={art.coverImage}
                  alt=""
                  loading="lazy"
                  className="w-16 h-14 rounded-md object-cover object-center shrink-0 border border-[color:var(--mc-line)] transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-bronze">
                    #{idx + 1} • {art.category} • {art.readingTime}
                  </div>
                  <div className="font-bold text-xs text-ivory mt-0.5 line-clamp-2">
                    {art.title}
                  </div>
                  <div className="text-[11px] text-muted mt-0.5">
                    Peninjau: {art.editorName}
                  </div>
                </div>
              </button>
            );
          })}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function PanduanPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <Suspense fallback={<div className="p-10 text-xs text-muted">Memuat panduan...</div>}>
        <PanduanInner />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
