import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSharedProps } from '@/hooks/use-shared-props';

type AlertProps = {
    type: 'success' | 'error';
    message?: string | null;
    onClose?: () => void;
};

export function AlertMessage({ type, message, onClose }: AlertProps) {
    useEffect(() => {
        if (!message || type !== 'success' || !onClose) return;
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [message, type, onClose]);

    if (!message) return null;

    const Icon = type === 'success' ? CircleCheck : CircleAlert;
    const style =
        type === 'success'
            ? 'border-green-200 bg-green-50 text-green-800'
            : 'border-red-200 bg-red-50 text-red-800';

    return (
        <div role="alert" className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${style}`}>
            <Icon className="mt-0.5 size-4 shrink-0"/>
            <p className="flex-1">{message}</p>
            {onClose && (
                <button type="button" onClick={onClose} aria-label="Tutup">
                    <X className="size-4 opacity-70 hover:opacity-100"/>
                </button>
            )}
        </div>
    );
}

export function FlashMessage() {
    const { flash } = useSharedProps();
    const [success, setSuccess] = useState(flash.success);
    const [error, setError] = useState(flash.error);

    useEffect(() => {
        setSuccess(flash.success);
        setError(flash.error);
    }, [flash]);

    return (
        <>
            <AlertMessage message={success} onClose={() => setSuccess(null)} type="success" />
            <AlertMessage message={error} onClose={() => setError(null)} type="error" />
        </>
    );
}