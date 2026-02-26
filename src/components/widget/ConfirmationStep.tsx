import type { FC } from 'react';
import type { Invoice } from '../../types/payment.js';
import { AmountDisplay } from '../ui/AmountDisplay.js';
import { StatusBadge } from '../ui/StatusBadge.js';

interface ConfirmationStepProps {
    readonly invoice: Invoice;
    readonly txHash: string;
    readonly confirmedAtBlock: number;
    readonly onDone: () => void;
}

/**
 * Step 4 — payment confirmed on-chain. Displays a receipt with the tx hash.
 */
export const ConfirmationStep: FC<ConfirmationStepProps> = ({
    invoice,
    txHash,
    confirmedAtBlock,
    onDone,
}) => {
    const shortHash = `${txHash.slice(0, 10)}…${txHash.slice(-8)}`;

    return (
        <div className="sp-step sp-step--confirmation">
            <div className="sp-confirm-icon" aria-hidden="true">✓</div>

            <StatusBadge status="confirmed" />

            <h2 className="sp-confirm-title">Payment Received</h2>
            <p className="sp-confirm-subtitle">
                {invoice.merchantName} has been paid on Bitcoin Layer 1.
            </p>

            <AmountDisplay
                amountUsdCents={invoice.amountUsdCents}
                amountSats={invoice.amountSats}
            />

            <dl className="sp-receipt">
                <dt>Transaction</dt>
                <dd className="sp-mono sp-tx-hash">{shortHash}</dd>
                <dt>Confirmed at block</dt>
                <dd>{confirmedAtBlock.toLocaleString()}</dd>
                <dt>Item</dt>
                <dd>{invoice.description}</dd>
            </dl>

            <button
                className="sp-btn sp-btn--primary"
                onClick={onDone}
                type="button"
            >
                Done
            </button>
        </div>
    );
};
