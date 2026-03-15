"use client";

import { useState } from "react";
import styles from "./page.module.css";
import {
  calculateLiquidityRebalance,
  normalizeInputForMode,
  type PortfolioMode
} from "@/src/domain/liquidity";
import { BASE_TOKEN_OPTIONS, QUOTE_TOKEN_OPTIONS } from "@/src/lib/tokens";

const MODES: Array<{
  value: PortfolioMode;
  label: string;
  hint: string;
}> = [
  {
    value: "both",
    label: "I hold token A + quote token",
    hint: "Use your current wallet balances as-is."
  },
  {
    value: "tokenOnly",
    label: "I hold only token A",
    hint: "Quote balance is treated as zero."
  },
  {
    value: "quoteOnly",
    label: "I hold only quote token",
    hint: "Token A balance is treated as zero."
  }
];

function formatAmount(value: number, decimals = 4): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(value);
}

function formatPercent(value: number): string {
  return `${formatAmount(value, 2)}%`;
}

function parseNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function HomePage() {
  const [mode, setMode] = useState<PortfolioMode>("both");
  const [baseSymbol, setBaseSymbol] = useState("ETH");
  const [quoteSymbol, setQuoteSymbol] = useState("USDT");
  const [amountTokenA, setAmountTokenA] = useState("1");
  const [amountQuote, setAmountQuote] = useState("2000");
  const [price, setPrice] = useState("2000");
  const [priceStatus, setPriceStatus] = useState<string>("Idle");
  const [priceError, setPriceError] = useState<string>("");

  const baseToken = BASE_TOKEN_OPTIONS.find((token) => token.symbol === baseSymbol) ?? BASE_TOKEN_OPTIONS[0];
  const quoteToken = QUOTE_TOKEN_OPTIONS.find((token) => token.symbol === quoteSymbol) ?? QUOTE_TOKEN_OPTIONS[0];

  const normalized = normalizeInputForMode(mode, parseNumber(amountTokenA), parseNumber(amountQuote));

  const result = calculateLiquidityRebalance({
    amountTokenA: normalized.amountTokenA,
    amountQuote: normalized.amountQuote,
    price: Math.max(parseNumber(price), 0.00000001)
  });

  async function fetchPrice() {
    setPriceStatus("Fetching");
    setPriceError("");

    try {
      const response = await fetch(
        `/api/price?base=${encodeURIComponent(baseToken.coingeckoId)}&quote=${encodeURIComponent(quoteToken.coingeckoId)}`
      );
      const data = (await response.json()) as { price?: number; error?: string };

      if (!response.ok || typeof data.price !== "number") {
        throw new Error(data.error ?? "Unable to fetch market price.");
      }

      setPrice(data.price.toString());
      setPriceStatus("Updated from CoinGecko");
    } catch (error) {
      setPriceStatus("Error");
      setPriceError(error instanceof Error ? error.message : "Unable to fetch price.");
    }
  }

  const actionCopy =
    result.action.kind === "buy"
      ? `Buy ${formatAmount(result.action.tokenAmount)} ${baseSymbol} using ${formatAmount(result.action.quoteAmount)} ${quoteSymbol}`
      : result.action.kind === "sell"
        ? `Sell ${formatAmount(result.action.tokenAmount)} ${baseSymbol} for ${formatAmount(result.action.quoteAmount)} ${quoteSymbol}`
        : "No rebalance needed. The portfolio is already at a 50/50 split.";

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.hero}>
          <div className={styles.heroCard}>
            <span className={styles.eyebrow}>LP Entry Calculator</span>
            <h1 className={styles.headline}>Enter balanced liquidity without guessing.</h1>
            <p className={styles.subhead}>
              Model a 50/50 deposit for {baseSymbol}/{quoteSymbol}, compare your pre-trade mix,
              and see the exact buy or sell needed before you seed the pool.
            </p>
          </div>
          <div className={styles.heroMeta}>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Current Price</p>
              <p className={styles.statValue}>
                {formatAmount(parseNumber(price), 4)} {quoteSymbol}
              </p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Target Per Side</p>
              <p className={styles.statValue}>
                {formatAmount(result.targetPerSideValue, 2)} {quoteSymbol}
              </p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Total Portfolio</p>
              <p className={styles.statValue}>
                {formatAmount(result.before.totalValue, 2)} {quoteSymbol}
              </p>
            </div>
          </div>
        </section>

        <section className={styles.grid}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Portfolio Inputs</h2>
            <p className={styles.panelIntro}>
              Toggle your holding mode, update balances, and optionally fetch a fresh market price.
            </p>

            <div className={styles.modeTabs}>
              {MODES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`${styles.modeButton} ${mode === item.value ? styles.modeButtonActive : ""}`}
                  onClick={() => setMode(item.value)}
                >
                  <span className={styles.modeLabel}>{item.label}</span>
                  <span className={styles.modeHint}>{item.hint}</span>
                </button>
              ))}
            </div>

            <div className={styles.inputGrid}>
              <label className={styles.inputGroup}>
                <span className={styles.inputLabel}>Token A</span>
                <select
                  className={styles.select}
                  value={baseSymbol}
                  onChange={(event) => setBaseSymbol(event.target.value)}
                >
                  {BASE_TOKEN_OPTIONS.map((token) => (
                    <option key={token.symbol} value={token.symbol}>
                      {token.symbol} · {token.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.inputGroup}>
                <span className={styles.inputLabel}>Quote Token</span>
                <select
                  className={styles.select}
                  value={quoteSymbol}
                  onChange={(event) => setQuoteSymbol(event.target.value)}
                >
                  {QUOTE_TOKEN_OPTIONS.map((token) => (
                    <option key={token.symbol} value={token.symbol}>
                      {token.symbol} · {token.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.inputGroup}>
                <span className={styles.inputLabel}>Amount of {baseSymbol}</span>
                <input
                  className={styles.field}
                  type="number"
                  min="0"
                  step="any"
                  value={amountTokenA}
                  disabled={mode === "quoteOnly"}
                  onChange={(event) => setAmountTokenA(event.target.value)}
                />
              </label>

              <label className={styles.inputGroup}>
                <span className={styles.inputLabel}>Amount of {quoteSymbol}</span>
                <input
                  className={styles.field}
                  type="number"
                  min="0"
                  step="any"
                  value={amountQuote}
                  disabled={mode === "tokenOnly"}
                  onChange={(event) => setAmountQuote(event.target.value)}
                />
              </label>

              <div className={styles.inputGroup} style={{ gridColumn: "1 / -1" }}>
                <span className={styles.inputLabel}>
                  Current price of {baseSymbol} in {quoteSymbol}
                </span>
                <div className={styles.priceRow}>
                  <input
                    className={styles.field}
                    type="number"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                  />
                  <button type="button" className={styles.button} onClick={fetchPrice}>
                    Fetch Price
                  </button>
                </div>
                <div className={styles.helperRow}>
                  <span>Status: {priceStatus}</span>
                  <span>{priceError || `CoinGecko pair pricing via USD conversion.`}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.summaryStack}>
            <div className={styles.summaryCard}>
              <h2 className={styles.summaryTitle}>Rebalance Action</h2>
              <div
                className={`${styles.actionBanner} ${
                  result.action.kind === "buy"
                    ? styles.actionBuy
                    : result.action.kind === "sell"
                      ? styles.actionSell
                      : ""
                }`}
              >
                <p className={styles.actionTitle}>Suggested Trade</p>
                <p className={styles.actionText}>{actionCopy}</p>
              </div>
              <div className={styles.legend}>
                <span>
                  <span className={`${styles.legendDot} ${styles.tokenDot}`} />
                  Token value
                </span>
                <span>
                  <span className={`${styles.legendDot} ${styles.quoteDot}`} />
                  Quote value
                </span>
              </div>
            </div>

            <div className={styles.summaryCard}>
              <h2 className={styles.summaryTitle}>Before</h2>
              <div className={styles.metricList}>
                <div className={styles.metricRow}>
                  <span>{baseSymbol} amount</span>
                  <span className={styles.metricStrong}>{formatAmount(result.before.tokenAmount)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>{quoteSymbol} amount</span>
                  <span className={styles.metricStrong}>{formatAmount(result.before.quoteAmount)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>Token side value</span>
                  <span className={styles.metricStrong}>
                    {formatAmount(result.before.tokenValue, 2)} {quoteSymbol}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>Quote side value</span>
                  <span className={styles.metricStrong}>
                    {formatAmount(result.before.quoteValue, 2)} {quoteSymbol}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>Allocation</span>
                  <span className={styles.metricStrong}>
                    {formatPercent(result.before.tokenAllocation)} / {formatPercent(result.before.quoteAllocation)}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.summaryCard}>
              <h2 className={styles.summaryTitle}>After 50/50 Rebalance</h2>
              <div className={styles.metricList}>
                <div className={styles.metricRow}>
                  <span>{baseSymbol} amount</span>
                  <span className={styles.metricStrong}>{formatAmount(result.after.tokenAmount)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>{quoteSymbol} amount</span>
                  <span className={styles.metricStrong}>{formatAmount(result.after.quoteAmount)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>Token side value</span>
                  <span className={styles.metricStrong}>
                    {formatAmount(result.after.tokenValue, 2)} {quoteSymbol}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>Quote side value</span>
                  <span className={styles.metricStrong}>
                    {formatAmount(result.after.quoteValue, 2)} {quoteSymbol}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>Allocation</span>
                  <span className={styles.metricStrong}>
                    {formatPercent(result.after.tokenAllocation)} / {formatPercent(result.after.quoteAllocation)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
