"use client";

import { useMemo, useState } from "react";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/company";
import type { EnquiryDTO, EnquiryStatus } from "@/types";
import { buildWhatsAppUrl, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  SearchIcon,
  PhoneIcon,
  MailIcon,
  WhatsAppIcon,
  TrashIcon,
  AlertCircleIcon,
} from "@/components/ui/Icons";

interface AdminEnquiriesClientProps {
  initialEnquiries: EnquiryDTO[];
  initialStatusFilter?: string;
  canDelete: boolean;
}

function getStatusTone(status: EnquiryStatus) {
  switch (status) {
    case "New":
      return "amber" as const;
    case "Contacted":
      return "blue" as const;
    case "Quoted":
      return "navy" as const;
    case "Resolved":
      return "green" as const;
    default:
      return "neutral" as const;
  }
}

export function AdminEnquiriesClient({
  initialEnquiries,
  initialStatusFilter = "All",
  canDelete,
}: AdminEnquiriesClientProps) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnquiryDTO | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>("New");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (typeFilter !== "All" && item.enquiryType !== typeFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.company || "").toLowerCase().includes(q) ||
        (item.relatedProductName || "").toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, typeFilter, search]);

  const openInspector = (item: EnquiryDTO) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.adminNotes || "");
    setError(null);
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          adminNotes: editNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update enquiry.");
        return;
      }

      setEnquiries((prev) =>
        prev.map((item) => (item.id === selected.id ? data.enquiry : item))
      );
      setSelected(data.enquiry);
    } catch {
      setError("Network error updating enquiry.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (id: string, status: EnquiryStatus) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update status.");
        return;
      }
      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? data.enquiry : item))
      );
    } catch {
      setError("Network error updating status.");
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete enquiry.");
        return;
      }
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch {
      setError("Network error deleting enquiry.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Enquiry Management</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Review customer, bulk order, dealership, and distribution enquiries and
          track follow-up status.
        </p>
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
            placeholder="Search by customer, phone, email, company, or product..."
            className="w-full rounded-md border border-border bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by enquiry type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
          >
            <option value="All">All Enquiry Types</option>
            {ENQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-white overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase text-ink-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Type &amp; Product</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-muted/50 align-top">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">{item.fullName}</p>
                      {item.company ? (
                        <p className="text-xs text-ink-muted">{item.company}</p>
                      ) : null}
                      <p className="text-xs text-ink-subtle font-mono">{item.phone}</p>
                      <p className="text-xs text-ink-subtle">{item.email}</p>
                    </td>
                    <td className="px-4 py-3.5 space-y-1">
                      <Badge tone="navy">{item.enquiryType}</Badge>
                      {item.relatedProductName ? (
                        <p className="text-xs font-medium text-ink-muted max-w-[180px] truncate">
                          {item.relatedProductName}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs text-ink-muted line-clamp-2 max-w-[260px]">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Update status for ${item.fullName}`}
                        value={item.status}
                        onChange={(e) =>
                          handleQuickStatus(item.id, e.target.value as EnquiryStatus)
                        }
                        className="rounded border border-border bg-white px-2 py-1 text-xs font-medium text-navy focus:border-navy focus:outline-none"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-subtle whitespace-nowrap">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openInspector(item)}
                        >
                          Inspect
                        </Button>
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Delete enquiry from ${item.fullName}`}
                            className="rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-ink-muted">
            No enquiries match the selected filters.
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Enquiry: ${selected.fullName}` : "Enquiry Details"}
        subtitle={
          selected
            ? `${selected.enquiryType} · Received ${formatDateTime(selected.createdAt)}`
            : undefined
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone={getStatusTone(selected.status)}>{selected.status}</Badge>
              {selected.relatedProductName ? (
                <span className="text-xs font-medium text-navy bg-navy-soft px-2.5 py-1 rounded">
                  Product: {selected.relatedProductName}
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-md border border-border bg-surface-muted p-4 text-sm">
              <div>
                <p className="text-xs text-ink-subtle">Phone</p>
                <a
                  href={`tel:${selected.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-medium text-navy hover:text-amber-dark"
                >
                  <PhoneIcon className="w-3.5 h-3.5" />
                  {selected.phone}
                </a>
              </div>
              <div>
                <p className="text-xs text-ink-subtle">Email</p>
                <a
                  href={`mailto:${selected.email}`}
                  className="inline-flex items-center gap-1.5 font-medium text-navy hover:text-amber-dark break-all"
                >
                  <MailIcon className="w-3.5 h-3.5" />
                  {selected.email}
                </a>
              </div>
              {selected.company ? (
                <div>
                  <p className="text-xs text-ink-subtle">Business / Company</p>
                  <p className="font-medium text-navy">{selected.company}</p>
                </div>
              ) : null}
              {selected.city ? (
                <div>
                  <p className="text-xs text-ink-subtle">City / Region</p>
                  <p className="font-medium text-navy">{selected.city}</p>
                </div>
              ) : null}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle mb-1.5">
                Customer Message
              </p>
              <div className="rounded-md border border-border bg-white p-4 text-sm text-ink leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4 border-t border-border pt-4">
              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className="w-full rounded-md border border-border bg-white px-3.5 py-2 text-sm text-navy focus:border-navy focus:outline-none"
                >
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-navy mb-1.5">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record quotation details, call summary, or follow-up dates..."
                  className="w-full rounded-md border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <LinkButton
                  href={buildWhatsAppUrl(
                    `Hello ${selected.fullName}, thank you for contacting Parkhi LED regarding your ${selected.enquiryType}.`
                  )}
                  target="_blank"
                  variant="secondary"
                  size="sm"
                  className="border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Reply via WhatsApp
                </LinkButton>

                <Button type="submit" variant="primary" size="sm" disabled={saving}>
                  {saving ? "Saving..." : "Save Update"}
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
