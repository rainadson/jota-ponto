"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function loginAdmin(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect(`/admin/login?erro=${encodeURIComponent("Credenciais inválidas")}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", data.user.id)
    .single();

  if (profile?.papel !== "admin") {
    await supabase.auth.signOut();
    redirect(
      `/admin/login?erro=${encodeURIComponent("Esta conta não tem acesso de administrador")}`,
    );
  }

  redirect("/admin");
}
