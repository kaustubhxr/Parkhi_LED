import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./load-ts.mjs";

const utils = loadTsModule("src/lib/utils.ts");
const validations = loadTsModule("src/lib/validations.ts");
const rateLimit = loadTsModule("src/lib/rate-limit.ts");
const auth = loadTsModule("src/lib/auth.ts");
const serializers = loadTsModule("src/lib/serializers.ts");
const cloudinary = loadTsModule("src/lib/cloudinary.ts");

test("slugify and sanitizeText strip markup and normalize URL slugs", () => {
  assert.equal(
    utils.slugify("Parkhi SlimGrid 18W LED Panel!"),
    "parkhi-slimgrid-18w-led-panel"
  );
  assert.equal(
    utils.sanitizeText("  <script>alert(1)</script>Hello <b>Parkhi</b>  "),
    "alert(1)Hello Parkhi"
  );
  assert.equal(
    utils.formatWattageDisplay(18, undefined, [{ wattage: 12 }, { wattage: 24 }]),
    "12W – 24W"
  );
});

test("enquiryCreateSchema validates valid enquiries and rejects malformed inputs", () => {
  const valid = validations.enquiryCreateSchema.safeParse({
    fullName: "Aarav Sharma",
    phone: "+91 98765 43210",
    email: "AARAV@EXAMPLE.COM",
    company: "Sharma Electricals",
    city: "Jaipur",
    enquiryType: "Dealership",
    message: "<script>x</script>Interested in dealership pricing for LED panels and battens.",
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.email, "aarav@example.com");
  assert.equal(
    valid.data.message,
    "xInterested in dealership pricing for LED panels and battens."
  );

  const invalidPhone = validations.enquiryCreateSchema.safeParse({
    fullName: "Test User",
    phone: "abc",
    email: "test@example.com",
    enquiryType: "Product Enquiry",
    message: "Please share quotation details for tubelights.",
  });
  assert.equal(invalidPhone.success, false);

  const invalidType = validations.enquiryCreateSchema.safeParse({
    fullName: "Test User",
    phone: "+91 9876543210",
    email: "test@example.com",
    enquiryType: "InvalidType",
    message: "Please share quotation details for tubelights.",
  });
  assert.equal(invalidType.success, false);
});

test("productPayloadSchema enforces at least one image and valid slug", () => {
  const missingImage = validations.productPayloadSchema.safeParse({
    name: "Test Panel",
    slug: "test-panel",
    category: "65f1a2b3c4d5e6f7a8b9c0d1",
    shortDescription: "Slim LED panel light for residential and office spaces.",
    description:
      "Detailed technical overview for slim LED panel light with aluminum housing and constant current driver.",
    wattage: 18,
    images: [],
  });
  assert.equal(missingImage.success, false);

  const validProduct = validations.productPayloadSchema.safeParse({
    name: "Test Panel 18W",
    slug: "test-panel-18w",
    category: "65f1a2b3c4d5e6f7a8b9c0d1",
    shortDescription: "Slim LED panel light for residential and office spaces.",
    description:
      "Detailed technical overview for slim LED panel light with aluminum housing and constant current driver.",
    wattage: 18,
    images: [{ url: "/images/category-led-panel-lights.jpg", alt: "Test Panel" }],
    specifications: [{ label: "Voltage", value: "AC 220-240V" }],
    variants: [{ name: "18W Daylight", wattage: 18, colorTemp: "6500K" }],
  });
  assert.equal(validProduct.success, true);
});

test("checkRateLimit blocks requests exceeding window threshold", () => {
  const key = `test-limit-${Date.now()}`;
  const r1 = rateLimit.checkRateLimit(key, 2, 60_000);
  const r2 = rateLimit.checkRateLimit(key, 2, 60_000);
  const r3 = rateLimit.checkRateLimit(key, 2, 60_000);

  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSeconds >= 1);
});

test("admin JWT signAdminToken and verifyAdminToken round-trip and reject tampering", async () => {
  const token = await auth.signAdminToken({
    userId: "65f1a2b3c4d5e6f7a8b9c0d1",
    name: "Admin User",
    email: "admin@parkhiled.com",
    role: "superadmin",
  });

  const verified = await auth.verifyAdminToken(token);
  assert.deepEqual(verified, {
    userId: "65f1a2b3c4d5e6f7a8b9c0d1",
    name: "Admin User",
    email: "admin@parkhiled.com",
    role: "superadmin",
  });

  const tampered = await auth.verifyAdminToken(`${token}tampered`);
  assert.equal(tampered, null);
  assert.equal(auth.canManageAdminDeletions("superadmin"), true);
  assert.equal(auth.canManageAdminDeletions("editor"), false);
});

test("serializers flatten Mongo documents into plain JSON-safe DTOs", () => {
  const dto = serializers.serializeProduct({
    _id: { toString: () => "prod-1" },
    name: "Parkhi 20W Batten",
    slug: "parkhi-20w-batten",
    category: {
      _id: { toString: () => "cat-1" },
      name: "LED Tubelights",
      slug: "led-tubelights",
      description: "Linear lighting",
      image: "/images/category-led-tubelights.jpg",
    },
    shortDescription: "20W linear LED batten",
    description: "Full description",
    wattage: 20,
    images: [{ url: "/images/category-led-tubelights.jpg", alt: "Batten" }],
    featured: true,
    active: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  });

  assert.equal(dto.id, "prod-1");
  assert.equal(dto.categoryName, "LED Tubelights");
  assert.equal(dto.categorySlug, "led-tubelights");
  assert.equal(dto.createdAt, "2026-01-01T00:00:00.000Z");
  assert.equal(cloudinary.isCloudinaryConfigured(), false);
});
