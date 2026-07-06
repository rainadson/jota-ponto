import { SEQUENCIA_PONTO, type TipoPonto } from "./types";

const RAIO_TERRA_METROS = 6_371_000;

/** Distância em metros entre duas coordenadas (fórmula de haversine). */
export function distanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (graus: number) => (graus * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return RAIO_TERRA_METROS * c;
}

/** Dado o último tipo de ponto registado hoje (ou undefined se nenhum), qual o próximo esperado. */
export function proximoTipoPonto(
  ultimoTipoHoje: TipoPonto | undefined,
): TipoPonto | null {
  if (!ultimoTipoHoje) return SEQUENCIA_PONTO[0];

  const indiceAtual = SEQUENCIA_PONTO.indexOf(ultimoTipoHoje);
  const proximo = SEQUENCIA_PONTO[indiceAtual + 1];

  return proximo ?? null; // null = já completou os 4 registos do dia
}

export type LocalComRaio = {
  id: string;
  latitude: number;
  longitude: number;
  raio_metros: number;
};

/** Encontra o primeiro local (dentre os vinculados ao funcionário) cujo raio cobre a posição informada. */
export function encontrarLocalDentroDoRaio(
  latitude: number,
  longitude: number,
  locais: LocalComRaio[],
): LocalComRaio | null {
  for (const local of locais) {
    const distancia = distanciaMetros(
      latitude,
      longitude,
      local.latitude,
      local.longitude,
    );
    if (distancia <= local.raio_metros) return local;
  }
  return null;
}
