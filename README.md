# Swap Liquidity Calculator

A production-oriented Next.js + TypeScript app for planning 50/50 liquidity pool entries for a token A / quote token pair.

## Features

- App Router Next.js app with strict TypeScript.
- Dark DeFi-style UI with glassmorphism and responsive layout.
- Three holding modes:
  - hold both token A and quote token
  - hold only token A
  - hold only quote token
- Typed domain helpers for 50/50 rebalance calculations.
- Server route at `/api/price` that fetches pair pricing from CoinGecko without API keys.
- Unit tests for the calculation helpers via Vitest.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm test
npm run build
```

## Price API

Example:

```bash
curl "http://localhost:3000/api/price?base=ethereum&quote=tether"
```

The route fetches both assets in USD from CoinGecko and returns the derived base/quote price.

## Project Structure

- `app/page.tsx`: client UI for the calculator.
- `app/api/price/route.ts`: server route for CoinGecko pricing.
- `src/domain/liquidity.ts`: typed calculation and normalization helpers.
- `src/lib/tokens.ts`: supported token metadata for the UI.
- `tests/liquidity.test.ts`: unit tests for the domain logic.
