import type { Sale } from './till.api';

export const startOf = (date: Date, days = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** What a day came to. What was given back doesn't count. */
export const summary = (sales: readonly Sale[]) => {
  const kept = sales.filter(({ isRefunded }) => !isRefunded);
  const sum = (some: readonly Sale[]) => some.reduce((all, { total }) => all + total, 0);
  const products = new Map<string, number>();
  for (const { name, quantity } of kept.flatMap(({ lines }) => lines))
    products.set(name, (products.get(name) ?? 0) + quantity);
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    total: sum(kept.filter(({ soldAt }) => new Date(soldAt).getHours() === hour)),
  }));
  const busy = hours.filter(({ total }) => total > 0).map(({ hour }) => hour);
  return {
    total: sum(kept),
    count: kept.length,
    average: kept.length ? Math.round(sum(kept) / kept.length) : 0,
    cash: sum(kept.filter(({ method }) => method === 'cash')),
    best: [...products]
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name))
      .slice(0, 5),
    // From the first sale's hour to the last one's.
    hours: busy.length ? hours.slice(Math.min(...busy), Math.max(...busy) + 1) : [],
  };
};
