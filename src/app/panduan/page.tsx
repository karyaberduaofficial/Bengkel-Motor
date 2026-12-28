"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, BookOpen, CheckCircle2, Clock } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { EDITORIAL_ARTICLES } from "@/data/motocraft-data";
import type { EditorialArticle } from "@/lib/types";

function PanduanInner() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("article");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeArticle, setActiveArticle] = useState<EditorialArticle>(
    EDITORIAL_ARTICLES.find((a) => a.slug === initialSlug) ?? EDITORIAL_ARTICLES[0]
  );

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(EDITORIAL_ARTICLES.map((a) => a.category)))],
    []
  );

  const visibleArticles = useMemo(
    () =>
      selectedCategory === "Semua"
        ? EDITORIAL_ARTICLES
        : EDITORIAL_ARTICLES.filter((a) => a.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <main id="main-content" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex-1 w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mc-eyebrow">10 Artikel Editorial Terreview Teknisi</div>
          <h1 className="font-display text-3xl font-bold mt-1">Artikel &amp; Panduan Berkendara</h1>
          <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl">
            Seluruh panduan ditinjau oleh editor teknis MOTOCRAFT dengan pendekatan sadar-model (model-aware) dan mengutamakan keselamatan berkendara.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                selectedCategory === cat
                  ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                  : "bg-surface text-muted border-slate hover:text-ivory"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Article Reader */}
        <article className="lg:col-span-7 mc-panel overflow-hidden">
          <div className="h-64 relative">
            <img
              src={activeArticle.coverImage}
              alt={activeArticle.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101216] via-[#101216]/30 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-[#E9E5DD]">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#B38A52] text-[#101216]">
                {activeArticle.category}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold mt-2 leading-tight">
                {activeArticle.title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[#D5D2CA] mt-2">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#54C9BD]" /> Editor Teknis: {activeArticle.editorName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {activeArticle.readingTime}
                </span>
                <span>{activeArticle.publishedAt}</span>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="text-sm text-ivory/90 leading-relaxed font-medium">
              {activeArticle.excerpt}
            </p>

            {activeArticle.sections.map((sec) => (
              <div key={sec.heading} className="space-y-1.5">
                <h3 className="font-display font-bold text-base text-bronze">{sec.heading}</h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">{sec.body}</p>
              </div>
            ))}

            <div
              className="rounded-lg p-4 border text-xs flex items-start gap-3"
              style={{
                backgroundColor: "var(--mc-amber-bg)",
                borderColor: "var(--mc-amber)",
                color: "var(--mc-amber-text)",
              }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="block mb-0.5">Catatan Keselamatan Editorial</strong>
                <span>{activeArticle.safetyNote}</span>
              </div>
            </div>
          </div>
        </article>

        {/* All 10 Articles Directory */}
        <aside aria-label="Daftar 10 Panduan Editorial" className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="mc-eyebrow">Daftar Panduan ({visibleArticles.length} Artikel)</span>
            <BookOpen className="w-4 h-4 text-bronze" />
          </div>
          {visibleArticles.map((art, idx) => {
            const isSelected = art.id === activeArticle.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setActiveArticle(art)}
                className={`w-full text-left mc-panel p-3.5 flex items-center gap-3.5 transition-colors ${
                  isSelected ? "border-bronze bg-bronze/10" : "hover:border-bronze/60"
                }`}
              >
                <img
                  src={art.coverImage}
                  alt=""
                  className="w-16 h-14 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[10.5px] font-semibold text-bronze">
                    #{idx + 1} • {art.category} • {art.readingTime}
                  </div>
                  <div className="font-bold text-xs text-ivory mt-0.5 line-clamp-2">
                    {art.title}
                  </div>
                  <div className="text-[10.5px] text-muted mt-0.5">
                    Editor: {art.editorName}
                  </div>
                </div>
              </button>
            );
          })}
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
