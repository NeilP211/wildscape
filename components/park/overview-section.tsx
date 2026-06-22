"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson, type WikiResponse } from "@/lib/client";
import { SectionCard, SourceNote } from "./section";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewSection({
  parkCode,
  description,
}: {
  parkCode: string;
  description: string;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["wiki", parkCode],
    queryFn: () => fetchJson<WikiResponse>(`/api/wiki/${parkCode}`),
    staleTime: 24 * 60 * 60_000,
  });

  const wiki = data?.summary?.data;

  return (
    <SectionCard title="Overview" id="overview">
      <div className="prose-wildscape max-w-3xl space-y-4 text-[15px] leading-relaxed text-ink-soft">
        {description ? <p>{description}</p> : null}
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : wiki?.extract ? (
          <p>{wiki.extract}</p>
        ) : !description ? (
          <p className="text-ink-faint">No overview is available for this unit yet.</p>
        ) : null}
        {wiki?.pageUrl ? (
          <a
            href={wiki.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-medium text-primary hover:underline"
          >
            Read more on Wikipedia &rarr;
          </a>
        ) : null}
      </div>
      {data?.summary ? (
        <SourceNote status={data.summary.status} attribution={data.summary.attribution} />
      ) : null}
    </SectionCard>
  );
}
