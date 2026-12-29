import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';

import { LanguageService } from '@/core/language.service';
import { PageTitleStrategy } from '@/core/page-title.strategy';
import { provideTranslations } from '@/core/translations';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    provideTranslations(),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    // The words are here before the first page is.
    provideAppInitializer(() => inject(LanguageService).load()),
  ],
};
