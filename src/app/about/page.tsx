import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getActiveCategories } from "@/lib/data/catalog";
import { WHY_CHOOSE_PILLARS } from "@/lib/company";
import { SiteShell } from "@/components/layout/SiteShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { BusinessEnquiryCta } from "@/components/home/BusinessEnquiryCta";
import { Reveal } from "@/components/motion/Reveal";
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  ZapIcon,
  LayersIcon,
  FactoryIcon,
  CheckIcon,
} from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Parkhi LED, our manufacturing and quality focus, product range across residential, commercial and industrial lighting, and our vision and mission.",
};

const PILLAR_ICONS = {
  quality: ShieldCheckIcon,
  efficiency: ZapIcon,
  reliability: LayersIcon,
  expertise: FactoryIcon,
} as const;

export default async function AboutPage() {
  const categories = await getActiveCategories();

  return (
    <SiteShell
      categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
    >
      {/* Hero / Company Overview */}
      <section className="border-b border-border bg-surface-muted py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-dark">
              Company Overview
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-navy">
              Manufacturing Practical, Reliable LED Lighting Solutions
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-ink-muted">
              Parkhi LED is an LED lighting manufacturer and supplier dedicated to
              delivering dependable luminaires for residential, commercial, and
              industrial environments.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-14 sm:py-20 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="Our Story"
                title="Focused on Dependable Illumination"
              />
            </div>
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-base leading-relaxed text-ink-muted">
              <p>
                Parkhi LED was built around a clear engineering goal: making reliable,
                energy-efficient LED lighting accessible across everyday homes, offices,
                retail stores, and commercial facilities without compromising component
                durability.
              </p>
              <p>
                As lighting needs have shifted toward solid-state illumination, electrical
                contractors, dealers, and facility buyers look for products that deliver
                steady brightness, handle real-world voltage variations, and remain
                consistent across repeat project orders. That practical requirement guides
                every product line we assemble and supply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Products */}
      <section className="py-14 sm:py-20 bg-surface-muted border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeading
              eyebrow="Our Products"
              title="Comprehensive Indoor & Architectural Lighting Range"
              description="Engineered to cover everyday household installations as well as commercial and industrial lighting specifications."
            />
            <LinkButton href="/products" variant="primary" size="sm">
              View Catalogue
              <ArrowRightIcon className="w-4 h-4" />
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(categories.length > 0
              ? categories
              : [
                  {
                    name: "LED Tubelights",
                    slug: "led-tubelights",
                    description:
                      "Linear LED battens and T8 tubelight fixtures for bright, uniform room illumination.",
                  },
                  {
                    name: "LED Bulbs",
                    slug: "led-bulbs",
                    description:
                      "Everyday high-efficiency A60 and high-wattage LED lamps with reliable thermal bodies.",
                  },
                  {
                    name: "Concealed Lights",
                    slug: "concealed-lights",
                    description:
                      "Recessed ceiling junction-box and COB concealed luminaires for clean interior finishes.",
                  },
                  {
                    name: "LED Panel Lights",
                    slug: "led-panel-lights",
                    description:
                      "Slim backlit and edge-lit round and square LED ceiling panels for offices and homes.",
                  },
                  {
                    name: "Surface Lights",
                    slug: "surface-lights",
                    description:
                      "Direct ceiling-mount LED fixtures designed for concrete ceilings without false-ceiling cutouts.",
                  },
                  {
                    name: "Downlights",
                    slug: "downlights",
                    description:
                      "Architectural anti-glare recessed downlights engineered for retail, hospitality, and workspaces.",
                  },
                ]
            ).map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group rounded-lg border border-border bg-white p-5 hover:border-navy/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-navy group-hover:text-amber-dark transition-colors">
                    {cat.name}
                  </h3>
                  <ArrowRightIcon className="w-4 h-4 text-ink-subtle group-hover:text-navy transition-colors" />
                </div>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Manufacturing and Quality */}
      <section className="py-14 sm:py-20 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6">
              <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg border border-border bg-surface-subtle">
                <Image
                  src="/images/about-quality-facility.jpg"
                  alt="Parkhi LED assembly and electrical testing bench"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6 space-y-5">
              <SectionHeading
                eyebrow="Manufacturing & Quality"
                title="Attention to Components, Thermal Design & Inspection"
                description="Reliable luminaire life starts with matched components and disciplined assembly checks."
              />

              <ul className="space-y-3 text-sm sm:text-base text-ink-muted">
                {[
                  "Carefully matched SMD LED arrays and polycarbonate diffusers for uniform light distribution without harsh glare spots.",
                  "Extruded and die-cast aluminum thermal housings tailored to manage operating heat and support lumen stability.",
                  "Constant-current driver selection designed for dependable day-to-day operation across residential and commercial grids.",
                  "Routine electrical and visual batch inspection before dispatch to dealers, contractors, and direct customers.",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-soft text-navy">
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision and Mission */}
      <section className="py-14 sm:py-20 bg-surface-muted border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Direction"
            title="Vision & Mission"
            className="mb-10"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-white p-7 space-y-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-amber-dark">
                Our Vision
              </span>
              <h3 className="text-xl font-semibold text-navy">
                Trusted Everyday Lighting Across Spaces
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                To establish Parkhi LED as a dependable LED lighting brand recognized by
                homeowners, contractors, and trade partners for consistent product
                quality, honest specifications, and long-term reliability.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-white p-7 space-y-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-amber-dark">
                Our Mission
              </span>
              <h3 className="text-xl font-semibold text-navy">
                Practical Engineering &amp; Responsive Supply
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                To manufacture energy-efficient LED luminaires built with durable
                housings and reliable drivers, while supporting retailers, distributors,
                and project buyers with transparent communication and timely supply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Parkhi LED */}
      <section className="py-14 sm:py-20 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why Choose Parkhi LED"
            title="Core Strengths That Support Our Customers"
            className="mb-10"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.key];
              return (
                <div
                  key={pillar.key}
                  className="rounded-lg border border-border bg-surface-muted p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-navy border border-border">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <BusinessEnquiryCta />
    </SiteShell>
  );
}
