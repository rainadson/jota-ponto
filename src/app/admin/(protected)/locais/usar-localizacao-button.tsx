"use client";

import { useState } from "react";
import { capturarLocalizacao } from "@/lib/geolocalizacao";
import { Button } from "@/components/ui/button";

export function UsarLocalizacaoButton({
  latitudeInputId,
  longitudeInputId,
}: {
  latitudeInputId: string;
  longitudeInputId: string;
}) {
  const [estado, setEstado] = useState<
    { status: "idle" } | { status: "localizando" } | { status: "erro"; mensagem: string }
  >({ status: "idle" });

  async function usarLocalizacaoAtual() {
    setEstado({ status: "localizando" });

    try {
      const posicao = await capturarLocalizacao();

      const campoLatitude = document.getElementById(latitudeInputId) as HTMLInputElement | null;
      const campoLongitude = document.getElementById(
        longitudeInputId,
      ) as HTMLInputElement | null;

      if (campoLatitude) campoLatitude.value = String(posicao.coords.latitude);
      if (campoLongitude) campoLongitude.value = String(posicao.coords.longitude);

      setEstado({ status: "idle" });
    } catch (erro) {
      setEstado({ status: "erro", mensagem: (erro as Error).message });
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variante="secundaria"
        onClick={usarLocalizacaoAtual}
        disabled={estado.status === "localizando"}
      >
        {estado.status === "localizando" ? "Obtendo localização…" : "Usar localização atual"}
      </Button>

      {estado.status === "erro" && (
        <p className="max-w-xs text-xs text-carimbo-ambar">{estado.mensagem}</p>
      )}
    </div>
  );
}
