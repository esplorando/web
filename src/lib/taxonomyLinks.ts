// src/lib/taxonomyLinks.ts
import { type Lang } from './i18n';

export interface TaxonomyEntry {
  slug: string;
  type: 'style' | 'artist' | 'district';
  label: string;
  aliases: string[];
}

export function resolveDistrictKey(rawDistrict: string): string | null {
  const cleaned = String(rawDistrict || '')
    // Rimuove prefissi come "Rione I ", "Rione X ", "Quartiere XX "
    .replace(/^(rione|quartiere)\s+[ivxlcdm]+\s+/i, '')
    .trim();
  const slug = slugifyTerm(cleaned);
  return slug || null;
}

export function slugifyTerm(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extractArrayField(record: any, field: string): string[] {
  const val = record?.[field];
  if (!val) return [];
  const list = Array.isArray(val) ? val : String(val).split(',');
  return Array.from(
    new Set(list.map((item) => String(item || '').trim()).filter(Boolean))
  );
}

export const ARTISTS_REGISTRY: Record<string, { label: string; aliases: string[] }> = {
  michelangelo: { label: 'Michelangelo', aliases: ['michelangelo', 'buonarroti'] },
  caravaggio: { label: 'Caravaggio', aliases: ['caravaggio', 'merisi'] },
  bernini: { label: 'Bernini', aliases: ['bernini', 'gian lorenzo bernini'] },
  borromini: { label: 'Borromini', aliases: ['borromini', 'francesco borromini'] },
  brunelleschi: { label: 'Brunelleschi', aliases: ['brunelleschi', 'filippo brunelleschi'] },
  giotto: { label: 'Giotto', aliases: ['giotto'] },
  masaccio: { label: 'Masaccio', aliases: ['masaccio'] },
  donatello: { label: 'Donatello', aliases: ['donatello'] },
  raffaello: { label: 'Raffaello', aliases: ['raffaello', 'sanzio'] },
  tiziano: { label: 'Tiziano', aliases: ['tiziano'] },
  canova: { label: 'Canova', aliases: ['canova', 'antonio canova'] },
  tiepolo: { label: 'Tiepolo', aliases: ['tiepolo', 'giambattista tiepolo'] },
  tintoretto: { label: 'Tintoretto', aliases: ['tintoretto'] },
  veronese: { label: 'Veronese', aliases: ['veronese', 'paolo veronese'] },
  carracci: { label: 'Annibale Carracci', aliases: ['carracci', 'annibale carracci'] },
  canaletto: { label: 'Canaletto', aliases: ['canaletto'] },
  vanvitelli: { label: 'Vanvitelli', aliases: ['vanvitelli', 'luigi vanvitelli'] },
  leonardo: { label: 'Leonardo da Vinci', aliases: ['leonardo', 'leonardo da vinci', 'vinci'] },
  botticelli: { label: 'Botticelli', aliases: ['botticelli', 'sandro botticelli'] },
  bramante: { label: 'Bramante', aliases: ['bramante', 'donato bramante'] },
  piermarini: { label: 'Piermarini', aliases: ['piermarini', 'giuseppe piermarini'] },
  giordano: { label: 'Luca Giordano', aliases: ['giordano', 'luca giordano'] },
  reni: { label: 'Guido Reni', aliases: ['reni', 'guido reni'] },
  fontana: { label: 'Domenico Fontana', aliases: ['fontana', 'domenico fontana'] },
  vasari: { label: 'Vasari', aliases: ['vasari', 'giorgio vasari'] },
  buontalenti: { label: 'Buontalenti', aliases: ['buontalenti', 'bernardo buontalenti'] },
  ghirlandaio: { label: 'Ghirlandaio', aliases: ['ghirlandaio', 'domenico ghirlandaio'] },
  palladio: { label: 'Palladio', aliases: ['palladio', 'andrea palladio'] },
  lotto: { label: 'Lorenzo Lotto', aliases: ['lotto', 'lorenzo lotto'] },
  mantegna: { label: 'Mantegna', aliases: ['mantegna', 'andrea mantegna'] },
};

const STYLE_ALIASES: Record<string, Record<Lang, string[]>> = {
  rinascimento: {
    it: ['Rinascimento', 'rinascimentale', 'rinascimentali'],
    en: ['Renaissance'],
    es: ['Renacimiento', 'renacentista', 'renacentistas'],
    fr: ['Renaissance'],
    de: ['Renaissance'], 
  },
  barocco: {
    it: ['Barocco', 'barocca', 'barocche', 'barocchi'],
    en: ['Baroque'],
    es: ['Barroco', 'barroca', 'barrocos', 'barrocas'],
    fr: ['Baroque', 'baroques'],
    de: ['Barock', 'barocke', 'barocken'],
  },
  gotico: {
    it: ['Gotico', 'gotica', 'gotiche', 'gotici'],
    en: ['Gothic'],
    es: ['Gótico', 'gótica'],
    fr: ['Gothique'],
    de: ['Gotik', 'gotisch'],
  },
  neoclassico: {
    it: ['Neoclassicismo', 'neoclassico', 'neoclassica', 'neoclassici'],
    en: ['Neoclassical', 'Neoclassicism'],
    es: ['Neoclasicismo', 'neoclásico', 'neoclásica'],
    fr: ['Néoclassicisme', 'néoclassique'],
    de: ['Klassizismus', 'klassizistisch'],
  },
  romanico: {
    it: ['Romanico', 'romanica', 'romanici'],
    en: ['Romanesque'],
    es: ['Románico', 'románica'],
    fr: ['Roman', 'romane'],
    de: ['Romanik', 'romanisch'],
  },
};

/**
 * Risolve un valore grezzo dell'array `artist` di un POI verso una chiave canonica di ARTISTS_REGISTRY
 */
export function resolveArtistKey(rawArtist: string): string | null {
  const norm = String(rawArtist || '').toLowerCase().trim();
  if (!norm) return null;
  if (ARTISTS_REGISTRY[norm]) return norm;

  for (const [key, def] of Object.entries(ARTISTS_REGISTRY)) {
    if (
      def.label.toLowerCase() === norm ||
      def.aliases.some((a) => a.toLowerCase() === norm)
    ) {
      return key;
    }
  }
  return null;
}

const STYLE_KEY_MAP: Record<string, string> = {
  baroque: 'barocco',
  barocco: 'barocco',
  renaissance: 'rinascimento',
  rinascimento: 'rinascimento',
  gothic: 'gotico',
  gotico: 'gotico',
  neoclassical: 'neoclassico',
  neoclassicism: 'neoclassico',
  neoclassico: 'neoclassico',
  neoclassicismo: 'neoclassico',
  romanesque: 'romanico',
  romanico: 'romanico',
};

export function resolveStyleKey(rawStyle: string): string {
  const slug = slugifyTerm(rawStyle);
  return STYLE_KEY_MAP[slug] || slug;
}

export function buildCityTaxonomy(cityPois: any[], lang: Lang): TaxonomyEntry[] {
  const map = new Map<string, TaxonomyEntry>();

  for (const poi of cityPois) {
    for (const rawStyle of extractArrayField(poi, 'style')) {
      const canonicalKey = resolveStyleKey(rawStyle);
      if (!canonicalKey || map.has(`style:${canonicalKey}`)) continue;

      const customAliases = STYLE_ALIASES[canonicalKey]?.[lang] || [rawStyle];
      map.set(`style:${canonicalKey}`, {
        slug: canonicalKey,
        type: 'style',
        label: customAliases[0] || rawStyle,
        aliases: Array.from(new Set([rawStyle, ...customAliases])),
      });
    }

    for (const rawArtist of extractArrayField(poi, 'artist')) {
      const artistKey = resolveArtistKey(rawArtist);
      if (!artistKey || map.has(`artist:${artistKey}`)) continue;
      const def = ARTISTS_REGISTRY[artistKey];
      map.set(`artist:${artistKey}`, {
        slug: artistKey,
        type: 'artist',
        label: def.label,
        aliases: def.aliases,
      });
    }

    // Quartieri / District
    for (const rawDistrict of extractArrayField(poi, 'district')) {
      const districtKey = resolveDistrictKey(rawDistrict);
      if (!districtKey || map.has(`district:${districtKey}`)) continue;

      map.set(`district:${districtKey}`, {
        slug: districtKey,
        type: 'district',
        label: rawDistrict,
        aliases: [rawDistrict],
      });
    }
  }

  return Array.from(map.values());
}

export function injectTaxonomyLinks(
  text: string,
  entries: TaxonomyEntry[],
  lang: Lang,
  citySlug: string,
  linkedSlugs: Set<string> = new Set(),
  maxLinks = 8
): string {
  if (!text || entries.length === 0 || linkedSlugs.size >= maxLinks) return text;

  const candidates = entries
    .flatMap((entry) =>
      entry.aliases.map((alias) => ({
        alias,
        slug: entry.slug,
        type: entry.type,
        url: `/${lang}/${citySlug}/tema/${entry.slug}/`,
      }))
    )
    .filter((c) => c.alias.length >= 4)
    .sort((a, b) => b.alias.length - a.alias.length);

  let html = text;

  for (const item of candidates) {
    if (linkedSlugs.size >= maxLinks) break;
    if (linkedSlugs.has(item.slug)) continue;

    // Per artisti e quartieri: prima lettera maiuscola obbligatoria (niente match su "fontana", "lotto", ecc.)
    const requireCapital = item.type === 'artist' || item.type === 'district';
    const aliasPattern = requireCapital
      ? item.alias
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
      : item.alias;

    const escaped = aliasPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const flags = requireCapital ? '' : 'i';
    const regex = new RegExp(`(?<![\\wÀ-ÿ-])(${escaped})(?![\\wÀ-ÿ-])(?![^<]*>)`, flags);

    if (regex.test(html)) {
      html = html.replace(
        regex,
        `<a href="${item.url}" class="ng-inline-taxonomy-link">$1</a>`
      );
      linkedSlugs.add(item.slug);
    }
  }

  return html;
}

export function extractDistrictsFromEssentials(
  ess: any,
  lang: Lang
): TaxonomyEntry[] {
  const raw = String(
    ess?.[`districts_${lang}`] || ess?.[`districts_${lang.toUpperCase()}`] || ''
  ).trim();
  if (!raw) return [];

  const entries: TaxonomyEntry[] = [];
  const seen = new Set<string>();

  // Estrae tutti i titoli tra **...** (es. **Oltrarno**, **Centro Storico**, **Sant'Ambrogio**)
  const matches = raw.matchAll(/\*\*(.+?)\*\*/g);
  for (const m of matches) {
    const label = m[1].replace(/["“”]/g, '').trim();
    const slug = slugifyTerm(label);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);

    entries.push({
      slug,
      type: 'district',
      label,
      aliases: [label],
    });
  }

  return entries;
}