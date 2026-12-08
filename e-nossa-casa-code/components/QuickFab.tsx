"use client";
import Link from "next/link";
import { useState } from "react";

// Botão flutuante "+" para criar coisas rápido, sem precisar procurar a aba:
// tarefa, despesa, item de compras, post no feed ou evento na agenda.
const ACTIONS = [
  { label: "Nova tarefa", href: "/tarefas", icon: "✅", desc: "Criar uma tarefa da casa" },
  { label: "Nova despesa", href: "/despesas", icon: "💰", desc: "Registrar um gasto" },
  { label: "Item de compras", href: "/compras", icon: "🛒", desc: "Adicionar à lista de compras" },
  { label: "Post no feed", href: "/feed", icon: "📷", desc: "Publicar foto ou novidade" },
  { label: "Novo evento", href: "/calendario", icon: "📅", desc: "Marcar na agenda" },
];

export default function QuickFab() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-24 md:bottom-8 right-4 md:right-8 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="rounded-3xl border border-black/[0.04] bg-white/95 backdrop-blur p-2 shadow-[0_8px_30px_rgba(0,0,0,0.14)] w-64">
          {ACTIONS.map((a) => (
            <Link key={a.href} href={a.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-gray-50">
              <span className="w-9 h-9 shrink-0 rounded-full bg-watermelon-soft flex items-center justify-center">{a.icon}</span>
              <span><span className="block font-medium text-sm">{a.label}</span><span className="block text-xs text-muted">{a.desc}</span></span>
            </Link>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Fechar ações rápidas" : "Criar algo novo"}
        className="w-14 h-14 rounded-full bg-watermelon text-white text-3xl leading-none shadow-[0_8px_24px_rgba(255,56,92,0.45)] transition active:scale-95 flex items-center justify-center"
      >
        {open ? "×" : "+"}
      </button>
    </div>
  );
}
