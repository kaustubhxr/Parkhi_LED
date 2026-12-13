import { redirect } from "next/navigation";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  return (
    <AdminShell session={session}>
      <AdminProductsClient
        initialProducts={products}
        categories={categories}
        canDelete={canManageAdminDeletions(session.role)}
      />
    </AdminShell>
  );
}
