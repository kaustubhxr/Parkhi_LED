import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/data/catalog";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const result = await queryProducts({
      category: searchParams.get("category") || undefined,
      q: searchParams.get("q") || undefined,
      wattage: searchParams.get("wattage") || undefined,
      cct: searchParams.get("cct") || undefined,
      sort: searchParams.get("sort") || undefined,
      page: Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      pageSize: Number.parseInt(searchParams.get("pageSize") || "12", 10) || 12,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Unable to load products." },
      { status: 500 }
    );
  }
}
