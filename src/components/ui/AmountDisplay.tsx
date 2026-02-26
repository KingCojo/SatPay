import type { FC } from 'react';
import { usdCentsToDisplay, satsToBtcDisplay } from '../../utils/btc.js';

interface AmountDisplayProps {
    readonly amountUsdCents: number;
    readonly amountSats: bigint;
    readonly loading?: boolean;
}

export const AmountDisplay: FC<AmountDisplayProps> = ({ amountUsdCents, amountSats, loading }) => {
    return (
        <div className="sp-amount">
            <div className="sp-amount-usd">{usdCentsToDisplay(amountUsdCents)}</div>
            <div className="sp-amount-btc">
                {loading ? (
                    <span className="sp-loading-dot">Calculating…</span>
                ) : (
                    <>
                        <span className="sp-btc-value">{satsToBtcDisplay(amountSats)}</span>
                        <span className="sp-btc-label">BTC</span>
                    </>
                )}
            </div>
        </div>
    );
};
