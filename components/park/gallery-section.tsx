"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchJson, type WikiResponse, type ThingsResponse } from "@/lib/client";
import { SectionCard, SourceNote, EmptyNote } from "./section";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function Lightbox({
  images,
  index,
  onClose,
  onNav,
}: {
  images: { src: string; title: string }[];
  index: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav((index + 1) % images.length);
      if (e.key === "ArrowLeft") onNav((index - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, images.length, onClose, onNav]);

  const img = images[index];
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={img.title}
      onClick={onClose}
    >
      <button className="absolute right-4 top-4 text-3xl text-white/80 hover:text-white" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <button
        className="absolute left-4 text-4xl text-white/70 hover:text-white"
        aria-label="Previous"
        onClick={(e) => { e.stopPropagation(); onNav((index - 1 + images.length) % images.length); }}
      >
        ‹
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.src} alt={img.title} className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
      <button
        className="absolute right-4 text-4xl text-white/70 hover:text-white"
        aria-label="Next"
        onClick={(e) => { e.stopPropagation(); onNav((index + 1) % images.length); }}
      >
        ›
      </button>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white/80">
        {img.title} · {index + 1}/{images.length}
      </p>
    </div>
  );
}

export function GallerySection({ parkCode }: { parkCode: string }) {
  const wiki = useQuery({
    queryKey: ["wiki", parkCode],
    queryFn: () => fetchJson<WikiResponse>(`/api/wiki/${parkCode}`),
    staleTime: 24 * 60 * 60_000,
  });
  const things = useQuery({
    queryKey: ["things", parkCode],
    queryFn: () => fetchJson<ThingsResponse>(`/api/things/${parkCode}`),
    staleTime: 60 * 60_000,
  });
  const [lightbox, setLightbox] = useState<number | null>(null);

  const images = wiki.data?.gallery?.data ?? [];
  const webcams = things.data?.webcams?.data ?? [];

  return (
    <SectionCard title="Gallery & webcams" id="gallery">
      {webcams.length > 0 ? (
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Live webcams</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {webcams.map((w) => (
              <a key={w.id} href={w.url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-xl border border-border bg-surface">
                <div className="relative aspect-video overflow-hidden">
                  <SmartImage src={w.imageUrl} alt={w.title} fill sizes="33vw" unoptimized className="object-cover transition-transform group-hover:scale-105" />
                  {w.isStreaming ? <span className="absolute left-2 top-2"><Badge tone="bad">● Live</Badge></span> : null}
                </div>
                <p className="p-3 text-sm font-medium text-ink">{w.title}</p>
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Photos</h3>
      {wiki.isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
        </div>
      ) : images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <button
              key={img.src}
              onClick={() => setLightbox(i)}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border"
              aria-label={`View ${img.title}`}
            >
              <SmartImage src={img.src} alt={img.title} fill sizes="(max-width:768px) 50vw, 25vw" unoptimized className="object-cover transition-transform duration-300 group-hover:scale-110" />
            </button>
          ))}
        </div>
      ) : (
        <EmptyNote>No public photos were found for this unit.</EmptyNote>
      )}

      {wiki.data?.gallery ? <SourceNote status={wiki.data.gallery.status} attribution={wiki.data.gallery.attribution} /> : null}

      {lightbox != null ? (
        <Lightbox images={images} index={lightbox} onClose={() => setLightbox(null)} onNav={setLightbox} />
      ) : null}
    </SectionCard>
  );
}
