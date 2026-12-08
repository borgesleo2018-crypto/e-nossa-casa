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
    // Código da casa: 6 caracteres fáceis de ditar (sem 0/O e 1/I).
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const makeCode = () => Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    let home: any = null;
    for (let attempt = 0; attempt < 3 && !home; attempt++) {
      const { data, error: insertError } = await admin.from("homes").insert({ name: String(name).trim(), owner_id: user.id, invite_code: makeCode() }).select().single();
      if (!insertError && data) home = data;
      else if (insertError && !String(insertError.message).includes("invite_code")) return NextResponse.json({ error: insertError.message }, { status: 400 });
    }
    if (!home) return NextResponse.json({ error: "Erro ao criar a casa." }, { status: 400 });

    // A ligação do usuário com a casa é obrigatória: sem ela, o app mostra
    // "Casa criada!" mas depois diz que não há casa. Se falhar, apaga a
    // casa órfã e devolve o erro de verdade, em vez de um falso sucesso.
    const { error: memberError } = await admin.from("home_members").insert({ home_id: home.id, user_id: user.id, role: "admin", points: 0 });
    if (memberError) {
      await admin.from("homes").delete().eq("id", home.id);
      return NextResponse.json({ error: `Casa criada, mas não consegui te ligar a ela: ${memberError.message}` }, { status: 500 });
    }
    // Itens iniciais não bloqueiam a criação, mas o erro agora fica visível
    // no log do servidor em vez de sumir em silêncio.
    const { error: rewardsError } = await admin.from("rewards").insert([
      { home_id: home.id, title: "Noite de cinema", description: "Escolha o filme e a pipoca é por conta da casa", cost: 100, icon: "🎬" },
      { home_id: home.id, title: "Dia sem louça", description: "Um dia livre da louça", cost: 150, icon: "🍽️" },
      { home_id: home.id, title: "Escolher o jantar", description: "Escolha o jantar da sexta-feira", cost: 80, icon: "🍕" },
      { home_id: home.id, title: "Folga da faxina", description: "Pule uma tarefa da semana", cost: 200, icon: "🧹" },
    ]);
    if (rewardsError) console.error("É Nossa Casa: falha ao criar recompensas iniciais", rewardsError);
    const { error: categoriesError } = await admin.from("expense_categories").insert([
      { home_id: home.id, name: "Mercado", color: "#FF385C" },
      { home_id: home.id, name: "Contas", color: "#6366F1" },
      { home_id: home.id, name: "Lazer", color: "#F59E0B" },
      { home_id: home.id, name: "Pets", color: "#10B981" },
    ]);
    if (categoriesError) console.error("É Nossa Casa: falha ao criar categorias iniciais", categoriesError);
    const { error: auditError } = await admin.from("audit_logs").insert({ home_id: home.id, user_id: user.id, action: "home_created", details: String(name).trim() });
    if (auditError) console.error("É Nossa Casa: falha ao registrar criação da casa", auditError);
    return NextResponse.json({ home });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erro ao criar a casa." }, { status: 500 });
  }
}
