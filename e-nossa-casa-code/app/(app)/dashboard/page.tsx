'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { useHouse, audit } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary, btnGhost } from "@/components/ui";
import { fmtBRL, medalFor } from "@/lib/utils";
export default function Dashboard() {
  const toast = useToast();
  const { userId, home, members, loading, reload } = useHouse();
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  async function joinWithCode(e: React.FormEvent) {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase();
    if (!clean) return toast("Informe o código da casa.", "error");
    setJoining(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { toast("Sua sessão expirou. Entre novamente.", "error"); setJoining(false); return; }
    const res = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ code: clean }) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) { toast(out.error ?? "Código inválido ou já usado.", "error"); setJoining(false); return; }
    toast("Você entrou na casa!"); setJoinCode(""); await reload();
    setJoining(false);
  }
  function copyHouseCode() {
    if (!home?.invite_code) return;
    navigator.clipboard.writeText(home.invite_code); toast("Código copiado!");
  }
  function shareHouseCode() {
    if (!home?.invite_code) return;
    const link = `https://e-nossa-casa-u7hw.vercel.app/moradores?code=${home.invite_code}`;
    const text = `Entra na minha casa no É Nossa Casa! É só abrir o link e entrar com o código ${home.invite_code}: ${link}`;
    if (navigator.share) navigator.share({ title: "É Nossa Casa", text }).catch(() => {});
    else { navigator.clipboard.writeText(text); toast("Convite copiado! Cola no WhatsApp."); }
  }
  const [tasks, setTasks] = useState<any[]>([]); const [expenses, setExpenses] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]); const [creating, setCreating] = useState(false);
  const [completions, setCompletions] = useState<any[]>([]);
  useEffect(() => { if (!home) return; (async () => {
    const firstDay = new Date(); firstDay.setDate(1); firstDay.setHours(0, 0, 0, 0);
    const [t, e, ev, c] = await Promise.all([
      supabase.from("tasks").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }).limit(5),
      supabase.from("expenses").select("*").eq("home_id", home!.id),
      supabase.from("calendar_events").select("*").eq("home_id", home!.id).gte("starts_at", new Date().toISOString()).order("starts_at").limit(5),
      // Tarefas concluídas do mês: contadas via points_transactions, porque
      // concluir uma tarefa agora apaga a tarefa — e apagar a tarefa apaga
      // também o registro em task_completions (chave estrangeira em cascata).
      // Os pontos ficam salvos em points_transactions, então a contagem
      // continua certa mesmo depois da tarefa sumir da lista.
      supabase.from("points_transactions").select("*").eq("home_id", home!.id).eq("reason", "Tarefa concluída").gte("created_at", firstDay.toISOString()),
    ]);
    setTasks(t.data ?? []); setExpenses(e.data ?? []); setEvents(ev.data ?? []); setCompletions(c.data ?? []);
  })(); }, [home]);
  const todayISO = new Date().toISOString().slice(0, 10);
  const completedToday = completions.filter((c) => (c.created_at ?? "").slice(0, 10) === todayISO).length;
  const myMember = members.find((m) => m.user_id === userId);
  const myName = myMember?.profile?.full_name ?? "";
  const todayTotal = tasks.length + completedToday;
  const todayPct = todayTotal ? Math.round((completedToday / todayTotal) * 100) : 0;
  const reminders = [
    ...tasks.filter((t) => t.due_date && t.due_date <= todayISO).map((t) => ({ kind: "Tarefa", text: t.title, href: "/tarefas", late: t.due_date < todayISO })),
    ...events.filter((ev) => (ev.starts_at ?? "").slice(0, 10) === todayISO).map((ev) => ({ kind: "Evento", text: ev.title, href: "/calendario", late: false })),
  ];
  const monthExpenses = expenses.filter((x) => (x.paid_at ?? "").startsWith(todayISO.slice(0, 7))).reduce((s, x) => s + Number(x.amount), 0);
  const monthTop = (() => {
    const counts = new Map<string, number>();
    completions.forEach((c) => counts.set(c.user_id, (counts.get(c.user_id) ?? 0) + 1));
    let best: [string, number] | null = null;
    counts.forEach((n, id) => { if (!best || n > best[1]) best = [id, n]; });
    if (!best) return null;
    const m = members.find((x) => x.user_id === best![0]);
    return { name: m?.profile?.full_name ?? "Morador", count: best![1] };
  })();
  const stepsDone = { invite: members.length > 1, task: tasks.length > 0, expense: expenses.length > 0 };
  const stepsTotal = Object.values(stepsDone).filter(Boolean).length;
  if (loading) return <p>Carregando...</p>;
  if (!home) return (<main><PageHeader title="Monte sua casa" sub="Você ainda não faz parte de uma casa. Crie a sua — você será o administrador." />
    <div className="space-y-4">
    <Card><form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!name.trim()) return toast("Dê um nome para a casa.", "error"); setCreating(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { toast("Sua sessão expirou. Entre novamente.", "error"); setCreating(false); return; }
      const res = await fetch("/api/homes", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ name: name.trim() }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.home) { toast(out.error ?? "Erro ao criar a casa.", "error"); setCreating(false); return; }
      // Só comemora depois de confirmar que a casa carregou de verdade.
      // Antes, o "Casa criada!" aparecia mesmo quando a casa não aparecia depois.
      const created = await reload();
      if (!created) { toast("A casa foi criada no servidor, mas não consegui carregá-la. Atualiza a página e tenta de novo.", "error"); setCreating(false); return; }
      toast("Casa criada! Bem-vindo(a) ao É Nossa Casa."); setCreating(false); }}>
      <input className={inputCls} placeholder="Nome da casa — ex.: Casa da Praia" value={name} onChange={(e) => setName(e.target.value)} />
      <button className={btnPrimary} disabled={creating}>Criar casa</button></form></Card>
    <Card><h2 className="font-semibold mb-2">🏠 Entrar numa casa com código</h2>
      <p className="text-sm text-muted mb-3">Recebeu um código de alguém? Digita aqui para entrar na casa dela, sem criar uma nova.</p>
      <form onSubmit={joinWithCode} className="flex gap-2"><input className={inputCls} placeholder="Código da casa — ex.: A1B2C3" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} /><button className={btnPrimary} disabled={joining}>Entrar</button></form></Card>
    </div>
    <p className="text-sm text-muted mt-3">Já foi convidado? Entre com o código em <Link className="text-watermelon" href="/moradores">Moradores → Entrar com código</Link>.</p></main>);
  const totalExp = expenses.reduce((s, x) => s + Number(x.amount), 0);
  const top = [...members].sort((a, b) => b.points - a.points).slice(0, 3);
  const stats: [string, string, string][] = [["Moradores", String(members.length), "👥"], ["Tarefas", String(tasks.length), "✅"], ["Despesas (total)", fmtBRL(totalExp), "💰"], ["Próximos eventos", String(events.length), "📅"]];
  const quickLinks = [
    { label: "Rotina", href: "/tarefas", icon: "\U0001F4CB", sub: tasks.length ? `${tasks.length} pendente(s)` : "Tudo em dia" },
    { label: "Compras", href: "/compras", icon: "\U0001F6D2", sub: "Lista da casa" },
    { label: "Despesas", href: "/despesas", icon: "\U0001F4B0", sub: monthExpenses ? `${fmtBRL(monthExpenses)} este m\u00EAs` : "Nada este m\u00EAs" },
    { label: "Feed", href: "/feed", icon: "\U0001F4F0", sub: "Fotos e novidades" },
    { label: "Moradores", href: "/moradores", icon: "\U0001F465", sub: `${members.length} morador(es)` },
    { label: "Agenda", href: "/calendario", icon: "\U0001F4C5", sub: events.length ? `${events.length} evento(s)` : "Sem eventos" },
  ];
  const nextStep = !stepsDone.invite ? { text: "Convide algu\u00E9m para a casa", href: "/moradores" } : !stepsDone.task ? { text: "Crie a primeira tarefa", href: "/tarefas" } : !stepsDone.expense ? { text: "Registre a primeira despesa", href: "/despesas" } : null;
  return (<main>
    <div className="flex items-center gap-3 mb-5">
      {myMember?.profile?.avatar_url ? <img src={myMember.profile.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover" /> : <span className="w-12 h-12 rounded-full bg-watermelon-soft text-watermelon flex items-center justify-center font-bold text-lg">{(myName || "M")[0]}</span>}
      <div><p className="text-sm text-muted">Ol\u00E1{myName ? `, ${myName.split(" ")[0]}` : ""} \U0001F44B</p><h1 className="text-xl md:text-2xl font-bold tracking-tight leading-tight">{home!.name} \U0001F3E0</h1></div>
    </div>
    <Card className="mb-6"><div className="flex justify-between text-sm mb-2"><span className="font-medium">Progresso de hoje</span><b>{completedToday} de {todayTotal} tarefas conclu\u00EDdas</b></div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-3 bg-watermelon rounded-full transition-all" style={{ width: `${todayPct}%` }} /></div>
      <p className="text-xs text-muted mt-2">{todayPct === 100 && todayTotal > 0 ? "Dia completo! \U0001F389" : todayPct > 0 ? "Bom ritmo \u2014 continua assim!" : "Nada conclu\u00EDdo ainda hoje. Que tal come\u00E7ar por uma tarefa?"}</p>
    </Card>
    <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-1 mb-2">Acesso r\u00E1pido</h2>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
      {quickLinks.map((q) => (
        <Link key={q.href} href={q.href} className="rounded-3xl border border-black/[0.04] bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.08)]">
          <span className="w-10 h-10 rounded-full bg-watermelon-soft flex items-center justify-center text-lg">{q.icon}</span>
          <span className="block font-semibold mt-2">{q.label}</span>
          <span className="block text-xs text-muted mt-0.5">{q.sub}</span>
        </Link>
      ))}
    </div>
    {home!.invite_code ? (
      <button onClick={copyHouseCode} className="w-full mb-6 rounded-full border border-black/[0.04] bg-white px-4 py-3 shadow-[0_2px_16px_rgba(0,0,0,0.04)] flex items-center justify-between text-sm">
        <span>\U0001F3E0 C\u00F3digo da casa: <b className="tracking-widest text-watermelon">{home!.invite_code}</b></span><span className="text-muted">Copiar</span>
      </button>
    ) : null}
    {nextStep && (
      <Link href={nextStep.href} className="block mb-6 rounded-full bg-watermelon-soft text-watermelon px-4 py-3 text-sm font-medium text-center">\U0001F44B Pr\u00F3ximo passo: {nextStep.text} \u2192</Link>
    )}
    {reminders.length > 0 && (
      <Card className="mb-6"><h2 className="font-semibold mb-2">\U0001F514 Lembretes de hoje</h2>
        {reminders.map((r, i) => (
          <Link key={i} href={r.href} className="flex justify-between py-1.5 border-b last:border-0 text-sm"><span>{r.kind === "Tarefa" ? "\u2705" : "\U0001F4C5"} {r.text}</span>{r.late && <span className="text-red-500 text-xs font-semibold">atrasada</span>}</Link>
        ))}
      </Card>
    )}
    <div className="grid md:grid-cols-2 gap-4">
      {top.length > 0 && top[0].points > 0 && (
        <Card><h2 className="font-semibold mb-3">\U0001F3C6 Ranking \u2014 top 3</h2>{top.map((m, i) => (
          <div key={m.id} className="flex justify-between py-2 border-b last:border-0"><span>{i + 1}. {m.profile?.full_name ?? "Morador"} \u2014 {medalFor(m.points)}</span><b>{m.points} pts</b></div>))}
          <Link href="/ranking" className="text-sm text-watermelon">Ver ranking completo \u2192</Link></Card>
      )}
      {events.length > 0 && (
        <Card><h2 className="font-semibold mb-3">\U0001F4C5 Pr\u00F3ximos eventos</h2>{events.map((ev) => (
          <div key={ev.id} className="py-2 border-b last:border-0"><b>{ev.title}</b><p className="text-xs text-muted">{new Date(ev.starts_at).toLocaleString("pt-BR")}</p></div>))}</Card>
      )}
      {tasks.length > 0 && (
        <Card><h2 className="font-semibold mb-3">\u2705 Tarefas recentes</h2>{tasks.slice(0, 3).map((t) => (
          <div key={t.id} className="flex justify-between py-2 border-b last:border-0"><span>{t.title}</span><span className="text-sm text-muted">{t.points} pts</span></div>))}
          <Link href="/tarefas" className="text-sm text-watermelon">Ver todas \u2192</Link></Card>
      )}
    </div>
  </main>);
}
