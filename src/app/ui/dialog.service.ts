import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import type { ComponentType } from '@angular/cdk/portal';
import { inject, Service } from '@angular/core';

import { AppConfirm, type Confirmation } from './confirm';

/** Opens dialogs: the page behind waits, Escape closes, and the focus goes back where it was. */
@Service()
export class DialogService {
  private readonly dialog = inject(Dialog);
  private count = 0;

  open<TResult, TData = unknown>(content: ComponentType<unknown>, data?: TData): DialogRef<TResult> {
    const id = `dialog-${++this.count}`;
    return this.dialog.open<TResult, TData>(content, {
      id,
      data,
      // `app-dialog` gives its title this id, so the dialog is announced by it.
      ariaLabelledBy: `${id}-title`,
      width: '28rem',
      maxWidth: 'calc(100vw - 2rem)',
      backdropClass: 'bg-overlay',
      autoFocus: 'first-tabbable',
    });
  }

  /** Asks before something that can't be undone, and stays open, busy, while it happens. */
  confirm(confirmation: Confirmation): void {
    this.open(AppConfirm, confirmation);
  }
}
