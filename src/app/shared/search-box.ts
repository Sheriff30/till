import { Component, input, output } from '@angular/core';
import { LucideSearch } from '@lucide/angular';

import { AppInput } from '@/ui';

const PAUSE_MS = 300;

/** Says what was typed once the typing stops. */
@Component({
  selector: 'app-search-box',
  imports: [AppInput, LucideSearch],
  template: `
    <svg
      lucideSearch
      aria-hidden="true"
      class="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
    ></svg>
    <input
      #box
      appInput
      type="search"
      dir="auto"
      class="ps-8!"
      [attr.aria-label]="label()"
      [placeholder]="label()"
      [value]="value()"
      (input)="handleType(box.value)"
    />
  `,
  host: { class: 'relative block w-full max-w-72' },
})
export class SearchBox {
  readonly label = input.required<string>();
  readonly value = input('');
  readonly searched = output<string>();
  private typing?: ReturnType<typeof setTimeout>;

  protected handleType(term: string): void {
    clearTimeout(this.typing);
    this.typing = setTimeout(() => this.searched.emit(term.trim()), PAUSE_MS);
  }
}
