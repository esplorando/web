import { translateTag, HIDDEN_SYSTEM_TAGS } from './translations';
import { getMediaUrl, type Lang } from './supabase';
import { getLocalizedField } from './i18n';

export const PRIORITY_FILTER_TAGS = [
  'fai_landmark',
  'day_trip',
  'masterpieces',
  'hidden_gem',
  'art_museums',
  'churches',
  'monuments',
  'landmarks',
  'epic_story',
  'castels',
  'archeology',
  'wow_views',
  'oasis_peace',
  'local_cuisine',
  'craftsmanship',
  'delicatessen',
  'pastries_icecreams',
];

export function extractCleanTags(item: any): string[] {
  let rawTags: string[] = Array.isArray(item.tag)
    ? item.tag.map((t: any) => String(t))
    : item.tag
      ? [String(item.tag)]
      : [];

  if (rawTags.length === 1 && rawTags[0].includes(',')) {
    rawTags = rawTags[0].split(',').map((e) => e.trim());
  }

  return Array.from(
    new Set(
      rawTags
        .map((t) => t.toLowerCase().trim())
        .filter((t) => t && !HIDDEN_SYSTEM_TAGS.has(t))
    )
  );
}

export function getMarkerIconBase(cleanTags: string[], poiType: string): string {
  if (poiType === 'day_trip' || cleanTags.includes('day_trip')) return 'ico_day_trip';
  if (cleanTags.includes('hidden_gem') || cleanTags.includes('hidden_gems')) return 'ico_hidden_gems';
  if (poiType === 'fai_landmark' || cleanTags.includes('fai_landmark')) return 'ico_fai_landmark';
  if (cleanTags.includes('oasis_peace')) return 'ico_oasis_peace';
  if (cleanTags.includes('wow_views')) return 'ico_wow_views';
  if (cleanTags.includes('epic_story')) return 'ico_epic_story';
  if (cleanTags.includes('art_museums') || cleanTags.includes('museums')) return 'ico_art_museums';
  if (cleanTags.includes('churches')) return 'ico_churches';
  if (cleanTags.includes('craftsmanship')) return 'ico_craftsmanship';
  if (cleanTags.includes('gourmet') || cleanTags.includes('delicatessen')) return 'ico_delicatessen';
  if (cleanTags.includes('dolci_gelati') || cleanTags.includes('ice_cream') || cleanTags.includes('pastry')) return 'ico_sweets';
  if (cleanTags.includes('local_cuisine')) return 'ico_local_cuisine';
  return 'ico_masterpieces';
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function enrichCityPois(
  cityPois: any[],
  city: string,
  lang: Lang,
  refCoords?: { lat: number; lng: number }
) {
  return cityPois.map((p: any) => {
    const cleanTags = extractCleanTags(p);
    const badges = cleanTags.slice(0, 2).map((tag) => translateTag(tag, lang));
    const pLat = Number(p.lat);
    const pLng = Number(p.lng);
    const distMeters =
      refCoords?.lat && refCoords?.lng && pLat && pLng
        ? haversineMeters(refCoords.lat, refCoords.lng, pLat, pLng)
        : Infinity;

    return {
      ...p,
      cleanTags,
      badges,
      localizedName: getLocalizedField(p, 'name', lang),
      localizedIntro: getLocalizedField(p, 'intro', lang) || '',
      localizedDesc: getLocalizedField(p, 'description', lang) || '',
      thumb: getMediaUrl('pois', city, p.poi_id, p.card_images?.[0] || 'cover.jpg'),
      distMeters,
      distLabel: Number.isFinite(distMeters) ? formatDistance(distMeters) : '',
    };
  });
}

export function buildAvailableFilterTags(pois: any[], lang: Lang) {
  const presentTagSet = new Set<string>();
  pois.forEach((p: any) => p.cleanTags.forEach((t: string) => presentTagSet.add(t)));

  return [
    ...PRIORITY_FILTER_TAGS.filter((t) => presentTagSet.has(t)),
    ...Array.from(presentTagSet).filter((t) => !PRIORITY_FILTER_TAGS.includes(t)),
  ].map((tagKey) => ({
    key: tagKey,
    label: translateTag(tagKey, lang).label,
  }));
}

export function buildPoiMapMarkers(enrichedPois: any[], city: string, lang: Lang, currentPoiId?: string) {
  return enrichedPois
    .filter((p: any) => p.lat && p.lng)
    .map((p: any) => {
      const poiType = String(p.poi_type || '').toLowerCase().trim();
      return {
        id: p.poi_id,
        isCurrent: currentPoiId ? p.poi_id === currentPoiId : false,
        badges: p.badges,
        name: p.localizedName,
        intro: p.localizedIntro,
        lat: Number(p.lat),
        lng: Number(p.lng),
        iconBase: getMarkerIconBase(p.cleanTags, poiType),
        url: `/${lang}/${city}/${p.poi_id}/`,
        image: p.thumb,
      };
    });
}

export function buildTouristAttractionSchema(params: {
  poi: any;
  name: string;
  intro: string;
  coverUrl: string;
  cityLabel: string;
}) {
  const { poi, name, intro, coverUrl, cityLabel } = params;
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name,
    description: intro,
    image: coverUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: poi.address || '',
      addressLocality: cityLabel,
      addressCountry: 'IT',
    },
    geo:
      poi.lat && poi.lng
        ? {
            '@type': 'GeoCoordinates',
            latitude: poi.lat,
            longitude: poi.lng,
          }
        : undefined,
  };
}