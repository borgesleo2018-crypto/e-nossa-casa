'use client';
import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import { useHouse } from "@/lib/home";
import { useEffect } from "react";
export default function AppLayout({ children }: { children: ReactNode }) {
  const { home, loading } = useHouse();
  useEffect(()=>{ if (!loading && !home) { /* sem casa: o dashboard orienta a criação */ } }, [loading, home]);
  return (<div className="flex min-h-screen">
    <Nav homeName={home?.name} />
    <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-5xl w-full mx-auto">{children}</main>
  </div>);
}
