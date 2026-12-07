'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import type { ShoppingItem } from "@/lib/types";
const CATS = ["Mercado", "Limpeza", "Higiene", "Pets", "Outros"];
export default function Compras() {
  const toast = useToast();
  const { userId, home } = useHouse();
  const [items, setItems] = useState<ShoppingItem[]>([]); const [name, setName] = useState(""); const [cat, setCat] = useState("Mercado"); const [filter, setFilter] = useState("Todas");
  const load = async () => { if (!home) return; const { data } = await supabase.from("shopping_items").select("*").eq("home_id", home!.id).order("bought").order("created_at", { ascending: false }); setItems((data as ShoppingItem[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!name.trim()) return toast("Informe o item.", "error");
    const { error } = await supabase.from("shopping_items").insert({ home_id: home!.id, name: name.trim(), category: cat, quantity: 1, added_by: userId });
    if (error) return toast(error.message, "error"); toast("Item adicionado!"); setName(""); load(); }
  async function toggle(it: ShoppingItem) { const { error } = await supabase.from("shopping_items").update({ bought: !it.bought }).eq("id", it.id); if (error) return toast(error.message, "error"); load(); }
  async function remove(id: string) { await supabase.from("shopping_items").delete().eq("id", id); load(); }
  const shown = filter === "Todas" ? items : items.filter((i) => i.category === filter);
  const pending = items.filter((i) => !i.bought).length;
  return (<main><PageHeader title="Lista de Compras" sub={`${pending} item(ns) pendente(s) — toque para marcar como comprado.`} />
    <Card><form onSubmit={add} className="flex gap-2"><input className={inputCls + " flex-1"} placeholder="Ex.: Arroz 5kg" value={name} onChange={(e) => setName(e.target.value)} />
      <select className={inputCls + " w-32"} value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      <button className={btnPrimary}>Adicionar</button></form>
      <div className="flex gap-2 mt-3 flex-wrap">{["Todas", ...CATS].map((c) => (<button key={c} onClick={() => setFilter(c)} className={`rounded-full px-3 py-1 text-xs ${filter === c ? "bg-watermelon text-white" : "bg-gray-100"}`}>{c}</button>))}</div></Card>
    <div className="grid gap-2 mt-4">{shown.map((it) => (<Card key={it.id}><div className="flex justify-between items-center">
      <button onClick={() => toggle(it)} className="text-left"><span className={it.bought ? "line-through text-muted" : ""}>{it.bought ? "✅ " : "⬜ "}{it.name}</span><span className="text-xs text-muted ml-2">{it.category}</span></button>
      <button className="text-muted text-sm" onClick={() => remove(it.id)}>Excluir</button></div></Card>))}
      {shown.length === 0 && <Card><p className="text-sm text-muted">Nada por aqui.</p></Card>}</div></main>);
}
