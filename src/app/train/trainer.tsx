"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ItemFace, PlayingCard } from "@/components/item-face";
import { DECKS, type DeckId, getItem, PALACE_TEMPLATES, SUITS, RANKS, shuffle } from "@/lib/decks";
import { type Locus, useApp, useHydrated, useImageFor } from "@/lib/store";
import { cn } from "@/lib/utils";

const COUNTS: Record<DeckId, number[]> = {
  objects: [5, 10, 15, 20],
  numbers: [5, 10, 20, 30],
  cards: [5, 13, 26, 52],
};

type Settings = { deck: DeckId; count: number; perLocus: number; palaceId: string; hints: boolean };
type Run = { settings: Settings; sequence: string[]; loci: Locus[]; startedAt: number };
type Phase =
  | { name: "setup" }
  | { name: "memorize"; run: Run }
  | { name: "recall"; run: Run; memorizeMs: number; startedAt: number }
  | { name: "results"; run: Run; memorizeMs: number; recallMs: number; answers: (string | null)[] };

export function Trainer() {
  const hydrated = useHydrated();
  const params = useSearchParams();
  const [phase, setPhase] = useState<Phase>({ name: "setup" });

  const initial: Partial<Settings> = {
    deck: (["objects", "numbers", "cards"].includes(params.get("deck") ?? "") ? params.get("deck") : undefined) as
      | DeckId
      | undefined,
    count: Number(params.get("count")) || undefined,
  };

  if (!hydrated) return null;

  const start = (settings: Settings, loci: Locus[]) => {
    const sequence = shuffle(DECKS[settings.deck].items.map((i) => i.id)).slice(0, settings.count);
    const needed = Math.ceil(settings.count / settings.perLocus);
    setPhase({ name: "memorize", run: { settings, sequence, loci: loci.slice(0, needed), startedAt: Date.now() } });
    window.scrollTo({ top: 0 });
  };

  switch (phase.name) {
    case "setup":
      return <Setup initial={initial} onStart={start} />;
    case "memorize":
      return (
        <Memorize
          run={phase.run}
          onDone={() =>
            setPhase({ name: "recall", run: phase.run, memorizeMs: Date.now() - phase.run.startedAt, startedAt: Date.now() })
          }
          onQuit={() => setPhase({ name: "setup" })}
        />
      );
    case "recall":
      return (
        <Recall
          run={phase.run}
          onDone={(answers) =>
            setPhase({
              name: "results",
              run: phase.run,
              memorizeMs: phase.memorizeMs,
              recallMs: Date.now() - phase.startedAt,
              answers,
            })
          }
        />
      );
    case "results":
      return (
        <Results
          {...phase}
          onAgain={() => start(phase.run.settings, fullLoci(phase.run))}
          onSetup={() => setPhase({ name: "setup" })}
        />
      );
  }
}

function fullLoci(run: Run) {
  const p = useApp.getState().palaces.find((x) => x.id === run.settings.palaceId);
  return p?.loci ?? run.loci;
}

/* ---------------------------------- Setup --------------------------------- */

function Setup({ initial, onStart }: { initial: Partial<Settings>; onStart: (s: Settings, loci: Locus[]) => void }) {
  const { palaces, addPalace, sessions } = useApp();
  const [deck, setDeck] = useState<DeckId>(initial.deck ?? "objects");
  const [count, setCount] = useState(initial.count ?? COUNTS[initial.deck ?? "objects"][0]);
  const [perLocus, setPerLocus] = useState(1);
  const [palaceId, setPalaceId] = useState(palaces[0]?.id ?? "");
  const [hints, setHints] = useState(true);
  const palace = palaces.find((p) => p.id === palaceId) ?? palaces[0];
  const needed = Math.ceil(count / perLocus);
  const enough = !!palace && palace.loci.length >= needed;

  return (
    <div className="space-y-12">
      <header className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Train</h1>
        <p className="mt-3 text-muted-foreground">
          Walk your palace and leave one image at each stop. Take as long as you need. Then walk it again and say what
          you find.
        </p>
      </header>

      <section className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <Field label="What to memorize">
            <div className="grid gap-2 sm:grid-cols-3">
              {(["objects", "numbers", "cards"] as DeckId[]).map((d) => (
                <button
                  key={d}
                  aria-pressed={deck === d}
                  onClick={() => {
                    setDeck(d);
                    setCount(COUNTS[d][0]);
                  }}
                  className={cn(
                    "rounded-lg border bg-paper p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    deck === d ? "border-ink ring-1 ring-ink" : "border-border hover:border-brass",
                  )}
                  style={deck === d ? { borderColor: "var(--ink)", boxShadow: "0 0 0 1px var(--ink)" } : undefined}
                >
                  <span className="block font-heading text-lg">{DECKS[d].name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{DECKS[d].blurb}</span>
                </button>
              ))}
            </div>
          </Field>

          <Field label="How many">
            <Segmented
              options={COUNTS[deck].map((n) => ({ value: n, label: String(n) }))}
              value={count}
              onChange={setCount}
            />
          </Field>

          <Field
            label="Items per stop"
            hint="Start with one. With two or three, combine the images into one scene: the first acts on the second."
          >
            <Segmented
              options={[1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
              value={perLocus}
              onChange={setPerLocus}
            />
          </Field>

          <Field label="Palace">
            {palaces.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4">
                <p className="text-sm text-muted-foreground">You don&rsquo;t have a palace yet.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setPalaceId(addPalace(PALACE_TEMPLATES[0].name, PALACE_TEMPLATES[0].loci))}
                  >
                    Use the home template ({PALACE_TEMPLATES[0].loci.length} stops)
                  </Button>
                  <Link href="/palaces" className={buttonVariants({ variant: "ghost" })}>
                    Build my own
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {palaces.map((p) => (
                  <button
                    key={p.id}
                    aria-pressed={p.id === palace?.id}
                    onClick={() => setPalaceId(p.id)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      p.id === palace?.id ? "text-white" : "border-border bg-paper hover:border-brass",
                    )}
                    style={p.id === palace?.id ? { background: "var(--ink)", borderColor: "var(--ink)" } : undefined}
                  >
                    {p.name} <span className="opacity-60">{p.loci.length}</span>
                  </button>
                ))}
              </div>
            )}
            {palace && !enough && (
              <p className="mt-2 text-sm text-card-red">
                This needs {needed} stops and {palace.name} has {palace.loci.length}. Add stops on the Palaces page,
                put more items per stop, or memorize fewer.
              </p>
            )}
          </Field>

          <div className="flex items-center gap-3">
            <Switch id="hints" checked={hints} onCheckedChange={setHints} />
            <Label htmlFor="hints" className="text-base font-normal">
              Show each item&rsquo;s image while memorizing
            </Label>
          </div>

          <Button
            size="lg"
            className="h-12 px-6 text-base"
            disabled={!enough}
            onClick={() => palace && onStart({ deck, count, perLocus, palaceId: palace.id, hints }, palace.loci)}
          >
            Start memorizing {count} {DECKS[deck].name.toLowerCase()}
          </Button>
        </div>

        <aside>
          <h2 className="text-xl">Recent sessions</h2>
          {sessions.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Your scores and times will show here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {sessions.slice(0, 10).map((s) => (
                <li key={s.id} className="flex items-baseline justify-between gap-3 py-2">
                  <span>
                    {s.count} {DECKS[s.deck].name.toLowerCase()}
                    <span className="block text-xs text-muted-foreground">
                      {new Date(s.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })},{" "}
                      {formatMs(s.memorizeMs)} to memorize
                    </span>
                  </span>
                  <span className={cn("font-heading text-lg tabular-nums", s.correct === s.count && "text-brass")}>
                    {s.correct}/{s.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </section>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      {hint && <p className="-mt-1 mb-3 max-w-lg text-sm text-muted-foreground">{hint}</p>}
      {children}
    </fieldset>
  );
}

function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-paper p-1">
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-w-12 rounded-md px-3 py-1.5 font-heading text-lg tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            o.value === value ? "text-white" : "text-muted-foreground hover:text-foreground",
          )}
          style={o.value === value ? { background: "var(--ink)" } : undefined}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* -------------------------------- Memorize -------------------------------- */

function groupsOf(run: Run) {
  const { perLocus } = run.settings;
  return run.loci.map((locus, i) => ({ locus, items: run.sequence.slice(i * perLocus, i * perLocus + perLocus) }));
}

function useElapsed(since: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  return now - since;
}

function Memorize({ run, onDone, onQuit }: { run: Run; onDone: () => void; onQuit: () => void }) {
  const groups = useMemo(() => groupsOf(run), [run]);
  const [i, setI] = useState(0);
  const [hints, setHints] = useState(run.settings.hints);
  const elapsed = useElapsed(run.startedAt);
  const imageFor = useImageFor(run.settings.deck);
  const g = groups[i];
  const last = i === groups.length - 1;

  const next = useCallback(() => (last ? onDone() : setI((n) => n + 1)), [last, onDone]);
  const prev = useCallback(() => setI((n) => Math.max(0, n - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") prev();
      else if (e.key === "h") setHints((h) => !h);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const images = g.items.map(imageFor);
  const where = /^(my|your|the)\b/i.test(g.locus.name) ? g.locus.name.toLowerCase() : `the ${g.locus.name.toLowerCase()}`;
  const scene =
    images.length === 1
      ? `${images[0]} at ${where}`
      : images.length === 2
        ? `${images[0]} with ${aOr(images[1])} at ${where}`
        : `${images[0]} with ${aOr(images[1])} and ${aOr(images[2])} at ${where}`;

  return (
    <div className="mx-auto max-w-3xl">
      <TopBar label="Memorize" elapsed={elapsed} onQuit={onQuit}>
        <Button variant="ghost" size="sm" onClick={() => setHints(!hints)} aria-pressed={hints}>
          {hints ? <Eye /> : <EyeOff />} Hints
        </Button>
      </TopBar>
      <RouteDots total={groups.length} current={i} />

      <div className="mt-10 text-center">
        <p className="text-sm text-muted-foreground">
          Stop {i + 1} of {groups.length}
        </p>
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.18 }}
          >
            <h2 className="mt-1 text-4xl sm:text-5xl">{g.locus.name}</h2>
            <div className="mt-10 flex justify-center gap-4 sm:gap-6">
              {g.items.map((id, n) => {
                const item = getItem(run.settings.deck, id);
                return (
                  <motion.div
                    key={id}
                    initial={{ y: -30, rotate: -8, opacity: 0 }}
                    animate={{ y: 0, rotate: (n - (g.items.length - 1) / 2) * 4, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20, delay: n * 0.06 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <ItemFace
                      deck={run.settings.deck}
                      id={id}
                      label={item.label}
                      size={g.items.length > 2 ? "md" : "lg"}
                    />
                    {hints && <span className="font-heading text-xl">{imageFor(id)}</span>}
                  </motion.div>
                );
              })}
            </div>
            {hints && (
              <p className="mx-auto mt-8 max-w-md text-muted-foreground">
                Picture {aOr(scene)}. Make it big, moving and strange.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-12 flex items-center justify-between">
        <Button variant="ghost" disabled={i === 0} onClick={prev}>
          Previous stop
        </Button>
        <span className="hidden text-xs text-muted-foreground sm:block">Arrow keys or space to move, H for hints</span>
        <Button size="lg" className="h-10 px-5" onClick={next}>
          {last ? "I'm ready to recall" : "Next stop"}
        </Button>
      </div>
    </div>
  );
}

function aOr(s: string) {
  if (!s) return s;
  const lower = s[0].toLowerCase() + s.slice(1);
  return /^[aeiou]/i.test(s) ? `an ${lower}` : `a ${lower}`;
}

function TopBar({
  label,
  elapsed,
  onQuit,
  children,
}: {
  label: string;
  elapsed: number;
  onQuit?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-heading text-xl">{label}</span>
      <span className="tabular-nums text-muted-foreground" aria-label="Elapsed time">
        {formatMs(elapsed)}
      </span>
      <div className="ml-auto flex items-center gap-1">
        {children}
        {onQuit && (
          <Button variant="ghost" size="sm" onClick={onQuit}>
            <X /> Quit
          </Button>
        )}
      </div>
    </div>
  );
}

/** The route as a row of dots: brass for visited stops. */
function RouteDots({ total, current, filled }: { total: number; current: number; filled?: boolean[] }) {
  return (
    <div className="mt-4 flex items-center" aria-hidden>
      {Array.from({ length: total }, (_, n) => (
        <div key={n} className="flex flex-1 items-center last:flex-none">
          <span
            className={cn(
              "size-2.5 shrink-0 rounded-full border transition-colors",
              n === current
                ? "scale-125 border-brass bg-brass"
                : (filled ? filled[n] : n < current)
                  ? "border-brass bg-brass/50"
                  : "border-border bg-paper",
            )}
          />
          {n < total - 1 && <span className={cn("h-px flex-1", n < current ? "bg-brass/60" : "bg-border")} />}
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- Recall --------------------------------- */

function Recall({ run, onDone }: { run: Run; onDone: (answers: (string | null)[]) => void }) {
  const { deck, perLocus } = run.settings;
  const groups = useMemo(() => groupsOf(run), [run]);
  const [answers, setAnswers] = useState<(string | null)[]>(() => run.sequence.map(() => null));
  const [slot, setSlot] = useState(0); // index into answers
  const [startedAt] = useState(() => Date.now());
  const elapsed = useElapsed(startedAt);
  const stop = Math.floor(slot / perLocus);
  const g = groups[Math.min(stop, groups.length - 1)];
  const used = new Set(answers.filter(Boolean) as string[]);

  const choose = (id: string) => {
    setAnswers((a) => {
      const next = a.slice();
      next[slot] = id;
      return next;
    });
    setSlot((s) => Math.min(s + 1, run.sequence.length - 1));
  };

  const filledStops = groups.map((_, n) =>
    answers.slice(n * perLocus, n * perLocus + perLocus).every((x) => x !== null),
  );
  const done = answers.every((a) => a !== null);

  return (
    <div className="mx-auto max-w-3xl">
      <TopBar label="Recall" elapsed={elapsed} />
      <RouteDots total={groups.length} current={stop} filled={filledStops} />

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          Stop {stop + 1} of {groups.length}. Walk there in your head. What do you see?
        </p>
        <h2 className="mt-1 text-4xl sm:text-5xl">{g.locus.name}</h2>
        <div className="mt-6 flex justify-center gap-3">
          {g.items.map((_, n) => {
            const idx = stop * perLocus + n;
            const a = answers[idx];
            return (
              <button
                key={idx}
                onClick={() => setSlot(idx)}
                aria-label={`Slot ${n + 1}${a ? `: ${getItem(deck, a).label}` : ", empty"}`}
                className={cn(
                  "rounded-xl p-1 transition-shadow focus-visible:outline-2 focus-visible:outline-ring",
                  idx === slot && "ring-2 ring-brass ring-offset-2 ring-offset-background",
                )}
              >
                {a ? (
                  <ItemFace deck={deck} id={a} label={getItem(deck, a).label} size="md" />
                ) : (
                  <span className="grid h-34 w-24 place-items-center rounded-lg border-2 border-dashed border-border font-heading text-3xl text-muted-foreground">
                    ?
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        {deck === "cards" && <CardPicker used={used} onPick={choose} />}
        {deck === "objects" && <ObjectPicker used={used} onPick={choose} />}
        {deck === "numbers" && <NumberEntry key={slot} onPick={choose} />}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button variant="ghost" disabled={stop === 0} onClick={() => setSlot((stop - 1) * perLocus)}>
            Previous stop
          </Button>
          <Button
            variant="ghost"
            disabled={stop >= groups.length - 1}
            onClick={() => setSlot((stop + 1) * perLocus)}
          >
            Skip stop
          </Button>
        </div>
        <Button size="lg" className="h-10 px-5" variant={done ? "default" : "outline"} onClick={() => onDone(answers)}>
          {done ? "Check my answers" : "Finish with blanks"}
        </Button>
      </div>
    </div>
  );
}

function CardPicker({ used, onPick }: { used: Set<string>; onPick: (id: string) => void }) {
  return (
    <div className="space-y-1.5 overflow-x-auto pb-1">
      {SUITS.map((s) => (
        <div key={s.id} className="flex gap-1.5">
          {RANKS.map((r) => {
            const id = `${r}${s.id}`;
            return (
              <button
                key={id}
                onClick={() => onPick(id)}
                className={cn(
                  "rounded-[6px] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring",
                  used.has(id) && "opacity-30",
                )}
              >
                <PlayingCard id={id} size="sm" />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ObjectPicker({ used, onPick }: { used: Set<string>; onPick: (id: string) => void }) {
  return (
    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
      {DECKS.objects.items.map((o) => (
        <button
          key={o.id}
          onClick={() => onPick(o.id)}
          title={o.image}
          aria-label={o.image}
          className={cn(
            "grid aspect-square place-items-center rounded-md border border-border bg-white text-2xl transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring",
            used.has(o.id) && "opacity-30",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function NumberEntry({ onPick }: { onPick: (id: string) => void }) {
  const [v, setV] = useState("");
  return (
    <form
      className="mx-auto flex max-w-xs gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (/^\d{1,2}$/.test(v)) onPick(v.padStart(2, "0"));
      }}
    >
      <Input
        autoFocus
        inputMode="numeric"
        maxLength={2}
        value={v}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, "");
          setV(val);
          if (val.length === 2) onPick(val);
        }}
        placeholder="00"
        aria-label="Two-digit number"
        className="h-14 bg-paper text-center font-heading text-3xl tabular-nums md:text-3xl"
      />
      <Button type="submit" className="h-14 px-5">
        Enter
      </Button>
    </form>
  );
}

/* --------------------------------- Results -------------------------------- */

function Results({
  run,
  memorizeMs,
  recallMs,
  answers,
  onAgain,
  onSetup,
}: {
  run: Run;
  memorizeMs: number;
  recallMs: number;
  answers: (string | null)[];
  onAgain: () => void;
  onSetup: () => void;
}) {
  const { deck, perLocus, count, palaceId } = run.settings;
  const addSession = useApp((s) => s.addSession);
  const imageFor = useImageFor(deck);
  const correct = run.sequence.filter((id, i) => answers[i] === id).length;
  const saved = useRef(false);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    addSession({ deck, count, perLocus, palaceId, memorizeMs, recallMs, correct });
  }, [addSession, deck, count, perLocus, palaceId, memorizeMs, recallMs, correct]);

  const perfect = correct === count;
  const message = perfect
    ? count >= 52
      ? "A full deck, in order. Now work on speed."
      : "Perfect. Do it once more, then move up a level."
    : correct / count >= 0.8
      ? "Close. Look at the misses below: was the image weak, or did two stops blur together?"
      : "Slow down at each stop and make the images stranger. Accuracy comes before speed.";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <motion.p
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className={cn("font-heading text-7xl tabular-nums sm:text-8xl", perfect && "text-brass")}
        >
          {correct}/{count}
        </motion.p>
        <p className="mt-2 text-muted-foreground">
          {formatMs(memorizeMs)} to memorize, {formatMs(recallMs)} to recall
        </p>
        <p className="mx-auto mt-4 max-w-md">{message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" onClick={onSetup}>
            Change settings
          </Button>
          <Button onClick={onAgain}>Go again</Button>
        </div>
      </div>

      <ol className="mt-12 divide-y divide-border border-y border-border">
        {groupsOf(run).map((g, n) => (
          <li key={g.locus.id} className="grid grid-cols-[2rem_1fr] gap-3 py-4 sm:grid-cols-[2rem_12rem_1fr]">
            <span className="font-heading text-lg text-muted-foreground tabular-nums">{n + 1}</span>
            <span className="font-medium">{g.locus.name}</span>
            <div className="col-start-2 flex flex-wrap gap-4 sm:col-start-3">
              {g.items.map((id, k) => {
                const idx = n * perLocus + k;
                const a = answers[idx];
                const ok = a === id;
                const item = getItem(deck, id);
                return (
                  <div key={id} className="flex items-center gap-3">
                    <ItemFace deck={deck} id={id} label={item.label} size="sm" />
                    <div className="text-sm">
                      <p className="flex items-center gap-1">
                        {ok ? (
                          <Check className="size-4 text-brass" aria-label="Correct" />
                        ) : (
                          <X className="size-4 text-card-red" aria-label="Wrong" />
                        )}
                        {imageFor(id)}
                      </p>
                      {!ok && (
                        <p className="text-muted-foreground">
                          You said {a ? `${getItem(deck, a).label} (${imageFor(a)})` : "nothing"}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

