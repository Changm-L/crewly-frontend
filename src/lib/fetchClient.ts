const BASE_URL = import.meta.env.VITE_API_URL ?? '';

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;

  const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const newToken = data.data?.accessToken;
  if (newToken) localStorage.setItem('accessToken', newToken);
  return newToken;
}

export async function fetchClient<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('accessToken');

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (res.status === 401) {
    if (isRefreshing) {
      return new Promise((resolve) => {
        refreshQueue.push(() => resolve(fetchClient(url, options)));
      });
    }

    isRefreshing = true;
    const newToken = await refreshAccessToken();
    isRefreshing = false;

    if (newToken) {
      refreshQueue.forEach((cb) => cb(newToken));
      refreshQueue = [];
      return fetchClient(url, options);
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
    throw new Error('인증이 만료되었습니다.');
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message ?? '서버 오류가 발생했습니다.');
  }

  return data.data as T;
}

export const http = {
  get: <T>(url: string) => fetchClient<T>(url, { method: 'GET' }),
  post: <T>(url: string, body: unknown) =>
    fetchClient<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown) =>
    fetchClient<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(url: string) => fetchClient<T>(url, { method: 'DELETE' }),
  upload: <T>(url: string, formData: FormData) =>
    fetchClient<T>(url, { method: 'POST', body: formData, headers: {} }),
};
