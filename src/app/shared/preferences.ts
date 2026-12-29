import { Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideMoon, LucideSun } from '@lucide/angular';

import { LanguageService } from '@/core/language.service';
import { ThemeService } from '@/core/theme.service';
import { AppButton } from '@/ui';

/** The language and the theme, one press each, for every header. */
@Component({
  selector: 'app-preferences',
  imports: [AppButton, LucideMoon, LucideSun, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <!-- Named in its own language, for whoever can't read this one. -->
      <button appButton type="button" variant="ghost" [lang]="other()" (click)="languages.set(other())">
        {{ other() === 'ar' ? 'العربية' : 'English' }}
      </button>
      <button
        appButton
        type="button"
        variant="ghost"
        size="icon"
        [attr.aria-label]="t(isDark() ? 'app.toLight' : 'app.toDark')"
        [title]="t(isDark() ? 'app.toLight' : 'app.toDark')"
        (click)="themes.set(isDark() ? 'light' : 'dark')"
      >
        @if (isDark()) {
          <svg lucideSun aria-hidden="true"></svg>
        } @else {
          <svg lucideMoon aria-hidden="true"></svg>
        }
      </button>
    </ng-container>
  `,
  host: { class: 'flex items-center gap-1' },
})
export class Preferences {
  protected readonly languages = inject(LanguageService);
  protected readonly themes = inject(ThemeService);
  protected readonly other = computed(() => (this.languages.language() === 'ar' ? 'en' : 'ar'));
  protected readonly isDark = computed(() => this.themes.theme() === 'dark');
}
