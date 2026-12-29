import { computed, inject, Service } from '@angular/core';

import { LanguageService } from './language.service';

/** Numbers, money and dates, written the way the chosen language writes them. */
@Service()
export class FormatsService {
  private readonly languages = inject(LanguageService);
  private readonly made = computed(() => {
    const language = this.languages.language();
    // Latin digits in both languages: codes, amounts and tables mix them.
    const locale = language === 'ar' ? 'ar-u-nu-latn' : language;
    const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
    return {
      number: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
      short: new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }),
      percent: new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }),
      money: new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }),
      day: date({ day: 'numeric', month: 'short' }),
      date: date({ dateStyle: 'medium' }),
      weekday: date({ weekday: 'short' }),
      time: date({ timeStyle: 'short' }),
      moment: date({ dateStyle: 'medium', timeStyle: 'short' }),
      month: date({ month: 'long', year: 'numeric' }),
      ago: new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }),
    };
  });

  number(value: number): string {
    return this.made().number.format(value);
  }

  short(value: number): string {
    return this.made().short.format(value);
  }

  percent(share: number): string {
    return this.made().percent.format(share);
  }

  /** From cents: amounts are whole numbers of them everywhere. Kept together, sign first, in a line that reads from the right. */
  money(cents: number): string {
    return `\u2066${this.made().money.format(cents / 100)}\u2069`;
  }

  date(value: string | Date, style: 'day' | 'date' | 'weekday' | 'time' | 'moment' | 'month' = 'date'): string {
    return this.made()[style].format(typeof value === 'string' ? toDate(value) : value);
  }

  /** "3 hours ago". */
  ago(value: string, now = Date.now()): string {
    const minutes = (toDate(value).getTime() - now) / 60_000;
    const { ago } = this.made();
    if (Math.abs(minutes) < 60) return ago.format(Math.round(minutes), 'minute');
    if (Math.abs(minutes) < 60 * 24) return ago.format(Math.round(minutes / 60), 'hour');
    return ago.format(Math.round(minutes / 60 / 24), 'day');
  }
}

/** A day without a time is that day here, not in Greenwich. */
export const toDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00` : value);
