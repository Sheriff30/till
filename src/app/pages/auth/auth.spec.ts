import { screen, waitFor } from '@testing-library/angular';

import { LanguageService } from '@/core/language.service';
import { LINA, renderApp } from '@testing/render-app';

describe('signing in', () => {
  it('continues to where the person was going', async () => {
    const signIn = vi.fn(async () => LINA);
    const { person, router } = await renderApp('/auth/login?next=/app/settings', { auth: { signIn } });
    await person.type(screen.getByLabelText(/^Email/), 'lina@example.com');
    await person.type(screen.getByLabelText(/^Password/), 'long-enough{Enter}');
    await waitFor(() => expect(router.url).toBe('/app/settings'));
    expect(signIn).toHaveBeenCalledWith({ email: 'lina@example.com', password: 'long-enough' });
  });

  it('asks for what is missing, and goes to the first of them, before calling anyone', async () => {
    const signIn = vi.fn();
    const { person } = await renderApp('/auth/login', { auth: { signIn } });
    await person.click(screen.getByRole('button', { name: 'Sign in' }));
    const email = screen.getByLabelText(/^Email/);
    expect(await screen.findAllByText('This can’t be empty.')).toHaveLength(2);
    expect(document.activeElement).toBe(email);
    expect(email.getAttribute('aria-describedby')).toBe(screen.getAllByRole('alert')[0]?.id);
    await person.type(email, 'lina');
    expect(await screen.findByText('Enter a valid email address.')).toBeTruthy();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('tells a wrong password from a bad connection', async () => {
    const signIn = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error(), { code: 'invalid_credentials' }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { person } = await renderApp('/auth/login', { auth: { signIn } });
    await person.type(screen.getByLabelText(/^Email/), 'lina@example.com');
    await person.type(screen.getByLabelText(/^Password/), 'wrong{Enter}');
    expect(await screen.findByText('The email or password is incorrect.')).toBeTruthy();
    await person.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText(/Check your connection/)).toBeTruthy();
  });

  it('reads in Arabic, its problems too when the language changes under them', async () => {
    const { fixture, person } = await renderApp('/auth/login');
    await person.click(screen.getByRole('button', { name: 'Sign in' }));
    await fixture.debugElement.injector.get(LanguageService).set('ar');
    expect(await screen.findByRole('heading', { name: 'تسجيل الدخول' })).toBeTruthy();
    expect(screen.getAllByText('لا يمكن أن يبقى فارغًا.')).toHaveLength(2);
    expect(document.documentElement.dir).toBe('rtl');
  });
});

describe('the demo', () => {
  // It loads the app's own pages for the first time, which a slow computer takes a while over.
  it('opens without an account, and offers one', { timeout: 30_000 }, async () => {
    const startDemo = vi.fn(async () => ({ id: '9', email: '', name: '', isGuest: true }));
    const { router } = await renderApp('/demo', { auth: { startDemo } });
    await waitFor(() => expect(router.url).toBe('/app'));
    expect(await screen.findByRole('link', { name: 'Create an account' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Guest’s account' })).toBeTruthy();
  });

  it('says so when it can’t start', async () => {
    const startDemo = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await renderApp('/demo', { auth: { startDemo } });
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});

describe('creating an account', () => {
  it('says where the link went when the address has to be confirmed', async () => {
    const signUp = vi.fn(async () => null);
    const { person } = await renderApp('/auth/sign-up', { auth: { signUp } });
    await person.type(screen.getByLabelText(/^Your name/), ' Lina ');
    await person.type(screen.getByLabelText(/^Email/), 'lina@example.com');
    await person.type(screen.getByLabelText(/^Password/), 'long-enough{Enter}');
    expect(await screen.findByText(/Check lina@example.com for a link/)).toBeTruthy();
    expect(signUp).toHaveBeenCalledWith({ name: 'Lina', email: 'lina@example.com', password: 'long-enough' });
  });

  it('puts a password that is too easy under its field', async () => {
    const signUp = vi.fn().mockRejectedValue(Object.assign(new Error(), { code: 'weak_password' }));
    const { person } = await renderApp('/auth/sign-up', { auth: { signUp } });
    await person.type(screen.getByLabelText(/^Your name/), 'Lina');
    await person.type(screen.getByLabelText(/^Email/), 'lina@example.com');
    await person.type(screen.getByLabelText(/^Password/), 'password{Enter}');
    expect(await screen.findByText(/too easy to guess/)).toBeTruthy();
    expect(screen.getByLabelText(/^Password/).getAttribute('aria-invalid')).toBe('true');
  });
});
