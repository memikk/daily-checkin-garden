import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ToastType = 'error' | 'success' | 'info';

export interface ToastMessage {
    id: string;
    text: string;
    type: ToastType;
}

interface ToastManagerProps {
    toasts: ToastMessage[];
    removeToast: (id: string) => void;
}

export const ToastManager: React.FC<ToastManagerProps> = ({ toasts, removeToast }) => {
    return (
        <div className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center pointer-events-none px-4 gap-2">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
                ))}
            </AnimatePresence>
        </div>
    );
};

interface ToastItemProps {
    toast: ToastMessage;
    removeToast: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, removeToast }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            removeToast(toast.id);
        }, 4000); // 4 seconds auto dismiss

        return () => clearTimeout(timer);
    }, [toast.id, removeToast]);

    const colors = {
        error: 'bg-red-500/20 border-red-500/30 text-red-100',
        success: 'bg-green-500/20 border-green-500/30 text-green-100',
        info: 'bg-white/20 border-white/30 text-white',
    };

    const icons = {
        error: '⚠️',
        success: '✅',
        info: 'ℹ️',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl backdrop-blur-xl border shadow-[0_8px_32px_rgba(0,0,0,0.15)] max-w-sm w-full font-medium ${colors[toast.type]}`}
        >
            <span className="text-xl shrink-0">{icons[toast.type]}</span>
            <p className="text-sm shadow-sm leading-tight flex-1 whitespace-pre-wrap">{toast.text}</p>
            <button
                onClick={() => removeToast(toast.id)}
                className="opacity-60 hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-black/10"
            >
                ✕
            </button>
        </motion.div>
    );
};
