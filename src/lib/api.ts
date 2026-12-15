const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const token = typeof window !== 'undefined' ? localStorage.getItem('shetkari_token') : null;
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (res.ok && data?.token && typeof window !== 'undefined') {
    localStorage.setItem('shetkari_token', data.token);
  }
  if (path === '/api/auth/logout' && typeof window !== 'undefined') {
    localStorage.removeItem('shetkari_token');
  }
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append('photo', file);
  const res = await apiFetch<{ url: string }>('/api/upload/photo', {
    method: 'POST',
    body: form,
  });
  return res.url.startsWith('http') ? res.url : `${API_BASE}${res.url}`;
}
