import { describe, expect, it } from "vitest";
import {
  calcularExtratoMensal,
  calcularHorasDia,
  dataLisboa,
  tiposFaltantes,
} from "./horas";

describe("dataLisboa", () => {
  it("converte um instante UTC para a data no fuso de Lisboa", () => {
    // 23:30 UTC de 2026-01-05 é já 2026-01-05 23:30 em Lisboa (sem DST em janeiro)
    expect(dataLisboa("2026-01-05T23:30:00Z")).toBe("2026-01-05");
  });

  it("vira o dia perto da meia-noite em horário de verão (UTC+1)", () => {
    // 23:30 UTC de 2026-07-05 é 2026-07-06 00:30 em Lisboa (DST, UTC+1)
    expect(dataLisboa("2026-07-05T23:30:00Z")).toBe("2026-07-06");
  });
});

describe("calcularHorasDia", () => {
  it("calcula corretamente um dia completo (8h com 1h de almoço)", () => {
    const { horas, completo } = calcularHorasDia({
      entrada: "2026-07-06T08:00:00Z",
      saida_almoco: "2026-07-06T12:00:00Z",
      volta_almoco: "2026-07-06T13:00:00Z",
      saida: "2026-07-06T17:00:00Z",
    });
    expect(completo).toBe(true);
    expect(horas).toBeCloseTo(8, 5);
  });

  it("marca como incompleto quando falta alguma batida", () => {
    const { horas, completo } = calcularHorasDia({
      entrada: "2026-07-06T08:00:00Z",
      saida_almoco: "2026-07-06T12:00:00Z",
    });
    expect(completo).toBe(false);
    expect(horas).toBe(0);
  });
});

describe("tiposFaltantes", () => {
  it("retorna os tipos que faltam", () => {
    expect(
      tiposFaltantes({ entrada: "2026-07-06T08:00:00Z" }),
    ).toEqual(["saida_almoco", "volta_almoco", "saida"]);
  });

  it("retorna vazio quando o dia está completo", () => {
    expect(
      tiposFaltantes({
        entrada: "2026-07-06T08:00:00Z",
        saida_almoco: "2026-07-06T12:00:00Z",
        volta_almoco: "2026-07-06T13:00:00Z",
        saida: "2026-07-06T17:00:00Z",
      }),
    ).toEqual([]);
  });
});

describe("calcularExtratoMensal", () => {
  it("soma as horas do mês e ignora registos de outro mês", () => {
    const registros = [
      { tipo: "entrada" as const, registado_em: "2026-06-01T08:00:00Z" },
      { tipo: "saida_almoco" as const, registado_em: "2026-06-01T12:00:00Z" },
      { tipo: "volta_almoco" as const, registado_em: "2026-06-01T13:00:00Z" },
      { tipo: "saida" as const, registado_em: "2026-06-01T17:00:00Z" },
      { tipo: "entrada" as const, registado_em: "2026-06-02T08:00:00Z" },
      { tipo: "saida_almoco" as const, registado_em: "2026-06-02T12:00:00Z" },
      { tipo: "volta_almoco" as const, registado_em: "2026-06-02T13:00:00Z" },
      { tipo: "saida" as const, registado_em: "2026-06-02T16:00:00Z" },
      // mês seguinte, não deve entrar na soma
      { tipo: "entrada" as const, registado_em: "2026-07-01T08:00:00Z" },
    ];

    const extrato = calcularExtratoMensal(registros, 2026, 6);

    expect(extrato.dias).toHaveLength(2);
    expect(extrato.totalHoras).toBeCloseTo(15, 5); // 8h + 7h
    expect(extrato.dias[0].completo).toBe(true);
    expect(extrato.dias[1].completo).toBe(true);
  });

  it("inclui dias incompletos no extrato com 0h", () => {
    const registros = [
      { tipo: "entrada" as const, registado_em: "2026-06-01T08:00:00Z" },
    ];

    const extrato = calcularExtratoMensal(registros, 2026, 6);

    expect(extrato.dias).toHaveLength(1);
    expect(extrato.dias[0].completo).toBe(false);
    expect(extrato.totalHoras).toBe(0);
  });
});
