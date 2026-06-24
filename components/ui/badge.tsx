import { cn } from "@/lib/cn";

type Tone = "neutral" | "primary" | "accent" | "good" | "warn" | "bad";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink",
  primary: "bg-pine-600 text-sand-50",
  accent: "bg-canyon-500 text-sand-50",
  good: "bg-pine-600 text-sand-50",
  warn: "bg-gold text-ink",
  bad: "bg-canyon-600 text-sand-50",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-wider",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
