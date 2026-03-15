import { describe, expect, it } from "vitest";
import {
  calculateLiquidityRebalance,
  calculateSnapshot,
  normalizeInputForMode
} from "@/src/domain/liquidity";

describe("normalizeInputForMode", () => {
  it("zeroes quote for token-only mode", () => {
    expect(normalizeInputForMode("tokenOnly", 5, 100)).toEqual({
      amountTokenA: 5,
      amountQuote: 0
    });
  });

  it("zeroes token for quote-only mode", () => {
    expect(normalizeInputForMode("quoteOnly", 5, 100)).toEqual({
      amountTokenA: 0,
      amountQuote: 100
    });
  });
});

describe("calculateSnapshot", () => {
  it("calculates value and allocations", () => {
    expect(
      calculateSnapshot({
        amountTokenA: 2,
        amountQuote: 1000,
        price: 500
      })
    ).toMatchObject({
      tokenValue: 1000,
      quoteValue: 1000,
      totalValue: 2000,
      tokenAllocation: 50,
      quoteAllocation: 50
    });
  });
});

describe("calculateLiquidityRebalance", () => {
  it("suggests buying token when quote is overweight", () => {
    const result = calculateLiquidityRebalance({
      amountTokenA: 1,
      amountQuote: 3000,
      price: 2000
    });

    expect(result.action).toEqual({
      kind: "buy",
      tokenAmount: 0.25,
      quoteAmount: 500
    });
    expect(result.after.tokenAllocation).toBe(50);
    expect(result.after.quoteAllocation).toBe(50);
  });

  it("suggests selling token when token side is overweight", () => {
    const result = calculateLiquidityRebalance({
      amountTokenA: 2,
      amountQuote: 500,
      price: 2000
    });

    expect(result.action).toEqual({
      kind: "sell",
      tokenAmount: 0.875,
      quoteAmount: 1750
    });
    expect(result.after.tokenAllocation).toBe(50);
    expect(result.after.quoteAllocation).toBe(50);
  });

  it("returns no trade when already balanced", () => {
    const result = calculateLiquidityRebalance({
      amountTokenA: 1,
      amountQuote: 2000,
      price: 2000
    });

    expect(result.action.kind).toBe("none");
  });
});

