import { createClient } from "@/lib/supabase/server";
import { lancarRegistoManual } from "./actions";

const ROTULOS_TIPO: Record<string, string> = {
  entrada: "Entrada",
  saida_almoco: "Saída almoço",
  volta_almoco: "Volta almoço",
  saida: "Saída",
};

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

type PendenciaComPerfil = {
  id: string;
  funcionario_id: string;
  data: string;
  tipos_faltantes: string[];
  profiles: { nome: string } | null;
};

type VinculoComLocal = {
  funcionario_id: string;
  locais_trabalho: { id: string; nome: string } | null;
};

export default async function PendenciasPage() {
  const supabase = await createClient();

  const { data: pendencias } = await supabase
    .from("pendencias_ponto")
    .select("id, funcionario_id, data, tipos_faltantes, profiles(nome)")
    .eq("resolvida", false)
    .order("data", { ascending: false })
    .returns<PendenciaComPerfil[]>();

  const funcionarioIds = [...new Set((pendencias ?? []).map((p) => p.funcionario_id))];

  const { data: vinculos } = funcionarioIds.length
    ? await supabase
        .from("funcionario_locais")
        .select("funcionario_id, locais_trabalho(id, nome)")
        .in("funcionario_id", funcionarioIds)
        .returns<VinculoComLocal[]>()
    : { data: [] as VinculoComLocal[] };

  const locaisPorFuncionario = new Map<string, { id: string; nome: string }[]>();
  for (const v of vinculos ?? []) {
    if (!v.locais_trabalho) continue;
    if (!locaisPorFuncionario.has(v.funcionario_id)) {
      locaisPorFuncionario.set(v.funcionario_id, []);
    }
    locaisPorFuncionario.get(v.funcionario_id)!.push(v.locais_trabalho);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-neutral-900">Pendências</h1>
      <p className="text-sm text-neutral-500">
        Dias em que o funcionário só registou parte das batidas esperadas.
        Lance manualmente o registo em falta para corrigir.
      </p>

      <div className="flex flex-col gap-4">
        {pendencias?.map((pendencia) => {
          const locais = locaisPorFuncionario.get(pendencia.funcionario_id) ?? [];

          return (
            <div
              key={pendencia.id}
              className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-neutral-900">
                  {pendencia.profiles?.nome} — {formatarData(pendencia.data)}
                </span>
                <div className="flex gap-1">
                  {pendencia.tipos_faltantes.map((tipo: string) => (
                    <span
                      key={tipo}
                      className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700"
                    >
                      {ROTULOS_TIPO[tipo] ?? tipo}
                    </span>
                  ))}
                </div>
              </div>

              <form
                action={lancarRegistoManual}
                className="flex flex-wrap items-end gap-3 text-sm text-neutral-600"
              >
                <input type="hidden" name="funcionario_id" value={pendencia.funcionario_id} />
                <input type="hidden" name="data" value={pendencia.data} />

                <label className="flex flex-col gap-1">
                  Tipo em falta
                  <select
                    name="tipo"
                    required
                    className="rounded border border-neutral-300 px-2 py-1.5"
                  >
                    {pendencia.tipos_faltantes.map((tipo: string) => (
                      <option key={tipo} value={tipo}>
                        {ROTULOS_TIPO[tipo] ?? tipo}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  Hora
                  <input
                    type="time"
                    name="hora"
                    required
                    className="rounded border border-neutral-300 px-2 py-1.5"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  Local
                  <select
                    name="local_id"
                    required
                    defaultValue=""
                    className="rounded border border-neutral-300 px-2 py-1.5"
                  >
                    <option value="" disabled>
                      Selecione
                    </option>
                    {locais.map((local) => (
                      <option key={local.id} value={local.id}>
                        {local.nome}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  className="rounded bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white"
                >
                  Lançar registo
                </button>
              </form>
            </div>
          );
        })}

        {pendencias?.length === 0 && (
          <p className="text-center text-sm text-neutral-400">
            Nenhuma pendência no momento.
          </p>
        )}
      </div>
    </div>
  );
}
