import { createClient } from "@supabase/supabase-js";

// Usa || (não ??) e trim: se a variável vier vazia ou com espaços no Vercel,
// o fallback placeholder evita o erro "supabaseUrl is required" no build.
// Em runtime, com as chaves certas, o cliente real é usado.
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim() || "https://placeholder.supabase.co";
const anon = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim() || "placeholder";
if (url === "https://placeholder.supabase.co" || anon === "placeholder") {
  console.warn("Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local");
}
export const supabase = createClient(url ?? "https://placeholder.supabase.co", anon ?? "placeholder", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
