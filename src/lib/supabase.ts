import { createClient } from '@supabase/supabase-js';
import { getLocalizedCityName, type Lang } from './i18n';

export type { Lang };

export const supabase = createClient(
  import.meta.env.PUBLIC_SUPABASE_URL,
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY
);

export function getCityLabel(citySlug: string, lang: Lang = 'it'): string {
  return getLocalizedCityName(citySlug, lang);
}

export interface MediaTransformOptions {
  width?: number;
  quality?: number;
}

export function optimizeSupabaseImageUrl(
  rawUrl: string,
  options?: MediaTransformOptions
): string {
  if (!rawUrl || !options?.width) return rawUrl;
  if (!rawUrl.includes('/storage/v1/object/public/')) return rawUrl;

  const quality = options.quality ?? 80;
  const renderUrl = rawUrl.replace(
    '/storage/v1/object/public/',
    '/storage/v1/render/image/public/'
  );
  const sep = renderUrl.includes('?') ? '&' : '?';
  return `${renderUrl}${sep}width=${options.width}&quality=${quality}`;
}

export function getMediaUrl(
  folder: 'pois' | 'essentials' | 'itineraries',
  city: string,
  id: string,
  file = 'cover.jpg',
  options?: MediaTransformOptions
) {
  if (!file) return '/placeholder.jpg';

  const cleanCity = city.toLowerCase().trim();
  const base = String(import.meta.env.PUBLIC_STORAGE_BASE_URL || '').replace(/\/+$/, '');
  const fullUrl = file.startsWith('http')
    ? file
    : folder === 'essentials'
      ? `${base}/city/${cleanCity}/${file}`
      : `${base}/${folder}/${cleanCity}/${id}/${file}`;

  // Se chiedi 1600px (Hero / Galleria HD) o non specifichi width, servi il master originale senza ricompressione
  if (!options?.width || options.width >= 1600) {
    return fullUrl;
  }

  return optimizeSupabaseImageUrl(fullUrl, options);
}

let essentialsPromise: Promise<any[]> | null = null;
let freePoisPromise: Promise<any[]> | null = null;
let itinerariesPromise: Promise<any[]> | null = null;

export function getPublishedEssentials() {
  if (!essentialsPromise) {
    essentialsPromise = (async () => {
      const { data, error } = await supabase
        .from('essentials')
        .select(`
          city, poi_type, card_images, viator_destination_id, lat, lng,
          last_sync_timestamp,
          intro_it, intro_en, intro_de, intro_es, intro_fr,
          description_it, description_en, description_de, description_es, description_fr,
          districts_it, districts_en, districts_de, districts_es, districts_fr,
          did_you_know_it, did_you_know_en, did_you_know_de, did_you_know_es, did_you_know_fr,
          tips_it, tips_en, tips_de, tips_es, tips_fr,
          getting_there_it, getting_there_en, getting_there_de, getting_there_es, getting_there_fr,
          moving_around_it, moving_around_en, moving_around_de, moving_around_es, moving_around_fr,
          station_name, station_address, station_lat, station_lng,
          airport_name, airport_address, airport_lat, airport_lng,
          touristpass_name, touristpass_description, touristpass_url,
          touristpass_description_en, 
          touristpass_description_es, 
          touristpass_description_fr, 
          touristpass_description_de
        `)
        .eq('isPublished', true)
        .not('city', 'is', null)
        .order('last_sync_timestamp', { ascending: false, nullsFirst: false });
      if (error) {
        essentialsPromise = null;
        throw error;
      }
      return data ?? [];
    })();
  }
  return essentialsPromise;
}

export function getPublishedFreePois() {
  if (!freePoisPromise) {
    freePoisPromise = (async () => {
      const { data, error } = await supabase
        .from('pois')
        .select(`
          poi_id, city, lat, lng, poi_type, tag, card_images,
          has_copyright, copyright_data, average_visit_duration,
          style, artist, district, has_ticket, viator_product_id,
          name_it, name_en, name_de, name_es, name_fr,
          intro_it, intro_en, intro_de, intro_es, intro_fr,
          desc_free_it, desc_free_en, desc_free_de, desc_free_es, desc_free_fr,
          did_you_know_1_it, did_you_know_1_en, did_you_know_1_de, did_you_know_1_es, did_you_know_1_fr,
          address, opening_times, image_captions
        `)
        .eq('isPublished', true)
        .not('city', 'is', null);
      if (error) {
        freePoisPromise = null;
        throw error;
      }
      return (data ?? []).filter((p) => p.city && p.city.trim() !== '');
    })();
  }
  return freePoisPromise;
}

export function getPublishedItineraries() {
  if (!itinerariesPromise) {
    itinerariesPromise = (async () => {
      const { data, error } = await supabase
        .from('itineraries')
        .select(`
          itinerary_id, poi_list, city, img_url, tag,
          name_it, name_en, name_de, name_es, name_fr,
          description_it, description_en, description_de, description_es, description_fr
        `)
        .eq('isPublished', true)
        .not('city', 'is', null);
      if (error) {
        itinerariesPromise = null;
        throw error;
      }
      return (data ?? []).filter((i) => i.city && i.city.trim() !== '');
    })();
  }
  return itinerariesPromise;
}

const cityEssentialJpgsCache = new Map<string, string[]>();

export async function getCityEssentialJpgs(
  citySlug: string,
  cardImagesField?: any,
  opts?: { width?: number; quality?: number }
): Promise<string[]> {
  const slug = (citySlug || '').toLowerCase().trim();
  const cacheKey = `${slug}_${opts?.width || 0}_${opts?.quality || 0}`;
  if (cityEssentialJpgsCache.has(cacheKey)) {
    return cityEssentialJpgsCache.get(cacheKey)!;
  }

  const isJpg = (name: string) => /\.(jpe?g)$/i.test(name.trim());
  let jpgFiles: string[] = [];

  // 1. Legge i file .jpg reali in `esplorando-media/city/{slug}`
  try {
    const { data, error } = await supabase.storage
      .from('esplorando-media')
      .list(`city/${slug}`, {
        limit: 50,
        sortBy: { column: 'name', order: 'asc' },
      });

    if (!error && Array.isArray(data)) {
      jpgFiles = data
        .map((f) => f.name)
        .filter((name) => name && isJpg(name));
    }
  } catch {
    // fallback sotto
  }

  // 2. Fallback sull'array `card_images` della tabella `essentials` (solo .jpg)
  if (jpgFiles.length === 0 && Array.isArray(cardImagesField)) {
    jpgFiles = cardImagesField
      .map((f: any) => String(f || '').trim())
      .filter((name: string) => name && isJpg(name));
  }

  if (jpgFiles.length === 0) {
    jpgFiles = ['cover.jpg'];
  }

  // Mette `cover.jpg` sempre per primo come immagine hero principale
  jpgFiles.sort((a, b) => {
    if (a.toLowerCase() === 'cover.jpg') return -1;
    if (b.toLowerCase() === 'cover.jpg') return 1;
    return a.localeCompare(b);
  });

  const urls = jpgFiles.map((fileName) =>
    getMediaUrl('essentials', slug, '', fileName, opts)
  );

  cityEssentialJpgsCache.set(cacheKey, urls);
  return urls;
}