import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideX } from '@lucide/angular';

/** The panel of a dialog: its title, a way out, and what is inside. Open the component that uses it with `DialogService`. */
@Component({
  selector: 'app-dialog',
  imports: [LucideX, TranslocoDirective],
  template: `
    <header class="flex items-start justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h2 [id]="titleId" class="text-md font-semibold break-words text-fg">{{ title() }}</h2>
        @if (text()) {
          <p class="text-sm text-fg-muted">{{ text() }}</p>
        }
      </div>
      <button
        *transloco="let t"
        type="button"
        [attr.aria-label]="t('common.close')"
        class="-m-1 cursor-pointer rounded-md p-1 text-fg-muted focus-ring hover:text-fg"
        (click)="dialog.close()"
      >
        <svg lucideX aria-hidden="true" class="size-4"></svg>
      </button>
    </header>
    <ng-content />
  `,
  host: {
    class:
      'shadow-overlay bg-surface-raised animate-in fade-in-0 relative flex max-h-[calc(100dvh-2rem)] flex-col gap-5 overflow-y-auto rounded-lg p-6',
  },
})
export class AppDialog {
  readonly title = input.required<string>();
  readonly text = input<string>();

  protected readonly dialog = inject<DialogRef>(DialogRef);
  protected readonly titleId = `${this.dialog.id}-title`;
}
