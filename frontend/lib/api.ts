import { getToken, type AppRole } from "./auth";

const DEFAULT_BASE_URL = "http://localhost:5000";

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_BASE_URL;
}

type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
  auth?: boolean | AppRole;
};

function roleFromPathname(): AppRole {
  if (typeof window === "undefined") return "resident";
  return window.location.pathname.startsWith("/admin") ? "admin" : "resident";
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (!headers["Content-Type"] && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";

  if (options.auth) {
    const role = options.auth === true ? roleFromPathname() : options.auth;
    const token = typeof window !== "undefined" ? getToken(role) : null;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    const err: any = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data as T;
}