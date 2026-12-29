import { Service, signal } from '@angular/core';

export type Toast = { id: number; text: string; tone: 'success' | 'danger' };

const VISIBLE_MS = 5000;

/** Short messages about something that just happened. `app-toaster` shows them. */
@Service()
export class ToastService {
  private readonly current = signal<Toast | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  private last = 0;

  readonly toast = this.current.asReadonly();

  /** One at a time: a second one replaces the first. */
  show(text: string, tone: Toast['tone'] = 'success'): void {
    this.current.set({ id: ++this.last, text, tone });
    this.resume();
  }

  dismiss(): void {
    this.pause();
    this.current.set(null);
  }

  /** It waits while someone is reading it. */
  pause(): void {
    clearTimeout(this.timer);
  }

  resume(): void {
    this.pause();
    this.timer = setTimeout(() => this.current.set(null), VISIBLE_MS);
  }
}
