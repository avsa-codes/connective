export interface CreateUploadUrlInput {
  storageKey: string;
  contentType: string;
  expiresInSeconds?: number;
}

export interface CreateUploadUrlResult {
  uploadUrl: string;
  expiresAt: Date;
}

export interface StoredObjectMetadata {
  contentType?: string;
  contentLength?: number;
}

export interface StorageProvider {
  createUploadUrl(input: CreateUploadUrlInput): Promise<CreateUploadUrlResult>;

  getObjectMetadata(storageKey: string): Promise<StoredObjectMetadata>;

  deleteObject(storageKey: string): Promise<void>;

  getObject(storageKey: string): Promise<Buffer>;

  uploadObject(
    storageKey: string,
    body: Buffer,
    contentType: string
  ): Promise<void>;

  createDownloadUrl(
    storageKey: string,
    expiresInSeconds?: number
  ): Promise<string>;
}
