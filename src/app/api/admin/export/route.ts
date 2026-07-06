import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const ROTULOS_TIPO: Record<string, string> = {
  entrada: "Entrada",
  saida_almoco: "Saída almoço",
  volta_almoco: "Volta almoço",
  saida: "Saída",
};

function csvEscape(valor: string): string {
  if (/[",\n]/.test(valor)) return `"${valor.replace(/"/g, '""')}"`;
  return valor;
}

export async function GET(request: Request) {
  await requireAdmin();

  const { searchParams } = new URL(request.url);
  const funcionario = searchParams.get("funcionario");
  const local = searchParams.get("local");
  const de = searchParams.get("de");
  const ate = searchParams.get("ate");

  type RegistroComRelacoes = {
    tipo: string;
    registado_em: string;
    latitude: number;
    longitude: number;
    profiles: { nome: string } | null;
    locais_trabalho: { nome: string } | null;
  };

  const supabase = await createClient();
  let query = supabase
    .from("registros_ponto")
    .select(
      "tipo, registado_em, latitude, longitude, profiles(nome), locais_trabalho(nome)",
    )
    .order("registado_em", { ascending: false });

  if (funcionario) query = query.eq("funcionario_id", funcionario);
  if (local) query = query.eq("local_id", local);
  if (de) query = query.gte("registado_em", `${de}T00:00:00`);
  if (ate) query = query.lte("registado_em", `${ate}T23:59:59`);

  const { data: registros } = await query.returns<RegistroComRelacoes[]>();

  const linhas = [
    ["Funcionário", "Tipo", "Data/Hora", "Local", "Latitude", "Longitude"].join(","),
    ...(registros ?? []).map((registro) =>
      [
        csvEscape(registro.profiles?.nome ?? ""),
        csvEscape(ROTULOS_TIPO[registro.tipo] ?? registro.tipo),
        csvEscape(new Date(registro.registado_em).toLocaleString("pt-PT")),
        csvEscape(registro.locais_trabalho?.nome ?? ""),
        String(registro.latitude),
        String(registro.longitude),
      ].join(","),
    ),
  ];

  const csv = "﻿" + linhas.join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registos-ponto.csv"`,
    },
  });
}
