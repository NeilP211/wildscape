import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";

export interface WikiSummary {
  title: string;
  extract: string;
  description: string | null;
  thumbnailUrl: string | null;
  originalUrl: string | null;
  pageUrl: string | null;
}

export interface WikiGalleryImage {
  src: string;
  title: string;
}

interface SummaryResp {
  title: string;
  extract: string;
  description?: string;
  thumbnail?: { source: string };
  originalimage?: { source: string };
  content_urls?: { desktop?: { page?: string } };
}

interface MediaResp {
  items: {
    title: string;
    type: string;
    showInGallery?: boolean;
    srcset?: { src: string; scale: string }[];
  }[];
}

function wikiTitle(title: string): string {
  return encodeURIComponent(title.trim().replace(/\s+/g, "_"));
}

export async function getWikiSummary(title: string): Promise<Cached<WikiSummary | null>> {
  return cached<WikiSummary | null>({
    key: `wiki:sum:${title.toLowerCase()}`,
    ttlMs: 7 * 24 * 3600_000,
    attribution: "Summary from Wikipedia (CC BY-SA)",
    fallback: null,
    fetcher: async () => {
      const r = await resilientFetch<SummaryResp>(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle(title)}`,
        { timeoutMs: 7000 },
      );
      return {
        title: r.title,
        extract: r.extract,
        description: r.description ?? null,
        thumbnailUrl: r.thumbnail?.source ?? null,
        originalUrl: r.originalimage?.source ?? null,
        pageUrl: r.content_urls?.desktop?.page ?? null,
      };
    },
  });
}

export async function getWikiGallery(title: string): Promise<Cached<WikiGalleryImage[]>> {
  return cached<WikiGalleryImage[]>({
    key: `wiki:media:${title.toLowerCase()}`,
    ttlMs: 7 * 24 * 3600_000,
    attribution: "Images from Wikimedia Commons (see each file for license)",
    fallback: [],
    fetcher: async () => {
      const r = await resilientFetch<MediaResp>(
        `https://en.wikipedia.org/api/rest_v1/page/media-list/${wikiTitle(title)}`,
        { timeoutMs: 7000 },
      );
      return (r.items || [])
        .filter((i) => i.type === "image" && i.showInGallery && i.srcset?.length)
        .map((i) => {
          // srcset src is protocol-relative; take the largest scale.
          const best = i.srcset!.reduce((a, b) =>
            parseFloat(b.scale) > parseFloat(a.scale) ? b : a,
          );
          const src = best.src.startsWith("//") ? `https:${best.src}` : best.src;
          return { src, title: i.title.replace(/^File:/, "") };
        })
        .slice(0, 18);
    },
  });
}
