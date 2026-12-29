import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthApi } from '@/core/auth.api';
import { SessionService } from '@/core/session.service';
import { type Problem, submission } from '@/core/submission';
import { AppButton, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

import { AuthHeading } from './auth-heading';
import { MIN_PASSWORD } from './password';

@Component({
  selector: 'app-reset-password',
  imports: [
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
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  /** Supabase reads the session from the link's address, so this starts before the person types. */
  private readonly ready = inject(SessionService).ready();

  private readonly change = signal({ password: '' });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.change,
    (path) => {
      required(path.password);
      minLength(path.password, MIN_PASSWORD);
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    try {
      await this.ready;
      await this.api.setPassword(this.change().password);
      await this.router.navigateByUrl('/app');
      return;
    } catch {
      return { kind: 'expiredLink' };
    }
  }
}
