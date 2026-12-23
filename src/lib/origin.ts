/** The public address of this site, used in shared links and previews. */
export function siteOrigin(headers: Headers): string {
  const fixed = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (fixed) return fixed;
  const host = headers.get("x-forwarded-host") ?? headers.get("host") ?? "localhost:3000";
  const local = /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(host);
  return `${headers.get("x-forwarded-proto")?.split(",")[0] ?? (local ? "http" : "https")}://${host}`;
}
