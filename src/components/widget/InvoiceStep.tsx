import type { FC } from 'react';
import type { Invoice } from '../../types/payment.js';
import { AmountDisplay } from '../ui/AmountDisplay.js';
import { truncateAddress } from '../../utils/btc.js';

interface InvoiceStepProps {
    readonly invoice: Invoice;
    readonly walletAddress: string;
    readonly priceLoading: boolean;
    readonly onPay: () => void;
    readonly onDisconnect: () => void;
}

/**
 * Step 2 — shows the invoice (amount in USD + BTC) and a Pay button.
 * The customer confirms they want to send funds to the merchant.
 */
export const InvoiceStep: FC<InvoiceStepProps> = ({
    invoice,
    walletAddress,
    priceLoading,
    onPay,
    onDisconnect,
}) => {
    const timeLeft = Math.max(0, invoice.expiresAt - Date.now());
    const minutesLeft = Math.ceil(timeLeft / 60_000);

    return (
        <div className="sp-step sp-step--invoice">
            <header className="sp-invoice-header">
                <h2 className="sp-merchant-name">{invoice.merchantName}</h2>
                <p className="sp-invoice-desc">{invoice.description}</p>
            </header>

            <AmountDisplay
                amountUsdCents={invoice.amountUsdCents}
                amountSats={invoice.amountSats}
                loading={priceLoading}
            />

            <dl className="sp-invoice-details">
                <dt>From</dt>
                <dd className="sp-mono">{truncateAddress(walletAddress)}</dd>
                <dt>To</dt>
                <dd className="sp-mono">{truncateAddress(invoice.merchantAddress)}</dd>
                <dt>Expires</dt>
                <dd>{minutesLeft} min</dd>
            </dl>

            <button
                className="sp-btn sp-btn--primary"
                onClick={onPay}
                disabled={priceLoading || invoice.amountSats === 0n}
                type="button"
            >
                Pay {priceLoading ? '…' : `${invoice.amountSats.toLocaleString()} sats`}
            </button>

            <button
                className="sp-btn sp-btn--ghost"
                onClick={onDisconnect}
                type="button"
            >
                Disconnect wallet
            </button>
        </div>
    );
};
