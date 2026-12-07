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

  async function load() {
    setLoading(true); setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    setUserId(user.id); setUserEmail(user.email ?? null);
    const { data: mem, error: e1 } = await supabase.from("home_members").select("*, profile:profiles(*)").eq("user_id", user.id).limit(1).maybeSingle();
    if (e1) { setError(e1.message); setLoading(false); return; }
    if (!mem) { setLoading(false); return; }
    setRole(mem.role);
    const { data: h } = await supabase.from("homes").select("*").eq("id", mem.home_id).single();
    setHome(h ?? null);
    const { data: all } = await supabase.from("home_members").select("*, profile:profiles(*)").eq("home_id", mem.home_id).order("points", { ascending: false });
    setMembers((all as HomeMember[]) ?? []);
    setLoading(false);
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
