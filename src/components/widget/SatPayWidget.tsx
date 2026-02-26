import { useState, useCallback, useEffect } from 'react';
import type { FC } from 'react';
import { useWalletConnect } from '@btc-vision/walletconnect';
import type { MerchantConfig, Invoice, WidgetStep, PaymentStatus } from '../../types/payment.js';
import { useBtcPrice } from '../../hooks/useBtcPrice.js';
import { usePaymentMonitor } from '../../hooks/usePaymentMonitor.js';
import { usdToSats, usdToCents } from '../../utils/btc.js';
import { DEFAULT_TTL_MS } from '../../config/widget.js';
import { ConnectStep } from './ConnectStep.js';
import { InvoiceStep } from './InvoiceStep.js';
import { PaymentStep } from './PaymentStep.js';
import { ConfirmationStep } from './ConfirmationStep.js';

interface SatPayWidgetProps {
    readonly merchant: MerchantConfig;
}

/**
 * SatPay — Bitcoin L1 payment widget.
 *
 * Flow:
 *   connect → invoice → payment (awaiting) → confirmation
 *
 * The widget connects to OPWallet via @btc-vision/walletconnect,
 * builds an invoice with a live BTC/USD price, requests a wallet-to-wallet
 * BTC send, and monitors the OPNet RPC for on-chain confirmation.
 */
export const SatPayWidget: FC<SatPayWidgetProps> = ({ merchant }) => {
    const {
        walletAddress,
        connecting,
        openConnectModal,
        disconnect,
        provider,
        walletInstance,
    } = useWalletConnect();

    const { btcPriceUsd, loading: priceLoading } = useBtcPrice();

    const [step, setStep] = useState<WidgetStep>('connect');
    const [status, setStatus] = useState<PaymentStatus>('idle');
    const [invoice, setInvoice] = useState<Invoice | null>(null);
    const [confirmedTxHash, setConfirmedTxHash] = useState<string | null>(null);
    const [confirmedAtBlock, setConfirmedAtBlock] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const monitorEnabled = step === 'payment' && status === 'awaiting';

    const handleConfirmed = useCallback((txHash: string, block: number) => {
        setConfirmedTxHash(txHash);
        setConfirmedAtBlock(block);
        setStatus('confirmed');
        setStep('confirmation');
    }, []);

    const handleMonitorError = useCallback((err: Error) => {
        setErrorMessage(err.message);
        setStatus('error');
    }, []);

    usePaymentMonitor({
        provider,
        merchantAddress: invoice?.merchantAddress ?? null,
        expectedSats: invoice?.amountSats ?? null,
        enabled: monitorEnabled,
        onConfirmed: handleConfirmed,
        onError: handleMonitorError,
    });

    // Advance to invoice step once wallet connects
    useEffect(() => {
        if (walletAddress !== null && step === 'connect') {
            setStep('invoice');
        }
    }, [walletAddress, step]);

    // Reset to connect step on wallet disconnect
    useEffect(() => {
        if (walletAddress === null && step !== 'connect') {
            setStep('connect');
            setStatus('idle');
            setInvoice(null);
        }
    }, [walletAddress, step]);

    // Rebuild invoice when price updates
    useEffect(() => {
        if (btcPriceUsd === null) return;
        const amountSats = usdToSats(merchant.amountUsd, btcPriceUsd);
        const now = Date.now();

        setInvoice({
            amountUsdCents: usdToCents(merchant.amountUsd),
            amountSats,
            merchantAddress: merchant.address,
            merchantName: merchant.name,
            description: merchant.description,
            createdAt: now,
            expiresAt: now + (merchant.ttlMs ?? DEFAULT_TTL_MS),
        });
    }, [btcPriceUsd, merchant]);

    const handlePay = useCallback(async () => {
        if (!walletInstance || !invoice) return;
        if (invoice.amountSats === 0n) return;

        try {
            setStatus('awaiting');
            setStep('payment');

            // Delegate the BTC send to OPWallet (UniSat-compatible API)
            await (walletInstance as unknown as { sendBitcoin: (addr: string, amount: number) => Promise<string> })
                .sendBitcoin(invoice.merchantAddress, Number(invoice.amountSats));
        } catch (err) {
            setErrorMessage(err instanceof Error ? err.message : 'Payment failed');
            setStatus('error');
            setStep('invoice');
        }
    }, [walletInstance, invoice]);

    const handleCancel = useCallback(() => {
        setStatus('idle');
        setStep('invoice');
    }, []);

    const handleDone = useCallback(() => {
        setStatus('idle');
        setStep('invoice');
        setConfirmedTxHash(null);
        setConfirmedAtBlock(null);
    }, []);

    return (
        <div className="sp-widget" data-status={status}>
            {errorMessage !== null && (
                <div className="sp-error-banner" role="alert">
                    {errorMessage}
                    <button
                        className="sp-error-dismiss"
                        onClick={() => setErrorMessage(null)}
                        type="button"
                        aria-label="Dismiss error"
                    >
                        ✕
                    </button>
                </div>
            )}

            {step === 'connect' && (
                <ConnectStep
                    merchantName={merchant.name}
                    connecting={connecting}
                    onConnect={openConnectModal}
                />
            )}

            {step === 'invoice' && invoice !== null && walletAddress !== null && (
                <InvoiceStep
                    invoice={invoice}
                    walletAddress={walletAddress}
                    priceLoading={priceLoading}
                    onPay={() => void handlePay()}
                    onDisconnect={disconnect}
                />
            )}

            {step === 'payment' && invoice !== null && (
                <PaymentStep invoice={invoice} onCancel={handleCancel} />
            )}

            {step === 'confirmation' &&
                invoice !== null &&
                confirmedTxHash !== null &&
                confirmedAtBlock !== null && (
                    <ConfirmationStep
                        invoice={invoice}
                        txHash={confirmedTxHash}
                        confirmedAtBlock={confirmedAtBlock}
                        onDone={handleDone}
                    />
                )}
        </div>
    );
};
