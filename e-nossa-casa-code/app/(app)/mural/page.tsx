'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import type { Announcement } from "@/lib/types";
export default function Mural() {
  const toast = useToast(); const { userId, home } = useHouse();
  const [items, setItems] = useState<Announcement[]>([]); const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const load = async () => { if (!home) return; const { data } = await supabase.from("announcements").select("*").eq("home_id", home!.id).order("pinned", { ascending: false }).order("created_at", { ascending: false }); setItems((data as Announcement[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!title.trim() || !body.trim()) return toast("Informe título e texto do aviso.", "error");
    const { error } = await supabase.from("announcements").insert({ home_id: home!.id, title: title.trim(), body: body.trim(), created_by: userId });
    if (error) return toast(error.message, "error"); toast("Aviso publicado no mural!"); setTitle(""); setBody(""); load(); }
  return (<main><PageHeader title="Mural" sub="Avisos da casa — fixe os mais importantes." />
    <Card><form onSubmit={add} className="space-y-2"><input className={inputCls} placeholder="Título do aviso" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className={inputCls} rows={3} placeholder="Texto do aviso..." value={body} onChange={(e) => setBody(e.target.value)} />
      <button className={btnPrimary}>Publicar aviso</button></form></Card>
    <div className="grid gap-2 mt-4">{items.map((a) => (<Card key={a.id}><div className="flex justify-between"><b>📌 {a.title}</b>
      <button className="text-sm text-watermelon" onClick={async () => { await supabase.from("announcements").update({ pinned: !a.pinned }).eq("id", a.id); load(); }}>{a.pinned ? "Desafixar" : "Fixar"}</button></div>
      <p className="text-sm mt-1">{a.body}</p></Card>))}
      {items.length === 0 && <Card><p className="text-sm text-muted">Nenhum aviso.</p></Card>}</div></main>);
}
