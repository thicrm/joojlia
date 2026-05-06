const R2_HOST = "pub-de89dbe7f03d494ba50977abf43dbda9.r2.dev";

/** Same-origin URL via `/api/media-proxy` (cacheable, avoids cross-origin / lazy-load edge cases). */
export function r2ImageProxyUrl(canonicalUrl: string): string {
  try {
    const u = new URL(canonicalUrl);
    if (u.protocol !== "https:" || u.hostname !== R2_HOST) {
      return canonicalUrl;
    }
  } catch {
    return canonicalUrl;
  }
  return `/api/media-proxy?url=${encodeURIComponent(canonicalUrl)}`;
}
