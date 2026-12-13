import { SiteShell } from "@/components/layout/SiteShell";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";

export default function NotFoundPage() {
  return (
    <SiteShell>
      <section className="py-20 sm:py-28 bg-surface-muted">
        <div className="mx-auto max-w-xl px-4 text-center space-y-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-amber-dark">
            404 · Page Not Found
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-navy">
            The Page You Requested Was Not Found
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            The product or page link may have moved or been updated. Explore our LED
            lighting catalogue or return to the homepage.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <LinkButton href="/products" variant="primary" size="md">
              Browse Products
              <ArrowRightIcon className="w-4 h-4" />
            </LinkButton>
            <LinkButton href="/" variant="secondary" size="md">
              Return Home
            </LinkButton>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
