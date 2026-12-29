import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideLockKeyhole,
  LucidePrinter,
  LucideReceiptText,
  LucideUndo2,
} from '@lucide/angular';

import { injectChange } from '@/core/change';
import { startOf, summary } from '@/core/day';
import { FormatsService, toDate } from '@/core/formats.service';
import { injectListState } from '@/core/list-state';
import { type Sale, TillApi } from '@/core/till.api';
import { ToastService } from '@/core/toast.service';
import { LoadFailed } from '@/shared/load-failed';
import { Receipt } from '@/shared/receipt';
import { AppButton, AppEmpty, AppSkeleton, DialogService } from '@/ui';

import { CloseForm } from './close-form';

const toDay = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/** A day's sales: what they came to, and each receipt. */
@Component({
  selector: 'app-sales',
  imports: [
    AppButton,
    AppEmpty,
    AppSkeleton,
    LoadFailed,
    LucideChevronLeft,
    LucideChevronRight,
    LucideLockKeyhole,
    LucidePrinter,
    LucideReceiptText,
    LucideUndo2,
    Receipt,
    TranslocoDirective,
  ],
  templateUrl: './sales.html',
})
export class Sales {
  private readonly api = inject(TillApi);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly list = injectListState();
  protected readonly change = injectChange();
  protected readonly formats = inject(FormatsService);

  /** From the address; today when left out. */
  readonly day = input('', {
    transform: (value: unknown) =>
      typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : '',
  });
  protected readonly date = computed(() => startOf(this.day() ? toDate(this.day()) : new Date()));
  protected readonly isToday = computed(() => toDay(this.date()) === toDay(new Date()));

  protected readonly sales = resource({
    params: () => this.date(),
    loader: ({ params }) => this.api.sales(params, startOf(params, 1)),
  });
  protected readonly found = computed(() => (this.sales.hasValue() ? this.sales.value() : []));
  protected readonly report = computed(() => summary(this.found()));
  protected readonly most = computed(() => Math.max(1, ...this.report().hours.map(({ total }) => total)));
  private readonly chosenId = signal('');
  protected readonly chosen = computed(() => this.found().find(({ id }) => id === this.chosenId()) ?? this.found()[0]);

  protected turn(days: number): void {
    const day = toDay(startOf(this.date(), days));
    void this.list.change({ day: day === toDay(new Date()) ? null : day });
  }

  protected handleChoose({ id }: Sale): void {
    this.chosenId.set(id);
  }

  protected handlePrint(): void {
    window.print();
  }

  protected handleRefund({ id, number, total }: Sale): void {
    this.dialogs.confirm({
      title: this.transloco.translate('sales.refundAsk', { number }),
      text: this.transloco.translate('sales.refundText', { amount: this.formats.money(total) }),
      action: this.transloco.translate('sales.refund'),
      onConfirm: async () => {
        if (await this.change.run(() => this.api.refund(id))) this.sales.reload();
      },
    });
  }

  protected async handleClose(): Promise<void> {
    let expected = 0;
    const isKnown = await this.change.run(async () => {
      expected = await this.api.inDrawer();
    });
    if (!isKnown) return;
    this.dialogs
      .open<boolean, number>(CloseForm, expected)
      .closed.subscribe((isClosed) => isClosed && this.toasts.show(this.transloco.translate('close.done')));
  }
}
