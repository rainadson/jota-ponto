import { createClient } from "@/lib/supabase/server";
import { criarLocal, removerLocal } from "./actions";

export default async function LocaisPage() {
  const supabase = await createClient();
  const { data: locais } = await supabase
    .from("locais_trabalho")
    .select("id, nome, latitude, longitude, raio_metros")
    .order("nome");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-neutral-900">Locais de trabalho</h1>

      <form
        action={criarLocal}
        className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm"
      >
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Nome
          <input
            name="nome"
            required
            className="rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Latitude
          <input
            name="latitude"
            type="number"
            step="any"
            required
            className="w-32 rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Longitude
          <input
            name="longitude"
            type="number"
            step="any"
            required
            className="w-32 rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-600">
          Raio (metros)
          <input
            name="raio_metros"
            type="number"
            min={1}
            required
            defaultValue={100}
            className="w-28 rounded border border-neutral-300 px-2 py-1.5"
          />
        </label>
        <button
          type="submit"
          className="rounded bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white"
        >
          Adicionar local
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-2">Nome</th>
              <th className="px-4 py-2">Coordenadas</th>
              <th className="px-4 py-2">Raio</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {locais?.map((local) => (
              <tr key={local.id} className="border-b last:border-0">
                <td className="px-4 py-2">{local.nome}</td>
                <td className="px-4 py-2">
                  {local.latitude}, {local.longitude}
                </td>
                <td className="px-4 py-2">{local.raio_metros}m</td>
                <td className="px-4 py-2 text-right">
                  <form action={removerLocal}>
                    <input type="hidden" name="id" value={local.id} />
                    <button type="submit" className="text-sm text-red-600 underline">
                      Remover
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {locais?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-400">
                  Nenhum local cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
