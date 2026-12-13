"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { CategoryDTO, PaginatedProductsResult } from "@/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/products/ProductCard";
import { Button, LinkButton } from "@/components/ui/Button";
import {
  SearchIcon,
  FilterIcon,
  CloseIcon,
  ArrowRightIcon,
} from "@/components/ui/Icons";

interface ProductCatalogClientProps {
  categories: CategoryDTO[];
  result: PaginatedProductsResult;
  initialFilters: {
    category: string;
    q: string;
    wattage: string;
    cct: string;
    sort: string;
    page: number;
  };
}

const WATTAGE_BUCKETS = [
  { label: "All Wattages", value: "" },
  { label: "Up to 12W", value: "0-12" },
  { label: "13W – 24W", value: "13-24" },
  { label: "25W – 50W", value: "25-50" },
  { label: "Above 50W", value: "51-999" },
];

export function ProductCatalogClient({
  categories,
  result,
  initialFilters,
}: ProductCatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState(initialFilters.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const navigateWithFilters = (updates: Partial<typeof initialFilters>) => {
    const next = {
      ...initialFilters,
      ...updates,
      page: updates.page ?? 1,
    };

    const params = new URLSearchParams();
    if (next.category) params.set("category", next.category);
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.wattage) params.set("wattage", next.wattage);
    if (next.cct) params.set("cct", next.cct);
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));

    const queryString = params.toString();
    startTransition(() => {
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithFilters({ q: searchTerm, page: 1 });
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    startTransition(() => {
      router.push(pathname);
    });
  };

  const hasActiveFilters = Boolean(
    initialFilters.category ||
      initialFilters.q ||
      initialFilters.wattage ||
      initialFilters.cct
  );

  const filterSidebarContent = (
    <div className="space-y-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-navy mb-3">
          Product Categories
        </h2>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => {
                navigateWithFilters({ category: "" });
                setMobileFiltersOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                !initialFilters.category
                  ? "bg-navy text-white font-medium"
                  : "text-ink-muted hover:bg-surface-subtle hover:text-navy"
              )}
            >
              <span>All Products</span>
            </button>
          </li>
          {categories.map((cat) => {
            const selected = initialFilters.category === cat.slug;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => {
                    navigateWithFilters({ category: cat.slug });
                    setMobileFiltersOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                    selected
                      ? "bg-navy text-white font-medium"
                      : "text-ink-muted hover:bg-surface-subtle hover:text-navy"
                  )}
                >
                  <span>{cat.name}</span>
                  {typeof cat.productCount === "number" ? (
                    <span
                      className={cn(
                        "font-mono text-xs",
                        selected ? "text-amber" : "text-ink-subtle"
                      )}
                    >
                      {cat.productCount}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-border pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-navy mb-3">
          Wattage Range
        </h2>
        <div className="space-y-1">
          {WATTAGE_BUCKETS.map((bucket) => {
            const selected = initialFilters.wattage === bucket.value;
            return (
              <button
                key={bucket.label}
                type="button"
                onClick={() => {
                  navigateWithFilters({ wattage: bucket.value });
                  setMobileFiltersOpen(false);
                }}
                className={cn(
                  "block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors cursor-pointer",
                  selected
                    ? "bg-amber-soft text-navy font-medium border border-amber/30"
                    : "text-ink-muted hover:bg-surface-subtle hover:text-navy"
                )}
              >
                {bucket.label}
              </button>
            );
          })}
        </div>
      </div>

      {result.facets.colorTemperatures.length > 0 ? (
        <div className="border-t border-border pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-navy mb-3">
            Color Temperature
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigateWithFilters({ cct: "" })}
              className={cn(
                "rounded border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                !initialFilters.cct
                  ? "border-navy bg-navy text-white"
                  : "border-border bg-white text-ink-muted hover:border-navy/40"
              )}
            >
              Any
            </button>
            {result.facets.colorTemperatures.map((cct) => {
              const selected = initialFilters.cct === cct;
              return (
                <button
                  key={cct}
                  type="button"
                  onClick={() => navigateWithFilters({ cct: selected ? "" : cct })}
                  className={cn(
                    "rounded border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-navy bg-navy text-white"
                      : "border-border bg-white text-ink-muted hover:border-navy/40"
                  )}
                >
                  {cct}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {hasActiveFilters ? (
        <div className="border-t border-border pt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={resetAllFilters}
            className="w-full"
          >
            Clear All Filters
          </Button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-lg border border-border bg-white p-5">
            {filterSidebarContent}
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-surface-muted p-4">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search LED tubelights, panels, wattage, or specs..."
                  aria-label="Search products"
                  className="w-full rounded-md border border-border bg-white pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>
              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
            </form>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="inline-flex lg:hidden items-center gap-1.5 rounded-md border border-border bg-white px-3 py-2 text-xs font-medium text-navy hover:bg-surface-subtle cursor-pointer"
              >
                <FilterIcon className="w-3.5 h-3.5" />
                Filters
              </button>

              <select
                aria-label="Sort products"
                value={initialFilters.sort}
                onChange={(e) => navigateWithFilters({ sort: e.target.value })}
                className="rounded-md border border-border bg-white px-3 py-2 text-xs sm:text-sm text-ink focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
              >
                <option value="featured">Featured First</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="wattage_asc">Wattage: Low to High</option>
                <option value="wattage_desc">Wattage: High to Low</option>
              </select>
            </div>
          </div>

          {mobileFiltersOpen ? (
            <div className="lg:hidden rounded-lg border border-border bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="text-sm font-semibold text-navy">Filter Catalogue</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-1 text-ink-muted hover:text-navy cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
              {filterSidebarContent}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-ink-muted">
            <p>
              {isPending ? "Updating catalogue..." : `Showing ${result.products.length} of ${result.total} products`}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-navy underline underline-offset-4 hover:text-amber-dark cursor-pointer"
              >
                Reset filters
              </button>
            ) : null}
          </div>

          {result.products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.products.map((product) => (
                <ProductCard key={product.id} product={product} showEnquireButton />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-surface-muted px-6 py-14 text-center space-y-4">
              <h3 className="text-lg font-semibold text-navy">
                {hasActiveFilters
                  ? "No products match your selected filters"
                  : "Catalogue products will appear here once added"}
              </h3>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                {hasActiveFilters
                  ? "Try clearing your search term or selecting another category or wattage range."
                  : "Looking for specific wattages, bulk orders, or custom luminaire specifications? Contact our sales team directly."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {hasActiveFilters ? (
                  <Button type="button" variant="secondary" size="sm" onClick={resetAllFilters}>
                    Clear All Filters
                  </Button>
                ) : null}
                <LinkButton href="/contact#enquiry-form" variant="primary" size="sm">
                  Request Product Quote
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </LinkButton>
              </div>
            </div>
          )}

          {result.totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={result.page <= 1}
                onClick={() => navigateWithFilters({ page: result.page - 1 })}
              >
                Previous
              </Button>
              <span className="px-3 text-xs sm:text-sm font-medium text-ink-muted">
                Page {result.page} of {result.totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={result.page >= result.totalPages}
                onClick={() => navigateWithFilters({ page: result.page + 1 })}
              >
                Next
              </Button>
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
