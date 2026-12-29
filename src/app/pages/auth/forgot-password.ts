import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthApi } from '@/core/auth.api';
import { type Problem, submission } from '@/core/submission';
import { AppAlert, AppButton, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

import { AuthHeading } from './auth-heading';

@Component({
  selector: 'app-forgot-password',
  imports: [
    AppAlert,
    AppButton,
    AppField,
    AppFormError,
    AppInput,
    AppSpinner,
    AuthHeading,
    FormField,
    FormRoot,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly api = inject(AuthApi);
  protected readonly sentTo = signal('');

  private readonly request = signal({ email: '' });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.request,
    (path) => {
      required(path.email);
      email(path.email);
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    const { email } = this.request();
    try {
      await this.api.requestPasswordReset(email);
      this.sentTo.set(email);
      return;
    } catch {
      return { kind: 'connection' };
    }
  }
}
