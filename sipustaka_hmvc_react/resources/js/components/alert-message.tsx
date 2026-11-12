import { CheckCircle2, XCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AlertMessageProps {
    type?: 'success' | 'error';
    message?: string | null;
    onClose?: () => void;
}

export function AlertMessage({ type = 'success', message, onClose }: AlertMessageProps) {
    const [visible, setVisible] = useState(!!message);

    useEffect(() => {
        setVisible(!!message);
        if (message) {
            const timer = setTimeout(() => {
                setVisible(false);
                onClose?.();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message, onClose]);

    if (!visible || !message) return null;

    const isSuccess = type === 'success';

    return (
        <Alert variant={isSuccess ? 'default' : 'destructive'} className="relative flex gap-2 items-center">
            {isSuccess ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
            <div>
                <AlertTitle>{isSuccess ? 'Berhasil' : 'Gagal'}</AlertTitle>
                <AlertDescription>{message}</AlertDescription>
            </div>
            <button onClick={() => { setVisible(false); onClose?.(); }} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
                <X className="size-4" />
            </button>
        </Alert>
    );
}
