"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import HouseLogo from "./HouseLogo";
const LINKS = [
  ["Dashboard", "/dashboard", "🏠"], ["Moradores", "/moradores", "👥"], ["Tarefas", "/tarefas", "✅"],
  ["Ranking", "/ranking", "🏆"], ["Loja", "/loja", "🎁"], ["Compras", "/compras", "🛒"],
  ["Desejos", "/desejos", "💭"], ["Pets", "/pets", "🐾"], ["Despesas", "/despesas", "💰"],
  ["Agenda", "/calendario", "📅"], ["Mural", "/mural", "📌"], ["Feed", "/feed", "📰"],
  ["Chat", "/chat", "💬"], ["Alertas", "/notificacoes", "🔔"], ["Muse", "/muse", "✦"],
];
// No celular só 4 atalhos na barra de baixo: Dashboard, Tarefas, Feed e Menu.
// Tudo o resto fica na página Menu, organizado por grupos (Casa, Rotina,
// Finanças e compras, Social, Assistente) — sem lista gigante rolando.
const MOBILE_MAIN = [LINKS[0], LINKS[2], LINKS[11], ["Menu", "/menu", "☰"] as [string, string, string]];
export default function Nav({ homeName }: { homeName?: string }) {
  const path = usePathname();
  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/auth";
  }
  return (
    <>
      <aside className="hidden md:flex w-72 shrink-0 flex-col bg-white/80 backdrop-blur px-5 py-6 sticky top-0 h-screen">
        <Link href="/dashboard" className="flex items-center gap-3 px-2 py-1">
          <HouseLogo size={44} />
          <span className="leading-tight"><span className="block font-bold text-[17px] tracking-tight">É Nossa Casa</span><span className="block text-xs text-muted">{homeName ?? "Sua casa"}</span></span>
        </Link>
        <nav className="space-y-1 mt-6 overflow-y-auto">
          {LINKS.map(([label, href, icon]) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition ${path === href ? "bg-watermelon text-white font-semibold shadow-[0_6px_16px_rgba(255,56,92,0.35)]" : "text-gray-600 hover:bg-gray-100"}`}>
              <span className="text-base leading-none">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto px-2 pt-6 text-[11px] leading-relaxed text-gray-400">Feito para a sua casa,<br />em período de teste.</p>
        <button onClick={signOut} className="mt-3 mx-2 flex items-center gap-2 rounded-full px-4 py-2 text-sm text-gray-500 transition hover:bg-gray-100">🚪 Sair da conta</button>
      </aside>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3">
        <nav className="flex items-center justify-around rounded-full border border-black/[0.04] bg-white/95 backdrop-blur px-2 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          {MOBILE_MAIN.map(([label, href, icon]) => (
            <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 rounded-full px-4 py-1 text-[11px] font-medium transition ${path === href ? "text-watermelon" : "text-gray-500"}`}>
              <span className="text-xl leading-none">{icon}</span>{label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
