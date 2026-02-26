import { useState, useEffect, useCallback } from 'react';
import { priceService } from '../services/PriceService.js';
import { PRICE_REFRESH_INTERVAL_MS } from '../config/widget.js';

interface UseBtcPriceReturn {
    readonly btcPriceUsd: number | null;
    readonly loading: boolean;
    readonly error: string | null;
    readonly refresh: () => Promise<void>;
}

/**
 * Fetches and periodically refreshes the BTC/USD spot price.
 */
export function useBtcPrice(): UseBtcPriceReturn {
    const [btcPriceUsd, setBtcPriceUsd] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPrice = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const price = await priceService.getBtcUsdPrice();
            setBtcPriceUsd(price);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch BTC price');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchPrice();
        const interval = setInterval(() => void fetchPrice(), PRICE_REFRESH_INTERVAL_MS);
        return (): void => clearInterval(interval);
    }, [fetchPrice]);

    return { btcPriceUsd, loading, error, refresh: fetchPrice };
}
