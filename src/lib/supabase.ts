import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.PUBLIC_SUPABASE_URL,
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY
);

export type Lang = 'it' | 'en';

export const CITY_NAMES: Record<string, { it: string; en: string }> = {
  roma: { it: 'Roma', en: 'Rome' },
  firenze: { it: 'Firenze', en: 'Florence' },
  venezia: { it: 'Venezia', en: 'Venice' },
  milano: { it: 'Milano', en: 'Milan' },
  napoli: { it: 'Napoli', en: 'Naples' },
};

export function getCityLabel(citySlug: string, lang: Lang): string {
  const key = citySlug.toLowerCase().trim();
  return CITY_NAMES[key]?.[lang] || key.charAt(0).toUpperCase() + key.slice(1);
}

export function getMediaUrl(folder: 'pois' | 'essentials' | 'itineraries', city: string, id: string, file = 'cover.jpg') {
  if (!file) return '/placeholder.jpg';
  if (file.startsWith('http')) return file;
  const cleanCity = city.toLowerCase().trim();
  if (folder === 'essentials') {
    return `${import.meta.env.PUBLIC_STORAGE_BASE_URL}/city/${cleanCity}/${file}`;
  }
  return `${import.meta.env.PUBLIC_STORAGE_BASE_URL}/${folder}/${cleanCity}/${id}/${file}`;
}

export async function getPublishedEssentials() {
  const { data, error } = await supabase
    .from('essentials')
    .select(`
      city, poi_type, card_images, viator_destination_id, lat, lng,
      intro_it, intro_en, description_it, description_en,
      districts_it, districts_en, did_you_know_it, did_you_know_en,
      tips_it, tips_en, getting_there_it, getting_there_en,
      moving_around_it, moving_around_en,
      station_name, station_address, airport_name, airport_address,
      touristpass_name, touristpass_description, touristpass_url
    `)
    .eq('isPublished', true)
    .not('city', 'is', null);
  if (error) throw error;
  return data ?? [];
}

export async function getPublishedFreePois() {
  const { data, error } = await supabase
    .from('pois')
    .select(`
      poi_id, city, lat, lng, poi_type, tag, card_images,
      has_copyright, copyright_data, average_visit_duration,
      style, artist, has_ticket, viator_product_id,
      name_it, name_en, intro_it, intro_en,
      desc_free_it, desc_free_en,
      did_you_know_1_it, did_you_know_1_en,
      address, opening_times, image_captions
    `)
    .eq('isPublished', true)
    .not('city', 'is', null);
  if (error) throw error;
  return (data ?? []).filter((p) => p.city && p.city.trim() !== '');
}

export async function getPublishedItineraries() {
  const { data, error } = await supabase
    .from('itineraries')
    .select(`
      itinerary_id, poi_list, city, img_url, tag,
      name_it, name_en, description_it, description_en
    `)
    .eq('isPublished', true)
    .not('city', 'is', null);
  if (error) throw error;
  return (data ?? []).filter((i) => i.city && i.city.trim() !== '');
}