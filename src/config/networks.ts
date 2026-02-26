import { networks, type Network } from '@btc-vision/bitcoin';

export interface NetworkConfig {
    readonly name: string;
    readonly rpcUrl: string;
    readonly explorerUrl: string;
}

export const NETWORK_CONFIGS: Map<Network, NetworkConfig> = new Map([
    [
        networks.bitcoin,
        {
            name: 'Mainnet',
            rpcUrl: 'https://api.opnet.org',
            explorerUrl: 'https://explorer.opnet.org',
        },
    ],
    [
        networks.opnetTestnet,
        {
            name: 'OPNet Testnet',
            rpcUrl: 'https://testnet.opnet.org',
            explorerUrl: 'https://testnet-explorer.opnet.org',
        },
    ],
    [
        networks.regtest,
        {
            name: 'Regtest',
            rpcUrl: 'http://localhost:9001',
            explorerUrl: 'http://localhost:3000',
        },
    ],
]);

/**
 * Returns the network config for the given network, falling back to regtest.
 */
export function getNetworkConfig(network: Network): NetworkConfig {
    const config = NETWORK_CONFIGS.get(network);
    if (!config) {
        return NETWORK_CONFIGS.get(networks.regtest) as NetworkConfig;
    }
    return config;
}
