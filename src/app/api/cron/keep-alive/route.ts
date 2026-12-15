import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Chamada uma vez por dia pelo cron da Vercel (vercel.json). O plano gratuito do
// Supabase pausa o projeto após cerca de 7 dias sem uso; esta consulta conta como uso.
// Usa a chave pública: o RLS não devolve nenhuma linha, mas o banco é acessado.
export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );

  const { error } = await supabase.from("company_settings").select("id").limit(1);
  if (error) {
    console.error("keep-alive: falha ao consultar o Supabase:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
