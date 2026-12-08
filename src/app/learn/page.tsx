"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PlayingCard } from "@/components/item-face";
import { CARD_ITEMS, MAJOR, SUITS } from "@/lib/decks";
import { useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

const LESSONS = [
  { id: "why", title: "Why a palace works" },
  { id: "images", title: "Make images you can't forget" },
  { id: "palace", title: "Choose your palace" },
  { id: "code", title: "Turn cards into pictures" },
  { id: "practice", title: "How to practise" },
];

export default function LearnPage() {
  useHydrated();
  const [i, setI] = useState(0);
  const { lessonsDone, markLesson } = useApp();
  const lesson = LESSONS[i];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [i]);

  const next = () => {
    markLesson(lesson.id);
    setI((n) => Math.min(n + 1, LESSONS.length - 1));
  };

  return (
    <div className="grid gap-10 md:grid-cols-[15rem_1fr]">
      <aside className="md:sticky md:top-24 md:self-start">
        <p className="mb-3 text-sm text-muted-foreground">Lessons</p>
        <ol className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
          {LESSONS.map((l, n) => {
            const done = lessonsDone.includes(l.id);
            return (
              <li key={l.id}>
                <button
                  onClick={() => setI(n)}
                  className={cn(
                    "flex w-full items-center gap-3 whitespace-nowrap md:whitespace-normal rounded-md px-2 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    n === i ? "bg-paper text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full border text-xs",
                      done ? "border-brass bg-brass text-white" : "border-border",
                    )}
                  >
                    {done ? <Check className="size-3" /> : n + 1}
                  </span>
                  {l.title}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <article className="min-w-0 max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="lesson space-y-5 text-[1.05rem] leading-[1.7]"
          >
            <p className="text-sm text-muted-foreground">
              Lesson {i + 1} of {LESSONS.length}
            </p>
            <h1 className="text-4xl leading-tight sm:text-5xl">{lesson.title}</h1>
            {lesson.id === "why" && <Why />}
            {lesson.id === "images" && <Images />}
            {lesson.id === "palace" && <PalaceLesson />}
            {lesson.id === "code" && <Code />}
            {lesson.id === "practice" && <Practice />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-between border-t border-border pt-6">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
            Previous
          </Button>
          {i < LESSONS.length - 1 ? (
            <Button size="lg" className="h-10 px-4" onClick={next}>
              Next: {LESSONS[i + 1].title}
            </Button>
          ) : (
            <Link
              href="/palaces"
              onClick={() => markLesson(lesson.id)}
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
            >
              Build your first palace
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}

function Why() {
  return (
    <>
      <p>
        Your memory for <em>places</em> is extraordinary. You can picture your kitchen, where the light switch is, and
        what you see when you walk out the front door, without ever having tried to learn them. Your memory for lists
        of abstract things, like &ldquo;7 of diamonds, queen of spades, 2 of clubs&rdquo;, is poor.
      </p>
      <p>
        The <strong>method of loci</strong> (Latin for &ldquo;places&rdquo;) borrows the first to do the second. You
        turn each thing to remember into a vivid picture, then leave those pictures one by one at stops along a route
        you know. To recall, you walk the route in your head and look at what&rsquo;s there.
      </p>
      <p>
        It works for ordinary people, not just champions. In a 2017 study, people with no memory training practised
        the method for six weeks. They went from recalling about 26 of 72 words to about 62, close to the scores of
        world-ranked memory athletes, and kept most of the gain four months later.
      </p>
      <Callout>
        Every deck you memorize uses three parts: <strong>a palace</strong> (the route),{" "}
        <strong>an image system</strong> (one picture per card), and <strong>practice</strong> placing and recalling.
        The next lessons cover each.
      </Callout>
    </>
  );
}

const VIVID_RULES = [
  { key: "big", label: "Exaggerated", detail: "Huge, tiny, or far too many of it." },
  { key: "move", label: "Moving", detail: "It's doing something, not sitting still." },
  { key: "sense", label: "Felt", detail: "A sound, smell, texture or temperature." },
  { key: "odd", label: "Absurd or emotional", detail: "Funny, gross, alarming, or touching." },
  { key: "place", label: "Touching the stop", detail: "It interacts with the place it's left in." },
];

function Images() {
  const [scene, setScene] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <>
      <p>
        Your brain keeps what is strange and throws away what is ordinary. &ldquo;A duck is in the sink&rdquo; is
        forgettable. This is not:
      </p>
      <blockquote className="border-l-2 border-brass pl-5 font-heading text-2xl leading-snug">
        A duck the size of a dog is jammed in the sink, flapping and spraying cold water all over your shirt.
      </blockquote>
      <p>Before you leave an image at a stop, check it against these five:</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {VIVID_RULES.map((r) => (
          <li key={r.key} className="rounded-lg border border-border bg-paper p-3">
            <span className="font-medium">{r.label}.</span>{" "}
            <span className="text-muted-foreground">{r.detail}</span>
          </li>
        ))}
      </ul>
      <h2 className="pt-4 text-2xl">Try one</h2>
      <p>
        Picture a <strong>top hat</strong> at your <strong>front door</strong>. Describe the scene, then tick each rule
        it meets.
      </p>
      <Textarea
        value={scene}
        onChange={(e) => setScene(e.target.value)}
        placeholder="e.g. A top hat taller than the door is stuck in the frame, and a rabbit inside it is kicking the doorbell…"
        className="min-h-24 bg-paper text-base"
      />
      <div className="flex flex-wrap gap-2">
        {VIVID_RULES.map((r) => {
          const on = checked.includes(r.key);
          return (
            <button
              key={r.key}
              aria-pressed={on}
              onClick={() => setChecked(on ? checked.filter((k) => k !== r.key) : [...checked, r.key])}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                on ? "border-brass bg-brass text-white" : "border-border bg-paper hover:border-brass",
              )}
            >
              {r.label}
            </button>
          );
        })}
      </div>
      {scene.trim().length > 10 && (
        <p className="text-sm text-muted-foreground">
          {checked.length >= 4
            ? "That one will stick. Close your eyes and look at it for two seconds; that's all it takes."
            : checked.length >= 2
              ? "Good start. Add movement or a sense, like the sound it makes or how it feels to touch."
              : "Push it further. Make it huge, make it move, and make it hit the door."}
        </p>
      )}
      <p>
        With practice, an image takes a second or two to make. You don&rsquo;t need to write them out; just see them
        clearly.
      </p>
    </>
  );
}

function PalaceLesson() {
  return (
    <>
      <p>
        A memory palace is any route you can walk in your head without effort. Your home is the best first palace,
        because you know it better than anywhere else.
      </p>
      <ol className="list-decimal space-y-3 pl-5 marker:font-heading marker:text-brass">
        <li>
          <strong>Pick a direction and keep it.</strong> Walk in the front door and go clockwise through every room.
          You&rsquo;ll always walk it the same way.
        </li>
        <li>
          <strong>Choose distinct stops.</strong> The bed, the stove, the bathtub: things that look different from one
          another. Avoid five identical chairs in a row.
        </li>
        <li>
          <strong>Space them out a little.</strong> Two or three steps apart is right. Too close and images blur into
          each other.
        </li>
        <li>
          <strong>Walk it until it&rsquo;s automatic.</strong> Before using a palace, run through it forwards a few
          times. Loci&rsquo;s palace builder has a walk-through drill for this.
        </li>
      </ol>
      <Callout>
        <strong>How many stops?</strong> One card per stop needs 52 stops for a full deck. Most people start with 10 to
        20 and add more later. Once you&rsquo;re fluent, you can put two or three cards in one scene at each stop, so
        26 or 18 stops cover the deck.
      </Callout>
      <p>
        You can use the same palace again. Leave a day between uses so yesterday&rsquo;s images have faded, or keep
        two or three palaces and rotate them.
      </p>
    </>
  );
}

function Code() {
  const [card, setCard] = useState("3S");
  const item = CARD_ITEMS.find((c) => c.id === card)!;
  const suit = SUITS.find((s) => s.id === card.slice(-1))!;
  return (
    <>
      <p>
        To memorize cards, each one needs a fixed picture you see instantly. Rather than learn 52 random pairings,
        Loci&rsquo;s starter set uses a code so you can work out any card&rsquo;s image the first few times.
      </p>
      <p>
        It&rsquo;s based on the <strong>Major System</strong>, which gives each digit a consonant sound. Vowels are
        free filler.
      </p>
      <div className="overflow-x-auto rounded-lg border border-border bg-paper">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="px-3 py-2 font-normal">Digit</th>
              <th className="px-3 py-2 font-normal">Sounds</th>
              <th className="px-3 py-2 font-normal">How to remember it</th>
            </tr>
          </thead>
          <tbody>
            {MAJOR.map((m) => (
              <tr key={m.digit} className="border-b border-border/60 last:border-0">
                <td className="px-3 py-1.5 font-heading text-lg">{m.digit}</td>
                <td className="px-3 py-1.5 font-medium">{m.sounds}</td>
                <td className="px-3 py-1.5 text-muted-foreground">{m.cue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        For a card, the <strong>suit</strong> gives the first letter (Spades S, Hearts H, Diamonds D, Clubs C/K) and
        the <strong>value</strong> gives the second sound. Aces count as 1 and tens as 0. Jacks, queens and kings are
        people, themed by suit, so they work as actors in your scenes.
      </p>
      <div className="rounded-xl border border-border bg-paper p-5">
        <p className="mb-4 text-sm text-muted-foreground">Pick any card to see how its image is built.</p>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <PlayingCard id={card} size="md" />
          <div>
            <p className="font-heading text-3xl">{item.image}</p>
            <p className="mt-1 text-muted-foreground">{item.hint}</p>
            <p className="mt-1 text-sm text-muted-foreground">{suit.name}</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-13 gap-1">
          {CARD_ITEMS.map((c) => (
            <button
              key={c.id}
              onClick={() => setCard(c.id)}
              aria-label={c.label}
              className={cn(
                "rounded py-1 text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                c.id === card ? "text-white" : "hover:bg-muted",
                SUITS.find((s) => s.id === c.id.slice(-1))!.red && c.id !== card && "text-card-red",
              )}
              style={c.id === card ? { background: "var(--ink)" } : undefined}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <p>
        You can replace any image with your own on the Images page. Images you choose yourself, especially people you
        know, stick better than ones you&rsquo;re given.
      </p>
    </>
  );
}

const LADDER = [
  { what: "5 objects", why: "Learn the feel of placing and walking." },
  { what: "10 objects", why: "Get comfortable with a longer route." },
  { what: "13 cards", why: "One suit's worth. Lean on hints while images are new." },
  { what: "26 cards", why: "Half a deck. Turn hints off." },
  { what: "52 cards", why: "The full deck. Then work on speed." },
];

function Practice() {
  return (
    <>
      <p>Ten to fifteen minutes a day beats an hour once a week. A good session has three parts:</p>
      <ol className="list-decimal space-y-3 pl-5 marker:font-heading marker:text-brass">
        <li>
          <strong>Drill images</strong> for a few minutes on the Images page, until a card&rsquo;s picture appears
          without thinking. This is the slowest part to build and the one that matters most.
        </li>
        <li>
          <strong>Memorize a sequence</strong> on the Train page. Take your time at each stop; accuracy first, speed
          later.
        </li>
        <li>
          <strong>Recall and review</strong>. Look at every miss. Most come from a weak image or two stops that look
          alike, and both are easy to fix.
        </li>
      </ol>
      <h2 className="pt-4 text-2xl">Climb one rung at a time</h2>
      <p>Move up when you get the current level fully right twice in a row.</p>
      <ol className="divide-y divide-border rounded-lg border border-border bg-paper">
        {LADDER.map((l, n) => (
          <li key={l.what} className="flex items-baseline gap-4 px-4 py-3">
            <span className="font-heading text-lg text-brass">{n + 1}</span>
            <span className="w-28 shrink-0 font-medium">{l.what}</span>
            <span className="text-muted-foreground">{l.why}</span>
          </li>
        ))}
      </ol>
      <Callout>
        Testing yourself is what makes memories last. Recalling something with a growing gap between attempts (a day,
        then two, then four) keeps it far better than re-reading it. The image drill schedules reviews this way.
      </Callout>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/train?deck=objects&count=5" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
          Try 5 objects now
        </Link>
      </div>
    </>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg bg-secondary px-5 py-4 text-[0.98rem]">{children}</div>;
}
