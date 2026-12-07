'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse, audit, notify } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary, btnGhost } from "@/components/ui";
import { isValidEmail, uid, medalFor } from "@/lib/utils";
import type { Invitation } from "@/lib/types";
export default function Moradores() {
  const toast = useToast();
  const { userId, home, members, role, reload } = useHouse();
  const [email, setEmail] = useState(""); const [code, setCode] = useState("");
  const [invites, setInvites] = useState<Invitation[]>([]); const [sending, setSending] = useState(false);
  const loadInvites = async () => { if (!home) return; const { data } = await supabase.from("invitations").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }); setInvites((data as Invitation[]) ?? []); };
  useEffect(() => { loadInvites(); }, [home]);
  if (!home) return <p>Você ainda não tem casa. Crie uma em <a className="text-watermelon" href="/dashboard">Dashboard</a>.</p>;
  async function invite(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) return toast("Informe um e-mail válido.", "error");
    setSending(true);
    const newCode = uid();
    const { error } = await supabase.from("invitations").insert({ home_id: home!.id, email: email.trim(), code: newCode, role: "morador", invited_by: userId });
    if (error) { toast(error.message, "error"); setSending(false); return; }
    // Envio real via rota do servidor (Resend, se configurado). Sem provedor, abre mailto.
    try {
      const res = await fetch("/api/invite", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ homeId: home!.id, email: email.trim(), code: newCode, homeName: home!.name }) });
      const j = await res.json();
      if (j.dispatched) { toast("Convite enviado por e-mail!"); await supabase.from("invitations").update({ status: "email_sent" }).eq("code", newCode); }
      else if (j.mailto) { toast("E-mail não configurado no servidor — abrindo seu app de e-mail com o convite pronto."); window.location.href = j.mailto; }
      else toast("Convite criado, mas o envio falhou. Copie o código e envie manualmente.", "error");
    } catch { toast("Convite criado. Código: " + newCode + " — envie manualmente.", "error"); }
    await audit(home!.id, userId, "invite_created", email.trim());
    setEmail(""); loadInvites(); setSending(false);
  }
  async function join(e: React.FormEvent) {
    e.preventDefault();
    const { data: inv, error } = await supabase.from("invitations").select("*").eq("code", code.trim().toUpperCase()).eq("status", "pending").maybeSingle();
    if (error || !inv) return toast("Código inválido ou já usado.", "error");
    const { error: e2 } = await supabase.from("home_members").insert({ home_id: inv.home_id, user_id: userId, role: inv.role, points: 0 });
    if (e2) return toast(e2.message, "error");
    await supabase.from("invitations").update({ status: "accepted" }).eq("id", inv.id);
    toast("Você entrou na casa!"); reload();
  }
  async function adjustPoints(memberId: string, delta: number) {
    if (role !== "admin") return toast("Só o administrador pode ajustar pontos.", "error");
    const m = members.find((x) => x.id === memberId); if (!m) return;
    const { error } = await supabase.from("home_members").update({ points: Math.max(0, m.points + delta) }).eq("id", memberId);
    if (error) return toast(error.message, "error");
    await supabase.from("points_transactions").insert({ home_id: home!.id, user_id: m.user_id, amount: delta, reason: "Ajuste manual do administrador" });
    toast("Pontos ajustados."); reload();
  }
  return (<main>
    <PageHeader title="Moradores" sub={`${home!.name} — ${members.length} morador(es). Papéis: admin gerencia a casa; morador participa.`} />
    <div className="grid md:grid-cols-2 gap-4">
      <Card><h2 className="font-semibold mb-3">Moradores</h2>
        {members.map((m) => (<div key={m.id} className="flex items-center justify-between py-2 border-b last:border-0">
          <div><b>{m.profile?.full_name ?? "Morador"}</b> <span className="text-xs bg-watermelon-soft text-watermelon rounded-full px-2 py-0.5">{m.role}</span>
            <p className="text-xs text-muted">{m.points} pts — {medalFor(m.points)}</p></div>
          {role === "admin" && <div className="flex gap-1"><button className={btnGhost} onClick={() => adjustPoints(m.id, 10)}>+10</button><button className={btnGhost} onClick={() => adjustPoints(m.id, -10)}>−10</button></div>}
        </div>))}</Card>
      <div className="space-y-4">
        {role === "admin" && <Card><h2 className="font-semibold mb-2">Convidar por e-mail</h2>
          <form onSubmit={invite} className="flex gap-2"><input className={inputCls} placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} /><button className={btnPrimary} disabled={sending}>Convidar</button></form>
          <p className="text-xs text-muted mt-2">O convidado recebe o código por e-mail (se o envio estiver configurado) ou você pode copiar o código abaixo.</p>
          {invites.map((i) => (<div key={i.id} className="flex justify-between items-center py-2 border-b last:border-0 text-sm">
            <span>{i.email} — <b>{i.code}</b> <span className="text-muted">({i.status})</span></span>
            <span className="flex gap-2"><button className="text-watermelon" onClick={() => { navigator.clipboard.writeText(`Convite para ${home!.name}: código ${i.code}`); toast("Convite copiado!"); }}>Copiar</button>
            <button className="text-muted" onClick={async () => { await supabase.from("invitations").delete().eq("id", i.id); loadInvites(); toast("Convite excluído."); }}>Excluir</button></span>
          </div>))}</Card>}
        <Card><h2 className="font-semibold mb-2">Entrar com código</h2>
          <form onSubmit={join} className="flex gap-2"><input className={inputCls} placeholder="Código do convite" value={code} onChange={(e) => setCode(e.target.value)} /><button className={btnPrimary}>Entrar</button></form></Card>
      </div>
    </div>
  </main>);
}
