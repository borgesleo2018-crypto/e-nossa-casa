'use client';
import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import QuickFab from "@/components/QuickFab";
import { FullScreenLoading } from "@/components/LoadingScreen";
import { useHouse } from "@/lib/home";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function AppLayout({ children }: { children: ReactNode }) {
  const { home, loading, userId } = useHouse();
  const router = useRouter();
  // Sem login, o Dashboard mostrava o formulário "Monte sua casa" e a
  // criação falhava sempre. Agora quem não está logado vai para o login.
  useEffect(() => { if (!loading && !userId) router.replace("/auth"); }, [loading, userId, router]);
  if (!loading && !userId) return <FullScreenLoading text="Levando você para o login…" />;
  return (<div className="flex min-h-screen">
    <Nav homeName={home?.name} />
    <main className="flex-1 p-4 md:p-10 pb-28 md:pb-10 max-w-5xl w-full mx-auto">{children}</main>
    <QuickFab />
  </div>);
}
