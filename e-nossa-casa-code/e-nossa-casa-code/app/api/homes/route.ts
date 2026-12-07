import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

// Cria a casa no servidor (service_role, sem RLS) depois de validar
// o token do usuário logado. Evita o "permission denied for table homes"
// que acontecia ao criar a casa direto do navegador.
export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: "Dê um nome para a casa." }, { status: 400 });
    }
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
    const { data: home, error } = await admin.from("homes").insert({ name: String(name).trim(), owner_id: user.id }).select().single();
    if (error || !home) return NextResponse.json({ error: error?.message ?? "Erro ao criar a casa." }, { status: 400 });

    await admin.from("home_members").insert({ home_id: home.id, user_id: user.id, role: "admin", points: 0 });
    await admin.from("rewards").insert([
      { home_id: home.id, title: "Noite de cinema", description: "Escolha o filme e a pipoca é por conta da casa", cost: 100, icon: "🎬" },
      { home_id: home.id, title: "Dia sem louça", description: "Um dia livre da louça", cost: 150, icon: "🍽️" },
      { home_id: home.id, title: "Escolher o jantar", description: "Escolha o jantar da sexta-feira", cost: 80, icon: "🍕" },
      { home_id: home.id, title: "Folga da faxina", description: "Pule uma tarefa da semana", cost: 200, icon: "🧹" },
    ]);
    await admin.from("expense_categories").insert([
      { home_id: home.id, name: "Mercado", color: "#FF385C" },
      { home_id: home.id, name: "Contas", color: "#6366F1" },
      { home_id: home.id, name: "Lazer", color: "#F59E0B" },
      { home_id: home.id, name: "Pets", color: "#10B981" },
    ]);
    await admin.from("audit_logs").insert({ home_id: home.id, user_id: user.id, action: "home_created", details: String(name).trim() });
    return NextResponse.json({ home });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erro ao criar a casa." }, { status: 500 });
  }
}
