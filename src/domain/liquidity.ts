export type PortfolioMode = "both" | "tokenOnly" | "quoteOnly";

export type LiquidityCalculatorInput = {
  amountTokenA: number;
  amountQuote: number;
  price: number;
};

export type RebalanceAction =
  | {
      kind: "buy";
      tokenAmount: number;
      quoteAmount: number;
    }
  | {
      kind: "sell";
      tokenAmount: number;
      quoteAmount: number;
    }
  | {
      kind: "none";
      tokenAmount: 0;
      quoteAmount: 0;
    };

export type PortfolioSnapshot = {
  tokenAmount: number;
  quoteAmount: number;
  tokenValue: number;
  quoteValue: number;
  totalValue: number;
  tokenAllocation: number;
  quoteAllocation: number;
};

export type LiquidityCalculatorResult = {
  before: PortfolioSnapshot;
  after: PortfolioSnapshot;
  targetPerSideValue: number;
  action: RebalanceAction;
};

const EPSILON = 1e-9;

function assertFinitePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a finite number greater than zero.`);
  }
}

function assertFiniteNonNegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite number greater than or equal to zero.`);
  }
}

function roundTo(value: number, decimals = 8): number {
  return Number(value.toFixed(decimals));
}

export function normalizeInputForMode(
  mode: PortfolioMode,
  amountTokenA: number,
  amountQuote: number
): Pick<LiquidityCalculatorInput, "amountTokenA" | "amountQuote"> {
  assertFiniteNonNegative(amountTokenA, "Token A amount");
  assertFiniteNonNegative(amountQuote, "Quote token amount");

  if (mode === "tokenOnly") {
    return { amountTokenA, amountQuote: 0 };
  }

  if (mode === "quoteOnly") {
    return { amountTokenA: 0, amountQuote };
  }

  return { amountTokenA, amountQuote };
}

export function calculateSnapshot(input: LiquidityCalculatorInput): PortfolioSnapshot {
  assertFiniteNonNegative(input.amountTokenA, "Token A amount");
  assertFiniteNonNegative(input.amountQuote, "Quote token amount");
  assertFinitePositive(input.price, "Current price");

  const tokenValue = input.amountTokenA * input.price;
  const quoteValue = input.amountQuote;
  const totalValue = tokenValue + quoteValue;

  if (totalValue <= EPSILON) {
    return {
      tokenAmount: input.amountTokenA,
      quoteAmount: input.amountQuote,
      tokenValue: 0,
      quoteValue: 0,
      totalValue: 0,
      tokenAllocation: 0,
      quoteAllocation: 0
    };
  }

  return {
    tokenAmount: input.amountTokenA,
    quoteAmount: input.amountQuote,
    tokenValue: roundTo(tokenValue),
    quoteValue: roundTo(quoteValue),
    totalValue: roundTo(totalValue),
    tokenAllocation: roundTo((tokenValue / totalValue) * 100, 4),
    quoteAllocation: roundTo((quoteValue / totalValue) * 100, 4)
  };
}

export function calculateLiquidityRebalance(
  input: LiquidityCalculatorInput
): LiquidityCalculatorResult {
  const before = calculateSnapshot(input);
  const targetPerSideValue = before.totalValue / 2;
  const quoteDelta = before.quoteValue - targetPerSideValue;

  let action: RebalanceAction = {
    kind: "none",
    tokenAmount: 0,
    quoteAmount: 0
  };

  if (Math.abs(quoteDelta) > EPSILON) {
    const tokenAmount = Math.abs(quoteDelta / input.price);
    action =
      quoteDelta > 0
        ? {
            kind: "buy",
            tokenAmount: roundTo(tokenAmount),
            quoteAmount: roundTo(quoteDelta)
          }
        : {
            kind: "sell",
            tokenAmount: roundTo(tokenAmount),
            quoteAmount: roundTo(Math.abs(quoteDelta))
          };
  }

  const afterTokenAmount =
    action.kind === "buy"
      ? input.amountTokenA + action.tokenAmount
      : action.kind === "sell"
        ? input.amountTokenA - action.tokenAmount
        : input.amountTokenA;

  const afterQuoteAmount =
    action.kind === "buy"
      ? input.amountQuote - action.quoteAmount
      : action.kind === "sell"
        ? input.amountQuote + action.quoteAmount
        : input.amountQuote;

  const after = calculateSnapshot({
    amountTokenA: roundTo(afterTokenAmount),
    amountQuote: roundTo(afterQuoteAmount),
    price: input.price
  });

  return {
    before,
    after,
    targetPerSideValue: roundTo(targetPerSideValue),
    action
  };
}

