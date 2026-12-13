import Image from "next/image";
import type { Metadata } from "next";
import { getActiveCategories, getFeaturedProducts } from "@/lib/data/catalog";
import { SiteShell } from "@/components/layout/SiteShell";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { BusinessEnquiryCta } from "@/components/home/BusinessEnquiryCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parkhi LED | Manufacturer & Supplier of LED Lighting Solutions",
  description:
    "Explore Parkhi LED's range of LED tubelights, bulbs, concealed lights, LED panel lights, surface lights, and downlights for residential, commercial, and industrial applications.",
};

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    getActiveCategories(),
    getFeaturedProducts(6),
  ]);

  return (
    <SiteShell
      categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
    >
      <HeroSection />

      <CategoryShowcase categories={categories} />

      <FeaturedProducts products={featuredProducts} />

      <section className="py-16 sm:py-22 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="About Parkhi LED"
                title="Dedicated LED Lighting Manufacturing With Engineering Focus"
                description="Parkhi LED manufactures and supplies practical, energy-efficient lighting fixtures designed for Indian and commercial electrical environments."
              />

              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                From everyday residential LED bulbs and tubelights to architectural
                panel lights, concealed fixtures, surface lights, and commercial
                downlights, our focus stays centered on consistent optical output,
                effective heat dissipation, and reliable driver electronics.
              </p>

              <ul className="space-y-2.5 text-sm text-ink">
                {[
                  "Direct manufacturing oversight across residential and commercial lines",
                  "Balanced thermal design for steady lumen maintenance",
                  "Structured supply support for retailers, dealers, and contractors",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-soft text-amber-dark">
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <LinkButton href="/about" variant="primary" size="md">
                  Learn More About Us
                  <ArrowRightIcon className="w-4 h-4" />
                </LinkButton>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg border border-border bg-surface-subtle">
                <Image
                  src="/images/about-quality-facility.jpg"
                  alt="Parkhi LED lighting assembly and component inspection bench"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <WhyChooseSection />

      <BusinessEnquiryCta />
    </SiteShell>
  );
}
