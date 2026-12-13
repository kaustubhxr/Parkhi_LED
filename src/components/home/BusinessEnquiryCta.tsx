import { buildWhatsAppUrl } from "@/lib/utils";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/ui/Icons";

export function BusinessEnquiryCta() {
  const whatsappUrl = buildWhatsAppUrl(
    "Hello Parkhi LED, I would like to discuss bulk supply, dealership, or product enquiries."
  );

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-navy px-6 py-10 sm:px-12 sm:py-14 text-white">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
                Business &amp; Trade Enquiries
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Partner With Parkhi LED for Retail, Bulk Orders &amp; Distribution
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-2xl">
                Whether you are an electrical retailer, regional distributor, commercial
                contractor, or homeowner looking for dependable LED luminaires, connect
                with our team for specifications and quotations.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <LinkButton href="/contact?type=Bulk+Order#enquiry-form" variant="amber" size="lg">
                Request Bulk Quote
                <ArrowRightIcon className="w-4 h-4" />
              </LinkButton>
              <LinkButton
                href="/contact?type=Dealership#enquiry-form"
                variant="secondary"
                size="lg"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Dealership Enquiry
              </LinkButton>
              <LinkButton
                href={whatsappUrl}
                target="_blank"
                variant="secondary"
                size="lg"
                className="border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
              >
                <WhatsAppIcon className="w-4 h-4" />
                WhatsApp Us
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
