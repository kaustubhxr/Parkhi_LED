import Link from "next/link";
import { COMPANY_INFO, NAV_LINKS } from "@/lib/company";
import { buildWhatsAppUrl } from "@/lib/utils";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  WhatsAppIcon,
  ExternalLinkIcon,
} from "@/components/ui/Icons";

interface FooterCategoryLink {
  name: string;
  slug: string;
}

const DEFAULT_CATEGORY_LINKS: FooterCategoryLink[] = [
  { name: "LED Tubelights", slug: "led-tubelights" },
  { name: "LED Bulbs", slug: "led-bulbs" },
  { name: "Concealed Lights", slug: "concealed-lights" },
  { name: "LED Panel Lights", slug: "led-panel-lights" },
  { name: "Surface Lights", slug: "surface-lights" },
  { name: "Downlights", slug: "downlights" },
  { name: "Industrial & Architectural", slug: "industrial-architectural-fixtures" },
];

export function Footer({ categories }: { categories?: FooterCategoryLink[] }) {
  const categoryLinks =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORY_LINKS;
  const whatsappUrl = buildWhatsAppUrl(
    "Hello Parkhi LED team, I would like to enquire about your LED lighting products."
  );

  return (
    <footer className="bg-navy text-slate-200 border-t border-navy-dark">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="framed" size="sm" />
            <p className="text-sm leading-relaxed text-slate-300">
              {COMPANY_INFO.description}
            </p>
            {COMPANY_INFO.social.length > 0 ? (
              <div className="flex flex-wrap gap-3 pt-1">
                {COMPANY_INFO.social.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-xs text-slate-200 hover:border-amber hover:text-amber transition-colors"
                  >
                    {item.label}
                    <ExternalLinkIcon className="w-3 h-3" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/contact?type=Dealership#enquiry-form"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Dealership & Distribution
                </Link>
              </li>
              <li>
                <Link
                  href="/contact?type=Bulk+Order#enquiry-form"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Request a Bulk Quote
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber mb-4">
              Product Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categoryLinks.slice(0, 7).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber mb-4">
              Contact Information
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <PhoneIcon className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                <a
                  href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white transition-colors"
                >
                  {COMPANY_INFO.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MailIcon className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 pb-12 sm:pb-4 lg:pr-44 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; 2026 {COMPANY_INFO.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/products" className="hover:text-slate-200 transition-colors">
              Product Catalogue
            </Link>
            <Link href="/contact" className="hover:text-slate-200 transition-colors">
              Business Enquiries
            </Link>
            <Link href="/admin" className="hover:text-slate-200 transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
