import { cn } from "@/lib/cn";

type Tone = "neutral" | "primary" | "accent" | "good" | "warn" | "bad";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-soft",
  primary: "bg-pine-100 text-pine-800 dark:bg-pine-900 dark:text-pine-200",
  accent: "bg-canyon-300/30 text-canyon-700 dark:text-canyon-300",
  good: "bg-pine-100 text-pine-800 dark:bg-pine-900 dark:text-pine-200",
  warn: "bg-sand-200 text-sand-800 dark:bg-sand-900/60 dark:text-sand-200",
  bad: "bg-canyon-500/15 text-canyon-700 dark:text-canyon-300",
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
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
