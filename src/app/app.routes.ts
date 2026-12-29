import type { Routes } from '@angular/router';

import { guestOnly, memberOnly } from '@/core/session.guards';

/** A route's `title` is a translation key. */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'landing.title',
    loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing),
  },
  {
    path: 'auth',
    loadComponent: () => import('./layouts/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        title: 'auth.login.title',
        canActivate: [guestOnly],
        loadComponent: () => import('./pages/auth/login').then((m) => m.Login),
      },
      {
        path: 'sign-up',
        title: 'auth.signUp.title',
        canActivate: [guestOnly],
        loadComponent: () => import('./pages/auth/sign-up').then((m) => m.SignUp),
      },
      {
        path: 'forgot-password',
        title: 'auth.forgot.title',
        loadComponent: () => import('./pages/auth/forgot-password').then((m) => m.ForgotPassword),
      },
      // The reset email's link signs the person in, so this page is not for guests only.
      {
        path: 'reset-password',
        title: 'auth.reset.title',
        loadComponent: () => import('./pages/auth/reset-password').then((m) => m.ResetPassword),
      },
    ],
  },
  { path: 'demo', title: 'demo.title', loadComponent: () => import('./pages/demo').then((m) => m.Demo) },
  {
    path: 'app',
    canActivate: [memberOnly],
    loadComponent: () => import('./layouts/app-layout').then((m) => m.AppLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'nav.till',
        loadComponent: () => import('./pages/till/till').then((m) => m.TillPage),
      },
      {
        path: 'sales',
        title: 'nav.sales',
        loadComponent: () => import('./pages/sales/sales').then((m) => m.Sales),
      },
      {
        path: 'products',
        title: 'nav.products',
        loadComponent: () => import('./pages/products/products').then((m) => m.Products),
      },
      {
        path: 'settings',
        title: 'nav.settings',
        loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
      },
    ],
  },
  { path: '**', title: 'notFound.title', loadComponent: () => import('./pages/not-found').then((m) => m.NotFound) },
];
