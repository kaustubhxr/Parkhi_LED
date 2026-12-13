import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminCategories, getAdminProductById } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AdminEditProductPage({
  params,
}: {
  params: Params;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <AdminShell session={session}>
      <ProductFormClient categories={categories} initialProduct={product} />
    </AdminShell>
  );
}
