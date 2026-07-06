import Link from "next/link";
import { requireFuncionario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { calcularExtratoMensal } from "@/lib/horas";
import { limitesConsultaMes, parseMesParam } from "@/lib/mes";
import { ExtratoTable } from "@/components/extrato-table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { campoClasses } from "@/components/ui/campo";

export default async function ExtratoFuncionarioPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const profile = await requireFuncionario();
  const { mes: mesParam } = await searchParams;
  const { ano, mes } = parseMesParam(mesParam);
  const { de, ate } = limitesConsultaMes(ano, mes);

  const supabase = await createClient();
  const { data: registros } = await supabase
    .from("registros_ponto")
    .select("tipo, registado_em")
    .eq("funcionario_id", profile.id)
    .gte("registado_em", de)
    .lt("registado_em", ate)
    .order("registado_em");

  const extrato = calcularExtratoMensal(registros ?? [], ano, mes);
  const mesValor = `${ano}-${String(mes).padStart(2, "0")}`;

  return (
    <main className="min-h-dvh bg-papel px-4 py-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-lg tracking-wide text-azul-profundo">
            EXTRATO DE HORAS
          </h1>
          <Link href="/ponto" className="text-sm text-azul-medio underline underline-offset-2">
            Voltar
          </Link>
        </div>

        <Card className="flex items-end gap-3 p-4">
          <form className="flex items-end gap-3">
            <label className="flex flex-col gap-1 text-sm text-tinta/70">
              Mês de referência
              <input
                type="month"
                name="mes"
                defaultValue={mesValor}
                className={campoClasses}
              />
            </label>
            <Button type="submit">Ver</Button>
          </form>
        </Card>

        <ExtratoTable extrato={extrato} />
      </div>
    </main>
  );
}
