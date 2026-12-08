"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ItemFace } from "@/components/item-face";
import { DECKS, type DeckId, type Item, shuffle } from "@/lib/decks";
import { drillMastered, useApp, useHydrated, useImageFor } from "@/lib/store";
import { cn } from "@/lib/utils";

const DECK_ORDER: DeckId[] = ["cards", "numbers", "objects"];

export default function ImagesPage() {
  const hydrated = useHydrated();
  const [deck, setDeck] = useState<DeckId>("cards");
  const [drilling, setDrilling] = useState(false);
  const resetImages = useApp((s) => s.resetImages);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end gap-6">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl">Your images</h1>
          <p className="mt-3 text-muted-foreground">
            Each item gets one picture that never changes. Change any starter image to something that means more to
            you, then drill until you see each picture without thinking.
          </p>
        </div>
      </header>

      <Tabs value={deck} onValueChange={(v) => { setDeck(v as DeckId); setDrilling(false); }}>
        <TabsList>
          {DECK_ORDER.map((d) => (
            <TabsTrigger key={d} value={d} className="px-3">
              {DECKS[d].name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {hydrated && (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-border py-5">
          <DeckStats key={`${deck}-${drilling}`} deck={deck} />
          <div className="ml-auto flex gap-2">
            {!drilling && (
              <Button variant="ghost" onClick={() => resetImages(deck)}>
                <RotateCcw /> Restore starter images
              </Button>
            )}
            <Button size="lg" className="h-10 px-4" onClick={() => setDrilling(!drilling)}>
              {drilling ? "Stop drilling" : "Drill images"}
            </Button>
          </div>
        </div>
      )}

      {hydrated && (drilling ? <Drill key={deck} deck={deck} /> : <ImageTable deck={deck} />)}
    </div>
  );
}

function DeckStats({ deck }: { deck: DeckId }) {
  const drill = useApp((s) => s.drill);
  const [now] = useState(() => Date.now());
  const items = DECKS[deck].items;
  const due = items.filter((i) => (drill[`${deck}:${i.id}`]?.due ?? 0) <= now).length;
  return (
    <>
      <div>
        <p className="font-heading text-3xl tabular-nums">
          {drillMastered(drill, deck)}
          <span className="text-muted-foreground">/{items.length}</span>
        </p>
        <p className="text-sm text-muted-foreground">learned (recalled 3+ times in a row)</p>
      </div>
      <div>
        <p className="font-heading text-3xl tabular-nums">{due}</p>
        <p className="text-sm text-muted-foreground">due for review</p>
      </div>
    </>
  );
}

function ImageTable({ deck }: { deck: DeckId }) {
  const { images, setImage, drill } = useApp();
  const custom = images[deck] ?? {};
  return (
    <>
      {deck === "numbers" && (
        <p className="max-w-2xl text-sm text-muted-foreground">
          Number images follow the Major System: each digit is a consonant sound (0 s/z, 1 t/d, 2 n, 3 m, 4 r, 5 l, 6
          sh/ch/j, 7 k/g, 8 f/v, 9 p/b). 42 is r + n, so: rain.
        </p>
      )}
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {DECKS[deck].items.map((item) => {
          const box = drill[`${deck}:${item.id}`]?.box ?? 0;
          return (
            <li key={item.id} className="flex items-center gap-4 border-b border-border/70 py-2.5">
              <ItemFace deck={deck} id={item.id} label={item.label} size="sm" />
              <div className="min-w-0 flex-1">
                <Input
                  aria-label={`Image for ${item.label}`}
                  value={custom[item.id] ?? item.image}
                  onChange={(e) => setImage(deck, item.id, e.target.value)}
                  className="h-8 border-transparent bg-transparent px-1.5 text-base shadow-none hover:border-border focus-visible:bg-paper"
                />
                {item.hint && <p className="truncate px-1.5 text-xs text-muted-foreground">{item.hint}</p>}
              </div>
              <span
                title={`Review level ${box} of 5`}
                aria-label={`Review level ${box} of 5`}
                className="flex gap-0.5"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={cn("h-3 w-1 rounded-full", n <= box ? "bg-brass" : "bg-border")} />
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Flashcard drill, Leitner style: due items first, then the least-learned. */
function Drill({ deck }: { deck: DeckId }) {
  const { drill, gradeDrill } = useApp();
  const imageFor = useImageFor(deck);
  const [queue] = useState(() => {
    const now = Date.now();
    const items = DECKS[deck].items;
    const key = (i: Item) => drill[`${deck}:${i.id}`];
    const dueItems = shuffle(items.filter((i) => (key(i)?.due ?? 0) <= now));
    const rest = shuffle(items.filter((i) => (key(i)?.due ?? 0) > now)).sort(
      (a, b) => (key(a)?.box ?? 0) - (key(b)?.box ?? 0),
    );
    return [...dueItems, ...rest].slice(0, 20);
  });
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [tally, setTally] = useState({ knew: 0, missed: 0 });
  const item = queue[i];

  const grade = useCallback(
    (knew: boolean) => {
      gradeDrill(deck, item.id, knew);
      setTally((t) => (knew ? { ...t, knew: t.knew + 1 } : { ...t, missed: t.missed + 1 }));
      setShown(false);
      setI((n) => n + 1);
    },
    [deck, item, gradeDrill],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!item) return;
      if (e.target instanceof HTMLInputElement) return;
      if (!shown && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setShown(true);
      } else if (shown && (e.key === "1" || e.key === "ArrowLeft")) grade(false);
      else if (shown && (e.key === "2" || e.key === "ArrowRight")) grade(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, shown, grade]);

  if (!item) {
    return (
      <div className="py-12 text-center">
        <p className="font-heading text-5xl">
          {tally.knew}/{tally.knew + tally.missed}
        </p>
        <p className="mt-3 text-muted-foreground">
          Round done. Missed images come back first next time; known ones wait longer before returning.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-6 text-center">
      <p className="text-sm text-muted-foreground">
        {i + 1} of {queue.length}
      </p>
      <div className="mt-6 flex justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <ItemFace deck={deck} id={item.id} label={item.label} size="lg" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-8 min-h-28">
        {shown ? (
          <>
            <p className="font-heading text-4xl">{imageFor(item.id)}</p>
            {item.hint && <p className="mt-1 text-sm text-muted-foreground">{item.hint}</p>}
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" size="lg" className="h-10 px-5" onClick={() => grade(false)}>
                Missed it
              </Button>
              <Button size="lg" className="h-10 px-5" onClick={() => grade(true)}>
                Knew it
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Keys: 1 missed, 2 knew it</p>
          </>
        ) : (
          <>
            <p className="text-muted-foreground">See the picture in your head, then check.</p>
            <Button size="lg" className="mt-4 h-10 px-5" onClick={() => setShown(true)}>
              Show image
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">Key: space</p>
          </>
        )}
      </div>
    </div>
  );
}
