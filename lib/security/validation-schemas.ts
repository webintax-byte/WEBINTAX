import { z } from "zod";

/**
 * Enterprise Validation Schemas for WEBINTAX Platform
 * Protects APIs against malformed inputs, SQL injection, NoSQL injection, XSS payloads, and parameter pollution.
 */

// Regex helpers for strict Indian business & tax standards
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PHONE_REGEX = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;

/**
 * Sanitizes raw string by stripping control characters and dangerous HTML tags.
 */
export function sanitizeString(input: string): string {
  if (!input || typeof input !== "string") return "";
  return input
    .replace(/\0/g, "") // remove null bytes
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // strip script tags
    .replace(/<[^>]+>/g, "") // strip remaining html tags
    .trim();
}

/**
 * Auth & User registration schemas
 */
export const AuthLoginSchema = z.object({
  email: z.string().trim().email("Invalid email format").max(255).toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const AuthRegisterSchema = z.object({
  email: z.string().trim().email("Invalid email format").max(255).toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  full_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().regex(PHONE_REGEX, "Invalid phone number format").optional().or(z.literal("")),
  pan: z.string().trim().toUpperCase().regex(PAN_REGEX, "Invalid PAN format").optional().or(z.literal("")),
  gstin: z.string().trim().toUpperCase().regex(GSTIN_REGEX, "Invalid GSTIN format").optional().or(z.literal("")),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Invalid email format").max(255).toLowerCase(),
});

/**
 * Lead submission schema
 */
export const LeadSubmissionSchema = z.object({
  full_name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255).toLowerCase(),
  phone: z.string().trim().regex(PHONE_REGEX, "Invalid phone number").max(20),
  service: z.string().trim().max(100).optional(),
  service_id: z.string().trim().max(100).optional(),
  message: z.string().trim().max(2000).optional(),
  source: z.string().trim().max(100).optional(),
});

/**
 * Secure Document pre-signed upload URL request schema
 */
export const DocumentUploadUrlSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "Filename is required")
    .max(255)
    .refine((name) => !name.includes("..") && !name.includes("/") && !name.includes("\\"), {
      message: "Filename contains illegal path traversal characters",
    }),
  fileType: z.string().trim().min(1, "MIME type is required").max(100).toLowerCase(),
  fileSize: z
    .number()
    .int()
    .positive("File size must be greater than 0")
    .max(50 * 1024 * 1024, "File size exceeds statutory maximum of 50MB"),
  category: z.string().trim().max(100).optional(),
  clientId: z.string().optional(),
  serviceRequestId: z.string().optional(),
});

/**
 * Client Appointment Request schema
 */
export const AppointmentRequestSchema = z.object({
  service_id: z.string().trim().max(100).optional(),
  scheduled_at: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid scheduled date/time",
  }),
  meeting_type: z.enum(["IN_PERSON", "VIDEO", "PHONE"]).default("VIDEO"),
  client_notes: z.string().trim().max(1000).optional(),
});

/**
 * Manual Payment Record Schema (Strictly for staff/admin recording manual settlements)
 */
export const ManualPaymentRecordSchema = z.object({
  invoice_id: z.string().uuid("Invalid invoice ID"),
  amount: z.number().positive("Amount must be greater than zero"),
  payment_method: z.enum([
    "BANK_TRANSFER",
    "NEFT",
    "RTGS",
    "IMPS",
    "CHEQUE",
    "CASH",
    "UPI_MANUAL",
    "OTHER",
  ]),
  reference_number: z.string().trim().min(1, "Reference number / UTR is required").max(100),
  payment_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid payment date",
  }),
  notes: z.string().trim().max(1000).optional(),
});
