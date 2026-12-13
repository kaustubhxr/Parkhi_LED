import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { serializeCategory, serializeProduct } from "@/lib/serializers";
import type {
  CategoryDTO,
  PaginatedProductsResult,
  ProductDTO,
} from "@/types";

export interface ProductQueryParams {
  category?: string;
  q?: string;
  wattage?: string;
  cct?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildWattageFilter(
  wattageParam?: string
): Record<string, number> | undefined {
  if (!wattageParam) return undefined;
  const parts = wattageParam.split("-").map((n) => Number.parseFloat(n));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return { $gte: parts[0], $lte: parts[1] };
  }
  const exact = Number.parseFloat(wattageParam);
  if (Number.isFinite(exact) && exact > 0) {
    return { $eq: exact };
  }
  return undefined;
}

export async function getActiveCategories(): Promise<CategoryDTO[]> {
  try {
    const conn = await connectToDatabase();
    if (!conn) return [];

    const [categories, counts] = await Promise.all([
      CategoryModel.find({ active: true })
        .sort({ sortOrder: 1, name: 1 })
        .lean(),
      ProductModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
        { $match: { active: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map<string, number>();
    for (const item of counts) {
      if (item._id) countMap.set(item._id.toString(), item.count);
    }

    return categories.map((cat) =>
      serializeCategory(cat, countMap.get(cat._id.toString()) ?? 0)
    );
  } catch (error) {
    console.error("Failed to fetch active categories:", error);
    return [];
  }
}

export async function getFeaturedProducts(limit = 6): Promise<ProductDTO[]> {
  try {
    const conn = await connectToDatabase();
    if (!conn) return [];

    const products = await ProductModel.find({ active: true, featured: true })
      .populate("category")
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();

    const activeProducts = products.filter(
      (p) =>
        p.category &&
        typeof p.category === "object" &&
        "active" in p.category &&
        (p.category as { active?: boolean }).active !== false
    );

    if (activeProducts.length > 0) {
      return activeProducts.map(serializeProduct);
    }

    // Fallback to latest active products if none marked featured yet
    const latest = await ProductModel.find({ active: true })
      .populate("category")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return latest.map(serializeProduct);
  } catch (error) {
    console.error("Failed to fetch featured products:", error);
    return [];
  }
}

export async function queryProducts(
  params: ProductQueryParams = {}
): Promise<PaginatedProductsResult> {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize || 12));

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return {
        products: [],
        total: 0,
        page,
        pageSize,
        totalPages: 1,
        facets: { wattages: [], colorTemperatures: [], applications: [] },
      };
    }

    const filter: Record<string, unknown> = { active: true };

    if (params.category?.trim()) {
      const catDoc = await CategoryModel.findOne({
        slug: params.category.trim().toLowerCase(),
        active: true,
      })
        .select("_id")
        .lean();

      if (!catDoc) {
        return {
          products: [],
          total: 0,
          page,
          pageSize,
          totalPages: 1,
          facets: { wattages: [], colorTemperatures: [], applications: [] },
        };
      }
      filter.category = catDoc._id;
    }

    const wattageFilter = buildWattageFilter(params.wattage);
    if (wattageFilter) {
      filter.$or = [
        { wattage: wattageFilter },
        { "variants.wattage": wattageFilter },
      ];
    }

    if (params.cct?.trim()) {
      filter.colorTemperatures = params.cct.trim();
    }

    if (params.q?.trim()) {
      const regex = new RegExp(escapeRegex(params.q.trim()), "i");
      const searchConditions = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { wattageLabel: regex },
        { "specifications.value": regex },
        { applications: regex },
      ];

      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
        delete filter.$or;
      } else {
        filter.$or = searchConditions;
      }
    }

    const sortOption: Record<string, 1 | -1> = ((): Record<string, 1 | -1> => {
      switch (params.sort) {
        case "name_asc":
          return { name: 1 };
        case "wattage_asc":
          return { wattage: 1, name: 1 };
        case "wattage_desc":
          return { wattage: -1, name: 1 };
        default:
          return { featured: -1, updatedAt: -1 };
      }
    })();

    const [products, total, distinctWattages, distinctCcts, distinctApps] =
      await Promise.all([
        ProductModel.find(filter)
          .populate("category")
          .sort(sortOption)
          .skip((page - 1) * pageSize)
          .limit(pageSize)
          .lean(),
        ProductModel.countDocuments(filter),
        ProductModel.distinct("wattage", { active: true }),
        ProductModel.distinct("colorTemperatures", { active: true }),
        ProductModel.distinct("applications", { active: true }),
      ]);

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return {
      products: products.map(serializeProduct),
      total,
      page,
      pageSize,
      totalPages,
      facets: {
        wattages: distinctWattages
          .filter((w): w is number => typeof w === "number")
          .sort((a, b) => a - b),
        colorTemperatures: distinctCcts
          .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
          .sort(),
        applications: distinctApps
          .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
          .sort(),
      },
    };
  } catch (error) {
    console.error("Failed to query products:", error);
    return {
      products: [],
      total: 0,
      page,
      pageSize,
      totalPages: 1,
      facets: { wattages: [], colorTemperatures: [], applications: [] },
    };
  }
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDTO | null> {
  try {
    const conn = await connectToDatabase();
    if (!conn) return null;

    const product = await ProductModel.findOne({
      slug: slug.trim().toLowerCase(),
      active: true,
    })
      .populate("category")
      .lean();

    if (!product) return null;

    if (
      product.category &&
      typeof product.category === "object" &&
      "active" in product.category &&
      (product.category as { active?: boolean }).active === false
    ) {
      return null;
    }

    return serializeProduct(product);
  } catch (error) {
    console.error("Failed to fetch product by slug:", error);
    return null;
  }
}

export async function getRelatedProducts(
  categoryId: string,
  excludeProductId: string,
  limit = 3
): Promise<ProductDTO[]> {
  try {
    const conn = await connectToDatabase();
    if (!conn) return [];

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return [];
    }

    const filter: Record<string, unknown> = {
      active: true,
      category: new mongoose.Types.ObjectId(categoryId),
    };

    if (mongoose.Types.ObjectId.isValid(excludeProductId)) {
      filter._id = { $ne: new mongoose.Types.ObjectId(excludeProductId) };
    }

    const related = await ProductModel.find(filter)
      .populate("category")
      .sort({ featured: -1, updatedAt: -1 })
      .limit(limit)
      .lean();

    return related.map(serializeProduct);
  } catch (error) {
    console.error("Failed to fetch related products:", error);
    return [];
  }
}

export async function getAllActiveSlugsForSitemap(): Promise<{
  productSlugs: Array<{ slug: string; updatedAt?: Date }>;
  categorySlugs: Array<{ slug: string; updatedAt?: Date }>;
}> {
  try {
    const conn = await connectToDatabase();
    if (!conn) return { productSlugs: [], categorySlugs: [] };

    const [products, categories] = await Promise.all([
      ProductModel.find({ active: true }).select("slug updatedAt").lean(),
      CategoryModel.find({ active: true }).select("slug updatedAt").lean(),
    ]);

    return {
      productSlugs: products.map((p) => ({
        slug: p.slug,
        updatedAt: p.updatedAt,
      })),
      categorySlugs: categories.map((c) => ({
        slug: c.slug,
        updatedAt: c.updatedAt,
      })),
    };
  } catch (error) {
    console.error("Failed to fetch sitemap slugs:", error);
    return { productSlugs: [], categorySlugs: [] };
  }
}
