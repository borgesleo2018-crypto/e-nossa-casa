'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtBRL } from "@/lib/utils";
// Assistente LOCAL da casa: responde com os dados carregados do Supabase,
// por regras de palavras-chave. Não depende do Muse nem de nenhuma API externa.
// Para respostas em linguagem natural com IA, conecte um provedor de LLM em
// app/api/muse/route.ts (ver README) — a UI já está pronta para isso.
type Msg = { from: "user" | "muse"; text: string };
const SUGGESTIONS = ["Quantos pontos eu tenho?", "O que falta comprar?", "Quanto gastamos este mês?", "Quais tarefas estão pendentes?", "Quem está no topo do ranking?", "Tem algum evento próximo?"];
export default function MuseTab() {
  const { userId, home, members } = useHouse();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "muse", text: "Olá! Sou o Muse, assistente da sua casa. Pergunte sobre pontos, tarefas, compras, despesas, pets ou eventos — eu respondo com os dados reais da casa." }]);
  const [q, setQ] = useState(""); const [data, setData] = useState<any>(null);
  useEffect(() => { if (!home) return; (async () => {
    const [tasks, shop, exp, ev, pets, rew, posts] = await Promise.all([
      supabase.from("tasks").select("*").eq("home_id", home!.id),
      supabase.from("shopping_items").select("*").eq("home_id", home!.id).eq("bought", false),
      supabase.from("expenses").select("*").eq("home_id", home!.id),
      supabase.from("calendar_events").select("*").eq("home_id", home!.id).gte("starts_at", new Date().toISOString()).order("starts_at").limit(3),
      supabase.from("pets").select("*").eq("home_id", home!.id),
      supabase.from("rewards").select("*").eq("home_id", home!.id).order("cost"),
      supabase.from("feed_posts").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }).limit(3),
    ]);
    setData({ tasks: tasks.data ?? [], shop: shop.data ?? [], exp: exp.data ?? [], ev: ev.data ?? [], pets: pets.data ?? [], rew: rew.data ?? [], posts: posts.data ?? [] });
  })(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  function answer(question: string): string {
    const s = question.toLowerCase();
    const me = members.find((m) => m.user_id === userId);
    const top = [...members].sort((a, b) => b.points - a.points)[0];
    if (!data) return "Ainda estou carregando os dados da casa, tente de novo em instantes.";
    if (s.includes("pont")) return `Você tem ${me?.points ?? 0} pontos. No topo do ranking está ${top?.profile?.full_name ?? "ninguém ainda"} com ${top?.points ?? 0} pontos.`;
    if (s.includes("comprar") || s.includes("falta")) return data.shop.length ? `Falta comprar: ${data.shop.map((x: any) => x.name).join(", ")}.` : "Nada pendente na lista de compras. 🎉";
    if (s.includes("gast") || s.includes("despes")) { const m = new Date().toISOString().slice(0, 7); const v = data.exp.filter((x: any) => x.paid_at.startsWith(m)).reduce((a: number, x: any) => a + Number(x.amount), 0); return `Neste mês a casa gastou ${fmtBRL(v)} em ${data.exp.filter((x: any) => x.paid_at.startsWith(m)).length} despesa(s).`; }
    if (s.includes("tarefa")) return data.tasks.length ? `Tarefas cadastradas: ${data.tasks.map((t: any) => `${t.title} (${t.points} pts)`).join("; ")}.` : "Nenhuma tarefa cadastrada.";
    if (s.includes("ranking") || s.includes("topo")) return `Topo do ranking: ${top?.profile?.full_name ?? "—"} com ${top?.points ?? 0} pontos.`;
    if (s.includes("evento") || s.includes("agenda")) return data.ev.length ? `Próximos eventos: ${data.ev.map((e: any) => `${e.title} em ${new Date(e.starts_at).toLocaleDateString("pt-BR")}`).join("; ")}.` : "Nenhum evento próximo.";
    if (s.includes("pet")) return data.pets.length ? `Pets da casa: ${data.pets.map((p: any) => p.name).join(", ")}.` : "Nenhum pet cadastrado.";
    if (s.includes("recompensa") || s.includes("loja")) return data.rew.length ? `Na loja: ${data.rew.map((r: any) => `${r.title} (${r.cost} pts)`).join("; ")}.` : "Nenhuma recompensa cadastrada.";
    if (s.includes("feed")) return data.posts.length ? `Últimos posts do feed: ${data.posts.map((p: any) => p.text ?? "foto").join(" | ")}` : "O feed ainda está vazio.";
    return "Posso ajudar com pontos, tarefas pendentes, lista de compras, despesas do mês, ranking, pets, eventos e recompensas. Tente uma das sugestões abaixo.";
  }
  function ask(question: string) { if (!question.trim()) return; setMsgs((m) => [...m, { from: "user", text: question }, { from: "muse", text: answer(question) }]); setQ(""); }
  return (<main><PageHeader title="Muse ✦" sub="Assistente pessoal da casa — responde com os dados reais do Supabase." />
    <Card><div className="space-y-3 max-h-[55vh] overflow-y-auto mb-3">
      {msgs.map((m, i) => (<div key={i} className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.from === "user" ? "bg-watermelon text-white ml-auto" : "bg-gray-100"}`}>{m.text}</div>))}
    </div>
    <div className="flex flex-wrap gap-2 mb-3">{SUGGESTIONS.map((s) => (<button key={s} onClick={() => ask(s)} className="rounded-full bg-watermelon-soft text-watermelon px-3 py-1 text-xs">{s}</button>))}</div>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}><input className={inputCls} placeholder="Pergunte algo sobre a casa..." value={q} onChange={(e) => setQ(e.target.value)} /><button className={btnPrimary}>Enviar</button></form>
    <p className="text-xs text-muted mt-3">Versão local por regras. Para IA generativa, veja o README (app/api/muse).</p></Card></main>);
}
