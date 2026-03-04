import { Checkout } from "@dodopayments/nextjs";

// Static checkout — user hits /api/checkout?productId=xxx
export const GET = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/gift/success`,
  environment: (process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode") as "test_mode" | "live_mode",
  type: "static",
});

// Dynamic checkout — POST with product details + metadata
export const POST = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/gift/success`,
  environment: (process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode") as "test_mode" | "live_mode",
  type: "dynamic",
});
