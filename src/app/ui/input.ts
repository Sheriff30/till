import { Directive, inject } from '@angular/core';

import { AppField } from './field';

/** The look of every text control, and its link to the `app-field` around it. */
@Directive({
  selector: 'input[appInput], textarea[appInput], select[appInput]',
  host: {
    class:
      'border-border-strong bg-surface text-fg placeholder:text-fg-muted focus-ring-input state-invalid h-control-md w-full rounded-md border px-2.5 text-sm transition-colors disabled:opacity-50 [textarea]:h-24 [textarea]:resize-y [textarea]:py-2',
    '[attr.id]': 'field?.id',
    '[attr.aria-invalid]': 'field?.problem() ? true : null',
    '[attr.aria-describedby]': 'field?.note() ?? null',
  },
})
export class AppInput {
  protected readonly field = inject(AppField, { optional: true });
}
