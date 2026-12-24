import { t, type Lang } from './i18n';

const TAG_KEY_ALIASES: Record<string, string> = {
  monuments: 'landmarks',
  hidden_gems: 'hidden_gem',
  museums: 'art_museums',
  dolci_gelati: 'pastries_icecreams',
  ice_cream: 'pastries_icecreams',
  pastry: 'pastries_icecreams',
  gourmet: 'delicatessen',
};

const TAG_BADGE_COLORS: Record<string, string> = {
  hidden_gem: 'badge-turquoise',
  wow_views: 'badge-turquoise',
  day_trip: 'badge-turquoise',
  churches: 'badge-tangerine',
  epic_story: 'badge-tangerine',
  castels: 'badge-tangerine',
  archeology: 'badge-tangerine',
  craftsmanship: 'badge-tangerine',
  delicatessen: 'badge-tangerine',
  local_cuisine: 'badge-tangerine',
  oasis_peace: 'badge-green',
  fai_landmark: 'badge-green',
};

export const HIDDEN_SYSTEM_TAGS = new Set(['preview', 'experiences_and_flavors']);

export function translateTag(rawTag: string, lang: Lang): { label: string; badgeClass: string } {
  const rawKey = rawTag.trim().toLowerCase();
  const normalizedKey = TAG_KEY_ALIASES[rawKey] || rawKey;
  const badgeClass = TAG_BADGE_COLORS[normalizedKey] || 'badge-purple';

  // Cerca la traduzione ufficiale nella sezione "Map" dei 5 file JSON
  const jsonPath = `Map.${normalizedKey}`;
  const translated = t(lang, jsonPath, undefined, '');

  if (translated && translated !== jsonPath) {
    return { label: translated, badgeClass };
  }

  // Fallback Sentence case se il tag non è presente nei JSON
  const clean = normalizedKey.replace(/_/g, ' ');
  const label = clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
  return { label, badgeClass };
}

const PAGINATION_TEMPLATES: Record<Lang, string> = {
  it: 'Pagina {page} di {totalPages}',
  en: 'Page {page} of {totalPages}',
  es: 'Página {page} de {totalPages}',
  fr: 'Page {page} sur {totalPages}',
  de: 'Seite {page} von {totalPages}',
};

export function getPaginationTemplate(lang: Lang): string {
  return PAGINATION_TEMPLATES[lang] || PAGINATION_TEMPLATES.en;
}