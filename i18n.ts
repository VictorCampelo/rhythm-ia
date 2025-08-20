import { getRequestConfig } from 'next-intl/server';

const locales = ['pt', 'en', 'es', 'ja', 'zh'];

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as any)) {
    locale = 'pt';
  }

  return {
    locale: locale as string,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
