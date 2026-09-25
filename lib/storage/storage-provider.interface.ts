import { Readable } from "stream";

export interface StorageUploadParams {
  key: string;
  body: Buffer | Uint8Array | Readable | Blob | string;
  contentType: string;
  contentLength?: number;
  metadata?: Record<string, string>;
}

export interface StorageUploadResult {
  key: string;
  sizeBytes: number;
  etag?: string;
  versionId?: string;
}

export interface StorageDownloadResult {
  body: Readable | Buffer | Uint8Array;
  contentType: string;
  contentLength: number;
  etag?: string;
  lastModified?: Date;
  metadata?: Record<string, string>;
}

export interface StorageFileMetadata {
  key: string;
  sizeBytes: number;
  contentType: string;
  etag?: string;
  lastModified?: Date;
  metadata?: Record<string, string>;
}

export interface StorageItem {
  key: string;
  sizeBytes: number;
  lastModified?: Date;
  etag?: string;
}

export interface StorageUsageMetrics {
  totalBytes: number;
  fileCount: number;
}

export interface SignedUrlOptions {
  contentType?: string;
  downloadFileName?: string;
  disposition?: "inline" | "attachment";
}

/**
 * Enterprise Storage Provider Abstraction
 * Decouples application storage logic from physical storage providers (Cloudflare R2, AWS S3, etc.).
 */
export interface StorageProvider {
  /**
   * Directly uploads binary content to object storage.
   */
  uploadFile(params: StorageUploadParams): Promise<StorageUploadResult>;

  /**
   * Directly downloads object stream or buffer from object storage.
   */
  downloadFile(key: string): Promise<StorageDownloadResult>;

  /**
   * Deletes an object from storage.
   */
  deleteFile(key: string): Promise<void>;

  /**
   * Restores an object from a trash/archive key back to its active key.
   */
  restoreFile(trashKey: string, activeKey: string): Promise<void>;

  /**
   * Generates a pre-signed URL for direct browser PUT or GET operations.
   * Default expiration: 300 seconds (5 minutes) for GET, 900 seconds (15 minutes) for PUT.
   */
  getSignedUrl(
    key: string,
    operation: "GET" | "PUT",
    expiresInSeconds?: number,
    options?: SignedUrlOptions
  ): Promise<string>;

  /**
   * Retrieves object headers and metadata without downloading the body.
   */
  getFileMetadata(key: string): Promise<StorageFileMetadata | null>;

  /**
   * Lists objects with an optional key prefix.
   */
  listFiles(prefix?: string, limit?: number): Promise<StorageItem[]>;

  /**
   * Calculates total storage consumed (bytes) and file count under a prefix.
   */
  calculateStorage(prefix?: string): Promise<StorageUsageMetrics>;

  /**
   * Atomically copies an object from sourceKey to destinationKey.
   */
  copyFile(sourceKey: string, destinationKey: string): Promise<void>;

  /**
   * Moves an object from sourceKey to destinationKey (copy + delete source).
   */
  moveFile(sourceKey: string, destinationKey: string): Promise<void>;
}
