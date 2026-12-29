import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { safeNext } from '@/core/session.guards';
import { SessionService } from '@/core/session.service';
import { type Problem, submission } from '@/core/submission';
import { AppButton, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

import { AuthHeading } from './auth-heading';

@Component({
  selector: 'app-login',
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
  templateUrl: './login.html',
})
export class Login {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  /** Where to go once signed in: `?next=` in the address. */
  readonly next = input<string>();

  private readonly credentials = signal({ email: '', password: '' });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.credentials,
    (path) => {
      required(path.email);
      email(path.email);
      required(path.password);
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    try {
      await this.session.signIn(this.credentials());
      await this.router.navigateByUrl(safeNext(this.next()));
      return;
    } catch (error) {
      return { kind: (error as { code?: string }).code === 'invalid_credentials' ? 'badCredentials' : 'connection' };
    }
  }
}
