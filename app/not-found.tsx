import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-5xl">🗺️</p>
      <h1 className="mt-4 font-display text-4xl font-semibold text-ink">Off the map</h1>
      <p className="mt-2 max-w-md text-ink-soft">
        We couldn&apos;t find that page. It may have moved, or never existed.
      </p>
      <Link href="/" className={buttonClasses("primary", "md", "mt-6")}>
        Back to base camp
      </Link>
    </div>
  );
}
