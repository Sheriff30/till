import { computed, Service, signal } from '@angular/core';

import type { Product } from './till.api';

export type OrderLine = { product: Product; quantity: number };
type Order = { lines: OrderLine[]; discount: number };
export type HeldOrder = Order & { id: number; at: Date };

const NOTHING: Order = { lines: [], discount: 0 };
const MOST = 99;

export const subtotalOf = (lines: readonly OrderLine[]) =>
  lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
/** As the database rounds it. */
export const totalOf = ({ lines, discount }: Order) => Math.round((subtotalOf(lines) * (100 - discount)) / 100);

/** Amounts worth offering for what is due: exactly that, and the next notes up. */
export const notesFor = (due: number): number[] => {
  const notes = [500, 1000, 2000, 5000, 10_000].map((note) => Math.ceil(due / note) * note);
  return [...new Set([due, ...notes])].sort((a, b) => a - b).slice(0, 4);
};

/** What the customer in front is having. It stays while the cashier looks something up on another page. */
@Service()
export class OrderService {
  private readonly order = signal<Order>(NOTHING);
  private readonly waiting = signal<HeldOrder[]>([]);
  private last = 0;

  readonly lines = computed(() => this.order().lines);
  readonly discount = computed(() => this.order().discount);
  readonly subtotal = computed(() => subtotalOf(this.lines()));
  readonly total = computed(() => totalOf(this.order()));
  readonly count = computed(() => this.lines().reduce((sum, { quantity }) => sum + quantity, 0));
  readonly held = this.waiting.asReadonly();

  add(product: Product, quantity = 1): void {
    this.order.update((order) => {
      const line = order.lines.find((each) => each.product.id === product.id);
      const next = Math.min(MOST, (line?.quantity ?? 0) + quantity);
      if (next <= 0) return { ...order, lines: order.lines.filter((each) => each !== line) };
      return {
        ...order,
        lines: line
          ? order.lines.map((each) => (each === line ? { product, quantity: next } : each))
          : [...order.lines, { product, quantity: next }],
      };
    });
  }

  setDiscount(discount: number): void {
    this.order.update((order) => ({ ...order, discount }));
  }

  clear(): void {
    this.order.set(NOTHING);
  }

  /** Puts it aside for the next in line. */
  hold(): void {
    if (!this.lines().length) return;
    this.waiting.update((held) => [...held, { ...this.order(), id: ++this.last, at: new Date() }]);
    this.clear();
  }

  /** Takes one back; what was on the counter waits in its place. */
  resume({ id, ...order }: HeldOrder): void {
    this.hold();
    this.waiting.update((held) => held.filter((each) => each.id !== id));
    this.order.set({ lines: order.lines, discount: order.discount });
  }
}
