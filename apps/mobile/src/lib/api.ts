import { authClient } from '@/lib/auth-client';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {}
): Promise<T> => {
  if (!API_URL) {
    throw new Error('API URL is not configured');
  }

  const cookie = await authClient.getCookie();

  if (!cookie) {
    throw new Error('Authentication session not found');
  }

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      Cookie: cookie,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    console.error(`[API ERROR] ${response.status} ${path}`);
    console.error('[API RESPONSE]', JSON.stringify(result, null, 2));

    throw new Error(
      result?.message ||
        result?.error?.message ||
        `Request failed with status ${response.status}`
    );
  }

  return result as T;
};
