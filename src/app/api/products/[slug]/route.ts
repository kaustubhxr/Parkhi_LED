import { NextResponse } from "next/server";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/catalog";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const categoryId =
      typeof product.category === "string"
        ? product.category
        : product.category.id;

    const relatedProducts = categoryId
      ? await getRelatedProducts(categoryId, product.id, 3)
      : [];

    return NextResponse.json({ product, relatedProducts });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json(
      { error: "Unable to fetch product details." },
      { status: 500 }
    );
  }
}
