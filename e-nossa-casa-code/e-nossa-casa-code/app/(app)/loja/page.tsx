'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse, audit } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary, btnGhost } from "@/components/ui";
import type { Reward } from "@/lib/types";
export default function Loja() {
  const toast = useToast();
  const { userId, home, members, role, reload } = useHouse();
  const [rewards, setRewards] = useState<Reward[]>([]); const [title, setTitle] = useState(""); const [cost, setCost] = useState(100);
  const myPoints = members.find((m) => m.user_id === userId)?.points ?? 0;
  const load = async () => { if (!home) return; const { data } = await supabase.from("rewards").select("*").eq("home_id", home!.id).order("cost"); setRewards((data as Reward[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function create(e: React.FormEvent) { e.preventDefault(); if (role !== "admin") return toast("Só o administrador cria recompensas.", "error");
    if (!title.trim() || cost <= 0) return toast("Informe título e custo maior que zero.", "error");
    const { error } = await supabase.from("rewards").insert({ home_id: home!.id, title: title.trim(), cost }); if (error) return toast(error.message, "error"); toast("Recompensa criada!"); setTitle(""); load(); }
  async function redeem(r: Reward) {
    const { error } = await supabase.rpc("redeem_reward", { p_reward: r.id, p_user: userId });
    if (error) return toast(error.message, "error");
    toast(`Você resgatou "${r.title}"! 🎉`);
    await supabase.from("feed_posts").insert({ home_id: home!.id, user_id: userId, text: `🎁 Resgatou a recompensa "${r.title}"!` });
    await audit(home!.id, userId, "reward_redeemed", r.title); reload(); load();
  }
  return (<main><PageHeader title="Loja de Recompensas" sub={`Seus pontos: ${myPoints} pts. O resgate debita os pontos no banco (sem deixar saldo negativo).`} />
    {role === "admin" && <Card><form onSubmit={create} className="flex gap-2"><input className={inputCls + " flex-1"} placeholder="Nova recompensa — ex.: Noite de pizza" value={title} onChange={(e) => setTitle(e.target.value)} /><input className={inputCls + " w-24"} type="number" min={1} value={cost} onChange={(e) => setCost(Number(e.target.value))} /><button className={btnPrimary}>Criar</button></form></Card>}
    <div className="grid md:grid-cols-2 gap-3 mt-4">{rewards.map((r) => (<Card key={r.id}><div className="flex justify-between items-center">
      <div><span className="text-2xl">{r.icon ?? "🎁"}</span> <b>{r.title}</b><p className="text-sm text-muted">{r.description ?? ""}</p></div>
      <div className="text-right"><p className="font-bold text-watermelon">{r.cost} pts</p><button className={btnPrimary} disabled={myPoints < r.cost} onClick={() => redeem(r)}>{myPoints < r.cost ? "Pontos insuficientes" : "Resgatar"}</button></div>
    </div></Card>))}</div></main>);
}
