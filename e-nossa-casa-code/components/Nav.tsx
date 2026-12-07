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
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-white p-4">
        <Link href="/dashboard" className="flex items-center gap-3 px-2 py-2"><HouseLogo /><span className="font-bold text-lg">É Nossa Casa</span></Link>
        <p className="px-2 text-xs text-muted mb-3">{homeName ?? "Sua casa"}</p>
        <nav className="space-y-1 overflow-y-auto">
          {LINKS.map(([label, href, icon]) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${path === href ? "bg-watermelon-soft text-watermelon font-semibold" : "hover:bg-gray-50"}`}>
              <span>{icon}</span>{label}
            </Link>
          ))}
        </nav>
      </aside>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex overflow-x-auto gap-1 border-t bg-white px-2 py-2">
        {LINKS.map(([label, href, icon]) => (
          <Link key={href} href={href} className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${path === href ? "bg-watermelon text-white" : "bg-gray-100"}`}>{icon} {label}</Link>
        ))}
      </nav>
    </>
  );
}
