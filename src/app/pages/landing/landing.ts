import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import type { Picture, SaleLine } from '@/core/till.api';
import { Logo } from '@/shared/logo';
import { MadeBy } from '@/shared/made-by';
import { Preferences } from '@/shared/preferences';
import { ProductPicture } from '@/shared/product-picture';
import { type Printed, Receipt } from '@/shared/receipt';
import { AppButton } from '@/ui';

const MENU: { picture: Picture; price: number }[] = [
  { picture: 'orange', price: 350 },
  { picture: 'mango', price: 450 },
  { picture: 'berry', price: 420 },
  { picture: 'kiwi', price: 420 },
  { picture: 'banana', price: 480 },
  { picture: 'melon', price: 390 },
];
const LONGEST = 5;
const EVERY_MS = 1600;

@Component({
  selector: 'app-landing',
  imports: [AppButton, Logo, MadeBy, Preferences, ProductPicture, Receipt, RouterLink, TranslocoDirective],
  templateUrl: './landing.html',
  host: { class: 'flex min-h-dvh flex-col overflow-x-clip' },
})
export class Landing {
  private readonly transloco = inject(TranslocoService);
  protected readonly menu = MENU;
  protected readonly parts = ['fast', 'wait', 'drawer'] as const;

  private readonly counts = signal<ReadonlyMap<Picture, number>>(
    new Map([
      ['orange', 2],
      ['kiwi', 1],
    ]),
  );
  protected readonly number = signal(301);
  private readonly soldAt = new Date().toISOString();
  protected readonly receipt = computed((): Printed => {
    const lines = [...this.counts()].map(([picture, quantity]): SaleLine => ({
      name: this.transloco.translate(`landing.menu.${picture}`),
      price: MENU.find((product) => product.picture === picture)?.price ?? 0,
      quantity,
    }));
    const total = lines.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
    return { lines, subtotal: total, total, discount: 0, number: this.number(), soldAt: this.soldAt };
  });
  private readonly timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let turn = 0;
    this.timer = setInterval(() => this.add(MENU[(turn++ * 5 + 2) % MENU.length]?.picture ?? 'orange'), EVERY_MS);
  }

  /** From the first press on, it is the visitor's receipt. */
  protected handleAdd(picture: Picture): void {
    clearInterval(this.timer);
    this.add(picture);
  }

  private add(picture: Picture): void {
    this.counts.update((counts) => {
      // A new customer once the paper is long enough.
      if (!counts.has(picture) && counts.size >= LONGEST) {
        this.number.update((number) => number + 1);
        return new Map([[picture, 1]]);
      }
      return new Map(counts).set(picture, (counts.get(picture) ?? 0) + 1);
    });
  }
}
