import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideBanknote, LucideCreditCard, LucideDelete } from '@lucide/angular';

import { FormatsService } from '@/core/formats.service';
import { notesFor } from '@/core/order.service';
import type { Payment } from '@/core/till.api';
import { AppButton, AppDialog } from '@/ui';

const MOST_DIGITS = 7;

/** Card, or how much cash was handed over. Closes with the payment. */
@Component({
  selector: 'app-pay-form',
  imports: [AppButton, AppDialog, LucideBanknote, LucideCreditCard, LucideDelete, TranslocoDirective],
  template: `
    <app-dialog *transloco="let t" [title]="t('pay.title')">
      <p class="font-display text-5xl text-fg">{{ formats.money(due) }}</p>
      <button
        appButton
        type="button"
        size="lg"
        class="h-14! text-lg!"
        (click)="dialog.close({ method: 'card', given: null })"
      >
        <svg lucideCreditCard aria-hidden="true"></svg>
        {{ t('pay.card') }}
      </button>
      <section class="flex flex-col gap-3 border-t border-border pt-5">
        <h3 class="font-semibold text-fg">{{ t('pay.cash') }}</h3>
        <div class="grid grid-cols-4 gap-2">
          @for (note of notes; track note) {
            <button appButton type="button" variant="outline" class="h-11! px-1!" (click)="digits.set('' + note)">
              {{ formats.money(note) }}
            </button>
          }
        </div>
        <div class="flex items-baseline justify-between rounded-md bg-surface-sunken px-4 py-2 text-fg" role="status">
          <span>{{ change() < 0 ? t('pay.missing') : t('pay.change') }}</span>
          <strong class="font-display text-3xl font-normal" [class.text-danger]="change() < 0">{{
            digits() ? formats.money(change() < 0 ? -change() : change()) : '–'
          }}</strong>
        </div>
        <div dir="ltr" class="grid grid-cols-3 gap-2" role="group" [attr.aria-label]="t('pay.keys')">
          @for (key of keys; track key) {
            <button
              type="button"
              class="h-12 state-press cursor-pointer rounded-md bg-surface-sunken font-display text-xl text-fg focus-ring hover:bg-border"
              (click)="handleKey(key)"
            >
              {{ key }}
            </button>
          }
          <button
            type="button"
            class="flex h-12 state-press cursor-pointer items-center justify-center rounded-md bg-surface-sunken text-fg focus-ring hover:bg-border"
            [attr.aria-label]="t('pay.back')"
            (click)="digits.set(digits().slice(0, -1))"
          >
            <svg lucideDelete aria-hidden="true" class="size-5"></svg>
          </button>
        </div>
        <button
          appButton
          type="button"
          size="lg"
          variant="primary"
          class="h-14! text-lg!"
          [disabled]="!digits() || change() < 0"
          (click)="dialog.close({ method: 'cash', given: given() })"
        >
          <svg lucideBanknote aria-hidden="true"></svg>
          {{ t('pay.take') }}
        </button>
      </section>
    </app-dialog>
  `,
  host: { '(document:keydown)': 'handleTyped($event)' },
})
export class PayForm {
  protected readonly dialog = inject<DialogRef<Payment>>(DialogRef);
  protected readonly due = inject<number>(DIALOG_DATA);
  protected readonly formats = inject(FormatsService);
  protected readonly notes = notesFor(this.due);
  protected readonly keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'] as const;

  /** As on any till: the last two are cents. */
  protected readonly digits = signal('');
  protected readonly given = computed(() => Number(this.digits() || 0));
  protected readonly change = computed(() => this.given() - this.due);

  protected handleKey(key: string): void {
    this.digits.update((digits) => (digits + key).replace(/^0+/, '').slice(0, MOST_DIGITS));
  }

  protected handleTyped({ key }: KeyboardEvent): void {
    if (/^\d$/.test(key)) this.handleKey(key);
    if (key === 'Backspace') this.digits.update((digits) => digits.slice(0, -1));
  }
}
