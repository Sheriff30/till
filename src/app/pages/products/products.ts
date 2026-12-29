import { Component, computed, inject, resource } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { LucidePencil, LucidePlus, LucideTrash2 } from '@lucide/angular';

import { injectChange } from '@/core/change';
import { FormatsService } from '@/core/formats.service';
import { type Product, TillApi } from '@/core/till.api';
import { LoadFailed } from '@/shared/load-failed';
import { PageHeader } from '@/shared/page-header';
import { ProductPicture } from '@/shared/product-picture';
import { AppButton, AppEmpty, AppSkeleton, DialogService } from '@/ui';

import { ProductForm, type ProductOf } from './product-form';

@Component({
  selector: 'app-products',
  imports: [
    AppButton,
    AppEmpty,
    AppSkeleton,
    LoadFailed,
    LucidePencil,
    LucidePlus,
    LucideTrash2,
    PageHeader,
    ProductPicture,
    TranslocoDirective,
  ],
  template: `
    <div *transloco="let t" class="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <app-page-header [title]="t('nav.products')" [text]="t('products.text')">
        <button appButton type="button" (click)="handleForm()">
          <svg lucidePlus aria-hidden="true"></svg>
          {{ t('products.add') }}
        </button>
      </app-page-header>
      @if (products.error()) {
        <app-load-failed (again)="products.reload()" />
      } @else if (!products.hasValue()) {
        <app-skeleton class="h-96 rounded-lg" />
      } @else if (!products.value().length) {
        <app-empty class="rounded-lg bg-surface" [title]="t('products.emptyTitle')" [text]="t('products.emptyText')" />
      } @else {
        @for (group of groups(); track group.category) {
          <section>
            <h2 class="mb-2 font-display text-2xl text-fg">
              <bdi>{{ group.category }}</bdi>
            </h2>
            <ul class="divide-y divide-border rounded-lg bg-surface">
              @for (product of group.products; track product.id) {
                <li class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
                  <app-product-picture class="size-10" [class.opacity-35]="product.isOut" [picture]="product.picture" />
                  <bdi class="min-w-32 grow font-semibold break-words text-fg">{{ product.name }}</bdi>
                  <span class="font-display text-lg text-fg">{{ formats.money(product.price) }}</span>
                  <span class="flex items-center gap-1">
                    <button
                      appButton
                      type="button"
                      [variant]="product.isOut ? 'primary' : 'outline'"
                      [attr.aria-pressed]="product.isOut"
                      [attr.aria-label]="t('products.outOf', { name: product.name })"
                      (click)="handleOut(product)"
                    >
                      {{ t('products.out') }}
                    </button>
                    <button
                      appButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      [attr.aria-label]="t('products.changeOf', { name: product.name })"
                      (click)="handleForm(product)"
                    >
                      <svg lucidePencil aria-hidden="true"></svg>
                    </button>
                    <button
                      appButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      [attr.aria-label]="t('products.removeOf', { name: product.name })"
                      (click)="handleRemove(product)"
                    >
                      <svg lucideTrash2 aria-hidden="true"></svg>
                    </button>
                  </span>
                </li>
              }
            </ul>
          </section>
        }
      }
    </div>
  `,
})
export class Products {
  private readonly api = inject(TillApi);
  private readonly dialogs = inject(DialogService);
  private readonly transloco = inject(TranslocoService);
  private readonly change = injectChange();
  protected readonly formats = inject(FormatsService);

  protected readonly products = resource({ loader: () => this.api.products() });
  protected readonly groups = computed(() => {
    const products = this.products.hasValue() ? this.products.value() : [];
    return [...new Set(products.map(({ category }) => category))].map((category) => ({
      category,
      products: products.filter((product) => product.category === category),
    }));
  });

  protected handleForm(product?: Product): void {
    const categories = this.groups().map(({ category }) => category);
    this.dialogs
      .open<boolean, ProductOf>(ProductForm, { product, categories })
      .closed.subscribe((isSaved) => isSaved && this.products.reload());
  }

  protected async handleOut({ id, isOut }: Product): Promise<void> {
    if (await this.change.run(() => this.api.mark(id, !isOut)))
      this.products.update((products) =>
        products?.map((product) => (product.id === id ? { ...product, isOut: !isOut } : product)),
      );
  }

  protected handleRemove({ id, name }: Product): void {
    this.dialogs.confirm({
      title: this.transloco.translate('products.removeAsk', { name }),
      text: this.transloco.translate('products.removeText'),
      action: this.transloco.translate('common.delete'),
      onConfirm: async () => {
        if (await this.change.run(() => this.api.removeProduct(id))) this.products.reload();
      },
    });
  }
}
