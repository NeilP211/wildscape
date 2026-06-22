import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export function UnderConstruction({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-5xl">{emoji}</p>
      <h1 className="mt-4 font-display text-4xl font-semibold text-ink">{title}</h1>
      <p className="mt-3 max-w-md text-ink-soft">{subtitle}</p>
      <Link href="/parks" className={buttonClasses("primary", "md", "mt-6")}>
        Browse the Atlas meanwhile
      </Link>
    </div>
  );
}
