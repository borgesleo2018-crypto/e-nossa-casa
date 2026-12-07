'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import type { CalendarEvent } from "@/lib/types";
export default function Calendario() {
  const toast = useToast(); const { userId, home } = useHouse();
  const [events, setEvents] = useState<CalendarEvent[]>([]); const [title, setTitle] = useState(""); const [starts, setStarts] = useState("");
  const load = async () => { if (!home) return; const { data } = await supabase.from("calendar_events").select("*").eq("home_id", home!.id).order("starts_at"); setEvents((data as CalendarEvent[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!title.trim() || !starts) return toast("Informe título e data/hora.", "error");
    const { error } = await supabase.from("calendar_events").insert({ home_id: home!.id, title: title.trim(), starts_at: starts, created_by: userId });
    if (error) return toast(error.message, "error"); toast("Evento criado!"); setTitle(""); setStarts(""); load(); }
  return (<main><PageHeader title="Agenda" sub="Eventos da casa em ordem cronológica." />
    <Card><form onSubmit={add} className="flex flex-wrap gap-2"><input className={inputCls + " flex-1 min-w-[180px]"} placeholder="Ex.: Aniversário da Ana" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={inputCls} type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} /><button className={btnPrimary}>Criar evento</button></form></Card>
    <div className="grid gap-2 mt-4">{events.map((ev) => (<Card key={ev.id}><b>{ev.title}</b><p className="text-sm text-muted">{new Date(ev.starts_at).toLocaleString("pt-BR")}{ev.description ? ` — ${ev.description}` : ""}</p></Card>))}
      {events.length === 0 && <Card><p className="text-sm text-muted">Nenhum evento.</p></Card>}</div></main>);
}
