import type { MerchantConfig } from '../types/payment.js';

/** Default invoice TTL: 15 minutes */
export const DEFAULT_TTL_MS = 15 * 60 * 1000;

/** How often to poll OPNet RPC for payment confirmation (ms) */
export const PAYMENT_POLL_INTERVAL_MS = 8_000;

/** How often to refresh the BTC/USD price (ms) */
export const PRICE_REFRESH_INTERVAL_MS = 60_000;

/** CoinGecko free-tier endpoint for BTC/USD price */
export const PRICE_API_URL =
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd';

/**
 * Example merchant configuration.
 * In production this is passed as a prop to <SatPayWidget />.
 */
export const DEMO_MERCHANT: MerchantConfig = {
    address: 'bcrt1qexamplemerchantaddress000000000000000',
    name: 'Xyven',
    tagline: 'Wallet-to-wallet payments',
    amountUsd: 5.5,
    description: 'Large oat milk latte',
    ttlMs: DEFAULT_TTL_MS,
};
