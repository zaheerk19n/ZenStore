import {
  CheckCircle2,
  CircleAlert,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";

import type { Toast as ToastType } from "./toastTypes";

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

const Toast = ({ toast, onClose }: ToastProps) => {
  const config = {
    success: {
      icon: CheckCircle2,
      iconClass: "text-emerald-600",
    },
    error: {
      icon: CircleAlert,
      iconClass: "text-red-600",
    },
    warning: {
      icon: TriangleAlert,
      iconClass: "text-amber-600",
    },
    info: {
      icon: Info,
      iconClass: "text-teal-600",
    },
  };

  const { icon: Icon, iconClass } = config[toast.type];

  return (
    <div
      className="
        flex
        w-full
        max-w-sm
        items-start
        gap-3
        rounded-xl
        border
        border-slate-200
        bg-white
        p-4
        shadow-lg
      "
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} />

      <p className="flex-1 text-sm font-medium text-slate-700">
        {toast.message}
      </p>

      <button
        type="button"
        onClick={() => onClose(toast.id)}
        className="
          rounded-lg
          p-1
          text-slate-400
          transition-colors
          hover:bg-slate-100
          hover:text-slate-600
        "
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;