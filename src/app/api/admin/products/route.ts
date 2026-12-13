import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongoose";
import { getAdminProducts } from "@/lib/data/admin";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { productPayloadSchema } from "@/lib/validations";
import { serializeProduct } from "@/lib/serializers";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const products = await getAdminProducts();
    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid product data.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database connection is not configured." },
        { status: 503 }
      );
    }

    const categoryExists = await CategoryModel.exists({
      _id: parsed.data.category,
    });
    if (!categoryExists) {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    const existingSlug = await ProductModel.exists({ slug: parsed.data.slug });
    if (existingSlug) {
      return NextResponse.json(
        { error: "A product with this URL slug already exists." },
        { status: 409 }
      );
    }

    const created = await ProductModel.create(parsed.data);
    const populated = await ProductModel.findById(created._id)
      .populate("category")
      .lean();

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${parsed.data.slug}`);
    metric("admin.products.mutated", 1, { action: "create" });

    return NextResponse.json(
      { ok: true, product: populated ? serializeProduct(populated) : null },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
