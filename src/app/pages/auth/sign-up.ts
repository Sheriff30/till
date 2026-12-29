import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot, maxLength, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { safeNext } from '@/core/session.guards';
import { SessionService } from '@/core/session.service';
import { type Problem, submission } from '@/core/submission';
import { AppAlert, AppButton, AppField, AppFormError, AppInput, AppSpinner } from '@/ui';

import { AuthHeading } from './auth-heading';
import { MIN_PASSWORD } from './password';

@Component({
  selector: 'app-sign-up',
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
  templateUrl: './sign-up.html',
})
export class SignUp {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  readonly next = input<string>();

  protected readonly minPassword = MIN_PASSWORD;
  /** The address that has to be confirmed before signing in. */
  protected readonly sentTo = signal('');

  private readonly account = signal({ name: '', email: '', password: '' });
  protected readonly problem = signal<string | undefined>(undefined);
  protected readonly form = form(
    this.account,
    (path) => {
      required(path.name);
      maxLength(path.name, 60);
      required(path.email);
      email(path.email);
      required(path.password);
      minLength(path.password, MIN_PASSWORD);
    },
    { submission: submission(this.problem, () => this.handleSubmit()) },
  );

  private async handleSubmit(): Promise<Problem> {
    const { name, email, password } = this.account();
    try {
      if (await this.session.signUp({ name: name.trim(), email, password }))
        await this.router.navigateByUrl(safeNext(this.next()));
      else this.sentTo.set(email);
      return;
    } catch (error) {
      if ((error as { code?: string }).code === 'weak_password')
        return { kind: 'weakPassword', field: this.form.password };
      return { kind: 'connection' };
    }
  }
}
