import { Component, computed, input, model } from '@angular/core';
import { LucideArrowDown, LucideArrowUp, LucideChevronsUpDown } from '@lucide/angular';

export type Order<TKey extends string = string> = { key: TKey; isDescending: boolean };

/** The frame of a data table. Write a plain `<table>` inside, with `app-sort` on the headers that sort. */
@Component({
  selector: 'app-table',
  template: `<ng-content />`,
  host: {
    class:
      'border-border bg-surface [&_thead]:border-border [&_thead]:bg-surface-sunken [&_th]:text-fg-muted [&_tbody]:divide-border-subtle [&_td]:text-fg [&_tbody_tr]:hover:bg-hover relative block overflow-x-auto rounded-lg border [&_table]:w-full [&_table]:text-sm [&_tbody]:divide-y [&_tbody]:transition-opacity [&_td]:h-11 [&_td]:px-4 [&_th]:h-9 [&_th]:px-4 [&_th]:text-start [&_th]:text-xs [&_th]:font-medium [&_th]:whitespace-nowrap [&_thead]:border-b',
    '[class]': 'isStale() ? "[&_tbody]:opacity-50" : ""',
    '[attr.aria-busy]': 'isStale() || null',
  },
})
export class AppTable {
  /** The next rows are on their way: these stay, faded. */
  readonly isStale = input(false);
}

/** A header that orders the table: a first press puts it in order, a second reverses it. */
@Component({
  // The table needs a real `th` here.
  selector: 'th[app-sort]',
  imports: [LucideArrowDown, LucideArrowUp, LucideChevronsUpDown],
  template: `
    <button
      type="button"
      class="-mx-1 flex cursor-pointer items-center gap-1.5 rounded-sm px-1 focus-ring hover:text-fg"
      (click)="handlePress()"
    >
      <ng-content />
      @switch (state()) {
        @case ('ascending') {
          <svg lucideArrowUp aria-hidden="true" class="size-3.5"></svg>
        }
        @case ('descending') {
          <svg lucideArrowDown aria-hidden="true" class="size-3.5"></svg>
        }
        @default {
          <svg lucideChevronsUpDown aria-hidden="true" class="size-3.5"></svg>
        }
      }
    </button>
  `,
  host: { scope: 'col', '[attr.aria-sort]': 'state()' },
})
export class AppSort<TKey extends string> {
  readonly key = input.required<TKey>({ alias: 'app-sort' });
  readonly order = model.required<Order<TKey>>();

  protected readonly state = computed(() => {
    const { key, isDescending } = this.order();
    if (key !== this.key()) return 'none';
    return isDescending ? 'descending' : 'ascending';
  });

  protected handlePress(): void {
    this.order.set({ key: this.key(), isDescending: this.state() === 'ascending' });
  }
}
