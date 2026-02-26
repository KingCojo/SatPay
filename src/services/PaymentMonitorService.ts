import type { AbstractRpcProvider } from 'opnet';

/** Minimal typed surface of AbstractRpcProvider used by this module. */
interface UtxoCapableProvider {
    getUTXOs(
        address: string,
        includeUnconfirmed: boolean,
        includeConfirmed: boolean,
        matureOnly: boolean,
    ): Promise<unknown[]>;
}

interface UtxoEntry {
    readonly value: bigint;
    readonly transactionId: string;
    readonly outputIndex: number;
}

interface MonitorOptions {
    /** Merchant's Bitcoin address to watch */
    readonly address: string;
    /** Expected payment amount in satoshis */
    readonly expectedSats: bigint;
    /** Tolerance in satoshis (payments within ±tolerance are accepted) */
    readonly toleranceSats?: bigint;
    /** Block height to start scanning from (snapshot taken before payment) */
    readonly fromBlock: number;
    /** Callback invoked when a matching payment is confirmed */
    readonly onConfirmed: (txHash: string, block: number) => void;
    /** Callback invoked on unrecoverable monitor errors */
    readonly onError: (err: Error) => void;
}

/**
 * Monitors an OPNet address for an incoming BTC payment of a specific amount.
 * Polls the OPNet RPC provider at a regular interval. Returns a cleanup function.
 */
export function startPaymentMonitor(
    provider: AbstractRpcProvider,
    options: MonitorOptions,
    intervalMs: number,
): () => void {
    const { address, expectedSats, toleranceSats = 1000n, fromBlock, onConfirmed, onError } =
        options;

    let stopped = false;
    let lastConfirmedBlock = fromBlock;

    const poll = async (): Promise<void> => {
        if (stopped) return;

        try {
            const typedProvider = provider as unknown as UtxoCapableProvider;
            const utxos = await typedProvider.getUTXOs(address, false, false, true);

            for (const utxo of utxos) {
                const entry = utxo as UtxoEntry;

                if (entry.value === undefined) continue;

                const diff =
                    entry.value >= expectedSats
                        ? entry.value - expectedSats
                        : expectedSats - entry.value;

                if (diff <= toleranceSats) {
                    const blockNumber = Number(await provider.getBlockNumber());

                    if (blockNumber > lastConfirmedBlock) {
                        lastConfirmedBlock = blockNumber;
                        onConfirmed(entry.transactionId, blockNumber);
                        stopped = true;
                        return;
                    }
                }
            }
        } catch (err) {
            onError(err instanceof Error ? err : new Error(String(err)));
        }
    };

    const handle = setInterval(() => {
        void poll();
    }, intervalMs);

    return () => {
        stopped = true;
        clearInterval(handle);
    };
}
