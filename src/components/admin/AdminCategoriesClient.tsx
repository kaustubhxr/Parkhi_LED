"use client";

import { useState } from "react";
import Image from "next/image";
import type { CategoryDTO } from "@/types";
import { slugify } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  UploadIcon,
  AlertCircleIcon,
} from "@/components/ui/Icons";

interface AdminCategoriesClientProps {
  initialCategories: CategoryDTO[];
  canDelete: boolean;
}

export function AdminCategoriesClient({
  initialCategories,
  canDelete,
}: AdminCategoriesClientProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDTO | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugLocked, setSlugLocked] = useState(false);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/category-led-panel-lights.jpg");
  const [imagePublicId, setImagePublicId] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [active, setActive] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugLocked(false);
    setDescription("");
    setImage("/images/category-led-panel-lights.jpg");
    setImagePublicId("");
    setSortOrder(String(categories.length + 1));
    setActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (cat: CategoryDTO) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugLocked(true);
    setDescription(cat.description);
    setImage(cat.image);
    setImagePublicId(cat.imagePublicId || "");
    setSortOrder(String(cat.sortOrder));
    setActive(cat.active);
    setError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "categories");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setImage(data.url);
      setImagePublicId(data.publicId || "");
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const endpoint = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          image,
          imagePublicId: imagePublicId || undefined,
          sortOrder: Number(sortOrder) || 0,
          active,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to save category.");
        return;
      }

      if (editing) {
        setCategories((prev) =>
          prev
            .map((c) => (c.id === editing.id ? data.category : c))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
      } else {
        setCategories((prev) =>
          [...prev, data.category].sort((a, b) => a.sortOrder - b.sortOrder)
        );
      }

      setModalOpen(false);
    } catch {
      setError("Network error saving category.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: CategoryDTO) => {
    setPageError(null);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !cat.active }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPageError(data.error || "Failed to update category status.");
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? data.category : c))
      );
    } catch {
      setPageError("Network error updating category.");
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    setPageError(null);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setPageError(data.error || "Unable to delete category.");
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch {
      setPageError("Network error deleting category.");
    }
  };

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Category Management</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Organize Parkhi LED lighting product groups and storefront display order.
          </p>
        </div>
        <Button type="button" variant="amber" size="md" onClick={openCreateModal}>
          <PlusIcon className="w-4 h-4" />
          Add Category
        </Button>
      </div>

      {pageError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{pageError}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col overflow-hidden rounded-lg border border-border bg-white"
          >
            <div className="relative aspect-4/3 w-full bg-surface-subtle">
              <Image
                src={cat.image || "/images/category-led-panel-lights.jpg"}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-navy">{cat.name}</h2>
                  <p className="font-mono text-xs text-ink-subtle">/{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(cat)}
                  className="cursor-pointer"
                >
                  <Badge tone={cat.active ? "green" : "neutral"}>
                    {cat.active ? "Active" : "Hidden"}
                  </Badge>
                </button>
              </div>

              <p className="text-sm text-ink-muted line-clamp-2 flex-1">
                {cat.description}
              </p>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-ink-subtle">
                <span>
                  Order: <strong className="text-navy">{cat.sortOrder}</strong> ·{" "}
                  <strong className="text-navy">{cat.productCount ?? 0}</strong> products
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="rounded p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-navy cursor-pointer"
                  >
                    <EditIcon className="w-4 h-4" />
                  </button>
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {categories.length === 0 ? (
        <div className="rounded-lg border border-border bg-white p-10 text-center text-sm text-ink-muted">
          No categories found. Click &ldquo;Add Category&rdquo; or run{" "}
          <code className="font-mono text-xs">npm run seed</code> to create initial categories.
        </div>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Category: ${editing.name}` : "Add New Category"}
        subtitle="Configure category display details and storefront slug."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-medium text-navy mb-1.5">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugLocked) setSlug(slugify(e.target.value));
              }}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setSlug(slugify(e.target.value));
                }}
                className={`${inputClass} font-mono text-xs`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                min="0"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-navy mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-navy">
                Category Image URL *
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-navy hover:text-amber-dark cursor-pointer">
                <UploadIcon className="w-3.5 h-3.5" />
                {uploading ? "Uploading..." : "Upload to Cloudinary"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="text"
              required
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-border text-navy"
            />
            <span className="text-sm text-navy">Active on storefront</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Category" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
