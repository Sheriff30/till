import { inject, Service } from '@angular/core';

import type { Database } from '@/types/database.types';

import { SUPABASE } from './supabase';

type Tables = Database['till']['Tables'];

export const PICTURES = ['orange', 'mango', 'kiwi', 'berry', 'banana', 'melon', 'cup', 'cookie', 'bread'] as const;
export type Picture = (typeof PICTURES)[number];
/** Prices and amounts are in cents. */
export type ProductDetails = Pick<Tables['products']['Row'], 'name' | 'price' | 'category' | 'picture'>;
export type Product = ProductDetails & { id: string; isOut: boolean };
export type Method = 'cash' | 'card';
export type Payment = { method: Method; given: number | null };
export type SaleLine = { name: string; price: number; quantity: number };
export type Sale = {
  id: string;
  number: number;
  subtotal: number;
  discount: number;
  total: number;
  method: Method;
  given: number | null;
  soldAt: string;
  isRefunded: boolean;
  lines: SaleLine[];
};

const PRODUCT = 'id, name, price, category, picture, is_out';
const SALE =
  'id, number, subtotal, discount, total, paid_with, given, sold_at, refunded_at, lines:sale_lines (line, name, price, quantity)';
const MOST = 2000;

/** It ran out while the customer was choosing. */
export class SoldOutError extends Error {
  override name = 'SoldOutError';
}

type SaleRow = Omit<Tables['sales']['Row'], 'owner_id'> & { lines: (SaleLine & { line: number })[] };
const toSale = ({ paid_with: method, sold_at: soldAt, refunded_at: refundedAt, lines, ...sale }: SaleRow): Sale => ({
  ...sale,
  method,
  soldAt,
  isRefunded: !!refundedAt,
  lines: lines.toSorted((a, b) => a.line - b.line).map(({ name, price, quantity }) => ({ name, price, quantity })),
});

@Service()
export class TillApi {
  private readonly supabase = inject(SUPABASE);

  async products(): Promise<Product[]> {
    const client = await this.supabase();
    const { data, error } = await client.from('products').select(PRODUCT).order('created_at').order('id');
    if (error) throw error;
    return data.map(({ is_out: isOut, ...product }) => ({ ...product, isOut }));
  }

  async saveProduct(id: string | null, details: ProductDetails): Promise<void> {
    const client = await this.supabase();
    const { error } = await (id
      ? client.from('products').update(details).eq('id', id)
      : client.from('products').insert(details));
    if (error) throw error;
  }

  async mark(id: string, isOut: boolean): Promise<void> {
    const client = await this.supabase();
    const { error } = await client.from('products').update({ is_out: isOut }).eq('id', id);
    if (error) throw error;
  }

  async removeProduct(id: string): Promise<void> {
    const client = await this.supabase();
    const { error } = await client.from('products').delete().eq('id', id);
    if (error) throw error;
  }

  /** The database works out the prices again. */
  async sell(
    lines: { product: string; quantity: number }[],
    discount: number,
    { method, given }: Payment,
  ): Promise<Sale> {
    const client = await this.supabase();
    const { data: id, error } = await client.rpc('sell', {
      lines,
      discount,
      paid_with: method,
      ...(given === null ? {} : { given }),
    });
    if (error?.code === '55000') throw new SoldOutError();
    if (error) throw error;
    const { data, error: failure } = await client.from('sales').select(SALE).eq('id', id).single();
    if (failure) throw failure;
    return toSale(data);
  }

  /** Everything sold on a day, the latest first. */
  async sales(from: Date, to: Date): Promise<Sale[]> {
    const client = await this.supabase();
    const { data, error } = await client
      .from('sales')
      .select(SALE)
      .gte('sold_at', from.toISOString())
      .lt('sold_at', to.toISOString())
      .order('sold_at', { ascending: false })
      .order('id')
      .limit(MOST);
    if (error) throw error;
    return data.map(toSale);
  }

  async refund(sale: string): Promise<void> {
    const client = await this.supabase();
    const { error } = await client.rpc('refund', { sale });
    if (error) throw error;
  }

  /** The cash there should be. */
  async inDrawer(): Promise<number> {
    const client = await this.supabase();
    const { data, error } = await client.rpc('in_drawer');
    if (error) throw error;
    return data;
  }

  /** How much more, or less, there was than there should be. */
  async closeDay(counted: number, kept: number): Promise<number> {
    const client = await this.supabase();
    const { data, error } = await client.rpc('close_day', { counted, kept });
    if (error) throw error;
    return data;
  }
}
