import dns from "node:dns";
import dnsPromises from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  process.loadEnvFile(envLocalPath);
}

const SEED_CATEGORIES = [
  {
    name: "LED Tubelights",
    slug: "led-tubelights",
    description:
      "Linear LED battens and T8 tubelight fixtures delivering uniform, low-glare illumination for homes, offices, and corridors.",
    image: "/images/category-led-tubelights.jpg",
    sortOrder: 1,
    active: true,
    seo: {
      metaTitle: "LED Tubelights & Battens | Parkhi LED",
      metaDescription:
        "Energy-efficient LED tubelights and linear battens manufactured by Parkhi LED for residential and commercial spaces.",
    },
  },
  {
    name: "LED Bulbs",
    slug: "led-bulbs",
    description:
      "Everyday A60 and high-wattage LED bulbs designed with efficient thermal housings and constant-current drivers.",
    image: "/images/category-led-bulbs.jpg",
    sortOrder: 2,
    active: true,
    seo: {
      metaTitle: "LED Bulbs | Parkhi LED",
      metaDescription:
        "Durable, energy-saving LED bulbs across wattages and color temperatures from Parkhi LED.",
    },
  },
  {
    name: "Concealed Lights",
    slug: "concealed-lights",
    description:
      "Recessed ceiling junction-box and COB concealed lights built for clean architectural finishes and reliable heat dissipation.",
    image: "/images/category-concealed-lights.jpg",
    sortOrder: 3,
    active: true,
    seo: {
      metaTitle: "Concealed LED Lights | Parkhi LED",
      metaDescription:
        "Recessed and COB concealed LED ceiling lights for modern residential and commercial interiors.",
    },
  },
  {
    name: "LED Panel Lights",
    slug: "led-panel-lights",
    description:
      "Slim backlit and edge-lit round and square LED ceiling panels providing even light diffusion across false ceilings.",
    image: "/images/category-led-panel-lights.jpg",
    sortOrder: 4,
    active: true,
    seo: {
      metaTitle: "LED Panel Lights | Parkhi LED",
      metaDescription:
        "Slim square and round LED ceiling panel lights by Parkhi LED for offices, showrooms, and homes.",
    },
  },
  {
    name: "Surface Lights",
    slug: "surface-lights",
    description:
      "Surface-mounted cylindrical and square LED ceiling luminaires engineered for concrete ceilings without recessed cutouts.",
    image: "/images/category-surface-lights.jpg",
    sortOrder: 5,
    active: true,
    seo: {
      metaTitle: "Surface Mounted LED Lights | Parkhi LED",
      metaDescription:
        "Architectural surface-mounted LED ceiling lights for homes, lobbies, and commercial ceilings.",
    },
  },
  {
    name: "Downlights",
    slug: "downlights",
    description:
      "Deep-baffle anti-glare LED recessed downlights tailored for focused retail, hospitality, and workspace lighting.",
    image: "/images/category-downlights.jpg",
    sortOrder: 6,
    active: true,
    seo: {
      metaTitle: "Architectural LED Downlights | Parkhi LED",
      metaDescription:
        "Anti-glare recessed LED downlights manufactured by Parkhi LED for commercial and residential interiors.",
    },
  },
  {
    name: "Industrial & Architectural Fixtures",
    slug: "industrial-architectural-fixtures",
    description:
      "Heavy-duty die-cast LED floodlights, high-bay luminaires, and specialized fixtures for warehouses and exterior yards.",
    image: "/images/category-industrial-fixtures.jpg",
    sortOrder: 7,
    active: true,
    seo: {
      metaTitle: "Industrial LED Fixtures | Parkhi LED",
      metaDescription:
        "Industrial LED floodlights and heavy-duty luminaires engineered for warehouses and outdoor zones.",
    },
  },
];

function buildSeedProducts(categoryIds) {
  return [
    {
      name: "Parkhi LineaPro 20W LED Batten Tubelight",
      slug: "parkhi-lineapro-20w-led-batten",
      category: categoryIds.get("led-tubelights"),
      shortDescription:
        "4-foot linear LED batten with extruded aluminum thermal spine and glare-diffused polycarbonate cover.",
      description:
        "The Parkhi LineaPro 20W LED Batten is designed for wide, even room illumination across residential interiors, classrooms, offices, and retail aisles. Its polycarbonate diffuser softens harsh point-source glare while the rear aluminum extrusion supports steady heat dissipation.",
      wattage: 20,
      wattageLabel: "20W / 24W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Residential Rooms", "Offices", "Retail Aisles", "Educational Facilities"],
      images: [
        {
          url: "/images/category-led-tubelights.jpg",
          alt: "Parkhi LineaPro 20W LED Batten Tubelight studio view",
        },
      ],
      specifications: [
        { label: "Rated Power", value: "20W (Also available in 24W)" },
        { label: "Input Voltage", value: "AC 220–240V, 50Hz" },
        { label: "Luminous Efficacy", value: "~100 lm/W" },
        { label: "Color Rendering Index (CRI)", value: "> 80" },
        { label: "Beam Angle", value: "120° Wide Diffused" },
        { label: "Housing Material", value: "Extruded Aluminum + Polycarbonate Diffuser" },
        { label: "Mounting", value: "Wall / Ceiling Surface Clips Included" },
      ],
      variants: [
        { name: "20W Cool Daylight", sku: "PKL-TB-20W-65", wattage: 20, colorTemp: "6500K", dimensions: "1180 x 32 x 36 mm" },
        { name: "20W Neutral White", sku: "PKL-TB-20W-40", wattage: 20, colorTemp: "4000K", dimensions: "1180 x 32 x 36 mm" },
        { name: "24W High Output", sku: "PKL-TB-24W-65", wattage: 24, colorTemp: "6500K", dimensions: "1180 x 32 x 36 mm" },
      ],
      warranty: "2 Years Manufacturer Warranty against manufacturing defects",
      featured: true,
      active: true,
      seo: {
        metaTitle: "Parkhi LineaPro 20W LED Batten Tubelight",
        metaDescription:
          "20W and 24W linear LED batten tubelight with aluminum spine and polycarbonate diffuser by Parkhi LED.",
        keywords: ["20W LED tubelight", "LED batten", "Parkhi LED tubelight"],
      },
    },
    {
      name: "Parkhi Prime A60 LED Bulb Series",
      slug: "parkhi-prime-a60-led-bulb-series",
      category: categoryIds.get("led-bulbs"),
      shortDescription:
        "Everyday energy-saving A60 LED bulb with aluminum-clad thermal core and wide-beam frosted dome.",
      description:
        "Built for continuous household and commercial utility lighting, the Parkhi Prime A60 LED Bulb Series pairs a shatter-resistant frosted polycarbonate dome with a thermally conductive housing and constant-current driver electronics.",
      wattage: 9,
      wattageLabel: "7W – 15W",
      colorTemperatures: ["3000K Warm White", "6500K Cool Daylight"],
      applications: ["Homes", "Corridors", "Retail Counters", "General Utility"],
      images: [
        {
          url: "/images/category-led-bulbs.jpg",
          alt: "Parkhi Prime A60 LED Bulb studio product photo",
        },
      ],
      specifications: [
        { label: "Available Wattages", value: "7W, 9W, 12W, 15W" },
        { label: "Base Cap Options", value: "B22 Bayonet / E27 Screw" },
        { label: "Input Voltage", value: "AC 220–240V, 50Hz" },
        { label: "Power Factor", value: "> 0.90" },
        { label: "CRI", value: "> 80" },
        { label: "Diffuser", value: "Frosted Polycarbonate" },
      ],
      variants: [
        { name: "9W B22 Daylight", sku: "PKL-BLB-09B-65", wattage: 9, colorTemp: "6500K", dimensions: "60 x 110 mm" },
        { name: "12W B22 Daylight", sku: "PKL-BLB-12B-65", wattage: 12, colorTemp: "6500K", dimensions: "65 x 122 mm" },
        { name: "15W E27 Warm White", sku: "PKL-BLB-15E-30", wattage: 15, colorTemp: "3000K", dimensions: "70 x 134 mm" },
      ],
      warranty: "1 Year Manufacturer Warranty",
      featured: true,
      active: true,
    },
    {
      name: "Parkhi Aura COB Concealed Deep Light",
      slug: "parkhi-aura-cob-concealed-light",
      category: categoryIds.get("concealed-lights"),
      shortDescription:
        "Recessed COB concealed ceiling fixture with finned aluminum heatsink and heavy-duty spring clips.",
      description:
        "Engineered for concealed ceiling junction boxes and POP false ceilings, the Parkhi Aura COB Concealed Light delivers crisp accent and ambient illumination with recessed optics and a machined aluminum heat sink.",
      wattage: 7,
      wattageLabel: "7W / 12W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Living Rooms", "Showrooms", "Hospitality", "False Ceilings"],
      images: [
        {
          url: "/images/category-concealed-lights.jpg",
          alt: "Parkhi Aura COB Concealed Light showing aluminum heatsink",
        },
      ],
      specifications: [
        { label: "Power Options", value: "7W, 12W" },
        { label: "Light Source", value: "High-Lumen COB LED" },
        { label: "Heatsink", value: "Die-Cast Finned Aluminum" },
        { label: "Driver", value: "External Isolated Constant-Current Driver" },
        { label: "Cutout Compatibility", value: "3-inch / 4-inch Concealed Box" },
      ],
      variants: [
        { name: "7W Warm White", sku: "PKL-CNC-07-30", wattage: 7, colorTemp: "3000K", dimensions: "95 mm OD / 75 mm Cutout" },
        { name: "12W Neutral White", sku: "PKL-CNC-12-40", wattage: 12, colorTemp: "4000K", dimensions: "115 mm OD / 95 mm Cutout" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: true,
      active: true,
    },
    {
      name: "Parkhi SlimGrid Square LED Panel Light",
      slug: "parkhi-slimgrid-square-led-panel",
      category: categoryIds.get("led-panel-lights"),
      shortDescription:
        "Ultra-slim square LED ceiling panel with matte white aluminum bezel and uniform opal diffuser.",
      description:
        "Designed for modern grid and gypsum false ceilings, the Parkhi SlimGrid Square LED Panel provides shadow-free ambient light across offices, clinics, conference rooms, and residential living areas.",
      wattage: 18,
      wattageLabel: "15W – 36W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Corporate Offices", "Clinics", "Showrooms", "Residential Ceilings"],
      images: [
        {
          url: "/images/category-led-panel-lights.jpg",
          alt: "Parkhi SlimGrid Square LED Panel Light studio view",
        },
      ],
      specifications: [
        { label: "Wattage Range", value: "15W, 18W, 24W, 36W (2x2 Grid)" },
        { label: "Body", value: "Powder-Coated Aluminum Frame" },
        { label: "Lumen Output (18W)", value: "~1800 lm" },
        { label: "IP Rating", value: "IP20 Indoor" },
        { label: "Operating Voltage", value: "AC 160–265V" },
      ],
      variants: [
        { name: "15W Slim Square", sku: "PKL-PNL-15S-65", wattage: 15, colorTemp: "6500K", dimensions: "170 x 170 mm" },
        { name: "18W Slim Square", sku: "PKL-PNL-18S-40", wattage: 18, colorTemp: "4000K", dimensions: "220 x 220 mm" },
        { name: "36W 2x2 Office Panel", sku: "PKL-PNL-36S-65", wattage: 36, colorTemp: "6500K", dimensions: "595 x 595 mm" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: true,
      active: true,
    },
    {
      name: "Parkhi Halo Round Surface Ceiling Light",
      slug: "parkhi-halo-round-surface-light",
      category: categoryIds.get("surface-lights"),
      shortDescription:
        "Low-profile surface-mounted cylindrical LED luminaire for concrete and RCC ceilings without cutouts.",
      description:
        "Where recessed ceiling cutouts are not practical, the Parkhi Halo Surface Ceiling Light mounts flush onto RCC slabs using a concealed rear bracket, delivering wide room illumination in a minimal cylindrical silhouette.",
      wattage: 18,
      wattageLabel: "12W – 24W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Apartments", "Lobbies", "Balconies", "Corridors"],
      images: [
        {
          url: "/images/category-surface-lights.jpg",
          alt: "Parkhi Halo Round Surface Ceiling Light studio photo",
        },
      ],
      specifications: [
        { label: "Wattages", value: "12W, 18W, 24W" },
        { label: "Mounting Type", value: "Direct Surface Mount (RCC / Wood / Plaster)" },
        { label: "Finish", value: "Matte Architectural White" },
        { label: "Diffuser", value: "High-Transmittance Frosted Acrylic" },
        { label: "Power Factor", value: "> 0.90" },
      ],
      variants: [
        { name: "12W Round Surface", sku: "PKL-SRF-12R-65", wattage: 12, colorTemp: "6500K", dimensions: "165 x 32 mm" },
        { name: "18W Round Surface", sku: "PKL-SRF-18R-40", wattage: 18, colorTemp: "4000K", dimensions: "215 x 32 mm" },
        { name: "24W Round Surface", sku: "PKL-SRF-24R-65", wattage: 24, colorTemp: "6500K", dimensions: "285 x 35 mm" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: true,
      active: true,
    },
    {
      name: "Parkhi DeepArc Anti-Glare LED Downlight",
      slug: "parkhi-deeparc-anti-glare-downlight",
      category: categoryIds.get("downlights"),
      shortDescription:
        "Deep-recessed baffle LED downlight minimizing direct eye glare for commercial and architectural ceilings.",
      description:
        "Built with a stepped matte-black anti-glare reflector and precision optical lens, the Parkhi DeepArc Downlight places the LED source higher inside the housing to deliver comfortable visual illumination in retail, hospitality, and executive interiors.",
      wattage: 12,
      wattageLabel: "9W – 18W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White"],
      applications: ["Retail Stores", "Hotels", "Executive Cabins", "Residential Lounges"],
      images: [
        {
          url: "/images/category-downlights.jpg",
          alt: "Parkhi DeepArc Anti-Glare LED Downlight studio image",
        },
      ],
      specifications: [
        { label: "Rated Power", value: "9W, 12W, 18W" },
        { label: "Optics", value: "Recessed Deep-Baffle Anti-Glare Reflector" },
        { label: "Beam Angle", value: "36° / 60°" },
        { label: "Body Construction", value: "Die-Cast Aluminum" },
        { label: "CRI", value: "> 85" },
      ],
      variants: [
        { name: "9W Warm White", sku: "PKL-DNL-09-30", wattage: 9, colorTemp: "3000K", dimensions: "85 mm OD / 75 mm Cutout" },
        { name: "12W Neutral White", sku: "PKL-DNL-12-40", wattage: 12, colorTemp: "4000K", dimensions: "105 mm OD / 90 mm Cutout" },
        { name: "18W Neutral White", sku: "PKL-DNL-18-40", wattage: 18, colorTemp: "4000K", dimensions: "135 mm OD / 115 mm Cutout" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: true,
      active: true,
    },
    {
      name: "Parkhi TitanGuard IP65 LED Floodlight",
      slug: "parkhi-titanguard-ip65-led-floodlight",
      category: categoryIds.get("industrial-architectural-fixtures"),
      shortDescription:
        "Heavy-duty die-cast aluminum LED floodlight with finned thermal backplate and tempered glass face.",
      description:
        "Engineered for industrial yards, loading bays, perimeter security, and outdoor architectural facades, the Parkhi TitanGuard Floodlight combines weather-sealed IP65 housing construction with directional multi-lens LED optics.",
      wattage: 100,
      wattageLabel: "50W – 150W",
      colorTemperatures: ["4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Warehouses", "Industrial Yards", "Parking Areas", "Building Facades"],
      images: [
        {
          url: "/images/category-industrial-fixtures.jpg",
          alt: "Parkhi TitanGuard IP65 LED Floodlight studio photo",
        },
      ],
      specifications: [
        { label: "Wattage Options", value: "50W, 100W, 150W" },
        { label: "Ingress Protection", value: "IP65 Weather-Resistant Enclosure" },
        { label: "Housing", value: "Pressure Die-Cast Aluminum Alloy" },
        { label: "Front Lens", value: "Toughened Tempered Glass" },
        { label: "Mounting", value: "Adjustable Heavy-Duty U-Bracket" },
      ],
      variants: [
        { name: "50W Floodlight", sku: "PKL-FLD-50-65", wattage: 50, colorTemp: "6500K", dimensions: "215 x 175 x 48 mm" },
        { name: "100W Floodlight", sku: "PKL-FLD-100-65", wattage: 100, colorTemp: "6500K", dimensions: "280 x 235 x 55 mm" },
        { name: "150W Floodlight", sku: "PKL-FLD-150-65", wattage: 150, colorTemp: "6500K", dimensions: "330 x 275 x 62 mm" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: false,
      active: true,
    },
    {
      name: "Parkhi SlimGlow Round Recessed Panel Light",
      slug: "parkhi-slimglow-round-recessed-panel",
      category: categoryIds.get("led-panel-lights"),
      shortDescription:
        "Edge-lit circular LED recessed panel offering clean uniform ceiling illumination in slim ceiling voids.",
      description:
        "The Parkhi SlimGlow Round Recessed Panel Light pairs a slim white aluminum bezel with uniform optical light guide diffusion, making it ideal for apartments, reception zones, corridors, and commercial interiors.",
      wattage: 12,
      wattageLabel: "8W – 24W",
      colorTemperatures: ["3000K Warm White", "4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Apartments", "Reception Areas", "Corridors", "Offices"],
      images: [
        {
          url: "/images/category-led-panel-lights.jpg",
          alt: "Parkhi SlimGlow Round Recessed Panel Light",
        },
      ],
      specifications: [
        { label: "Wattage Options", value: "8W, 12W, 18W, 24W" },
        { label: "Profile Depth", value: "Slim Recessed Housing" },
        { label: "Input Voltage", value: "AC 160–265V, 50Hz" },
        { label: "CRI", value: "> 80" },
      ],
      variants: [
        { name: "12W Round Panel", sku: "PKL-PNL-12R-65", wattage: 12, colorTemp: "6500K", dimensions: "170 mm OD / 150 mm Cutout" },
        { name: "18W Round Panel", sku: "PKL-PNL-18R-40", wattage: 18, colorTemp: "4000K", dimensions: "225 mm OD / 205 mm Cutout" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: false,
      active: true,
    },
    {
      name: "Parkhi DuraTube 2ft Compact LED Batten",
      slug: "parkhi-duratube-2ft-compact-batten",
      category: categoryIds.get("led-tubelights"),
      shortDescription:
        "Compact 10W 2-foot LED batten tailored for wardrobes, balconies, utility bays, and task counters.",
      description:
        "Designed for compact walls, study alcoves, mirror cabinets, and kitchen task zones, the Parkhi DuraTube 2ft LED Batten brings full linear uniformity to tighter spaces.",
      wattage: 10,
      wattageLabel: "10W",
      colorTemperatures: ["4000K Neutral White", "6500K Cool Daylight"],
      applications: ["Study Spaces", "Kitchen Counters", "Utility Areas", "Cabinets"],
      images: [
        {
          url: "/images/category-led-tubelights.jpg",
          alt: "Parkhi DuraTube 2ft Compact LED Batten",
        },
      ],
      specifications: [
        { label: "Rated Power", value: "10W" },
        { label: "Length", value: "2 Feet (600 mm)" },
        { label: "Input Voltage", value: "AC 220–240V, 50Hz" },
        { label: "Diffuser", value: "Glare-Free Frosted Polycarbonate" },
      ],
      variants: [
        { name: "10W Cool Daylight", sku: "PKL-TB-10W-65", wattage: 10, colorTemp: "6500K", dimensions: "600 x 30 x 34 mm" },
        { name: "10W Neutral White", sku: "PKL-TB-10W-40", wattage: 10, colorTemp: "4000K", dimensions: "600 x 30 x 34 mm" },
      ],
      warranty: "2 Years Manufacturer Warranty",
      featured: false,
      active: true,
    },
  ];
}

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || uri.includes("<username>") || uri.includes("<cluster>")) {
    console.error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and set a valid MONGODB_URI before running seed."
    );
    process.exit(1);
  }

  if (uri.startsWith("mongodb+srv://")) {
    const servers = dns.getServers();
    if (
      servers.length === 0 ||
      servers.every((s) => s === "127.0.0.1" || s === "::1")
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    const promiseServers = dnsPromises.getServers();
    if (
      promiseServers.length === 0 ||
      promiseServers.every((s) => s === "127.0.0.1" || s === "::1")
    ) {
      dnsPromises.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  }

  const dbName = process.env.MONGODB_DB_NAME?.trim() || "parkhi_led";
  await mongoose.connect(uri, { dbName });

  const categorySchema = new mongoose.Schema({}, { strict: false, timestamps: true });
  const productSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
  const adminSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

  const Category = mongoose.models.Category || mongoose.model("Category", categorySchema, "categories");
  const Product = mongoose.models.Product || mongoose.model("Product", productSchema, "products");
  const AdminUser = mongoose.models.AdminUser || mongoose.model("AdminUser", adminSchema, "adminusers");

  console.log("Seeding categories...");
  const categoryIds = new Map();
  for (const cat of SEED_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, returnDocument: "after" }
    );
    categoryIds.set(cat.slug, doc._id);
  }
  console.log(`Ensured ${categoryIds.size} categories.`);

  console.log("Seeding products...");
  const products = buildSeedProducts(categoryIds);
  for (const prod of products) {
    await Product.findOneAndUpdate(
      { slug: prod.slug },
      { $setOnInsert: prod },
      { upsert: true, returnDocument: "after" }
    );
  }
  console.log(`Ensured ${products.length} products.`);

  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@parkhiled.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMeStrongPassword123!";
  const adminName = process.env.ADMIN_SEED_NAME || "Parkhi LED Admin";

  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await AdminUser.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "superadmin",
      active: true,
    });
    console.log(`Created initial superadmin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
