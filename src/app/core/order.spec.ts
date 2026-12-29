import { TestBed } from '@angular/core/testing';

import { summary } from './day';
import { notesFor, OrderService } from './order.service';
import type { Product, Sale } from './till.api';

const product = (id: string, price: number): Product => ({
  id,
  price,
  name: id,
  category: 'Juices',
  picture: 'cup',
  isOut: false,
});

describe('an order', () => {
  it('adds up, takes off, and rounds as the database does', () => {
    const order = TestBed.inject(OrderService);
    order.add(product('a', 333));
    order.add(product('a', 333));
    order.add(product('b', 100));
    order.setDiscount(10);
    // 689.4 rounds down.
    expect([order.count(), order.subtotal(), order.total()]).toEqual([3, 766, 689]);
    order.add(product('b', 100), -1);
    expect(order.lines().map(({ quantity }) => quantity)).toEqual([2]);
  });

  it('waits aside, and changes places with the next one', () => {
    const order = TestBed.inject(OrderService);
    order.add(product('a', 100));
    order.hold();
    order.add(product('b', 200));
    const [first] = order.held();
    if (first) order.resume(first);
    expect(order.lines()[0]?.product.id).toBe('a');
    expect(order.held().map(({ lines }) => lines[0]?.product.id)).toEqual(['b']);
  });

  it('offers the notes people pay with', () => {
    expect(notesFor(730)).toEqual([730, 1000, 2000, 5000]);
    expect(notesFor(1000)).toEqual([1000, 2000, 5000, 10_000]);
  });
});

describe('a day', () => {
  it('leaves out what was given back', () => {
    const sale = (hour: number, total: number, more: Partial<Sale> = {}): Sale => ({
      id: '',
      number: 1,
      subtotal: total,
      discount: 0,
      total,
      method: 'cash',
      given: total,
      isRefunded: false,
      soldAt: new Date(2026, 4, 1, hour).toISOString(),
      lines: [{ name: 'Tea', price: total, quantity: 1 }],
      ...more,
    });
    const day = summary([sale(9, 200), sale(11, 400, { method: 'card' }), sale(15, 900, { isRefunded: true })]);
    expect(day).toMatchObject({ total: 600, count: 2, average: 300, cash: 200, best: [{ name: 'Tea', quantity: 2 }] });
    expect(day.hours.map(({ hour }) => hour)).toEqual([9, 10, 11]);
  });
});
