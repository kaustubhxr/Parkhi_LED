import type { Metadata } from "next";
import {
  COMPANY_INFO,
  ENQUIRY_TYPES,
  getGoogleMapsEmbedUrl,
  getGoogleMapsExternalUrl,
} from "@/lib/company";
import { getActiveCategories, getProductBySlug } from "@/lib/data/catalog";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { EnquiryType } from "@/types";
import { SiteShell } from "@/components/layout/SiteShell";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { LinkButton } from "@/components/ui/Button";
import {
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  ClockIcon,
  WhatsAppIcon,
  ExternalLinkIcon,
} from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Parkhi LED for product enquiries, bulk orders, electrical dealership, and distribution partnerships via form, phone, email, or WhatsApp.",
};

type SearchParams = Promise<{
  type?: string;
  product?: string;
}>;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const [categories, linkedProduct] = await Promise.all([
    getActiveCategories(),
    sp.product ? getProductBySlug(sp.product) : Promise.resolve(null),
  ]);

  const requestedType = sp.type as EnquiryType | undefined;
  const defaultEnquiryType: EnquiryType =
    requestedType && (ENQUIRY_TYPES as readonly string[]).includes(requestedType)
      ? requestedType
      : "Product Enquiry";

  const whatsappUrl = buildWhatsAppUrl(
    linkedProduct
      ? `Hello Parkhi LED, I would like to enquire about ${linkedProduct.name}.`
      : "Hello Parkhi LED, I would like to connect regarding your LED lighting products."
  );

  const mapsEmbedUrl = getGoogleMapsEmbedUrl();
  const mapsExternalUrl = getGoogleMapsExternalUrl();

  return (
    <SiteShell
      categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
    >
      <section className="border-b border-border bg-surface-muted py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-dark">
              Contact Parkhi LED
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-navy">
              Get in Touch With Our Team
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              Reach out for product specifications, bulk order quotations, electrical
              retailership, or regional distribution enquiries.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left column: Contact info, WhatsApp, Google Maps */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-lg border border-border bg-surface-muted p-6 space-y-5">
                <h2 className="text-lg font-semibold text-navy">
                  Direct Contact Details
                </h2>

                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white border border-border text-navy">
                      <PhoneIcon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-ink-subtle">Phone Number</p>
                      <a
                        href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, "")}`}
                        className="font-medium text-navy hover:text-amber-dark transition-colors"
                      >
                        {COMPANY_INFO.phone}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white border border-border text-navy">
                      <MailIcon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-ink-subtle">Business Email</p>
                      <a
                        href={`mailto:${COMPANY_INFO.email}`}
                        className="font-medium text-navy hover:text-amber-dark transition-colors break-all"
                      >
                        {COMPANY_INFO.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white border border-border text-navy">
                      <MapPinIcon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-ink-subtle">Business Address</p>
                      <p className="font-medium text-navy leading-snug">
                        {COMPANY_INFO.address}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white border border-border text-navy">
                      <ClockIcon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-ink-subtle">Working Hours</p>
                      <p className="text-ink-muted">{COMPANY_INFO.businessHours}</p>
                    </div>
                  </li>
                </ul>

                <div className="pt-2 border-t border-border">
                  <LinkButton
                    href={whatsappUrl}
                    target="_blank"
                    variant="secondary"
                    size="md"
                    className="w-full border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Chat on WhatsApp
                  </LinkButton>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-border bg-white">
                <div className="flex items-center justify-between border-b border-border px-5 py-3.5 bg-surface-muted">
                  <h2 className="text-sm font-semibold text-navy">Location Map</h2>
                  <a
                    href={mapsExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-navy hover:text-amber-dark transition-colors"
                  >
                    Open in Google Maps
                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="aspect-16/10 w-full bg-surface-subtle">
                  <iframe
                    title="Parkhi LED Location Map"
                    src={mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            </div>

            {/* Right column: Enquiry form */}
            <div id="enquiry-form" className="lg:col-span-7 scroll-mt-24">
              <div className="rounded-lg border border-border bg-white p-6 sm:p-8 shadow-xs">
                <div className="mb-6 space-y-1.5">
                  <h2 className="text-xl font-semibold text-navy">
                    Send a Business or Product Enquiry
                  </h2>
                  <p className="text-sm text-ink-muted">
                    Fill in your details below and select the nature of your enquiry.
                  </p>
                </div>

                <EnquiryForm
                  defaultEnquiryType={defaultEnquiryType}
                  relatedProductId={linkedProduct?.id}
                  relatedProductName={linkedProduct?.name}
                  sourcePage="/contact"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
