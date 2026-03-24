export type AppRole = "resident" | "admin";

const TOKEN_KEY_RESIDENT = "ssms_resident_token";
const TOKEN_KEY_ADMIN = "ssms_admin_token";

const tokenKeyForRole = (role: AppRole) => (role === "admin" ? TOKEN_KEY_ADMIN : TOKEN_KEY_RESIDENT);

export function setAuth(token: string, role: AppRole) {
  localStorage.setItem(tokenKeyForRole(role), token);
}

export function getToken(role: AppRole): string | null {
  return localStorage.getItem(tokenKeyForRole(role));
}

export function clearAuth(role?: AppRole) {
  if (role) {
    localStorage.removeItem(tokenKeyForRole(role));
    return;
  }
  localStorage.removeItem(TOKEN_KEY_RESIDENT);
  localStorage.removeItem(TOKEN_KEY_ADMIN);
}

export function decodeJwtPayload(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function getAuth(role: "admin" | "resident"): string | null {
  if (typeof window === "undefined") return null;

  // try common keys; keep this aligned with whatever setAuth/clearAuth uses
  return (
    localStorage.getItem(`${role}_token`) ||
    localStorage.getItem(`${role}Token`) ||
    localStorage.getItem(`token_${role}`) ||
    null
  );
}