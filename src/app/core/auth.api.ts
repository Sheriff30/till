import { inject, Service } from '@angular/core';
import type { User as SupabaseUser } from '@supabase/supabase-js';

import { SUPABASE } from './supabase';

export type User = { id: string; email: string; name: string; isGuest: boolean };
export type Credentials = { email: string; password: string };
export type NewAccount = Credentials & { name: string };

const toUser = ({ id, email = '', user_metadata, is_anonymous: isGuest = false }: SupabaseUser): User => {
  const name: unknown = user_metadata['display_name'];
  return { id, email, name: typeof name === 'string' ? name : '', isGuest };
};

const linkTo = (path: string) => `${window.location.origin}${path}`;

@Service()
export class AuthApi {
  private readonly supabase = inject(SUPABASE);

  /** A demo of the visitor's own, already full: nobody else sees it, and it is cleared away after two days. */
  async startDemo(language: string): Promise<User> {
    const client = await this.supabase();
    const { data, error } = await client.auth.signInAnonymously();
    if (error) throw error;
    if (!data.user) throw new Error('The demo has no user');
    const { error: failure } = await client.rpc('fill_demo', { language });
    if (failure) throw failure;
    return toUser(data.user);
  }

  async signIn(credentials: Credentials): Promise<User> {
    const { auth } = await this.supabase();
    const { data, error } = await auth.signInWithPassword(credentials);
    if (error) throw error;
    return toUser(data.user);
  }

  /** Null when the address has to be confirmed first: Supabase has sent the email. */
  async signUp({ name, email, password }: NewAccount): Promise<User | null> {
    const { auth } = await this.supabase();
    const { data, error } = await auth.signUp({
      email,
      password,
      options: { data: { display_name: name }, emailRedirectTo: linkTo('/app') },
    });
    if (error) throw error;
    return data.session ? toUser(data.session.user) : null;
  }

  /** Ends the session on this device. */
  async signOut(): Promise<void> {
    const { auth } = await this.supabase();
    const { error } = await auth.signOut({ scope: 'local' });
    if (error) throw error;
  }

  async requestPasswordReset(email: string): Promise<void> {
    const { auth } = await this.supabase();
    const { error } = await auth.resetPasswordForEmail(email, { redirectTo: linkTo('/auth/reset-password') });
    if (error) throw error;
  }

  /** Sets a new password for whoever followed the link in the reset email. */
  async setPassword(password: string): Promise<void> {
    const { auth } = await this.supabase();
    const { error } = await auth.updateUser({ password });
    if (error) throw error;
  }

  /** Who is signed in now, and every change after that, in this tab or another. */
  async watch(onChange: (user: User | null) => void): Promise<void> {
    const { auth } = await this.supabase();
    await new Promise<void>((resolve) => {
      auth.onAuthStateChange((_event, session) => {
        onChange(session && toUser(session.user));
        resolve();
      });
    });
  }
}
