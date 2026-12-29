import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { LucideLogOut, LucideSettings } from '@lucide/angular';

import { SessionService } from '@/core/session.service';
import { AppAvatar, AppMenu, AppMenuItem } from '@/ui';

@Component({
  selector: 'app-account-menu',
  imports: [AppAvatar, AppMenu, AppMenuItem, CdkMenuTrigger, LucideLogOut, LucideSettings, TranslocoDirective],
  templateUrl: './account-menu.html',
})
export class AccountMenu {
  private readonly session = inject(SessionService);
  protected readonly router = inject(Router);
  protected readonly user = this.session.user;
  private readonly guest = translateSignal('account.guest');
  protected readonly name = computed(() => this.user()?.name || this.user()?.email || this.guest());

  protected async handleSignOut(): Promise<void> {
    const wasGuest = this.user()?.isGuest;
    await this.session.signOut().catch(() => undefined);
    await this.router.navigateByUrl(wasGuest ? '/' : '/auth/login');
  }
}
