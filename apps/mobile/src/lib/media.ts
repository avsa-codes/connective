import { apiRequest } from '@/lib/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type MediaVariantType = 'SMALL' | 'MEDIUM' | 'LARGE';

export interface MediaDownloadVariant {
  variantType: MediaVariantType;
  mimeType: string;
  width: number | null;
  height: number | null;
  url: string;
}

export interface MediaDownloadResponse {
  mediaAssetId: string;
  variants: MediaDownloadVariant[];
}

export async function getMediaDownloadUrls(
  mediaAssetId: string
): Promise<MediaDownloadResponse> {
  const response = await apiRequest<ApiResponse<MediaDownloadResponse>>(
    `/media/${encodeURIComponent(mediaAssetId)}/download-urls`,
    {
      method: 'GET',
    }
  );

  return response.data;
}
