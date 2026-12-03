// HTTP client dùng chung cho toàn bộ API của PersonalFinanceAPI.
// Mặc định gọi qua `/api`, Vite proxy sẽ chuyển sang backend (xem vite.config.ts).
// Khi deploy, đặt VITE_API_BASE_URL (ví dụ https://api.example.com/api) và bật CORS ở backend.

export const AUTH_EXPIRED_EVENT = 'meridian:auth-expired';

const TOKEN_KEY = 'meridian.token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: object;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query } = options;

  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  for (const [key, value] of Object.entries((query ?? {}) as Record<string, unknown>)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that PersonalFinanceAPI is running.', 0);
  }

  if (!response.ok) {
    // Token hết hạn hoặc không hợp lệ: báo cho AuthContext đăng xuất.
    if (response.status === 401 && token) window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// Backend trả về ProblemDetails (detail/title), ValidationProblemDetails (errors) hoặc chuỗi thuần.
async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed with status ${response.status}.`;
  const text = await response.text().catch(() => '');
  if (!text) return fallback;

  try {
    const data: unknown = JSON.parse(text);
    if (typeof data === 'string') return data;
    if (data && typeof data === 'object') {
      const problem = data as { detail?: unknown; title?: unknown; errors?: Record<string, string[]> };
      const firstValidation = problem.errors ? Object.values(problem.errors).flat()[0] : undefined;
      if (firstValidation) return firstValidation;
      if (typeof problem.detail === 'string') return problem.detail;
      if (typeof problem.title === 'string') return problem.title;
    }
    return fallback;
  } catch {
    return text;
  }
}
