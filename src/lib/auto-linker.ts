import { getLocalizedField, type Lang } from './i18n';

export interface LinkablePoi {
  poi_id: string;
  name: string;
  url: string;
}

export function buildCityLinkDictionary(
  cityPois: any[],
  citySlug: string,
  lang: Lang,
  excludePoiId?: string
): LinkablePoi[] {
  const entries: LinkablePoi[] = [];

  for (const p of cityPois) {
    if (!p.poi_id || (excludePoiId && p.poi_id === excludePoiId)) continue;
    const rawName = String(getLocalizedField(p, 'name', lang) || '').trim();
    if (rawName.length < 6) continue;

    const url = `/${lang}/${citySlug}/${p.poi_id}/`;
    entries.push({ poi_id: p.poi_id, name: rawName, url });

    // Se il nome ha un sottotitolo dopo ":" o " - " (es. "Pantheon: il tempio..."), indicizza anche la parte principale
    const shortName = rawName.split(/\s*[:–-]\s*/)[0].trim();
    if (shortName.length >= 6 && shortName !== rawName) {
      entries.push({ poi_id: p.poi_id, name: shortName, url });
    }
  }

  return entries.sort((a, b) => b.name.length - a.name.length);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function injectPoiLinksInParagraphs(
  paragraphs: string[],
  dictionary: LinkablePoi[],
  maxLinksPerArticle = 5,
  debugSourceId = ''
): string[] {
  if (!dictionary.length || !paragraphs.length) return paragraphs;

  const linkedPoiIds = new Set<string>();
  const matchedNames: string[] = [];

  const result = paragraphs.map((paragraph) => {
    let html = paragraph;

    for (const target of dictionary) {
      if (linkedPoiIds.size >= maxLinksPerArticle) break;
      if (linkedPoiIds.has(target.poi_id)) continue;

      // Confini Unicode-safe (funziona anche con accenti e apostrofi)
      const pattern = new RegExp(
        `(?<!<[^>]*)(?<![\\p{L}\\p{N}_])(${escapeRegExp(target.name)})(?![\\p{L}\\p{N}_])(?![^<]*<\\/a>)`,
        'iu'
      );

      if (pattern.test(html)) {
        html = html.replace(
          pattern,
          `<a href="${target.url}" class="ng-inline-poi-link">$1</a>`
        );
        linkedPoiIds.add(target.poi_id);
        matchedNames.push(`${target.name} -> ${target.url}`);
      }
    }

    return html;
  });

  if (debugSourceId && matchedNames.length > 0) {
    console.log(`🔗 [AUTO-LINK] ${debugSourceId}:`, matchedNames);
  }

  return result;
}