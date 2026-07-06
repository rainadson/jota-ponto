"use client";

import { useEffect, useState } from "react";

const CHAVE_DISPENSADO = "jota-ponto:instalar-dispensado";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallBanner() {
  const [evento, setEvento] = useState<BeforeInstallPromptEvent | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const jaInstalado = window.matchMedia("(display-mode: standalone)").matches;
    const jaDispensado = localStorage.getItem(CHAVE_DISPENSADO) === "true";

    if (jaInstalado || jaDispensado) return;

    function aoFicarInstalavel(e: Event) {
      e.preventDefault();
      setEvento(e as BeforeInstallPromptEvent);
      setVisivel(true);
    }

    function aoInstalar() {
      setVisivel(false);
    }

    window.addEventListener("beforeinstallprompt", aoFicarInstalavel);
    window.addEventListener("appinstalled", aoInstalar);

    return () => {
      window.removeEventListener("beforeinstallprompt", aoFicarInstalavel);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    await evento.userChoice;
    setVisivel(false);
  }

  function dispensar() {
    localStorage.setItem(CHAVE_DISPENSADO, "true");
    setVisivel(false);
  }

  if (!visivel) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-card border border-azul-profundo/10 bg-white px-4 py-3 shadow-lg">
      <p className="text-sm text-tinta">
        Instale o <span className="font-semibold">Jota Ponto</span> no seu telemóvel para acesso
        rápido.
      </p>
      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={dispensar}
          className="text-sm text-tinta/40"
          aria-label="Dispensar"
        >
          Agora não
        </button>
        <button
          onClick={instalar}
          className="rounded-card bg-azul-profundo px-3 py-1.5 text-sm font-semibold uppercase tracking-wide text-papel"
        >
          Instalar
        </button>
      </div>
    </div>
  );
}
