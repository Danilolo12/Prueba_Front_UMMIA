export type ToastType = "success" | "error" | "info";

export type ToastMessage = {
    id: string;
    type: ToastType;
    message: string;
};

export type ToastItemProps = {
    toast: ToastMessage;
    onDismiss: (id: string) => void;
};

export type ToastContainerProps = {
    toasts: ToastMessage[];
    onDismiss: (id: string) => void;
};
