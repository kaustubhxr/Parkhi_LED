"use client";

import { useState } from "react";
import { ENQUIRY_TYPES } from "@/lib/company";
import { enquiryCreateSchema } from "@/lib/validations";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import type { EnquiryType } from "@/types";
import { Button, LinkButton } from "@/components/ui/Button";
import {
  CheckCircleIcon,
  AlertCircleIcon,
  WhatsAppIcon,
  ArrowRightIcon,
} from "@/components/ui/Icons";

interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryType;
  relatedProductId?: string;
  relatedProductName?: string;
  defaultMessage?: string;
  sourcePage?: string;
  onSuccess?: () => void;
  compact?: boolean;
}

type FieldErrors = Partial<
  Record<
    "fullName" | "phone" | "email" | "company" | "city" | "enquiryType" | "message",
    string
  >
>;

export function EnquiryForm({
  defaultEnquiryType = "Product Enquiry",
  relatedProductId,
  relatedProductName,
  defaultMessage = "",
  sourcePage,
  onSuccess,
  compact = false,
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [city, setCity] = useState("");
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(defaultEnquiryType);
  const [message, setMessage] = useState(defaultMessage);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setServerError(null);

    const payload = {
      fullName,
      phone,
      email,
      company: company || undefined,
      city: city || undefined,
      enquiryType,
      message,
      relatedProduct: relatedProductId || undefined,
      relatedProductName: relatedProductName || undefined,
      sourcePage:
        sourcePage || (typeof window !== "undefined" ? window.location.pathname : undefined),
    };

    const parsed = enquiryCreateSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();

      if (!response.ok) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
        }
        setServerError(result.error || "Unable to submit your enquiry. Please try again.");
        return;
      }

      setSubmitted(true);
      onSuccess?.();
    } catch {
      setServerError(
        "Network error while sending your enquiry. Please check your connection or reach us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const whatsappHref = buildWhatsAppUrl(
      `Hello Parkhi LED, I just submitted an enquiry (${enquiryType}${
        relatedProductName ? ` for ${relatedProductName}` : ""
      }). My name is ${fullName}.`
    );

    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircleIcon className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h4 className="text-lg font-semibold text-navy">
            Enquiry Submitted Successfully
          </h4>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Thank you, {fullName}. Our team has received your {enquiryType.toLowerCase()}
            {relatedProductName ? ` for ${relatedProductName}` : ""} and will respond shortly.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <LinkButton
            href={whatsappHref}
            target="_blank"
            variant="secondary"
            size="sm"
            className="border-emerald-300 text-emerald-800 hover:bg-emerald-100"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Follow up on WhatsApp
          </LinkButton>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setPhone("");
              setEmail("");
              setCompany("");
              setCity("");
              setMessage(defaultMessage);
            }}
          >
            Send Another Enquiry
          </Button>
        </div>
      </div>
    );
  }

  const inputClass = (hasError: boolean) =>
    cn(
      "w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:outline-none focus:ring-2",
      hasError
        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
        : "border-border focus:border-navy focus:ring-navy/15"
    );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {relatedProductName ? (
        <div className="rounded-md border border-navy/15 bg-navy-soft px-3.5 py-2.5 text-xs sm:text-sm text-navy">
          Enquiring about: <span className="font-semibold">{relatedProductName}</span>
        </div>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className={cn("grid grid-cols-1 gap-4", !compact && "sm:grid-cols-2")}>
        <div>
          <label htmlFor="enquiry-fullName" className="block text-xs font-medium text-navy mb-1.5">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="enquiry-fullName"
            name="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            aria-invalid={Boolean(errors.fullName)}
            className={inputClass(Boolean(errors.fullName))}
          />
          {errors.fullName ? (
            <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className="block text-xs font-medium text-navy mb-1.5">
            Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            aria-invalid={Boolean(errors.phone)}
            className={inputClass(Boolean(errors.phone))}
          />
          {errors.phone ? (
            <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
          ) : null}
        </div>
      </div>

      <div className={cn("grid grid-cols-1 gap-4", !compact && "sm:grid-cols-2")}>
        <div>
          <label htmlFor="enquiry-email" className="block text-xs font-medium text-navy mb-1.5">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            className={inputClass(Boolean(errors.email))}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="enquiry-type" className="block text-xs font-medium text-navy mb-1.5">
            Enquiry Type <span className="text-red-600">*</span>
          </label>
          <select
            id="enquiry-type"
            name="enquiryType"
            value={enquiryType}
            onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
            aria-invalid={Boolean(errors.enquiryType)}
            className={inputClass(Boolean(errors.enquiryType))}
          >
            {ENQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.enquiryType ? (
            <p className="mt-1 text-xs text-red-600">{errors.enquiryType}</p>
          ) : null}
        </div>
      </div>

      {!compact ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-company" className="block text-xs font-medium text-navy mb-1.5">
              Business / Company Name <span className="text-ink-subtle">(Optional)</span>
            </label>
            <input
              id="enquiry-company"
              name="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Retailer, contractor, or firm name"
              className={inputClass(Boolean(errors.company))}
            />
          </div>
          <div>
            <label htmlFor="enquiry-city" className="block text-xs font-medium text-navy mb-1.5">
              City / State <span className="text-ink-subtle">(Optional)</span>
            </label>
            <input
              id="enquiry-city"
              name="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City or delivery region"
              className={inputClass(Boolean(errors.city))}
            />
          </div>
        </div>
      ) : null}

      <div>
        <label htmlFor="enquiry-message" className="block text-xs font-medium text-navy mb-1.5">
          Message / Requirements <span className="text-red-600">*</span>
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={compact ? 3 : 4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about the products, wattages, quantities, or dealership/distribution region you are enquiring about."
          aria-invalid={Boolean(errors.message)}
          className={inputClass(Boolean(errors.message))}
        />
        {errors.message ? (
          <p className="mt-1 text-xs text-red-600">{errors.message}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button type="submit" variant="primary" size="md" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? "Submitting Enquiry..." : "Submit Enquiry"}
          <ArrowRightIcon className="w-4 h-4" />
        </Button>
        <span className="text-xs text-ink-subtle">
          Direct business response &amp; quotation support
        </span>
      </div>
    </form>
  );
}
