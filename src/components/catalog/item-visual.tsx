import type { ItemTone } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const TONE_TILE: Record<ItemTone, string> = {
  clay: "bg-[#f0d8cd]",
  sage: "bg-[#dde7d5]",
  gold: "bg-[#f4e4bc]",
  rose: "bg-[#f4dde2]",
  plum: "bg-[#e9dfee]",
  sky: "bg-[#dce9ec]",
};

export const TONE_TEXT: Record<ItemTone, string> = {
  clay: "text-[#8e3c22]",
  sage: "text-[#3c5c42]",
  gold: "text-[#8b651c]",
  rose: "text-[#8f4256]",
  plum: "text-[#654270]",
  sky: "text-[#2f5d66]",
};

export function ItemVisual({
  emoji,
  tone,
  className,
  emojiClassName,
}: {
  emoji: string;
  tone: ItemTone;
  className?: string;
  emojiClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-2xl",
        TONE_TILE[tone],
        className,
      )}
    >
      <div className="absolute -right-5 -top-6 size-20 rounded-full bg-white/35 blur-xl" />
      <div className="absolute -bottom-8 -left-5 size-24 rounded-full bg-white/20 blur-lg" />
      <span
        className={cn("relative drop-shadow-[0_10px_16px_rgba(13,42,35,0.18)]", emojiClassName)}
        role="img"
        aria-hidden="true"
      >
        {emoji}
      </span>
    </div>
  );
}
