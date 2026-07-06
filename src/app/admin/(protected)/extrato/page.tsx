import { createClient } from "@/lib/supabase/server";
import { calcularExtratoMensal } from "@/lib/horas";
import { limitesConsultaMes, parseMesParam } from "@/lib/mes";
import { ExtratoTable } from "@/components/extrato-table";

export default async function ExtratoAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ funcionario?: string; mes?: string }>;
}) {
  const { funcionario: funcionarioId, mes: mesParam } = await searchParams;
  const { ano, mes } = parseMesParam(mesParam);
  const mesValor = `${ano}-${String(mes).padStart(2, "0")}`;

  const supabase = await createClient();
  const { data: funcionarios } = await supabase
    .from("profiles")
    .select("id, nome")
    .eq("papel", "funcionario")
    .order("nome");

  let extrato = null;

  if (funcionarioId) {
    const { de, ate } = limitesConsultaMes(ano, mes);
    const { data: registros } = await supabase
      .from("registros_ponto")
      .select("tipo, registado_em")
      .eq("funcionario_id", funcionarioId)
      .gte("registado_em", de)
      .lt("registado_em", ate)
      .order("registado_em");

    extrato = calcularExtratoMensal(registros ?? [], ano, mes);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-neutral-900">Extrato de horas</h1>

      <form className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Funcionário
          <select
            name="funcionario"
            defaultValue={funcionarioId ?? ""}
            required
            className="rounded border border-neutral-300 px-2 py-1.5"
          >
            <option value="" disabled>
              Selecione
            </option>
            {funcionarios?.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>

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

      {extrato ? (
        <ExtratoTable extrato={extrato} />
      ) : (
        <p className="text-sm text-neutral-400">
          Selecione um funcionário para ver o extrato.
        </p>
      )}
    </div>
  );
}
