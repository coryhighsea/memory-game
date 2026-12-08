# Loci: memory palace trainer

Learn the method of loci and practise memorizing ordered sequences: everyday objects, two-digit numbers, and full 52-card decks.

## How it works

1. **Learn**: five short lessons on vivid imagery, building a memory palace, the Major System, and a practice plan.
2. **Palaces**: build routes of stops (start from the home or commute template), then use *Walk it* to drill the order.
3. **Images**: every card/number has a fixed image (Major-System-based starter set, fully editable). Drill them with a Leitner-style spaced-repetition flashcard mode.
4. **Train**: pick a deck, a count and items per stop. Memorize stop by stop, recall by walking the route again, and review each miss.

Everything is stored in your browser's localStorage. There are no accounts and no server.

### Card code

Suit gives the first consonant (Spades **S**, Hearts **H**, Diamonds **D**, Clubs **C/K**). Value gives the second via the Major System (A=1 t/d, 2 n, 3 m, 4 r, 5 l, 6 sh/ch/j, 7 k/g, 8 f/v, 9 p/b, 10=0 s/z). So 3♠ = S+m = *Sumo wrestler*, 7♦ = D+k = *Duck*. Face cards are people themed by suit.

## Stack

Next.js 16 (App Router) · Bun · Tailwind CSS v4 · shadcn/ui (Base UI) · Motion · Zustand (persisted) · Lucide icons

## Development

```bash
bun install
bun run dev     # http://localhost:3000
bun run build
bun run lint
```

## Code map

- `src/lib/decks.ts`: decks, starter image systems, Major System table, palace templates
- `src/lib/store.ts`: persisted app state (palaces, custom images, sessions, drill schedule)
- `src/app/learn`: lessons
- `src/app/palaces`: palace builder and walk-through drill
- `src/app/images`: image editor and spaced-repetition drill
- `src/app/train`: the memorize → recall → results game
