import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/data/admin";
import { isDatabaseConfigured } from "@/lib/db/mongoose";
import { formatDateTime } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import {
  PackageIcon,
  LayersIcon,
  InboxIcon,
  ClockIcon,
  PlusIcon,
  ArrowRightIcon,
  AlertCircleIcon,
} from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

function getStatusTone(status: string) {
  switch (status) {
    case "New":
      return "amber" as const;
    case "Contacted":
      return "blue" as const;
    case "Quoted":
      return "navy" as const;
    case "Resolved":
      return "green" as const;
    default:
      return "neutral" as const;
  }
}

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const dbConfigured = isDatabaseConfigured();
  const stats = await getAdminDashboardStats();

  const kpis = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      sub: `${stats.activeProducts} active on storefront`,
      icon: PackageIcon,
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: stats.totalCategories,
      sub: "Product catalog groupings",
      icon: LayersIcon,
      href: "/admin/categories",
    },
    {
      label: "Total Enquiries",
      value: stats.totalEnquiries,
      sub: "All customer & trade enquiries",
      icon: InboxIcon,
      href: "/admin/enquiries",
    },
    {
      label: "Pending Enquiries",
      value: stats.pendingEnquiries,
      sub: "New or awaiting quote",
      icon: ClockIcon,
      href: "/admin/enquiries?status=New",
    },
  ];

  return (
    <AdminShell session={session}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-navy">Dashboard Overview</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Manage Parkhi LED products, categories, and incoming customer enquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <LinkButton href="/admin/products/new" variant="amber" size="sm">
              <PlusIcon className="w-4 h-4" />
              Add Product
            </LinkButton>
            <LinkButton href="/admin/enquiries" variant="secondary" size="sm">
              View Enquiries
            </LinkButton>
          </div>
        </div>

        {!dbConfigured ? (
          <div className="flex items-start gap-3 rounded-lg border border-amber/40 bg-amber-soft p-4 text-sm text-navy">
            <AlertCircleIcon className="w-5 h-5 text-amber-dark shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">MongoDB URI Not Configured</p>
              <p className="mt-0.5 text-ink-muted">
                Set <code className="font-mono text-xs">MONGODB_URI</code> in your
                environment variables and run <code className="font-mono text-xs">npm run seed</code> to
                initialize your product catalogue and admin records.
              </p>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="rounded-lg border border-border bg-white p-5 hover:border-navy/35 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    {kpi.label}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-navy-soft text-navy">
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-semibold text-navy font-mono">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-ink-muted">{kpi.sub}</p>
              </Link>
            );
          })}
        </div>

        <div className="rounded-lg border border-border bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold text-navy">Recent Enquiries</h2>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-amber-dark transition-colors"
            >
              Manage All
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.recentEnquiries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted text-xs uppercase text-ink-subtle">
                  <tr>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Enquiry Type</th>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.recentEnquiries.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-muted/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-navy">{item.fullName}</p>
                        <p className="text-xs text-ink-subtle">{item.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-ink-muted">
                        {item.enquiryType}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-ink-muted">
                        {item.relatedProductName || "General"}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={getStatusTone(item.status)}>{item.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-ink-subtle whitespace-nowrap">
                        {formatDateTime(item.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-ink-muted">
              No enquiries recorded yet. Submissions from the website enquiry form will
              appear here.
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
