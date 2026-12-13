import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/company";

const EnquirySchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    company: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    enquiryType: {
      type: String,
      enum: ENQUIRY_TYPES,
      required: true,
      default: "Product Enquiry",
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    relatedProduct: {
      type: Schema.Types.ObjectId,
      ref: "Product",
    },
    relatedProductName: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    sourcePage: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "New",
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  }
);

EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ enquiryType: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });

export type EnquiryDocument = InferSchemaType<typeof EnquirySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const EnquiryModel: Model<EnquiryDocument> =
  (mongoose.models.Enquiry as Model<EnquiryDocument>) ||
  mongoose.model<EnquiryDocument>("Enquiry", EnquirySchema);
