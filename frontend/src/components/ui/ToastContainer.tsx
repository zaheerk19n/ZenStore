import { useEffect } from "react";

import Toast from "./Toast";
import type { Toast as ToastType } from "./toastTypes";

interface ToastContainerProps {
  toasts: ToastType[];
  onClose: (id: string) => void;
}

const ToastContainer = ({
  toasts,
  onClose,
}: ToastContainerProps) => {
  useEffect(() => {
    const timers = toasts
      .filter((toast) => toast.duration && toast.duration > 0)
      .map((toast) =>
        window.setTimeout(() => {
          onClose(toast.id);
        }, toast.duration)
      );

    return () => {
      timers.forEach((timer) => {
        window.clearTimeout(timer);
      });
    };
  }, [toasts, onClose]);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="
        fixed
        right-4
        top-4
        z-[100]
        flex
        w-[calc(100%-2rem)]
        max-w-sm
        flex-col
        gap-3
      "
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onClose={onClose}
        />
      ))}
    </div>
  );
};

export default ToastContainer;