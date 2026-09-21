import { SecureDocument, DocumentCategory } from "@/types/documents";
import { createPresignedUploadUrl, createPresignedViewUrl } from "@/lib/storage/storage-service";

export interface IDocumentsService {
  requestUploadTicket(params: {
    clientId: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    category: DocumentCategory;
  }): Promise<{ uploadUrl: string; storageKey: string }>;
  getClientDocuments(clientId: string): Promise<SecureDocument[]>;
  verifyDocument(documentId: string, verifiedByUserId: string): Promise<boolean>;
  rejectDocument(documentId: string, reason: string): Promise<boolean>;
  getSecureDownloadUrl(storageKey: string): Promise<string>;
}

export class DocumentsService implements IDocumentsService {
  async requestUploadTicket(params: {
    clientId: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    category: DocumentCategory;
  }): Promise<{ uploadUrl: string; storageKey: string }> {
    const result = await createPresignedUploadUrl(params);
    return {
      uploadUrl: result.uploadUrl,
      storageKey: result.storageKey,
    };
  }

  async getClientDocuments(_clientId: string): Promise<SecureDocument[]> {
    return [];
  }

  async verifyDocument(_documentId: string, _verifiedByUserId: string): Promise<boolean> {
    return true;
  }

  async rejectDocument(_documentId: string, _reason: string): Promise<boolean> {
    return true;
  }

  async getSecureDownloadUrl(storageKey: string): Promise<string> {
    return createPresignedViewUrl(storageKey);
  }
}

export const documentsService = new DocumentsService();
