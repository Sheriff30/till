# Till

A cash register for a small shop: tap what they want, take the money, and know what the day brought.

**Live:** https://till-ebon.vercel.app

## What it does

- Products by category with their pictures, an order that adds up as you tap, discounts, and orders put on hold for the next in line
- Card or cash, with quick notes, a keypad and the change worked out; a receipt to print
- Each day's sales: total, average, hour by hour, what sold most, every receipt, and refunds
- Closing the day: count the drawer and see whether it matches
- A demo to try without an account

## How it is built

- Angular 22 without zones: standalone components, signals, `resource`, signal forms
- Supabase for accounts and data. The key in `environment.ts` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Angular CDK for dialogs and menus, Tailwind CSS 4, Transloco in English and Arabic, light and dark
- Prices are worked out again by the database when something is sold, and nobody can write a sale any other way

## Run it

```bash
pnpm install
pnpm dev
```

Put your Supabase project's URL and publishable key in `src/environments`. Run `supabase/migrations` on the project, add the `till` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins** for the demo.

`pnpm check` runs the formatting, lint, tests and the build.

Typefaces: Lilita One, Nunito Sans, Courier Prime and Baloo Bhaijaan 2. The fruit is drawn for this app.
