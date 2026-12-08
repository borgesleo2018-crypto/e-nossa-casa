import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

// Entrar numa casa com o código da casa (ou com o código de um convite).
// Usa o servidor (service_role) porque quem ainda não é membro não pode
// ler a tabela homes por causa do RLS — o código é a "senha" da casa.
export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    const clean = String(code ?? "").trim().toUpperCase();
    if (!clean) return NextResponse.json({ error: "Informe o código da casa." }, { status: 400 });

    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "Você precisa estar logado." }, { status: 401 });

    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
    const anon = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
    if (!url || !anon) return NextResponse.json({ error: "Supabase não configurado no servidor." }, { status: 500 });

    const authClient = createClient(url, anon, { auth: { persistSession: false } });
    const { data: { user }, error: userError } = await authClient.auth.getUser(token);
    if (userError || !user) return NextResponse.json({ error: "Sessão inválida. Entre novamente." }, { status: 401 });

    const admin = supabaseAdmin();

    // 1) Tenta o código como código da casa.
    let homeId: string | null = null;
    const { data: homeByCode, error: codeError } = await admin.from("homes").select("id").eq("invite_code", clean).maybeSingle();
    if (codeError) return NextResponse.json({ error: `Não consegui ler o código da casa: ${codeError.message}` }, { status: 500 });
    if (homeByCode) homeId = homeByCode.id;

    // 2) Se não for código da casa, tenta como código de convite por e-mail.
    if (!homeId) {
      const { data: inv } = await admin.from("invitations").select("home_id").eq("code", clean).eq("status", "pending").maybeSingle();
      if (inv) {
        homeId = inv.home_id;
        await admin.from("invitations").update({ status: "accepted" }).eq("code", clean);
      }
    }
    if (!homeId) return NextResponse.json({ error: "Código inválido ou já usado." }, { status: 400 });

    const { data: existing } = await admin.from("home_members").select("id").eq("home_id", homeId).eq("user_id", user.id).maybeSingle();
    if (existing) return NextResponse.json({ error: "Você já faz parte desta casa." }, { status: 400 });

    // Se a pessoa já tem outra casa, ela sai dela e entra nesta: o app só
    // mostra a primeira casa do usuário, então sem trocar ela continuaria
    // vendo a casa antiga mesmo depois de entrar na nova.
    await admin.from("home_members").delete().eq("user_id", user.id).neq("home_id", homeId);

    const { data: member, error: memberError } = await admin.from("home_members").insert({ home_id: homeId, user_id: user.id, role: "morador", points: 0 }).select().single();
    if (memberError || !member) return NextResponse.json({ error: memberError?.message ?? "Erro ao entrar na casa." }, { status: 400 });
    return NextResponse.json({ home_id: homeId });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erro ao entrar na casa." }, { status: 500 });
  }
}
