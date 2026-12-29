import { inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

import { ToastService } from './toast.service';

/** Runs a change that has no form of its own: one at a time, with a message when it goes wrong. True when it went through. */
export const injectChange = () => {
  const toasts = inject(ToastService);
  const transloco = inject(TranslocoService);
  const isBusy = signal(false);
  return {
    isBusy: isBusy.asReadonly(),
    run: async (change: () => Promise<unknown>, explain?: (error: unknown) => string | undefined): Promise<boolean> => {
      if (isBusy()) return false;
      isBusy.set(true);
      try {
        await change();
        return true;
      } catch (error) {
        toasts.show(transloco.translate(explain?.(error) ?? 'errors.connection'), 'danger');
        return false;
      } finally {
        isBusy.set(false);
      }
    },
  };
};
