import { createClient } from "@supabase/supabase-js";

// Cliente de servidor (service role) — usar SOMENTE em Server Actions / Route Handlers.
// Nunca importe este arquivo em componentes "use client".
export function supabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) {
    // Não quebra o build se as chaves ainda não estiverem no ambiente;
    // a rota que chamar este cliente vai falhar em runtime com erro claro.
    return createClient("https://placeholder.supabase.co", "placeholder", { auth: { persistSession: false } });
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
export function supabaseServer() {
  return createClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim() || "https://placeholder.supabase.co",
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim() || "placeholder",
    { auth: { persistSession: false } }
  );
}
