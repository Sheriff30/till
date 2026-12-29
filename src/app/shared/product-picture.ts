import { Component, input } from '@angular/core';

import type { Picture } from '@/core/till.api';

/** The fruit it is made of, cut in half. The same colours in both themes: a mango is a mango at night too. */
@Component({
  selector: 'app-product-picture',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true" class="size-full">
      @switch (picture()) {
        @case ('orange') {
          <circle cx="50" cy="50" r="42" fill="#f28a1c" />
          <circle cx="50" cy="50" r="35" fill="#ffe3ad" />
          @for (turn of eighths; track turn) {
            <path
              d="M50 46 41 22a30 30 0 0 1 18 0z"
              fill="#ffa62b"
              stroke="#ffa62b"
              stroke-width="3"
              stroke-linejoin="round"
              [attr.transform]="'rotate(' + turn + ' 50 50)'"
            />
          }
        }
        @case ('mango') {
          <path d="M22 60C16 32 40 8 64 14s28 36 14 54-50 22-56-8z" fill="#f7a81b" />
          <path d="M22 60C16 32 40 8 64 14c-24 4-34 30-28 62-7-3-12-8-14-16z" fill="#e8562a" opacity=".75" />
          <path d="M64 14c2-8 10-10 20-8-2 8-10 12-20 8z" fill="#3f7d12" />
        }
        @case ('kiwi') {
          <circle cx="50" cy="50" r="42" fill="#7a5a2e" />
          <circle cx="50" cy="50" r="37" fill="#8cc63f" />
          <circle cx="50" cy="50" r="13" fill="#f3f7d6" />
          @for (turn of eighths; track turn) {
            <ellipse cx="50" cy="29" rx="2.6" ry="5" fill="#26330a" [attr.transform]="'rotate(' + turn + ' 50 50)'" />
            <ellipse
              cx="50"
              cy="24"
              rx="2.2"
              ry="4"
              fill="#26330a"
              [attr.transform]="'rotate(' + (turn + 22) + ' 50 50)'"
            />
          }
        }
        @case ('berry') {
          <path d="M50 92C28 82 12 58 18 38c4-14 20-16 32-10 12-6 28-4 32 10 6 20-10 44-32 54z" fill="#e02a45" />
          <path
            d="M50 30C38 34 28 30 24 22c10-4 16-2 20 2-2-8 0-14 6-18 6 4 8 10 6 18 4-4 10-6 20-2-4 8-14 12-26 8z"
            fill="#3f7d12"
          />
          @for (seed of seeds; track $index) {
            <ellipse [attr.cx]="seed[0]" [attr.cy]="seed[1]" rx="2" ry="3.4" fill="#ffd9a0" />
          }
        }
        @case ('banana') {
          <path d="M16 26c4 34 28 54 62 50 6-1 10-8 6-12-26-2-44-18-50-44-2-6-18-4-18 6z" fill="#ffd23f" />
          <path d="M22 28c6 28 26 44 56 42" fill="none" stroke="#e0a100" stroke-width="4" stroke-linecap="round" />
          <path d="M17 27c0-8 4-12 10-14l5 7z" fill="#7a5a2e" />
        }
        @case ('melon') {
          <path d="M8 38a44 44 0 0 0 84 0z" fill="#3f7d12" />
          <path d="M14 38a38 38 0 0 0 72 0z" fill="#f3f7d6" />
          <path d="M19 38a33 33 0 0 0 62 0z" fill="#f2415a" />
          @for (x of [32, 44, 56, 68]; track x) {
            <ellipse [attr.cx]="x" cy="46" rx="2.4" ry="4" fill="#26330a" />
          }
          <ellipse cx="44" cy="57" rx="2.4" ry="4" fill="#26330a" />
          <ellipse cx="56" cy="57" rx="2.4" ry="4" fill="#26330a" />
        }
        @case ('cookie') {
          <circle cx="50" cy="50" r="40" fill="#c98b45" />
          <circle cx="50" cy="50" r="33" fill="#dda35e" />
          @for (chip of chips; track $index) {
            <circle [attr.cx]="chip[0]" [attr.cy]="chip[1]" r="5" fill="#5a3516" />
          }
        }
        @case ('bread') {
          <path d="M18 44C6 38 10 16 30 16h40c20 0 24 22 12 28v36c0 4-3 6-6 6H24c-3 0-6-2-6-6z" fill="#b87333" />
          <path d="M25 42c-10-4-8-19 6-19h38c14 0 16 15 6 19v37H25z" fill="#f5d9a5" />
        }
        @default {
          <path d="M70 40h10a13 13 0 0 1 0 26H70" fill="none" stroke="#fff7e0" stroke-width="7" />
          <path
            d="M16 30h58v30a24 24 0 0 1-24 24H40a24 24 0 0 1-24-24z"
            fill="#fff7e0"
            stroke="#e8dcb8"
            stroke-width="2"
          />
          <ellipse cx="45" cy="31" rx="29" ry="8" fill="#6b3e1d" />
          <path
            d="M36 16c-5-5 4-7 0-13M52 16c-5-5 4-7 0-13"
            stroke="#9a9a86"
            stroke-width="3.5"
            stroke-linecap="round"
            fill="none"
          />
        }
      }
    </svg>
  `,
  host: { class: 'block' },
})
export class ProductPicture {
  readonly picture = input.required<Picture>();
  protected readonly eighths = [0, 45, 90, 135, 180, 225, 270, 315];
  protected readonly seeds = [
    [36, 46],
    [50, 42],
    [64, 46],
    [42, 58],
    [58, 58],
    [36, 66],
    [50, 70],
    [64, 66],
    [50, 82],
  ];
  protected readonly chips = [
    [38, 36],
    [60, 32],
    [68, 52],
    [48, 54],
    [32, 60],
    [56, 72],
  ];
}
