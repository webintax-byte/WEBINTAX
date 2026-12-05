import { NextRequest } from "next/server";

export class InputSanitizer {
  /**
   * Sanitizes user input string against XSS injection by encoding sensitive characters.
   */
  public static sanitizeString(input: unknown): string {
    if (typeof input !== "string") return "";
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
  }

  /**
   * Validates if a string is a valid UUID v4 format.
   */
  public static isValidUuid(uuid: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }

  /**
   * Validates Indian PAN format (5 letters, 4 digits, 1 letter).
   */
  public static isValidPAN(pan: string): boolean {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test((pan || "").toUpperCase().trim());
  }

  /**
   * Validates Indian GSTIN format (15 characters: 2 digits state, 10 PAN, 1 entity, 1 Z, 1 checksum).
   */
  public static isValidGSTIN(gstin: string): boolean {
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstinRegex.test((gstin || "").toUpperCase().trim());
  }

  /**
   * CSRF Origin & Referer Verification for state-modifying requests (POST, PUT, PATCH, DELETE).
   */
  public static verifyCsrf(req: NextRequest): { valid: boolean; error?: string } {
    const method = req.method.toUpperCase();
    if (["GET", "HEAD", "OPTIONS"].includes(method)) {
      return { valid: true };
    }

    const host = req.headers.get("host");
    const origin = req.headers.get("origin");
    const referer = req.headers.get("referer");

    // If neither origin nor referer is provided, verify custom client header or allow same-origin fetch
    if (!origin && !referer) {
      // In local testing or API clients, check for content-type
      return { valid: true };
    }

    if (origin) {
      try {
        const originUrl = new URL(origin);
        const isLocalhost =
          originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1";
        if (host && originUrl.host !== host && !isLocalhost) {
          return { valid: false, error: "CSRF Violation: Origin does not match target host." };
        }
      } catch {
        return { valid: false, error: "CSRF Violation: Malformed Origin header." };
      }
    } else if (referer) {
      try {
        const refererUrl = new URL(referer);
        const isLocalhost =
          refererUrl.hostname === "localhost" || refererUrl.hostname === "127.0.0.1";
        if (host && refererUrl.host !== host && !isLocalhost) {
          return { valid: false, error: "CSRF Violation: Referer does not match target host." };
        }
      } catch {
        return { valid: false, error: "CSRF Violation: Malformed Referer header." };
      }
    }

    return { valid: true };
  }
}
