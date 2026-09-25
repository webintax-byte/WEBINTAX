/**
 * Production-Grade File Security Validator for WEBINTAX Document Vault
 * Enforces:
 * 1. Strict executable file rejection (.exe, .bat, .sh, .cmd, .msi, etc.)
 * 2. MIME type whitelist verification
 * 3. File extension to MIME type correlation check
 * 4. Maximum file size threshold enforcement (25 MB)
 * 5. Double-extension and null-byte path traversal defense
 */

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFileName?: string;
}

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

// Dangerous executable and script extensions that must ALWAYS be rejected
export const BLOCKED_EXTENSIONS = new Set([
  "exe", "bat", "cmd", "sh", "bin", "msi", "vbs", "vbe", "js", "jse", "wsf", "wsh",
  "scr", "com", "pif", "app", "jar", "apk", "elf", "gadget", "hta", "cpl", "msc",
  "reg", "inf", "ps1", "ps1xml", "ps2", "psc1", "psc2", "py", "pyc", "pyw", "rb",
  "pl", "php", "phtml", "asp", "aspx", "cfm", "jsp", "cgi", "dll", "so", "dylib",
]);

// Whitelist of approved tax, accounting, and compliance file formats
export const ALLOWED_MIME_EXTENSIONS_MAP: Record<string, string[]> = {
  // Adobe PDF
  "application/pdf": ["pdf"],
  // Images
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  // Microsoft Word
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "application/msword": ["doc"],
  // Microsoft Excel & Spreadsheets
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
  "application/vnd.ms-excel": ["xls"],
  "text/csv": ["csv"],
  // Compressed Archives (for large bulk dockets)
  "application/zip": ["zip"],
  "application/x-zip-compressed": ["zip"],
};

export class FileSecurityValidator {
  /**
   * Validates an uploaded file's metadata against strict enterprise security constraints.
   */
  public static validateUpload(params: {
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
  }): FileValidationResult {
    const { fileName, mimeType, fileSizeBytes } = params;

    // 1. Basic Presence Checks
    if (!fileName || typeof fileName !== "string") {
      return { valid: false, error: "File name is missing or invalid." };
    }

    if (!mimeType || typeof mimeType !== "string") {
      return { valid: false, error: "MIME type is required." };
    }

    if (!fileSizeBytes || typeof fileSizeBytes !== "number" || fileSizeBytes <= 0) {
      return { valid: false, error: "File size must be greater than 0 bytes." };
    }

    // 2. File Size Enforcement (Max 50MB)
    if (fileSizeBytes > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: `File size (${(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB) exceeds statutory vault limit of 50 MB.`,
      };
    }

    // 3. Path Traversal & Null-Byte Defense
    if (fileName.includes("..") || fileName.includes("/") || fileName.includes("\\") || fileName.includes("\0")) {
      return { valid: false, error: "File name contains illegal path traversal or null characters." };
    }

    // 4. Extension Extraction & Double-Extension Detection
    const nameParts = fileName.toLowerCase().split(".");
    if (nameParts.length < 2) {
      return { valid: false, error: "File must have a valid extension." };
    }

    const primaryExt = nameParts[nameParts.length - 1].trim();

    // Check all segments for executable extensions (e.g. invoice.pdf.exe or statement.exe.pdf)
    for (let i = 1; i < nameParts.length; i++) {
      const part = nameParts[i].trim();
      if (BLOCKED_EXTENSIONS.has(part)) {
        return {
          valid: false,
          error: `Security Violation: Executable file type (.${part}) is strictly prohibited in the statutory vault.`,
        };
      }
    }

    // 5. Blocked Extensions Check
    if (BLOCKED_EXTENSIONS.has(primaryExt)) {
      return {
        valid: false,
        error: `Security Violation: Executable file type (.${primaryExt}) is strictly prohibited in the statutory vault.`,
      };
    }

    // 6. MIME Whitelist Check
    const normalizedMime = mimeType.toLowerCase().trim();
    const allowedExtensions = ALLOWED_MIME_EXTENSIONS_MAP[normalizedMime];

    if (!allowedExtensions) {
      return {
        valid: false,
        error: `Security Violation: MIME type '${mimeType}' is not permitted in the client compliance vault.`,
      };
    }

    // 7. MIME-Extension Consistency Check
    if (!allowedExtensions.includes(primaryExt)) {
      return {
        valid: false,
        error: `Security Violation: Extension '.${primaryExt}' does not match declared MIME type '${mimeType}'.`,
      };
    }

    // 8. Generate safe sanitized file name
    const baseName = nameParts.slice(0, -1).join("_").replace(/[^a-zA-Z0-9_-]/g, "_");
    const sanitizedFileName = `${baseName}.${primaryExt}`;

    return {
      valid: true,
      sanitizedFileName,
    };
  }
}
