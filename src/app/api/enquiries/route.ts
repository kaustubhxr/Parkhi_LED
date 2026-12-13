import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { metric } from "@vercel/functions";
import { connectToDatabase } from "@/lib/db/mongoose";
import { EnquiryModel } from "@/models/Enquiry";
import { ProductModel } from "@/models/Product";
import { enquiryCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEnquiryNotification } from "@/lib/email";

const ENQUIRY_RATE_LIMIT = 5;
const ENQUIRY_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(
      `enquiry:${ip}`,
      ENQUIRY_RATE_LIMIT,
      ENQUIRY_RATE_WINDOW_MS
    );

    if (!rateCheck.allowed) {
      metric("enquiries.submitted", 1, { outcome: "rate_limited" });
      return NextResponse.json(
        {
          error: `Too many enquiry submissions. Please wait ${rateCheck.retryAfterSeconds} seconds or contact us directly via WhatsApp.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = enquiryCreateSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      metric("enquiries.submitted", 1, { outcome: "validation_error" });
      return NextResponse.json(
        {
          error: "Please correct the highlighted fields and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      metric("enquiries.submitted", 1, { outcome: "db_unconfigured" });
      return NextResponse.json(
        {
          error:
            "Enquiry database is not configured yet. Please contact us via WhatsApp or email directly.",
        },
        { status: 503 }
      );
    }

    const data = parsed.data;
    let relatedProductId: mongoose.Types.ObjectId | undefined;
    let resolvedProductName = data.relatedProductName;

    if (data.relatedProduct && mongoose.Types.ObjectId.isValid(data.relatedProduct)) {
      const product = await ProductModel.findById(data.relatedProduct)
        .select("_id name")
        .lean();
      if (product) {
        relatedProductId = product._id;
        resolvedProductName = resolvedProductName || product.name;
      }
    }

    const enquiry = await EnquiryModel.create({
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      company: data.company,
      city: data.city,
      enquiryType: data.enquiryType,
      message: data.message,
      relatedProduct: relatedProductId,
      relatedProductName: resolvedProductName,
      sourcePage: data.sourcePage,
      status: "New",
    });

    const emailResult = await sendEnquiryNotification({
      enquiryId: enquiry._id.toString(),
      fullName: enquiry.fullName,
      phone: enquiry.phone,
      email: enquiry.email,
      company: enquiry.company || undefined,
      city: enquiry.city || undefined,
      enquiryType: enquiry.enquiryType,
      message: enquiry.message,
      relatedProductName: enquiry.relatedProductName || undefined,
      createdAt: enquiry.createdAt,
    });

    metric("enquiries.submitted", 1, {
      outcome: "success",
      type: enquiry.enquiryType,
    });

    return NextResponse.json(
      {
        ok: true,
        enquiryId: enquiry._id.toString(),
        emailNotified: emailResult.sent,
        message: "Enquiry received successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    metric("enquiries.submitted", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error:
          "Unable to save your enquiry right now. Please try again or reach us via WhatsApp.",
      },
      { status: 500 }
    );
  } finally {
    metric("enquiries.duration_ms", performance.now() - startedAt);
  }
}
