import { getCityLabel, type Lang } from './supabase';
import { getLocalizedField } from './i18n';

function cleanTruncate(text: string, maxLen: number): string {
  const clean = String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut) + '…';
}

export function buildHomeSeo(lang: Lang) {
  const copy: Record<Lang, { title: string; description: string }> = {
    it: {
      title: 'Esplorando · Guida culturale intelligente alle città d’arte',
      description:
        'Scopri le città d’arte con audioguide immersive, gemme nascoste e itinerari d\'autore.',
    },
    en: {
      title: 'Esplorando · Smart Cultural Travel Guide to cities of art',
      description:
        'Explore cities of art with immersive audio guides, hidden gems, and curated itineraries.',
    },
    es: {
      title: 'Esplorando · Guía cultural inteligente de ciudades de arte',
      description:
        'Descubre las ciudades de arte con audioguías inmersivas, joyas ocultas y itinerarios de autor.',
    },
    fr: {
      title: 'Esplorando · Guide culturel intelligent des villes d’art',
      description:
        'Explorez les villes d’art avec des audioguides immersifs, des trésors cachés et des itinéraires sur mesure.',
    },
    de: {
      title: 'Esplorando · Intelligenter Kulturreiseführer für Kunststädte',
      description:
        'Entdecke Kunststädte mit immersiven Audioguides, versteckten Juwelen und kuratierten Routen.',
    },
  };
  return copy[lang] || copy.en;
}

export function buildCitySeo(ess: any, citySlug: string, lang: Lang, poisCount: number) {
  const cityLabel = getCityLabel(citySlug, lang);
  const intro = ess
    ? getLocalizedField(ess, 'intro', lang) || getLocalizedField(ess, 'description', lang)
    : '';

  const titleByLang: Record<Lang, string> = {
    it: `${cityLabel}: Cosa vedere, Itinerari e Mappa | Esplorando`,
    en: `${cityLabel}: Things to See, Itineraries & Map | Esplorando`,
    es: `${cityLabel}: Qué ver, Itinerarios y Mapa | Esplorando`,
    fr: `${cityLabel} : Que voir, Itinéraires et Carte | Esplorando`,
    de: `${cityLabel}: Sehenswürdigkeiten, Routen & Karte | Esplorando`,
  };

  const fallbackDesc: Record<Lang, string> = {
    it: `Scopri ${poisCount} punti di interesse, itinerari d’autore e consigli pratici per visitare ${cityLabel} con Esplorando.`,
    en: `Discover ${poisCount} points of interest, curated itineraries, and practical tips to explore ${cityLabel} with Esplorando.`,
    es: `Descubre ${poisCount} puntos de interés, itinerarios y consejos prácticos para visitar ${cityLabel} con Esplorando.`,
    fr: `Découvrez ${poisCount} points d’intérêt, itinéraires et conseils pratiques pour visiter ${cityLabel} avec Esplorando.`,
    de: `Entdecke ${poisCount} Sehenswürdigkeiten, Routen und praktische Tipps für ${cityLabel} mit Esplorando.`,
  };

  return {
    title: titleByLang[lang],
    description: cleanTruncate(intro || fallbackDesc[lang], 158),
  };
}

export function buildCityGuideSeo(ess: any, citySlug: string, lang: Lang) {
  const cityLabel = getCityLabel(citySlug, lang);
  const tips = ess
    ? getLocalizedField(ess, 'getting_there', lang) ||
      getLocalizedField(ess, 'tips', lang) ||
      getLocalizedField(ess, 'intro', lang)
    : '';

  const titleByLang: Record<Lang, string> = {
    it: `${cityLabel}: Guida pratica, trasporti e consigli | Esplorando`,
    en: `${cityLabel}: Practical Travel Guide, Transport & Tips | Esplorando`,
    es: `${cityLabel}: Guía práctica, transporte y consejos | Esplorando`,
    fr: `${cityLabel} : Guide pratique, transports et conseils | Esplorando`,
    de: `${cityLabel}: Praktischer Reiseführer, Nahverkehr & Tipps | Esplorando`,
  };

  const fallbackDesc: Record<Lang, string> = {
    it: `Come arrivare, come muoversi, quartieri e consigli utili per organizzare il tuo viaggio a ${cityLabel}.`,
    en: `How to get there, getting around, neighborhoods, and essential travel tips for visiting ${cityLabel}.`,
    es: `Cómo llegar, cómo moverse, barrios y consejos útiles para organizar tu viaje a ${cityLabel}.`,
    fr: `Comment venir, se déplacer, quartiers et conseils pratiques pour organiser votre séjour à ${cityLabel}.`,
    de: `Anreise, Nahverkehr, Stadtviertel und nützliche Tipps für deine Reise nach ${cityLabel}.`,
  };

  return {
    title: titleByLang[lang],
    description: cleanTruncate(tips || fallbackDesc[lang], 158),
  };
}

export function buildItinerariesIndexSeo(lang: Lang) {
  const copy: Record<Lang, { title: string; description: string }> = {
    it: {
      title: 'Itinerari culturali d’autore | Esplorando',
      description:
        'Percorsi tematici nelle città d’arte con tappe selezionate, tempi di visita e mappa interattiva.',
    },
    en: {
      title: 'Curated Cultural Walking Itineraries | Esplorando',
      description:
        'Thematic walking routes with curated stops, durations, and interactive maps.',
    },
    es: {
      title: 'Itinerarios culturales de autor | Esplorando',
      description:
        'Rutas temáticas en las ciudades de arte con paradas seleccionadas y mapa interactivo.',
    },
    fr: {
      title: 'Itinéraires culturels sur mesure | Esplorando',
      description:
        'Parcours pédestres thématiques dans les villes d’art avec étapes choisies et carte interactive.',
    },
    de: {
      title: 'Kuratierte Kultur-Stadtrundgänge | Esplorando',
      description:
        'Thematische Rundgänge zu Fuß in den Städten der Kunst mit ausgewählten Stationen und Karte.',
    },
  };
  return copy[lang] || copy.en;
}

export function buildItinerarySeo(itinerary: any, citySlug: string, lang: Lang) {
  const name = getLocalizedField(itinerary, 'name', lang);
  const cityLabel = getCityLabel(citySlug, lang);
  const desc = getLocalizedField(itinerary, 'description', lang) || '';

  const labelByLang: Record<Lang, string> = {
    it: `Itinerario a ${cityLabel}`,
    en: `${cityLabel} Walking Itinerary`,
    es: `Itinerario en ${cityLabel}`,
    fr: `Itinéraire à ${cityLabel}`,
    de: `Stadtrundgang in ${cityLabel}`,
  };

  const rawTitle = `${name} · ${labelByLang[lang]} | Esplorando`;
  const title =
    rawTitle.length <= 68
      ? rawTitle
      : `${name} (${cityLabel}) | Esplorando`;

  return {
    title,
    description: cleanTruncate(desc, 158),
  };
}

export function buildPoiSeo(poi: any, citySlug: string, lang: Lang) {
  const name = getLocalizedField(poi, 'name', lang);
  const cityLabel = getCityLabel(citySlug, lang);
  const intro =
    getLocalizedField(poi, 'intro', lang) ||
    getLocalizedField(poi, 'desc_free', lang) ||
    '';

  const suffixByLang: Record<Lang, string> = {
    it: poi.has_ticket ? 'Storia, orari e biglietti' : 'Storia e visita',
    en: poi.has_ticket ? 'History, hours & tickets' : 'History & visit guide',
    es: poi.has_ticket ? 'Historia, horarios y entradas' : 'Historia y visita',
    fr: poi.has_ticket ? 'Histoire, horaires et billets' : 'Histoire et visite',
    de: poi.has_ticket ? 'Geschichte, Zeiten & Tickets' : 'Geschichte & Besuch',
  };

  const rawTitle = `${name} (${cityLabel}): ${suffixByLang[lang]} | Esplorando`;
  const title =
    rawTitle.length <= 68
      ? rawTitle
      : `${name} (${cityLabel}) | Esplorando`;

  return {
    title,
    description: cleanTruncate(intro, 158),
  };
}

export function buildMapSeo(lang: Lang) {
  const copy: Record<Lang, { title: string; description: string }> = {
    it: {
      title: 'Mappa interattiva delle città d’arte | Esplorando',
      description:
        'Esplora sulla mappa monumenti, musei, gemme nascoste ed esperienze nelle principali città d’arte italiane.',
    },
    en: {
      title: 'Interactive Map of Italian cities of art | Esplorando',
      description:
        'Explore monuments, museums, hidden gems, and local experiences on the interactive map across Italy.',
    },
    es: {
      title: 'Mapa interactivo de las ciudades de arte | Esplorando',
      description:
        'Explora en el mapa monumentos, museos, joyas ocultas y experiencias en las ciudades de arte de Italia.',
    },
    fr: {
      title: 'Carte interactive des villes d’art | Esplorando',
      description:
        'Explorez sur la carte monuments, musées, trésors cachés et expériences dans les villes d’art italiennes.',
    },
    de: {
      title: 'Interaktive Karte der Kunststädte | Esplorando',
      description:
        'Entdecke Denkmäler, Museen, versteckte Juwelen und Erlebnisse auf der interaktiven Karte Italiens.',
    },
  };
  return copy[lang] || copy.en;
}

export function buildToursSeo(lang: Lang) {
  const copy: Record<Lang, { title: string; description: string }> = {
    it: {
      title: 'Tour guidati, biglietti ed esperienze nelle città d\'arte | Esplorando',
      description:
        'Prenota biglietti salta-fila, visite guidate ed esperienze culturali selezionate nelle città d\'arte.',
    },
    en: {
      title: 'Guided Tours, Skip-the-Line Tickets & Experiences in cities of art | Esplorando',
      description:
        'Book skip-the-line tickets, expert guided tours, and curated cultural experiences in cities of art.',
    },
    es: {
      title: 'Visitas guiadas, entradas y experiencias en las ciudades de arte | Esplorando',
      description:
        'Reserva entradas sin colas, visitas guiadas y experiencias culturales seleccionadas en las ciudades de arte.',
    },
    fr: {
      title: 'Visites guidées, billets coupe-file et expériences dans les villes d\'art | Esplorando',
      description:
        'Réservez des billets coupe-file, visites guidées et expériences culturelles choisies dans les villes d\'art.',
    },
    de: {
      title: 'Geführte Touren, Tickets & Erlebnisse in Kunststädte | Esplorando',
      description:
        'Buche Tickets ohne Anstehen, Stadtführungen und ausgewählte Kulturerlebnisse in Kunststädte.',
    },
  };
  return copy[lang] || copy.en;
}

export function buildAppSeo(lang: Lang) {
  const copy: Record<Lang, { title: string; description: string }> = {
    it: {
      title: 'App Esplorando · Audioguide AI e itinerari per le città d’arte',
      description:
        'Scarica Esplorando: la tua guida culturale intelligente con Dante AI, audioguide immersive, gemme nascoste e itinerari su misura.',
    },
    en: {
      title: 'Esplorando App · AI Audio Guides & Itineraries for cities of art',
      description:
        'Download Esplorando: your smart cultural travel guide with Dante AI, immersive audio guides, hidden gems, and tailored itineraries.',
    },
    es: {
      title: 'App Esplorando · Audioguías con IA e itinerarios culturales',
      description:
        'Descarga Esplorando: tu guía cultural inteligente con Dante IA, audioguías inmersivas, joyas ocultas e itinerarios a medida.',
    },
    fr: {
      title: 'Application Esplorando · Audioguides IA et itinéraires culturels',
      description:
        'Téléchargez Esplorando : votre guide culturel intelligent avec Dante IA, audioguides immersifs, trésors cachés et itinéraires sur mesure.',
    },
    de: {
      title: 'Esplorando App · KI-Audioguides & Routen für Kunststädte',
      description:
        'Lade Esplorando herunter: dein intelligenter Kulturreiseführer mit Dante KI, immersiven Audioguides, versteckten Juwelen und Routen.',
    },
  };
  return copy[lang] || copy.en;
}

export function buildCityTipsSeo(ess: any, citySlug: string, lang: Lang, leadText?: string) {
  const cityLabel = getCityLabel(citySlug, lang);
  const rawTips =
    leadText ||
    (ess ? getLocalizedField(ess, 'tips', lang) || getLocalizedField(ess, 'intro', lang) : '');

  const titleByLang: Record<Lang, string> = {
    it: `Consigli utili e cose da evitare a ${cityLabel} | Esplorando`,
    en: `Local Tips & Things Not to Do in ${cityLabel} | Esplorando`,
    es: `Consejos útiles y qué evitar en ${cityLabel} | Esplorando`,
    fr: `Conseils pratiques et choses à éviter à ${cityLabel} | Esplorando`,
    de: `Lokale Tipps & No-Gos in ${cityLabel} | Esplorando`,
  };

  const fallbackDesc: Record<Lang, string> = {
    it: `Scopri i consigli del posto, le abitudini da conoscere e gli errori da evitare per vivere al meglio ${cityLabel}.`,
    en: `Discover insider local tips, cultural etiquette, and common tourist mistakes to avoid in ${cityLabel}.`,
    es: `Descubre consejos locales, costumbres y errores habituales que conviene evitar al visitar ${cityLabel}.`,
    fr: `Découvrez les conseils des habitants, les usages locaux et les erreurs à éviter lors de votre séjour à ${cityLabel}.`,
    de: `Entdecke Insider-Tipps, lokale Gepflogenheiten und typische Touristenfallen, die du in ${cityLabel} vermeiden solltest.`,
  };

  return {
    title: titleByLang[lang],
    description: cleanTruncate(rawTips || fallbackDesc[lang], 158),
  };
}