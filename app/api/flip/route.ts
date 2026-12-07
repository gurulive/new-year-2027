import crypto from "crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type CoinSide = "HEADS" | "TAILS";

interface FlipResponseBody {
  result: CoinSide;
  timestamp: string;
}

export async function POST() {
  const randomBit = crypto.randomInt(0, 2);
  const result: CoinSide = randomBit === 0 ? "HEADS" : "TAILS";
  const timestamp = new Date().toISOString();

  const response: FlipResponseBody = {
    result,
    timestamp,
  };

  return NextResponse.json(response, { status: 200 });
}
