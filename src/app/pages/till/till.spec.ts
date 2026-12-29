import { screen, waitFor, within } from '@testing-library/angular';
import axe from 'axe-core';

import { type Payment, type Product, type Sale, SoldOutError, TillApi } from '@/core/till.api';
import { LINA, renderApp } from '@testing/render-app';

const product = (id: string, name: string, price: number, isOut = false): Product => ({
  id,
  name,
  price,
  isOut,
  category: 'Juices',
  picture: 'orange',
});
const SALE: Sale = {
  id: 's1',
  number: 301,
  subtotal: 700,
  discount: 0,
  total: 700,
  method: 'cash',
  given: 1000,
  soldAt: new Date().toISOString(),
  isRefunded: false,
  lines: [{ name: 'Orange', price: 350, quantity: 2 }],
};
const fakeApi = () => {
  let sales = [SALE];
  return {
    products: vi.fn(async () => [product('p1', 'Orange', 350), product('p2', 'Toast', 460, true)]),
    sell: vi.fn(async (_lines: unknown, _discount: number, { method, given }: Payment): Promise<Sale> => ({
      ...SALE,
      method,
      given,
    })),
    sales: vi.fn(async () => sales),
    refund: vi.fn(async () => {
      sales = [{ ...SALE, isRefunded: true }];
    }),
    inDrawer: vi.fn(async () => 5700),
    closeDay: vi.fn(async () => 0),
  };
};
const open = (path: string, api = fakeApi()) =>
  renderApp(path, { user: LINA, providers: [{ provide: TillApi, useValue: api }] });

describe('the till', () => {
  it('sells two for cash, and says what to give back', async () => {
    const api = fakeApi();
    const { person, container } = await open('/app', api);
    const orange = await screen.findByRole('button', { name: /^Orange/ });
    expect(screen.getByRole<HTMLButtonElement>('button', { name: /^Toast/ }).disabled).toBe(true);
    await person.click(orange);
    await person.click(orange);
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);
    await person.click(screen.getByRole('button', { name: /^Pay(?! for)/ }));
    const pay = within(await screen.findByRole('dialog', { name: 'To pay' }));
    expect(pay.getByRole<HTMLButtonElement>('button', { name: 'Take the cash' }).disabled).toBe(true);
    await person.keyboard('1000');
    expect(pay.getByRole('status').textContent).toContain('$3.00');
    await person.click(pay.getByRole('button', { name: 'Take the cash' }));
    expect(api.sell).toHaveBeenCalledWith([{ product: 'p1', quantity: 2 }], 0, { method: 'cash', given: 1000 });
    expect((await screen.findByRole('dialog', { name: 'Paid' })).textContent).toContain('$3.00');
    expect(screen.getByText('Tap what they want.')).toBeTruthy();
  });

  it('keeps the order when something just sold out', async () => {
    const api = fakeApi();
    api.sell.mockRejectedValue(new SoldOutError());
    const { person } = await open('/app', api);
    await person.click(await screen.findByRole('button', { name: /^Orange/ }));
    await person.click(screen.getByRole('button', { name: /^Pay(?! for)/ }));
    await person.click(
      within(await screen.findByRole('dialog', { name: 'To pay' })).getByRole('button', { name: 'Card' }),
    );
    expect(await screen.findByText('Something in this order just sold out.')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Pay(?! for)/ })).toBeTruthy();
  });
});

describe('a day’s sales', () => {
  it('gives money back once, and closes with a counted drawer', async () => {
    const api = fakeApi();
    const { person } = await open('/app/sales', api);
    await person.click(await screen.findByRole('button', { name: 'Refund' }));
    await person.click(
      within(await screen.findByRole('dialog', { name: 'Refund receipt 301?' })).getByRole('button', {
        name: 'Refund',
      }),
    );
    expect(await screen.findByText('Refunded')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Refund' })).toBeNull());

    await person.click(screen.getByRole('button', { name: 'Close the day' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Count the drawer' }));
    await person.type(dialog.getByLabelText(/^What is there/), '56.50');
    expect(dialog.getByRole('status').textContent).toContain('$0.50');
    await person.click(dialog.getByRole('button', { name: 'Close the day' }));
    await waitFor(() => expect(api.closeDay).toHaveBeenCalledWith(5650, 5000));
  });
});
