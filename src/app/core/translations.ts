import { type EnvironmentProviders, Injectable, isDevMode, type Provider } from '@angular/core';
import {
  provideTransloco,
  provideTranslocoTranspiler,
  type Translation,
  type TranslocoLoader,
} from '@jsverse/transloco';

import { CountingTranspiler } from './counting.transpiler';

export const LANGUAGES = ['en', 'ar'] as const;
export type Language = (typeof LANGUAGES)[number];

const FILES: Record<Language, () => Promise<{ default: Translation }>> = {
  en: () => import('../locales/en.json'),
  ar: () => import('../locales/ar.json'),
};

/** Each language is its own small download: nobody fetches the one they don't read. */
@Injectable({ providedIn: 'root' })
export class TranslationFiles implements TranslocoLoader {
  async getTranslation(language: string): Promise<Translation> {
    return (await FILES[language as Language]()).default;
  }
}

export const provideTranslations = (): (EnvironmentProviders | Provider)[] => [
  provideTransloco({
    config: {
      availableLangs: [...LANGUAGES],
      defaultLang: 'en',
      interpolation: ['{', '}'],
      reRenderOnLangChange: true,
      prodMode: !isDevMode(),
    },
    loader: TranslationFiles,
  }),
  provideTranslocoTranspiler(CountingTranspiler),
];
