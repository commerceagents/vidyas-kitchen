# Quality upgrade: state, tests, Storybook and Web Vitals

This branch adds five things to the customer app without changing how it looks or behaves.

| Area | What was added | Run it |
|---|---|---|
| State management | Cart moved from a `useState` in `MobileShell` to a Zustand store (`src/store/cart-store.ts`) | used by the app |
| Unit + component tests | Vitest and React Testing Library, 48 tests | `npm test` |
| End-to-end tests | Playwright, 12 tests on phone, desktop and the legal pages | `npm run build && npm run test:e2e` |
| Component docs | Storybook with 9 stories (`ConfirmDialog`, `EmptyState`, `CenterSpinner`) | `npm run storybook` |
| Core Web Vitals | Lighthouse audit, two bundle fixes | numbers below |

## 1. Zustand cart store

`src/store/cart-store.ts` holds `cart` (a map of `dishId` or `dishId:variant` to quantity) with `setCart`, `addItem`,
`decrementItem`, `removeItem` and `clear`. `setCart` accepts a value or an updater function, so it is a drop-in for the old
`useState` setter and all existing call sites in `MobileShell` are unchanged.

Persistence is deliberately not in the store. `vk-cart-storage.ts` already owns the 24-hour device-storage rules and
`MobileShell` still writes through it whenever the cart changes. The store seeds itself once per mount from that saved cart,
so a customer who closes the app still gets their basket back.

## 2. Tests (Vitest + React Testing Library)

Files are named `*.spec.ts(x)`. The older `*.test.ts` files are standalone tsx scripts (`npm run test:wa-routing`) and are
left alone.

- `cart-store.spec.ts`: add, stack, sized dishes, invalid input, decrement to zero, updater form, immutability.
- `vk-cart-storage.spec.ts`: round trip, 24-hour expiry (fake timers), bad quantities, corrupt storage, promo code, `pruneCart`.
- `delivery-slots.spec.ts`: the 24-hour booking rule at the exact boundary, IST slot times, the two-hour window.
- `order-pricing.spec.ts`: packaging, delivery and 5% GST, delivery promo thresholds, never below zero.
- `ConfirmDialog.spec.tsx`, `EmptyState.spec.tsx`: accessible roles, button handlers, Escape key, busy state.

## 3. End-to-end tests (Playwright)

Three projects in `playwright.config.ts`: `mobile` (Pixel 7), `desktop` and `legal`. They never touch a real backend. They cover:
the sign-in form (Send OTP stays disabled until name and 10 digits are given, number formats as `XXXXX XXXXX`, greeting
uses the first name, clear message when SMS is unavailable), the desktop "scan to order" landing, the five policy pages,
and the order-history API rejecting a bad request.

Run `npm run build` once, then `npm run test:e2e`. It starts `next start` on port 3100 with placeholder env values.
On a fresh machine run `npx playwright install chromium` first.

## 4. Storybook

`npm run storybook` opens it on port 6006. Stories open in a phone-sized frame. The a11y addon is on, so each story
shows accessibility violations.

## 5. Core Web Vitals

Measured with Lighthouse 12 on the production build, mobile emulation, simulated slow 4G, home page `/`.

| Metric | Before | After |
|---|---|---|
| Performance score | 57 | 87 |
| Largest Contentful Paint | 12.3 s | 3.5 s |
| Time to Interactive | 12.3 s | 3.6 s |
| Total Blocking Time | 730 ms | 220 ms |
| Cumulative Layout Shift | 0.002 | 0.002 |
| Page weight | 2,038 KiB | 381 KiB |
| `/` route JS (First Load) | 1.96 MB | 287 kB |

Cause: `DesktopLanding` imports two inline SVG illustrations of about 4 MB of source. Only laptop visitors see that page,
but `page.tsx` imported it statically, so every phone downloaded it. It is now loaded with `next/dynamic` and
`ssr: false`. The location picker, which pulls in Mapbox GL, got the same treatment in `MobileShell`.

Not changed, worth a look later:
- `maximum-scale=1` in the viewport meta blocks pinch-zoom (Lighthouse accessibility flag). It is a design choice, so I left it.
- A few 11px labels fail the legible-text check.
- LCP is still 3.5 s on simulated slow 4G. The splash screen waits for hydration before the logo paints.

Lighthouse's own accessibility score is 92 and SEO is 100.

## Things to click through once

Automated tests do not cover these two paths, because both need a real sign-in:
1. After login, the location screen should show a spinner briefly and then the map.
2. Add dishes, open checkout, place a test order, and confirm the cart empties.
