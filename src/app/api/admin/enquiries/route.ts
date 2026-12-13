import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongoose";
import { EnquiryModel } from "@/models/Enquiry";
import { serializeEnquiry } from "@/lib/serializers";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({ enquiries: [] });
    }

    const status = request.nextUrl.searchParams.get("status");
    const enquiryType = request.nextUrl.searchParams.get("enquiryType");
    const q = request.nextUrl.searchParams.get("q");

    const filter: Record<string, unknown> = {};
    if (status && status !== "All") filter.status = status;
    if (enquiryType && enquiryType !== "All") filter.enquiryType = enquiryType;
    if (q?.trim()) {
      const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
        { company: regex },
        { message: regex },
        { relatedProductName: regex },
      ];
    }

    const docs = await EnquiryModel.find(filter)
      .populate("relatedProduct", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      enquiries: docs.map(serializeEnquiry),
    });
  } catch (error) {
    console.error("GET /api/admin/enquiries error:", error);
    return NextResponse.json(
      { error: "Failed to load enquiries." },
      { status: 500 }
    );
  }
}
