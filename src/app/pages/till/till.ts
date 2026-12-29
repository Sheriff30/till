import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { LucideHand, LucideMinus, LucidePlus, LucideShoppingBasket, LucideTrash2 } from '@lucide/angular';

import { FormatsService } from '@/core/formats.service';
import { OrderService } from '@/core/order.service';
import { type Payment, type Product, type Sale, SoldOutError, TillApi } from '@/core/till.api';
import { ToastService } from '@/core/toast.service';
import { LoadFailed } from '@/shared/load-failed';
import { ProductPicture } from '@/shared/product-picture';
import { AppButton, AppEmpty, AppSkeleton, DialogService } from '@/ui';

import { DoneDialog } from './done-dialog';
import { PayForm } from './pay-form';

const DISCOUNTS = [0, 10, 20, 50];

@Component({
  selector: 'app-till',
  imports: [
    AppButton,
    AppEmpty,
    AppSkeleton,
    LoadFailed,
    LucideHand,
    LucideMinus,
    LucidePlus,
    LucideShoppingBasket,
    LucideTrash2,
    ProductPicture,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './till.html',
})
export class TillPage {
  private readonly api = inject(TillApi);
  private readonly dialogs = inject(DialogService);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly order = inject(OrderService);
  protected readonly formats = inject(FormatsService);
  protected readonly discounts = DISCOUNTS;

  protected readonly products = resource({ loader: () => this.api.products() });
  protected readonly categories = computed(() => [
    ...new Set((this.products.hasValue() ? this.products.value() : []).map(({ category }) => category)),
  ]);
  protected readonly category = signal('');
  protected readonly shown = computed(() => {
    const products = this.products.hasValue() ? this.products.value() : [];
    const category = this.category();
    return category && this.categories().includes(category)
      ? products.filter((product) => product.category === category)
      : products;
  });
  private readonly counts = computed(
    () => new Map(this.order.lines().map(({ product, quantity }) => [product.id, quantity])),
  );
  protected readonly isSelling = signal(false);

  protected countOf({ id }: Product): number {
    return this.counts().get(id) ?? 0;
  }

  protected handlePay(): void {
    if (!this.order.lines().length || this.isSelling()) return;
    this.dialogs.open<Payment, number>(PayForm, this.order.total()).closed.subscribe((payment) => {
      if (payment) void this.sell(payment);
    });
  }

  private async sell(payment: Payment): Promise<void> {
    this.isSelling.set(true);
    try {
      const lines = this.order.lines().map(({ product, quantity }) => ({ product: product.id, quantity }));
      const sale = await this.api.sell(lines, this.order.discount(), payment);
      this.order.clear();
      this.dialogs.open<void, Sale>(DoneDialog, sale);
    } catch (error) {
      this.toasts.show(
        this.transloco.translate(error instanceof SoldOutError ? 'till.soldOut' : 'errors.connection'),
        'danger',
      );
      this.products.reload();
    } finally {
      this.isSelling.set(false);
    }
  }
}
