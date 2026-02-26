import { PRICE_API_URL } from '../config/widget.js';

interface CoinGeckoResponse {
    readonly bitcoin: {
        readonly usd: number;
    };
}

/**
 * Singleton service for fetching and caching the BTC/USD price.
 * Uses the CoinGecko free-tier API. No API key required.
 */
class PriceService {
    private cachedPrice: number | null = null;
    private lastFetchedAt = 0;
    private inFlight: Promise<number> | null = null;

    /**
     * Returns the current BTC/USD price.
     * Uses a cached value if it's less than 60 seconds old.
     */
    async getBtcUsdPrice(maxAgeMs = 60_000): Promise<number> {
        const now = Date.now();

        if (this.cachedPrice !== null && now - this.lastFetchedAt < maxAgeMs) {
            return this.cachedPrice;
        }

        if (this.inFlight !== null) {
            return this.inFlight;
        }

        this.inFlight = this.fetchPrice().finally(() => {
            this.inFlight = null;
        });

        return this.inFlight;
    }

    private async fetchPrice(): Promise<number> {
        const response = await fetch(PRICE_API_URL);

        if (!response.ok) {
            throw new Error(`Price fetch failed: ${response.status.toString()}`);
        }

        const data = (await response.json()) as CoinGeckoResponse;
        const price = data.bitcoin.usd;

        this.cachedPrice = price;
        this.lastFetchedAt = Date.now();

        return price;
    }
}

export const priceService = new PriceService();
