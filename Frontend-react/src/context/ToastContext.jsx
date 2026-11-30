import { createContext, useContext, useEffect, useState } from "react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  function showToast(message, type = "success") {
    setToast({
      message,
      type,
    });
  }

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  function hideToast() {
    setToast(null);
  }

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      {toast && (
        <div className="fixed right-5 top-5 z-100 w-full max-w-sm">
          <div
            className={`rounded-lg border p-4 shadow-lg ${
              toast.type === "success"
                ? "border-green-200 bg-green-50"
                : "border-red-200 bg-red-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`text-xl ${
                  toast.type === "success" ? "text-green-600" : "text-red-600"
                }`}
              >
                {toast.type === "success" ? "✓" : "✕"}
              </div>

              <div className="flex-1">
                <h3
                  className={`font-semibold ${
                    toast.type === "success" ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {toast.type === "success" ? "Berhasil" : "Gagal"}
                </h3>

                <p
                  className={`mt-1 text-sm ${
                    toast.type === "success" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={hideToast}
                className={
                  toast.type === "success"
                    ? "text-green-500 hover:text-green-700"
                    : "text-red-500 hover:text-red-700"
                }
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
