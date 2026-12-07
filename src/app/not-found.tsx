import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShoppingBasket } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page py-20 sm:py-28">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-line bg-white/65 p-8 text-center shadow-soft sm:p-12">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-forest">
          <ShoppingBasket className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-clay">
          404 · Nothing here
        </p>
        <h1 className="display mt-3 text-4xl">This basket wandered off.</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The page you're looking for doesn't exist, or the order reference is
          wrong. Check the link again or start a fresh basket.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/build" className="btn-primary">
            Build a basket
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/" className="btn-secondary">
            Back home
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
