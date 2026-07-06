import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const ROTULOS_TIPO: Record<string, string> = {
  entrada: "Entrada",
  saida_almoco: "Saída almoço",
  volta_almoco: "Volta almoço",
  saida: "Saída",
};

type SearchParams = {
  funcionario?: string;
  local?: string;
  de?: string;
  ate?: string;
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filtros = await searchParams;
  const supabase = await createClient();

  const [{ data: funcionarios }, { data: locais }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, nome")
      .eq("papel", "funcionario")
      .order("nome"),
    supabase.from("locais_trabalho").select("id, nome").order("nome"),
  ]);

  type RegistroComRelacoes = {
    id: string;
    tipo: string;
    registado_em: string;
    latitude: number;
    longitude: number;
    accuracy_metros: number;
    profiles: { nome: string } | null;
    locais_trabalho: { nome: string } | null;
  };

  let query = supabase
    .from("registros_ponto")
    .select(
      "id, tipo, registado_em, latitude, longitude, accuracy_metros, profiles(nome), locais_trabalho(nome)",
    )
    .order("registado_em", { ascending: false })
    .limit(200);

  if (filtros.funcionario) query = query.eq("funcionario_id", filtros.funcionario);
  if (filtros.local) query = query.eq("local_id", filtros.local);
  if (filtros.de) query = query.gte("registado_em", `${filtros.de}T00:00:00`);
  if (filtros.ate) query = query.lte("registado_em", `${filtros.ate}T23:59:59`);

  const { data: registros } = await query.returns<RegistroComRelacoes[]>();

  const queryString = new URLSearchParams(
    Object.entries(filtros).filter(([, v]) => v) as [string, string][],
  ).toString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-neutral-900">
          Registos de ponto
        </h1>
        <a
          href={`/api/admin/export${queryString ? `?${queryString}` : ""}`}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700"
        >
          Exportar CSV
        </a>
      </div>

      <form className="flex flex-wrap gap-3 rounded-lg bg-white p-4 shadow-sm">
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Funcionário
          <select
            name="funcionario"
            defaultValue={filtros.funcionario ?? ""}
            className="rounded border border-neutral-300 px-2 py-1.5"
          >
            <option value="">Todos</option>
            {funcionarios?.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Local
          <select
            name="local"
            defaultValue={filtros.local ?? ""}
            className="rounded border border-neutral-300 px-2 py-1.5"
          >
            <option value="">Todos</option>
            {locais?.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          De
          <input
            type="date"
            name="de"
            defaultValue={filtros.de ?? ""}
            className="rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Até
          <input
            type="date"
            name="ate"
            defaultValue={filtros.ate ?? ""}
            className="rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>

        <button
          type="submit"
          className="self-end rounded bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white"
        >
          Filtrar
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-2">Funcionário</th>
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2">Data/hora</th>
              <th className="px-4 py-2">Local</th>
              <th className="px-4 py-2">Localização</th>
            </tr>
          </thead>
          <tbody>
            {registros?.map((registro) => (
              <tr key={registro.id} className="border-b last:border-0">
                <td className="px-4 py-2">{registro.profiles?.nome}</td>
                <td className="px-4 py-2">{ROTULOS_TIPO[registro.tipo]}</td>
                <td className="px-4 py-2">
                  {new Date(registro.registado_em).toLocaleString("pt-PT")}
                </td>
                <td className="px-4 py-2">{registro.locais_trabalho?.nome}</td>
                <td className="px-4 py-2">
                  <Link
                    href={`https://www.google.com/maps?q=${registro.latitude},${registro.longitude}`}
                    target="_blank"
                    className="text-blue-600 underline"
                  >
                    Ver mapa
                  </Link>
                </td>
              </tr>
            ))}
            {registros?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-neutral-400">
                  Nenhum registo encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
