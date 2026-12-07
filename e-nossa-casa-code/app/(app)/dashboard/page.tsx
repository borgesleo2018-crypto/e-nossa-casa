'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { useHouse, audit } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtBRL, medalFor } from "@/lib/utils";
export default function Dashboard() {
  const toast = useToast();
  const { userId, home, members, loading, reload } = useHouse();
  const [name, setName] = useState("");
  const [tasks, setTasks] = useState<any[]>([]); const [expenses, setExpenses] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]); const [creating, setCreating] = useState(false);
  useEffect(() => { if (!home) return; (async () => {
    const [t, e, ev] = await Promise.all([
      supabase.from("tasks").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }).limit(5),
      supabase.from("expenses").select("*").eq("home_id", home!.id),
      supabase.from("calendar_events").select("*").eq("home_id", home!.id).gte("starts_at", new Date().toISOString()).order("starts_at").limit(5),
    ]);
    setTasks(t.data ?? []); setExpenses(e.data ?? []); setEvents(ev.data ?? []);
  })(); }, [home]);
  if (loading) return <p>Carregando...</p>;
  if (!home) return (<main><PageHeader title="Monte sua casa" sub="Você ainda não faz parte de uma casa. Crie a sua — você será o administrador." />
    <Card><form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!name.trim()) return toast("Dê um nome para a casa.", "error"); setCreating(true);
      const { data: h, error } = await supabase.from("homes").insert({ name: name.trim(), owner_id: userId }).select().single();
      if (error || !h) { toast(error?.message ?? "Erro ao criar a casa.", "error"); setCreating(false); return; }
      await supabase.from("home_members").insert({ home_id: h.id, user_id: userId, role: "admin", points: 0 });
      await supabase.from("rewards").insert([
        { home_id: h.id, title: "Noite de cinema", description: "Escolha o filme e a pipoca é por conta da casa", cost: 100, icon: "🎬" },
        { home_id: h.id, title: "Dia sem louça", description: "Um dia livre da louça", cost: 150, icon: "🍽️" },
        { home_id: h.id, title: "Escolher o jantar", description: "Escolha o jantar da sexta-feira", cost: 80, icon: "🍕" },
        { home_id: h.id, title: "Folga da faxina", description: "Pule uma tarefa da semana", cost: 200, icon: "🧹" },
      ]);
      await supabase.from("expense_categories").insert([
        { home_id: h.id, name: "Mercado", color: "#FF385C" }, { home_id: h.id, name: "Contas", color: "#6366F1" },
        { home_id: h.id, name: "Lazer", color: "#F59E0B" }, { home_id: h.id, name: "Pets", color: "#10B981" },
      ]);
      await audit(h.id, userId, "home_created", name.trim());
      toast("Casa criada! Bem-vindo(a) ao É Nossa Casa."); reload(); setCreating(false); }}>
      <input className={inputCls} placeholder="Nome da casa — ex.: Casa da Praia" value={name} onChange={(e) => setName(e.target.value)} />
      <button className={btnPrimary} disabled={creating}>Criar casa</button></form>
    <p className="text-sm text-muted mt-3">Já foi convidado? Entre com o código em <Link className="text-watermelon" href="/moradores">Moradores → Entrar com código</Link>.</p></Card></main>);
  const totalExp = expenses.reduce((s, x) => s + Number(x.amount), 0);
  const top = [...members].sort((a, b) => b.points - a.points).slice(0, 3);
  return (<main>
    <PageHeader title={`Olá, ${home!.name} 🏠`} sub="Resumo da casa — progresso, ranking e próximos compromissos." />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      {[["Moradores", members.length], ["Tarefas", tasks.length], ["Despesas (total)", fmtBRL(totalExp)], ["Próximos eventos", events.length]].map(([l, v]) => (
        <Card key={l as string}><p className="text-xs text-muted">{l}</p><p className="text-xl font-bold mt-1">{v}</p></Card>))}
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      <Card><h2 className="font-semibold mb-3">🏆 Ranking — top 3</h2>{top.length === 0 ? <p className="text-sm text-muted">Ninguém pontuou ainda.</p> : top.map((m, i) => (
        <div key={m.id} className="flex justify-between py-2 border-b last:border-0"><span>{i + 1}. {m.profile?.full_name ?? "Morador"} — {medalFor(m.points)}</span><b>{m.points} pts</b></div>))}
        <Link href="/ranking" className="text-sm text-watermelon">Ver ranking completo →</Link></Card>
      <Card><h2 className="font-semibold mb-3">📅 Próximos eventos</h2>{events.length === 0 ? <p className="text-sm text-muted">Nenhum evento próximo. <Link className="text-watermelon" href="/calendario">Criar um</Link>.</p> : events.map((ev) => (
        <div key={ev.id} className="py-2 border-b last:border-0"><b>{ev.title}</b><p className="text-xs text-muted">{new Date(ev.starts_at).toLocaleString("pt-BR")}</p></div>))}</Card>
      <Card><h2 className="font-semibold mb-3">✅ Tarefas recentes</h2>{tasks.length === 0 ? <p className="text-sm text-muted">Nenhuma tarefa. <Link className="text-watermelon" href="/tarefas">Criar tarefa</Link>.</p> : tasks.map((t) => (
        <div key={t.id} className="flex justify-between py-2 border-b last:border-0"><span>{t.title}</span><span className="text-sm text-muted">{t.points} pts</span></div>))}</Card>
      <Card><h2 className="font-semibold mb-3">Atalhos</h2><div className="flex flex-wrap gap-2">
        {[["Nova tarefa", "/tarefas"], ["Adicionar despesa", "/despesas"], ["Postar no feed", "/feed"], ["Abrir o chat", "/chat"], ["Perguntar ao Muse", "/muse"]].map(([l, h]) => (
          <Link key={h} href={h} className="rounded-full bg-watermelon-soft text-watermelon px-3 py-1.5 text-sm">{l}</Link>))}
      </div></Card>
    </div>
  </main>);
}
