import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const EDGE =
  "border-2 border-ink shadow-[3px_3px_0_var(--poster-edge)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--poster-edge)]";

const VARIANTS: Record<Variant, string> = {
  primary: `bg-primary text-primary-ink ${EDGE}`,
  secondary: `bg-gold text-ink ${EDGE}`,
  outline: `bg-surface text-ink ${EDGE}`,
  ghost: "bg-transparent text-ink hover:bg-ink/10",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[11px] gap-1.5",
  md: "h-10 px-5 text-xs gap-2",
  lg: "h-12 px-7 text-sm gap-2.5",
};

export function buttonClasses(
  variant: Variant = "primary",
  size: Size = "md",
  className?: string,
): string {
  return cn(
    "inline-flex items-center justify-center rounded-sm font-display font-semibold uppercase tracking-wider transition-[transform,box-shadow,background-color] active:translate-x-0 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}
