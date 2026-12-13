export const ENQUIRY_TYPES = [
  "Product Enquiry",
  "Bulk Order",
  "Dealership",
  "Distribution",
  "Other",
] as const;

export const ENQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Quoted",
  "Resolved",
  "Archived",
] as const;

export const BRAND_COLORS = {
  navy: "#0E223B",
  navyDark: "#091729",
  amber: "#F7A012",
  amberDark: "#DE8C08",
} as const;

export const COMPANY_INFO = {
  name: "Parkhi LED",
  legalName: "Parkhi LED",
  tagline: "Engineered LED Lighting for Residential, Commercial & Industrial Spaces",
  description:
    "Parkhi LED manufactures and supplies dependable LED lighting solutions built for consistent illumination, thermal durability, and everyday energy efficiency.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || "+91 98000 00000",
  email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || "enquiries@parkhiled.com",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919800000000").replace(/\D/g, ""),
  address:
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS ||
    "Plot No. 14, Industrial Area, Phase II, India",
  businessHours:
    process.env.NEXT_PUBLIC_BUSINESS_HOURS || "Mon – Sat: 9:30 AM – 6:30 PM IST",
  mapsQuery: process.env.NEXT_PUBLIC_GOOGLE_MAPS_QUERY || "Parkhi LED",
  mapsEmbedUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL || "",
  mapsLink: process.env.NEXT_PUBLIC_GOOGLE_MAPS_LINK || "",
  social: [
    process.env.NEXT_PUBLIC_LINKEDIN_URL
      ? { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL }
      : null,
    process.env.NEXT_PUBLIC_INSTAGRAM_URL
      ? { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL }
      : null,
    process.env.NEXT_PUBLIC_FACEBOOK_URL
      ? { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL }
      : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item)),
};

export function getGoogleMapsEmbedUrl(): string {
  if (COMPANY_INFO.mapsEmbedUrl) {
    return COMPANY_INFO.mapsEmbedUrl;
  }
  const query = encodeURIComponent(COMPANY_INFO.mapsQuery || COMPANY_INFO.address);
  return `https://maps.google.com/maps?q=${query}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
}

export function getGoogleMapsExternalUrl(): string {
  if (COMPANY_INFO.mapsLink) {
    return COMPANY_INFO.mapsLink;
  }
  const query = encodeURIComponent(COMPANY_INFO.mapsQuery || COMPANY_INFO.address);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export const WHY_CHOOSE_PILLARS = [
  {
    key: "quality",
    title: "Product Quality",
    description:
      "Every luminaire is built around tested LED packages, robust polycarbonate diffusers, and effective thermal dissipation housings for consistent light output.",
  },
  {
    key: "efficiency",
    title: "Energy Efficiency",
    description:
      "High-lumen-per-watt optical designs help homes, offices, and industrial facilities lower ongoing electricity consumption without compromising brightness.",
  },
  {
    key: "reliability",
    title: "Reliable Performance",
    description:
      "Constant-current driver architecture is engineered to handle routine grid fluctuations and deliver steady, flicker-controlled illumination day after day.",
  },
  {
    key: "expertise",
    title: "Manufacturing Expertise",
    description:
      "As a dedicated LED manufacturer, we maintain direct oversight across assembly, component matching, and batch inspection for retail and project orders.",
  },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;
