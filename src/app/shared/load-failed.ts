import { Component, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { AppAlert } from '@/ui';

@Component({
  selector: 'app-load-failed',
  imports: [AppAlert, TranslocoDirective],
  template: `
    <app-alert *transloco="let t" tone="danger">
      {{ t('common.loadFailed') }}
      <button type="button" class="cursor-pointer rounded-sm font-medium underline focus-ring" (click)="again.emit()">
        {{ t('common.retry') }}
      </button>
    </app-alert>
  `,
})
export class LoadFailed {
  readonly again = output();
}
