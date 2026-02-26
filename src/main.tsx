import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WalletConnectProvider } from '@btc-vision/walletconnect';
import App from './App.js';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl === null) {
    throw new Error('Root element #root not found in document');
}

createRoot(rootEl).render(
    <StrictMode>
        <WalletConnectProvider theme="light">
            <App />
        </WalletConnectProvider>
    </StrictMode>,
);
