import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

// Exclui a conta do usuário e seus vínculos: exigido pela Apple para
// publicação na App Store e pela LGPD. Apaga a conta de autenticação e
// remove o usuário das casas (as casas em si não são apagadas, para não
// destruir os dados dos outros moradores).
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
    await admin.from("home_members").delete().eq("user_id", user.id);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erro ao excluir a conta." }, { status: 500 });
  }
}
