const AUTH_ROUTES = ['/login', '/register'];

export function getSafeRedirect(value: string | string[] | undefined, fallback = '/'): string {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate) return fallback;
  if (!candidate.startsWith('/') || candidate.startsWith('//')) return fallback;
  if (AUTH_ROUTES.some(route => candidate.startsWith(route))) return fallback;

  return candidate;
}

export function withRedirect(path: string, redirectTo: string): string {
  if (redirectTo === '/') return path;

  return `${path}?next=${encodeURIComponent(redirectTo)}`;
}
