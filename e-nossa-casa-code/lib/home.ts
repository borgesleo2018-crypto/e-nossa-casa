"use client";
import { useEffect, useState } from "react";
import { supabase } from "./supabase/client";
import type { Home, HomeMember } from "./types";

// Hook central: usuário autenticado + casa ativa + membros.
// Uma conta proprietária tem uma casa; moradores entram por convite/código.
export function useHouse() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [home, setHome] = useState<Home | null>(null);
  const [members, setMembers] = useState<HomeMember[]>([]);
  const [role, setRole] = useState<"admin" | "morador">("morador");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Busca os perfis separadamente e junta em JS: o PostgREST não consegue
  // resolver o embed "profile:profiles(*)" porque home_members.user_id
  // referencia auth.users, e não profiles — o embed falhava com
  // "Could not find a relationship", o load() retornava erro e o app
  // dizia que não havia casa, mesmo com casa e membro salvos no banco.
  async function attachProfiles<T extends { user_id: string }>(rows: T[]): Promise<(T & { profile: { full_name: string | null; avatar_url: string | null } | null })[]> {
    if (rows.length === 0) return [];
    const ids = [...new Set(rows.map((r) => r.user_id))];
    const { data: profs } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", ids);
    const byId = new Map((profs ?? []).map((p: any) => [p.id, p]));
    return rows.map((r) => ({ ...r, profile: byId.get(r.user_id) ?? null }));
  }

  // Devolve a casa carregada (ou null): o Dashboard usa isso para só dizer
  // "Casa criada!" depois de confirmar que a casa realmente apareceu.
  async function load(): Promise<Home | null> {
    setLoading(true); setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setHome(null); setMembers([]); setLoading(false); return null; }
    setUserId(user.id); setUserEmail(user.email ?? null);
    // Garante que o perfil exista: sem ele, Moradores/Ranking mostram só
    // "Morador" em vez do nome. O cadastro antigo falhava aqui por falta
    // de GRANT, então perfis de contas já criadas podem estar faltando.
    const { data: prof } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
    if (!prof) {
      const fallback = (user.user_metadata as any)?.full_name || user.email?.split("@")[0] || null;
      await supabase.from("profiles").upsert({ id: user.id, full_name: fallback });
    }
    const { data: mem, error: e1 } = await supabase.from("home_members").select("*").eq("user_id", user.id).limit(1).maybeSingle();
    if (e1) { setError(e1.message); setLoading(false); return null; }
    if (!mem) { setHome(null); setMembers([]); setLoading(false); return null; }
    setRole(mem.role);
    const { data: h } = await supabase.from("homes").select("*").eq("id", mem.home_id).single();
    setHome(h ?? null);
    const { data: all } = await supabase.from("home_members").select("*").eq("home_id", mem.home_id).order("points", { ascending: false });
    setMembers((await attachProfiles((all as HomeMember[]) ?? [])) as HomeMember[]);
    setLoading(false);
    return h ?? null;
  }
  useEffect(() => { load(); }, []);
  return { userId, userEmail, home, members, role, loading, error, reload: load };
}

export async function audit(homeId: string, userId: string | null, action: string, details?: string) {
  try { await supabase.from("audit_logs").insert({ home_id: homeId, user_id: userId, action, details: details ?? null }); } catch { /* auditoria não bloqueia a ação */ }
}
export async function notify(homeId: string, userId: string | null, title: string, body?: string) {
  try { await supabase.from("notifications").insert({ home_id: homeId, user_id: userId, title, body: body ?? null }); } catch { /* não bloqueia */ }
}
