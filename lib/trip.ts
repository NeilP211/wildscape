"use client";

import { useSyncExternalStore } from "react";

export interface TripStop {
  parkCode: string;
  date?: string; // YYYY-MM-DD
  days?: number;
}

export interface Trip {
  id: string;
  name: string;
  stops: TripStop[];
  createdAt: number;
}

interface TripState {
  trips: Trip[];
  activeId: string | null;
}

const KEY = "wildscape-trips";
const EMPTY: TripState = { trips: [], activeId: null };

function load(): TripState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return JSON.parse(raw) as TripState;
  } catch {
    return EMPTY;
  }
}

let state: TripState = load();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  emit();
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function newId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function update(fn: (s: TripState) => TripState) {
  state = fn(state);
  persist();
}

function ensureActive(s: TripState): TripState {
  if (s.trips.length === 0) {
    const trip: Trip = { id: newId(), name: "My trip", stops: [], createdAt: Date.now() };
    return { trips: [trip], activeId: trip.id };
  }
  if (!s.activeId || !s.trips.some((t) => t.id === s.activeId)) {
    return { ...s, activeId: s.trips[0].id };
  }
  return s;
}

/** Rebuild a trip from an untrusted share-link payload, keeping only
 *  well-formed fields so a bad link cannot break the saved planner. */
export function parseSharedTrip(raw: unknown): Pick<Trip, "name" | "stops"> | null {
  const { name, stops } = (raw ?? {}) as { name?: unknown; stops?: unknown };
  if (!Array.isArray(stops)) return null;
  const clean: TripStop[] = [];
  for (const s of stops) {
    const { parkCode, date, days } = (s ?? {}) as Record<string, unknown>;
    if (typeof parkCode !== "string" || clean.some((c) => c.parkCode === parkCode)) continue;
    clean.push({
      parkCode,
      date: typeof date === "string" ? date : undefined,
      days: typeof days === "number" ? days : undefined,
    });
  }
  return { name: typeof name === "string" && name ? name : "Shared trip", stops: clean };
}

export const tripActions = {
  createTrip(name = "New trip") {
    const trip: Trip = { id: newId(), name, stops: [], createdAt: Date.now() };
    update((s) => ({ trips: [...s.trips, trip], activeId: trip.id }));
    return trip.id;
  },
  deleteTrip(id: string) {
    update((s) => ensureActive({ trips: s.trips.filter((t) => t.id !== id), activeId: s.activeId === id ? null : s.activeId }));
  },
  setActive(id: string) {
    update((s) => ({ ...s, activeId: id }));
  },
  rename(id: string, name: string) {
    update((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? { ...t, name } : t)) }));
  },
  addStop(parkCode: string, tripId?: string) {
    update((s) => {
      const base = ensureActive(s);
      const id = tripId ?? base.activeId!;
      return {
        ...base,
        trips: base.trips.map((t) =>
          t.id === id && !t.stops.some((st) => st.parkCode === parkCode)
            ? { ...t, stops: [...t.stops, { parkCode }] }
            : t,
        ),
      };
    });
  },
  removeStop(parkCode: string, tripId: string) {
    update((s) => ({
      ...s,
      trips: s.trips.map((t) => (t.id === tripId ? { ...t, stops: t.stops.filter((st) => st.parkCode !== parkCode) } : t)),
    }));
  },
  reorder(tripId: string, from: number, to: number) {
    update((s) => ({
      ...s,
      trips: s.trips.map((t) => {
        if (t.id !== tripId) return t;
        const stops = [...t.stops];
        const [moved] = stops.splice(from, 1);
        stops.splice(to, 0, moved);
        return { ...t, stops };
      }),
    }));
  },
  setStop(tripId: string, parkCode: string, patch: Partial<TripStop>) {
    update((s) => ({
      ...s,
      trips: s.trips.map((t) =>
        t.id === tripId ? { ...t, stops: t.stops.map((st) => (st.parkCode === parkCode ? { ...st, ...patch } : st)) } : t,
      ),
    }));
  },
  importTrip(trip: Trip) {
    const copy: Trip = { ...trip, id: newId(), createdAt: Date.now() };
    update((s) => ({ trips: [...s.trips, copy], activeId: copy.id }));
    return copy.id;
  },
};

export function usePlanner() {
  const snap = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  const active = snap.trips.find((t) => t.id === snap.activeId) ?? null;
  return { trips: snap.trips, activeId: snap.activeId, active, ...tripActions };
}
