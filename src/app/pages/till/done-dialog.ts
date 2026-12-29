import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucidePrinter } from '@lucide/angular';

import { FormatsService } from '@/core/formats.service';
import type { Sale } from '@/core/till.api';
import { Receipt } from '@/shared/receipt';
import { AppButton, AppDialog } from '@/ui';

/** Paid. The change is the first thing to read. */
@Component({
  selector: 'app-done-dialog',
  imports: [AppButton, AppDialog, LucidePrinter, Receipt, TranslocoDirective],
  template: `
    <app-dialog *transloco="let t" [title]="t('pay.done')">
      @if (sale.given; as given) {
        <p class="flex items-baseline justify-between text-fg">
          <span class="text-lg">{{ t('pay.change') }}</span>
          <strong class="font-display text-5xl font-normal">{{ formats.money(given - sale.total) }}</strong>
        </p>
      }
      <app-receipt class="mx-auto w-full max-w-72 drop-shadow-lg" [sale]="sale" />
      <div class="flex gap-2">
        <button appButton type="button" size="lg" variant="outline" (click)="handlePrint()">
          <svg lucidePrinter aria-hidden="true"></svg>
          {{ t('receipt.print') }}
        </button>
        <button appButton type="button" size="lg" class="grow" (click)="dialog.close()">{{ t('pay.next') }}</button>
      </div>
    </app-dialog>
  `,
})
export class DoneDialog {
  protected readonly dialog = inject(DialogRef);
  protected readonly sale = inject<Sale>(DIALOG_DATA);
  protected readonly formats = inject(FormatsService);

  protected handlePrint(): void {
    window.print();
  }
}
