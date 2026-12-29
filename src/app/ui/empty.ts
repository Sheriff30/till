import { Component, input } from '@angular/core';

/** What a place says when it has nothing to show. Put an icon and what to do next inside. */
@Component({
  selector: 'app-empty',
  template: `
    <div aria-hidden="true" class="mb-3 text-fg-muted empty:hidden [&_svg]:size-8"><ng-content select="svg" /></div>
    <p class="text-md font-semibold text-fg">{{ title() }}</p>
    @if (text()) {
      <p class="max-w-sm text-sm text-fg-muted">{{ text() }}</p>
    }
    <div class="mt-4 flex gap-2 empty:hidden"><ng-content /></div>
  `,
  host: { class: 'flex flex-col items-center gap-1 px-6 py-14 text-center' },
})
export class AppEmpty {
  readonly title = input.required<string>();
  readonly text = input<string>();
}
