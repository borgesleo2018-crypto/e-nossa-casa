'use client';
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { inputCls, btnPrimary } from "@/components/ui";
import HouseLogo from "@/components/HouseLogo";
// Traduz os erros do Supabase para português, para ninguém ver mensagem em inglês.
function friendlyAuthError(message?: string): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos. Confira os dois e tente de novo — se a conta não existe, cria uma em “Criar conta”.";
  if (m.includes("email rate limit")) return "Muitas tentativas seguidas. Espera uns minutos e tenta de novo.";
  if (m.includes("user already registered") || m.includes("already registered")) return "Esse e-mail já tem conta. Tenta entrar com ele.";
  if (m.includes("email not confirmed")) return "Esse e-mail ainda não foi confirmado. Olha a caixa de entrada (e o spam).";
  return message ?? "Erro ao autenticar.";
}
export default function AuthPage() {
  const toast = useToast();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [name, setName] = useState(""); const [mode, setMode] = useState<"login"|"signup">("login");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Informe um e-mail válido.", "error");
    if (password.length < 6) return toast("A senha precisa de ao menos 6 caracteres.", "error");
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name || null } } });
        if (error) throw error;
        if (data.user) await supabase.from("profiles").upsert({ id: data.user.id, full_name: name || null });
        toast("Conta criada! Agora é só entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast("Bem-vindo de volta!");
        window.location.href = "/dashboard";
      }
    } catch (err: any) { toast(friendlyAuthError(err?.message), "error"); }
    setLoading(false);
  }
  return (<main className="min-h-screen flex items-center justify-center p-4">
    <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-black/[0.04] bg-white p-7 shadow-[0_2px_16px_rgba(0,0,0,0.04)] space-y-3">
      <div className="flex items-center gap-3"><HouseLogo /><h1 className="text-xl font-bold tracking-tight">É Nossa Casa</h1></div>
      <p className="text-sm text-muted">{mode === "login" ? "Entre com seu e-mail e senha." : "Crie sua conta para montar sua casa."}</p>
      <p className="text-xs text-muted">Em período de teste — sua conta e sua casa ficam salvas.</p>
      {mode === "signup" && <input className={inputCls} placeholder="Seu nome" value={name} onChange={(e)=>setName(e.target.value)} />}
      <input className={inputCls} placeholder="E-mail" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
      <input className={inputCls} placeholder="Senha" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
      <button className={btnPrimary+" w-full"} disabled={loading}>{loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}</button>
      <button type="button" className="w-full text-sm text-watermelon" onClick={()=>setMode(mode==="login"?"signup":"login")}>
        {mode === "login" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}
      </button>
    </form>
  </main>);
}
