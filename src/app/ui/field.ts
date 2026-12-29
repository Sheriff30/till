import { Component, computed, input } from '@angular/core';
import type { Field } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';

let count = 0;

/**
 * A label, a hint and the first problem of one form field. Put an `appInput` inside: it finds its label and its problem by
 * itself. The words for a problem are in the locale files, under `errors` and its kind.
 */
@Component({
  selector: 'app-field',
  imports: [TranslocoDirective],
  template: `
    <label [attr.for]="id" class="text-sm font-medium text-fg">
      {{ label() }}
      @if (isRequired()) {
        <span aria-hidden="true" class="text-danger">*</span>
      }
    </label>
    <ng-content />
    @if (problem(); as error) {
      <p *transloco="let t" [id]="noteId" role="alert" class="text-xs text-danger">
        {{ t('errors.' + error.kind, params(error)) }}
      </p>
    } @else if (hint()) {
      <p [id]="noteId" class="text-xs text-fg-muted">{{ hint() }}</p>
    }
  `,
  host: { class: 'flex flex-col gap-1.5' },
})
export class AppField {
  readonly label = input.required<string>();
  readonly hint = input<string>();
  /** The form's field; left out for a control that belongs to no form. */
  readonly control = input<Field<unknown>>();

  readonly id = `field-${++count}`;
  readonly noteId = `${this.id}-note`;

  protected readonly isRequired = computed(() => this.control()?.().required() ?? false);
  /** Kept back until the person has been there, or has tried to send the form. */
  readonly problem = computed(() => {
    const state = this.control()?.();
    return state?.touched() ? state.errors()[0] : undefined;
  });
  readonly note = computed(() => (this.problem() || this.hint() ? this.noteId : null));

  /** What a problem's words may mention: "at least {minLength} characters". */
  protected params(error: object): Record<string, unknown> {
    return { ...error };
  }
}
