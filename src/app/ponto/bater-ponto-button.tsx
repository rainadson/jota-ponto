"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TipoPonto } from "@/lib/types";
import { StampMark } from "@/components/ui/stamp-mark";
import { capturarLocalizacao } from "@/lib/geolocalizacao";

type Estado =
  | { status: "idle" }
  | { status: "localizando" }
  | { status: "enviando" }
  | { status: "erro"; mensagem: string }
  | { status: "sucesso"; horario: string; rotulo: string };

export function BaterPontoButton({
  tipo,
  rotulo,
}: {
  tipo: TipoPonto;
  rotulo: string;
}) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ status: "idle" });

  async function registarPonto() {
    setEstado({ status: "localizando" });

    let posicao: GeolocationPosition;
    try {
      posicao = await capturarLocalizacao();
    } catch (erro) {
      setEstado({ status: "erro", mensagem: (erro as Error).message });
      return;
    }

    setEstado({ status: "enviando" });

    try {
      const resposta = await fetch("/api/ponto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          latitude: posicao.coords.latitude,
          longitude: posicao.coords.longitude,
          accuracy: posicao.coords.accuracy,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.ok) {
        setEstado({
          status: "erro",
          mensagem: resultado.error ?? "Falha ao registar o ponto.",
        });
        return;
      }

      setEstado({
        status: "sucesso",
        rotulo,
        horario: new Date(resultado.registado_em).toLocaleTimeString("pt-PT", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
      router.refresh();
    } catch {
      setEstado({
        status: "erro",
        mensagem: "Sem ligação à internet. Não foi possível registar o ponto.",
      });
    }
  }

  if (estado.status === "sucesso") {
    return <StampMark rotulo={estado.rotulo} horario={estado.horario} />;
  }

  const carregando = estado.status === "localizando" || estado.status === "enviando";

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={registarPonto}
        disabled={carregando}
        className="rounded-card bg-azul-profundo px-6 py-4 text-lg font-semibold uppercase tracking-wide text-papel transition active:scale-[0.98] disabled:opacity-50"
      >
        {carregando
          ? estado.status === "localizando"
            ? "Obtendo localização…"
            : "Registando…"
          : rotulo}
      </button>

      {estado.status === "erro" && (
        <p className="rounded-card bg-carimbo-ambar/10 px-3 py-2 text-sm text-carimbo-ambar">
          {estado.mensagem}
        </p>
      )}
    </div>
  );
}
