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
// No celular só 5 abas principais + "Mais": 15 botões rolando na horizontal
// deixava a tela poluída. O resto fica no menu "Mais".
const MOBILE_MAIN = [LINKS[0], LINKS[2], LINKS[11], LINKS[1], LINKS[3]];
const MOBILE_MORE = LINKS.filter((l) => !MOBILE_MAIN.includes(l));
export default function Nav({ homeName }: { homeName?: string }) {
  const path = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MOBILE_MORE.some(([, href]) => path === href);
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
        {moreOpen && (
          <div className="mb-2 rounded-3xl border border-black/[0.04] bg-white/95 backdrop-blur p-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] grid grid-cols-2 gap-1">
            {MOBILE_MORE.map(([label, href, icon]) => (
              <Link key={href} href={href} onClick={() => setMoreOpen(false)} className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm ${path === href ? "bg-watermelon text-white font-semibold" : "text-gray-700 hover:bg-gray-100"}`}>
                <span>{icon}</span>{label}
              </Link>
            ))}
            <button onClick={signOut} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"><span>🚪</span>Sair da conta</button>
          </div>
        )}
        <nav className="flex items-center justify-between rounded-full border border-black/[0.04] bg-white/95 backdrop-blur px-2 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          {MOBILE_MAIN.map(([label, href, icon]) => (
            <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-medium transition ${path === href ? "text-watermelon" : "text-gray-500"}`}>
              <span className="text-lg leading-none">{icon}</span>{label}
            </Link>
          ))}
          <button onClick={() => setMoreOpen((v) => !v)} className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-medium transition ${moreActive || moreOpen ? "text-watermelon" : "text-gray-500"}`}>
            <span className="text-lg leading-none">⋯</span>Mais
          </button>
        </nav>
      </div>
    </>
  );
}
