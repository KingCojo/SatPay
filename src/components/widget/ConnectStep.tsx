import type { FC } from 'react';

interface ConnectStepProps {
    readonly merchantName: string;
    readonly connecting: boolean;
    readonly onConnect: () => void;
}

/**
 * Step 1 — prompt the customer to connect OPWallet before viewing the invoice.
 */
export const ConnectStep: FC<ConnectStepProps> = ({ merchantName, connecting, onConnect }) => {
    return (
        <div className="sp-step sp-step--connect">
            <div className="sp-brand">
                {/* Orange circle Bitcoin icon */}
                <svg className="sp-bitcoin-icon" viewBox="0 0 56 56" aria-hidden="true">
                    <circle cx="28" cy="28" r="28" fill="#F7931A" />
                    <text
                        x="29"
                        y="38"
                        textAnchor="middle"
                        fill="white"
                        fontSize="31"
                        fontWeight="700"
                        fontFamily="Arial, Helvetica, sans-serif"
                    >
                        ₿
                    </text>
                </svg>
                <h2 className="sp-merchant-name">{merchantName}</h2>
            </div>

            <p className="sp-connect-prompt">
                Connect your OPWallet to view your invoice and pay with native Bitcoin.
            </p>

            <button
                className="sp-btn sp-btn--primary"
                onClick={onConnect}
                disabled={connecting}
                type="button"
            >
                {connecting ? 'Connecting…' : 'Connect OPWallet'}
            </button>

            <p className="sp-footnote">
                Wallet-to-wallet · No processor · Bitcoin Layer 1
            </p>
        </div>
    );
};
