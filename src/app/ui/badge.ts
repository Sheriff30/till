import { Component, computed, input } from '@angular/core';

const TONES = {
  neutral: 'text-fg-muted',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  accent: 'text-accent',
} as const;

@Component({
  selector: 'app-badge',
  template: `
    <span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>
    <ng-content />
  `,
  host: { '[class]': 'look()' },
})
export class AppBadge {
  readonly tone = input<keyof typeof TONES>('neutral');
  protected readonly look = computed(
    () =>
      `underline-tone smallcaps text-2xs inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${TONES[this.tone()]}`,
  );
}
