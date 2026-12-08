"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, Footprints, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PALACE_TEMPLATES, shuffle } from "@/lib/decks";
import { type Palace, uid, useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function PalacesPage() {
  const hydrated = useHydrated();
  const { palaces, addPalace } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const palace = palaces.find((p) => p.id === selected) ?? palaces[0];

  if (!hydrated) return null;

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Memory palaces</h1>
        <p className="mt-3 text-muted-foreground">
          A palace is a route of stops you can walk in your head. List them in the order you&rsquo;d walk, then use the
          walk-through to make the order automatic.
        </p>
      </header>

      {palaces.length === 0 ? (
        <section>
          <h2 className="text-2xl">Start from a template</h2>
          <p className="mt-1 text-muted-foreground">You can rename, reorder and delete every stop afterwards.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PALACE_TEMPLATES.map((t) => (
              <button
                key={t.name}
                onClick={() => setSelected(addPalace(t.name, t.loci))}
                className="rounded-xl border border-border bg-paper p-5 text-left transition-colors hover:border-brass focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="block font-heading text-xl">{t.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{t.hint}</span>
                <span className="mt-4 block text-sm">{t.loci.length ? `${t.loci.length} stops` : "Empty"}</span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
          <aside className="space-y-1">
            {palaces.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cn(
                  "flex w-full items-baseline justify-between rounded-md px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring",
                  p.id === palace?.id ? "bg-paper shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="truncate">{p.name}</span>
                <span className="text-xs tabular-nums">{p.loci.length}</span>
              </button>
            ))}
            <div className="pt-3">
              <p className="px-3 pb-1 text-xs text-muted-foreground">New palace from</p>
              {PALACE_TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  onClick={() => setSelected(addPalace(t.name, t.loci))}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Plus className="size-3.5" /> {t.name}
                </button>
              ))}
            </div>
          </aside>
          {palace && <PalaceEditor key={palace.id} palace={palace} />}
        </div>
      )}
    </div>
  );
}

function PalaceEditor({ palace }: { palace: Palace }) {
  const { updatePalace, deletePalace } = useApp();
  const [draft, setDraft] = useState("");
  const [walking, setWalking] = useState(false);
  const loci = palace.loci;

  const setLoci = (next: Palace["loci"]) => updatePalace(palace.id, { loci: next });
  const add = () => {
    const names = draft
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length) return;
    setLoci([...loci, ...names.map((name) => ({ id: uid(), name }))]);
    setDraft("");
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= loci.length) return;
    const next = loci.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setLoci(next);
  };

  if (walking) return <Walk palace={palace} onDone={() => setWalking(false)} />;

  return (
    <section className="min-w-0">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Palace name"
          value={palace.name}
          onChange={(e) => updatePalace(palace.id, { name: e.target.value })}
          className="h-auto max-w-sm border-transparent bg-transparent px-0 font-heading text-3xl shadow-none hover:border-border focus-visible:px-2 md:text-3xl"
        />
        <div className="ml-auto flex gap-2">
          <Button variant="outline" disabled={loci.length < 3} onClick={() => setWalking(true)}>
            <Footprints /> Walk it
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              deletePalace(palace.id);
              toast(`Deleted ${palace.name}`);
            }}
          >
            <Trash2 /> Delete
          </Button>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {loci.length} stops. A full deck needs 52 at one card per stop, 26 at two, or 18 at three.
      </p>

      <ol className="relative mt-6">
        <AnimatePresence initial={false}>
          {loci.map((l, i) => (
            <motion.li
              key={l.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="group relative grid grid-cols-[2rem_1fr_auto] items-center gap-3"
            >
              {i < loci.length - 1 && (
                <span aria-hidden className="absolute left-[0.95rem] top-[1.6rem] h-full w-px bg-brass/40" />
              )}
              <span className="relative z-10 grid size-8 place-items-center rounded-full border border-brass/60 bg-paper text-xs tabular-nums">
                {i + 1}
              </span>
              <Input
                aria-label={`Stop ${i + 1}`}
                value={l.name}
                onChange={(e) => setLoci(loci.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)))}
                className="my-1 border-transparent bg-transparent shadow-none hover:border-border focus-visible:bg-paper"
              />
              <span className="flex opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                <Button size="icon-sm" variant="ghost" aria-label="Move up" onClick={() => move(i, -1)}>
                  <ArrowUp />
                </Button>
                <Button size="icon-sm" variant="ghost" aria-label="Move down" onClick={() => move(i, 1)}>
                  <ArrowDown />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Remove stop"
                  onClick={() => setLoci(loci.filter((x) => x.id !== l.id))}
                >
                  <X />
                </Button>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>

      <form
        className="mt-4 grid grid-cols-[2rem_1fr_auto] items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <span className="grid size-8 place-items-center rounded-full border border-dashed border-border text-muted-foreground">
          <Plus className="size-3.5" />
        </span>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a stop, or paste several separated by commas"
          className="bg-paper"
        />
        <Button type="submit" variant="secondary" disabled={!draft.trim()}>
          Add
        </Button>
      </form>
    </section>
  );
}

/** Walk-through: step along the route, then answer "what comes next?" questions. */
function Walk({ palace, onDone }: { palace: Palace; onDone: () => void }) {
  const loci = palace.loci;
  const [phase, setPhase] = useState<"walk" | "quiz" | "done">("walk");
  const [i, setI] = useState(0);
  const questions = useMemo(() => shuffle(loci.slice(0, -1).map((_, n) => n)).slice(0, Math.min(8, loci.length - 1)), [loci]);
  const [q, setQ] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const options = useMemo(() => {
    if (phase !== "quiz") return [];
    const answer = loci[questions[q] + 1];
    const others = shuffle(loci.filter((l) => l.id !== answer.id && l.id !== loci[questions[q]].id)).slice(0, 3);
    return shuffle([answer, ...others]);
  }, [phase, q, questions, loci]);

  if (phase === "walk") {
    const l = loci[i];
    return (
      <section className="min-w-0">
        <p className="text-sm text-muted-foreground">
          Walking {palace.name}: stop {i + 1} of {loci.length}
        </p>
        <div className="mt-8 grid min-h-56 place-items-center rounded-2xl border border-border bg-paper p-8 text-center">
          <AnimatePresence mode="wait">
            <motion.div key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="font-heading text-4xl sm:text-5xl">{l.name}</p>
              <p className="mt-4 text-muted-foreground">
                Close your eyes. Stand there. What&rsquo;s on your left? What does it smell like?
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" onClick={() => (i === 0 ? onDone() : setI(i - 1))}>
            {i === 0 ? "Back to editing" : "Previous stop"}
          </Button>
          {i < loci.length - 1 ? (
            <Button onClick={() => setI(i + 1)}>Next stop</Button>
          ) : (
            <Button onClick={() => setPhase("quiz")}>Test the order</Button>
          )}
        </div>
      </section>
    );
  }

  if (phase === "quiz") {
    const from = loci[questions[q]];
    const answer = loci[questions[q] + 1];
    return (
      <section className="min-w-0">
        <p className="text-sm text-muted-foreground">
          Question {q + 1} of {questions.length}
        </p>
        <h2 className="mt-4 text-3xl">What comes after {from.name}?</h2>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {options.map((o) => (
            <button
              key={o.id}
              disabled={!!picked}
              onClick={() => {
                setPicked(o.id);
                if (o.id === answer.id) setScore((s) => s + 1);
              }}
              className={cn(
                "rounded-lg border bg-paper px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                !picked && "border-border hover:border-brass",
                picked && o.id === answer.id && "border-brass bg-brass/10",
                picked === o.id && o.id !== answer.id && "border-card-red bg-card-red/5",
              )}
            >
              {o.name}
            </button>
          ))}
        </div>
        {picked && (
          <div className="mt-6 flex justify-end">
            <Button
              onClick={() => {
                setPicked(null);
                if (q + 1 < questions.length) setQ(q + 1);
                else setPhase("done");
              }}
            >
              {q + 1 < questions.length ? "Next question" : "See result"}
            </Button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="min-w-0 text-center">
      <p className="font-heading text-6xl">
        {score}/{questions.length}
      </p>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">
        {score === questions.length
          ? "You know this route. It's ready to hold a deck."
          : "Walk it once or twice more. A palace only works when the order is automatic."}
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Button variant="outline" onClick={() => { setPhase("walk"); setI(0); setQ(0); setScore(0); }}>
          Walk again
        </Button>
        <Button onClick={onDone}>Done</Button>
      </div>
    </section>
  );
}
