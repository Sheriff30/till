import { DOCUMENT, inject, Service, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

/** The theme for the whole app, remembered for the next visit. `index.html` applies it before the first paint. */
@Service()
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly chosen = signal<Theme>(this.root.classList.contains('dark') ? 'dark' : 'light');

  readonly theme = this.chosen.asReadonly();

  set(theme: Theme): void {
    this.chosen.set(theme);
    this.root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage blocked: it lasts for this visit.
    }
  }
}
