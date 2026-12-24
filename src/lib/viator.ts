import { t, type Lang } from './i18n';

const VIATOR_LOCALE_MAP: Record<Lang, string> = {
  it: 'it-IT',
  en: 'en-US',
  de: 'de-DE',
  es: 'es-ES',
  fr: 'fr-FR',
};

const VIATOR_CITY_PATH_MAP: Record<string, string> = {
  roma: 'Rome',
  firenze: 'Florence',
  venezia: 'Venice',
  milano: 'Milan',
  napoli: 'Naples',
  bologna: 'Bologna',
};

export interface ViatorTour {
  productCode: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  currency: string;
  reviewsCount: number;
  rating: number;
  durationMins: number;
  image: string;
  bookingUrl: string;
  city: string;
  categoryTag: number; // 12046 | 11901 | 12075 | 11889
  hasMobileTicket: boolean;
  languagesLabel: string;
  usefulInfo: string;
}

export function getViatorCategories(lang: Lang) {
  return [
    { tag: 12046, label: t(lang, 'Tickets.Guided_tours') },
    { tag: 11901, label: t(lang, 'Tickets.Exhibitions') },
    { tag: 12075, label: t(lang, 'Tickets.Walking_tours') },
    { tag: 11889, label: t(lang, 'Tickets.Day_Trips') },
  ];
}

const CITY_DEST_FALLBACK: Record<string, string> = {
  roma: '511',
  firenze: '519',
  venezia: '522',
  milano: '512',
  napoli: '508',
};

// Tag numerici Viator indipendenti dalla lingua:
// 12046 = Guided tours | 11901 = Exhibitions & Galleries | 12075 = Walking tours | 11889 = Day Trips
export const URBAN_VIATOR_CATEGORY_TAGS = new Set<number>([12046, 11901, 12075]);

export const EXCLUDED_TOUR_KEYWORDS = [
  // Fotografi / Photoshoot (IT / EN / DE / FR / ES)
  'fotograf',
  'photoshoot',
  'photo shoot',
  'photographer',
  'fotoshooting',
  'séance photo',
  'photographe',
  'sesión de fotos',
  'fotógrafo',
  'con foto',
  // Audio guide / Self-guided
  'audio tour',
  'audio guide',
  'audioguida',
  'audioguide',
  'audioguía',
  'autoguidat',
  'self-guided',
  'self guided',
  'selbstgeführt',
  'autonome',
  'autoguidada',
  // Transfer / Noleggio / Deposito bagagli (IT / EN / DE / FR / ES)
  'transfer',
  'flughafentransfer',
  'traslado',
  'transfert',
  'noleggio',
  'rental',
  'verleih',
  'location de',
  'alquiler',
  'deposito bagagli',
  'luggage',
  'gepäckaufbewahrung',
  'consigne à bagages',
  'consigna de equipaje',
  // Mezzi & Golf cart (IT / EN / DE / FR / ES)
  'segway',
  'e-bike',
  'monopattino',
  'trottinette',
  'patinete',
  'golf cart',
  'golfcart',
  'golf-cart',
  'golf carrello',
  'golfwagen',
  'golf warenkorb',
  'golf-warenkorb',
  'voiturette de golf',
  'voiture de golf',
  'carrito de golf',
  'coche de golf',
  'vespa',
  'scooter',
  'fiat 500',
  // Bus turistici / Hop-on hop-off (IT / EN / DE / FR / ES)
  'hop on hop off',
  'hop-on hop-off',
  'hop-on, hop-off',
  'big bus',
  'open bus',
  'city sightseeing',
  'stadtrundfahrt',
  'bus touristique',
  'autobús turístico',
  'autobus turistico',
  // Altro non pertinente
  'open bar',
  'running',
  'jogging',
  'stadio',
  'stadium',
  'barca',
  'boat',
  'crociera',
  'cruise',
  'shopping',
  'outlet',
  'personal shopper',
  'fashion',
  'moda',
  'cooking',
  'corso di cucina',
  'corsi di cucina',
  'lezione di cucina',
  'lezioni di cucina',
  'pasta making',
  'pizza making',
  'tiramisu making',
  'culinary class',
  'clase de cocina',
  'taller de cocina',
  'cours de cuisine',
  'atelier de cuisine',
  'kochkurs',
];

const GENERIC_EXCURSION_KEYWORDS = [
  'escursione',
  'gita',
  'day trip',
  'excursion',
  'dintorni',
  'surroundings',
  'outskirts',
  'countryside',
  'campagna',
];

const STOP_WORDS = new Set([
  'tour', 'visita', 'guidata', 'guidato', 'guided', 'gita', 'giorno',
  'day', 'trip', 'escursione', 'excursion', 'mezza', 'giornata', 'half',
  'full', 'privato', 'private', 'piccoli', 'gruppi', 'small', 'group',
  'con', 'per', 'tra', 'nel', 'nella', 'nei', 'nelle', 'del', 'della',
  'delle', 'degli', 'dei', 'dal', 'dalla', 'una', 'uno', 'gli', 'che',
  'from', 'with', 'and', 'the', 'for', 'into', 'villa', 'castello',
  'parco', 'centro', 'storico', 'antico', 'antica', 'unesco', 'auto',
  'treno', 'train', 'bus', 'pranzo', 'lunch', 'biglietti', 'tickets',
  'ingresso', 'entrata', 'entry', 'skip', 'line', 'saltafila', 'partenza',
]);

function getCityAliases(citySlug: string): Set<string> {
  const c = citySlug.toLowerCase().trim();
  const aliases = new Set<string>(c ? [c] : []);
  if (c === 'roma') aliases.add('rome');
  if (c === 'firenze') aliases.add('florence');
  if (c === 'venezia') aliases.add('venice');
  if (c === 'milano') aliases.add('milan');
  if (c === 'napoli') aliases.add('naples');
  if (c === 'torino') aliases.add('turin');
  if (c === 'genova') aliases.add('genoa');
  return aliases;
}

function getCityDeparturePhrases(citySlug: string): string[] {
  const aliases = getCityAliases(citySlug);
  const phrases: string[] = [];
  for (const name of aliases) {
    phrases.push(`da ${name}`, `from ${name}`, `desde ${name}`, `depuis ${name}`, `ab ${name}`);
  }
  return phrases;
}

const URBAN_ONLY_EXCLUDED_KEYWORDS = [
  'barca',
  'boat',
  'crociera',
  'cruise',
];

export function isExcludedViatorTour(
  tour: { title?: string; description?: string; durationMins?: number; categoryTag?: string | number },
  citySlug = ''
): boolean {
  const title = String(tour?.title || '').toLowerCase();
  const desc = String(tour?.description || '').toLowerCase();
  const hay = `${title} ${desc}`;
  const isDayTrip = String(tour?.categoryTag || '') === '11889';

  // 1. Esclude sempre tipologie non pertinenti (shopping, foto, audio guide, mezzi, stadi)
  if (EXCLUDED_TOUR_KEYWORDS.some((kw) => hay.includes(kw))) {
    return true;
  }

  // Esclude gite in barca solo nei tour urbani (non nelle escursioni ai laghi/isole vicine)
  if (!isDayTrip && URBAN_ONLY_EXCLUDED_KEYWORDS.some((kw) => hay.includes(kw))) {
    return true;
  }

  // 2. Filtro distanza tramite durata: max 10,5h (630 min) per le escursioni, max 8h (480 min) per i tour urbani
  const mins = Number(tour?.durationMins) || 0;
  const maxDuration = isDayTrip ? 630 : 480;
  if (mins > maxDuration) {
    return true;
  }

  const tripIndicators = [...GENERIC_EXCURSION_KEYWORDS, ...getCityDeparturePhrases(citySlug)];
  const looksLikeExcursion = tripIndicators.some((kw) => hay.includes(kw));

  // 3. Coerenza tra categoria "Escursioni" (11889) e visite urbane
  if (isDayTrip) {
    if (mins > 0 && mins < 180) return true;
    if (hay.includes('walking tour') || hay.includes('tour a piedi') || hay.includes('free tour')) {
      return true;
    }
    if (!looksLikeExcursion) return true;
  } else if (looksLikeExcursion) {
    return true;
  }

  return false;
}

function deduplicateExcursionsBySubject(tours: ViatorTour[], citySlug: string): ViatorTour[] {
  const cityStopWords = getCityAliases(citySlug);
  const seenTokens = new Set<string>();
  const result: ViatorTour[] = [];

  for (const tour of tours) {
    if (tour.categoryTag !== 11889) {
      result.push(tour);
      continue;
    }

    const tokens = tour.title
      .toLowerCase()
      .replace(/[^a-zà-ÿ0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 5 && !STOP_WORDS.has(w) && !cityStopWords.has(w));

    if (tokens.some((token) => seenTokens.has(token))) {
      continue;
    }

    tokens.forEach((token) => seenTokens.add(token));
    result.push(tour);
  }

  return result;
}

function slugifyTitle(text: string): string {
  return (
    (text || 'tour')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tour'
  );
}

function buildDirectViatorProductUrl(
  productCode: string,
  title: string,
  citySlug: string,
  destStr: string,
  lang: Lang,
  rawApiUrl?: string
): string {
  const locale = VIATOR_LOCALE_MAP[lang] || 'it-IT';
  const localePrefix = lang === 'en' ? '' : `/${locale}`;
  const citySegment = VIATOR_CITY_PATH_MAP[citySlug] || 'Italy';
  const titleSlug = slugifyTitle(title);

  let pid = 'P00294318';
  let mcid = '42383';
  if (rawApiUrl && rawApiUrl.includes('?')) {
    const params = new URLSearchParams(rawApiUrl.split('?')[1]);
    if (params.get('pid')) pid = params.get('pid')!;
    if (params.get('mcid')) mcid = params.get('mcid')!;
  }
  const trackingParams = `pid=${encodeURIComponent(pid)}&mcid=${encodeURIComponent(mcid)}`;

  if (rawApiUrl && rawApiUrl.includes('/tours/')) {
    const withoutQuery = rawApiUrl.split('?')[0];
    const toursIndex = withoutQuery.indexOf('/tours/');
    const toursPath = withoutQuery.slice(toursIndex);
    return `https://www.viator.com${localePrefix}${toursPath}?${trackingParams}`;
  }

  return `https://www.viator.com${localePrefix}/tours/${citySegment}/${titleSlug}/d${destStr}-${encodeURIComponent(productCode)}?${trackingParams}`;
}

export async function searchViatorCityTours(
  citySlug: string,
  destinationId?: string | number | null,
  fallbackImages: string[] = [],
  lang: Lang = 'it',
  maxPrice = 100,
  minPrice = 30
): Promise<ViatorTour[]> {
  const apiKey =
    import.meta.env.PUBLIC_VIATOR_API_KEY ||
    import.meta.env.VIATOR_API_KEY ||
    (typeof process !== 'undefined' ? process.env.PUBLIC_VIATOR_API_KEY || process.env.VIATOR_API_KEY : '') ||
    '';

  const cleanCity = citySlug.toLowerCase().trim();
  const rawDest = String(destinationId || '').replace(/^d/i, '').trim();
  const destStr = rawDest || CITY_DEST_FALLBACK[cleanCity] || '';

  if (!apiKey || !destStr) return [];

  const resultsMap = new Map<string, ViatorTour>();

  await Promise.all(
    getViatorCategories(lang).map(async (cat) => {
      try {
        const response = await fetch('https://api.viator.com/partner/products/search', {
          method: 'POST',
          headers: {
            'exp-api-key': apiKey,
            'Accept': 'application/json;version=2.0',
            'Accept-Language': VIATOR_LOCALE_MAP[lang] || 'it-IT',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            filtering: {
              destination: destStr,
              tags: [cat.tag],
              lowestPrice: minPrice,
              highestPrice: maxPrice,
            },
            sorting: {
              sort: 'TRAVELER_RATING',
              order: 'DESCENDING',
            },
            pagination: {
              start: 1,
              count: 25,
            },
            currency: 'EUR',
          }),
        });

        if (!response.ok) return;
        const data = await response.json();
        const products = Array.isArray(data.products) ? data.products : [];

        for (const p of products) {
          const fromPrice = Number(p.pricing?.summary?.fromPrice || 0);
          if (fromPrice < minPrice || (maxPrice > 0 && fromPrice > maxPrice)) continue;

          const code = String(p.productCode || '').trim();
          if (!code || resultsMap.has(code)) continue;

          const title = String(p.title || '');
          const description = String(p.description || '');
          const durationMins = Number(
            p.duration?.fixedDurationInMinutes || p.duration?.variableDurationFromMinutes || 0
          );

          if (
            isExcludedViatorTour(
              { title, description, durationMins, categoryTag: cat.tag },
              cleanCity
            )
          ) {
            continue;
          }

          let imageUrl = '';
          const images = Array.isArray(p.images) ? p.images : [];
          const coverImg = images.find((img: any) => img.isCover) || images[0];
          if (coverImg?.variants?.length) {
            const sorted = [...coverImg.variants].sort((a: any, b: any) => (b.width || 0) - (a.width || 0));
            const ideal = sorted.find((v: any) => v.width <= 800) || sorted[0];
            imageUrl = ideal?.url || '';
          }

          const flags: string[] = Array.isArray(p.flags) ? p.flags : [];
          const hasMobileTicket =
            p.ticketInfo?.ticketTypes?.includes('MOBILE_ONLY') || flags.includes('FREE_CANCELLATION');

          resultsMap.set(code, {
            productCode: code,
            title,
            description,
            price: fromPrice,
            originalPrice: Number(p.pricing?.summary?.fromPriceBeforeDiscount || 0),
            currency: 'EUR',
            reviewsCount: Number(p.reviews?.totalReviews || 0),
            rating: Number(p.reviews?.combinedAverageRating || 0),
            durationMins,
            image: imageUrl || fallbackImages[0] || '/images/bkg_artcities.png',
            bookingUrl: buildDirectViatorProductUrl(
              code,
              title,
              cleanCity,
              destStr,
              lang,
              String(p.productUrl || '')
            ),
            city: cleanCity,
            categoryTag: cat.tag,
            hasMobileTicket,
            languagesLabel: '',
            usefulInfo: flags.includes('LIKELY_TO_SELL_OUT')
              ? t(lang, 'Tickets.Likely_To_Sell_Out')
              : '',
          });
        }
      } catch (err) {
        console.error(`[Viator] Errore tag ${cat.tag} per ${cleanCity}:`, err);
      }
    })
  );

  const sorted = Array.from(resultsMap.values()).sort((a, b) => b.reviewsCount - a.reviewsCount);
  return deduplicateExcursionsBySubject(sorted, cleanCity);
}

export async function getViatorProductUrl(
  productCode?: string | null,
  lang: Lang = 'it',
  fallbackName?: string | null,
  storedUrl?: string | null,
  citySlug = 'roma'
): Promise<string> {
  const cleanStored = String(storedUrl || '').trim();
  const code = String(productCode || '').trim();
  const cleanCity = citySlug.toLowerCase().trim();
  const destStr = CITY_DEST_FALLBACK[cleanCity] || '511';
  const locale = VIATOR_LOCALE_MAP[lang] || 'it-IT';
  const localePrefix = lang === 'en' ? '' : `/${locale}`;

  if (cleanStored && cleanStored.startsWith('http') && cleanStored.includes('/tours/')) {
    return buildDirectViatorProductUrl(
      code || 'tour',
      String(fallbackName || 'tour'),
      cleanCity,
      destStr,
      lang,
      cleanStored
    );
  }

  if (code) {
    return buildDirectViatorProductUrl(
      code,
      String(fallbackName || 'tour'),
      cleanCity,
      destStr,
      lang,
      cleanStored
    );
  }

  const query = String(fallbackName || '').trim();
  return query
    ? `https://www.viator.com${localePrefix}/search/${encodeURIComponent(query)}`
    : `https://www.viator.com${localePrefix}/`;
}

export async function getPoiSidebarTours(params: {
  poi: any;
  city: string;
  ess: any;
  name: string;
  coverUrl: string;
  viatorDirectUrl: string;
  lang: Lang;
}): Promise<any[]> {
  const { poi, city, ess, name, coverUrl, viatorDirectUrl, lang } = params;
  const pAny = poi as any;
  const storedViatorUrl =
    pAny.viator_url ||
    pAny.viator_product_url ||
    pAny.extra?.viator_url ||
    pAny.extra?.viator_product_url ||
    '';

  const hasPoiTour = Boolean(poi.has_ticket || pAny.viator_product_id || storedViatorUrl);
  if (!hasPoiTour) return [];

  let matchedTour: any = null;
  const cityImages = Array.isArray(ess?.card_images) ? ess.card_images : ['cover.jpg'];
  const cityTours = await searchViatorCityTours(city, ess?.viator_destination_id, cityImages, lang);

  if (pAny.viator_product_id) {
    matchedTour = cityTours.find(
      (tour: any) => String(tour.productCode || '').trim() === String(pAny.viator_product_id).trim()
    );
  }

  if (!matchedTour && (pAny.viator_product_id || storedViatorUrl)) {
    matchedTour = await getViatorProductDetails(
      String(pAny.viator_product_id || storedViatorUrl),
      city,
      coverUrl,
      lang
    );
  }

  if (!matchedTour && cityTours.length > 0) {
    const stopWords = new Set([
      'basilica',
      'chiesa',
      'palazzo',
      'museo',
      'piazza',
      'santa',
      'santo',
      'della',
      'delle',
      'degli',
    ]);
    const keywords = name
      .toLowerCase()
      .replace(/[^a-zà-ÿ0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w));

    matchedTour =
      cityTours.find((tour) => {
        const hay = `${tour.title} ${tour.description}`.toLowerCase();
        return keywords.some((kw) => hay.includes(kw));
      }) || cityTours[0];
  }

  return [
    matchedTour || {
      title: name,
      image: coverUrl,
      price: 0,
      bookingUrl: viatorDirectUrl,
    },
  ];
}

export async function getViatorProductDetails(
  productCodeOrUrl: string,
  citySlug: string,
  fallbackImage: string,
  lang: Lang = 'it'
): Promise<ViatorTour | null> {
  const apiKey =
    import.meta.env.PUBLIC_VIATOR_API_KEY ||
    import.meta.env.VIATOR_API_KEY ||
    (typeof process !== 'undefined' ? process.env.PUBLIC_VIATOR_API_KEY || process.env.VIATOR_API_KEY : '') ||
    '';

  const raw = String(productCodeOrUrl || '').trim();
  if (!apiKey || !raw) return null;

  let code = raw;
  if (raw.startsWith('http')) {
    const match = raw.match(/\/d\d+-([A-Za-z0-9]+)/);
    code = match ? match[1] : '';
  }
  if (!code) return null;

  const cleanCity = citySlug.toLowerCase().trim();
  const destStr = CITY_DEST_FALLBACK[cleanCity] || '511';

  try {
    const res = await fetch(`https://api.viator.com/partner/products/${encodeURIComponent(code)}`, {
      method: 'GET',
      headers: {
        'exp-api-key': apiKey,
        'Accept': 'application/json;version=2.0',
        'Accept-Language': VIATOR_LOCALE_MAP[lang] || 'it-IT',
      },
    });
    if (!res.ok) return null;

    const p = await res.json();
    const title = String(p.title || '');
    if (!title) return null;

    let imageUrl = '';
    const images = Array.isArray(p.images) ? p.images : [];
    const coverImg = images.find((img: any) => img.isCover) || images[0];
    if (coverImg?.variants?.length) {
      const sorted = [...coverImg.variants].sort((a: any, b: any) => (b.width || 0) - (a.width || 0));
      const ideal = sorted.find((v: any) => v.width <= 800) || sorted[0];
      imageUrl = ideal?.url || '';
    }

    let fromPrice = Number(p.pricing?.summary?.fromPrice || 0);
    if (!fromPrice) {
      const priceRes = await fetch(`https://api.viator.com/partner/availability/schedules/${encodeURIComponent(code)}`, {
        method: 'GET',
        headers: {
          'exp-api-key': apiKey,
          'Accept': 'application/json;version=2.0',
        },
      });
      if (priceRes.ok) {
        const priceData = await priceRes.json();
        fromPrice = Number(priceData.summary?.fromPrice || 0);
      }
    }

    const flags: string[] = Array.isArray(p.flags) ? p.flags : [];

    return {
      productCode: code,
      title,
      description: String(p.description || ''),
      price: fromPrice,
      originalPrice: 0,
      currency: 'EUR',
      reviewsCount: Number(p.reviews?.totalReviews || 0),
      rating: Number(p.reviews?.combinedAverageRating || 0),
      durationMins: Number(p.duration?.fixedDurationInMinutes || p.duration?.variableDurationFromMinutes || 0),
      image: imageUrl || fallbackImage,
      bookingUrl: buildDirectViatorProductUrl(
        code,
        title,
        cleanCity,
        destStr,
        lang,
        String(p.productUrl || raw)
      ),
      city: cleanCity,
      categoryTag: 12046,
      hasMobileTicket: true,
      languagesLabel: '',
      usefulInfo: flags.includes('LIKELY_TO_SELL_OUT')
        ? t(lang, 'Tickets.Likely_To_Sell_Out')
        : '',
    };
  } catch (err) {
    console.error(`[Viator] Errore dettaglio prodotto ${code}:`, err);
    return null;
  }
}