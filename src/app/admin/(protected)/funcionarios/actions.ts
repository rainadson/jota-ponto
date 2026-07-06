"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function criarFuncionario(formData: FormData) {
  await requireAdmin();

  const nome = String(formData.get("nome") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  const locaisSelecionados = formData.getAll("locais").map(String);

  if (!nome || !email || senha.length < 6) {
    throw new Error("Dados do funcionário inválidos (senha precisa de 6+ caracteres).");
  }

  const admin = createAdminClient();

  const { data: novoUsuario, error: erroCriacao } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });

  if (erroCriacao || !novoUsuario.user) {
    throw new Error(`Falha ao criar utilizador: ${erroCriacao?.message}`);
  }

  const { error: erroPerfil } = await admin.from("profiles").insert({
    id: novoUsuario.user.id,
    nome,
    papel: "funcionario",
    ativo: true,
  });

  if (erroPerfil) {
    throw new Error(`Falha ao criar perfil: ${erroPerfil.message}`);
  }

  if (locaisSelecionados.length > 0) {
    const { error: erroVinculo } = await admin.from("funcionario_locais").insert(
      locaisSelecionados.map((localId) => ({
        funcionario_id: novoUsuario.user.id,
        local_id: localId,
      })),
    );
    if (erroVinculo) throw new Error(`Falha ao vincular locais: ${erroVinculo.message}`);
  }

  revalidatePath("/admin/funcionarios");
}

export async function atualizarLocaisFuncionario(formData: FormData) {
  await requireAdmin();

  const funcionarioId = String(formData.get("funcionario_id") ?? "");
  const locaisSelecionados = formData.getAll("locais").map(String);

  if (!funcionarioId) throw new Error("Funcionário inválido.");

  const admin = createAdminClient();

  await admin.from("funcionario_locais").delete().eq("funcionario_id", funcionarioId);

  if (locaisSelecionados.length > 0) {
    const { error } = await admin.from("funcionario_locais").insert(
      locaisSelecionados.map((localId) => ({
        funcionario_id: funcionarioId,
        local_id: localId,
      })),
    );
    if (error) throw new Error(`Falha ao vincular locais: ${error.message}`);
  }

  revalidatePath("/admin/funcionarios");
}

export async function alternarAtivoFuncionario(formData: FormData) {
  await requireAdmin();

  const funcionarioId = String(formData.get("funcionario_id") ?? "");
  const ativo = formData.get("ativo") === "true";

  const admin = createAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ ativo: !ativo })
    .eq("id", funcionarioId);

  if (error) throw new Error(`Falha ao atualizar funcionário: ${error.message}`);

  revalidatePath("/admin/funcionarios");
}
