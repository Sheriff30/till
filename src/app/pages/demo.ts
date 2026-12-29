import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { LanguageService } from '@/core/language.service';
import { SessionService } from '@/core/session.service';
import { AppButton, AppSpinner } from '@/ui';

/** Sets up a demo and goes to it. */
@Component({
  selector: 'app-demo',
  imports: [AppButton, AppSpinner, TranslocoDirective],
  template: `
    <main *transloco="let t" class="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      @if (hasFailed()) {
        <h1 class="text-xl font-semibold text-fg">{{ t('demo.failed') }}</h1>
        <p class="text-sm text-fg-muted">{{ t('demo.failedText') }}</p>
        <button appButton type="button" (click)="start()">{{ t('common.retry') }}</button>
      } @else {
        <app-spinner class="size-6 text-accent" />
        <h1 role="status" class="text-md font-medium text-fg">{{ t('demo.loading') }}</h1>
      }
    </main>
  `,
})
export class Demo {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly languages = inject(LanguageService);
  protected readonly hasFailed = signal(false);

  constructor() {
    void this.start();
  }

  protected async start(): Promise<void> {
    this.hasFailed.set(false);
    try {
      await this.session.ready();
      // Whoever is signed in already has a place of their own.
      if (!this.session.user()) await this.session.startDemo(this.languages.language());
      await this.router.navigateByUrl('/app', { replaceUrl: true });
    } catch {
      this.hasFailed.set(true);
    }
  }
}
