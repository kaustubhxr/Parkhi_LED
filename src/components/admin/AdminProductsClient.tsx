"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CategoryDTO, ProductDTO } from "@/types";
import { formatWattageDisplay } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PlusIcon,
  SearchIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
  AlertCircleIcon,
} from "@/components/ui/Icons";

interface AdminProductsClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  canDelete: boolean;
}

export function AdminProductsClient({
  initialProducts,
  categories,
  canDelete,
}: AdminProductsClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catId = typeof p.category === "string" ? p.category : p.category.id;
      if (categoryFilter !== "all" && catId !== categoryFilter) return false;
      if (visibilityFilter === "active" && !p.active) return false;
      if (visibilityFilter === "inactive" && p.active) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.categoryName || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, visibilityFilter]);

  const toggleField = async (
    product: ProductDTO,
    field: "active" | "featured"
  ) => {
    setBusyId(product.id);
    setError(null);
    const nextValue = !product[field];

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update product.");
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: nextValue } : p))
      );
    } catch {
      setError("Network error updating product.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete product.");
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      setError("Network error deleting product.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Product Management</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Add, edit, feature, or hide Parkhi LED products across your storefront.
          </p>
        </div>
        <LinkButton href="/admin/products/new" variant="amber" size="md">
          <PlusIcon className="w-4 h-4" />
          Add New Product
        </LinkButton>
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 rounded-lg border border-border bg-white p-4">
        <div className="relative sm:col-span-6">
          <SearchIcon className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or slug..."
            className="w-full rounded-md border border-border bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by visibility"
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Hidden / Inactive</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-white overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase text-ink-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Wattage</th>
                  <th className="px-4 py-3 font-medium">Visibility</th>
                  <th className="px-4 py-3 font-medium">Featured</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((product) => {
                  const thumb =
                    product.images[0]?.url || "/images/category-led-panel-lights.jpg";
                  const isBusy = busyId === product.id;

                  return (
                    <tr key={product.id} className="hover:bg-surface-muted/50">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded border border-border bg-surface-subtle">
                            <Image
                              src={thumb}
                              alt={product.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-navy truncate max-w-[240px]">
                              {product.name}
                            </p>
                            <p className="font-mono text-xs text-ink-subtle truncate max-w-[240px]">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        {product.categoryName || "—"}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-navy">
                        {formatWattageDisplay(
                          product.wattage,
                          product.wattageLabel,
                          product.variants
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleField(product, "active")}
                          className="cursor-pointer disabled:opacity-50"
                        >
                          <Badge tone={product.active ? "green" : "neutral"}>
                            {product.active ? "Active" : "Hidden"}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleField(product, "featured")}
                          className="cursor-pointer disabled:opacity-50"
                        >
                          <Badge tone={product.featured ? "amber" : "neutral"}>
                            {product.featured ? "Featured" : "Standard"}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {product.active ? (
                            <Link
                              href={`/products/${product.slug}`}
                              target="_blank"
                              aria-label={`View ${product.name} on website`}
                              className="rounded p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-navy"
                            >
                              <ExternalLinkIcon className="w-4 h-4" />
                            </Link>
                          ) : null}
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            aria-label={`Edit ${product.name}`}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-navy"
                          >
                            <EditIcon className="w-4 h-4" />
                          </Link>
                          {canDelete ? (
                            <button
                              type="button"
                              aria-label={`Delete ${product.name}`}
                              onClick={() => setDeleteTarget(product)}
                              className="rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-ink-muted">
            No products found matching your current filter.
          </div>
        )}
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        subtitle="This action permanently removes the product from MongoDB."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            Are you sure you want to delete{" "}
            <strong className="text-navy">{deleteTarget?.name}</strong>? You can also
            mark it as Hidden instead if you want to preserve enquiry links.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === deleteTarget?.id}
              onClick={confirmDelete}
            >
              {busyId === deleteTarget?.id ? "Deleting..." : "Confirm Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
