"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DECKS, type DeckId } from "./decks";

export type Locus = { id: string; name: string };
export type Palace = { id: string; name: string; loci: Locus[]; createdAt: number };

export type Session = {
  id: string;
  date: number;
  deck: DeckId;
  count: number;
  perLocus: number;
  palaceId: string;
  memorizeMs: number;
  recallMs: number;
  correct: number;
};

export type DrillState = { box: number; due: number };

type State = {
  palaces: Palace[];
  images: Partial<Record<DeckId, Record<string, string>>>;
  sessions: Session[];
  drill: Record<string, DrillState>; // key `${deck}:${itemId}`
  lessonsDone: string[];

  addPalace: (name: string, loci: string[]) => string;
  updatePalace: (id: string, patch: Partial<Omit<Palace, "id">>) => void;
  deletePalace: (id: string) => void;
  setImage: (deck: DeckId, itemId: string, image: string) => void;
  resetImages: (deck: DeckId) => void;
  addSession: (s: Omit<Session, "id" | "date">) => void;
  gradeDrill: (deck: DeckId, itemId: string, knew: boolean) => void;
  markLesson: (id: string) => void;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

// Leitner intervals (days) for boxes 0..5
const BOX_DAYS = [0, 1, 2, 4, 8, 16];

export const useApp = create<State>()(
  persist(
    (set) => ({
      palaces: [],
      images: {},
      sessions: [],
      drill: {},
      lessonsDone: [],

      addPalace: (name, loci) => {
        const id = uid();
        set((s) => ({
          palaces: [
            ...s.palaces,
            { id, name, createdAt: Date.now(), loci: loci.map((n) => ({ id: uid(), name: n })) },
          ],
        }));
        return id;
      },
      updatePalace: (id, patch) =>
        set((s) => ({ palaces: s.palaces.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deletePalace: (id) => set((s) => ({ palaces: s.palaces.filter((p) => p.id !== id) })),
      setImage: (deck, itemId, image) =>
        set((s) => ({ images: { ...s.images, [deck]: { ...s.images[deck], [itemId]: image } } })),
      resetImages: (deck) => set((s) => ({ images: { ...s.images, [deck]: {} } })),
      addSession: (session) =>
        set((s) => ({ sessions: [{ ...session, id: uid(), date: Date.now() }, ...s.sessions].slice(0, 200) })),
      gradeDrill: (deck, itemId, knew) =>
        set((s) => {
          const key = `${deck}:${itemId}`;
          const prev = s.drill[key]?.box ?? 0;
          const box = knew ? Math.min(prev + 1, BOX_DAYS.length - 1) : 0;
          const due = Date.now() + BOX_DAYS[box] * 86_400_000;
          return { drill: { ...s.drill, [key]: { box, due } } };
        }),
      markLesson: (id) =>
        set((s) => (s.lessonsDone.includes(id) ? s : { lessonsDone: [...s.lessonsDone, id] })),
    }),
    { name: "loci-memory", skipHydration: true },
  ),
);

/** True once localStorage state has been loaded on the client. */
export function useHydrated() {
  return useSyncExternalStore(
    (onChange) => {
      const unsub = useApp.persist.onFinishHydration(onChange);
      if (!useApp.persist.hasHydrated()) useApp.persist.rehydrate();
      return unsub;
    },
    () => useApp.persist.hasHydrated(),
    () => false,
  );
}

/** The user's image for an item, falling back to the starter image. */
export function useImageFor(deck: DeckId) {
  const custom = useApp((s) => s.images[deck]);
  return (itemId: string) =>
    custom?.[itemId]?.trim() || DECKS[deck].items.find((i) => i.id === itemId)?.image || "";
}

export function drillMastered(drill: Record<string, DrillState>, deck: DeckId) {
  return DECKS[deck].items.filter((i) => (drill[`${deck}:${i.id}`]?.box ?? 0) >= 3).length;
}
