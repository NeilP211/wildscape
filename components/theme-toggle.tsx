"use client";

import { useTheme } from "./theme-provider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      // aria-label depends on the theme read at hydration; suppress that one attr diff.
      suppressHydrationWarning
      className="grid h-9 w-9 place-items-center rounded-md border border-border bg-surface text-ink-soft transition-colors hover:text-ink"
    >
      {/* Moon - visible in light mode. Both icons render identically on server
          and client; CSS (the .dark class) decides which one shows, so there is
          no hydration mismatch. */}
      <svg className="dark:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 12.5A8.5 8.5 0 1 1 11.5 3a7 7 0 0 0 9.5 9.5z" fill="currentColor" />
      </svg>
      {/* Sun - visible in dark mode */}
      <svg className="hidden dark:block" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path
          d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
