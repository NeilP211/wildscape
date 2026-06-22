import { getPark } from "@/lib/catalog";
import { CompareView } from "@/components/compare/compare-view";
import type { Park } from "@/types/park";

export const metadata = { title: "Compare parks" };

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ codes?: string }>;
}) {
  const { codes } = await searchParams;
  const parks = (codes?.split(",") ?? [])
    .map((c) => getPark(c.trim()))
    .filter((p): p is Park => !!p)
    .slice(0, 3);
  return <CompareView parks={parks} />;
}
