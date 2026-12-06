import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  tone = "dark",
  compact = false,
  className,
}: {
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Sanyu gift baskets — home"
      className={cn("group inline-flex items-center gap-3", className)}
    >
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-[0.9rem] bg-forest shadow-lift transition-transform duration-300 group-hover:-rotate-3">
        <svg viewBox="0 0 44 44" className="size-9" aria-hidden="true">
          <circle cx="22" cy="17.5" r="5.2" fill="#d9a441" />
          <path
            d="M12.5 17.5c0-5.5 4.2-9.2 9.5-9.2s9.5 3.7 9.5 9.2"
            fill="none"
            stroke="#f0d9a6"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M12 20.5h20l-2.2 13.2a2.5 2.5 0 0 1-2.46 2.05H16.66a2.5 2.5 0 0 1-2.46-2.05L12 20.5Z"
            fill="#faf5eb"
          />
          <path
            d="M15.5 24.5h13M16.4 29.2h11.2M17.3 33.9h9.4"
            stroke="#173f35"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M11.2 20.5h21.6"
            stroke="#faf5eb"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-[1.6rem] font-semibold tracking-[-0.04em]",
              tone === "light" ? "text-cream" : "text-forest-deep",
            )}
            style={{ fontVariationSettings: '"SOFT" 40, "WONK" 1' }}
          >
            sanyu
          </span>
          <span
            className={cn(
              "mt-1 text-[0.55rem] font-bold uppercase tracking-[0.32em]",
              tone === "light" ? "text-cream/55" : "text-forest/50",
            )}
          >
            Gift baskets
          </span>
        </span>
      )}
    </Link>
  );
}
