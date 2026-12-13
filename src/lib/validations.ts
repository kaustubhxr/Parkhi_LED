import { z } from "zod";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/company";
import { sanitizeText } from "@/lib/utils";

const sanitizedString = (min: number, max: number, label: string) =>
  z
    .string()
    .transform((val) => sanitizeText(val))
    .pipe(
      z
        .string()
        .min(min, `${label} must be at least ${min} characters`)
        .max(max, `${label} must be at most ${max} characters`)
    );

const optionalSanitizedString = (max: number) =>
  z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : undefined))
    .refine((val) => !val || val.length <= max, `Must be at most ${max} characters`);

export const enquiryCreateSchema = z.object({
  fullName: sanitizedString(2, 100, "Full name"),
  phone: z
    .string()
    .transform((val) => sanitizeText(val))
    .refine(
      (val) => /^[+]?[\d\s()-]{7,20}$/.test(val),
      "Please enter a valid phone number"
    ),
  email: z
    .string()
    .transform((val) => sanitizeText(val).toLowerCase())
    .pipe(z.string().email("Please enter a valid email address").max(160)),
  company: optionalSanitizedString(120),
  city: optionalSanitizedString(80),
  enquiryType: z.enum(ENQUIRY_TYPES, {
    error: "Please select a valid enquiry type",
  }),
  message: sanitizedString(10, 2000, "Message"),
  relatedProduct: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[0-9a-fA-F]{24}$/.test(val),
      "Invalid product reference"
    ),
  relatedProductName: optionalSanitizedString(160),
  sourcePage: optionalSanitizedString(200),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  adminNotes: optionalSanitizedString(2000),
});

export const categoryPayloadSchema = z.object({
  name: sanitizedString(2, 80, "Category name"),
  slug: z
    .string()
    .transform((val) => sanitizeText(val).toLowerCase())
    .refine(
      (val) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  description: sanitizedString(10, 600, "Description"),
  image: z
    .string()
    .transform((val) => val.trim())
    .refine(
      (val) =>
        val.startsWith("/images/") ||
        val.startsWith("https://res.cloudinary.com/") ||
        /^https?:\/\/.+/.test(val),
      "Provide a valid image URL or uploaded asset path"
    ),
  imagePublicId: optionalSanitizedString(200),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
  seo: z
    .object({
      metaTitle: optionalSanitizedString(120),
      metaDescription: optionalSanitizedString(300),
    })
    .optional(),
});

export const productPayloadSchema = z.object({
  name: sanitizedString(2, 160, "Product name"),
  slug: z
    .string()
    .transform((val) => sanitizeText(val).toLowerCase())
    .refine(
      (val) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, "Select a valid category"),
  shortDescription: sanitizedString(10, 320, "Short description"),
  description: sanitizedString(20, 5000, "Full description"),
  wattage: z.coerce.number().positive("Wattage must be greater than 0").max(2000),
  wattageLabel: optionalSanitizedString(60),
  colorTemperatures: z
    .array(sanitizedString(2, 40, "Color temperature"))
    .default([]),
  applications: z.array(sanitizedString(2, 60, "Application")).default([]),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .refine(
            (val) =>
              val.startsWith("/images/") ||
              val.startsWith("https://res.cloudinary.com/") ||
              /^https?:\/\/.+/.test(val),
            "Invalid image URL"
          ),
        publicId: optionalSanitizedString(200),
        alt: sanitizedString(2, 160, "Image alt text"),
      })
    )
    .min(1, "Add at least one product image"),
  specifications: z
    .array(
      z.object({
        label: sanitizedString(1, 80, "Specification label"),
        value: sanitizedString(1, 160, "Specification value"),
      })
    )
    .default([]),
  variants: z
    .array(
      z.object({
        name: sanitizedString(1, 100, "Variant name"),
        sku: optionalSanitizedString(60),
        wattage: z.coerce.number().positive().max(2000),
        colorTemp: optionalSanitizedString(60),
        dimensions: optionalSanitizedString(100),
        notes: optionalSanitizedString(160),
      })
    )
    .default([]),
  warranty: optionalSanitizedString(160),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  seo: z
    .object({
      metaTitle: optionalSanitizedString(120),
      metaDescription: optionalSanitizedString(300),
      keywords: z.array(sanitizedString(1, 50, "Keyword")).optional(),
    })
    .optional(),
});

export const adminLoginSchema = z.object({
  email: z
    .string()
    .transform((val) => sanitizeText(val).toLowerCase())
    .pipe(z.string().email("Enter a valid email address")),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
export type EnquiryUpdateInput = z.infer<typeof enquiryUpdateSchema>;
export type CategoryPayloadInput = z.infer<typeof categoryPayloadSchema>;
export type ProductPayloadInput = z.infer<typeof productPayloadSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
