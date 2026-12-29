import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { AppAlert } from './alert';

/** What went wrong with the whole form: a wrong password, a lost connection. */
@Component({
  selector: 'app-form-error',
  imports: [AppAlert, TranslocoDirective],
  template: `
    @if (kind()) {
      <app-alert *transloco="let t" tone="danger">{{ t('errors.' + kind()) }}</app-alert>
    }
  `,
})
export class AppFormError {
  readonly kind = input.required<string | undefined>();
}
