import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { Logo } from '@/shared/logo';
import { MadeBy } from '@/shared/made-by';
import { Preferences } from '@/shared/preferences';

@Component({
  selector: 'app-auth-layout',
  imports: [Logo, MadeBy, Preferences, RouterLink, RouterOutlet],
  template: `
    <header class="flex items-center justify-between p-4">
      <a routerLink="/" class="rounded-md focus-ring"><app-logo /></a>
      <app-preferences />
    </header>
    <main class="mx-auto flex w-full max-w-sm grow flex-col justify-center px-4 py-10"><router-outlet /></main>
    <app-made-by />
  `,
  host: { class: 'flex min-h-dvh flex-col' },
})
export class AuthLayout {}
