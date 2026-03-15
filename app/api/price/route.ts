import { NextRequest, NextResponse } from "next/server";

type CoinGeckoResponse = Record<string, { usd?: number }>;

function parseId(value: string | null, field: string): string {
  if (!value) {
    throw new Error(`Missing ${field} query parameter.`);
  }

  return value;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const base = parseId(searchParams.get("base"), "base");
    const quote = parseId(searchParams.get("quote"), "quote");

    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(base)},${encodeURIComponent(quote)}&vs_currencies=usd`,
      {
        headers: {
          accept: "application/json"
        },
        next: { revalidate: 60 }
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch market price from CoinGecko." },
        { status: 502 }
      );
    }

    const data = (await response.json()) as CoinGeckoResponse;
    const baseUsd = data[base]?.usd;
    const quoteUsd = data[quote]?.usd;

    if (!baseUsd || !quoteUsd) {
      return NextResponse.json(
        { error: "CoinGecko did not return pricing for the requested pair." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      base,
      quote,
      price: Number((baseUsd / quoteUsd).toFixed(8)),
      source: "CoinGecko"
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected server error."
      },
      { status: 400 }
    );
  }
}

