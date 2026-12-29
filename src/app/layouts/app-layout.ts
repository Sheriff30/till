import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AccountMenu } from '@/shared/account-menu';
import { GuestBanner } from '@/shared/guest-banner';
import { Logo } from '@/shared/logo';
import { MadeBy } from '@/shared/made-by';
import { Preferences } from '@/shared/preferences';

import { NavLinks } from './nav-links';

@Component({
  selector: 'app-layout',
  imports: [
    AccountMenu,
    GuestBanner,
    Logo,
    MadeBy,
    NavLinks,
    Preferences,
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
  ],
  templateUrl: './app-layout.html',
})
export class AppLayout {}
