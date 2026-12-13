import type {
  AdminRole,
  AdminUserDTO,
  CategoryDTO,
  EnquiryDTO,
  EnquiryStatus,
  EnquiryType,
  ProductDTO,
} from "@/types";

interface RawCategory {
  _id: { toString(): string };
  name: string;
  slug: string;
  description: string;
  image: string;
  imagePublicId?: string | null;
  sortOrder?: number;
  active?: boolean;
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
  } | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface RawProduct {
  _id: { toString(): string };
  name: string;
  slug: string;
  category: RawCategory | { toString(): string };
  shortDescription: string;
  description: string;
  wattage: number;
  wattageLabel?: string | null;
  colorTemperatures?: string[];
  applications?: string[];
  images?: Array<{ url: string; publicId?: string | null; alt: string }>;
  specifications?: Array<{ label: string; value: string }>;
  variants?: Array<{
    name: string;
    sku?: string | null;
    wattage: number;
    colorTemp?: string | null;
    dimensions?: string | null;
    notes?: string | null;
  }>;
  warranty?: string | null;
  featured?: boolean;
  active?: boolean;
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    keywords?: string[];
  } | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface RawEnquiry {
  _id: { toString(): string };
  fullName: string;
  phone: string;
  email: string;
  company?: string | null;
  city?: string | null;
  enquiryType: EnquiryType;
  message: string;
  relatedProduct?:
    | { _id: { toString(): string }; name?: string; slug?: string }
    | { toString(): string }
    | null;
  relatedProductName?: string | null;
  sourcePage?: string | null;
  status: EnquiryStatus;
  adminNotes?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function toIsoString(value?: Date | string | null): string | undefined {
  if (!value) return undefined;
  return typeof value === "string" ? value : value.toISOString();
}

export function serializeCategory(
  doc: RawCategory,
  productCount?: number
): CategoryDTO {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    image: doc.image,
    imagePublicId: doc.imagePublicId || undefined,
    sortOrder: doc.sortOrder ?? 0,
    active: doc.active ?? true,
    productCount,
    seo: doc.seo
      ? {
          metaTitle: doc.seo.metaTitle || undefined,
          metaDescription: doc.seo.metaDescription || undefined,
        }
      : undefined,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

export function serializeProduct(doc: RawProduct): ProductDTO {
  const isPopulatedCategory =
    typeof doc.category === "object" &&
    doc.category !== null &&
    "slug" in doc.category;

  const categoryValue = isPopulatedCategory
    ? serializeCategory(doc.category as RawCategory)
    : doc.category.toString();

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    category: categoryValue,
    categoryName: isPopulatedCategory
      ? (doc.category as RawCategory).name
      : undefined,
    categorySlug: isPopulatedCategory
      ? (doc.category as RawCategory).slug
      : undefined,
    shortDescription: doc.shortDescription,
    description: doc.description,
    wattage: doc.wattage,
    wattageLabel: doc.wattageLabel || undefined,
    colorTemperatures: doc.colorTemperatures || [],
    applications: doc.applications || [],
    images: (doc.images || []).map((img) => ({
      url: img.url,
      publicId: img.publicId || undefined,
      alt: img.alt,
    })),
    specifications: (doc.specifications || []).map((spec) => ({
      label: spec.label,
      value: spec.value,
    })),
    variants: (doc.variants || []).map((v) => ({
      name: v.name,
      sku: v.sku || undefined,
      wattage: v.wattage,
      colorTemp: v.colorTemp || undefined,
      dimensions: v.dimensions || undefined,
      notes: v.notes || undefined,
    })),
    warranty: doc.warranty || undefined,
    featured: Boolean(doc.featured),
    active: doc.active ?? true,
    seo: doc.seo
      ? {
          metaTitle: doc.seo.metaTitle || undefined,
          metaDescription: doc.seo.metaDescription || undefined,
          keywords: doc.seo.keywords || [],
        }
      : undefined,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

export function serializeEnquiry(doc: RawEnquiry): EnquiryDTO {
  const isPopulatedProduct =
    typeof doc.relatedProduct === "object" &&
    doc.relatedProduct !== null &&
    "_id" in doc.relatedProduct;

  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    phone: doc.phone,
    email: doc.email,
    company: doc.company || undefined,
    city: doc.city || undefined,
    enquiryType: doc.enquiryType,
    message: doc.message,
    relatedProduct: isPopulatedProduct
      ? (doc.relatedProduct as { _id: { toString(): string } })._id.toString()
      : doc.relatedProduct
        ? doc.relatedProduct.toString()
        : undefined,
    relatedProductName:
      doc.relatedProductName ||
      (isPopulatedProduct
        ? (doc.relatedProduct as { name?: string }).name
        : undefined),
    relatedProductSlug: isPopulatedProduct
      ? (doc.relatedProduct as { slug?: string }).slug
      : undefined,
    sourcePage: doc.sourcePage || undefined,
    status: doc.status,
    adminNotes: doc.adminNotes || undefined,
    createdAt: toIsoString(doc.createdAt) || new Date().toISOString(),
    updatedAt: toIsoString(doc.updatedAt) || new Date().toISOString(),
  };
}

export function serializeAdminUser(doc: {
  _id: { toString(): string };
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt?: Date | string | null;
}): AdminUserDTO {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    active: doc.active,
    lastLoginAt: toIsoString(doc.lastLoginAt),
  };
}
