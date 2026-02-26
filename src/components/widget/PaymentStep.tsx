import type { FC } from 'react';
import type { Invoice } from '../../types/payment.js';
import { AmountDisplay } from '../ui/AmountDisplay.js';
import { StatusBadge } from '../ui/StatusBadge.js';
import { truncateAddress } from '../../utils/btc.js';

interface PaymentStepProps {
    readonly invoice: Invoice;
    readonly onCancel: () => void;
}

/**
 * Step 3 — the payment has been submitted to OPWallet.
 * Displays a waiting indicator while the monitor polls for on-chain confirmation.
 */
export const PaymentStep: FC<PaymentStepProps> = ({ invoice, onCancel }) => {
    return (
        <div className="sp-step sp-step--payment">
            <header className="sp-step-header">
                <StatusBadge status="awaiting" />
                <h2 className="sp-step-title">Payment Sent</h2>
                <p className="sp-step-subtitle">Waiting for Bitcoin confirmation…</p>
            </header>

            <AmountDisplay
                amountUsdCents={invoice.amountUsdCents}
                amountSats={invoice.amountSats}
            />

            <div className="sp-payment-info">
                <div className="sp-spinner" aria-label="Waiting for confirmation" />
                <p className="sp-payment-hint">
                    Your transaction is broadcasting on Bitcoin. This usually takes under a minute
                    on OP_NET.
                </p>
            </div>

            <dl className="sp-invoice-details">
                <dt>Merchant</dt>
                <dd>{invoice.merchantName}</dd>
                <dt>Address</dt>
                <dd className="sp-mono">{truncateAddress(invoice.merchantAddress)}</dd>
            </dl>

            <button
                className="sp-btn sp-btn--ghost"
                onClick={onCancel}
                type="button"
            >
                Cancel
            </button>
        </div>
    );
};
