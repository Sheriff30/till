import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, max, min, required, validate } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';

import { FormatsService } from '@/core/formats.service';
import { type Problem, submission } from '@/core/submission';
import { TillApi } from '@/core/till.api';
import { AppButton, AppDialog, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

/** The drawer is counted and the day is over. Closes with true. */
@Component({
  selector: 'app-close-form',
  imports: [
    AppButton,
    AppDialog,
    AppField,
    AppFormError,
    AppInput,
    AppSpinner,
    FormField,
    FormRoot,
    TranslocoDirective,
  ],
  template: `
    <app-dialog
      *transloco="let t"
      [title]="t('close.title')"
      [text]="t('close.text', { amount: formats.money(expected) })"
    >
      <form [formRoot]="form" class="flex flex-col gap-4">
        <app-form-error [kind]="problem()" class="empty:hidden" />
        <app-field [label]="t('close.counted')" [control]="form.counted">
          <input
            appInput
            type="number"
            inputmode="decimal"
            step="0.01"
            dir="ltr"
            class="h-14! text-2xl! font-bold"
            [formField]="form.counted"
          />
        </app-field>
        @if (difference(); as cents) {
          <p role="status" class="font-medium text-danger">
            {{ t(cents < 0 ? 'close.less' : 'close.more', { amount: formats.money(cents < 0 ? -cents : cents) }) }}
          </p>
        } @else if (details().counted !== null) {
          <p role="status" class="font-medium text-success">{{ t('close.exact') }}</p>
        }
        <app-field [label]="t('close.kept')" [hint]="t('close.keptHint')" [control]="form.kept">
          <input appInput type="number" inputmode="decimal" step="0.01" dir="ltr" [formField]="form.kept" />
        </app-field>
        <button appButton type="submit" size="lg" [isBusy]="form().submitting()">
          @if (form().submitting()) {
            <app-spinner />
          }
          {{ t('close.submit') }}
        </button>
      </form>
    </app-dialog>
  `,
})
export class CloseForm {
  private readonly api = inject(TillApi);
  private readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly expected = inject<number>(DIALOG_DATA);
  protected readonly formats = inject(FormatsService);

  protected readonly details = signal<{ counted: number | null; kept: number | null }>({ counted: null, kept: 50 });
  protected readonly difference = computed(() => {
    const { counted } = this.details();
    return counted === null ? 0 : Math.round(counted * 100) - this.expected;
  });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.details,
    (path) => {
      required(path.counted);
      min(path.counted, 0);
      max(path.counted, 1_000_000);
      required(path.kept);
      min(path.kept, 0);
      validate(path.kept, ({ value, valueOf }) =>
        (value() ?? 0) > (valueOf(path.counted) ?? 0) ? { kind: 'keptTooMuch' } : null,
      );
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    const { counted, kept } = this.details();
    try {
      await this.api.closeDay(Math.round((counted ?? 0) * 100), Math.round((kept ?? 0) * 100));
      this.dialog.close(true);
      return;
    } catch {
      return { kind: 'connection' };
    }
  }
}
