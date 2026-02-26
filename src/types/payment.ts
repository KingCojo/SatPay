export type PaymentStatus = 'idle' | 'awaiting' | 'confirmed' | 'expired' | 'error';

export type WidgetStep = 'connect' | 'invoice' | 'payment' | 'confirmation';

export interface Invoice {
    /** Merchant-facing amount in USD cents (integer, e.g. 1099 = $10.99) */
    readonly amountUsdCents: number;
    /** Equivalent amount in satoshis (bigint to preserve precision) */
    readonly amountSats: bigint;
    /** Merchant's Bitcoin address (receives funds) */
    readonly merchantAddress: string;
    /** Display name shown in the widget header */
    readonly merchantName: string;
    /** Optional human-readable description shown to the customer */
    readonly description: string;
    /** Unix timestamp (ms) when the invoice was created */
    readonly createdAt: number;
    /** Unix timestamp (ms) when the invoice expires */
    readonly expiresAt: number;
}

export interface PaymentState {
    readonly invoice: Invoice | null;
    readonly status: PaymentStatus;
    readonly step: WidgetStep;
    readonly confirmedTxHash: string | null;
    readonly confirmedAtBlock: number | null;
    readonly errorMessage: string | null;
}

export interface MerchantConfig {
    /** Bitcoin address that receives payments */
    readonly address: string;
    /** Business display name */
    readonly name: string;
    /** Optional tagline shown under the name */
    readonly tagline?: string;
    /** Invoice amount in USD (e.g. 10.99 for $10.99) */
    readonly amountUsd: number;
    /** Payment description on the invoice */
    readonly description: string;
    /** Invoice TTL in milliseconds (default: 15 minutes) */
    readonly ttlMs?: number;
}
