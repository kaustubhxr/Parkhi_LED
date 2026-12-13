import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminCategories } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const categories = await getAdminCategories();

  return (
    <AdminShell session={session}>
      <ProductFormClient categories={categories} />
    </AdminShell>
  );
}
