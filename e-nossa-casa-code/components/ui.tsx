import type { ReactNode } from "react";
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-black/[0.04] bg-white p-5 md:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] ${className}`}>{children}</section>;
}
export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return <header className="mb-6"><h1 className="text-[28px] leading-tight font-bold tracking-tight">{title}</h1>{sub && <p className="text-[15px] text-muted mt-1">{sub}</p>}</header>;
}
export const inputCls = "w-full rounded-2xl border border-gray-200 bg-gray-50/60 px-4 py-2.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-watermelon focus:bg-white focus:ring-4 focus:ring-watermelon/10";
export const btnPrimary = "rounded-full bg-watermelon px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(255,56,92,0.35)] transition hover:bg-watermelon-dark active:scale-[0.98] disabled:opacity-50 disabled:shadow-none";
export const btnGhost = "rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium transition hover:bg-gray-50 active:scale-[0.98]";
