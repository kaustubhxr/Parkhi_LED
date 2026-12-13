import Image from "next/image";
import Link from "next/link";
import type { CategoryDTO } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface CategoryShowcaseProps {
  categories: CategoryDTO[];
}

export function CategoryShowcase({ categories }: CategoryShowcaseProps) {
  return (
    <section className="py-16 sm:py-22 bg-white border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <SectionHeading
            eyebrow="Product Range"
            title="Lighting Solutions Across Every Application"
            description="Browse our core manufacturing categories built for homes, offices, retail spaces, and industrial facilities."
          />
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-amber-dark transition-colors shrink-0"
          >
            View Full Catalogue
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal key={category.id} delay={Math.min(index * 0.04, 0.24)}>
                <Link
                  href={`/products?category=${encodeURIComponent(category.slug)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white transition-colors duration-150 hover:border-navy/40"
                >
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-surface-subtle">
                    <Image
                      src={category.image || "/images/category-led-panel-lights.jpg"}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-navy group-hover:text-amber-dark transition-colors">
                        {category.name}
                      </h3>
                      {typeof category.productCount === "number" && category.productCount > 0 ? (
                        <span className="font-mono text-xs text-ink-subtle">
                          {category.productCount}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-ink-muted leading-relaxed line-clamp-2 flex-1">
                      {category.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy group-hover:text-amber-dark transition-colors">
                      Explore {category.name}
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-surface-muted p-8 text-center">
            <p className="text-sm text-ink-muted">
              Product categories are currently being updated in the catalogue.{" "}
              <Link href="/contact" className="font-semibold text-navy underline underline-offset-4">
                Contact our sales team
              </Link>{" "}
              for our complete lighting portfolio.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
