import { defineMiddleware } from 'astro:middleware';

const SUPPORTED = ['it', 'en', 'es', 'fr', 'de'];

export const onRequest = defineMiddleware((context, next) => {
  const { pathname } = context.url;

  // Intercetta /legal/eula, /legal/privacy, /legal/privacy-app, /legal/credits
  if (pathname.startsWith('/legal/')) {
    const acceptLang = context.request.headers.get('accept-language') || '';
    const browserLang = acceptLang.split(',')[0]?.slice(0, 2).toLowerCase();
    const targetLang = SUPPORTED.includes(browserLang) ? browserLang : 'en';

    return context.redirect(`/${targetLang}${pathname}`, 302);
  }

  return next();
});