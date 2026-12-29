import { screen } from '@testing-library/angular';

import { LINA, renderApp } from '@testing/render-app';

import { safeNext } from './session.guards';

describe('the guards', () => {
  it('send a visitor to sign in, and remember where they were going', async () => {
    const { router } = await renderApp('/app/settings');
    expect(router.url).toBe('/auth/login?next=%2Fapp%2Fsettings');
    expect(document.title).toBe('Sign in · Till');
  });

  it('let a member in, and past the sign-in page', async () => {
    const { router } = await renderApp('/auth/login?next=/app/settings', { user: LINA });
    expect(router.url).toBe('/app/settings');
    expect(screen.getByRole('button', { name: 'Lina Haddad’s account' })).toBeTruthy();
  });

  it('never follow a next that leaves the app', () => {
    for (const next of [
      '//evil.example',
      '/\\evil.example',
      'https://evil.example',
      'javascript:alert(1)',
      '',
      undefined,
    ])
      expect(safeNext(next)).toBe('/app');
    expect(safeNext('/app/settings?page=2')).toBe('/app/settings?page=2');
  });
});

describe('an address that leads nowhere', () => {
  it('has a page of its own', async () => {
    await renderApp('/nowhere/at/all');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  });
});
