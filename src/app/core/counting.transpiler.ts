import { Injectable } from '@angular/core';
import { DefaultTranspiler, type TranspileParams } from '@jsverse/transloco';

const CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

/** Which of a text's forms a number takes. Fewer forms than the language has: the last one stands for the rest. */
export const formOf = (language: string, count: number, forms: number) => {
  const category = CATEGORIES.indexOf(new Intl.PluralRules(language).select(count));
  if (language === 'ar') return Math.min(category, forms - 1);
  return count === 0 ? 0 : count === 1 ? 1 : 2;
};

/**
 * Counted words, chosen by `count`: "No members | {count} member | {count} members" in English, and in Arabic all six of
 * its forms: none, one, two, few, many, other.
 */
@Injectable({ providedIn: 'root' })
export class CountingTranspiler extends DefaultTranspiler {
  private language = 'en';

  onLangChanged(language: string): void {
    this.language = language;
  }

  override transpile(input: TranspileParams): unknown {
    const count: unknown = input.params?.['count'];
    if (typeof input.value !== 'string' || typeof count !== 'number') return super.transpile(input) as unknown;
    const forms = input.value.split(' | ');
    const value = forms[formOf(this.language, count, forms.length)] ?? forms.at(-1);
    return super.transpile({ ...input, value }) as unknown;
  }
}
