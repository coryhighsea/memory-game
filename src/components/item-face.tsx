import { cn } from "@/lib/utils";
import { SUITS, type DeckId } from "@/lib/decks";

/** A playing card drawn in CSS. `id` like "10H", "QS". */
export function PlayingCard({
  id,
  size = "md",
  className,
}: {
  id: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const rank = id.slice(0, -1);
  const suit = SUITS.find((s) => s.id === id.slice(-1))!;
  const dims = {
    sm: "w-10 h-14 text-xs rounded-[5px]",
    md: "w-24 h-34 text-base rounded-lg",
    lg: "w-40 h-56 text-2xl rounded-xl",
  }[size];
  const pip = { sm: "text-lg", md: "text-5xl", lg: "text-8xl" }[size];
  return (
    <div
      role="img"
      aria-label={`${rank === "A" ? "Ace" : rank === "J" ? "Jack" : rank === "Q" ? "Queen" : rank === "K" ? "King" : rank} of ${suit.name}`}
      className={cn(
        "relative shrink-0 select-none border border-[#cfcadf] bg-white shadow-[0_1px_0_#cfcadf,0_6px_16px_-8px_rgba(31,28,77,0.35)]",
        
        dims,
        className,
      )}
      style={{ color: suit.red ? "var(--card-red)" : "var(--ink)" }}
    >
      {size !== "sm" && (
        <>
          <span className="absolute left-[8%] top-[5%] flex flex-col items-center font-heading leading-none">
            <span>{rank}</span>
            <span className="text-[0.8em]">{suit.symbol}</span>
          </span>
          <span className="absolute bottom-[5%] right-[8%] flex rotate-180 flex-col items-center font-heading leading-none">
            <span>{rank}</span>
            <span className="text-[0.8em]">{suit.symbol}</span>
          </span>
        </>
      )}
      <span className={cn("absolute inset-0 grid place-items-center font-heading leading-none", pip)}>
        {size === "sm" ? (
          <span className="flex flex-col items-center text-[0.8rem] leading-none">
            <span>{rank}</span>
            <span>{suit.symbol}</span>
          </span>
        ) : ["J", "Q", "K"].includes(rank) ? (
          <span className="flex flex-col items-center">
            <span>{rank}</span>
            <span className="text-[0.45em]">{suit.symbol}</span>
          </span>
        ) : (
          suit.symbol
        )}
      </span>
    </div>
  );
}

/** Renders any deck item as a tile: playing card, number plate or emoji. */
export function ItemFace({
  deck,
  id,
  label,
  size = "md",
  className,
}: {
  deck: DeckId;
  id: string;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  if (deck === "cards") return <PlayingCard id={id} size={size} className={className} />;
  const dims = {
    sm: "w-10 h-14 text-lg rounded-[5px]",
    md: "w-24 h-34 text-5xl rounded-lg",
    lg: "w-40 h-56 text-8xl rounded-xl",
  }[size];
  return (
    <div
      className={cn(
        "grid shrink-0 select-none place-items-center border border-[#cfcadf] bg-white shadow-[0_1px_0_#cfcadf,0_6px_16px_-8px_rgba(31,28,77,0.35)]",
        deck === "numbers" && "font-heading tabular-nums",
        dims,
        className,
      )}
    >
      {label}
    </div>
  );
}
