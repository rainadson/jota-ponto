import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { campoClasses } from "@/components/ui/campo";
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
      <h1 className="font-display text-lg tracking-wide text-azul-profundo">
        FUNCIONÁRIOS
      </h1>

      <Card className="p-4">
        <form action={criarFuncionario} className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1 text-sm text-tinta/70">
              Nome
              <input name="nome" required className={campoClasses} />
            </label>
            <label className="flex flex-col gap-1 text-sm text-tinta/70">
              E-mail
              <input name="email" type="email" required className={campoClasses} />
            </label>
            <label className="flex flex-col gap-1 text-sm text-tinta/70">
              Senha inicial
              <input
                name="senha"
                type="text"
                minLength={6}
                required
                className={campoClasses}
              />
            </label>
          </div>

          <fieldset className="flex flex-col gap-1 text-sm text-tinta/70">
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

          <Button type="submit" className="self-start">
            Criar funcionário
          </Button>
        </form>
      </Card>

      <div className="flex flex-col gap-4">
        {funcionarios?.map((funcionario) => (
          <Card key={funcionario.id} className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-tinta">
                {funcionario.nome}{" "}
                {!funcionario.ativo && (
                  <span className="text-xs font-normal text-carimbo-ambar">
                    (inativo)
                  </span>
                )}
              </span>
              <form action={alternarAtivoFuncionario}>
                <input type="hidden" name="funcionario_id" value={funcionario.id} />
                <input type="hidden" name="ativo" value={String(funcionario.ativo)} />
                <button
                  type="submit"
                  className="text-sm text-azul-medio underline underline-offset-2"
                >
                  {funcionario.ativo ? "Desativar" : "Ativar"}
                </button>
              </form>
            </div>

            <form
              action={atualizarLocaisFuncionario}
              className="flex flex-wrap items-center gap-3 text-sm text-tinta/70"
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
                className="rounded-card border border-azul-profundo px-3 py-1 text-xs font-semibold uppercase tracking-wide text-azul-profundo hover:bg-azul-lavado"
              >
                Guardar locais
              </button>
            </form>
          </Card>
        ))}

        {funcionarios?.length === 0 && (
          <p className="text-center text-sm text-tinta/40">
            Nenhum funcionário cadastrado.
          </p>
        )}
      </div>
    </div>
  );
}
