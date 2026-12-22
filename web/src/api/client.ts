const API_BASE = '/api';

export async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('tieup_token');
  const role = localStorage.getItem('tieup_role') || 'entrepreneur';
  const userId = localStorage.getItem('tieup_user_id') || '00000000-0000-0000-0000-000000000001';

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-demo-role': role,
    'x-demo-user-id': userId,
    ...(options.headers as Record<string, string> || {})
  };

  const headers: Record<string, string> = token
    ? { ...baseHeaders, Authorization: `Bearer ${token}` }
    : baseHeaders;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  // If a stale JWT in localStorage caused 403, clear it and retry once with active user headers
  if (res.status === 403 && token) {
    localStorage.removeItem('tieup_token');
    const retryRes = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: baseHeaders
    });
    if (!retryRes.ok) {
      const retryErr = await retryRes.json().catch(() => ({}));
      throw new Error(retryErr.error || `HTTP error ${retryRes.status}`);
    }
    return await retryRes.json();
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }

  return await res.json();
}
