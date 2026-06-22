import Link from "next/link";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { stateNames } from "@/lib/us-states";
import { crowdLevel, getVisitation } from "@/lib/visitation";
import { bestTime } from "@/lib/season";
import type { Park } from "@/types/park";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-t border-border align-top">
      <th scope="row" className="w-32 py-3 pr-4 text-left text-sm font-medium text-ink-soft">{label}</th>
      {children}
    </tr>
  );
}

export function CompareView({ parks }: { parks: Park[] }) {
  if (parks.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-4xl">⚖️</p>
        <h1 className="mt-3 font-display text-2xl text-ink">Nothing to compare yet</h1>
        <p className="mt-1 text-ink-soft">Pick 2-3 parks in the Finder to compare them side by side.</p>
        <Link href="/finder" className={buttonClasses("primary", "md", "mt-5")}>Open the Finder</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-4xl font-semibold text-ink">Compare parks</h1>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr>
              <td className="w-32" />
              {parks.map((p) => (
                <th key={p.parkCode} scope="col" className="p-2 text-left align-bottom">
                  <Link href={`/parks/${p.parkCode}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                      <SmartImage src={p.images[0]?.url} alt={p.fullName} fill sizes="33vw" className="object-cover" />
                    </div>
                    <span className="mt-2 block font-display text-base font-semibold text-ink group-hover:underline">{p.fullName}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Type">
              {parks.map((p) => <td key={p.parkCode} className="py-3 pr-4 text-sm text-ink">{p.unitType}</td>)}
            </Row>
            <Row label="Location">
              {parks.map((p) => <td key={p.parkCode} className="py-3 pr-4 text-sm text-ink">{stateNames(p.states)} <span className="text-ink-faint">({p.region})</span></td>)}
            </Row>
            <Row label="Entrance fee">
              {parks.map((p) => (
                <td key={p.parkCode} className="py-3 pr-4 text-sm text-ink">
                  {p.isFeeFree || p.entranceFees.length === 0 ? <Badge tone="good">Fee-free</Badge> : `$${parseFloat(p.entranceFees[0].cost).toFixed(0)}`}
                </td>
              ))}
            </Row>
            <Row label="Annual visitors">
              {parks.map((p) => {
                const v = getVisitation(p.parkCode);
                const cl = crowdLevel(p.parkCode);
                return (
                  <td key={p.parkCode} className="py-3 pr-4 text-sm text-ink">
                    {v ? <>{v.recreationVisits.toLocaleString()} <span className="text-ink-faint">({cl.level})</span></> : <span className="text-ink-faint">No data</span>}
                  </td>
                );
              })}
            </Row>
            <Row label="Best months">
              {parks.map((p) => <td key={p.parkCode} className="py-3 pr-4 text-sm text-ink">{bestTime(p).peakMonths.join(", ")}</td>)}
            </Row>
            <Row label="Activities">
              {parks.map((p) => (
                <td key={p.parkCode} className="py-3 pr-4">
                  <div className="flex flex-wrap gap-1">
                    {p.activities.slice(0, 6).map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}
                  </div>
                </td>
              ))}
            </Row>
            <Row label="">
              {parks.map((p) => (
                <td key={p.parkCode} className="py-3 pr-4">
                  <Link href={`/parks/${p.parkCode}`} className={buttonClasses("outline", "sm")}>View details</Link>
                </td>
              ))}
            </Row>
          </tbody>
        </table>
      </div>
    </div>
  );
}
