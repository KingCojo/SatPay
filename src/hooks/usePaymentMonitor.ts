import { useEffect, useRef, useCallback } from 'react';
import type { AbstractRpcProvider } from 'opnet';
import { startPaymentMonitor } from '../services/PaymentMonitorService.js';
import { PAYMENT_POLL_INTERVAL_MS } from '../config/widget.js';

interface UsePaymentMonitorOptions {
    readonly provider: AbstractRpcProvider | null;
    readonly merchantAddress: string | null;
    readonly expectedSats: bigint | null;
    readonly enabled: boolean;
    readonly onConfirmed: (txHash: string, block: number) => void;
    readonly onError: (err: Error) => void;
}

/**
 * Starts an OPNet RPC poll loop to detect a matching incoming payment.
 * Cleans up automatically on unmount or when `enabled` turns false.
 */
export function usePaymentMonitor(options: UsePaymentMonitorOptions): void {
    const { provider, merchantAddress, expectedSats, enabled, onConfirmed, onError } = options;

    const stopRef = useRef<(() => void) | null>(null);

    const stopMonitor = useCallback(() => {
        if (stopRef.current !== null) {
            stopRef.current();
            stopRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (!enabled || provider === null || merchantAddress === null || expectedSats === null) {
            stopMonitor();
            return;
        }

        const start = async (): Promise<void> => {
            try {
                const fromBlock = Number(await provider.getBlockNumber());

                stopRef.current = startPaymentMonitor(
                    provider,
                    {
                        address: merchantAddress,
                        expectedSats,
                        fromBlock,
                        onConfirmed,
                        onError,
                    },
                    PAYMENT_POLL_INTERVAL_MS,
                );
            } catch (err) {
                onError(err instanceof Error ? err : new Error(String(err)));
            }
        };

        void start();

        return stopMonitor;
    }, [enabled, provider, merchantAddress, expectedSats, onConfirmed, onError, stopMonitor]);
}
