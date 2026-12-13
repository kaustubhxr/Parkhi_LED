import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongoose";
import { EnquiryModel } from "@/models/Enquiry";
import { enquiryUpdateSchema } from "@/lib/validations";
import { serializeEnquiry } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = enquiryUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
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

    const update: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) update.status = parsed.data.status;
    if (parsed.data.adminNotes !== undefined) {
      update.adminNotes = parsed.data.adminNotes;
    }

    const updated = await EnquiryModel.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    )
      .populate("relatedProduct", "name slug")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      enquiry: serializeEnquiry(updated),
    });
  } catch (error) {
    console.error("PATCH /api/admin/enquiries/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update enquiry." },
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
      { error: "Forbidden: insufficient role permissions to delete enquiries." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { error: "Database connection is not configured." },
      { status: 503 }
    );
  }

  const deleted = await EnquiryModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
