import { createClient } from "@/lib/supabase/server";
import {
  alternarAtivoFuncionario,
  atualizarLocaisFuncionario,
  criarFuncionario,
} from "./actions";

export default async function FuncionariosPage() {
  const supabase = await createClient();

  const [{ data: funcionarios }, { data: locais }, { data: vinculos }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, nome, ativo")
        .eq("papel", "funcionario")
        .order("nome"),
      supabase.from("locais_trabalho").select("id, nome").order("nome"),
      supabase.from("funcionario_locais").select("funcionario_id, local_id"),
    ]);

  const locaisPorFuncionario = new Map<string, Set<string>>();
  for (const v of vinculos ?? []) {
    if (!locaisPorFuncionario.has(v.funcionario_id)) {
      locaisPorFuncionario.set(v.funcionario_id, new Set());
    }
    locaisPorFuncionario.get(v.funcionario_id)!.add(v.local_id);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-neutral-900">Funcionários</h1>

      <form
        action={criarFuncionario}
        className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm"
      >
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-col gap-1 text-sm text-neutral-600">
            Nome
            <input
              name="nome"
              required
              className="rounded border border-neutral-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-neutral-600">
            E-mail
            <input
              name="email"
              type="email"
              required
              className="rounded border border-neutral-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-neutral-600">
            Senha inicial
            <input
              name="senha"
              type="text"
              minLength={6}
              required
              className="rounded border border-neutral-300 px-2 py-1.5"
            />
          </label>
        </div>

        <fieldset className="flex flex-col gap-1 text-sm text-neutral-600">
          <legend className="mb-1">Locais permitidos</legend>
          <div className="flex flex-wrap gap-3">
            {locais?.map((local) => (
              <label key={local.id} className="flex items-center gap-1.5">
                <input type="checkbox" name="locais" value={local.id} />
                {local.nome}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          className="self-start rounded bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white"
        >
          Criar funcionário
        </button>
      </form>

      <div className="flex flex-col gap-4">
        {funcionarios?.map((funcionario) => (
          <div
            key={funcionario.id}
            className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-neutral-900">
                {funcionario.nome}{" "}
                {!funcionario.ativo && (
                  <span className="text-xs font-normal text-red-500">
                    (inativo)
                  </span>
                )}
              </span>
              <form action={alternarAtivoFuncionario}>
                <input type="hidden" name="funcionario_id" value={funcionario.id} />
                <input type="hidden" name="ativo" value={String(funcionario.ativo)} />
                <button type="submit" className="text-sm text-neutral-500 underline">
                  {funcionario.ativo ? "Desativar" : "Ativar"}
                </button>
              </form>
            </div>

            <form
              action={atualizarLocaisFuncionario}
              className="flex flex-wrap items-center gap-3 text-sm text-neutral-600"
            >
              <input type="hidden" name="funcionario_id" value={funcionario.id} />
              {locais?.map((local) => (
                <label key={local.id} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="locais"
                    value={local.id}
                    defaultChecked={locaisPorFuncionario
                      .get(funcionario.id)
                      ?.has(local.id)}
                  />
                  {local.nome}
                </label>
              ))}
              <button
                type="submit"
                className="rounded border border-neutral-300 px-3 py-1 text-xs font-medium"
              >
                Guardar locais
              </button>
            </form>
          </div>
        ))}

        {funcionarios?.length === 0 && (
          <p className="text-center text-sm text-neutral-400">
            Nenhum funcionário cadastrado.
          </p>
        )}
      </div>
    </div>
  );
}
