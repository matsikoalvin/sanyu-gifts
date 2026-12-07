import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Check,
  ChevronDown,
  Clock,
  Gift,
  HeartHandshake,
  MapPin,
  PackageCheck,
  PenLine,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Truck,
} from "lucide-react";
import { CuratedBasketCard } from "@/components/catalog/curated-basket-card";
import { ItemVisual } from "@/components/catalog/item-visual";
import { SeasonalBasketFeature } from "@/components/catalog/seasonal-basket-feature";
import { CURATED_BASKETS, getBase, getItem } from "@/lib/catalog";
import { formatUGX } from "@/lib/utils";

const HERO_ITEMS = ["rwenzori-coffee", "bujo-honey", "kampala-candle", "greeting-card"];

const VALUE_PROPS = [
  {
    icon: HeartHandshake,
    title: "Made here",
    copy: "Coffee, honey, shea and ceramics from Ugandan makers.",
  },
  {
    icon: PenLine,
    title: "Wrapped by hand",
    copy: "Kraft paper, a ribbon and your note in real ink.",
  },
  {
    icon: Bike,
    title: "Tracked live",
    copy: "Follow your rider from our studio to their door.",
  },
  {
    icon: Clock,
    title: "Same-day",
    copy: "Order before 3pm for delivery today in Kampala.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: Gift,
    title: "Pick the basket",
    copy: "Choose a little, classic or grand woven kiondo. It sets the mood and the room you have.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Fill it with good things",
    copy: "Add Rwenzori coffee, wildflower honey, a soy candle, something sweet. Our basket meter keeps it balanced.",
  },
  {
    number: "03",
    icon: PenLine,
    title: "Add your note & drop-off",
    copy: "Write the thing you keep meaning to say. Add their area and a landmark for the rider.",
  },
  {
    number: "04",
    icon: PackageCheck,
    title: "We wrap. SafeBoda delivers.",
    copy: "We pack it beautifully, hand it to a SafeBoda rider, and send you a link to follow it all the way.",
  },
];

const FAQS = [
  {
    q: "Where do you deliver?",
    a: "We deliver across Kampala — Kololo, Nakasero, Ntinda, Bugolobi, Muyenga, Kabalagala, Kansanga, Najjera and many more areas. At checkout you'll pick your area and add a landmark, and we'll get a live delivery quote before you pay.",
  },
  {
    q: "How much does delivery cost?",
    a: "Delivery is quoted live by SafeBoda based on the distance from our studio on Kimathi Avenue to your recipient's area. You'll see the exact fee at checkout before placing the order. No surprises after you've paid.",
  },
  {
    q: "How fast is it?",
    a: "Most Kampala deliveries arrive within 60–90 minutes once the basket is ready. Order before 3pm on a weekday for same-day delivery. Orders placed later go out the next morning.",
  },
  {
    q: "Can I add a handwritten note?",
    a: "Always. Add your message while building the basket and we'll write it by hand on a textured card. If you choose gift wrapping, the note goes on the outside so they can read it first.",
  },
  {
    q: "What if the recipient isn't home?",
    a: "The rider will call the number you give us. If nobody can receive the basket, we'll bring it back to the studio and contact you to arrange another drop. A second delivery is charged at the quoted delivery rate.",
  },
  {
    q: "Can I order for Christmas?",
    a: "Yes. Our Sanyu Christmas Hamper is available until 18 December, and any basket can go out with a festive handwritten note. Order by 18 December for delivery before Christmas Eve. For larger Christmas orders, WhatsApp us and we'll plan the drops with you.",
  },
  {
    q: "Do you do corporate or bulk gifting?",
    a: "Yes — for teams, clients and end-of-year thank-yous. Email hello@sanyu.gifts with quantities and dates and we'll put together something lovely.",
  },
];

export default function HomePage() {
  const heroItems = HERO_ITEMS.map((id) => getItem(id)).filter(
    (item) => item !== undefined,
  );
  const heroBase = getBase("kiondo-classic");
  const heroTotal =
    (heroBase?.price ?? 0) +
    heroItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-10 size-[28rem] rounded-full bg-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-[32rem] rounded-full bg-terracotta/10 blur-3xl" />

        <div className="container-page grid items-center gap-14 py-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16 lg:py-24">
          <div className="relative z-10 animate-fade-up">
            <span className="eyebrow">
              <Snowflake className="size-3.5" />
              Christmas gifting, made in Kampala
            </span>
            <h1 className="display mt-5 text-[2.9rem] sm:text-6xl lg:text-[4.4rem]">
              Send a little{" "}
              <span className="relative inline-block text-terracotta">
                Uganda
                <svg
                  className="absolute -bottom-2 left-0 w-full text-gold"
                  viewBox="0 0 200 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9c34-6 68-7 101-4 28 2 56 3 93-2"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              , wrapped with care.
            </h1>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg">
              Choose a woven basket, fill it with coffee, honey, candles and
              handmade treasures from local makers. We wrap it, write your note,
              and a SafeBoda rider brings it to their door.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/build" className="btn-primary">
                Build a gift basket
                <ArrowRight className="size-4" />
              </Link>
              <Link href="#ready-made" className="btn-secondary">
                Explore ready-made
              </Link>
            </div>

            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[0.7rem] font-bold text-[#8b651c]">
              <Snowflake className="size-3.5" />
              Christmas orders close 18 December
            </p>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[0.78rem] font-semibold text-forest/60">
              <span className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-sage text-forest">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Same-day in Kampala
              </span>
              <span className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-sage text-forest">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Live rider tracking
              </span>
              <span className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-sage text-forest">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Notes written by hand
              </span>
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[31rem] animate-fade-in lg:max-w-none">
            <div className="absolute inset-0 translate-x-4 translate-y-5 rotate-2 rounded-[2.8rem] bg-terracotta/15" />
            <div className="absolute inset-0 -translate-x-3 translate-y-2 -rotate-2 rounded-[2.8rem] bg-gold/20" />

            <div className="relative overflow-hidden rounded-[2.8rem] bg-forest p-5 shadow-soft sm:p-7">
              <div className="absolute -right-16 -top-16 size-56 rounded-full bg-gold/15 blur-2xl" />
              <div className="woven relative rounded-[2.1rem] border border-cream/20 p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-forest-deep px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-cream">
                    The Kiondo Classic
                  </span>
                  <span className="rounded-full bg-cream/80 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest">
                    {heroItems.length} treats
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {heroItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={
                        index % 2 === 0
                          ? "translate-y-2"
                          : "-translate-y-1"
                      }
                    >
                      <ItemVisual
                        emoji={item.emoji}
                        image={item.image}
                        alt={item.name}
                        tone={item.tone}
                        className="aspect-[1.18/1] rounded-2xl border border-white/40"
                        emojiClassName="text-5xl sm:text-6xl"
                        sizes="(max-width: 1024px) 40vw, 220px"
                        loading={index === 0 ? "eager" : undefined}
                      />
                      <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                        <span className="truncate text-[0.7rem] font-bold text-forest/70">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-[0.68rem] font-semibold text-forest/45 tabular-nums">
                          {formatUGX(item.price)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3.5 shadow-sm">
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/45">
                      A little of everything
                    </p>
                    <p className="font-display text-lg font-semibold text-forest-deep tabular-nums">
                      {formatUGX(heroTotal)}
                    </p>
                  </div>
                  <span className="grid size-10 place-items-center rounded-full bg-forest text-cream">
                    <ArrowUpRight className="size-4.5" />
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-8 flex rotate-6 items-center gap-2 rounded-full bg-gold px-3.5 py-2 text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-forest-deep shadow-lift sm:-right-5">
              <Bike className="size-3.5" />
              Delivered by SafeBoda
            </div>
            <div className="absolute -left-2 bottom-14 -rotate-3 rounded-2xl border border-line bg-cream px-4 py-3 shadow-lift sm:-left-6">
              <p className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-clay">
                Included
              </p>
              <p className="flex items-center gap-1.5 font-display text-sm font-semibold text-forest-deep">
                <PenLine className="size-3.5 text-clay" />
                Handwritten note
              </p>
            </div>
          </div>
        </div>

        <div className="border-y border-line/70 bg-white/40">
          <div className="container-page grid grid-cols-2 gap-x-6 gap-y-7 py-8 lg:grid-cols-4">
            {VALUE_PROPS.map((value) => (
              <div key={value.title} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest/6 text-forest">
                  <value.icon className="size-4.5" strokeWidth={1.7} />
                </span>
                <div>
                  <p className="text-sm font-bold text-forest-deep">{value.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {value.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="ready-made" className="container-page scroll-mt-28 py-16 sm:py-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Ready-made, still personal</span>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              Lovely baskets, <span className="text-terracotta">ready when you are.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-muted">
              Start with one of our gift-giver favourites, then swap, add or
              remove anything you like. Every basket is still wrapped with your
              note.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            <Link href="#christmas" className="btn-secondary">
              <Snowflake className="size-4" />
              Christmas hamper
            </Link>
            <Link href="/build" className="btn-secondary">
              Start from scratch
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {CURATED_BASKETS.filter((basket) => !basket.seasonal).map((basket) => (
            <CuratedBasketCard key={basket.id} basket={basket} />
          ))}
        </div>
      </section>

      <SeasonalBasketFeature />

      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-12 text-cream shadow-soft sm:px-10 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-terracotta/20 blur-3xl" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            <div>
              <span className="eyebrow !text-gold">Make it personal</span>
              <h2 className="display mt-4 text-4xl !text-cream sm:text-5xl">
                Build a basket that feels like <em className="text-gold-soft">them.</em>
              </h2>
              <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-cream/65">
                Pick a basket size, then choose from our shelf of Ugandan-made
                treats. The points meter keeps things balanced, so the basket
                always feels generous — never crammed.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-cream/80">
                {[
                  "Mix coffee, pantry treats, beauty and homeware",
                  "A handwritten note is included with every basket",
                  "Delivery quoted live before you confirm",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/20 text-gold">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
              <Link href="/build" className="btn-gold mt-8">
                Start building
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute inset-0 translate-y-3 rotate-2 rounded-[2rem] bg-cream/10" />
              <div className="relative rounded-[2rem] bg-cream p-5 text-ink shadow-soft sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                      You're building
                    </p>
                    <p className="mt-1 font-display text-xl font-semibold text-forest-deep">
                      The Kiondo Classic
                    </p>
                  </div>
                  <span className="rounded-full bg-sage px-3 py-1 text-[0.62rem] font-bold text-forest">
                    92 / 150 pts
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full w-[61%] rounded-full bg-forest" />
                </div>

                <div className="mt-5 space-y-2.5">
                  {heroItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-line/80 bg-white/70 p-2 pr-3"
                    >
                      <ItemVisual
                        emoji={item.emoji}
                        image={item.image}
                        tone={item.tone}
                        className="size-10 rounded-lg"
                        emojiClassName="text-xl"
                        sizes="40px"
                      />
                      <span className="flex-1 text-[0.78rem] font-semibold text-forest/80">
                        {item.name}
                      </span>
                      <span className="text-[0.72rem] font-semibold text-forest/45 tabular-nums">
                        {formatUGX(item.price)}
                      </span>
                      <span className="grid size-6 place-items-center rounded-full bg-forest text-cream">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/80 pt-3">
                  <span className="text-xs font-semibold text-forest/50">Basket + 4 treats</span>
                  <span className="font-display text-lg font-semibold text-forest-deep tabular-nums">
                    {formatUGX(130000)}
                  </span>
                </div>
              </div>
              <span className="absolute -right-3 -top-3 rotate-6 rounded-full bg-terracotta px-3 py-1.5 text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-cream shadow-lift">
                61% full
              </span>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="container-page scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">From click to doorstep</span>
          <h2 className="display mt-4 text-4xl sm:text-5xl">
            Four small steps. One very good gift.
          </h2>
          <p className="mt-4 text-[0.98rem] leading-relaxed text-muted">
            We handle the wrapping, the handwriting and the rider. You take the
            credit.
          </p>
        </div>

        <div className="relative mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-12 hidden border-t border-dashed border-forest/20 xl:block" />
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="relative rounded-[1.6rem] border border-line/80 bg-white/60 p-6 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-full bg-forest text-cream">
                  <step.icon className="size-5" strokeWidth={1.7} />
                </span>
                <span className="font-display text-3xl text-forest/12">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-forest-deep">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="delivery" className="container-page scroll-mt-28">
        <div className="grid overflow-hidden rounded-[2.5rem] border border-line/80 bg-white/60 shadow-soft lg:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-14">
            <span className="eyebrow">Delivery, sorted</span>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              From our studio to their door — with{" "}
              <span className="text-terracotta">SafeBoda.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-muted">
              We hand your finished basket to a SafeBoda rider and send you a
              live tracking link. No guessing, no "it's on the way" without
              proof. Just a lovely thing arriving at a door.
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-5">
              <div>
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                  Cover
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-forest-deep">
                  Kampala-wide
                </dd>
              </div>
              <div>
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                  Typical drop
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-forest-deep">
                  60–90 min
                </dd>
              </div>
              <div>
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                  Delivery fee
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-forest-deep">
                  Quoted live
                </dd>
              </div>
              <div>
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                  Confirmation
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-forest-deep">
                  Optional code
                </dd>
              </div>
            </dl>

            <p className="mt-7 flex items-start gap-2 text-xs leading-relaxed text-forest/50">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest/60" />
              Delivery is priced by SafeBoda from our Kimathi Avenue studio to
              your recipient's area. You see the exact fee at checkout before
              you place the order.
            </p>
          </div>

          <div className="relative flex items-center justify-center overflow-hidden bg-forest p-8 sm:p-12">
            <div className="absolute -right-20 -top-20 size-72 rounded-full bg-gold/15 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 size-80 rounded-full bg-terracotta/20 blur-3xl" />
            <div className="relative w-full max-w-sm">
              <div className="rounded-[1.8rem] bg-cream p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/45">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-terracotta opacity-60" />
                      <span className="relative inline-flex size-2 rounded-full bg-terracotta" />
                    </span>
                    Rider on the way
                  </span>
                  <span className="rounded-full bg-sage px-2.5 py-1 text-[0.6rem] font-bold text-forest">
                    22 min
                  </span>
                </div>

                <div className="relative mt-6 space-y-7">
                  <div className="absolute left-[1.1rem] top-8 h-[4.6rem] border-l-2 border-dashed border-forest/20" />
                  <div className="flex items-start gap-3">
                    <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-forest text-cream">
                      <Gift className="size-4" />
                    </span>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-forest/40">
                        Picked up · 2:14pm
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-forest-deep">
                        Sanyu Gifts Studio
                      </p>
                      <p className="text-xs text-muted">Kimathi Avenue, Kampala</p>
                    </div>
                  </div>

                  <div className="ml-12 flex items-center gap-2 rounded-xl bg-gold/15 px-3 py-2">
                    <Bike className="size-4 text-clay" />
                    <span className="text-xs font-semibold text-forest/70">
                      Ssekyewa · SB 1042
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-gold text-forest-deep">
                      <MapPin className="size-4" />
                    </span>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-forest/40">
                        Delivering to
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-forest-deep">
                        Nakato, Bugolobi
                      </p>
                      <p className="text-xs text-muted">Near Village Mall</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-xl border border-line bg-white/60 px-3 py-2.5">
                  <span className="text-[0.68rem] font-semibold text-forest/55">
                    Powered by SafeBoda
                  </span>
                  <span className="text-sm font-bold text-forest-deep tabular-nums">
                    UGX 9,500
                  </span>
                </div>
              </div>

              <div className="absolute -bottom-4 -right-3 flex items-center gap-2 rounded-full bg-gold px-3.5 py-2 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] text-forest-deep shadow-lift">
                <Truck className="size-3.5" />
                Live tracking
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 overflow-hidden border-y border-line/70 bg-parchment/60 py-7 sm:mt-24">
        <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
          {[...Array(2)].map((_, copy) => (
            <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
              {[
                "Birthdays",
                "Christmas",
                "Thank-yous",
                "New homes",
                "Baby showers",
                "Just because",
                "Weddings",
                "Corporate gifting",
                "Graduations",
              ].map((occasion) => (
                <span
                  key={`${copy}-${occasion}`}
                  className="flex items-center gap-8 font-display text-xl font-semibold text-forest/45"
                >
                  {occasion}
                  <Sparkles className="size-4 text-gold" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <span className="eyebrow">Good to know</span>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              Questions, answered.
            </h2>
            <p className="mt-4 max-w-sm text-[0.96rem] leading-relaxed text-muted">
              Still curious? WhatsApp us on{" "}
              <a
                href="https://wa.me/256700000000"
                className="font-semibold text-forest underline decoration-gold decoration-2 underline-offset-4"
              >
                +256 700 000 000
              </a>{" "}
              and a human will reply.
            </p>
            <div className="mt-8 hidden rounded-2xl border border-line bg-white/60 p-5 lg:block">
              <p className="flex items-center gap-2 text-sm font-bold text-forest">
                <Clock className="size-4 text-clay" />
                Cut-off for same-day delivery
              </p>
              <p className="mt-1 text-sm text-muted">
                3:00pm, Monday to Saturday. Later orders are delivered the next
                morning.
              </p>
            </div>
          </div>

          <div className="divide-y divide-line/80 border-y border-line/80">
            {FAQS.map((faq, index) => (
              <details key={faq.q} className="group py-1" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-baseline gap-4">
                    <span className="font-display text-sm text-clay/45">
                      0{index + 1}
                    </span>
                    <span className="text-[1.02rem] font-bold text-forest-deep">
                      {faq.q}
                    </span>
                  </span>
                  <ChevronDown className="size-5 shrink-0 text-forest/40 transition group-open:rotate-180" />
                </summary>
                <p className="pb-6 pl-9 pr-10 text-sm leading-relaxed text-muted">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-terracotta px-6 py-14 text-center text-cream shadow-soft sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full bg-gold/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-forest/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-cream/65">
              Go on, make someone's day
            </span>
            <h2 className="display mt-4 text-4xl !text-cream sm:text-6xl">
              A small basket. A very good day.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[0.98rem] leading-relaxed text-cream/75">
              Start with a little, classic or grand kiondo and fill it with
              things they'll actually use, eat and love.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/build" className="btn bg-cream text-forest-deep hover:-translate-y-0.5 hover:bg-white">
                Build your basket
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/#ready-made"
                className="btn border border-cream/30 text-cream hover:-translate-y-0.5 hover:bg-cream/10"
              >
                See ready-made
              </Link>
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-cream/50">
              Wrapped in Kampala · Delivered by SafeBoda
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
