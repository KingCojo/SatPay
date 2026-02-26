import type { FC } from 'react';
import { SatPayWidget } from './components/widget/SatPayWidget.js';
import { DEMO_MERCHANT } from './config/widget.js';

const App: FC = () => {
    return (
        <main className="sp-root">
            <SatPayWidget merchant={DEMO_MERCHANT} />
        </main>
    );
};

export default App;
