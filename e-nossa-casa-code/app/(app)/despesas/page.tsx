'use client';
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtBRL, todayISO } from "@/lib/utils";
import type { Expense, ExpenseCategory } from "@/lib/types";
export default function Despesas() {
  const toast = useToast(); const { userId, home, members } = useHouse();
  const [expenses, setExpenses] = useState<Expense[]>([]); const [cats, setCats] = useState<ExpenseCategory[]>([]);
  const [title, setTitle] = useState(""); const [amount, setAmount] = useState(""); const [catId, setCatId] = useState("");
  const load = async () => { if (!home) return;
    const [e, c] = await Promise.all([supabase.from("expenses").select("*").eq("home_id", home!.id).order("paid_at", { ascending: false }), supabase.from("expense_categories").select("*").eq("home_id", home!.id)]);
    setExpenses((e.data as Expense[]) ?? []); setCats((c.data as ExpenseCategory[]) ?? []); if (c.data?.[0]) setCatId((v) => v || c.data[0].id); };
  useEffect(() => { load(); }, [home]);
  const total = useMemo(() => expenses.reduce((s, x) => s + Number(x.amount), 0), [expenses]);
  const monthTotal = useMemo(() => { const m = new Date().toISOString().slice(0, 7); return expenses.filter((x) => x.paid_at.startsWith(m)).reduce((s, x) => s + Number(x.amount), 0); }, [expenses]);
  const byCat = useMemo(() => { const map = new Map<string, number>(); expenses.forEach((x) => { const n = cats.find((c) => c.id === x.category_id)?.name ?? "Sem categoria"; map.set(n, (map.get(n) ?? 0) + Number(x.amount)); }); return [...map.entries()]; }, [expenses, cats]);
  // Acerto de contas: cada morador pagou X; a parte justa é o total / nº de moradores.
  // Quem pagou mais do que a parte tem a receber; quem pagou menos, tem a pagar.
  const settlement = useMemo(() => {
    if (members.length === 0) return [];
    const share = total / members.length;
    return members.map((m) => {
      const paid = expenses.filter((x) => x.paid_by === m.user_id).reduce((s, x) => s + Number(x.amount), 0);
      return { name: m.profile?.full_name ?? "Morador", paid, balance: paid - share };
    }).sort((a, b) => b.balance - a.balance);
  }, [expenses, members, total]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function add(e: React.FormEvent) { e.preventDefault(); if (!title.trim() || !amount || Number(amount) <= 0) return toast("Informe título e valor maior que zero.", "error");
    const { error } = await supabase.from("expenses").insert({ home_id: home!.id, title: title.trim(), amount: Number(amount), category_id: catId || null, paid_by: userId, paid_at: todayISO() });
    if (error) return toast(error.message, "error"); toast("Despesa registrada!"); setTitle(""); setAmount(""); load(); }
  return (<main><PageHeader title="Despesas" sub="Total, mês atual, por morador e por categoria." />
    <div className="grid grid-cols-3 gap-3 mb-4"><Card><p className="text-xs text-muted">Total</p><p className="font-bold text-lg">{fmtBRL(total)}</p></Card>
      <Card><p className="text-xs text-muted">Este mês</p><p className="font-bold text-lg">{fmtBRL(monthTotal)}</p></Card>
      <Card><p className="text-xs text-muted">Por morador</p><p className="font-bold text-lg">{members.length ? fmtBRL(total / members.length) : "—"}</p></Card></div>
    <Card><form onSubmit={add} className="flex flex-wrap gap-2">
      <input className={inputCls + " flex-1 min-w-[160px]"} placeholder="Ex.: Supermercado" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={inputCls + " w-28"} placeholder="R$ 0,00" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <select className={inputCls + " w-36"} value={catId} onChange={(e) => setCatId(e.target.value)}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <button className={btnPrimary}>Adicionar</button></form></Card>
    <div className="grid md:grid-cols-2 gap-4 mt-4">
      <Card><h2 className="font-semibold mb-2">⚖️ Acerto de contas</h2>
        <p className="text-xs text-muted mb-2">Cada morador paga sua parte: {members.length ? fmtBRL(total / members.length) : "—"} por pessoa.</p>
        {settlement.length === 0 ? <p className="text-sm text-muted">Sem despesas para acertar.</p> : settlement.map((s) => (
          <div key={s.name} className="flex justify-between py-2 border-b last:border-0 text-sm">
            <span>{s.name} <span className="text-muted">• pagou {fmtBRL(s.paid)}</span></span>
            <b className={s.balance >= 0 ? "text-green-600" : "text-red-500"}>{s.balance >= 0 ? `a receber ${fmtBRL(s.balance)}` : `a pagar ${fmtBRL(-s.balance)}`}</b>
          </div>
        ))}
      </Card>
      <Card><h2 className="font-semibold mb-2">Por categoria</h2>{byCat.length === 0 ? <p className="text-sm text-muted">Sem despesas.</p> : byCat.map(([n, v]) => (<div key={n} className="mb-2"><div className="flex justify-between text-sm"><span>{n}</span><b>{fmtBRL(v)}</b></div><div className="h-2 bg-gray-100 rounded"><div className="h-2 bg-watermelon rounded" style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div></div>))}</Card>
      <Card><h2 className="font-semibold mb-2">Últimas despesas</h2>{expenses.slice(0, 10).map((x) => (<div key={x.id} className="flex justify-between py-2 border-b last:border-0 text-sm"><span>{x.title} <span className="text-muted">• {x.paid_at} • pago por {members.find((m) => m.user_id === x.paid_by)?.profile?.full_name ?? "alguém"}</span></span><b>{fmtBRL(Number(x.amount))}</b></div>))}</Card>
    </div></main>);
}
