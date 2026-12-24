import it from '../i18n/it.json';
import en from '../i18n/en.json';
import de from '../i18n/de.json';
import es from '../i18n/es.json';
import fr from '../i18n/fr.json';

export const SUPPORTED_LANGS = ['it', 'en', 'de', 'es', 'fr'] as const;
export type Lang = (typeof SUPPORTED_LANGS)[number];

export const LANG_LABELS: Record<Lang, { short: string; name: string }> = {
  it: { short: 'IT', name: 'Italiano' },
  en: { short: 'EN', name: 'English' },
  de: { short: 'DE', name: 'Deutsch' },
  es: { short: 'ES', name: 'Español' },
  fr: { short: 'FR', name: 'Français' },
};

const DICTIONARIES: Record<Lang, Record<string, any>> = {
  it,
  en,
  de,
  es,
  fr,
};

export function isValidLang(value?: string | null): value is Lang {
  return Boolean(value && (SUPPORTED_LANGS as readonly string[]).includes(value.toLowerCase()));
}

export function getLangStaticPaths() {
  return SUPPORTED_LANGS.map((lang) => ({ params: { lang } }));
}

export function getAppBannerAssets(lang: Lang) {
  const normalized = String(lang || 'en').slice(0, 2).toLowerCase();
  const safeLang: Lang = isValidLang(normalized) ? normalized : 'en';
  return {
    bannerImg: `/images/app_banner_${safeLang}.png`,
    appStoreBadge: `/images/applestore_badge_${safeLang}.png`,
    googlePlayBadge: `/images/googleplay_badge_${safeLang}.png`,
  };
}

/**
 * Traduce una chiave UI dai JSON (es. "Tickets.Guided_tours" o "Map.art_museums")
 * con eventuale sostituzione di variabili {key} e fallback su IT.
 */
export function t(
  lang: Lang,
  keyPath: string,
  params?: Record<string, string | number>,
  fallback?: string
): string {
  const dict = DICTIONARIES[lang] || DICTIONARIES.it;
  const parts = keyPath.split('.');

  let value: any = dict;
  for (const part of parts) {
    value = value?.[part];
  }

  if (typeof value !== 'string' || !value.trim()) {
    let itVal: any = DICTIONARIES.it;
    for (const part of parts) {
      itVal = itVal?.[part];
    }
    value = typeof itVal === 'string' && itVal.trim() ? itVal : fallback || keyPath;
  }

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      value = value.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }

  return value;
}

/**
 * Legge un campo multilingua da un record Supabase (es. field = 'name' -> name_de, name_fr, ...)
 * con fallback su _en e _it se la lingua richiesta è vuota.
 */
export function getLocalizedField(
  record: Record<string, any> | null | undefined,
  baseField: string,
  lang: Lang
): string {
  if (!record) return '';
  const direct = record[`${baseField}_${lang}`];
  if (typeof direct === 'string' && direct.trim()) return direct.trim();

  const enFallback = record[`${baseField}_en`];
  if (lang !== 'en' && typeof enFallback === 'string' && enFallback.trim()) return enFallback.trim();

  const itFallback = record[`${baseField}_it`];
  if (typeof itFallback === 'string' && itFallback.trim()) return itFallback.trim();

  return '';
}

/**
 * Restituisce il nome della città localizzato leggendo da Dante.<slug> nei JSON
 */
export function getLocalizedCityName(citySlug: string, lang: Lang): string {
  const clean = (citySlug || '').toLowerCase().trim();
  const translated = t(lang, `Dante.${clean}`, undefined, '');
  if (translated && translated !== `Dante.${clean}`) return translated;
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
}

export function formatIntroExcerpt(text: string | null | undefined, maxChars = 175): string {
  const clean = String(text || '').trim();
  if (!clean || clean.length <= maxChars) return clean;

  // Estrae tutte le frasi complete fino a maxChars senza mai spezzare un periodo
  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s|$)/g);
  if (sentences && sentences.length > 0) {
    let result = '';
    for (const sentence of sentences) {
      if ((result + sentence).trim().length <= maxChars) {
        result += sentence;
      } else {
        break;
      }
    }
    if (result.trim().length > 0) {
      return result.trim();
    }
  }

  // Fallback se la prima frase supera da sola maxChars: taglia all'ultima parola intera
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export interface UiLabels {
  readMore: string;
  history: string;
  districts: string;
  didYouKnow: string;
  cityPass: string;
  cityGuide: string;
  practicalGuideLink: string;
  nearbyPoisHeading: string;
  otherPoisHeading: string;
  youMayAlsoLike: string;
  relatedTopics: string;
  relatedPois: string;
  appKicker: string;
  appTitleSmall: string;
  appDescSmall: string;
  appCta: string;
  loadMoreLabel: string;
  appTitleBig: string;
  appDescBig: string;
  imageAlt: string;
  appStoreAlt: string;
  googlePlayAlt: string;
  appStoreBadgeSrc: string;
  googlePlayBadgeSrc: string;
  appBannerImgSrc: string;
  news_desc: string;
  news_placeholder: string;
  submit: string;
  loading: string;
  privacyPrefix: string;
  privacyLink: string;
  invalidEmail: string;
  rateLimit: string;
  news_title: string;
  news_subtitle: string;
  kicker: string;
  exploreCta: string;
  allItinerariesEyebrow: string;
  allItinerariesTitle: string;
  includedPoisHeading: string;
}

type BaseUiLabels = Omit<UiLabels, 'appStoreBadgeSrc' | 'googlePlayBadgeSrc' | 'appBannerImgSrc'>;

const UI_LABELS: Record<Lang, BaseUiLabels> = {
  it: {
    readMore: 'Leggi tutto',
    history: 'Storia',
    districts: 'Quartieri storici',
    didYouKnow: 'Lo sapevi che?',
    cityPass: 'City Pass ufficiale',
    cityGuide: 'Guida della città',
    practicalGuideLink: 'Come arrivare, muoversi e consigli',
    nearbyPoisHeading: 'POI nelle vicinanze',
    otherPoisHeading: 'Altri punti di interesse',
    youMayAlsoLike: 'Potrebbe piacerti anche',
    relatedTopics: 'Esplora anche',
    relatedPois: 'Luoghi consigliati',
    appKicker: 'App Esplorando',
    appTitleSmall: 'Esplorando App ti svela le bellezze delle città d\'arte!',
    appDescSmall: 'Insieme a Dante, il tuo compagno di viaggio AI, scopri gemme nascoste, asolta le audioguide e crea itinerari tematici.',
    appCta: 'Scopri l’app',
    loadMoreLabel: 'Mostra altri',
    appTitleBig: 'Scopri questi e altri dettagli sulle città d\'arte con l’app Esplorando!',
    appDescBig: 'Crea percorsi unici e lasciati ispirare da Dante, il nostro assistente virtuale. Potrai salvarli, modificarli e condividerli con chi vuoi tu...',
    imageAlt: 'Anteprima chat con Dante nell’app Esplorando',
    appStoreAlt: 'Scarica su App Store',
    googlePlayAlt: 'Disponibile su Google Play',
    news_desc: 'Iscriviti per ricevere consigli di viaggio, nuovi itinerari e aggiornamenti su Esplorando.',
    news_placeholder: 'Inserisci la tua email',
    submit: 'Iscriviti',
    loading: 'Attendi...',
    privacyPrefix: 'Dichiaro di aver preso visione della',
    privacyLink: 'Privacy Policy',
    invalidEmail: 'Inserisci un indirizzo email valido.',
    rateLimit: 'Attendi un minuto prima di riprovare.',
    news_title: 'Salve! Per favore, controlla la tua casella email per confermare l\'iscrizione.',
    news_subtitle: 'Ti abbiamo inviato una email di benvenuto con i link per scaricare Esplorando.',
    kicker: 'ITINERARI CULTURALI',
    exploreCta: 'Scopri l’itinerario',
    allItinerariesEyebrow: 'TUTTI I PERCORSI',
    allItinerariesTitle: 'Esplora tutti gli itinerari',
    includedPoisHeading: 'Tappe e luoghi inclusi negli itinerari',
  },
  en: {
    readMore: 'Read more',
    history: 'History',
    districts: 'Historical Neighborhoods',
    didYouKnow: 'Did you know?',
    cityPass: 'Official City Pass',
    cityGuide: 'City Guide',
    practicalGuideLink: 'Getting there, transport & tips',
    nearbyPoisHeading: 'Nearby Places',
    otherPoisHeading: 'Other Points of Interest',
    youMayAlsoLike: 'You May Also Like',
    relatedTopics: 'Explore Also',
    relatedPois: 'Recommended Places',
    appKicker: 'Esplorando App',
    appTitleSmall: 'Esplorando App unveils the beauties of art cities!',
    appDescSmall: 'Together with Dante, your AI travel companion, discover hidden gems, listen to audio guides and create thematic itineraries.',
    appCta: 'Learn more',
    loadMoreLabel: 'Load more',
    appTitleBig: 'Discover these and other details about cities of art with the Esplorando app!',
    appDescBig: 'Create unique routes and be inspired by Dante, our virtual assistant. You can save, modify and share them with whoever you want...',
    imageAlt: 'Dante chat preview inside the Esplorando app',
    appStoreAlt: 'Download on the App Store',
    googlePlayAlt: 'Get it on Google Play',
    news_desc: 'Subscribe to receive travel tips, new itineraries, and updates from Esplorando.',
    news_placeholder: 'Enter your email',
    submit: 'Subscribe',
    loading: 'Please wait...',
    privacyPrefix: 'I confirm that I have read the',
    privacyLink: 'Privacy Policy',
    invalidEmail: 'Please enter a valid email address.',
    rateLimit: 'Please wait a minute before trying again.',
    news_title: 'Hello! Please, check your inbox to confirm the subscription.',
    news_subtitle: 'We just sent you a welcome email with the links to download Esplorando.',
    kicker: 'CULTURAL ITINERARIES',
    exploreCta: 'Explore itinerary',
    allItinerariesEyebrow: 'ALL ROUTES',
    allItinerariesTitle: 'Explore all itineraries',
    includedPoisHeading: 'Places included in our itineraries',
  },
  es: {
    readMore: 'Leer todo',
    history: 'Historia',
    districts: 'Barrios historicos',
    didYouKnow: '¿Sabías que?',
    cityPass: 'Pase turístico oficial',
    cityGuide: 'Guía de la ciudad',
    practicalGuideLink: 'Cómo llegar, transporte y consejos',
    nearbyPoisHeading: 'Lugares cercanos',
    otherPoisHeading: 'Otros puntos de interés',
    youMayAlsoLike: 'También te puede gustar',
    relatedTopics: 'Explora también',
    relatedPois: 'Lugares recomendados',
    appKicker: 'App Esplorando',
    appTitleSmall: 'Esplorando App te svela las bellezas de las ciudades de arte!',
    appDescSmall: 'Junto a Dante, tu compañero de viaje con IA, descubre joyas ocultas, escucha audioguías y crea itinerarios temáticos.',
    appCta: 'Descubrir la app',
    loadMoreLabel: 'Mostrar más',
    appTitleBig: '¡Descubre estos y otros detalles sobre las ciudades artísticas con la app Esplorando!',
    appDescBig: 'Crea rutas únicas y déjate inspirar por Dante, nuestro asistente virtual. Podrás guardarlas, modificarlas y compartirlas con quien quieras.',
    imageAlt: 'Vista previa del chat con Dante en la app Esplorando',
    appStoreAlt: 'Consíguelo en el App Store',
    googlePlayAlt: 'Disponible en Google Play',
    news_desc: 'Suscríbete para recibir consejos de viaje, nuevos itinerarios y novedades de Esplorando.',
    news_placeholder: 'Introduce tu correo electrónico',
    submit: 'Suscribirse',
    loading: 'Espera...',
    privacyPrefix: 'Declaro que he leído la',
    privacyLink: 'Política de Privacidad',
    invalidEmail: 'Introduce un correo electrónico válido.',
    rateLimit: 'Espera un minuto antes de volver a intentarlo.',
    news_title: '¡Hola! Por favor, revisa tu bandeja de entrada para confirmar tu suscripción.',
    news_subtitle: 'Te hemos enviado un correo de bienvenida con los enlaces para descargar Esplorando.',
    kicker: 'ITINERARIOS CULTURALES',
    exploreCta: 'Ver itinerario',
    allItinerariesEyebrow: 'TODAS LAS RUTAS',
    allItinerariesTitle: 'Explora todos los itinerarios',
    includedPoisHeading: 'Lugares incluidos en los itinerarios',
  },
  fr: {
    readMore: 'Lire la suite',
    history: 'Histoire',
    districts: 'Quartiers historiques',
    didYouKnow: 'Le saviez-vous ?',
    cityPass: 'City Pass officiel',
    cityGuide: 'Guide de la ville',
    practicalGuideLink: 'Comment venir, transports & conseils',
    nearbyPoisHeading: 'Lieux à proximité',
    otherPoisHeading: 'Autres points d’intérêt',
    youMayAlsoLike: 'Vous aimerez aussi',
    relatedTopics: 'À découvrir aussi',
    relatedPois: 'Lieux recommandés',
    appKicker: 'Application Esplorando',
    appTitleSmall: 'Esplorando App vous dévoile les beautés des villes d’art !',
    appDescSmall: 'Avec Dante, votre compagnon de voyage IA, explorez des trésors cachés, écoutez des audioguides et créez des itinéraires sur mesure.',
    appCta: 'En savoir plus',
    loadMoreLabel: 'Afficher plus',
    appTitleBig: 'Découvrez ces détails, et bien d’autres, sur les villes d’art grâce à l’application Esplorando !',
    appDescBig: 'Créez des itinéraires uniques et laissez-vous inspirer par Dante, notre assistant virtuel. Vous pourrez les enregistrer, les modifier et les partager avec qui vous voulez...',
    imageAlt: 'Aperçu de la discussion avec Dante dans l’application Esplorando',
    appStoreAlt: 'Télécharger dans l’App Store',
    googlePlayAlt: 'Disponible sur Google Play',
    news_desc: 'Inscrivez-vous pour recevoir des conseils de voyage, de nouveaux itinéraires et les actualités d’Esplorando.',
    news_placeholder: 'Entrez votre e-mail',
    submit: 'S’inscrire',
    loading: 'Patientez...',
    privacyPrefix: 'Je déclare avoir pris connaissance de la',
    privacyLink: 'Politique de confidentialité',
    invalidEmail: 'Veuillez saisir une adresse e-mail valide.',
    rateLimit: 'Veuillez patienter une minute avant de réessayer.',
    news_title: 'Salut ! S\'il vous plait, veuillez vérifier votre boîte mail pour confirmer l\'inscription.',
    news_subtitle: 'Nous venons de vous envoyer un e-mail de bienvenue avec les liens pour télécharger Esplorando.',
    kicker: 'ITINÉRAIRES CULTURELS',
    exploreCta: 'Découvrir l’itinéraire',
    allItinerariesEyebrow: 'TOUS LES PARCOURS',
    allItinerariesTitle: 'Explorer tous les itinéraires',
    includedPoisHeading: 'Lieux inclus dans les itinéraires',
  },
  de: {
    readMore: 'Weiterlesen',
    history: 'Geschichte',
    districts: 'Historische Stadtviertel',
    didYouKnow: 'Wusstest du schon?',
    cityPass: 'Offizieller City Pass',
    cityGuide: 'Stadtführer',
    practicalGuideLink: 'Anreise, Nahverkehr & Tipps',
    nearbyPoisHeading: 'Orte in der Nähe',
    otherPoisHeading: 'Weitere Sehenswürdigkeiten',
    youMayAlsoLike: 'Das könnte dir auch gefallen',
    relatedTopics: 'Weitere Themen',
    relatedPois: 'Empfohlene Orte',
    appKicker: 'Esplorando App',
    appTitleSmall: 'Esplorando App enthüllt dir die Schönheiten der Kunststädte!',
    appDescSmall: 'Entdecke gemeinsam mit Dante, deinem KI-Reisebegleiter, versteckte Juwelen, höre Audioguides und erstelle einzigartige Routen.',
    appCta: 'Mehr erfahren',
    loadMoreLabel: 'Mehr laden',
    appTitleBig: 'Entdecke diese und weitere Details zu den Kunststädten mit der App „Esplorando“!',
    appDescBig: 'Erstelle einzigartige Routen und lass dich von Dante, unserem virtuellen Assistenten, inspirieren. Du kannst sie speichern, bearbeiten und mit wem auch immer du möchtest teilen...',
    imageAlt: 'Vorschau des Chats mit Dante in der Esplorando-App',
    appStoreAlt: 'Laden im App Store',
    googlePlayAlt: 'Jetzt bei Google Play',
    news_desc: 'Abonniere unseren Newsletter für Reisetipps, neue Routen und Neuigkeiten von Esplorando.',
    news_placeholder: 'E-Mail-Adresse eingeben',
    submit: 'Abonnieren',
    loading: 'Bitte warten...',
    privacyPrefix: 'Ich bestätige, dass ich die',
    privacyLink: 'Datenschutzerklärung',
    invalidEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    rateLimit: 'Bitte warte eine Minute, bevor du es erneut versuchst.',
    news_title: 'Hallo! Bitte überprüfe dein E-Mail-Postfach, um deine Anmeldung zu bestätigen.',
    news_subtitle: 'Wir haben dir eine Willkommens-E-Mail mit den Download-Links für Esplorando gesendet.',
    kicker: 'KULTURELLE ROUTEN',
    exploreCta: 'Route entdecken',
    allItinerariesEyebrow: 'ALLE ROUTEN',
    allItinerariesTitle: 'Alle Routen entdecken',
    includedPoisHeading: 'Orte in unseren Routen',
  },
};

export function getUiLabels(lang: Lang): UiLabels {
  const normalized = String(lang || 'en').slice(0, 2).toLowerCase();
  const safeLang: Lang = isValidLang(normalized) ? normalized : 'en';
  const assets = getAppBannerAssets(safeLang);

  return {
    ...(UI_LABELS[safeLang] || UI_LABELS.en),
    appStoreBadgeSrc: assets.appStoreBadge,
    googlePlayBadgeSrc: assets.googlePlayBadge,
    appBannerImgSrc: assets.bannerImg,
  };
}