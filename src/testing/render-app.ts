import type { Provider } from '@angular/core';
import { Router } from '@angular/router';
import { render } from '@testing-library/angular';
import { userEvent } from '@testing-library/user-event';

import { App } from '@/app';
import { appConfig } from '@/app.config';
import { AuthApi, type User } from '@/core/auth.api';

export const LINA: User = { id: '7', email: 'lina@example.com', name: 'Lina Haddad', isGuest: false };

type Options = { user?: User; auth?: Partial<AuthApi>; providers?: Provider[] };

/** The whole app at an address, as a visitor finds it: signed out unless there is a `user`. */
export async function renderApp(path: string, { user, auth, providers = [] }: Options = {}) {
  window.history.replaceState(null, '', path);
  const watch: AuthApi['watch'] = (onChange) => Promise.resolve(onChange(user ?? null));
  const view = await render(App, {
    providers: [...appConfig.providers, { provide: AuthApi, useValue: { watch, ...auth } }, ...providers],
  });
  const router = view.fixture.debugElement.injector.get(Router);
  await router.navigateByUrl(path);
  await view.fixture.whenStable();
  return { ...view, router, person: userEvent.setup() };
}
