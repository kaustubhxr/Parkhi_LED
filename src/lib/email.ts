import { Resend } from "resend";
import nodemailer from "nodemailer";
import type { EnquiryType } from "@/types";

interface EnquiryNotificationPayload {
  enquiryId: string;
  fullName: string;
  phone: string;
  email: string;
  company?: string;
  city?: string;
  enquiryType: EnquiryType;
  message: string;
  relatedProductName?: string;
  createdAt: Date;
}

export interface EmailDispatchResult {
  sent: boolean;
  provider: "resend" | "smtp" | "none";
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailContent(payload: EnquiryNotificationPayload) {
  const subject = `[Parkhi LED] New ${payload.enquiryType} from ${payload.fullName}`;

  const textLines = [
    "New enquiry received on the Parkhi LED website:",
    "",
    `Enquiry Type: ${payload.enquiryType}`,
    `Full Name: ${payload.fullName}`,
    `Phone: ${payload.phone}`,
    `Email: ${payload.email}`,
    payload.company ? `Company: ${payload.company}` : null,
    payload.city ? `City / Region: ${payload.city}` : null,
    payload.relatedProductName
      ? `Related Product: ${payload.relatedProductName}`
      : null,
    `Submitted At: ${payload.createdAt.toISOString()}`,
    `Reference ID: ${payload.enquiryId}`,
    "",
    "Message:",
    payload.message,
  ].filter(Boolean);

  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">
      <div style="background-color: #0e223b; color: #ffffff; padding: 18px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #f7a012; font-weight: bold;">Parkhi LED Notification</p>
        <h2 style="margin: 6px 0 0; font-size: 18px;">New ${escapeHtml(payload.enquiryType)}</h2>
      </div>
      <div style="padding: 20px 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #475569; width: 150px;">Full Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(payload.fullName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #475569;">Phone</td><td style="padding: 6px 0;">${escapeHtml(payload.phone)}</td></tr>
          <tr><td style="padding: 6px 0; color: #475569;">Email</td><td style="padding: 6px 0;">${escapeHtml(payload.email)}</td></tr>
          ${payload.company ? `<tr><td style="padding: 6px 0; color: #475569;">Company</td><td style="padding: 6px 0;">${escapeHtml(payload.company)}</td></tr>` : ""}
          ${payload.city ? `<tr><td style="padding: 6px 0; color: #475569;">City / Location</td><td style="padding: 6px 0;">${escapeHtml(payload.city)}</td></tr>` : ""}
          ${payload.relatedProductName ? `<tr><td style="padding: 6px 0; color: #475569;">Related Product</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(payload.relatedProductName)}</td></tr>` : ""}
        </table>
        <div style="margin-top: 16px; padding: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px;">
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #0e223b; text-transform: uppercase;">Message</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
        </div>
      </div>
    </div>
  `;

  return {
    subject,
    text: textLines.join("\n"),
    html,
  };
}

export async function sendEnquiryNotification(
  payload: EnquiryNotificationPayload
): Promise<EmailDispatchResult> {
  const toEmail =
    process.env.ENQUIRY_NOTIFICATION_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_COMPANY_EMAIL?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "Parkhi LED <no-reply@parkhiled.com>";

  if (!toEmail) {
    return {
      sent: false,
      provider: "none",
      reason: "ENQUIRY_NOTIFICATION_EMAIL not configured",
    };
  }

  const { subject, text, html } = buildEmailContent(payload);

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const result = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        replyTo: payload.email,
        subject,
        text,
        html,
      });
      if (result.error) {
        console.error("Resend email error:", result.error);
        return { sent: false, provider: "resend", reason: result.error.message };
      }
      return { sent: true, provider: "resend" };
    } catch (error) {
      console.error("Resend delivery failed:", error);
      return {
        sent: false,
        provider: "resend",
        reason: error instanceof Error ? error.message : "Unknown Resend error",
      };
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  if (smtpHost) {
    try {
      const port = Number.parseInt(process.env.SMTP_PORT || "587", 10) || 587;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: process.env.SMTP_SECURE === "true" || port === 465,
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
              }
            : undefined,
      });

      await transporter.sendMail({
        from: fromEmail,
        to: toEmail,
        replyTo: payload.email,
        subject,
        text,
        html,
      });
      return { sent: true, provider: "smtp" };
    } catch (error) {
      console.error("SMTP delivery failed:", error);
      return {
        sent: false,
        provider: "smtp",
        reason: error instanceof Error ? error.message : "Unknown SMTP error",
      };
    }
  }

  return {
    sent: false,
    provider: "none",
    reason: "No email provider configured (set RESEND_API_KEY or SMTP_HOST)",
  };
}
