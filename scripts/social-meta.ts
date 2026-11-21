/** Open Graph / Twitter image URLs for crawlers that require an absolute href. */
export function resolveSocialOrigin(env: Record<string, string | undefined> = process.env): string {
  const raw = env.VITE_SITE_URL || env.URL || env.DEPLOY_PRIME_URL || "";
  if (!raw) return "";
  try {
    return new URL(raw).origin;
  } catch {
    return "";
  }
}

export function applySocialMeta(html: string, origin: string): string {
  if (!origin) return html;
  const image = `${origin}/og-image.png`;
  return html.replaceAll('content="/og-image.png"', `content="${image}"`);
}
