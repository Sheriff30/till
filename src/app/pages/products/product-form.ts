import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, max, maxLength, min, required } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';

import { type Problem, submission } from '@/core/submission';
import { type Picture, PICTURES, type Product, TillApi } from '@/core/till.api';
import { ProductPicture } from '@/shared/product-picture';
import { AppButton, AppDialog, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

/** A product to change, and the categories there are. */
export type ProductOf = { product?: Product; categories: string[] };

/** Closes with true. */
@Component({
  selector: 'app-product-form',
  imports: [
    AppButton,
    AppDialog,
    AppField,
    AppFormError,
    AppInput,
    AppSpinner,
    FormField,
    FormRoot,
    ProductPicture,
    TranslocoDirective,
  ],
  template: `
    <app-dialog *transloco="let t" [title]="t(data.product ? 'products.change' : 'products.add')">
      <form [formRoot]="form" class="flex flex-col gap-4">
        <app-form-error [kind]="problem()" class="empty:hidden" />
        <app-field [label]="t('products.name')" [control]="form.name">
          <input appInput type="text" dir="auto" autocomplete="off" [formField]="form.name" />
        </app-field>
        <div class="grid grid-cols-2 gap-4">
          <app-field [label]="t('products.price')" [control]="form.price">
            <input appInput type="number" inputmode="decimal" step="0.01" dir="ltr" [formField]="form.price" />
          </app-field>
          <app-field [label]="t('products.category')" [control]="form.category">
            <input appInput type="text" dir="auto" autocomplete="off" list="categories" [formField]="form.category" />
            <datalist id="categories">
              @for (category of data.categories; track category) {
                <option [value]="category"></option>
              }
            </datalist>
          </app-field>
        </div>
        <div role="radiogroup" class="grid grid-cols-5 gap-2 sm:grid-cols-9" [attr.aria-label]="t('products.picture')">
          @for (each of pictures; track each) {
            <button
              type="button"
              role="radio"
              class="cursor-pointer rounded-md border-2 border-transparent bg-surface-sunken p-1 focus-ring aria-checked:border-accent"
              [attr.aria-checked]="picture() === each"
              [attr.aria-label]="t('pictures.' + each)"
              (click)="picture.set(each)"
            >
              <app-product-picture [picture]="each" />
            </button>
          }
        </div>
        <button appButton type="submit" size="lg" [isBusy]="form().submitting()">
          @if (form().submitting()) {
            <app-spinner />
          }
          {{ t('common.save') }}
        </button>
      </form>
    </app-dialog>
  `,
})
export class ProductForm {
  private readonly api = inject(TillApi);
  private readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<ProductOf>(DIALOG_DATA);
  protected readonly pictures = PICTURES;

  protected readonly picture = signal<Picture>(this.data.product?.picture ?? 'cup');
  private readonly details = signal<{ name: string; price: number | null; category: string }>({
    name: this.data.product?.name ?? '',
    price: this.data.product ? this.data.product.price / 100 : null,
    category: this.data.product?.category ?? this.data.categories[0] ?? '',
  });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.details,
    (path) => {
      required(path.name);
      maxLength(path.name, 40);
      required(path.price);
      min(path.price, 0);
      max(path.price, 100_000);
      required(path.category);
      maxLength(path.category, 30);
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    const { name, price, category } = this.details();
    try {
      await this.api.saveProduct(this.data.product?.id ?? null, {
        name: name.trim(),
        price: Math.round((price ?? 0) * 100),
        category: category.trim(),
        picture: this.picture(),
      });
      this.dialog.close(true);
      return;
    } catch {
      return { kind: 'connection' };
    }
  }
}
