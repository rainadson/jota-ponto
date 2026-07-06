import { createClient } from "./supabase/server";

export async function temConsentimento(funcionarioId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("consentimentos")
    .select("funcionario_id")
    .eq("funcionario_id", funcionarioId)
    .maybeSingle();

  return data !== null;
}
