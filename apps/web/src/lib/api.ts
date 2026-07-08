const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: any,
  options?: RequestInit
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('tektariq_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string>),
  };

  if (!body) {
    delete headers['Content-Type'];
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    ...options,
  });

  if (!res.ok) {
    let data: any;
    try {
      data = await res.json();
    } catch {
      data = { message: res.statusText };
    }
    throw new ApiError(data.message || 'Request failed', res.status, data);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string, options?: RequestInit) =>
    request<T>('GET', path, undefined, options),

  post: <T>(path: string, data?: any, options?: RequestInit) =>
    request<T>('POST', path, data, options),

  patch: <T>(path: string, data?: any, options?: RequestInit) =>
    request<T>('PATCH', path, data, options),

  delete: <T>(path: string, options?: RequestInit) =>
    request<T>('DELETE', path, undefined, options),

  upload: <T>(path: string, formData: FormData) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('tektariq_token') : null;
    return fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new ApiError(data.message || 'Upload failed', res.status, data);
      }
      return res.json() as T;
    });
  },
};

export { ApiError };
