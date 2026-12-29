import { readdirSync, readFileSync } from 'node:fs';

import { formOf } from '@/core/counting.transpiler';

import ar from './ar.json';
import en from './en.json';

type Tree = { [key: string]: string | Tree };

const flat = (tree: Tree, path = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[path + key, value] as [string, string]] : flat(value, `${path}${key}.`),
  );
const blanks = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();

describe('the two languages', () => {
  it('have the same keys, none of them empty', () => {
    expect(flat(ar).map(([key]) => key)).toEqual(flat(en).map(([key]) => key));
    for (const [key, text] of [...flat(en), ...flat(ar)]) expect(text.trim(), key).not.toBe('');
  });

  it('fill in the same blanks', () => {
    const arabic = new Map(flat(ar));
    for (const [key, text] of flat(en)) expect(blanks(arabic.get(key) ?? ''), key).toEqual(blanks(text));
  });

  it('have every key the app asks for', () => {
    const known = new Set(flat(en).map(([key]) => key));
    const asked = readdirSync('src/app', { recursive: true, encoding: 'utf8' })
      .filter((file) => /(?<!\.spec)\.ts$|\.html$/.test(file))
      .flatMap((file) => [...readFileSync(`src/app/${file}`, 'utf8').matchAll(/\b(?:t|translate)\('([\w.]+\w)'[,)]/g)])
      .map(([, key = '']) => key);
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((key) => !known.has(key))).toEqual([]);
  });

  it('count: Arabic has six ways to', () => {
    expect([0, 1, 2, 5, 11, 100].map((count) => formOf('ar', count, 6))).toEqual([0, 1, 2, 3, 4, 5]);
    expect([0, 1, 2, 11].map((count) => formOf('en', count, 3))).toEqual([0, 1, 2, 2]);
  });
});
