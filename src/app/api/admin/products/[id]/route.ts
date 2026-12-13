import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { metric } from "@vercel/functions";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { productPayloadSchema } from "@/lib/validations";
import { serializeProduct } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { error: "Database connection is not configured." },
      { status: 503 }
    );
  }

  const doc = await ProductModel.findById(id).populate("category").lean();
  if (!doc) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ product: serializeProduct(doc) });
}

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database connection is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();

    // Support quick toggle updates for active / featured status
    const keys = Object.keys(body || {});
    const isToggleOnly =
      keys.length > 0 &&
      keys.every((k) => k === "active" || k === "featured");

    let updateData: Record<string, unknown>;

    if (isToggleOnly) {
      updateData = {};
      if (typeof body.active === "boolean") updateData.active = body.active;
      if (typeof body.featured === "boolean") updateData.featured = body.featured;
    } else {
      const parsed = productPayloadSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: parsed.error.issues[0]?.message || "Invalid product data.",
          },
          { status: 400 }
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

      const duplicateSlug = await ProductModel.exists({
        slug: parsed.data.slug,
        _id: { $ne: id },
      });
      if (duplicateSlug) {
        return NextResponse.json(
          { error: "Another product already uses this URL slug." },
          { status: 409 }
        );
      }

      updateData = parsed.data;
    }

    const updated = await ProductModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    )
      .populate("category")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.slug}`);
    metric("admin.products.mutated", 1, { action: "update" });

    return NextResponse.json({
      ok: true,
      product: serializeProduct(updated),
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canManageAdminDeletions(session.role)) {
    return NextResponse.json(
      { error: "Forbidden: insufficient role permissions to delete products." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { error: "Database connection is not configured." },
      { status: 503 }
    );
  }

  const deleted = await ProductModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${deleted.slug}`);
  metric("admin.products.mutated", 1, { action: "delete" });

  return NextResponse.json({ ok: true });
}
