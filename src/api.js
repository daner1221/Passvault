const API = (
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:3000' : '')
).replace(/\/$/, '');

export async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await response
    .json()
    .catch(() => ({ message: 'Unexpected server response' }));
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}
