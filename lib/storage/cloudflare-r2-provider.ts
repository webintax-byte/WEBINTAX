import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  CopyObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getR2Client } from "./r2-client";
import {
  StorageProvider,
  StorageUploadParams,
  StorageUploadResult,
  StorageDownloadResult,
  StorageFileMetadata,
  StorageItem,
  StorageUsageMetrics,
  SignedUrlOptions,
} from "./storage-provider.interface";
import { Readable } from "stream";

export class CloudflareR2StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucket: string;

  constructor(bucketName?: string, s3Client?: S3Client) {
    this.bucket = bucketName || process.env.R2_BUCKET_NAME || "webintax-documents-vault";
    this.client = s3Client || getR2Client();
  }

  public async uploadFile(params: StorageUploadParams): Promise<StorageUploadResult> {
    const { key, body, contentType, contentLength, metadata } = params;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: body as any,
      ContentType: contentType,
      ContentLength: contentLength,
      Metadata: metadata,
    });

    const response = await this.client.send(command);

    return {
      key,
      sizeBytes: contentLength || 0,
      etag: response.ETag,
      versionId: response.VersionId,
    };
  }

  public async downloadFile(key: string): Promise<StorageDownloadResult> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const response = await this.client.send(command);

    return {
      body: response.Body as unknown as Readable,
      contentType: response.ContentType || "application/octet-stream",
      contentLength: response.ContentLength || 0,
      etag: response.ETag,
      lastModified: response.LastModified,
      metadata: response.Metadata,
    };
  }

  public async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.client.send(command);
  }

  public async copyFile(sourceKey: string, destinationKey: string): Promise<void> {
    // S3/R2 CopySource must be url-encoded ${bucket}/${sourceKey}
    const copySource = `${this.bucket}/${encodeURIComponent(sourceKey).replace(/%2F/g, "/")}`;

    const command = new CopyObjectCommand({
      Bucket: this.bucket,
      Key: destinationKey,
      CopySource: copySource,
    });

    await this.client.send(command);
  }

  public async moveFile(sourceKey: string, destinationKey: string): Promise<void> {
    await this.copyFile(sourceKey, destinationKey);
    await this.deleteFile(sourceKey);
  }

  public async restoreFile(trashKey: string, activeKey: string): Promise<void> {
    await this.moveFile(trashKey, activeKey);
  }

  public async getSignedUrl(
    key: string,
    operation: "GET" | "PUT",
    expiresInSeconds: number = 300, // 5 minutes default
    options?: SignedUrlOptions
  ): Promise<string> {
    if (operation === "PUT") {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: options?.contentType,
      });
      return awsGetSignedUrl(this.client, command, { expiresIn: expiresInSeconds || 900 });
    }

    // GET operation
    let contentDisposition: string | undefined;
    if (options?.disposition === "attachment") {
      const sanitizedName = (options.downloadFileName || key.split("/").pop() || "document")
        .replace(/"/g, "")
        .replace(/[^a-zA-Z0-9._-]/g, "_");
      contentDisposition = `attachment; filename="${sanitizedName}"`;
    } else if (options?.disposition === "inline") {
      contentDisposition = "inline";
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ResponseContentType: options?.contentType,
      ResponseContentDisposition: contentDisposition,
    });

    return awsGetSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  public async getFileMetadata(key: string): Promise<StorageFileMetadata | null> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const response = await this.client.send(command);

      return {
        key,
        sizeBytes: response.ContentLength || 0,
        contentType: response.ContentType || "application/octet-stream",
        etag: response.ETag,
        lastModified: response.LastModified,
        metadata: response.Metadata,
      };
    } catch (err: any) {
      if (err.name === "NotFound" || err.$metadata?.httpStatusCode === 404) {
        return null;
      }
      throw err;
    }
  }

  public async listFiles(prefix?: string, limit: number = 100): Promise<StorageItem[]> {
    const command = new ListObjectsV2Command({
      Bucket: this.bucket,
      Prefix: prefix,
      MaxKeys: limit,
    });

    const response = await this.client.send(command);
    if (!response.Contents) return [];

    return response.Contents.map((item) => ({
      key: item.Key || "",
      sizeBytes: item.Size || 0,
      lastModified: item.LastModified,
      etag: item.ETag,
    }));
  }

  public async calculateStorage(prefix?: string): Promise<StorageUsageMetrics> {
    let totalBytes = 0;
    let fileCount = 0;
    let continuationToken: string | undefined = undefined;

    do {
      const command: ListObjectsV2Command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      });

      const response = await this.client.send(command);
      if (response.Contents) {
        for (const item of response.Contents) {
          totalBytes += item.Size || 0;
          fileCount += 1;
        }
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    return {
      totalBytes,
      fileCount,
    };
  }
}

// Global Singleton Storage Provider
let defaultStorageProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!defaultStorageProvider) {
    defaultStorageProvider = new CloudflareR2StorageProvider();
  }
  return defaultStorageProvider;
}
