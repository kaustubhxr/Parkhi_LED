import { WHY_CHOOSE_PILLARS } from "@/lib/company";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import {
  ShieldCheckIcon,
  ZapIcon,
  LayersIcon,
  FactoryIcon,
} from "@/components/ui/Icons";

const ICON_MAP = {
  quality: ShieldCheckIcon,
  efficiency: ZapIcon,
  reliability: LayersIcon,
  expertise: FactoryIcon,
} as const;

export function WhyChooseSection() {
  return (
    <section className="py-16 sm:py-22 bg-surface-muted border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why Choose Parkhi LED"
          title="Built for Practical Lighting Reliability"
          description="We focus on fundamentals that matter to installers, facility managers, electrical retailers, and everyday users."
        />

        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_PILLARS.map((pillar, index) => {
            const Icon = ICON_MAP[pillar.key];
            return (
              <Reveal key={pillar.key} delay={index * 0.05}>
                <div className="h-full rounded-lg border border-border bg-white p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-navy-soft text-navy border border-navy/10">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
