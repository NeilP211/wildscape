"use client";

import { useSyncExternalStore } from "react";

export type PassportStatus = "visited" | "wishlist";

export interface PassportEntry {
  status: PassportStatus;
  rating?: number; // 1..5
  notes?: string;
  visitedDate?: string; // YYYY-MM-DD
  addedAt: number;
}

export type PassportState = Record<string, PassportEntry>;

const KEY = "wildscape-passport";
const EMPTY: PassportState = {};

function load(): PassportState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as PassportState) : {};
  } catch {
    return {};
  }
}

let state: PassportState = load();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable */
  }
  emit();
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function getSnapshot() {
  return state;
}

export function setEntry(parkCode: string, patch: Partial<PassportEntry>) {
  const prev = state[parkCode];
  state = {
    ...state,
    [parkCode]: {
      status: patch.status ?? prev?.status ?? "wishlist",
      rating: patch.rating ?? prev?.rating,
      notes: patch.notes ?? prev?.notes,
      visitedDate: patch.visitedDate ?? prev?.visitedDate,
      addedAt: prev?.addedAt ?? Date.now(),
    },
  };
  persist();
}

export function removeEntry(parkCode: string) {
  if (!state[parkCode]) return;
  const next = { ...state };
  delete next[parkCode];
  state = next;
  persist();
}

export function usePassport() {
  const entries = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  return {
    entries,
    get: (code: string): PassportEntry | undefined => entries[code],
    setStatus: (code: string, status: PassportStatus) => setEntry(code, { status }),
    setRating: (code: string, rating: number) => setEntry(code, { rating }),
    setNotes: (code: string, notes: string) => setEntry(code, { notes }),
    setVisitedDate: (code: string, visitedDate: string) => setEntry(code, { visitedDate }),
    remove: removeEntry,
  };
}
