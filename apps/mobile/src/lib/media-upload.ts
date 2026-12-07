import { File, UploadType } from 'expo-file-system';

import { apiRequest } from '@/lib/api';

type ImageMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

interface InitializeUploadResponse {
  mediaAssetId: string;
  uploadUrl: string;
  expiresAt: string;
  requiredHeaders: Record<string, string>;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface UploadImageInput {
  uri: string;
  fileName: string;
  mimeType: ImageMimeType;
  fileSizeBytes: number;
}


export async function uploadImageToR2(
  input: UploadImageInput
): Promise<{ mediaAssetId: string }> {
  // 1. Request upload authorization from our backend.
  const initialization = await apiRequest<
    ApiResponse<InitializeUploadResponse>
  >('/media/upload-initialization', {
    method: 'POST',
    body: JSON.stringify({
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.fileSizeBytes,
    }),
  });

  // 2. Create a reference to the local image.
  const file = new File(input.uri);

  // 3. Create a native binary upload task.
  const uploadTask = file.createUploadTask(initialization.data.uploadUrl, {
    httpMethod: 'PUT',
    uploadType: UploadType.BINARY_CONTENT,
    headers: initialization.data.requiredHeaders,
  });

  // 4. Upload the image directly to Cloudflare R2.
  const result = await uploadTask.uploadAsync();

  // 5. Verify that R2 accepted the upload.
  if (!result || result.status < 200 || result.status >= 300) {
    throw new Error('Image upload to storage failed');
  }

  // 6. Notify our backend that the upload has finished.
  const completion = await apiRequest<
    ApiResponse<{
      mediaAssetId: string;
      processingStatus: string;
    }>
  >(`/media/${initialization.data.mediaAssetId}/complete`, {
    method: 'POST',
  });

  // 7. Return the media asset ID.
  return {
    mediaAssetId: completion.data.mediaAssetId,
  };
}
