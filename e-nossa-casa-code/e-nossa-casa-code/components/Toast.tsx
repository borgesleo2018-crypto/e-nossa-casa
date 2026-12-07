"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
type Toast = { id: number; msg: string; kind: "success" | "error" };
const Ctx = createContext<(msg: string, kind?: Toast["kind"]) => void>(() => {});
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((t) => (
          <div key={t.id} role="alert" className={`rounded-xl px-4 py-3 text-sm text-white shadow-lg ${t.kind === "success" ? "bg-emerald-600" : "bg-watermelon"}`}>{t.msg}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
