import Link from "next/link";
import { ArrowUpRight, Camera, Mail, MapPin, Phone, Snowflake } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { OFFICE } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-forest-deep text-cream">
      <div className="container-page py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/65">
              Thoughtful gift baskets filled with things made in Uganda — woven,
              poured, roasted and beaded by people who care.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-gold-soft">
              <Snowflake className="size-3.5" />
              Christmas orders close 18 Dec
            </p>
            <div className="mt-6 flex gap-2">
              <a
                href={`https://wa.me/${OFFICE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-gold hover:text-gold"
                aria-label="Chat on WhatsApp"
              >
                <Phone className="size-4" />
              </a>
              <a
                href={`mailto:${OFFICE.email}`}
                className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-gold hover:text-gold"
                aria-label="Email us"
              >
                <Mail className="size-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-gold hover:text-gold"
                aria-label="Instagram"
              >
                <Camera className="size-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold">
              Shop
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/70">
              <li>
                <Link className="transition hover:text-cream" href="/build">
                  Build your own basket
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-cream" href="/#ready-made">
                  Ready-made baskets
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-cream" href="/#how-it-works">
                  How it works
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-cream" href="/#delivery">
                  Delivery &amp; returns
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold">
              Help
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/70">
              <li>
                <a className="transition hover:text-cream" href={`mailto:${OFFICE.email}`}>
                  Email us
                </a>
              </li>
              <li>
                <a
                  className="transition hover:text-cream"
                  href={`https://wa.me/${OFFICE.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a className="transition hover:text-cream" href={`tel:${OFFICE.phone.replace(/\s/g, "")}`}>
                  {OFFICE.phone}
                </a>
              </li>
              <li>
                <span className="text-cream/45">Corporate gifting</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold">
              Visit the studio
            </h3>
            <p className="mt-5 flex gap-3 text-sm leading-relaxed text-cream/70">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>
                {OFFICE.address}
                <br />
                {OFFICE.hours}
              </span>
            </p>
            <a
              href="https://maps.google.com/?q=0.3153,32.588"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold transition hover:text-gold-soft"
            >
              Get directions
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream/10 pt-6 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© Sanyu Gifts. Made with care in Kampala.</p>
          <p className="flex items-center gap-2">
            Deliveries powered by
            <span className="font-bold tracking-wide text-cream/70">SafeBoda</span>
            <span className="size-1 rounded-full bg-gold" />
            <span>Demo storefront</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
