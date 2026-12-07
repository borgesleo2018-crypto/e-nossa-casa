'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary, btnGhost } from "@/components/ui";
import { fmtDate } from "@/lib/utils";
import type { Pet } from "@/lib/types";
export default function Pets() {
  const toast = useToast(); const { home } = useHouse();
  const [pets, setPets] = useState<Pet[]>([]); const [name, setName] = useState(""); const [species, setSpecies] = useState("Cachorro");
  const [selected, setSelected] = useState<Pet | null>(null); const [records, setRecords] = useState<any[]>([]); const [reminders, setReminders] = useState<any[]>([]);
  const [care, setCare] = useState("Banho"); const [remTitle, setRemTitle] = useState(""); const [remAt, setRemAt] = useState("");
  const load = async () => { if (!home) return; const { data } = await supabase.from("pets").select("*").eq("home_id", home!.id).order("created_at"); setPets((data as Pet[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  useEffect(() => { if (!selected || !home) return;
    supabase.from("pet_care_records").select("*").eq("pet_id", selected.id).order("done_at", { ascending: false }).then(({ data }) => setRecords(data ?? []));
    supabase.from("pet_reminders").select("*").eq("pet_id", selected.id).order("remind_at").then(({ data }) => setReminders(data ?? []));
  }, [selected, home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!name.trim()) return toast("Informe o nome do pet.", "error");
    const { error } = await supabase.from("pets").insert({ home_id: home!.id, name: name.trim(), species });
    if (error) return toast(error.message, "error"); toast("Pet adicionado! 🐾"); setName(""); load(); }
  return (<main><PageHeader title="Pets" sub="Histórico de cuidados e lembretes de cada pet da casa." />
    <Card><form onSubmit={add} className="flex gap-2"><input className={inputCls + " flex-1"} placeholder="Nome do pet" value={name} onChange={(e) => setName(e.target.value)} />
      <select className={inputCls + " w-36"} value={species} onChange={(e) => setSpecies(e.target.value)}><option>Cachorro</option><option>Gato</option><option>Pássaro</option><option>Outro</option></select>
      <button className={btnPrimary}>Adicionar pet</button></form></Card>
    <div className="grid md:grid-cols-2 gap-4 mt-4">
      <div className="space-y-2">{pets.map((p) => (<Card key={p.id}><button className="text-left w-full" onClick={() => setSelected(p)}><b>🐾 {p.name}</b> <span className="text-sm text-muted">— {p.species}</span></button></Card>))}
        {pets.length === 0 && <Card><p className="text-sm text-muted">Nenhum pet cadastrado.</p></Card>}</div>
      <Card>{!selected ? <p className="text-sm text-muted">Selecione um pet para ver o histórico e os lembretes.</p> : (<div>
        <h2 className="font-semibold mb-2">{selected.name} — histórico</h2>
        <form className="flex gap-2 mb-3" onSubmit={async (e) => { e.preventDefault(); const { error } = await supabase.from("pet_care_records").insert({ pet_id: selected.id, home_id: home!.id, type: care }); if (error) return toast(error.message, "error"); toast("Cuidado registrado!"); setSelected({ ...selected }); }}>
          <select className={inputCls} value={care} onChange={(e) => setCare(e.target.value)}><option>Banho</option><option>Vacina</option><option>Veterinário</option><option>Remédio</option><option>Passeio</option></select>
          <button className={btnPrimary}>Registrar</button></form>
        {records.map((r) => (<p key={r.id} className="text-sm py-1 border-b last:border-0">{r.type} — {fmtDate(r.done_at)}</p>))}
        <h3 className="font-semibold mt-4 mb-2">Lembretes</h3>
        <form className="flex gap-2 mb-2" onSubmit={async (e) => { e.preventDefault(); if (!remTitle.trim() || !remAt) return toast("Informe o lembrete e a data/hora.", "error"); const { error } = await supabase.from("pet_reminders").insert({ pet_id: selected.id, home_id: home!.id, title: remTitle.trim(), remind_at: remAt }); if (error) return toast(error.message, "error"); toast("Lembrete criado!"); setRemTitle(""); setSelected({ ...selected }); }}>
          <input className={inputCls + " flex-1"} placeholder="Ex.: Vacina anual" value={remTitle} onChange={(e) => setRemTitle(e.target.value)} />
          <input className={inputCls} type="datetime-local" value={remAt} onChange={(e) => setRemAt(e.target.value)} />
          <button className={btnPrimary}>Criar</button></form>
        {reminders.map((r) => (<p key={r.id} className="text-sm py-1 border-b last:border-0">{r.done ? "✅" : "⏰"} {r.title} — {new Date(r.remind_at).toLocaleString("pt-BR")}</p>))}
      </div>)}</Card>
    </div></main>);
}
