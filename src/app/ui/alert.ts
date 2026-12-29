import { Component, computed, input } from '@angular/core';
import { LucideCircleAlert, LucideCircleCheck, LucideInfo } from '@lucide/angular';

const LOOKS = {
  info: 'border-info/30 bg-info-subtle [&>svg]:text-info',
  success: 'border-success/30 bg-success-subtle [&>svg]:text-success',
  danger: 'border-danger/30 bg-danger-subtle [&>svg]:text-danger',
} as const;

@Component({
  selector: 'app-alert',
  imports: [LucideCircleAlert, LucideCircleCheck, LucideInfo],
  template: `
    @switch (tone()) {
      @case ('danger') {
        <svg lucideCircleAlert aria-hidden="true" class="mt-0.5 size-4 shrink-0"></svg>
      }
      @case ('success') {
        <svg lucideCircleCheck aria-hidden="true" class="mt-0.5 size-4 shrink-0"></svg>
      }
      @default {
        <svg lucideInfo aria-hidden="true" class="mt-0.5 size-4 shrink-0"></svg>
      }
    }
    <div><ng-content /></div>
  `,
  host: { '[class]': 'look()', '[attr.role]': 'tone() === "danger" ? "alert" : "status"' },
})
export class AppAlert {
  readonly tone = input<keyof typeof LOOKS>('info');
  protected readonly look = computed(
    () => `text-fg flex items-start gap-2.5 rounded-lg border p-3 text-sm ${LOOKS[this.tone()]}`,
  );
}
