/**
 * Local moon-phase computation (no API). Uses the mean synodic month and a
 * known new-moon epoch. Accurate to within a few hours, which is plenty for a
 * "tonight's moon" indicator and a stargazing score.
 */

const SYNODIC = 29.530588853; // days
// Known new moon: 2000-01-06 18:14 UTC
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

export interface MoonInfo {
  /** 0..1 fraction through the synodic cycle (0 = new, 0.5 = full). */
  phase: number;
  /** Age in days since the last new moon. */
  ageDays: number;
  /** Illuminated fraction 0..1. */
  illumination: number;
  name: string;
  emoji: string;
}

const PHASES: { name: string; emoji: string }[] = [
  { name: "New Moon", emoji: "🌑" },
  { name: "Waxing Crescent", emoji: "🌒" },
  { name: "First Quarter", emoji: "🌓" },
  { name: "Waxing Gibbous", emoji: "🌔" },
  { name: "Full Moon", emoji: "🌕" },
  { name: "Waning Gibbous", emoji: "🌖" },
  { name: "Last Quarter", emoji: "🌗" },
  { name: "Waning Crescent", emoji: "🌘" },
];

export function moonPhase(date: Date = new Date()): MoonInfo {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000;
  let phase = (days % SYNODIC) / SYNODIC;
  if (phase < 0) phase += 1;
  const ageDays = phase * SYNODIC;
  const illumination = 0.5 * (1 - Math.cos(2 * Math.PI * phase));

  // 8 phase buckets centered on the canonical fractions.
  const idx = Math.round(phase * 8) % 8;
  const { name, emoji } = PHASES[idx];

  return { phase, ageDays, illumination, name, emoji };
}
