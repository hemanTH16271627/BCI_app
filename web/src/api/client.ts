const API_BASE = '/api';

export async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('tieup_token');
  const role = localStorage.getItem('tieup_role') || 'entrepreneur';
  const userId = localStorage.getItem('tieup_user_id') || '00000000-0000-0000-0000-000000000001';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-demo-role': role,
    'x-demo-user-id': userId,
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    console.warn(`API call ${endpoint} failed, checking local mock fallback:`, err.message);
    throw err;
  }
}
