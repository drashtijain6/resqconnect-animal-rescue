import React, { createContext, useState, useCallback } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export const ToastContext = createContext();

const Toast = ({
  id,
  type = "info",
  message,
  title,
  onClose,
  duration = 4000,
}) => {
  const [isClosing, setIsClosing] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => onClose(id), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: <CheckCircle className="h-6 w-6 text-green-600" />,
    error: <AlertCircle className="h-6 w-6 text-red-600" />,
    info: <Info className="h-6 w-6 text-blue-600" />,
  };

  const bgColors = {
    success: "bg-green-50 border-green-200",
    error: "bg-red-50 border-red-200",
    info: "bg-blue-50 border-blue-200",
  };

  return (
    <div
      className={`
        fixed right-4 top-24 max-w-sm w-full border-l-4 rounded-lg shadow-lg
        transition-all duration-300 transform
        ${bgColors[type]}
        ${
          isClosing
            ? "opacity-0 translate-x-full motion-safe:animate-toast-out"
            : "opacity-100 translate-x-0 motion-safe:animate-toast-in"
        }
      `}
    >
      <div className="flex items-start gap-3 p-4">
        {icons[type]}
        <div className="flex-1">
          {title && <p className="font-bold text-gray-900">{title}</p>}
          <p className="text-sm text-gray-700">{message}</p>
        </div>
        <button
          onClick={() => {
            setIsClosing(true);
            setTimeout(() => onClose(id), 300);
          }}
          className="ml-2 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, options = {}) => {
    const { type = "info", title = "", duration = 4000 } = options;

    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message, title, duration }]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showSuccess = useCallback(
    (message, title) => {
      return addToast(message, { type: "success", title });
    },
    [addToast]
  );

  const showError = useCallback(
    (message, title) => {
      return addToast(message, { type: "error", title });
    },
    [addToast]
  );

  const showInfo = useCallback(
    (message, title) => {
      return addToast(message, { type: "info", title });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider
      value={{ addToast, removeToast, showSuccess, showError, showInfo }}
    >
      {children}
      <div className="fixed top-0 right-0 z-50 pointer-events-none">
        <div className="pointer-events-auto space-y-3 p-4">
          {toasts.map((toast) => (
            <Toast key={toast.id} {...toast} onClose={removeToast} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};

export default Toast;
