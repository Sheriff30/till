import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { LanguageService } from '@/core/language.service';
import { type Theme, ThemeService } from '@/core/theme.service';
import type { Language } from '@/core/translations';
import { PageHeader } from '@/shared/page-header';
import { AppCard, AppField, AppInput } from '@/ui';

@Component({
  selector: 'app-settings',
  imports: [AppCard, AppField, AppInput, PageHeader, TranslocoDirective],
  templateUrl: './settings.html',
})
export class Settings {
  protected readonly themes = inject(ThemeService);
  protected readonly languages = inject(LanguageService);

  protected handleTheme({ value }: HTMLSelectElement): void {
    this.themes.set(value as Theme);
  }

  protected async handleLanguage({ value }: HTMLSelectElement): Promise<void> {
    await this.languages.set(value as Language);
  }
}
