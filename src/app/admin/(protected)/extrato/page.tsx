import { createClient } from "@/lib/supabase/server";
import { calcularExtratoMensal } from "@/lib/horas";
import { limitesConsultaMes, parseMesParam } from "@/lib/mes";
import { ExtratoTable } from "@/components/extrato-table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { campoClasses } from "@/components/ui/campo";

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
      <h1 className="font-display text-lg tracking-wide text-azul-profundo">
        EXTRATO DE HORAS
      </h1>

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-tinta/70">
            Funcionário
            <select
              name="funcionario"
              defaultValue={funcionarioId ?? ""}
              required
              className={campoClasses}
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

      {extrato ? (
        <ExtratoTable extrato={extrato} />
      ) : (
        <p className="text-sm text-tinta/40">
          Selecione um funcionário para ver o extrato.
        </p>
      )}
    </div>
  );
}
