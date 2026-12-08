import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

// Sair da casa atual: remove o vínculo do usuário com a casa.
// Usa o servidor porque a política RLS só deixa o admin excluir membros,
// então um morador não conseguiria sair sozinho pelo navegador.
export async function POST(req: Request) {
  try {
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
    const { error } = await admin.from("home_members").delete().eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erro ao sair da casa." }, { status: 500 });
  }
}
