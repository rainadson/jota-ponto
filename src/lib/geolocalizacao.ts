/** Captura a posição atual do navegador, com mensagens de erro em português. Só funciona no cliente. */
export function capturarLocalizacao(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Este navegador não suporta geolocalização."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      resolve,
      (erro) => {
        const mensagens: Record<number, string> = {
          1: "Permissão de localização negada. Habilite-a nas configurações do navegador e tente novamente.",
          2: "Não foi possível obter a localização. Verifique o GPS e a conexão.",
          3: "Tempo esgotado ao obter a localização. Tente novamente.",
        };
        reject(new Error(mensagens[erro.code] ?? erro.message));
      },
      {
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 0,
      },
    );
  });
}
