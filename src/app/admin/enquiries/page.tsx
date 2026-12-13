import { redirect } from "next/navigation";
import { canManageAdminDeletions, getAdminSession } from "@/lib/auth";
import { getAdminEnquiries } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminEnquiriesClient } from "@/components/admin/AdminEnquiriesClient";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string }>;

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const sp = await searchParams;
  const enquiries = await getAdminEnquiries();

  return (
    <AdminShell session={session}>
      <AdminEnquiriesClient
        initialEnquiries={enquiries}
        initialStatusFilter={sp.status || "All"}
        canDelete={canManageAdminDeletions(session.role)}
      />
    </AdminShell>
  );
}
