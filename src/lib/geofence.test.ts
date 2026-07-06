import { describe, expect, it } from "vitest";
import {
  distanciaMetros,
  encontrarLocalDentroDoRaio,
  proximoTipoPonto,
} from "./geofence";

describe("distanciaMetros", () => {
  it("retorna ~0 para o mesmo ponto", () => {
    expect(distanciaMetros(38.7223, -9.1393, 38.7223, -9.1393)).toBeCloseTo(
      0,
      3,
    );
  });

  it("calcula corretamente uma distância conhecida (Lisboa -> Porto, ~275km)", () => {
    const distancia = distanciaMetros(38.7223, -9.1393, 41.1579, -8.6291);
    expect(distancia).toBeGreaterThan(270_000);
    expect(distancia).toBeLessThan(280_000);
  });
});

describe("encontrarLocalDentroDoRaio", () => {
  const local = {
    id: "local-1",
    latitude: 38.7223,
    longitude: -9.1393,
    raio_metros: 100,
  };

  it("encontra o local quando dentro do raio", () => {
    expect(
      encontrarLocalDentroDoRaio(38.7223, -9.1393, [local]),
    ).toEqual(local);
  });

  it("retorna null quando fora do raio de todos os locais", () => {
    expect(encontrarLocalDentroDoRaio(41.1579, -8.6291, [local])).toBeNull();
  });

  it("retorna null quando não há locais vinculados", () => {
    expect(encontrarLocalDentroDoRaio(38.7223, -9.1393, [])).toBeNull();
  });
});

describe("proximoTipoPonto", () => {
  it("retorna 'entrada' quando não há registo hoje", () => {
    expect(proximoTipoPonto(undefined)).toBe("entrada");
  });

  it("segue a sequência entrada -> saida_almoco -> volta_almoco -> saida", () => {
    expect(proximoTipoPonto("entrada")).toBe("saida_almoco");
    expect(proximoTipoPonto("saida_almoco")).toBe("volta_almoco");
    expect(proximoTipoPonto("volta_almoco")).toBe("saida");
  });

  it("retorna null quando já completou os 4 registos do dia", () => {
    expect(proximoTipoPonto("saida")).toBeNull();
  });
});
