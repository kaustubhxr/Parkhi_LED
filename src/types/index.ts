export type EnquiryType =
  | "Product Enquiry"
  | "Bulk Order"
  | "Dealership"
  | "Distribution"
  | "Other";

export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Quoted"
  | "Resolved"
  | "Archived";

export type AdminRole = "superadmin" | "admin" | "editor";

export interface CategoryImage {
  url: string;
  publicId?: string;
}

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  imagePublicId?: string;
  sortOrder: number;
  active: boolean;
  productCount?: number;
  seo?: SeoMetadata;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  alt: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductVariant {
  name: string;
  sku?: string;
  wattage: number;
  colorTemp?: string;
  dimensions?: string;
  notes?: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  category: CategoryDTO | string;
  categoryName?: string;
  categorySlug?: string;
  shortDescription: string;
  description: string;
  wattage: number;
  wattageLabel?: string;
  colorTemperatures: string[];
  applications: string[];
  images: ProductImage[];
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  warranty?: string;
  featured: boolean;
  active: boolean;
  seo?: SeoMetadata;
  createdAt?: string;
  updatedAt?: string;
}

export interface EnquiryDTO {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  company?: string;
  city?: string;
  enquiryType: EnquiryType;
  message: string;
  relatedProduct?: string;
  relatedProductName?: string;
  relatedProductSlug?: string;
  sourcePage?: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDTO {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt?: string;
}

export interface ProductFilterFacets {
  wattages: number[];
  colorTemperatures: string[];
  applications: string[];
}

export interface PaginatedProductsResult {
  products: ProductDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: ProductFilterFacets;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalEnquiries: number;
  pendingEnquiries: number;
  recentEnquiries: EnquiryDTO[];
}
