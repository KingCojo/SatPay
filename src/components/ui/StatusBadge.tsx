import type { FC } from 'react';
import type { PaymentStatus } from '../../types/payment.js';

interface StatusBadgeProps {
    readonly status: PaymentStatus;
}

const STATUS_LABELS: Record<PaymentStatus, string> = {
    idle: 'Ready',
    awaiting: 'Awaiting payment…',
    confirmed: 'Confirmed',
    expired: 'Expired',
    error: 'Error',
};

export const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
    return (
        <span className={`sp-badge sp-badge--${status}`}>
            {status === 'awaiting' && <span className="sp-badge-pulse" />}
            {STATUS_LABELS[status]}
        </span>
    );
};
