"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

type Tone = "default" | "success" | "error";
interface Toast {
  id: number;
  title: string;
  description?: string;
  tone: Tone;
}

interface ToastInput {
  title: string;
  description?: string;
  tone?: Tone;
}

const ToastContext = createContext<{ toast: (t: ToastInput) => void }>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

const TONE_STYLES: Record<Tone, string> = {
  default: "border-border",
  success: "border-pine-400",
  error: "border-canyon-500",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const toast = useCallback((t: ToastInput) => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { id, tone: "default", ...t }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,22rem)] flex-col gap-2"
        role="region"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border bg-surface px-4 py-3 shadow-lift ${TONE_STYLES[t.tone]}`}
          >
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            {t.description ? (
              <p className="mt-0.5 text-sm text-ink-soft">{t.description}</p>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
