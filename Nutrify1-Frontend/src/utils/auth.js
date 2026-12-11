const TOKEN_KEY = 'nutrify_token';
const USER_META_KEY = 'nutrify_user_meta';

/**
 * Decodes a JWT payload safely without external dependencies.
 * Backend signs: { id: data._id, role: data.role, email: data.email }
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
}

export function saveAuthToken(token, rememberMe = true) {
  clearAuthStorage();
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function saveUserMeta(meta, rememberMe = true) {
  if (!meta) return;
  const serialized = JSON.stringify(meta);
  if (rememberMe) {
    localStorage.setItem(USER_META_KEY, serialized);
  } else {
    sessionStorage.setItem(USER_META_KEY, serialized);
  }
}

export function getStoredUserMeta() {
  try {
    const raw = localStorage.getItem(USER_META_KEY) || sessionStorage.getItem(USER_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_META_KEY);
  sessionStorage.removeItem(USER_META_KEY);
}

export function extractDisplayName(email, metaName) {
  if (metaName && metaName.trim()) return metaName.trim();
  if (!email) return 'Wellness Member';
  const localPart = email.split('@')[0] || 'Member';
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
