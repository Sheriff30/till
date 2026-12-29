import { inject, Service, signal } from '@angular/core';

import { AuthApi, type Credentials, type NewAccount, type User } from './auth.api';

/** Who is signed in. Supabase keeps and refreshes the session itself; this only follows it. */
@Service()
export class SessionService {
  private readonly api = inject(AuthApi);
  private readonly current = signal<User | null>(null);
  private watching?: Promise<void>;

  readonly user = this.current.asReadonly();

  /** Settles once it is known whether anyone is signed in. */
  ready(): Promise<void> {
    return (this.watching ??= this.api.watch((user) => this.current.set(user)));
  }

  async signIn(credentials: Credentials): Promise<void> {
    this.current.set(await this.api.signIn(credentials));
  }

  async startDemo(language: string): Promise<void> {
    this.current.set(await this.api.startDemo(language));
  }

  /** False when the address has to be confirmed first. */
  async signUp(account: NewAccount): Promise<boolean> {
    const user = await this.api.signUp(account);
    if (user) this.current.set(user);
    return !!user;
  }

  /** Signed out here whatever the network says. */
  async signOut(): Promise<void> {
    try {
      await this.api.signOut();
    } finally {
      this.current.set(null);
    }
  }
}
