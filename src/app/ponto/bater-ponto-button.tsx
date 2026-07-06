"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TipoPonto } from "@/lib/types";

type Estado =
  | { status: "idle" }
  | { status: "localizando" }
  | { status: "enviando" }
  | { status: "erro"; mensagem: string }
  | { status: "sucesso"; horario: string };

function capturarLocalizacao(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Este navegador não suporta geolocalização."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (erro) => {
      const mensagens: Record<number, string> = {
        1: "Permissão de localização negada. Habilite-a nas configurações do navegador e tente novamente.",
        2: "Não foi possível obter a localização. Verifique o GPS e a conexão.",
        3: "Tempo esgotado ao obter a localização. Tente novamente.",
      };
      reject(new Error(mensagens[erro.code] ?? erro.message));
    }, {
      enableHighAccuracy: true,
      timeout: 15_000,
      maximumAge: 0,
    });
  });
}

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
    return (
      <p className="rounded bg-green-50 px-4 py-3 text-sm text-green-700">
        Ponto registado às {estado.horario}
      </p>
    );
  }

  const carregando = estado.status === "localizando" || estado.status === "enviando";

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={registarPonto}
        disabled={carregando}
        className="rounded bg-neutral-900 px-6 py-4 text-lg font-medium text-white disabled:opacity-50"
      >
        {carregando
          ? estado.status === "localizando"
            ? "Obtendo localização…"
            : "Registando…"
          : rotulo}
      </button>

      {estado.status === "erro" && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.mensagem}
        </p>
      )}
    </div>
  );
}
