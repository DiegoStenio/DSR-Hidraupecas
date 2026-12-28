import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TABELAS = ["company_settings", "clientes", "vendedores", "orcamentos", "leads"];

// Evita a pausa do Supabase gratuito por inatividade. Uma consulta por dia não bastou
// (o projeto foi pausado em dez/2026): o Supabase pede "algumas" requisições ao banco
// por dia. O plano gratuito da Vercel só aceita agendamentos diários, por isso o
// vercel.json tem vários, um por horário (/api/cron/keep-alive/00, /04, ...).
// Usa a chave pública: o RLS não devolve nenhuma linha, mas o banco é acessado.
export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );

  let falhas = 0;
  for (const tabela of TABELAS) {
    const { error } = await supabase.from(tabela).select("id").limit(1);
    if (error) {
      falhas++;
      console.error(`keep-alive: falha em ${tabela}:`, error.message);
    }
  }

  console.log(`keep-alive: ${TABELAS.length - falhas}/${TABELAS.length} consultas ok`);
  return NextResponse.json({ ok: falhas === 0 }, { status: falhas === 0 ? 200 : 500 });
}
