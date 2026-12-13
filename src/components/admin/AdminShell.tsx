"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { AdminSessionPayload } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/Badge";
import {
  LayoutGridIcon,
  PackageIcon,
  LayersIcon,
  InboxIcon,
  ExternalLinkIcon,
  LogOutIcon,
  MenuIcon,
  CloseIcon,
} from "@/components/ui/Icons";

interface AdminShellProps {
  session: AdminSessionPayload;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutGridIcon, exact: true },
  { label: "Products", href: "/admin/products", icon: PackageIcon, exact: false },
  { label: "Categories", href: "/admin/categories", icon: LayersIcon, exact: false },
  { label: "Enquiries", href: "/admin/enquiries", icon: InboxIcon, exact: false },
];

export function AdminShell({ session, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <BrandLogo href="/admin" variant="framed" size="sm" />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber">
            Admin Workspace
          </p>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white/15 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0 text-amber" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4 border-t border-white/10 pt-4">
        <div className="px-2 space-y-1">
          <p className="text-sm font-medium text-white truncate">{session.name}</p>
          <p className="text-xs text-slate-400 truncate">{session.email}</p>
          <Badge tone="amber" className="mt-1 capitalize">
            {session.role}
          </Badge>
        </div>

        <div className="space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLinkIcon className="w-4 h-4" />
            View Live Website
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOutIcon className="w-4 h-4" />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-muted flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-navy p-5 text-white">
        {navContent}
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white px-4 py-3">
        <BrandLogo href="/admin" size="sm" />
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="rounded-md border border-border p-2 text-navy hover:bg-surface-muted cursor-pointer"
        >
          {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </header>

      {mobileOpen ? (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="w-72 bg-navy p-5 text-white h-full overflow-y-auto">
            {navContent}
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
