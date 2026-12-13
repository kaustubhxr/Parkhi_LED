"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/company";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LinkButton } from "@/components/ui/Button";
import { MenuIcon, CloseIcon, ArrowRightIcon } from "@/components/ui/Icons";

export function Navbar() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  const closeMobile = () => setOpenForPath(null);
  const toggleMobile = () =>
    setOpenForPath((prev) => (prev === pathname ? null : pathname));

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo size="md" priority />

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-1 text-sm font-medium transition-colors duration-150",
                  active ? "text-navy font-semibold" : "text-ink-muted hover:text-navy"
                )}
              >
                {link.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-amber"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LinkButton href="/contact?type=Bulk+Order#enquiry-form" variant="amber" size="sm">
            Get a Quote
            <ArrowRightIcon className="w-4 h-4" />
          </LinkButton>
        </div>

        <button
          type="button"
          onClick={toggleMobile}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex md:hidden items-center justify-center rounded-md border border-border p-2 text-navy hover:bg-surface-muted transition-colors cursor-pointer"
        >
          {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-border bg-white">
          <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobile}
                  className={cn(
                    "block rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-navy-soft text-navy font-semibold"
                      : "text-ink-muted hover:bg-surface-muted hover:text-navy"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-border">
              <LinkButton
                href="/contact?type=Bulk+Order#enquiry-form"
                variant="amber"
                size="md"
                className="w-full"
                onClick={closeMobile}
              >
                Get a Quote
                <ArrowRightIcon className="w-4 h-4" />
              </LinkButton>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
