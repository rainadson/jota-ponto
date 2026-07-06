import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Profile } from "./types";

/** Sessão + perfil do utilizador autenticado, ou null se não houver sessão. */
export async function getSessionProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nome, papel, ativo")
    .eq("id", user.id)
    .single();

  return profile as Profile | null;
}

/** Usar no topo de páginas de funcionário. Redireciona se não autenticado ou não for funcionário ativo. */
export async function requireFuncionario(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile || profile.papel !== "funcionario" || !profile.ativo) {
    redirect("/login");
  }
  return profile;
}

/** Usar no topo de páginas de admin. Redireciona se não autenticado ou não for admin. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile || profile.papel !== "admin") {
    redirect("/admin/login");
  }
  return profile;
}
