import { fr, enUS } from 'date-fns/locale';
import { fallbackLng } from './language';

export const DEFAULT_FORMAT = 'dd/LL/yyyy';

const availableLocales: Record<string, Locale> = {
  fr,
  en: enUS,
};

export const getLocale = (locale?: string): Locale => {
  const asked = locale ? availableLocales[locale.substring(0, 2)] : undefined;

  // `fallbackLng` is typed as any supported language, Breton included, for
  // which date-fns is not loaded here: English stands in when it is not.
  return asked ?? availableLocales[fallbackLng] ?? enUS;
};
