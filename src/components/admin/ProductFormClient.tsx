"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  CategoryDTO,
  ProductDTO,
  ProductImage,
  ProductSpecification,
  ProductVariant,
} from "@/types";
import { slugify } from "@/lib/utils";
import { Button, LinkButton } from "@/components/ui/Button";
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
  AlertCircleIcon,
  CheckCircleIcon,
} from "@/components/ui/Icons";

interface ProductFormClientProps {
  categories: CategoryDTO[];
  initialProduct?: ProductDTO | null;
}

const COMMON_CCTS = [
  "3000K Warm White",
  "4000K Neutral White",
  "6500K Cool Daylight",
];

export function ProductFormClient({
  categories,
  initialProduct,
}: ProductFormClientProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const initialCategoryId = initialProduct
    ? typeof initialProduct.category === "string"
      ? initialProduct.category
      : initialProduct.category.id
    : categories[0]?.id || "";

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);
  const [category, setCategory] = useState(initialCategoryId);
  const [wattage, setWattage] = useState(
    initialProduct?.wattage ? String(initialProduct.wattage) : "18"
  );
  const [wattageLabel, setWattageLabel] = useState(
    initialProduct?.wattageLabel || ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [warranty, setWarranty] = useState(
    initialProduct?.warranty || "2 Years Manufacturer Warranty"
  );
  const [colorTemperatures, setColorTemperatures] = useState<string[]>(
    initialProduct?.colorTemperatures || ["6500K Cool Daylight"]
  );
  const [applicationsInput, setApplicationsInput] = useState(
    initialProduct?.applications?.join(", ") || ""
  );

  const [images, setImages] = useState<ProductImage[]>(
    initialProduct?.images?.length
      ? initialProduct.images
      : []
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [manualImageAlt, setManualImageAlt] = useState("");

  const [specifications, setSpecifications] = useState<ProductSpecification[]>(
    initialProduct?.specifications?.length
      ? initialProduct.specifications
      : [
          { label: "Input Voltage", value: "AC 220–240V, 50Hz" },
          { label: "Color Rendering Index (CRI)", value: "> 80" },
        ]
  );

  const [variants, setVariants] = useState<ProductVariant[]>(
    initialProduct?.variants || []
  );

  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [active, setActive] = useState(initialProduct?.active ?? true);

  const [metaTitle, setMetaTitle] = useState(initialProduct?.seo?.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(
    initialProduct?.seo?.metaDescription || ""
  );
  const [keywordsInput, setKeywordsInput] = useState(
    initialProduct?.seo?.keywords?.join(", ") || ""
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugify(value));
    }
  };

  const toggleCct = (cct: string) => {
    setColorTemperatures((prev) =>
      prev.includes(cct) ? prev.filter((item) => item !== cct) : [...prev, cct]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
        return;
      }

      setImages((prev) => [
        ...prev,
        {
          url: data.url,
          publicId: data.publicId,
          alt: name || file.name.replace(/\.[^.]+$/, ""),
        },
      ]);
    } catch {
      setError("Network error uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addManualImage = () => {
    const url = manualImageUrl.trim();
    if (!url) return;
    setImages((prev) => [
      ...prev,
      {
        url,
        alt: manualImageAlt.trim() || name || "Parkhi LED product",
      },
    ]);
    setManualImageUrl("");
    setManualImageAlt("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (images.length === 0) {
      setError("Please upload or add at least one product image.");
      return;
    }

    const payload = {
      name,
      slug,
      category,
      shortDescription,
      description,
      wattage: Number(wattage),
      wattageLabel: wattageLabel || undefined,
      colorTemperatures,
      applications: applicationsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      images,
      specifications: specifications.filter(
        (s) => s.label.trim() && s.value.trim()
      ),
      variants: variants
        .filter((v) => v.name.trim() && Number(v.wattage) > 0)
        .map((v) => ({
          ...v,
          wattage: Number(v.wattage),
        })),
      warranty: warranty || undefined,
      featured,
      active,
      seo: {
        metaTitle: metaTitle || undefined,
        metaDescription: metaDescription || undefined,
        keywords: keywordsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };

    setSaving(true);
    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to save product.");
        return;
      }

      setSuccess(
        isEditing ? "Product updated successfully." : "Product created successfully."
      );
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error saving product.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-navy"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            Back to Products
          </Link>
          <h1 className="text-2xl font-semibold text-navy">
            {isEditing ? `Edit: ${initialProduct?.name}` : "Add New Product"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <LinkButton href="/admin/products" variant="secondary" size="sm">
            Cancel
          </LinkButton>
          <Button type="submit" variant="primary" size="md" disabled={saving}>
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Product"}
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div className="flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-navy border-b border-border pb-3">
              Basic Product Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Parkhi SlimGrid 18W LED Panel Light"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="parkhi-slimgrid-18w-panel"
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Category *
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Base Wattage (Watts) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={wattage}
                  onChange={(e) => setWattage(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Wattage Range Display Label
                </label>
                <input
                  type="text"
                  value={wattageLabel}
                  onChange={(e) => setWattageLabel(e.target.value)}
                  placeholder="e.g. 12W – 24W (optional)"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Short Description *
              </label>
              <textarea
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Concise summary displayed on product cards..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Full Product Description *
              </label>
              <textarea
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed luminaire overview, optics, thermal construction, and applications..."
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Warranty Information
                </label>
                <input
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="e.g. 2 Years Manufacturer Warranty"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Applications (comma-separated)
                </label>
                <input
                  type="text"
                  value={applicationsInput}
                  onChange={(e) => setApplicationsInput(e.target.value)}
                  placeholder="Offices, Homes, Retail Showrooms"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-navy mb-2">
                Available Color Temperatures
              </span>
              <div className="flex flex-wrap gap-2">
                {COMMON_CCTS.map((cct) => {
                  const selected = colorTemperatures.includes(cct);
                  return (
                    <button
                      key={cct}
                      type="button"
                      onClick={() => toggleCct(cct)}
                      className={`rounded border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        selected
                          ? "border-navy bg-navy text-white"
                          : "border-border bg-white text-ink-muted hover:border-navy/40"
                      }`}
                    >
                      {cct}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-navy">Product Images *</h2>
                <p className="text-xs text-ink-muted">
                  Upload images to Cloudinary or link existing studio assets.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 rounded-md bg-navy px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-dark cursor-pointer">
                <UploadIcon className="w-4 h-4" />
                {uploading ? "Uploading..." : "Upload to Cloudinary"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="flex items-center gap-3 rounded-md border border-border p-2.5"
                  >
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded bg-surface-subtle">
                      <Image
                        src={img.url}
                        alt={img.alt || name || "Product image"}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={img.alt}
                        onChange={(e) =>
                          setImages((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, alt: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Image alt text"
                        className="w-full rounded border border-border px-2 py-1 text-xs"
                      />
                      <p className="truncate font-mono text-[11px] text-ink-subtle">
                        {img.url}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove image"
                      className="rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 pt-1">
              <input
                type="text"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste image URL /images/category-led-panel-lights.jpg"
                className={`${inputClass} sm:col-span-6`}
              />
              <input
                type="text"
                value={manualImageAlt}
                onChange={(e) => setManualImageAlt(e.target.value)}
                placeholder="Alt description"
                className={`${inputClass} sm:col-span-4`}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addManualImage}
                className="sm:col-span-2"
              >
                Add URL
              </Button>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-navy">
                Technical Specifications
              </h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setSpecifications((prev) => [...prev, { label: "", value: "" }])
                }
              >
                <PlusIcon className="w-3.5 h-3.5" />
                Add Spec
              </Button>
            </div>

            <div className="space-y-2.5">
              {specifications.map((spec, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) =>
                      setSpecifications((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Label (e.g. Lumen Output)"
                    className={`${inputClass} col-span-5`}
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) =>
                      setSpecifications((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, value: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Value (e.g. 1800 lm)"
                    className={`${inputClass} col-span-6`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove specification"
                    className="col-span-1 flex justify-center rounded p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Variants */}
          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-navy">
                Product Variants
              </h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    {
                      name: "",
                      sku: "",
                      wattage: Number(wattage) || 12,
                      colorTemp: "6500K",
                      dimensions: "",
                    },
                  ])
                }
              >
                <PlusIcon className="w-3.5 h-3.5" />
                Add Variant
              </Button>
            </div>

            {variants.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Optional: add wattage, CCT, or size variants for this product.
              </p>
            ) : (
              <div className="space-y-3">
                {variants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-md border border-border bg-surface-muted p-3 items-center"
                  >
                    <input
                      type="text"
                      value={variant.name}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, name: e.target.value } : v
                          )
                        )
                      }
                      placeholder="Variant Name"
                      className={`${inputClass} sm:col-span-3`}
                    />
                    <input
                      type="text"
                      value={variant.sku || ""}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, sku: e.target.value } : v
                          )
                        )
                      }
                      placeholder="SKU"
                      className={`${inputClass} sm:col-span-2 font-mono text-xs`}
                    />
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={variant.wattage}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx
                              ? { ...v, wattage: Number(e.target.value) }
                              : v
                          )
                        )
                      }
                      placeholder="Watts"
                      className={`${inputClass} sm:col-span-2 font-mono`}
                    />
                    <input
                      type="text"
                      value={variant.colorTemp || ""}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, colorTemp: e.target.value } : v
                          )
                        )
                      }
                      placeholder="CCT (e.g. 6500K)"
                      className={`${inputClass} sm:col-span-2`}
                    />
                    <input
                      type="text"
                      value={variant.dimensions || ""}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, dimensions: e.target.value } : v
                          )
                        )
                      }
                      placeholder="Dimensions"
                      className={`${inputClass} sm:col-span-2`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove variant"
                      className="sm:col-span-1 flex justify-center rounded p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-navy border-b border-border pb-3">
              Visibility &amp; Merchandising
            </h2>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-navy focus:ring-navy"
              />
              <div>
                <span className="block text-sm font-medium text-navy">
                  Active on Storefront
                </span>
                <span className="text-xs text-ink-muted">
                  Visible in product catalogue and search results.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-navy focus:ring-navy"
              />
              <div>
                <span className="block text-sm font-medium text-navy">
                  Featured on Homepage
                </span>
                <span className="text-xs text-ink-muted">
                  Show this luminaire in the Featured Products showcase.
                </span>
              </div>
            </label>
          </div>

          <div className="rounded-lg border border-border bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-navy border-b border-border pb-3">
              SEO Metadata
            </h2>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Meta Title
              </label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Defaults to product name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Defaults to short description"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                placeholder="LED panel light, Parkhi LED, 18W panel"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
