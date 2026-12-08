"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/palaces", label: "Palaces" },
  { href: "/images", label: "Images" },
  { href: "/train", label: "Train" },
];

export function SiteNav() {
  const path = usePathname();
  return (
    <header className="border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40">
      <nav className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="font-heading text-2xl leading-none tracking-tight">
          Loci
        </Link>
        <ul className="ml-auto flex items-center gap-1 text-sm">
          {LINKS.map((l) => {
            const active = path.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    active && "text-foreground underline decoration-brass decoration-2 underline-offset-[6px]",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
