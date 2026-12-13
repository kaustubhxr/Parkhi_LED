import { redirect } from "next/navigation";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { getAdminCategories } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const categories = await getAdminCategories();

  return (
    <AdminShell session={session}>
      <AdminCategoriesClient
        initialCategories={categories}
        canDelete={canManageAdminDeletions(session.role)}
      />
    </AdminShell>
  );
}
