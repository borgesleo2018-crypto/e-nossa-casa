import "./globals.css";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/Toast";
export const metadata = { title: "É Nossa Casa", description: "Gestão doméstica colaborativa", manifest: "/manifest.json" };
export const viewport = { themeColor: "#FF385C" };
// Páginas dependem de dados do Supabase em runtime: não pré-renderizar
// estaticamente no build, senão o build falha quando as chaves ainda
// não estão no ambiente de build.
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="pt-BR"><body><ToastProvider>{children}</ToastProvider></body></html>);
}
