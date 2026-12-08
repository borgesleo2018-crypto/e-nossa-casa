'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse, audit, notify } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary, btnGhost } from "@/components/ui";
import type { Task } from "@/lib/types";
export default function Tarefas() {
  const toast = useToast();
  const { userId, home, role } = useHouse();
  const [tasks, setTasks] = useState<Task[]>([]); const [title, setTitle] = useState("");
  const [points, setPoints] = useState(10); const [freq, setFreq] = useState("semanal");
  const [query, setQuery] = useState("");
  const visibleTasks = tasks.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()));
  const load = async () => { if (!home) return; const { data } = await supabase.from("tasks").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }); setTasks((data as Task[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function create(e: React.FormEvent) { e.preventDefault(); if (!title.trim()) return toast("Dê um título à tarefa.", "error");
    const { error } = await supabase.from("tasks").insert({ home_id: home!.id, title: title.trim(), points, frequency: freq, created_by: userId });
    if (error) return toast(error.message, "error"); toast("Tarefa criada!"); setTitle(""); load(); }
  async function complete(t: Task) {
    const { data, error } = await supabase.rpc("complete_task", { p_task: t.id, p_user: userId });
    if (error) return toast(error.message, "error");
    // Concluir também apaga a tarefa da lista: os pontos já foram somados
    // pela função do banco (e ficam em points_transactions), então apagar
    // aqui não tira os pontos de ninguém.
    const { error: delError } = await supabase.from("tasks").delete().eq("id", t.id);
    if (delError) return toast(delError.message, "error");
    toast(`Tarefa concluída! +${data ?? t.points} pontos 🎉`);
    await notify(home!.id, userId, "Tarefa concluída", `${t.title} (+${t.points} pts)`);
    await supabase.from("feed_posts").insert({ home_id: home!.id, user_id: userId, text: `✅ Concluiu a tarefa "${t.title}" e ganhou ${t.points} pontos!` });
    load();
  }
  async function remove(id: string) { if (role !== "admin") return toast("Só o administrador pode excluir tarefas.", "error");
    const { error } = await supabase.from("tasks").delete().eq("id", id); if (error) return toast(error.message, "error"); toast("Tarefa excluída."); load(); }
  return (<main><PageHeader title="Tarefas recorrentes" sub="Concluir uma tarefa soma pontos automaticamente (via função do banco)." />
    <Card><form onSubmit={create} className="flex flex-wrap gap-2">
      <input className={inputCls + " flex-1 min-w-[200px]"} placeholder="Ex.: Lavar a louça" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={inputCls + " w-24"} type="number" min={1} value={points} onChange={(e) => setPoints(Number(e.target.value))} aria-label="Pontos" />
      <select className={inputCls + " w-36"} value={freq} onChange={(e) => setFreq(e.target.value)}><option value="diaria">Diária</option><option value="semanal">Semanal</option><option value="mensal">Mensal</option><option value="unica">Única</option></select>
      <button className={btnPrimary}>Criar tarefa</button></form></Card>
    <div className="grid gap-3 mt-4">
      <input className={inputCls} placeholder="🔍 Buscar tarefa..." value={query} onChange={(e) => setQuery(e.target.value)} />
      {tasks.length === 0 && <Card><div className="text-center py-6"><p className="text-4xl">✅</p><p className="font-semibold mt-2">Nenhuma tarefa ainda</p><p className="text-sm text-muted mt-1">Cria a primeira tarefa da casa no formulário acima — ela já vale pontos.</p></div></Card>}
      {tasks.length > 0 && visibleTasks.length === 0 && <Card><p className="text-sm text-muted text-center py-4">Nada com “{query}”. Tenta outro termo.</p></Card>}
      {visibleTasks.map((t) => (<Card key={t.id}><div className="flex justify-between items-center gap-3">
        <div><b>{t.title}</b><p className="text-xs text-muted">{t.frequency} • {t.points} pts {t.due_date ? `• até ${t.due_date}` : ""}</p></div>
        <div className="flex gap-2"><button className={btnPrimary} onClick={() => complete(t)}>Concluir ✓</button><button className={btnGhost} onClick={() => remove(t.id)}>Excluir</button></div>
      </div></Card>))}</div>
  </main>);
}
