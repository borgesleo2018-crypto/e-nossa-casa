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
  const [myName, setMyName] = useState("");
  const [leaving, setLeaving] = useState(false);
  const loadInvites = async () => { if (!home) return; const { data } = await supabase.from("invitations").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }); setInvites((data as Invitation[]) ?? []); };
  useEffect(() => { loadInvites(); }, [home]);
  // Se a pessoa abriu o link de convite (…/moradores?code=XXXXXX), o código
  // já vem preenchido no campo "Entrar com código".
  useEffect(() => {
    try {
      const c = new URLSearchParams(window.location.search).get("code");
      if (c) setCode(c.trim().toUpperCase());
    } catch {}
  }, []);
  // Hooks sempre no topo, antes do retorno de "sem casa": se useState/useEffect
  // ficarem depois do `if (!home) return`, o React quebra a página com
  // "client-side exception" quando a casa carrega.
  const myFullName = members.find((m) => m.user_id === userId)?.profile?.full_name;
  useEffect(() => { if (myFullName) setMyName(myFullName); }, [myFullName]);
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
    const clean = code.trim().toUpperCase();
    if (!clean) return toast("Informe o código da casa.", "error");
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return toast("Sua sessão expirou. Entre novamente.", "error");
    const res = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ code: clean }) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) return toast(out.error ?? "Código inválido ou já usado.", "error");
    toast("Você entrou na casa!"); setCode(""); reload();
  }
  async function generateHouseCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const newCode = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    const { error } = await supabase.from("homes").update({ invite_code: newCode }).eq("id", home!.id);
    if (error) return toast(error.message, "error");
    toast("Código da casa criado: " + newCode); reload();
  }
  async function saveMyName(e: React.FormEvent) {
    e.preventDefault();
    if (!myName.trim()) return toast("Informe seu nome.", "error");
    const { error } = await supabase.from("profiles").upsert({ id: userId, full_name: myName.trim() });
    if (error) return toast(error.message, "error");
    toast("Nome salvo!"); reload();
  }
  function shareHouseCode() {
    const link = `https://e-nossa-casa-u7hw.vercel.app/moradores?code=${home!.invite_code}`;
    const text = `Entra na minha casa no É Nossa Casa! É só abrir o link e entrar com o código ${home!.invite_code}: ${link}`;
    if (navigator.share) navigator.share({ title: "É Nossa Casa", text }).catch(() => {});
    else { navigator.clipboard.writeText(text); toast("Convite copiado! Cola no WhatsApp."); }
  }
  async function leaveHouse() {
    if (!confirm("Tem certeza que quer sair desta casa? Você vai poder criar outra casa ou entrar em outra com código.")) return;
    setLeaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { toast("Sua sessão expirou. Entre novamente.", "error"); setLeaving(false); return; }
    const res = await fetch("/api/leave", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` } });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) { toast(out.error ?? "Erro ao sair da casa.", "error"); setLeaving(false); return; }
    toast("Você saiu da casa."); reload();
    window.location.href = "/dashboard";
  }
  async function adjustPoints(memberId: string, delta: number) {
    if (role !== "admin") return toast("Só o administrador pode ajustar pontos.", "error");
    const m = members.find((x) => x.id === memberId); if (!m) return;
    const { error } = await supabase.from("home_members").update({ points: Math.max(0, m.points + delta) }).eq("id", memberId);
    if (error) return toast(error.message, "error");
    await supabase.from("points_transactions").insert({ home_id: home!.id, user_id: m.user_id, amount: delta, reason: "Ajuste manual do administrador" });
    toast("Pontos ajustados."); reload();
  }
  async function expelMember(memberId: string, memberName: string) {
    if (role !== "admin") return toast("Só o administrador pode expulsar moradores.", "error");
    if (!confirm(`Tem certeza que quer expulsar ${memberName} da casa?`)) return;
    const { error } = await supabase.from("home_members").delete().eq("id", memberId);
    if (error) return toast(error.message, "error");
    toast(`${memberName} foi expulso(a) da casa.`); reload();
  }
  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file || !userId) return;
    if (file.size > 5 * 1024 * 1024) return toast("A foto precisa ter no máximo 5 MB.", "error");
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `avatars/${userId}/${Date.now()}.${ext}`;
    const { error: upError } = await supabase.storage.from("feed-photos").upload(path, file, { upsert: true });
    if (upError) return toast(upError.message, "error");
    const { data } = supabase.storage.from("feed-photos").getPublicUrl(path);
    const { error } = await supabase.from("profiles").upsert({ id: userId, avatar_url: data.publicUrl });
    if (error) return toast(error.message, "error");
    toast("Foto atualizada!"); reload();
  }
  async function deleteMyAccount() {
    if (!confirm("Tem certeza? Isso apaga sua conta e todos os seus dados do É Nossa Casa. Essa ação não pode ser desfeita.")) return;
    if (!confirm("Confirma mesmo? Sua conta será apagada para sempre.")) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return toast("Sua sessão expirou. Entre novamente.", "error");
    const res = await fetch("/api/delete-account", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) return toast(out.error ?? "Erro ao excluir a conta.", "error");
    await supabase.auth.signOut();
    window.location.href = "/";
  }
  return (<main>
    <PageHeader title="Moradores" sub={`${home!.name} — ${members.length} morador(es). Papéis: admin gerencia a casa; morador participa.`} />
    <Card><h2 className="font-semibold mb-2">👤 Seu nome e foto</h2>
      <p className="text-sm text-muted">É esse nome e essa foto que aparecem em Moradores e no Ranking. Se está aparecendo só “Morador”, digita seu nome aqui e salva.</p>
      <form onSubmit={saveMyName} className="flex gap-2 mt-3"><input className={inputCls} placeholder="Seu nome — ex.: Leonardo Borges" value={myName} onChange={(e) => setMyName(e.target.value)} /><button className={btnPrimary}>Salvar nome</button></form>
      <label className="inline-flex items-center gap-2 mt-3 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium cursor-pointer hover:bg-gray-50">📷 Trocar foto de perfil<input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} /></label>
    </Card>
    <Card><h2 className="font-semibold mb-2">🏠 Código da casa</h2>
      {home!.invite_code ? (<>
        <p className="text-3xl font-bold tracking-widest text-watermelon">{home!.invite_code}</p>
        <p className="text-sm text-muted mt-1">Manda esse código para quem você quiser convidar. A pessoa cria a conta, entra em Moradores → Entrar com código e digita esse código.</p>
        <div className="flex gap-2 mt-3"><button className={btnPrimary} onClick={() => { navigator.clipboard.writeText(home!.invite_code!); toast("Código copiado!"); }}>Copiar código</button><button className={btnGhost} onClick={shareHouseCode}>Compartilhar</button></div>
      </>) : role === "admin" ? (<>
        <p className="text-sm text-muted">Sua casa ainda não tem código. Gera um para convidar pessoas.</p>
        <button className={btnPrimary + " mt-3"} onClick={generateHouseCode}>Gerar código da casa</button>
      </>) : (<p className="text-sm text-muted">O administrador ainda não gerou o código da casa.</p>)}
    </Card>
    <div className="grid md:grid-cols-2 gap-4 mt-4">
      <Card><h2 className="font-semibold mb-3">Moradores</h2>
        {members.map((m) => (<div key={m.id} className="flex items-center justify-between py-2 border-b last:border-0">
          <div className="flex items-center gap-3">
            {m.profile?.avatar_url ? <img src={m.profile.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" /> : <span className="w-10 h-10 rounded-full bg-watermelon-soft text-watermelon flex items-center justify-center font-bold">{(m.profile?.full_name ?? "M")[0]}</span>}
            <div><b>{m.profile?.full_name ?? "Morador"}</b> <span className="text-xs bg-watermelon-soft text-watermelon rounded-full px-2 py-0.5">{m.role}</span>
            <p className="text-xs text-muted">{m.points} pts — {medalFor(m.points)}</p></div>
          </div>
          {role === "admin" && <div className="flex gap-1"><button className={btnGhost} onClick={() => adjustPoints(m.id, 10)}>+10</button><button className={btnGhost} onClick={() => adjustPoints(m.id, -10)}>−10</button>{m.user_id !== userId && <button className="rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50" onClick={() => expelMember(m.id, m.profile?.full_name ?? "Morador")}>Expulsar</button>}</div>}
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
          <form onSubmit={join} className="flex gap-2"><input className={inputCls} placeholder="Código do convite" value={code} onChange={(e) => setCode(e.target.value)} /><button className={btnPrimary}>Entrar</button></form>
          <p className="text-xs text-muted mt-2">Se você já tem uma casa, saia dela primeiro para entrar em outra.</p>
          <button className={btnGhost + " mt-3"} disabled={leaving} onClick={leaveHouse}>Sair desta casa</button></Card>
      </div>
      <Card className="mt-4"><h2 className="font-semibold mb-2">⚙️ Sua conta</h2>
        <p className="text-sm text-muted">Leia nossa <a className="text-watermelon underline" href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>. Se quiser apagar sua conta e todos os seus dados, use o botão abaixo — a ação não pode ser desfeita.</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button className={btnGhost} onClick={async () => { await supabase.auth.signOut(); window.location.href = "/auth"; }}>🚪 Sair da conta</button>
          <button className="rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50" onClick={deleteMyAccount}>Excluir minha conta</button>
        </div>
      </Card>
    </div>
  </main>);
}
