"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect(`/login?erro=${encodeURIComponent("Credenciais inválidas")}`);
  }

  // Uma conta de admin que entre por aqui (em vez de /admin/login) vai
  // direto para o painel, em vez de ser barrada por requireFuncionario.
  const { data: profile } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", data.user.id)
    .single();

  redirect(profile?.papel === "admin" ? "/admin" : "/ponto");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
