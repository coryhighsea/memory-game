"use client";

import Link from "next/link";
import { RouteDemo } from "@/components/route-demo";
import { buttonVariants } from "@/components/ui/button";
import { DECKS } from "@/lib/decks";
import { drillMastered, useApp, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export default function Home() {
  const hydrated = useHydrated();
  const { lessonsDone, palaces, drill, sessions } = useApp();

  const lociTotal = palaces.reduce((n, p) => n + p.loci.length, 0);
  const cardMastery = drillMastered(drill, "cards");
  const steps = [
    {
      href: "/learn",
      title: "Learn how it works",
      body: "Five short lessons on vivid images, memory palaces and turning cards into pictures.",
      status: `${lessonsDone.length} of 5 lessons read`,
      done: lessonsDone.length >= 5,
    },
    {
      href: "/palaces",
      title: "Build a memory palace",
      body: "List the stops on a route you know well: your home, your commute, a school you went to.",
      status: palaces.length ? `${palaces.length} palace${palaces.length > 1 ? "s" : ""}, ${lociTotal} stops` : "No palaces yet",
      done: lociTotal >= 10,
    },
    {
      href: "/images",
      title: "Learn your images",
      body: "Give every card (or number) one fixed picture, then drill until it comes to you instantly.",
      status: `${cardMastery} of 52 card images learned`,
      done: cardMastery >= 52,
    },
    {
      href: "/train",
      title: "Memorize a shuffled deck",
      body: "Walk your palace, place an image at each stop, then walk it again to recall the order.",
      status: sessions.length ? `${sessions.length} sessions so far` : "Start with 5 objects",
      done: sessions.some((s) => s.deck === "cards" && s.count === 52 && s.correct === 52),
    },
  ];

  return (
    <div className="space-y-20">
      <section className="grid items-start gap-12 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-12">
        <div>
          <h1 className="text-5xl leading-[1.02] sm:text-6xl">Put a whole deck of cards inside your house.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Memory champions don&rsquo;t have special brains. They turn each card into a vivid picture and leave
            those pictures, in order, along a route they already know. Loci teaches the method and gives you a place
            to practise it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/learn" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}>
              Start the first lesson
            </Link>
            <Link href="/train" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-11 px-5 text-base")}>
              Practise now
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-paper p-6 sm:p-8">
          <p className="mb-5 text-sm text-muted-foreground">A walk through someone&rsquo;s palace</p>
          <RouteDemo />
        </div>
      </section>

      <section>
        <h2 className="text-3xl">Your path to a full deck</h2>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Most people can remember a 52-card deck after a few weeks of short sessions. Do the steps in order; each one
          builds on the last.
        </p>
        <ol className="mt-8 divide-y divide-border border-y border-border">
          {steps.map((s, i) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group grid grid-cols-[2.5rem_1fr] gap-4 py-6 focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[3rem_1fr_auto] sm:items-center"
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full border font-heading text-lg",
                    hydrated && s.done ? "border-brass bg-brass text-white" : "border-border text-muted-foreground",
                  )}
                >
                  {hydrated && s.done ? <Check className="size-4" /> : i + 1}
                </span>
                <span>
                  <span className="block text-xl font-heading group-hover:underline decoration-brass underline-offset-4">
                    {s.title}
                  </span>
                  <span className="mt-1 block max-w-xl text-muted-foreground">{s.body}</span>
                </span>
                <span className="col-start-2 text-sm text-muted-foreground sm:col-start-3">
                  {hydrated ? s.status : " "}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-8 md:grid-cols-3">
        {(["objects", "numbers", "cards"] as const).map((d) => (
          <div key={d}>
            <h3 className="text-xl">{DECKS[d].name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{DECKS[d].blurb}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
