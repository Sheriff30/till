import { Component, input } from '@angular/core';

/** A page's title and what it is for. Its main action goes inside. */
@Component({
  selector: 'app-page-header',
  template: `
    <div class="flex flex-col gap-1">
      <h1 class="font-display text-2xl font-semibold text-fg">{{ title() }}</h1>
      @if (text()) {
        <p class="text-sm text-fg-muted">{{ text() }}</p>
      }
    </div>
    <ng-content />
  `,
  host: { class: 'flex flex-wrap items-start justify-between gap-4' },
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly text = input<string>();
}
