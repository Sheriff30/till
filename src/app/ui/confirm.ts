import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { AppButton } from './button';
import { AppDialog } from './dialog';
import { AppSpinner } from './spinner';

export type Confirmation = {
  title: string;
  text: string;
  /** What the button does, in a word or two. */
  action: string;
  onConfirm: () => Promise<void>;
};

@Component({
  selector: 'app-confirm',
  imports: [AppButton, AppDialog, AppSpinner, TranslocoDirective],
  template: `
    <app-dialog [title]="data.title" [text]="data.text">
      <div *transloco="let t" class="flex justify-end gap-2">
        <button appButton type="button" variant="outline" (click)="dialog.close()">{{ t('common.cancel') }}</button>
        <button appButton type="button" variant="danger" [isBusy]="isBusy()" (click)="handleConfirm()">
          @if (isBusy()) {
            <app-spinner />
          }
          {{ data.action }}
        </button>
      </div>
    </app-dialog>
  `,
})
export class AppConfirm {
  protected readonly data = inject<Confirmation>(DIALOG_DATA);
  protected readonly dialog = inject(DialogRef);
  protected readonly isBusy = signal(false);

  protected async handleConfirm(): Promise<void> {
    if (this.isBusy()) return;
    this.isBusy.set(true);
    await this.data.onConfirm();
    this.dialog.close();
  }
}
