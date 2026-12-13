import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getActiveCategories,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/catalog";
import { COMPANY_INFO } from "@/lib/company";
import { SiteShell } from "@/components/layout/SiteShell";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const title = product.seo?.metaTitle || `${product.name} (${product.wattage}W)`;
  const description = product.seo?.metaDescription || product.shortDescription;
  const ogImage = product.images[0]?.url || "/images/hero-architectural-lighting.jpg";

  return {
    title,
    description,
    keywords: product.seo?.keywords,
    openGraph: {
      title: `${title} | Parkhi LED`,
      description,
      type: "website",
      images: [
        {
          url: ogImage,
          alt: product.images[0]?.alt || product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;

  const [product, categories] = await Promise.all([
    getProductBySlug(slug),
    getActiveCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const categoryId =
    typeof product.category === "string"
      ? product.category
      : product.category.id;

  const relatedProducts = categoryId
    ? await getRelatedProducts(categoryId, product.id, 3)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((i) =>
      i.url.startsWith("http") ? i.url : `${COMPANY_INFO.siteUrl}${i.url}`
    ),
    brand: {
      "@type": "Brand",
      name: "Parkhi LED",
    },
    category: product.categoryName,
    url: `${COMPANY_INFO.siteUrl}/products/${product.slug}`,
  };

  return (
    <SiteShell
      categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </SiteShell>
  );
}
