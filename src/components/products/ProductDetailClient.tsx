"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/types";
import { buildWhatsAppUrl, cn, formatWattageDisplay } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { ProductCard } from "@/components/products/ProductCard";
import {
  ChevronRightIcon,
  ShieldCheckIcon,
  WhatsAppIcon,
  ArrowRightIcon,
} from "@/components/ui/Icons";

interface ProductDetailClientProps {
  product: ProductDTO;
  relatedProducts: ProductDTO[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            url: "/images/category-led-panel-lights.jpg",
            alt: product.name,
          },
        ];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const activeVariant = product.variants[selectedVariantIdx];
  const categoryName =
    product.categoryName ||
    (typeof product.category === "object" ? product.category.name : "Products");
  const categorySlug =
    product.categorySlug ||
    (typeof product.category === "object" ? product.category.slug : "");

  const wattageText = activeVariant
    ? `${activeVariant.wattage}W${activeVariant.colorTemp ? ` · ${activeVariant.colorTemp}` : ""}`
    : formatWattageDisplay(product.wattage, product.wattageLabel, product.variants);

  const variantLabel = activeVariant
    ? `${activeVariant.name} (${wattageText}${activeVariant.sku ? `, SKU: ${activeVariant.sku}` : ""})`
    : wattageText;

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Parkhi LED, I would like to enquire about ${product.name} — Variant: ${variantLabel}. Please share pricing and availability.`
  );

  return (
    <div className="bg-white">
      <div className="border-b border-border bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-ink-muted">
            <Link href="/" className="hover:text-navy transition-colors">
              Home
            </Link>
            <ChevronRightIcon className="w-3.5 h-3.5" />
            <Link href="/products" className="hover:text-navy transition-colors">
              Products
            </Link>
            {categorySlug ? (
              <>
                <ChevronRightIcon className="w-3.5 h-3.5" />
                <Link
                  href={`/products?category=${encodeURIComponent(categorySlug)}`}
                  className="hover:text-navy transition-colors"
                >
                  {categoryName}
                </Link>
              </>
            ) : null}
            <ChevronRightIcon className="w-3.5 h-3.5" />
            <span className="font-medium text-navy truncate max-w-[240px] sm:max-w-none">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg border border-border bg-surface-subtle">
              <Image
                src={images[selectedImageIdx]?.url || images[0].url}
                alt={images[selectedImageIdx]?.alt || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {images.length > 1 ? (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={cn(
                      "relative aspect-4/3 overflow-hidden rounded-md border bg-surface-subtle cursor-pointer transition-all",
                      selectedImageIdx === idx
                        ? "border-navy ring-2 ring-navy/20"
                        : "border-border opacity-75 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt || `${product.name} view ${idx + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">{categoryName}</Badge>
                <Badge tone="navy" className="font-mono">
                  {formatWattageDisplay(product.wattage, product.wattageLabel, product.variants)}
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-navy">
                {product.name}
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            {product.variants.length > 0 ? (
              <div className="space-y-3 rounded-lg border border-border bg-surface-muted p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-navy">
                  Available Variants
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant, idx) => {
                    const active = idx === selectedVariantIdx;
                    return (
                      <button
                        key={`${variant.name}-${idx}`}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={cn(
                          "rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                          active
                            ? "border-navy bg-navy text-white"
                            : "border-border bg-white text-ink hover:border-navy/40"
                        )}
                      >
                        <span className="font-semibold block">{variant.name}</span>
                        <span
                          className={cn(
                            "font-mono",
                            active ? "text-amber" : "text-ink-subtle"
                          )}
                        >
                          {variant.wattage}W
                          {variant.colorTemp ? ` · ${variant.colorTemp}` : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {activeVariant ? (
                  <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-xs text-ink-muted">
                    {activeVariant.sku ? (
                      <span>
                        Model / SKU:{" "}
                        <strong className="font-mono text-navy">{activeVariant.sku}</strong>
                      </span>
                    ) : null}
                    {activeVariant.dimensions ? (
                      <span>
                        Dimensions: <strong className="text-navy">{activeVariant.dimensions}</strong>
                      </span>
                    ) : null}
                    {activeVariant.notes ? <span>{activeVariant.notes}</span> : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {product.warranty ? (
              <div className="flex items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900">
                <ShieldCheckIcon className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Warranty Coverage: </span>
                  <span>{product.warranty}</span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => setEnquiryOpen(true)}
                className="flex-1"
              >
                Enquire About This Product
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
              <LinkButton
                href={whatsappUrl}
                target="_blank"
                variant="secondary"
                size="lg"
                className="flex-1 border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Enquire on WhatsApp
              </LinkButton>
            </div>

            {product.applications.length > 0 ? (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle mb-2">
                  Recommended Applications
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.applications.map((app) => (
                    <Badge key={app} tone="neutral">
                      {app}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="border-t border-border pt-6 space-y-3">
              <h2 className="text-lg font-semibold text-navy">Product Overview</h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>
        </div>

        {product.specifications.length > 0 ? (
          <div className="mt-14 border-t border-border pt-10">
            <h2 className="text-xl font-semibold text-navy mb-5">
              Technical Specifications
            </h2>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-border">
                  {product.specifications.map((spec, idx) => (
                    <tr
                      key={`${spec.label}-${idx}`}
                      className={idx % 2 === 0 ? "bg-white" : "bg-surface-muted"}
                    >
                      <th
                        scope="row"
                        className="w-2/5 sm:w-1/3 px-5 py-3.5 font-medium text-navy"
                      >
                        {spec.label}
                      </th>
                      <td className="px-5 py-3.5 text-ink-muted font-mono text-xs sm:text-sm">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {relatedProducts.length > 0 ? (
          <div className="mt-16 border-t border-border pt-12">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-navy">Related Products</h2>
              {categorySlug ? (
                <Link
                  href={`/products?category=${encodeURIComponent(categorySlug)}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-amber-dark transition-colors"
                >
                  View all in {categoryName}
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              ) : null}
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} showEnquireButton />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        productId={product.id}
        productName={product.name}
        defaultEnquiryType="Product Enquiry"
        defaultMessage={`Hello Parkhi LED, please share quotation and availability details for ${product.name} (${variantLabel}).`}
      />
    </div>
  );
}
