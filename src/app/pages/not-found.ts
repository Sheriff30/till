import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AppButton } from '@/ui';

@Component({
  selector: 'app-not-found',
  imports: [AppButton, RouterLink, TranslocoDirective],
  template: `
    <main *transloco="let t" class="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <p aria-hidden="true" class="figure text-fg-muted">404</p>
      <h1 class="text-xl font-semibold text-fg">{{ t('notFound.title') }}</h1>
      <p class="text-sm text-fg-muted">{{ t('notFound.text') }}</p>
      <a appButton routerLink="/" class="mt-3">{{ t('notFound.home') }}</a>
    </main>
  `,
})
export class NotFound {}
