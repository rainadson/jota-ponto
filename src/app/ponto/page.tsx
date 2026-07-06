import Link from "next/link";
import { redirect } from "next/navigation";
import { requireFuncionario } from "@/lib/auth";
import { temConsentimento } from "@/lib/consent";
import { createClient } from "@/lib/supabase/server";
import { proximoTipoPonto } from "@/lib/geofence";
import { logout } from "@/app/login/actions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BaterPontoButton } from "./bater-ponto-button";

const ROTULOS_TIPO: Record<string, string> = {
  entrada: "Entrada",
  saida_almoco: "Saída para almoço",
  volta_almoco: "Volta do almoço",
  saida: "Saída",
};

function inicioDoDiaIso(): string {
  const agora = new Date();
  agora.setHours(0, 0, 0, 0);
  return agora.toISOString();
}

export default async function PontoPage() {
  const profile = await requireFuncionario();

  const consentiu = await temConsentimento(profile.id);
  if (!consentiu) redirect("/consentimento");

  const supabase = await createClient();
  const { data: ultimoRegistro } = await supabase
    .from("registros_ponto")
    .select("tipo, registado_em")
    .eq("funcionario_id", profile.id)
    .gte("registado_em", inicioDoDiaIso())
    .order("registado_em", { ascending: false })
    .limit(1)
    .maybeSingle();

  const proximoTipo = proximoTipoPonto(ultimoRegistro?.tipo);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-azul-lavado px-4">
      <div className="w-full max-w-sm">
        <div className="filete-azulejo rounded-t-card" />
        <Card
          bilhete
          corFundo="var(--color-azul-lavado)"
          className="rounded-t-none p-6 pt-5 text-center"
        >
          <h1 className="mb-1 text-sm font-medium text-tinta/50">
            Olá, {profile.nome}
          </h1>

          {ultimoRegistro && (
            <p className="mb-6 font-mono text-xs text-tinta/40">
              Último registo hoje: {ROTULOS_TIPO[ultimoRegistro.tipo]} às{" "}
              {new Date(ultimoRegistro.registado_em).toLocaleTimeString("pt-PT", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          )}

          {proximoTipo ? (
            <BaterPontoButton tipo={proximoTipo} rotulo={ROTULOS_TIPO[proximoTipo]} />
          ) : (
            <p className="rounded-card bg-carimbo-verde/10 px-4 py-3 text-sm text-carimbo-verde">
              Todos os registos de hoje já foram feitos. Até amanhã!
            </p>
          )}

          <div className="mt-8 flex items-center justify-center gap-4 text-sm">
            <Link href="/ponto/extrato" className="text-azul-medio underline underline-offset-2">
              Extrato de horas
            </Link>
            <form action={logout}>
              <Button type="submit" variante="texto" className="text-tinta/40">
                Sair
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </main>
  );
}
