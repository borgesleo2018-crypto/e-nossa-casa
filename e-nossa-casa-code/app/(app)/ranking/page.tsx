'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { Card, PageHeader } from "@/components/ui";
import { medalFor } from "@/lib/utils";
export default function Ranking() {
  const { home, members } = useHouse();
  const [tx, setTx] = useState<any[]>([]);
  useEffect(() => { if (!home) return; supabase.from("points_transactions").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }).limit(20).then(({ data }) => setTx(data ?? [])); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  const sorted = [...members].sort((a, b) => b.points - a.points);
  return (<main><PageHeader title="Ranking" sub="Quem mais contribui com a casa — pódio, medalhas e extrato de pontos." />
    <div className="grid md:grid-cols-3 gap-3 mb-5">{sorted.slice(0, 3).map((m, i) => (
      <Card key={m.id} className={i === 0 ? "border-2 border-watermelon" : ""}><p className="text-3xl">{["🥇", "🥈", "🥉"][i]}</p><b>{m.profile?.full_name ?? "Morador"}</b><p className="text-sm text-muted">{m.points} pontos — {medalFor(m.points)}</p></Card>))}</div>
    <Card><h2 className="font-semibold mb-3">Classificação completa</h2>
      {sorted.map((m, i) => (<div key={m.id} className="flex justify-between py-2 border-b last:border-0"><span>{i + 1}. {m.profile?.full_name ?? "Morador"} ({m.role})</span><b>{m.points} pts</b></div>))}
    </Card>
    <Card className="mt-4"><h2 className="font-semibold mb-3">Extrato de pontos</h2>
      {tx.length === 0 ? <p className="text-sm text-muted">Sem movimentações ainda.</p> : tx.map((t) => (<div key={t.id} className="flex justify-between py-1 text-sm border-b last:border-0"><span>{t.reason}</span><b className={t.amount >= 0 ? "text-emerald-600" : "text-watermelon"}>{t.amount > 0 ? "+" : ""}{t.amount} pts</b></div>))}
    </Card></main>);
}
