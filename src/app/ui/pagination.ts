import { Component, computed, input, model } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';

/** The first page, the last, and the ones around this one; 0 stands for a gap. */
export const pagesAround = (page: number, last: number): number[] => {
  const near = [1, page - 1, page, page + 1, last].filter((each) => each >= 1 && each <= last);
  const shown = [...new Set(near)].sort((a, b) => a - b);
  return shown.flatMap((each, index) => {
    const gap = each - (shown[index - 1] ?? each - 1);
    // A gap of one page is that page.
    if (gap === 2) return [each - 1, each];
    return gap > 2 ? [0, each] : [each];
  });
};

@Component({
  selector: 'app-pagination',
  imports: [LucideChevronLeft, LucideChevronRight, TranslocoDirective],
  template: `
    <nav *transloco="let t" class="flex items-center gap-1" [attr.aria-label]="t('common.pages')">
      <button
        type="button"
        [class]="step"
        [disabled]="page() === 1"
        [attr.aria-label]="t('common.previousPage')"
        (click)="page.set(page() - 1)"
      >
        <svg lucideChevronLeft aria-hidden="true" class="size-4 rtl:-scale-x-100"></svg>
      </button>
      @for (each of pages(); track $index) {
        @if (each) {
          <button
            type="button"
            [class]="step"
            [class.ink-block]="each === page()"
            [attr.aria-current]="each === page() ? 'page' : null"
            [attr.aria-label]="t('common.page', { page: each })"
            (click)="page.set(each)"
          >
            {{ each }}
          </button>
        } @else {
          <span class="px-1 text-fg-muted">…</span>
        }
      }
      <button
        type="button"
        [class]="step"
        [disabled]="page() === last()"
        [attr.aria-label]="t('common.nextPage')"
        (click)="page.set(page() + 1)"
      >
        <svg lucideChevronRight aria-hidden="true" class="size-4 rtl:-scale-x-100"></svg>
      </button>
    </nav>
  `,
})
export class AppPagination {
  readonly page = model.required<number>();
  readonly total = input.required<number>();
  readonly perPage = input.required<number>();

  protected readonly last = computed(() => Math.max(1, Math.ceil(this.total() / this.perPage())));
  protected readonly pages = computed(() => pagesAround(this.page(), this.last()));
  protected readonly step =
    'focus-ring text-fg-muted hover:bg-hover hover:text-fg aria-[current]:text-fg size-control-md flex cursor-pointer items-center justify-center rounded-md text-sm disabled:pointer-events-none disabled:opacity-40';
}
