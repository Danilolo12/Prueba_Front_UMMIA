import { useState, useEffect, memo } from "react";
import type { ToastItemProps, ToastContainerProps } from "../types/toast";
import { TOAST_DURATION, TOAST_EXIT_ANIMATION_MS } from "../constants";

function ToastItemInner({ toast, onDismiss }: ToastItemProps) {
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setExiting(true);
            setTimeout(() => onDismiss(toast.id), TOAST_EXIT_ANIMATION_MS);
        }, TOAST_DURATION);

        return () => clearTimeout(timer);
    }, [toast.id, onDismiss]);

    const bgClass = {
        success: "bg-emerald-600/90 border-emerald-500/50",
        error: "bg-red-600/90 border-red-500/50",
        info: "bg-primary-600/90 border-primary-500/50",
    }[toast.type];

    const handleDismiss = () => {
        setExiting(true);
        setTimeout(() => onDismiss(toast.id), TOAST_EXIT_ANIMATION_MS);
    };

    return (
        <div
            className={`
                ${exiting ? "animate-toast-out" : "animate-toast-in"}
                ${bgClass}
                px-4 py-3 rounded-lg border backdrop-blur-md shadow-2xl
                text-white text-sm font-medium max-w-sm
                flex items-center gap-3
            `}
        >
            <span className="flex-1">{toast.message}</span>
            <button
                onClick={handleDismiss}
                className="text-white/60 hover:text-white transition-colors shrink-0 cursor-pointer"
                aria-label="Cerrar notificacion"
            >
                ✕
            </button>
        </div>
    );
}

const ToastItem = memo(ToastItemInner);

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
}
