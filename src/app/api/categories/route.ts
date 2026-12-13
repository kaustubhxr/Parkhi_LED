import { NextResponse } from "next/server";
import { getActiveCategories } from "@/lib/data/catalog";

export async function GET() {
  try {
    const categories = await getActiveCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "Unable to load product categories." },
      { status: 500 }
    );
  }
}
