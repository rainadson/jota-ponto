import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { campoClasses } from "@/components/ui/campo";
import { criarLocal, removerLocal } from "./actions";
import { UsarLocalizacaoButton } from "./usar-localizacao-button";

export default async function LocaisPage() {
  const supabase = await createClient();
  const { data: locais } = await supabase
    .from("locais_trabalho")
    .select("id, nome, latitude, longitude, raio_metros")
    .order("nome");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-lg tracking-wide text-azul-profundo">
        LOCAIS DE TRABALHO
      </h1>

      <Card className="p-4">
        <form action={criarLocal} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-tinta/70">
            Nome
            <input name="nome" required className={campoClasses} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-tinta/70">
            Latitude
            <input
              id="local-latitude"
              name="latitude"
              type="number"
              step="any"
              required
              className={`w-32 ${campoClasses}`}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-tinta/70">
            Longitude
            <input
              id="local-longitude"
              name="longitude"
              type="number"
              step="any"
              required
              className={`w-32 ${campoClasses}`}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-tinta/70">
            Raio (metros)
            <input
              name="raio_metros"
              type="number"
              min={1}
              required
              defaultValue={100}
              className={`w-28 ${campoClasses}`}
            />
          </label>
          <UsarLocalizacaoButton
            latitudeInputId="local-latitude"
            longitudeInputId="local-longitude"
          />
          <Button type="submit">Adicionar local</Button>
        </form>
        <p className="mt-2 text-xs text-tinta/50">
          Dica: para cadastrar rapidamente, esteja fisicamente no local de trabalho e clique em
          &quot;Usar localização atual&quot; em vez de digitar as coordenadas manualmente.
        </p>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-azul-profundo/10 bg-azul-lavado text-azul-profundo">
            <tr>
              <th className="px-4 py-2 font-semibold">Nome</th>
              <th className="px-4 py-2 font-semibold">Coordenadas</th>
              <th className="px-4 py-2 font-semibold">Raio</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {locais?.map((local) => (
              <tr key={local.id} className="border-b border-azul-profundo/5 last:border-0">
                <td className="px-4 py-2">{local.nome}</td>
                <td className="px-4 py-2 font-mono tabular-nums">
                  {local.latitude}, {local.longitude}
                </td>
                <td className="px-4 py-2 font-mono tabular-nums">{local.raio_metros}m</td>
                <td className="px-4 py-2 text-right">
                  <form action={removerLocal}>
                    <input type="hidden" name="id" value={local.id} />
                    <button
                      type="submit"
                      className="text-sm text-carimbo-ambar underline underline-offset-2"
                    >
                      Remover
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {locais?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-tinta/40">
                  Nenhum local cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
