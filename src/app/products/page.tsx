import type { Metadata } from "next";
import { getActiveCategories, queryProducts } from "@/lib/data/catalog";
import { SiteShell } from "@/components/layout/SiteShell";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { BusinessEnquiryCta } from "@/components/home/BusinessEnquiryCta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "LED Lighting Product Catalogue",
  description:
    "Browse Parkhi LED tubelights, LED bulbs, concealed lights, LED panel lights, surface lights, downlights, and industrial fixtures. Filter by category, wattage, and color temperature.",
  openGraph: {
    title: "Product Catalogue | Parkhi LED",
    description:
      "Explore LED tubelights, bulbs, panel lights, concealed fixtures, surface lights, and downlights manufactured by Parkhi LED.",
  },
};

type SearchParams = Promise<{
  category?: string;
  q?: string;
  wattage?: string;
  cct?: string;
  sort?: string;
  page?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const initialFilters = {
    category: sp.category || "",
    q: sp.q || "",
    wattage: sp.wattage || "",
    cct: sp.cct || "",
    sort: sp.sort || "featured",
    page: pageNum,
  };

  const [categories, result] = await Promise.all([
    getActiveCategories(),
    queryProducts({
      ...initialFilters,
      pageSize: 12,
    }),
  ]);

  const activeCategoryObj = categories.find(
    (c) => c.slug === initialFilters.category
  );

  return (
    <SiteShell
      categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
    >
      <section className="border-b border-border bg-surface-muted py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-dark mb-2">
            Product Catalogue
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-navy">
            {activeCategoryObj ? activeCategoryObj.name : "All LED Lighting Products"}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-ink-muted leading-relaxed">
            {activeCategoryObj
              ? activeCategoryObj.description
              : "Browse Parkhi LED lighting products across residential, commercial, and industrial categories. Filter by wattage, color temperature, or search specifications."}
          </p>
        </div>
      </section>

      <ProductCatalogClient
        categories={categories}
        result={result}
        initialFilters={initialFilters}
      />

      <BusinessEnquiryCta />
    </SiteShell>
  );
}
