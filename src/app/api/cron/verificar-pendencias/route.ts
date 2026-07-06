import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { dataLisboa, tiposFaltantes, type RegistroMinimo } from "@/lib/horas";
import { limitesConsultaDia } from "@/lib/mes";

// O job corre às 02:00 UTC (sempre depois da meia-noite em Lisboa, com ou
// sem hora de verão), verificando o dia ANTERIOR — que já terminou por
// completo a essa hora.
function ontemLisboa(): string {
  const ontem = new Date();
  ontem.setUTCDate(ontem.getUTCDate() - 1);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ontem);
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  const admin = createAdminClient();
  const dataAlvo = ontemLisboa();
  const { de, ate } = limitesConsultaDia(dataAlvo);

  const { data: funcionarios } = await admin
    .from("profiles")
    .select("id")
    .eq("papel", "funcionario")
    .eq("ativo", true);

  let pendenciasCriadas = 0;

  for (const funcionario of funcionarios ?? []) {
    const { data: registros } = await admin
      .from("registros_ponto")
      .select("tipo, registado_em")
      .eq("funcionario_id", funcionario.id)
      .gte("registado_em", de)
      .lt("registado_em", ate)
      .returns<RegistroMinimo[]>();

    const registrosDoDiaAlvo = (registros ?? []).filter(
      (r) => dataLisboa(r.registado_em) === dataAlvo,
    );

    if (registrosDoDiaAlvo.length === 0 || registrosDoDiaAlvo.length === 4) continue;

    const horarios = Object.fromEntries(
      registrosDoDiaAlvo.map((r) => [r.tipo, r.registado_em]),
    );

    const { error } = await admin.from("pendencias_ponto").upsert(
      {
        funcionario_id: funcionario.id,
        data: dataAlvo,
        tipos_faltantes: tiposFaltantes(horarios),
        resolvida: false,
      },
      { onConflict: "funcionario_id,data" },
    );

    if (!error) pendenciasCriadas += 1;
  }

  return NextResponse.json({ ok: true, data: dataAlvo, pendenciasCriadas });
}
