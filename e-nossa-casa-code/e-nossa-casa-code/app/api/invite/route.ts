import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
// POST /api/invite { homeId, email, code, homeName }
// Envia o convite por e-mail usando o Gmail do dono via Muse? NÃO — aqui o envio é
// feito pelo provedor configurado no servidor. Sem provedor, retorna mailto + texto
// para o cliente abrir o e-mail manualmente (nunca afirma envio que não ocorreu).
// Para envio automático real, configure RESEND_API_KEY (ou SMTP) nas variáveis.
export async function POST(req: Request) {
  const { homeId, email, code, homeName } = await req.json();
  if (!email || !/[^\s@]+@[^\s@]+\.[^\s@]+/.test(email)) return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
  const text = `Você foi convidado(a) para a casa "${homeName ?? "É Nossa Casa"}" no app É Nossa Casa!\n\nSeu código de convite é: ${code}\n\nCrie sua conta em ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"} e use o código em Moradores > Entrar com código.`;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Sem provedor de e-mail configurado: devolve o conteúdo para envio manual.
    return NextResponse.json({ dispatched: false, reason: "no_email_provider", mailto: `mailto:${email}?subject=${encodeURIComponent("Convite — É Nossa Casa")}&body=${encodeURIComponent(text)}`, text });
  }
  const res = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "É Nossa Casa <convites@enossacasa.app>", to: email, subject: "Convite — É Nossa Casa", text }) });
  if (!res.ok) return NextResponse.json({ dispatched: false, error: await res.text() }, { status: 502 });
  try { await supabaseAdmin().from("invitations").update({ status: "email_sent" }).eq("home_id", homeId).eq("email", email); } catch {}
  return NextResponse.json({ dispatched: true });
}
