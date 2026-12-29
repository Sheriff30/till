import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideCircleAlert, LucideCircleCheck, LucideX } from '@lucide/angular';

import { ToastService } from '@/core/toast.service';

/** Where toasts show. The region is always there, so a screen reader hears each one arrive. */
@Component({
  selector: 'app-toaster',
  imports: [LucideCircleAlert, LucideCircleCheck, LucideX, TranslocoDirective],
  template: `
    <div role="status" class="pointer-events-none fixed end-0 top-0 z-1100 w-full max-w-sm p-4">
      @if (toasts.toast(); as toast) {
        <div
          class="pointer-events-auto relative flex animate-in items-start gap-2.5 rounded-lg bg-surface-raised p-3 shadow-overlay fade-in-0"
          (mouseenter)="toasts.pause()"
          (mouseleave)="toasts.resume()"
        >
          @if (toast.tone === 'danger') {
            <svg lucideCircleAlert aria-hidden="true" class="mt-0.5 size-4 shrink-0 text-danger"></svg>
          } @else {
            <svg lucideCircleCheck aria-hidden="true" class="mt-0.5 size-4 shrink-0 text-success"></svg>
          }
          <p class="grow text-sm font-medium text-fg">{{ toast.text }}</p>
          <button
            *transloco="let t"
            type="button"
            [attr.aria-label]="t('common.close')"
            class="-m-1 cursor-pointer rounded-md p-1 text-fg-muted focus-ring hover:text-fg"
            (click)="toasts.dismiss()"
          >
            <svg lucideX aria-hidden="true" class="size-4"></svg>
          </button>
        </div>
      }
    </div>
  `,
})
export class AppToaster {
  protected readonly toasts = inject(ToastService);
}
