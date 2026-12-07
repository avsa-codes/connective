import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';

import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { getR2BucketName, getR2Client } from '../../config/storage.js';

import type {
  CreateUploadUrlInput,
  CreateUploadUrlResult,
  StorageProvider,
  StoredObjectMetadata,
} from './storage.interface.js';

export class R2StorageService implements StorageProvider {
  async createUploadUrl(
    input: CreateUploadUrlInput
  ): Promise<CreateUploadUrlResult> {
    const expiresInSeconds = input.expiresInSeconds ?? 300;

    if (expiresInSeconds < 1 || expiresInSeconds > 604800) {
      throw new Error('Invalid upload URL expiry duration');
    }

    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: input.storageKey,
      ContentType: input.contentType,
    });

    const uploadUrl = await getSignedUrl(client, command, {
      expiresIn: expiresInSeconds,
    });

    return {
      uploadUrl,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  async getObjectMetadata(storageKey: string): Promise<StoredObjectMetadata> {
    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new HeadObjectCommand({
      Bucket: bucketName,
      Key: storageKey,
    });

    const result = await client.send(command);

    return {
      contentType: result.ContentType,
      contentLength: result.ContentLength,
    };
  }

  async deleteObject(storageKey: string): Promise<void> {
    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: storageKey,
    });

    await client.send(command);
  }

  async getObject(storageKey: string): Promise<Buffer> {
    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: storageKey,
    });

    const result = await client.send(command);

    if (!result.Body) {
      throw new Error('Storage object returned an empty response');
    }

    const imageBytes = await result.Body.transformToByteArray();

    return Buffer.from(imageBytes); //data in format that sharp can process
  }

  async uploadObject(
    storageKey: string,
    body: Buffer,
    contentType: string
  ): Promise<void> {
    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: storageKey,
      Body: body,
      ContentType: contentType,
    });

    await client.send(command);
  }

  async createDownloadUrl(
    storageKey: string,
    expiresInSeconds: number = 900
  ): Promise<string> {
    const client = getR2Client();
    const bucketName = getR2BucketName();

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: storageKey,
    });

    return getSignedUrl(client, command, {
      expiresIn: expiresInSeconds,
    });
  }
}
