import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { categoryPayloadSchema } from "@/lib/validations";
import { serializeCategory } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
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
    const isToggleOnly =
      Object.keys(body || {}).length === 1 && typeof body.active === "boolean";

    let updateData: Record<string, unknown>;
    if (isToggleOnly) {
      updateData = { active: body.active };
    } else {
      const parsed = categoryPayloadSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid category data." },
          { status: 400 }
        );
      }

      const duplicate = await CategoryModel.exists({
        slug: parsed.data.slug,
        _id: { $ne: id },
      });
      if (duplicate) {
        return NextResponse.json(
          { error: "Another category already uses this slug." },
          { status: 409 }
        );
      }
      updateData = parsed.data;
    }

    const updated = await CategoryModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/about");

    const count = await ProductModel.countDocuments({ category: updated._id });
    return NextResponse.json({
      ok: true,
      category: serializeCategory(updated, count),
    });
  } catch (error) {
    console.error("PATCH /api/admin/categories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update category." },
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
      { error: "Forbidden: insufficient role permissions to delete categories." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { error: "Database connection is not configured." },
      { status: 503 }
    );
  }

  const assignedCount = await ProductModel.countDocuments({ category: id });
  if (assignedCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category while ${assignedCount} product(s) are assigned to it. Reassign or delete those products first.`,
      },
      { status: 409 }
    );
  }

  const deleted = await CategoryModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/about");

  return NextResponse.json({ ok: true });
}
