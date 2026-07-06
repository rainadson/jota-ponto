"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  dataLisboa,
  lisboaParaUtcIso,
  tiposFaltantes,
  type RegistroMinimo,
} from "@/lib/horas";
import { limitesConsultaDia } from "@/lib/mes";
import type { TipoPonto } from "@/lib/types";

export async function lancarRegistoManual(formData: FormData) {
  await requireAdmin();

  const funcionarioId = String(formData.get("funcionario_id") ?? "");
  const data = String(formData.get("data") ?? "");
  const tipo = String(formData.get("tipo") ?? "") as TipoPonto;
  const hora = String(formData.get("hora") ?? "");
  const localId = String(formData.get("local_id") ?? "");

  if (!funcionarioId || !data || !tipo || !hora || !localId) {
    throw new Error("Preencha todos os campos.");
  }

  const admin = createAdminClient();

  const { data: local } = await admin
    .from("locais_trabalho")
    .select("id, latitude, longitude")
    .eq("id", localId)
    .single();

  if (!local) throw new Error("Local inválido.");

  const { error: erroInsercao } = await admin.from("registros_ponto").insert({
    funcionario_id: funcionarioId,
    tipo,
    registado_em: lisboaParaUtcIso(data, hora),
    latitude: local.latitude,
    longitude: local.longitude,
    accuracy_metros: 0,
    local_id: local.id,
    origem: "manual",
  });

  if (erroInsercao) {
    throw new Error(`Falha ao lançar registo: ${erroInsercao.message}`);
  }

  const { de, ate } = limitesConsultaDia(data);
  const { data: registros } = await admin
    .from("registros_ponto")
    .select("tipo, registado_em")
    .eq("funcionario_id", funcionarioId)
    .gte("registado_em", de)
    .lt("registado_em", ate)
    .returns<RegistroMinimo[]>();

  const horariosDoDia = Object.fromEntries(
    (registros ?? [])
      .filter((r) => dataLisboa(r.registado_em) === data)
      .map((r) => [r.tipo, r.registado_em]),
  );

  const faltantes = tiposFaltantes(horariosDoDia);

  await admin
    .from("pendencias_ponto")
    .update({ tipos_faltantes: faltantes, resolvida: faltantes.length === 0 })
    .eq("funcionario_id", funcionarioId)
    .eq("data", data);

  revalidatePath("/admin/pendencias");
}
