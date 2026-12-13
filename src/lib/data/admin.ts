import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { EnquiryModel } from "@/models/Enquiry";
import {
  serializeCategory,
  serializeEnquiry,
  serializeProduct,
} from "@/lib/serializers";
import type {
  CategoryDTO,
  DashboardStats,
  EnquiryDTO,
  ProductDTO,
} from "@/types";

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  const conn = await connectToDatabase();
  if (!conn) {
    return {
      totalProducts: 0,
      activeProducts: 0,
      totalCategories: 0,
      totalEnquiries: 0,
      pendingEnquiries: 0,
      recentEnquiries: [],
    };
  }

  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalEnquiries,
    pendingEnquiries,
    recentDocs,
  ] = await Promise.all([
    ProductModel.countDocuments({}),
    ProductModel.countDocuments({ active: true }),
    CategoryModel.countDocuments({}),
    EnquiryModel.countDocuments({}),
    EnquiryModel.countDocuments({ status: { $in: ["New", "Contacted"] } }),
    EnquiryModel.find({})
      .populate("relatedProduct", "name slug")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  return {
    totalProducts,
    activeProducts,
    totalCategories,
    totalEnquiries,
    pendingEnquiries,
    recentEnquiries: recentDocs.map(serializeEnquiry),
  };
}

export async function getAdminCategories(): Promise<CategoryDTO[]> {
  const conn = await connectToDatabase();
  if (!conn) return [];

  const [categories, counts] = await Promise.all([
    CategoryModel.find({}).sort({ sortOrder: 1, name: 1 }).lean(),
    ProductModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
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
}

export async function getAdminProducts(): Promise<ProductDTO[]> {
  const conn = await connectToDatabase();
  if (!conn) return [];

  const docs = await ProductModel.find({})
    .populate("category")
    .sort({ updatedAt: -1 })
    .lean();

  return docs.map(serializeProduct);
}

export async function getAdminProductById(
  id: string
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const conn = await connectToDatabase();
  if (!conn) return null;

  const doc = await ProductModel.findById(id).populate("category").lean();
  if (!doc) return null;
  return serializeProduct(doc);
}

export async function getAdminEnquiries(): Promise<EnquiryDTO[]> {
  const conn = await connectToDatabase();
  if (!conn) return [];

  const docs = await EnquiryModel.find({})
    .populate("relatedProduct", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeEnquiry);
}
