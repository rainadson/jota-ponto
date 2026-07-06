import Link from "next/link";
import { requireFuncionario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { calcularExtratoMensal } from "@/lib/horas";
import { limitesConsultaMes, parseMesParam } from "@/lib/mes";
import { ExtratoTable } from "@/components/extrato-table";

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
    <main className="min-h-dvh bg-neutral-50 px-4 py-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-neutral-900">
            Extrato de horas
          </h1>
          <Link href="/ponto" className="text-sm text-neutral-500 underline">
            Voltar
          </Link>
        </div>

        <form className="flex items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
          <label className="flex flex-col gap-1 text-sm text-neutral-600">
            Mês de referência
            <input
              type="month"
              name="mes"
              defaultValue={mesValor}
              className="rounded border border-neutral-300 px-2 py-1.5"
            />
          </label>
          <button
            type="submit"
            className="rounded bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white"
          >
            Ver
          </button>
        </form>

        <ExtratoTable extrato={extrato} />
      </div>
    </main>
  );
}
