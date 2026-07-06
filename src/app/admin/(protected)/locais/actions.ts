"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function criarLocal(formData: FormData) {
  await requireAdmin();

  const nome = String(formData.get("nome") ?? "").trim();
  const latitude = Number(formData.get("latitude"));
  const longitude = Number(formData.get("longitude"));
  const raio_metros = Number(formData.get("raio_metros"));

  if (!nome || !Number.isFinite(latitude) || !Number.isFinite(longitude) || raio_metros <= 0) {
    throw new Error("Dados do local inválidos.");
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("locais_trabalho")
    .insert({ nome, latitude, longitude, raio_metros });

  if (error) throw new Error(`Falha ao criar local: ${error.message}`);

  revalidatePath("/admin/locais");
}

export async function removerLocal(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Local inválido.");

  const admin = createAdminClient();
  const { error } = await admin.from("locais_trabalho").delete().eq("id", id);

  if (error) throw new Error(`Falha ao remover local: ${error.message}`);

  revalidatePath("/admin/locais");
}
