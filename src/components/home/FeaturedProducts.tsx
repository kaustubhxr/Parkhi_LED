import type { ProductDTO } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "@/components/products/ProductCard";
import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface FeaturedProductsProps {
  products: ProductDTO[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="py-16 sm:py-22 bg-surface-muted border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <SectionHeading
            eyebrow="Featured Products"
            title="Selected Parkhi LED Luminaires"
            description="Representative fixtures from our residential, commercial, and architectural LED product lines."
          />
          <LinkButton href="/products" variant="secondary" size="sm">
            Browse All Products
            <ArrowRightIcon className="w-4 h-4" />
          </LinkButton>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index * 0.05, 0.25)}>
                <ProductCard
                  product={product}
                  showCategory
                  showEnquireButton={false}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-white p-10 text-center space-y-3">
            <p className="text-sm text-ink-muted">
              Featured products will appear here once published from the product catalogue.
            </p>
            <LinkButton href="/products" variant="primary" size="sm">
              Open Product Catalogue
              <ArrowRightIcon className="w-4 h-4" />
            </LinkButton>
          </div>
        )}
      </div>
    </section>
  );
}
