import { Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { FormatsService } from '@/core/formats.service';
import type { Sale, SaleLine } from '@/core/till.api';

export type Printed = Pick<Sale, 'number' | 'subtotal' | 'discount' | 'total' | 'soldAt'> &
  Partial<Pick<Sale, 'method' | 'given' | 'isRefunded'>> & { lines: readonly SaleLine[] };

/** The paper the customer takes home. It is white, whatever the theme, and alone on the page when printed. */
@Component({
  selector: 'app-receipt',
  imports: [TranslocoDirective],
  template: `
    <div *transloco="let t" class="receipt px-6 pt-8 pb-10 font-mono text-sm">
      <p class="text-center font-display text-2xl">{{ t('app.name') }}</p>
      <p class="mt-1 flex justify-between">
        <span>{{ t('receipt.number', { number: sale().number }) }}</span><span>{{
          formats.date(sale().soldAt, 'time')
        }}</span>
      </p>
      <ul class="mt-3 border-y-2 border-dashed border-current py-3">
        @for (line of sale().lines; track $index) {
          <li class="receipt-line flex justify-between gap-3">
            <span class="min-w-0 break-words"
              >{{ line.quantity }} × <bdi>{{ line.name }}</bdi></span
            >
            <span class="whitespace-nowrap">{{ formats.money(line.price * line.quantity) }}</span>
          </li>
        }
      </ul>
      <dl class="mt-3">
        @if (sale().discount) {
          <div class="flex justify-between">
            <dt>{{ t('receipt.discount', { percent: sale().discount }) }}</dt>
            <dd>{{ formats.money(sale().total - sale().subtotal) }}</dd>
          </div>
        }
        <div class="flex items-baseline justify-between text-xl font-bold">
          <dt>{{ t('receipt.total') }}</dt>
          <dd>{{ formats.money(sale().total) }}</dd>
        </div>
        @if (sale().method === 'card') {
          <div class="flex justify-between">
            <dt>{{ t('pay.card') }}</dt>
            <dd>{{ formats.money(sale().total) }}</dd>
          </div>
        }
        @if (sale().given; as given) {
          <div class="flex justify-between">
            <dt>{{ t('pay.cash') }}</dt>
            <dd>{{ formats.money(given) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt>{{ t('pay.change') }}</dt>
            <dd>{{ formats.money(given - sale().total) }}</dd>
          </div>
        }
      </dl>
      @if (sale().isRefunded) {
        <p class="mt-3 text-center text-lg font-bold">{{ t('sales.refunded') }}</p>
      }
      <p class="mt-4 text-center">{{ t('receipt.thanks') }}</p>
    </div>
  `,
  host: { class: 'block' },
})
export class Receipt {
  readonly sale = input.required<Printed>();
  protected readonly formats = inject(FormatsService);
}
