import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { LucideDynamicIcon, LucideApple, LucideCalculator, LucideReceiptText, LucideSettings } from '@lucide/angular';

const LINKS = [
  { path: '/app', label: 'nav.till', icon: LucideCalculator },
  { path: '/app/sales', label: 'nav.sales', icon: LucideReceiptText },
  { path: '/app/products', label: 'nav.products', icon: LucideApple },
  { path: '/app/settings', label: 'nav.settings', icon: LucideSettings },
] as const;

/** Under the thumb on a phone; where the layout puts it on anything wider. */
@Component({
  selector: 'app-nav-links',
  imports: [LucideDynamicIcon, RouterLink, RouterLinkActive, TranslocoDirective],
  template: `
    <nav
      *transloco="let t"
      [attr.aria-label]="t('nav.main')"
      class="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:border-border max-md:bg-surface max-md:pb-[env(safe-area-inset-bottom)]"
    >
      <ul class="flex max-md:justify-around md:flex-col md:gap-2">
        @for (link of links; track link.path) {
          <li class="max-md:min-w-0 max-md:grow max-md:basis-0">
            <a
              [routerLink]="link.path"
              routerLinkActive="bg-accent! text-accent-fg!"
              [routerLinkActiveOptions]="{ exact: link.path === '/app' }"
              ariaCurrentWhenActive="page"
              class="flex flex-col items-center justify-center gap-1 rounded-md text-xs text-fg-inverse/80 focus-ring hover:text-fg-inverse max-md:h-14 max-md:text-fg-muted max-md:hover:text-fg md:h-16"
            >
              <svg [lucideIcon]="link.icon" aria-hidden="true" class="size-5 shrink-0"></svg>
              <span class="max-w-full truncate">{{ t(link.label) }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class NavLinks {
  protected readonly links = LINKS;
}
