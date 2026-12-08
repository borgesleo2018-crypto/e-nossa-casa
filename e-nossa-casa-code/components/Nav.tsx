"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import HouseLogo from "./HouseLogo";
const LINKS = [
  ["Dashboard", "/dashboard", "🏠"], ["Moradores", "/moradores", "👥"], ["Tarefas", "/tarefas", "✅"],
  ["Ranking", "/ranking", "🏆"], ["Loja", "/loja", "🎁"], ["Compras", "/compras", "🛒"],
  ["Desejos", "/desejos", "💭"], ["Pets", "/pets", "🐾"], ["Despesas", "/despesas", "💰"],
  ["Agenda", "/calendario", "📅"], ["Mural", "/mural", "📌"], ["Feed", "/feed", "📰"],
  ["Chat", "/chat", "💬"], ["Alertas", "/notificacoes", "🔔"], ["Muse", "/muse", "✦"],
];
export default function Nav({ homeName }: { homeName?: string }) {
  const path = usePathname();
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
      </aside>
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-40 flex overflow-x-auto gap-1 rounded-full border border-black/[0.04] bg-white/90 backdrop-blur px-2 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
        {LINKS.map(([label, href, icon]) => (
          <Link key={href} href={href} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${path === href ? "bg-watermelon text-white" : "text-gray-600"}`}>{icon} {label}</Link>
        ))}
      </nav>
    </>
  );
}
