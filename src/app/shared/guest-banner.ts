import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { SessionService } from '@/core/session.service';

@Component({
  selector: 'app-guest-banner',
  imports: [RouterLink, TranslocoDirective],
  template: `
    @if (user()?.isGuest) {
      <aside
        *transloco="let t"
        [attr.aria-label]="t('demo.title')"
        class="bg-accent-subtle px-4 py-2 text-center text-sm text-fg"
      >
        {{ t('demo.banner') }}
        <a routerLink="/auth/sign-up" class="rounded-sm font-semibold text-fg underline underline-offset-4 focus-ring">
          {{ t('auth.signUp.title') }}
        </a>
      </aside>
    }
  `,
})
export class GuestBanner {
  protected readonly user = inject(SessionService).user;
}
