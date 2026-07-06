import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Cliente com a service role key: ignora RLS. Só pode ser importado a partir
// de código que corre exclusivamente no servidor (Route Handlers / Server
// Actions) — nunca de um Client Component. É aqui que a validação de
// geofencing e a gravação de registos de ponto acontecem.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
