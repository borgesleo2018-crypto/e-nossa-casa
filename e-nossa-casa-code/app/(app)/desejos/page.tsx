'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtBRL } from "@/lib/utils";
import type { WishlistItem } from "@/lib/types";
export default function Desejos() {
  const toast = useToast(); const { userId, home } = useHouse();
  const [items, setItems] = useState<WishlistItem[]>([]); const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("media"); const [price, setPrice] = useState("");
  const load = async () => { if (!home) return; const { data } = await supabase.from("wishlist_items").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }); setItems((data as WishlistItem[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!title.trim()) return toast("Informe o desejo.", "error");
    const { error } = await supabase.from("wishlist_items").insert({ home_id: home!.id, title: title.trim(), priority, price: price ? Number(price) : null, created_by: userId });
    if (error) return toast(error.message, "error"); toast("Desejo adicionado!"); setTitle(""); setPrice(""); load(); }
  return (<main><PageHeader title="Lista de Desejos" sub="Aquilo que a casa quer comprar um dia — com prioridade e preço." />
    <Card><form onSubmit={add} className="flex flex-wrap gap-2">
      <input className={inputCls + " flex-1 min-w-[180px]"} placeholder="Ex.: Airfryer" value={title} onChange={(e) => setTitle(e.target.value)} />
      <select className={inputCls + " w-32"} value={priority} onChange={(e) => setPriority(e.target.value)}><option value="baixa">Baixa</option><option value="media">Média</option><option value="alta">Alta</option></select>
      <input className={inputCls + " w-28"} placeholder="Preço R$" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
      <button className={btnPrimary}>Adicionar</button></form></Card>
    <div className="grid gap-2 mt-4">{items.map((it) => (<Card key={it.id}><div className="flex justify-between items-center">
      <div><b>{it.title}</b> <span className={`text-xs rounded-full px-2 py-0.5 ${it.priority === "alta" ? "bg-watermelon-soft text-watermelon" : "bg-gray-100"}`}>{it.priority}</span>
      <p className="text-sm text-muted">{it.price ? fmtBRL(Number(it.price)) : "Sem preço"}</p></div>
      <button className="text-muted text-sm" onClick={async () => { await supabase.from("wishlist_items").delete().eq("id", it.id); load(); }}>Excluir</button></div></Card>))}
      {items.length === 0 && <Card><p className="text-sm text-muted">Nenhum desejo ainda.</p></Card>}</div></main>);
}
