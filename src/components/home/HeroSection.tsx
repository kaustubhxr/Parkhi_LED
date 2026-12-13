import Image from "next/image";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-navy-dark text-white">
      <div className="absolute inset-0">
        <Image
          src="/images/hero-architectural-lighting.jpg"
          alt="Modern corporate building illuminated with Parkhi LED architectural lighting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy-dark/88 to-navy-dark/45"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded border border-amber/35 bg-navy/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-amber">
            LED Lighting Manufacturer &amp; Supplier
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.15]">
            Dependable LED Illumination for Residential, Commercial &amp; Industrial Spaces
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-xl">
            Parkhi LED manufactures and supplies precision-engineered LED tubelights, bulbs,
            panel lights, concealed fixtures, surface lights, and downlights designed for
            consistent brightness and lasting efficiency.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <LinkButton href="/products" variant="amber" size="lg">
              Explore Products
              <ArrowRightIcon className="w-4 h-4" />
            </LinkButton>
            <LinkButton
              href="/contact"
              variant="secondary"
              size="lg"
              className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              Contact Us
            </LinkButton>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-300">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-amber shrink-0" />
            <span>Residential, Commercial &amp; Industrial Range</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-amber shrink-0" />
            <span>Direct Retail, Contractor &amp; Bulk Supply</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-amber shrink-0" />
            <span>Dealership &amp; Distribution Partnerships</span>
          </div>
        </div>
      </div>
    </section>
  );
}
