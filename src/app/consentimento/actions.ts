"use server";

import { redirect } from "next/navigation";
import { requireFuncionario } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function aceitarConsentimento() {
  const profile = await requireFuncionario();

  const admin = createAdminClient();
  const { error } = await admin
    .from("consentimentos")
    .upsert({ funcionario_id: profile.id, aceite_em: new Date().toISOString() });

  if (error) {
    throw new Error(`Falha ao registar consentimento: ${error.message}`);
  }

  redirect("/ponto");
}
