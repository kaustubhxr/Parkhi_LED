"use client";

import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/Icons";

export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const href = buildWhatsAppUrl(
    "Hello Parkhi LED, I would like information regarding your LED lighting products."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Parkhi LED on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-medium text-white shadow-lg hover:bg-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <WhatsAppIcon className="w-4 h-4 sm:w-5 sm:h-5" />
      <span className="hidden sm:inline">WhatsApp Enquiry</span>
    </a>
  );
}
