"use client";

import { Modal } from "@/components/ui/Modal";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import type { EnquiryType } from "@/types";

interface EnquiryModalProps {
  open: boolean;
  onClose: () => void;
  productId?: string;
  productName?: string;
  defaultEnquiryType?: EnquiryType;
  defaultMessage?: string;
}

export function EnquiryModal({
  open,
  onClose,
  productId,
  productName,
  defaultEnquiryType = "Product Enquiry",
  defaultMessage = "",
}: EnquiryModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={productName ? `Enquire: ${productName}` : "Request a Product Quote"}
      subtitle="Share your requirements and our team will get back with specifications, pricing, and availability."
    >
      <EnquiryForm
        compact
        defaultEnquiryType={defaultEnquiryType}
        relatedProductId={productId}
        relatedProductName={productName}
        defaultMessage={defaultMessage}
      />
    </Modal>
  );
}
