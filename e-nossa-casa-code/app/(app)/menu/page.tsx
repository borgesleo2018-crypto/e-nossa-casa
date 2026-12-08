'use client';
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { Card, PageHeader } from "@/components/ui";

const GROUPS: { title: string; items: { label: string; href: string; icon: string; desc: string }[] }[] = [
  { title: "Casa", items: [
    { label: "Moradores", href: "/moradores", icon: "👥", desc: "Quem mora aqui, convites e código da casa" },
    { label: "Ranking", href: "/ranking", icon: "🏆", desc: "Pontos, medalhas e quem está na frente" },
  ]},
  { title: "Dia a dia", items: [
    { label: "Rotina", href: "/tarefas", icon: "📋", desc: "Tarefas, pontos e tudo da casa" },
    { label: "Agenda", href: "/calendario", icon: "📅", desc: "Compromissos e eventos" },
    { label: "Pets", href: "/pets", icon: "🐾", desc: "Cuidados e lembretes dos pets" },
  ]},
  { title: "Finanças e compras", items: [
    { label: "Despesas", href: "/despesas", icon: "💰", desc: "Gastos da casa e acerto de contas" },
    { label: "Loja", href: "/loja", icon: "🎁", desc: "Recompensas para trocar por pontos" },
    { label: "Compras", href: "/compras", icon: "🛒", desc: "Lista de compras da casa" },
    { label: "Desejos", href: "/desejos", icon: "💭", desc: "Lista de desejos" },
  ]},
  { title: "Social", items: [
    { label: "Feed", href: "/feed", icon: "📰", desc: "Novidades e fotos da casa" },
    { label: "Chat", href: "/chat", icon: "💬", desc: "Conversa da casa" },
    { label: "Mural", href: "/mural", icon: "📌", desc: "Avisos importantes" },
    { label: "Alertas", href: "/notificacoes", icon: "🔔", desc: "Notificações" },
  ]},
  { title: "Assistente", items: [
    { label: "Muse", href: "/muse", icon: "✦", desc: "Seu assistente pessoal da casa" },
  ]},
];

export default function MenuPage() {
  const { home } = useHouse();
  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/auth";
  }
  return (<main>
    <PageHeader title="Menu" sub={home ? `${home.name} — tudo do app, organizado.` : "Tudo do app, organizado."} />
    <div className="space-y-5">
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-1 mb-2">{g.title}</h2>
          <Card className="!p-2">
            {g.items.map((it) => (
              <Link key={it.href} href={it.href} className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-gray-50">
                <span className="w-10 h-10 shrink-0 rounded-full bg-watermelon-soft flex items-center justify-center text-lg">{it.icon}</span>
                <span className="min-w-0"><span className="block font-medium text-[15px]">{it.label}</span><span className="block text-xs text-muted truncate">{it.desc}</span></span>
                <span className="ml-auto text-gray-300">›</span>
              </Link>
            ))}
          </Card>
        </section>
      ))}
      <button onClick={signOut} className="w-full rounded-3xl border border-black/[0.04] bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)] flex items-center gap-3 text-left">
        <span className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-lg">🚪</span>
        <span><span className="block font-medium text-[15px]">Sair da conta</span><span className="block text-xs text-muted">Encerrar a sessão neste aparelho</span></span>
      </button>
    </div>
  </main>);
}
