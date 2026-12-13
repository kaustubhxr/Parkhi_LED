import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";

interface SiteShellProps {
  children: React.ReactNode;
  categories?: Array<{ name: string; slug: string }>;
}

export function SiteShell({ children, categories }: SiteShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <WhatsAppFloat />
    </div>
  );
}
