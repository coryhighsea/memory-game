"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { PlayingCard } from "./item-face";

const STOPS = [
  { locus: "Front door", card: "3S", scene: "A sumo wrestler is wedged in your front door, sweating." },
  { locus: "Coat hooks", card: "AH", scene: "Every coat hook wears a tiny top hat, tipping it at you." },
  { locus: "Kitchen sink", card: "7D", scene: "A duck paddles in the sink, quacking at the running tap." },
  { locus: "Your bed", card: "QS", scene: "A witch is asleep in your bed, broom under the covers." },
];

/** The hero: a short walk through a palace, dropping one card at each stop. */
export function RouteDemo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? STOPS.length - 1 : 0);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STOPS.length), 2800);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <div className="relative">
      <ol className="relative grid gap-0">
        {STOPS.map((s, i) => {
          const reached = i <= step;
          const current = i === step;
          return (
            <li key={s.locus} className="relative grid grid-cols-[2rem_1fr] gap-4 pb-6 last:pb-0">
              {/* route line */}
              {i < STOPS.length - 1 && (
                <span aria-hidden className="absolute left-[0.95rem] top-8 bottom-0 w-px bg-border">
                  <motion.span
                    className="absolute inset-x-0 top-0 bg-brass"
                    initial={false}
                    animate={{ height: i < step ? "100%" : "0%" }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                  />
                </span>
              )}
              <span
                aria-hidden
                className={`relative z-10 mt-1 grid size-8 place-items-center rounded-full border text-xs tabular-nums transition-colors duration-500 ${
                  reached ? "border-brass bg-brass text-white" : "border-border bg-paper text-muted-foreground"
                }`}
              >
                {i + 1}
              </span>
              <div className="flex min-h-16 items-start gap-4">
                <div className="w-10 shrink-0">
                  <AnimatePresence>
                    {reached && (
                      <motion.div
                        initial={{ y: -24, rotate: -12, opacity: 0 }}
                        animate={{ y: 0, rotate: i % 2 ? 4 : -3, opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      >
                        <PlayingCard id={s.card} size="sm" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div>
                  <p className={`font-medium transition-colors ${reached ? "text-foreground" : "text-muted-foreground"}`}>
                    {s.locus}
                  </p>
                  <AnimatePresence mode="wait">
                    {current && (
                      <motion.p
                        key={s.card}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mt-1 max-w-sm text-sm text-muted-foreground"
                      >
                        {s.scene}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
