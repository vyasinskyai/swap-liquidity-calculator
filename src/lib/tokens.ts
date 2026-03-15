export type TokenOption = {
  symbol: string;
  name: string;
  coingeckoId: string;
};

export const BASE_TOKEN_OPTIONS: TokenOption[] = [
  { symbol: "ETH", name: "Ethereum", coingeckoId: "ethereum" },
  { symbol: "WBTC", name: "Wrapped Bitcoin", coingeckoId: "wrapped-bitcoin" },
  { symbol: "SOL", name: "Solana", coingeckoId: "solana" },
  { symbol: "UNI", name: "Uniswap", coingeckoId: "uniswap" },
  { symbol: "ARB", name: "Arbitrum", coingeckoId: "arbitrum" }
];

export const QUOTE_TOKEN_OPTIONS: TokenOption[] = [
  { symbol: "USDT", name: "Tether", coingeckoId: "tether" },
  { symbol: "USDC", name: "USD Coin", coingeckoId: "usd-coin" },
  { symbol: "DAI", name: "Dai", coingeckoId: "dai" },
  { symbol: "ETH", name: "Ethereum", coingeckoId: "ethereum" },
  { symbol: "WBTC", name: "Wrapped Bitcoin", coingeckoId: "wrapped-bitcoin" },
  { symbol: "SOL", name: "Solana", coingeckoId: "solana" }
];

