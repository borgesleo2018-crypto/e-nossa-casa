import type { ReactNode } from "react";
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-5 shadow-soft ${className}`}>{children}</section>;
}
export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return <header className="mb-5"><h1 className="text-2xl font-bold">{title}</h1>{sub && <p className="text-sm text-muted mt-1">{sub}</p>}</header>;
}
export const inputCls = "w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-watermelon focus:ring-2 focus:ring-watermelon/20";
export const btnPrimary = "rounded-xl bg-watermelon px-4 py-2 text-sm font-semibold text-white hover:bg-watermelon-dark disabled:opacity-50";
export const btnGhost = "rounded-xl border px-4 py-2 text-sm hover:bg-gray-50";
