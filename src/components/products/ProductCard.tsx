"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/types";
import { formatWattageDisplay } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface ProductCardProps {
  product: ProductDTO;
  showCategory?: boolean;
  showEnquireButton?: boolean;
}

export function ProductCard({
  product,
  showCategory = true,
  showEnquireButton = true,
}: ProductCardProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const primaryImage = product.images[0]?.url || "/images/category-led-panel-lights.jpg";
  const imageAlt = product.images[0]?.alt || product.name;
  const wattageText = formatWattageDisplay(
    product.wattage,
    product.wattageLabel,
    product.variants
  );
  const categoryName =
    product.categoryName ||
    (typeof product.category === "object" ? product.category.name : "LED Lighting");

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-white transition-colors duration-150 hover:border-navy/35">
        <Link
          href={`/products/${product.slug}`}
          className="relative aspect-4/3 w-full overflow-hidden bg-surface-subtle"
        >
          <Image
            src={primaryImage}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            {showCategory ? (
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-dark truncate">
                {categoryName}
              </span>
            ) : (
              <span />
            )}
            <Badge tone="navy" className="font-mono shrink-0">
              {wattageText}
            </Badge>
          </div>

          <h3 className="text-base font-semibold text-navy leading-snug">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-amber-dark transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="mt-2 text-sm text-ink-muted leading-relaxed line-clamp-2 flex-1">
            {product.shortDescription}
          </p>

          <div className="mt-5 pt-4 border-t border-border flex items-center gap-2.5">
            <LinkButton
              href={`/products/${product.slug}`}
              variant={showEnquireButton ? "secondary" : "primary"}
              size="sm"
              className="flex-1"
            >
              View Details
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </LinkButton>

            {showEnquireButton ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setEnquiryOpen(true)}
                className="flex-1"
              >
                Enquire Now
              </Button>
            ) : null}
          </div>
        </div>
      </article>

      {showEnquireButton ? (
        <EnquiryModal
          open={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
          productId={product.id}
          productName={product.name}
          defaultEnquiryType="Product Enquiry"
          defaultMessage={`Please share pricing, datasheet, and availability for ${product.name} (${wattageText}).`}
        />
      ) : null}
    </>
  );
}
