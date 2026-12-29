import { Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-heading',
  template: `
    <h1 class="text-xl font-semibold text-fg">{{ title() }}</h1>
    @if (text()) {
      <p class="text-sm text-fg-muted">{{ text() }}</p>
    }
  `,
  host: { class: 'mb-6 flex flex-col gap-1 text-center' },
})
export class AuthHeading {
  readonly title = input.required<string>();
  readonly text = input<string>();
}
