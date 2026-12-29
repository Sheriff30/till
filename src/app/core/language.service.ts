import { Directionality } from '@angular/cdk/bidi';
import { computed, DOCUMENT, effect, inject, Service, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import type { Language } from './translations';

/** The app's language and the direction it reads in, remembered for the next visit. */
@Service()
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);
  private readonly directionality = inject(Directionality);
  private readonly chosen = signal(this.read());

  readonly language = this.chosen.asReadonly();
  readonly direction = computed(() => (this.chosen() === 'ar' ? 'rtl' : 'ltr'));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.chosen();
      this.document.documentElement.dir = this.direction();
      this.directionality.valueSignal.set(this.direction());
    });
  }

  /** Changes the language once its words have arrived. */
  async set(language: Language): Promise<void> {
    await firstValueFrom(this.transloco.load(language));
    this.transloco.setActiveLang(language);
    this.chosen.set(language);
    try {
      localStorage.setItem('language', language);
    } catch {
      // Storage blocked: it lasts for this visit.
    }
  }

  async load(): Promise<void> {
    this.transloco.setActiveLang(this.chosen());
    await firstValueFrom(this.transloco.load(this.chosen()));
  }

  private read(): Language {
    try {
      const kept = localStorage.getItem('language');
      if (kept === 'en' || kept === 'ar') return kept;
    } catch {
      // Storage blocked: the browser's own language decides.
    }
    return navigator.language.startsWith('ar') ? 'ar' : 'en';
  }
}
