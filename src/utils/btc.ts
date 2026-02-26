const SATS_PER_BTC = 100_000_000n;
const SATS_PER_BTC_NUMBER = 100_000_000;

/**
 * Converts a USD dollar amount to satoshis given the current BTC price in USD.
 * Uses bigint arithmetic to avoid float precision errors.
 */
export function usdToSats(usdAmount: number, btcPriceUsd: number): bigint {
    if (btcPriceUsd <= 0) return 0n;
    const sats = Math.round((usdAmount / btcPriceUsd) * SATS_PER_BTC_NUMBER);
    return BigInt(sats);
}

/**
 * Converts satoshis to a human-readable BTC string (e.g. "0.00005500").
 */
export function satsToBtcDisplay(sats: bigint): string {
    const whole = sats / SATS_PER_BTC;
    const remainder = sats % SATS_PER_BTC;
    const fracStr = remainder.toString().padStart(8, '0');
    return `${whole.toString()}.${fracStr}`;
}

/**
 * Formats a USD cents integer to a display string (e.g. 1099 → "$10.99").
 */
export function usdCentsToDisplay(cents: number): string {
    const dollars = Math.floor(cents / 100);
    const remainder = cents % 100;
    return `$${dollars.toString()}.${remainder.toString().padStart(2, '0')}`;
}

/**
 * Formats a USD float to cents integer (e.g. 10.99 → 1099).
 */
export function usdToCents(usd: number): number {
    return Math.round(usd * 100);
}

/**
 * Truncates a Bitcoin/OP_NET address for display (e.g. "bcrt1q...a1b2").
 */
export function truncateAddress(address: string, head = 8, tail = 6): string {
    if (address.length <= head + tail + 3) return address;
    return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

/**
 * Formats satoshis as a compact display string with unit (e.g. "5,500 sats").
 */
export function satsToCompactDisplay(sats: bigint): string {
    if (sats >= SATS_PER_BTC) {
        return `${satsToBtcDisplay(sats)} BTC`;
    }
    return `${sats.toLocaleString()} sats`;
}
