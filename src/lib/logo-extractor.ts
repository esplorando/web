import fs from 'node:fs';
import path from 'node:path';

const logoCache = new Map<string, string | null>();

export async function resolveTouristPassLogo(
  rawUrl?: string | null,
  citySlug?: string
): Promise<string | null> {
  // 1. Priorità assoluta al logo locale se presente in public/images/passes/<city>.png
  if (citySlug) {
    const cleanCity = citySlug.toLowerCase().trim();
    for (const ext of ['png', 'svg', 'webp', 'jpg']) {
      const localPath = path.join(process.cwd(), 'public', 'images', 'passes', `${cleanCity}.${ext}`);
      if (fs.existsSync(localPath)) {
        return `/images/passes/${cleanCity}.${ext}`;
      }
    }
  }

  if (!rawUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
  } catch {
    return null;
  }

  const origin = parsed.origin;
  if (logoCache.has(origin)) return logoCache.get(origin) ?? null;

  const fallbackIcon = `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`;

  // 2. Parsing HTML diretto cercando esclusivamente un <img> con "logo" (escludendo favicon/icon)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(parsed.href, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; EsplorandoBot/1.0)',
      },
    });
    clearTimeout(timer);

    if (res.ok) {
      const html = await res.text();
      const imgMatches = Array.from(html.matchAll(/<img\b[^>]*>/gi));

      for (const match of imgMatches) {
        const tag = match[0];
        if (!/logo/i.test(tag)) continue;

        const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
        const rawSrc = srcMatch?.[1];
        if (rawSrc && !rawSrc.startsWith('data:') && !/favicon|\.ico(\?|$)/i.test(rawSrc)) {
          const resolved = new URL(rawSrc, origin).href;
          logoCache.set(origin, resolved);
          return resolved;
        }
      }
    }
  } catch {
    // passa a Microlink / fallback
  }

  // 3. Microlink API (solo se restituisce un file con "logo" nel path, non una favicon)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const mlRes = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(parsed.href)}&palette=false&audio=false&video=false&iframe=false`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (mlRes.ok) {
      const mlJson = await mlRes.json();
      const candidate = mlJson?.data?.logo?.url || mlJson?.data?.image?.url;
      if (candidate && !/favicon|apple-touch-icon|\.ico(\?|$)/i.test(candidate)) {
        logoCache.set(origin, candidate);
        return candidate;
      }
    }
  } catch {
    // fallback finale
  }

  logoCache.set(origin, fallbackIcon);
  return fallbackIcon;
}