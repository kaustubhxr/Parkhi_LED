import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, required: true, trim: true, maxlength: 160 },
  },
  { _id: false }
);

const ProductSpecificationSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    value: { type: String, required: true, trim: true, maxlength: 160 },
  },
  { _id: false }
);

const ProductVariantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    sku: { type: String, trim: true, maxlength: 60 },
    wattage: { type: Number, required: true, min: 0.5, max: 2000 },
    colorTemp: { type: String, trim: true, maxlength: 60 },
    dimensions: { type: String, trim: true, maxlength: 100 },
    notes: { type: String, trim: true, maxlength: 160 },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 320,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    wattage: {
      type: Number,
      required: true,
      min: 0.5,
      max: 2000,
    },
    wattageLabel: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    colorTemperatures: {
      type: [String],
      default: [],
    },
    applications: {
      type: [String],
      default: [],
    },
    images: {
      type: [ProductImageSchema],
      validate: {
        validator: (val: unknown[]) => Array.isArray(val) && val.length > 0,
        message: "At least one product image is required",
      },
    },
    specifications: {
      type: [ProductSpecificationSchema],
      default: [],
    },
    variants: {
      type: [ProductVariantSchema],
      default: [],
    },
    warranty: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    active: {
      type: Boolean,
      default: true,
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 120 },
      metaDescription: { type: String, trim: true, maxlength: 300 },
      keywords: { type: [String], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ active: 1, category: 1, featured: -1 });
ProductSchema.index({ active: 1, wattage: 1 });
ProductSchema.index({ active: 1, colorTemperatures: 1 });
ProductSchema.index(
  {
    name: "text",
    shortDescription: "text",
    description: "text",
    applications: "text",
  },
  { name: "product_text_search" }
);

export type ProductDocument = InferSchemaType<typeof ProductSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProductModel: Model<ProductDocument> =
  (mongoose.models.Product as Model<ProductDocument>) ||
  mongoose.model<ProductDocument>("Product", ProductSchema);
